"use server";

import { cookies } from "next/headers";
import { sessionMap } from "@/backend/lib/auth";
import { prisma } from "@/backend/lib/prisma";
import { getCurrentDate } from "@/backend/lib/helpers";

import { NextResponse, NextRequest } from "next/server";
import {
  SubleaseStatus,
  ProposalStatus,
  ProposalAction,
} from "../../../generated/prisma/enums";
import {
  IQueryResponse,
  FAILED_QUERY_RESPONSE_BASE,
} from "../../types/globalTypes";
import * as z from "zod";

const amountEntryValidation = z.object({
  amount: z.coerce
    .number({ error: "Amount Must be a Digit" })
    .positive({ error: "Must Enter a positive amount" }),
});

const dateValidation = z
  .object({
    moveInDate: z.iso.date({
      error: (issue) => {
        if (issue.code === "invalid_format") {
          return "Invalid Move In Date Entry";
        } else {
          return "Missing Move In Date";
        }
      },
      abort: true,
    }),
    moveOutDate: z.iso.date({
      error: (issue) => {
        if (issue.code === "invalid_format") {
          return "Invalid Move Out Date Entry";
        } else {
          return "Missing Move Out Date";
        }
      },
      abort: true,
    }),
  })
  .superRefine((data, ctx) => {
    if (data.moveInDate >= data.moveOutDate) {
      ctx.addIssue({
        code: "custom",
        message: "Move Out Date Must be after move in date",
        path: ["moveOutDate"],
        abort: true,
      });
    }

    const currentDate = getCurrentDate();
    if (currentDate >= data.moveOutDate) {
      ctx.addIssue({
        code: "custom",
        message: "Move Out Date Must be in the Future",
        path: ["moveOutDate"],
        abort: true,
      });
    }
  });

const listingDbValidation = z
  .object({
    listingId: z.guid({
      error: (issue) => {
        if (issue === undefined) return "Missing Listing Id";
        else if (issue.code === "invalid_format") {
          return "Invalid Format for Listing id";
        }
      },
      abort: true,
    }),
    senderId: z.guid({
      error: (issue) => {
        if (issue === undefined) return "Missing Sender Id";
        else if (issue.code === "invalid_format") {
          return "Invalid Format for Sender id";
        }
      },
      abort: true,
    }),
  })
  .superRefine(async ({ listingId, senderId }, ctx) => {
    const listing = await prisma.listing.findUnique({
      where: {
        id: listingId,
      },
    });

    if (!listing) {
      ctx.addIssue({
        code: "custom",
        message: `Listing With Id ${listingId} not found`,
        path: ["ListingId"],
        abort: true,
      });
      return;
    }

    const senderuser = await prisma.user.findUnique({
      where: {
        id: senderId,
      },
    });

    if (!senderuser) {
      ctx.addIssue({
        code: "custom",
        message: `Sender With Id : ${senderId} not found`,
        path: ["SenderId"],
        abort: true,
      });
    }

    if (listing.userId == senderId) {
      ctx.addIssue({
        code: "custom",
        message:
          "Invalid Action, Tried making a proposal on a listing for a user who owns the listing",
        path: ["SenderId"],
        abort: true,
      });
    }

    const userActiveProposals = await prisma.proposal.findMany({
      where: {
        senderId: senderId,
        proposalStatus: {
          in: [
            ProposalStatus.PROPOSAL_SENT,
            ProposalStatus.CONDITIONAL_APPROVAL,
            ProposalStatus.PAYMENT_FAILED,
          ],
        },
      },
    });

    const hasActiveProposalOnListing = userActiveProposals.some(
      (p) => p.listingId === listingId,
    );

    if (hasActiveProposalOnListing) {
      ctx.addIssue({
        code: "custom",
        message:
          "Invalid Action, Tried creating a proposal on a listing where user has active proposal",
        path: ["SenderId"],
        abort: true,
      });
    }
    const listingSubleases = await prisma.sublease.findMany({
      where: {
        listingId: listingId,
      },
    });

    const canMakeProposal =
      listingSubleases.length === 0 ||
      listingSubleases.some((s) => s.subLeaseStatus !== SubleaseStatus.ACTIVE);

    if (!canMakeProposal) {
      ctx.addIssue({
        code: "custom",
        message:
          "Invalid Action, Tried making a proposal on a listing with an active sublease",
        path: ["SenderId"],
        abort: true,
      });
    }
  });

