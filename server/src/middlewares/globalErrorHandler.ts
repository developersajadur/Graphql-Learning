
import {
  Request,
  Response,
  NextFunction,
} from "express";

export const globalErrorHandler = (
  error: any,
  _req: Request,
  res: Response,
  _next: NextFunction
) => {
  console.error(error);

  const statusCode = error.statusCode || 500;

  const message =
    error.message || "Internal Server Error";

  res.status(statusCode).json({
    success: false,
    message,
    stack:
      process.env.NODE_ENV === "development"
        ? error.stack
        : undefined,
  });
};