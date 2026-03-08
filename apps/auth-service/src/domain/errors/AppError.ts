export interface AppErrorOptions {
  code: string;
  message: string;
  statusCode: number;
  reason?: string;
  suggestion?: string;
}

export class AppError extends Error {
  public readonly code: string;
  public readonly statusCode: number;
  public readonly reason?: string;
  public readonly suggestion?: string;

  constructor(options: AppErrorOptions) {
    super(options.message);
    this.name = this.constructor.name;
    this.code = options.code;
    this.statusCode = options.statusCode;
    this.reason = options.reason;
    this.suggestion = options.suggestion;

    Object.setPrototypeOf(this, new.target.prototype);
  }

  toJSON() {
    return {
      code: this.code,
      message: this.message,
      ...(this.reason && { reason: this.reason }),
      ...(this.suggestion && { suggestion: this.suggestion }),
    };
  }
}
