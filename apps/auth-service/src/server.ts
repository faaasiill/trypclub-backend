import dotenv from "dotenv";
dotenv.config();

import mongoose from "mongoose";
import app from "./app";
import { logger } from "./infrastructure/logger/logger";

async function start() {
  const mongoUri = process.env.MONGO_URI;
  const port = Number(process.env.PORT) || 4001;

  if (!mongoUri) {
    logger.error({}, "MONGO_URI is not defined in environment");
    process.exit(1);
  }

  await mongoose.connect(mongoUri);
  logger.info({}, "MongoDB connected");

  const server = app.listen(port, () => {
    logger.info({ port }, "Auth service started");
  });

  const shutdown = async (signal: string) => {
    logger.info({ signal }, "Shutdown signal received");
    server.close(async () => {
      await mongoose.connection.close();
      logger.info({}, "MongoDB disconnected. Process exiting.");
      process.exit(0);
    });
  };

  process.on("SIGTERM", () => shutdown("SIGTERM"));
  process.on("SIGINT", () => shutdown("SIGINT"));
}

start().catch((err) => {
  logger.error({ err }, "Failed to start auth service");
  process.exit(1);
});
