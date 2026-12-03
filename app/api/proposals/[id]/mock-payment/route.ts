
import { sessionMap } from "@/backend/lib/auth";
import { buildErrorReponse, buildGenericSuccesResponse, getCurrentDate } from "@/backend/lib/helpers";
import { prisma } from "@/backend/lib/prisma";
import { cookies } from "next/headers";
import * as z from "zod";
import { NextRequest } from "next/server";
import { ProposalStatus, SubleaseStatus } from "../../../../../generated/prisma/enums"

const reqFormat = z.object({

    proposalId: z.uuid({
        error: (issue) => {
            if (issue === undefined) {
                return "Invalid Proposal Id"
            }

            if (issue.code === "invalid_format" || issue.code === "invalid_type") {
                return "Invalid Proposal Id Entry"
            }
        },
        abort: true
    }),
    paymentStatus: z.enum(["success", "failure"], {
        error: (issue) => {
            if (issue.code === "invalid_value") {
                return "Invalid Propoal Status Entry"
            }

        }
    }),
    userId: z.uuid()

}).superRefine(async (data, ctx) => {

    const proposal = await prisma.proposal.findUnique({
        where: {
            id: data.proposalId
        }
    })

    if (!proposal) {
        ctx.addIssue({
            code: "custom",
            path: ['proposalId'],
            message: `Proposal with id : ${data.proposalId} not found`,
            params: { statusCode: 404 },
            abort: true,
        })
    }

    if (proposal?.senderId !== data.userId) {
        ctx.addIssue({
            code: "custom",
            path: ['proposalId'],
            message: "Invalid Action: Non Proposal Sender cannot purchase listing",
            params: { statusCode: 401 },
            abort: true
        })
    }

    if (proposal?.proposalStatus !== ProposalStatus.CONDITIONAL_APPROVAL && proposal?.proposalStatus !== ProposalStatus.PAYMENT_FAILED) {
        ctx.addIssue({
            code: "custom",
            path: ['proposalId'],
            message: "Invalid Action: Proposal Must be Conditional Approval or Payment Failed Status to record Payment",
            params: { statusCode: 401 },
            abort: true
        })
    }

    const currentDate = new Date(getCurrentDate());

    const listingActiveSublease = await prisma.sublease.findFirst({
        where: {
            listingId: proposal?.listingId,
            subLeaseStatus: SubleaseStatus.ACTIVE,
            subLeaseMoveOutDate: {
                gt: currentDate
            }
        }
    });

    if (listingActiveSublease) {

        ctx.addIssue({
            code: "custom",
            path: ['proposalId'],
            message: "Invalid Action: Listing with active sublease cannot be purchased",
            params: { statusCode: 401 },
            abort: true
        })
    }


});

type IMockPaymentReq = {
    proposalId: string,
    paymentStatus: "success" | "failure"
}

export async function updateFailedPayment(proposalId: string) {
    await prisma.proposal.update({
        where: {
            id: proposalId
        },
        data: {
            proposalStatus: ProposalStatus.PAYMENT_FAILED
        }
    });
}
export async function POST(req: NextRequest) {

    try {
        const data: IMockPaymentReq = await req.json();

        const { proposalId, paymentStatus } = data;

        const cookiesStore = await cookies()
        const { value: sessionId } = cookiesStore.get("sessionId") ?? {};

        if (!sessionId) {
            return buildErrorReponse({ statusCode: 401, errorMessage: "Unauthorized: No Session Id" });
        }

        const userId = sessionMap.get(sessionId);

        if (!userId) {
            return buildErrorReponse({ statusCode: 401, errorMessage: "Unauthorized:  No Session Id" });
        }

        const reqValidation = await reqFormat.safeParseAsync({ proposalId, userId, paymentStatus })

        const issue = reqValidation.error?.issues.at(0);

        const statusCode = issue?.code === "custom" ? issue.params?.statusCode : 400;
        const message = reqValidation.error?.issues.at(0)?.message ?? "Failed To Record Mock Payment Response"
        if (!reqValidation.success) {
            return buildErrorReponse({ statusCode: statusCode, errorMessage: message });
        }

        const proposal = await prisma.proposal.findUnique({
            where: {
                id: data.proposalId
            }
        })

        //Payment Failed so no sublease created but proposal entity updated 
        if (paymentStatus === "failure") {
            await updateFailedPayment(proposalId);
            return buildGenericSuccesResponse({ statusCode: 200, data: { entityId: proposalId } })
        }

        const currentDate = new Date(getCurrentDate());

        //Execute Operations in one transaction
        let result;
        try {
            result = await prisma.$transaction(async (transaction) => {
                const sublease = await transaction.sublease.create({
                    data: {
                        proposalId: proposal?.id!,
                        sellerId: proposal?.sellerId!,
                        listingId: proposal?.listingId!,
                        buyerId: proposal?.senderId!,
                        subLeaseAmount: proposal?.proposalAmount!,
                        subLeaseMoveInDate: proposal?.moveInDate!,
                        subLeaseMoveOutDate: proposal?.moveOutDate!
                    }
                })
                await transaction.proposal.updateMany({
                    where: {
                        listingId: proposal?.listingId,
                        id: { not: proposalId }
                    },
                    data: {
                        proposalStatus: ProposalStatus.REJECTED,
                        proposalAction: null,
                        conditionalApprovalDate: null,

                    }
                })
                await transaction.proposal.update({
                    where: {
                        id: proposalId
                    },
                    data: {
                        proposalAcceptDate: currentDate,
                        proposalStatus: ProposalStatus.ACCEPTED,
                        proposalAction: null

                    }
                });

                return buildGenericSuccesResponse({
                    statusCode: 201, data: {
                        entityId: sublease.id
                    }
                })
            });
        }
        catch (error) {
            console.error("Failed to record mock payment", error)
            return buildErrorReponse({ statusCode: 500, errorMessage: "Failed to record mock payment" })
        }

        return result;

    }
    catch (error) {
        console.error("Failed to record mock payment", error);
        return buildErrorReponse({ statusCode: 500, errorMessage: "Failed to record mock payment" })

    }


}
