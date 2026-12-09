import "dotenv/config";

function required(name: string, fallback?: string): string {
  const value = process.env[name] ?? fallback;
  if (!value) throw new Error(`Missing required environment variable: ${name}`);
  return value;
}

export const ENV = {
  APP_NAME: process.env.APP_NAME ?? "CORDOVA YoungLife API",
  PORT: Number(process.env.PORT ?? 7000),
  NODE_ENV: process.env.NODE_ENV ?? "development",
  JWT_SECRET: required("JWT_SECRET", "cordova_younglife_dev_secret_change_me"),
  FRONTEND_URL: process.env.FRONTEND_URL ?? "http://localhost:5173",
  BACKEND_URL: process.env.BACKEND_URL ?? "http://localhost:7000",
  DATABASE_URL: required("DATABASE_URL"),
};
