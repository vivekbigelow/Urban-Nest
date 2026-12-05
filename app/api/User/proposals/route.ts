import { sessionMap } from "@/backend/lib/auth";
import { buildErrorReponse } from "@/backend/lib/helpers";
import { prisma } from "@/backend/lib/prisma";
import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { SUCCESS_QUERY_RESPONSE_BASE } from "@/app/types/globalTypes";

export async function GET() {
  try {
    const cookiesStore = await cookies();
    const { value: sessionId } = cookiesStore.get("sessionId") ?? {};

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
        errorMessage: "Unauthorized:  No Session Id",
      });
    }

    const proposals = await prisma.proposal.findMany({
      where: {
        OR: [{ senderId: userId }, { sellerId: userId }],
      },
      include: {
        listing: true,
      },
      orderBy: {
        createDatetime: "desc",
      },
    });
    return NextResponse.json(
      {
        ...SUCCESS_QUERY_RESPONSE_BASE,
        statusCode: 200,
        data: {
          sentProposals: proposals.filter((p) => p.senderId === userId),
          receivedProposals: proposals.filter((p) => p.sellerId === userId),
        },
      },
      { status: 200 },
    );
  } catch (error) {
    console.error("Failed to retrieve user proposals:", error);

    return buildErrorReponse({
      statusCode: 500,
      errorMessage: "Failed to retrieve user proposals",
    });
  }
}