type ICreateProposalRequest = {
  listingId: string;
  senderId: string;
  moveInDate: Date;
  moveOutDate: Date;
  amount: number;
};
export async function POST(
  req: NextRequest,
): Promise<NextResponse<IQueryResponse>> {
  try {
    const cookieStore = await cookies();
    const sessionId = cookieStore.get("sessionId")?.value;

    if (!sessionId) {
      return NextResponse.json(
        {
          ...FAILED_QUERY_RESPONSE_BASE,
          statusCode: 401,
          errorMessage: "Unauthorized",
        },
        { status: 401 },
      );
    }

    const senderId = sessionMap.get(sessionId);

    if (!senderId) {
      return NextResponse.json(
        {
          ...FAILED_QUERY_RESPONSE_BASE,
          statusCode: 401,
          errorMessage: "Invalid session",
        },
        { status: 401 },
      );
    }

    const body: ICreateProposalRequest = await req.json();

    const { listingId, moveInDate, moveOutDate, amount } = body;

    const amountValidation = amountEntryValidation.safeParse({ amount });

    if (!amountValidation.success) {
      return NextResponse.json(
        {
          ...FAILED_QUERY_RESPONSE_BASE,
          statusCode: 400,
          errorMessage: amountValidation.error
            .flatten()
            .fieldErrors.amount?.at(0)
            ?.toString(),
          errorField: "Amount",
        },
        {
          status: 400,
        },
      );
    }

    const dateFormValidation = dateValidation.safeParse({
      moveInDate,
      moveOutDate,
    });

    if (!dateFormValidation.success) {
      return NextResponse.json(
        {
          ...FAILED_QUERY_RESPONSE_BASE,
          statusCode: 404,
          errorMessage: dateFormValidation.error.issues[0].message,
          errorField: dateFormValidation.error.issues.at(0)?.path.toString(),
        },
        {
          status: 400,
        },
      );
    }

    const proposalFormValidations = await listingDbValidation.safeParseAsync({
      listingId,
      senderId,
    });

    if (!proposalFormValidations.success) {
      return NextResponse.json(
        {
          ...FAILED_QUERY_RESPONSE_BASE,
          errorField: proposalFormValidations.error.issues
            .at(0)
            ?.path.toString(),
          errorMessage: proposalFormValidations.error.issues.at(0)?.message,
          status:
            proposalFormValidations.error.issues.at(0)?.code ===
              "invalid_format" ||
            "invalid_type" ||
            undefined
              ? 401
              : 403,
        },
        {
          status:
            proposalFormValidations.error.issues.at(0)?.code ===
              "invalid_format" ||
            "invalid_type" ||
            undefined
              ? 401
              : 403,
        },
      );
    }

    const listing = await prisma.listing.findUnique({
      where: { id: listingId },
    });
    const moveIn = new Date(moveInDate);
    const moveOut = new Date(moveOutDate);
    const proposal = await prisma.proposal.create({
      data: {
        senderId: senderId,
        sellerId: listing?.userId!,
        listingId: listingId,
        proposalAmount: amount,
        moveInDate: moveIn,
        moveOutDate: moveOut,
        proposalStatus: ProposalStatus.PROPOSAL_SENT,
        proposalAction: ProposalAction.PENDING_SELLER_RESPONSE,
      },
    });

    type ICreateProposalResponse = IQueryResponse & {
      data: {
        id: string;
        senderId: string;
        sellerId: string;
        listingId: string;
        proposalAmount: number;
        moveInDate: Date;
        moveOutDate: Date;
        proposalStatus: ProposalStatus;
        proposalAction: ProposalAction | null;
        createDatetime: Date;
        sellerResponseDate: Date | null;
        conditionalApprovalDate: Date | null;
        proposalAcceptDate: Date | null;
      };
    };

    const response: ICreateProposalResponse = {
      isSuccess: true,
      statusCode: 201,
      data: {
        ...proposal,
        proposalAmount: Number(proposal.proposalAmount),
      },
    };
    return NextResponse.json(
      {
        ...response,
      },
      {
        status: 200,
      },
    );
  } catch (error) {
    console.error("Failed To Create Proposal", error);
    return NextResponse.json(
      {
        ...FAILED_QUERY_RESPONSE_BASE,
        stausCode: 500,
        errorMessage: "Failed To Create Proposal",
      },
      {
        status: 500,
      },
    );
  }
}
