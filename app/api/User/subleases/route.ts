import { SUCCESS_QUERY_RESPONSE_BASE } from "@/app/types/globalTypes";
import { sessionMap } from "@/backend/lib/auth";
import { buildErrorReponse, getCurrentDate } from "@/backend/lib/helpers";
import { prisma } from "@/backend/lib/prisma";
import { cookies } from "next/headers";
import { NextResponse } from "next/server";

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

    const subleases = await prisma.sublease.findMany({
      where: {
        OR: [{ sellerId: userId }, { buyerId: userId }],
      },
      include: {
        listing: {
          select: {
            id: true,
            listingTitle: true,
            monthlyRentPrice: true,
            city: true,
            state: true,
            imageRefs: true,
          },
        },
        seller: {
          select: {
            firstName: true,
            lastName: true,
          },
        },
        buyer: {
          select: {
            firstName: true,
            lastName: true,
          },
        },
      },
    });

    if (subleases.length === 0) {
      return NextResponse.json(
        {
          isSuccess: true,
          statusCode: 200,
          data: [],
        },
        {
          status: 200,
        },
      );
    }

    const updatedSubleases = subleases.map((sublease) => ({
      ...sublease,
      association: sublease.sellerId === userId ? "Seller" : "Buyer",
    }));
    return NextResponse.json(
      {
        ...SUCCESS_QUERY_RESPONSE_BASE,
        status: 200,
        data: updatedSubleases,
      },
      { status: 200 },
    );
  } catch (error) {
    console.error("Failed to Retrieve User Subleases", error);
    return buildErrorReponse({
      statusCode: 500,
      errorMessage: "Failed to Retrieve User Subleases",
    });
  }
}
