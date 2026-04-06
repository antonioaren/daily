import type { ZodType, ZodTypeDef, z } from "zod";

export async function validateBody<O, D extends ZodTypeDef, I>(
  schema: ZodType<O, D, I>,
  request: Request,
): Promise<O> {
  const body = await request.json();
  const result = schema.safeParse(body);

  if (!result.success) {
    const error = new Error("Validation failed");
    (error as any).statusCode = 400;
    (error as any).errors = result.error.flatten().fieldErrors;
    throw error;
  }

  return result.data;
}

export function validateQuery<O, D extends ZodTypeDef, I>(
  schema: ZodType<O, D, I>,
  params: Record<string, string>,
): O {
  const result = schema.safeParse(params);

  if (!result.success) {
    const error = new Error("Validation failed");
    (error as any).statusCode = 400;
    (error as any).errors = result.error.flatten().fieldErrors;
    throw error;
  }

  return result.data;
}
