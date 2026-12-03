import { cookies } from "next/headers";
import { sessionMap } from "../../../../backend/lib/auth"
import { buildErrorReponse } from "@/backend/lib/helpers";
import { prisma } from "@/backend/lib/prisma";
import { FAILED_QUERY_RESPONSE_BASE } from "@/app/types/globalTypes";
import { NextResponse } from "next/server";
import { ListingAssociation } from "../../../types/listing"
export async function GET() {

    try {

        const cookiesStore = await cookies()
        const { value: sessionId } = cookiesStore.get("sessionId") ?? {}

        if (!sessionId) {
            return buildErrorReponse({ statusCode: 401, errorMessage: "Unauthorized: No Session Id" });
        }

        const userId = sessionMap.get(sessionId);

        if (!userId) {
            return buildErrorReponse({ statusCode: 401, errorMessage: "Unauthorized:  No Session Id" });
        }

        const user = await prisma.user.findUnique({ where: { id: userId } });
        if (!user) {
            return buildErrorReponse({ statusCode: 401, errorMessage: "Unauthorized : Action Triggered by Invalid User " });
        }

        const createdListings = (await prisma.listing.findMany({
            where: {
                userId: userId
            }
        })).filter(Boolean).map(listing => ({ ...listing, association: ListingAssociation.ListingCreator }))

        const boughtListing = (await prisma.sublease.findMany({
            where: {
                buyerId: userId
            },
            include: {
                listing: true
            }
        })).filter(Boolean).map(listing => ({ ...listing, association: ListingAssociation.ListingBuyer }))

        return NextResponse.json({
            isSucess: true,
            statusCode: 200,
            data: {
                ...createdListings,
                ...boughtListing
            }
        }, {

        })

    } catch (error) {
        console.log(error, "Failed To Get User Listings")
        return NextResponse.json({
            ...FAILED_QUERY_RESPONSE_BASE,
            statusCode: 500,
            errorMessage: "Failed To Get User Listings"
        }, {
            status: 500
        })

    }
}