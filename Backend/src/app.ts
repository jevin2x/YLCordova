import cors from "cors";
import express from "express";
import helmet from "helmet";
import { ENV } from "./config/env";
import { HttpError } from "./lib/http";
import { routes } from "./routes";

export function createApp() {
  const app = express();

  app.disable("x-powered-by");
  app.use(helmet({ contentSecurityPolicy: false }));
  const allowedOrigins = new Set(
    [ENV.FRONTEND_URL, "http://localhost:5173", "http://localhost:4173"]
      .filter(Boolean)
      .map((value) => value.replace(/\/+$/, ""))
  );
  app.use(
    cors({
      origin(origin, callback) {
        if (!origin) return callback(null, true);
        const normalized = origin.replace(/\/+$/, "");
        if (allowedOrigins.has(normalized)) return callback(null, true);
        return callback(null, false);
      },
      credentials: true,
    })
  );
  app.use(express.json({ limit: "12mb" }));

  app.get("/", (_req, res) => {
    res.json({ status: "success", message: `${ENV.APP_NAME} is healthy`, timestamp: new Date().toISOString() });
  });
  app.get("/api/health", (_req, res) => {
    res.json({ status: "success", message: "API is healthy", timestamp: new Date().toISOString() });
  });

  app.use("/api", routes);

  app.use((_req, res) => {
    res.status(404).json({ message: "Route not found." });
  });

  app.use((error: unknown, _req: express.Request, res: express.Response, _next: express.NextFunction) => {
    const status = error instanceof HttpError ? error.status : 400;
    const message = error instanceof Error ? error.message : "Request failed.";
    if (ENV.NODE_ENV === "development") console.error(`[${ENV.APP_NAME}]`, error);
    res.status(status).json({ message });
  });

  return app;
}
