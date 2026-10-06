import { prisma } from "@/backend/lib/prisma";
import { NextRequest, NextResponse } from "next/server";
import { verifyPassword } from "@/backend/lib/auth";
import { z } from "zod";

const loginUserSchema = z.object({
  usernameOrEmail: z.string().min(1, "Username or email is required."),
  password: z.string().min(1, "Password is required."),
});

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const validationResult = loginUserSchema.safeParse(body);

    if (!validationResult.success) {
      const errors = z.flattenError(validationResult.error).fieldErrors;

      return NextResponse.json(
        { result: "Invalid entry", statusCode: 400, data: errors },
        { status: 400 },
      );
    }

    const userData = validationResult.data;
    const isEmail = z.email().safeParse(userData.usernameOrEmail).success;

    const user = isEmail
      ? await prisma.user.findUnique({
          where: {
            email: userData.usernameOrEmail,
          },
        })
      : await prisma.user.findUnique({
          where: {
            username: userData.usernameOrEmail,
          },
        });

    if (!user) {
      return NextResponse.json(
        { error: "Invalid credentials" },
        { status: 401 },
      );
    }

    // Verify password
    const isValidPassword = await verifyPassword(
      userData.password,
      user.password,
    );
    if (!isValidPassword) {
      return NextResponse.json(
        { error: "Invalid credentials" },
        { status: 401 },
      );
    }

    const response = NextResponse.json({
      message: "Login successful",
      statusCode: 200,
      user: {
        id: user.id,
        email: user.email,
      },
    });

    return response;
  } catch (error) {
    console.error("Login error", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 },
    );
  }
}
