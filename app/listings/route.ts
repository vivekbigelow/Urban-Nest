import { prisma } from "@/backend/lib/prisma";
import { z } from "zod";
import { NextResponse, NextRequest } from "next/server";
import { sessionMap } from "@/backend/lib/auth";

const usStates = [
  "AL", "AK", "AZ", "AR", "CA", "CO", "CT", "DE", "FL", "GA",
  "HI", "ID", "IL", "IN", "IA", "KS", "KY", "LA", "ME", "MD",
  "MA", "MI", "MN", "MS", "MO", "MT", "NE", "NV", "NH", "NJ",
  "NM", "NY", "NC", "ND", "OH", "OK", "OR", "PA", "RI", "SC",
  "SD", "TN", "TX", "UT", "VT", "VA", "WA", "WV", "WI", "WY",
] as const;

const createListingSchema = z.object({
    monthlyRentPrice: z
    .number().min(0),

    leaseTitle: z
    .string().trim().min(1),

    leaseDescription: z
    .string().trim().min(1),

    subleaseDurationMonths: z
    .number().int().positive().nullable(), 
    isIndefinite: z.boolean(),


    unitType: z.enum([
        "Apartment", "House", "Townhouse", "Condo", "Duplex", "Triplex"
    ]),

    livingSpaceType: z.enum(["PrivateSpace","SharedSpace"]),

    additionalRoomCount: z.number().int().min(0),

    subleasedRoomCount: z
    .number().int().min(1),

    tenantCount: z
    .number().int().min(0),

    street: z
    .string().trim().min(1),

    city: z
    .string().trim().min(1),

    state: z.enum(usStates),

    zipCode: z.string().regex(/^[0-9]{5}$/),

    freeWifi: z.boolean().default(false),
    freeParking: z.boolean().default(false),
    petFriendly: z.boolean().default(false),
    "washer-dryer": z.boolean().default(false),
    cookingSpace: z.boolean().default(false),

    imageRefs: z.array(z.string().trim().min(1)).min(2).max(10),
}).refine(
    ({isIndefinite, subleaseDurationMonths}) => 
        isIndefinite
        ? subleaseDurationMonths === null:
        subleaseDurationMonths !== null,
    {message: "Provide a positive number of months or mark the duration indefinite"}, 
); 

export async function POST(request: NextRequest) {
  const token = request.cookies.get("sessionId")?.value;
  const userId = token ? sessionMap.get(token) : undefined;

  if (!userId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  let listingInput: unknown;

  try {
    const formData = await request.formData();
    const listingValue = formData.get("listing");

    if (typeof listingValue !== "string") {
      return NextResponse.json(
        { error: "Missing listing data." },
        { status: 400 },
      );
    }

    listingInput = JSON.parse(listingValue);
  } catch {
    return NextResponse.json(
      { error: "Invalid form data or listing JSON." },
      { status: 400 },
    );
  }

  const result = createListingSchema.safeParse(listingInput);

  if (!result.success) {
    return NextResponse.json(
      { errors: z.flattenError(result.error) },
      { status: 400 },
    );
  }

  try {
    const listing = await prisma.listings.create({
      data: { ...result.data, userId },
    });

    return NextResponse.json(
      { result: "Success", data: listing },
      { status: 201 },
    );
  } catch (error) {
    console.error("Failed to create listing:", error);
    return NextResponse.json(
      { error: "Unable to create listing." },
      { status: 500 },
    );
  }
}