import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { sessionMap } from "@/backend/lib/auth";

export async function POST() {
  try {
    const cookieStore = await cookies();
    const sessionId = cookieStore.get("sessionId")?.value;

    if (sessionId) {
      sessionMap.delete(sessionId);
    }

    const response = NextResponse.json(
      {
        isSuccess: true,
        statusCode: 200,
        message: "Successfully logged out",
      },
      { status: 200 },
    );

    response.cookies.delete("sessionId");

    return response;
  } catch (error) {
    console.error("Logout error:", error);

    return NextResponse.json(
      {
        isSuccess: false,
        statusCode: 500,
        errorMessage: "Logout failed",
      },
      { status: 500 },
    );
  }
}
