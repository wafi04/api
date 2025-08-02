import { Hono } from 'hono'
import { HTTPException } from 'hono/http-exception'

// Your existing types
export type ApiResponse = {
    statusCode: number
    message: string
}

export type ErrorResponse = ApiResponse & {
    error: Error
}

// Additional utility types for success responses
export type SuccessResponse<T = any> = ApiResponse & {
    data?: T
}

// Response utility functions
export class ResponseHelper {
    static success<T>(
        statusCode: number = 200,
        message: string = 'Success',
        data?: T
    ): SuccessResponse<T> {
        return {
            statusCode,
            message,
            ...(data && { data })
        }
    }

    static error(
        statusCode: number = 500,
        message: string = 'Internal Server Error',
        error?: Error
    ): ErrorResponse {
        return {
            statusCode,
            message,
            error: error || new Error(message)
        }
    }
}
