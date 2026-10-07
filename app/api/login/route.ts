

import { NextRequest } from "next/server"
import { loginUser } from "../../../backend/API/userApi"
import { cookies } from "next/headers"

export async function POST(request: NextRequest) {


  const cookieStore = await cookies()
  const hasSessionId = cookieStore.has("sessionId")
  if (!hasSessionId) {
    return {
      result: "failed",
      error: true,
      errorMessage: "Unauthorized, session id not set",
      statusCode: 401
    }
  }

  return loginUser(request)

}

