
'use server'

import { prisma } from "@/backend/lib/prisma";
import { NextResponse, NextRequest } from "next/server";
import { ProposalStatus, ProposalAction } from "../../../../../generated/prisma/enums"
import { cookies } from "next/headers";
import { sessionMap } from "../../../../../backend/lib/auth"
import { buildErrorReponse, buildGenericSuccesResponse } from "../../../../../backend/lib/helpers"


import { FAILED_QUERY_RESPONSE_BASE } from "../../../../types/globalTypes"
import * as z from "zod"

type IProposalSellerReponse = {
    proposalId: string,
    proposalResponse: ProposalStatus,
}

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
    proposalResponse: z.enum([ProposalStatus.REJECTED, ProposalStatus.CONDITIONAL_APPROVAL], {
        error: (issue) => {

            if (issue.code === "invalid_value") {
                return "Invalid Proposal Status Entry"
            }

        },
    }),
    userId: z.uuid({
        error: (issue) => {
            if (issue === undefined) {
                return "Invalid user Id"
            }

            if (issue.code === "invalid_format" || issue.code === "invalid_type") {
                return "Invalid user id entry";
            }
        },
        abort: true,
    })
}).superRefine(async (data, ctx) => {

    const { proposalId, userId } = data
    const proposal = await prisma.proposal.findUnique({ where: { id: proposalId } })

    if (!proposal) {
        ctx.addIssue({
            code: "custom",
            path: ['proposalId'],
            message: `Proposal with id : ${proposalId} not found`,
            params: { statusCode: 404 },
            abort: true,
        })
    }

    if (proposal?.sellerId !== userId) {
        ctx.addIssue({
            code: "custom",
            path: ['proposalId'],
            message: "Invalid Action: Non Listing owners cannot conditionally approve or reject proposals",
            params: { statusCode: 401 },
            abort: true
        })
    }
})
export async function PATCH(req: NextRequest) {
    try {
        const body: IProposalSellerReponse = await req.json()

        const { proposalId, proposalResponse } = body
        const cookiesStore = await cookies()
        const { value: sessionId } = cookiesStore.get("sessionId") ?? {}

        if (!sessionId) {
            return buildErrorReponse({ statusCode: 401, errorMessage: "Unauthorized: No Session Id" });
        }

        const userId = sessionMap.get(sessionId);

        if (!userId) {
            return buildErrorReponse({ statusCode: 401, errorMessage: "Unauthorized:  No Session Id" });
        }


        const reqValidation = await reqFormat.safeParseAsync({ proposalId, userId, proposalResponse });

        const issue = reqValidation.error?.issues.at(0);

        const statusCode = issue?.code === "custom" ? issue.params?.statusCode : 400;
        const message = reqValidation.error?.issues.at(0)?.message ?? "Failed To Record Proposal Response"
        if (!reqValidation.success) {
            return buildErrorReponse({ statusCode: statusCode, errorMessage: message });
        }
        const proposal = await prisma.proposal.findUnique({ where: { id: proposalId } })
        const currentDate = new Date();
        await prisma.proposal.update({
            where: {
                id: proposal?.id
            },
            data: proposalResponse === ProposalStatus.CONDITIONAL_APPROVAL ?
                {
                    proposalStatus: proposalResponse,
                    sellerResponseDate: currentDate,
                    proposalAction: ProposalAction.PAYMENT_NEEDED,
                    conditionalApprovalDate: currentDate
                } : {
                    proposalStatus: proposalResponse,
                    sellerResponseDate: currentDate,
                    conditionalApprovalDate: null,
                    proposalAction: null

                }
        })

        return buildGenericSuccesResponse({ statusCode: 201, data: { entityId: proposal!.id } });
    }

    catch (error) {
        console.log(error, "Failed To Update Proposal Reponse")
        return NextResponse.json({
            ...FAILED_QUERY_RESPONSE_BASE,
            statusCode: 500,
            errorMessage: "Failed To Create Proposal"
        }, {
            status: 500
        })
    }

}