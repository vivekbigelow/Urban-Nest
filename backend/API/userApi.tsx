"use server"

import { prisma } from "@/backend/lib/prisma";
import { NextRequest, NextResponse } from "next/server";
import { cookies } from "next/headers"
import { verifyPassword } from "@/backend/lib/auth";
import { z } from "zod";
import { generateToken } from "../lib/generateToken";

const loginUserSchema = z.object({
    usernameOrEmail: z.string().min(1, "Username or email is required."),
    password: z.string().min(1, "Password is required."),
});


type IUserLoginData = {

    data: {
        user: {
            id: string,
            email: string,
        }
    }
}


export type ILoginResponse = {
    result?: string,
    statusCode?: number,
    error?: boolean
    errorMessage?: string
    data?: IUserLoginData | {}
}


export async function loginUser(request: NextRequest) {
    try {
        const body = await request.json();
        const validationResult = loginUserSchema.safeParse(body);

        if (!validationResult.success) {
            const errors = z.flattenError(validationResult.error).fieldErrors;

            return NextResponse.json(
                {
                    result: "failed",
                    error: true,
                    errorMessage: "Invalid entry",
                    statusCode: 400,

                }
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
                {
                    result: "failed",
                    error: true,
                    errorMessage: "Invalid credentials",
                    statusCode: 401,
                }
            );
        }

        // Verify password
        const isValidPassword = await verifyPassword(
            userData.password,
            user.password,
        );
        if (!isValidPassword) {
            return NextResponse.json(
                {
                    result: "failed",
                    error: true,
                    errorMessage: "Invalid credentials",
                    statusCode: 401,
                }
            );
        }

        const token = generateToken()

        const response = NextResponse.json({
            result: "success",
            statusCode: 200,
            data: {
                id: user.id,
                email: user.email,
            },
        });
        response.cookies.set("sessionId", token, {
            maxAge: 7200
        })



        return response;
    } catch (error) {
        console.error("Login error", error);
        return NextResponse.json({
            error: true,
            errorMessage: "Internal Server Error",
            statusCode: 500,

        }
        );
    }
}