const isProd = process.env.NODE_ENV === "production";

type LogLevel = "info" | "warn" | "error";
type LogData = Record<string, unknown>;

function log(level: LogLevel, data: LogData, message: string): void {
  const timestamp = new Date().toISOString();

  if (isProd) {
    process.stdout.write(
      JSON.stringify({ level, message, ...data, timestamp }) + "\n",
    );
  } else {
    const dataStr =
      Object.keys(data).length > 0 ? " " + JSON.stringify(data) : "";
    const fn =
      level === "error"
        ? console.error
        : level === "warn"
        ? console.warn
        : console.log;
    fn(`[${timestamp}] [${level.toUpperCase()}] ${message}${dataStr}`);
  }
}

export const logger = {
  info: (data: LogData, message: string) => log("info", data, message),
  warn: (data: LogData, message: string) => log("warn", data, message),
  error: (data: LogData, message: string) => log("error", data, message),
};
