import { NextResponse } from "next/server";

type HandlerFn = (
  request: Request,
  context: { params: Promise<Record<string, string>> },
) => Promise<NextResponse>;

export function apiHandler(handler: HandlerFn): HandlerFn {
  return async (request, context) => {
    try {
      return await handler(request, context);
    } catch (err: any) {
      const statusCode = err.statusCode || 500;
      const message =
        statusCode === 500 && process.env.NODE_ENV === "production"
          ? "Internal server error"
          : err.message || "Internal server error";

      const body: Record<string, unknown> = { error: message };
      if (err.errors) {
        body.errors = err.errors;
      }

      if (statusCode === 500) {
        console.error("[API Error]", err);
      }

      return NextResponse.json(body, { status: statusCode });
    }
  };
}
