import { SUCCESS_QUERY_RESPONSE_BASE } from "@/app/types/globalTypes";
import { sessionMap } from "@/backend/lib/auth";
import { buildErrorReponse } from "@/backend/lib/helpers";
import { prisma } from "@/backend/lib/prisma";
import { Sublease } from "@/generated/prisma/client";
import { cookies } from "next/headers";
import { NextRequest, NextResponse } from "next/server";
import * as z from "zod";

const reqFormat = z
  .object({
    subleaseId: z.uuid({
      error: (issue) => {
        if (issue === undefined) {
          return "Invalid Sublease Id";
        }

        if (issue.code === "invalid_format" || issue.code === "invalid_type") {
          return "Invalid Sublease Id Entry";
        }
      },
      abort: true,
    }),
    userId: z.uuid({
      error: (issue) => {
        if (issue.code === "invalid_format" || issue.code === "invalid_type") {
          return "Invalid Session User Id Entry";
        }
      },
    }),
  })
  .superRefine(async (data, ctx) => {
    const { subleaseId, userId } = data;
    const sublease = await prisma.sublease.findUnique({
      where: { id: subleaseId },
    });

    if (!sublease) {
      ctx.addIssue({
        code: "custom",
        path: ["subleaseId"],
        message: `Sublease with id : ${subleaseId} not found`,
        params: { statusCode: 404 },
        abort: true,
      });
    }

    if (sublease?.sellerId !== userId && sublease?.buyerId !== userId) {
      ctx.addIssue({
        code: "custom",
        path: ["subleaseId"],
        message:
          "Invalid Action: Non Listing buyer or seller cannot view sublease assosiated to other users",
        params: { statusCode: 401 },
        abort: true,
      });
    }
  });

type ISubleaseRequest = {
  subleaseId: string;
};

interface SubleaseResponse extends Sublease {
  association: "Buyer" | "Seller";
}
export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const { id } = await params;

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
        errorMessage: "Unauthorized: No Session Id",
      });
    }
    const reqValidation = await reqFormat.safeParseAsync({
      subleaseId: id,
      userId,
    });

    const issue = reqValidation.error?.issues.at(0);

    const statusCode =
      issue?.code === "custom" ? issue.params?.statusCode : 400;
    const message =
      reqValidation.error?.issues.at(0)?.message ??
      "Failed To Retrieve Sublease";
    if (!reqValidation.success) {
      return buildErrorReponse({
        statusCode: statusCode,
        errorMessage: message,
      });
    }

    const sublease = await prisma.sublease.findUnique({
      where: {
        id,
      },
      include: {
        listing: true,
        buyer: {
          select: {
            firstName: true,
            lastName: true,
          },
        },
        seller: {
          select: {
            firstName: true,
            lastName: true,
          },
        },
      },
    });

    if (!sublease) {
      return buildErrorReponse({
        statusCode: 404,
        errorMessage: `Sublease with id : ${id} cannot be found`,
      });
    }

    const association = sublease?.buyerId === userId ? "Buyer" : "Seller";

    const enrichedSublease: SubleaseResponse = {
      ...sublease,
      association: association,
    };
    return NextResponse.json({
      ...SUCCESS_QUERY_RESPONSE_BASE,
      statusCode: 200,
      data: enrichedSublease,
    });
  } catch (error) {
    console.error("Failed to Retrieve Sublease details", error);
    return buildErrorReponse({
      statusCode: 500,
      errorMessage: "Failed to Retrieve Sublease details",
    });
  }
}
