import { FAILED_QUERY_RESPONSE_BASE, IQueryResponse } from "@/app/types/globalTypes";
import { NextResponse } from "next/server";


type IErrorReponse = {
    statusCode: number
    errorMessage: string
    errorField?: string
}
export function buildErrorReponse(error: IErrorReponse): NextResponse<IQueryResponse> {

    return NextResponse.json({
        ...FAILED_QUERY_RESPONSE_BASE,
        statusCode: error.statusCode,
        errorMessage: error.errorMessage,
        errorField: error?.errorField
    }, {
        status: error.statusCode,
    })

}

type ISuccessRequest = {
    statusCode: number,
    data: {
        entityId: string,
    }
}
interface ISuccessReponse extends IQueryResponse {
    data: {
        entityId: string
    }
}
export function buildGenericSuccesResponse(reponse: ISuccessRequest): NextResponse<ISuccessReponse> {

    return NextResponse.json({
        isSuccess: true,
        statusCode: reponse.statusCode,
        data: {
            ...reponse.data
        }
    }, {
        status: reponse.statusCode,
    })

}

export const getCurrentDate = () => {
    const now = new Date();
    const year = now.getFullYear().toString();
    const month = (now.getMonth() + 1).toString().padStart(2, "0");

    const day = now.getDate().toString().padStart(2, "0");

    return `${year}-${month}-${day}`;
}