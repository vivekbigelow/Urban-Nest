import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/backend/lib/prisma";
import { cookies } from "next/headers";
import { sessionMap } from "@/backend/lib/auth";

import {
  SUCCESS_QUERY_RESPONSE_BASE,
  FAILED_QUERY_RESPONSE_BASE,
} from "../../../../types/globalTypes";

type RouteContext = {
  params: Promise<{ id: string }>;
};

export async function GET(request: NextRequest, { params }: RouteContext) {
  try {
    // Get proposal ID from URL
    const { id } = await params;

    // Authenticate user
    const cookieStore = await cookies();
    const sessionId = cookieStore.get("sessionId")?.value;
    const userId = sessionId ? sessionMap.get(sessionId) : undefined;

    if (!userId) {
      return NextResponse.json(
        {
          ...FAILED_QUERY_RESPONSE_BASE,
          statusCode: 401,
          errorMessage: "You must be logged in.",
        },
        { status: 401 },
      );
    }

    // Retrieve proposal
    const proposal = await prisma.proposal.findUnique({
      where: {
        id: id,
      },
      include: {
        listing: true,
        seller: {
          select: {
            firstName: true,
            lastName: true,
          },
        },
        sender: {
          select: {
            firstName: true,
            lastName: true,
          },
        },
      },
    });

    if (!proposal) {
      return NextResponse.json(
        {
          ...FAILED_QUERY_RESPONSE_BASE,
          statusCode: 404,
          errorMessage: "Proposal not found.",
        },
        { status: 404 },
      );
    }

    // Ensure the user is involved in the proposal
    if (proposal.senderId !== userId && proposal.sellerId !== userId) {
      return NextResponse.json(
        {
          ...FAILED_QUERY_RESPONSE_BASE,
          statusCode: 403,
          errorMessage: "You are not authorized to view this proposal.",
        },
        { status: 403 },
      );
    }

    return NextResponse.json(
      {
        ...SUCCESS_QUERY_RESPONSE_BASE,
        statusCode: 200,
        data: proposal,
      },
      { status: 200 },
    );
  } catch (error) {
    console.error("Error retrieving proposal:", error);

    return NextResponse.json(
      {
        ...FAILED_QUERY_RESPONSE_BASE,
        statusCode: 500,
        errorMessage: "Failed to retrieve proposal.",
      },
      { status: 500 },
    );
  }
}
