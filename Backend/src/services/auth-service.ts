import bcrypt from "bcrypt";
import { eq } from "drizzle-orm";
import { db } from "../db";
import { campaigners, volunteerLeaders } from "../db/schema";
import { signAccessToken } from "../lib/jwt";
import { buildBootstrap, findAccountByEmail, findAccountById, toUser, type Account } from "../lib/state";

function tableFor(role: "campaigner" | "volunteer") {
  return role === "volunteer" ? volunteerLeaders : campaigners;
}

async function sessionFor(account: Account) {
  return {
    token: signAccessToken({ id: account.id, email: account.email, name: `${account.firstName} ${account.lastName}`.trim(), role: account.role }),
    user: toUser(account),
  };
}

export async function login(loginKey: string, password: string) {
  const account = await findAccountByEmail(loginKey.trim());
  if (!account || !(await bcrypt.compare(password, account.password))) {
    throw new Error("Invalid email or password.");
  }
  return sessionFor(account);
}

export async function register(input: {
  firstName: string;
  lastName: string;
  email: string;
  contactNumber: string;
  role: string;
  birthday: string;
  password: string;
}) {
  const email = input.email.trim().toLowerCase();
  if (!input.firstName.trim() || !input.lastName.trim()) throw new Error("First and last name are required.");
  if (!email) throw new Error("Email is required.");
  if (!input.password || input.password.length < 6) throw new Error("Password must be at least 6 characters.");
  if (await findAccountByEmail(email)) throw new Error("An account with this email already exists.");
  const role: "campaigner" | "volunteer" = input.role === "volunteer" ? "volunteer" : "campaigner";
  const table = tableFor(role);
  const hash = await bcrypt.hash(input.password, 10);
  const [created] = await db
    .insert(table)
    .values({
      firstName: input.firstName.trim(),
      lastName: input.lastName.trim(),
      email,
      contactNumber: input.contactNumber.trim(),
      birthday: input.birthday,
      password: hash,
      createdAt: Date.now(),
    })
    .returning();
  return sessionFor({ ...created, role });
}

export async function getBootstrap(account: Account) {
  return buildBootstrap(account);
}

export async function updateProfile(
  account: Account,
  patch: Partial<{ firstName: string; lastName: string; contactNumber: string; birthday: string; photo: string | null }>
) {
  const values: Record<string, unknown> = {};
  if (typeof patch.firstName === "string") values.firstName = patch.firstName.trim();
  if (typeof patch.lastName === "string") values.lastName = patch.lastName.trim();
  if (typeof patch.contactNumber === "string") values.contactNumber = patch.contactNumber.trim();
  if (typeof patch.birthday === "string") values.birthday = patch.birthday;
  if (patch.photo === null || typeof patch.photo === "string") values.photo = patch.photo;
  if (Object.keys(values).length > 0) {
    const table = tableFor(account.role);
    await db.update(table).set(values).where(eq(table.id, account.id));
  }
  const fresh = await findAccountById(account.id, account.role);
  if (!fresh) throw new Error("Account not found.");
  return buildBootstrap(fresh);
}
