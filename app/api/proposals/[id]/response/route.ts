import { prisma } from "@/backend/lib/prisma";
import { NextResponse, NextRequest } from "next/server";
import {
  ProposalStatus,
  ProposalAction,
} from "../../../../../generated/prisma/enums";
import { cookies } from "next/headers";
import { sessionMap } from "../../../../../backend/lib/auth";
import {
  buildErrorReponse,
  buildGenericSuccesResponse,
} from "../../../../../backend/lib/helpers";

import { FAILED_QUERY_RESPONSE_BASE } from "../../../../types/globalTypes";
import * as z from "zod";

type RouteContext = {
  params: Promise<{ id: string }>;
};

const reqFormat = z.object({
  proposalResponse: z.enum(
    [ProposalStatus.REJECTED, ProposalStatus.CONDITIONAL_APPROVAL],
    {
      error: "Invalid Proposal Status Entry",
    },
  ),
});

export async function PATCH(req: NextRequest, { params }: RouteContext) {
  try {
    // Retrieve proposal ID from URL
    const { id } = await params;

    // Authenticate user
    const cookiesStore = await cookies();
    const sessionId = cookiesStore.get("sessionId")?.value;

    if (!sessionId) {
      return buildErrorReponse({
        statusCode: 401,
        errorMessage: "Unauthorized: No Session Id",
      });
    }

    const userId = sessionMap.get(sessionId);

    if (!userId) {
      return buildErrorReponse({
        statusCode: 401,
        errorMessage: "Unauthorized: Invalid Session",
      });
    }

    // Validate request body
    const body = await req.json();
    const reqValidation = reqFormat.safeParse(body);

    if (!reqValidation.success) {
      return buildErrorReponse({
        statusCode: 400,
        errorMessage:
          reqValidation.error.issues[0]?.message ?? "Invalid Proposal Response",
      });
    }

    const { proposalResponse } = reqValidation.data;

    // Retrieve proposal
    const proposal = await prisma.proposal.findUnique({
      where: { id },
    });

    if (!proposal) {
      return buildErrorReponse({
        statusCode: 404,
        errorMessage: `Proposal with id: ${id} not found`,
      });
    }

    // Verify seller authorization
    if (proposal.sellerId !== userId) {
      return buildErrorReponse({
        statusCode: 403,
        errorMessage: "Only listing owners can respond to proposals.",
      });
    }

    // Verify proposal can receive a response
    if (proposal.proposalStatus !== ProposalStatus.PROPOSAL_SENT) {
      return buildErrorReponse({
        statusCode: 409,
        errorMessage: "This proposal has already received a response.",
      });
    }

    const currentDate = new Date();

    // Update proposal
    const updatedProposal = await prisma.proposal.update({
      where: { id },
      data:
        proposalResponse === ProposalStatus.CONDITIONAL_APPROVAL
          ? {
              proposalStatus: proposalResponse,
              sellerResponseDate: currentDate,
              proposalAction: ProposalAction.PAYMENT_NEEDED,
              conditionalApprovalDate: currentDate,
            }
          : {
              proposalStatus: proposalResponse,
              sellerResponseDate: currentDate,
              conditionalApprovalDate: null,
              proposalAction: null,
            },
    });

    return buildGenericSuccesResponse({
      statusCode: 200,
      data: {
        entityId: updatedProposal.id,
      },
    });
  } catch (error) {
    console.error(error, "Failed To Update Proposal Response");

    return NextResponse.json(
      {
        ...FAILED_QUERY_RESPONSE_BASE,
        statusCode: 500,
        errorMessage: "Failed To Update Proposal",
      },
      {
        status: 500,
      },
    );
  }
}
