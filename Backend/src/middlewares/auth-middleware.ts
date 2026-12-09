import type { NextFunction, Request, Response } from "express";
import { verifyAccessToken } from "../lib/jwt";
import { findAccountById, type Account } from "../lib/state";

export type AuthedRequest = Request & { account?: Account };

export async function authMiddleware(req: AuthedRequest, res: Response, next: NextFunction) {
  const header = req.header("authorization") ?? "";
  const token = header.startsWith("Bearer ") ? header.slice(7).trim() : "";
  const payload = token ? verifyAccessToken(token) : null;
  if (!payload || typeof payload.sub !== "number") {
    res.status(401).json({ message: "Authentication required." });
    return;
  }
  const account = await findAccountById(payload.sub, payload.role);
  if (!account) {
    res.status(401).json({ message: "Authentication required." });
    return;
  }
  req.account = account;
  next();
}
