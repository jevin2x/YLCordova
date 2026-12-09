import { Router } from "express";
import type { AuthedRequest } from "../middlewares/auth-middleware";
import { authMiddleware } from "../middlewares/auth-middleware";
import { asyncRoute } from "../lib/http";
import { getBootstrap, login, register, updateProfile } from "../services/auth-service";

export const authRoutes = Router();

authRoutes.post(
  "/login",
  asyncRoute(async (req, res) => {
    const { login: key, password } = req.body ?? {};
    res.json(await login(String(key ?? ""), String(password ?? "")));
  })
);

authRoutes.post(
  "/register",
  asyncRoute(async (req, res) => {
    const { firstName, lastName, email, contactNumber, role, birthday, password } = req.body ?? {};
    res.json(
      await register({
        firstName: String(firstName ?? ""),
        lastName: String(lastName ?? ""),
        email: String(email ?? ""),
        contactNumber: String(contactNumber ?? ""),
        role: String(role ?? "campaigner"),
        birthday: String(birthday ?? ""),
        password: String(password ?? ""),
      })
    );
  })
);

authRoutes.get(
  "/bootstrap",
  authMiddleware,
  asyncRoute(async (req, res) => {
    const account = (req as AuthedRequest).account!;
    res.json(await getBootstrap(account));
  })
);

authRoutes.put(
  "/profile",
  authMiddleware,
  asyncRoute(async (req, res) => {
    const account = (req as AuthedRequest).account!;
    res.json(await updateProfile(account, req.body ?? {}));
  })
);

authRoutes.post("/logout", (_req, res) => {
  res.json({ ok: true });
});
