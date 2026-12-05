import { prisma } from "@/backend/lib/prisma";
import {
  buildErrorReponse,
  buildGenericSuccesResponse,
  getCurrentDate,
} from "@/backend/lib/helpers";
import { cookies } from "next/headers";
import { sessionMap } from "@/backend/lib/auth";
import * as z from "zod";
import { NextRequest } from "next/server";

import {
  ProposalStatus,
  ProposalAction,
  SubleaseStatus,
} from "../../../../../generated/prisma/enums";

import { Prisma } from "../../../../../generated/prisma/client";

type RouteContext = {
  params: Promise<{ id: string }>;
};

const reqFormat = z.object({
  paymentStatus: z.enum(["success", "failure"], {
    error: "Invalid Payment Status",
  }),
});

// Record failed payment
export async function updateFailedPayment(proposalId: string) {
  return await prisma.proposal.updateMany({
    where: {
      id: proposalId,
      proposalStatus: {
        in: [
          ProposalStatus.CONDITIONAL_APPROVAL,
          ProposalStatus.PAYMENT_FAILED,
        ],
      },
    },
    data: {
      proposalStatus: ProposalStatus.PAYMENT_FAILED,
      proposalAction: ProposalAction.PAYMENT_NEEDED,
    },
  });
}

export async function POST(req: NextRequest, { params }: RouteContext) {
  try {
    // Retrieve proposal ID from URL
    const { id: proposalId } = await params;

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
          reqValidation.error.issues[0]?.message ?? "Invalid Payment Status",
      });
    }

    const { paymentStatus } = reqValidation.data;

    // Retrieve proposal
    const proposal = await prisma.proposal.findUnique({
      where: {
        id: proposalId,
      },
    });

    if (!proposal) {
      return buildErrorReponse({
        statusCode: 404,
        errorMessage: `Proposal with id ${proposalId} not found`,
      });
    }

    // Verify buyer authorization
    if (proposal.senderId !== userId) {
      return buildErrorReponse({
        statusCode: 403,
        errorMessage: "Only the proposal sender can purchase the listing.",
      });
    }

    // Verify proposal status
    if (
      proposal.proposalStatus !== ProposalStatus.CONDITIONAL_APPROVAL &&
      proposal.proposalStatus !== ProposalStatus.PAYMENT_FAILED
    ) {
      return buildErrorReponse({
        statusCode: 409,
        errorMessage: "Proposal must be conditionally approved before payment.",
      });
    }

    // Handle failed payment
    if (paymentStatus === "failure") {
      const failedPayment = await updateFailedPayment(proposalId);

      if (failedPayment.count === 0) {
        return buildErrorReponse({
          statusCode: 409,
          errorMessage: "Unable to update payment status.",
        });
      }

      return buildGenericSuccesResponse({
        statusCode: 200,
        data: {
          entityId: proposalId,
        },
      });
    }

    // Handle successful payment
    const currentDate = new Date(getCurrentDate());

    const result = await prisma.$transaction(async (transaction) => {
      // Check for an existing active sublease
      const listingActiveSublease = await transaction.sublease.findFirst({
        where: {
          listingId: proposal.listingId,
          subLeaseStatus: SubleaseStatus.ACTIVE,
          subLeaseMoveOutDate: {
            gt: currentDate,
          },
        },
      });

      if (listingActiveSublease) {
        throw new Error("LISTING_HAS_ACTIVE_SUBLEASE");
      }

      // Reserve listing to prevent duplicate purchases
      const listingUpdate = await transaction.listing.updateMany({
        where: {
          id: proposal.listingId,
          unitStatus: "Available",
        },
        data: {
          unitStatus: "Purchased",
        },
      });

      if (listingUpdate.count === 0) {
        throw new Error("LISTING_NOT_AVAILABLE");
      }

      // Create sublease
      const sublease = await transaction.sublease.create({
        data: {
          proposalId: proposal.id,
          sellerId: proposal.sellerId,
          listingId: proposal.listingId,
          buyerId: proposal.senderId,
          subLeaseAmount: proposal.proposalAmount,
          subLeaseMoveInDate: proposal.moveInDate,
          subLeaseMoveOutDate: proposal.moveOutDate,
        },
      });

      // Reject other outstanding proposals for this listing
      await transaction.proposal.updateMany({
        where: {
          listingId: proposal.listingId,
          id: {
            not: proposalId,
          },
          proposalStatus: {
            in: [
              ProposalStatus.PROPOSAL_SENT,
              ProposalStatus.CONDITIONAL_APPROVAL,
              ProposalStatus.PAYMENT_FAILED,
            ],
          },
        },
        data: {
          proposalStatus: ProposalStatus.REJECTED,
          proposalAction: null,
          conditionalApprovalDate: null,
        },
      });

      // Mark current proposal as accepted
      await transaction.proposal.update({
        where: {
          id: proposalId,
        },
        data: {
          proposalAcceptDate: currentDate,
          proposalStatus: ProposalStatus.ACCEPTED,
          proposalAction: null,
        },
      });

      return sublease;
    });

    return buildGenericSuccesResponse({
      statusCode: 201,
      data: {
        entityId: result.id,
      },
    });
  } catch (error) {
    console.error("Failed to record mock payment:", error);

    if (
      error instanceof Error &&
      error.message === "LISTING_HAS_ACTIVE_SUBLEASE"
    ) {
      return buildErrorReponse({
        statusCode: 409,
        errorMessage: "Listing already has an active sublease.",
      });
    }

    if (error instanceof Error && error.message === "LISTING_NOT_AVAILABLE") {
      return buildErrorReponse({
        statusCode: 409,
        errorMessage: "Listing is no longer available.",
      });
    }

    return buildErrorReponse({
      statusCode: 500,
      errorMessage: "Failed to record mock payment.",
    });
  }
}
