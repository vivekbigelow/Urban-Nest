
import { sessionMap } from "@/backend/lib/auth";
import { buildErrorReponse } from "@/backend/lib/helpers";
import { prisma } from "@/backend/lib/prisma";
import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { SUCCESS_QUERY_RESPONSE_BASE } from "@/app/types/globalTypes";
import { ProposalAction, ProposalStatus } from "@/generated/prisma/enums";

export async function GET() {

    try {
        const cookiesStore = await cookies()
        const { value: sessionId } = cookiesStore.get("sessionId") ?? {};

        if (!sessionId) {
            return buildErrorReponse({ statusCode: 401, errorMessage: "Unauthorized: No Session Id" });
        }

        const userId = sessionMap.get(sessionId);

        if (!userId) {
            return buildErrorReponse({ statusCode: 401, errorMessage: "Unauthorized:  No Session Id" });
        }

        let result = null
        try {
            result = await prisma.$transaction(async (transaction) => {
                const sentProposals = await transaction.proposal.findMany({
                    where: {
                        sellerId: userId
                    }
                })

                if (sentProposals.length === 0) {
                    return NextResponse.json({
                        isSuccess: true,
                        statusCode: 200,
                        data: []
                    }, {
                        status: 200,
                    })
                }

                const updatedProposals = sentProposals.map((p) => ({
                    ...p,
                    proposalAction: p.proposalStatus === ProposalStatus.PROPOSAL_SENT ? ProposalAction.PENDING_SELLER_RESPONSE : p.proposalStatus.includes(ProposalStatus.CONDITIONAL_APPROVAL) || p.proposalStatus.includes(ProposalStatus.PAYMENT_FAILED)
                        ? ProposalAction.PAYMENT_NEEDED : null
                }))


                await Promise.all(
                    updatedProposals.map((p) =>
                        transaction.proposal.update({
                            where: { id: p.id },
                            data: { proposalAction: p.proposalAction }
                        })
                    ))


                return NextResponse.json({
                    ...SUCCESS_QUERY_RESPONSE_BASE,
                    statusCode: 200,
                    data: {
                        updatedProposals
                    }
                }, {
                    status: 200
                })
            })

        }
        catch (error) {
            console.error("Failed to Retrieve User Received Proposals", error);
            return buildErrorReponse({ statusCode: 500, errorMessage: "Failed to Retrieve User Received Proposals" })
        }

        return result;


    }
    catch (error) {
        console.error("Failed to Retrieve User Received Proposals", error);
        return buildErrorReponse({ statusCode: 500, errorMessage: "Failed to Retrieve User Received Proposals" })
    }

}