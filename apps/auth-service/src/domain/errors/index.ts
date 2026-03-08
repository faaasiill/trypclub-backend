import { AppError } from "./AppError";
import { ErrorCode } from "./ErrorCode";

// 409 Already Exists
export class AlreadyExistsError extends AppError {
  constructor(
    message = "A resource with this identifier already exists.",
    reason?: string,
    suggestion?: string,
  ) {
    super({
      code: ErrorCode.USER_ALREADY_EXISTS,
      message,
      statusCode: 409,
      reason:
        reason ?? "Another account is registered with the same email address.",
      suggestion:
        suggestion ??
        "Try signing in instead, or use a different email address.",
    });
  }
}

// 404 Not Found
export class NotFoundError extends AppError {
  constructor(
    message = "The requested resource was not found.",
    reason?: string,
    suggestion?: string,
  ) {
    super({
      code: ErrorCode.USER_NOT_FOUND,
      message,
      statusCode: 404,
      reason: reason ?? "No matching record exists in the system.",
      suggestion: suggestion ?? "Double-check the identifier you provided.",
    });
  }
}

// 401 Unauthorized
export class UnauthorizedError extends AppError {
  constructor(
    message = "Authentication failed.",
    reason?: string,
    suggestion?: string,
  ) {
    super({
      code: ErrorCode.INVALID_CREDENTIALS,
      message,
      statusCode: 401,
      reason: reason ?? "The provided credentials did not match any account.",
      suggestion: suggestion ?? "Check your email and password and try again.",
    });
  }
}

// 403 Forbidden
export class ForbiddenError extends AppError {
  constructor(
    message = "You do not have permission to perform this action.",
    reason?: string,
    suggestion?: string,
  ) {
    super({
      code: ErrorCode.FORBIDDEN,
      message,
      statusCode: 403,
      reason: reason ?? "Your account role does not allow this operation.",
      suggestion:
        suggestion ?? "Contact support if you believe this is a mistake.",
    });
  }
}

// 400 Token Error
export class TokenError extends AppError {
  constructor(
    message = "Token is invalid or has expired.",
    code:
      | typeof ErrorCode.TOKEN_INVALID
      | typeof ErrorCode.TOKEN_EXPIRED
      | typeof ErrorCode.TOKEN_REUSE_DETECTED = ErrorCode.TOKEN_INVALID,
    reason?: string,
    suggestion?: string,
  ) {
    super({
      code,
      message,
      statusCode: 401,
      reason: reason ?? "The token could not be verified.",
      suggestion: suggestion ?? "Please log in again to obtain a fresh token.",
    });
  }
}

// 400 OTP Error
export class OtpError extends AppError {
  constructor(
    message: string,
    code: (typeof ErrorCode)[keyof Pick<
      typeof ErrorCode,
      | "OTP_NOT_FOUND"
      | "OTP_EXPIRED"
      | "OTP_INVALID"
      | "OTP_MAX_ATTEMPTS"
      | "OTP_RESEND_COOLDOWN"
      | "OTP_ALREADY_VERIFIED"
    >] = ErrorCode.OTP_INVALID,
    reason?: string,
    suggestion?: string,
  ) {
    super({
      code,
      message,
      statusCode: 400,
      reason,
      suggestion,
    });
  }
}

// 400 Validation Error
export class ValidationError extends AppError {
  public readonly details: unknown;

  constructor(message = "Validation failed.", details?: unknown) {
    super({
      code: ErrorCode.VALIDATION_FAILED,
      message,
      statusCode: 400,
      reason: "One or more fields in the request did not pass validation.",
      suggestion: "Review the `details` field for per-field error messages.",
    });
    this.details = details;
  }

  override toJSON() {
    return { ...super.toJSON(), details: this.details };
  }
}
