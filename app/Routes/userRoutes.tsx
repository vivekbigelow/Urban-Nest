import type { ILoginResponse } from "../../backend/API/userApi";

const BASE_LOCAL_URL_PATH = "http://localhost:3000";

type IBaseFetchOptions = {
    headers: {
        "Content-Type": string;
    };
    credentials: RequestCredentials;
};

const baseFetchOption: IBaseFetchOptions = {
    headers: {
        "Content-Type": "application/json",
    },
    credentials: "include",
};

export type ILoginRequest = {
    usernameOrEmail: string;
    password: string;
};

export const loginUser = async (
    req: ILoginRequest
): Promise<ILoginResponse> => {
    try {
        const response = await fetch(`${BASE_LOCAL_URL_PATH}/api/login`, {
            method: "POST",
            body: JSON.stringify({
                usernameOrEmail: req.usernameOrEmail,
                password: req.password,
            }),
            ...baseFetchOption,
        });
        if (!response.ok) {
            return {
                result: response.statusText,
                statusCode: response.status,
                error: true,
                errorMessage: response.statusText,
            };
        }

        const data = await response.json();

        return {
            result: data.result,
            statusCode: data.statusCode,
            error: data.error,
            errorMessage: data.errorMessage,
            data: {
                ...(data.error) ? {} : { ...data.data }
            },
        };
    } catch (error) {
        return {
            result:
                error instanceof Error
                    ? error.message
                    : "failed",
            error: true,
            errorMessage: "Error Logging in",
        };
    }
};