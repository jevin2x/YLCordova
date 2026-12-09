import { eq } from "drizzle-orm";
import { db } from "../db";
import { campaigners, volunteerLeaders } from "../db/schema";
import type { BootstrapState, User } from "./types";

type AccountRow = typeof campaigners.$inferSelect;
export type Account = AccountRow & { role: "campaigner" | "volunteer" };

export function toUser(row: Account): User {
  return {
    id: row.id,
    firstName: row.firstName,
    lastName: row.lastName,
    email: row.email,
    contactNumber: row.contactNumber,
    role: row.role,
    birthday: row.birthday,
    photo: row.photo ?? null,
    createdAt: row.createdAt,
  };
}

export async function buildBootstrap(account: Account): Promise<BootstrapState> {
  return { user: toUser(account) };
}

async function findIn(table: typeof campaigners | typeof volunteerLeaders, email: string) {
  const [row] = await db.select().from(table).where(eq(table.email, email.toLowerCase())).limit(1);
  return row ?? null;
}

export async function findAccountByEmail(email: string): Promise<Account | null> {
  const normalized = email.trim().toLowerCase();
  const c = await findIn(campaigners, normalized);
  if (c) return { ...c, role: "campaigner" };
  const v = await findIn(volunteerLeaders, normalized);
  if (v) return { ...v, role: "volunteer" };
  return null;
}

export async function findAccountById(id: number, role?: "campaigner" | "volunteer"): Promise<Account | null> {
  if (role === "volunteer" || role === "campaigner") {
    const table = role === "volunteer" ? volunteerLeaders : campaigners;
    const [row] = await db.select().from(table).where(eq(table.id, id)).limit(1);
    if (row) return { ...row, role };
  }
  const [c] = await db.select().from(campaigners).where(eq(campaigners.id, id)).limit(1);
  if (c) return { ...c, role: "campaigner" };
  const [v] = await db.select().from(volunteerLeaders).where(eq(volunteerLeaders.id, id)).limit(1);
  if (v) return { ...v, role: "volunteer" };
  return null;
}
