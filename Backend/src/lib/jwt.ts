import jwt from "jsonwebtoken";
import { ENV } from "../config/env";

export type AccessPayload = { sub: string; email: string; name: string; role: "campaigner" | "volunteer" };

export function signAccessToken(user: { id: string; email: string; name: string; role: "campaigner" | "volunteer" }): string {
  const payload: AccessPayload = { sub: user.id, email: user.email, name: user.name, role: user.role };
  return jwt.sign(payload, ENV.JWT_SECRET, { expiresIn: "30d" });
}

export function verifyAccessToken(token: string): AccessPayload | null {
  try {
    return jwt.verify(token, ENV.JWT_SECRET) as AccessPayload;
  } catch {
    return null;
  }
}
