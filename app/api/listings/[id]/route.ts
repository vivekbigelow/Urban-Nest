import { prisma } from "@/backend/lib/prisma";
import { NextRequest, NextResponse } from "next/server";
import { cookies } from "next/headers";
import { sessionMap } from "../../../../backend/lib/auth";
import {
  buildErrorReponse,
  buildGenericSuccesResponse,
  getCurrentDate,
} from "../../../../backend/lib/helpers";
import { SubleaseStatus } from "../../../../generated/prisma/enums";
import { ListingStatus } from "../../../types/listing";

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const { id } = await params;
    const listing = await prisma.listing.findUnique({
      where: {
        id,
      },
    });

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

    if (!listing) {
      return NextResponse.json(
        { error: "Listing not found." },
        { status: 404 },
      );
    }

    const currentDate = new Date(getCurrentDate());

    const activeSublease = await prisma.sublease.findFirst({
      where: {
        listingId: listing.id,
        subLeaseStatus: SubleaseStatus.ACTIVE,
        subLeaseMoveOutDate: {
          gt: currentDate,
        },
      },
    });

    const viewerIsSellerAndPurchased =
      listing?.userId == userId && Boolean(activeSublease);
    const viewerIsBuyerAndPurchased = activeSublease?.buyerId === userId;
    const nonAssociatedViewer =
      userId !== activeSublease?.buyerId && userId !== listing.userId;

    const casualViewerAndUnAvailable =
      Boolean(activeSublease) && nonAssociatedViewer;
    const listingStatus =
      viewerIsSellerAndPurchased || viewerIsBuyerAndPurchased
        ? ListingStatus.PURCHASED
        : casualViewerAndUnAvailable
          ? ListingStatus.UNAVAILABLE
          : ListingStatus.AVAILABLE;

    const proposal = await prisma.proposal.findFirst({
      where: {
        listingId: listing.id,
        senderId: userId,
      },
      orderBy: {
        createDatetime: "desc",
      },
    });

    return NextResponse.json(
      { data: { ...listing, listingStatus: listingStatus, proposal } },
      { status: 200 },
    );
  } catch (error) {
    console.error("Failed to retrieve listing:", error);

    return NextResponse.json(
      { error: "Unable to retrieve listing." },
      { status: 500 },
    );
  }
}
