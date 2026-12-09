import bcrypt from "bcrypt";
import { eq } from "drizzle-orm";
import { db } from "../db";
import { campaigners, volunteerLeaders } from "../db/schema";
import { signAccessToken } from "../lib/jwt";
import { buildBootstrap, findAccountByEmail, findAccountById, toUser, type Account } from "../lib/state";

function tableFor(role: "campaigner" | "volunteer") {
  return role === "volunteer" ? volunteerLeaders : campaigners;
}

function createdNow() {
  return new Date().toLocaleString("en-US", { year: "numeric", month: "long", day: "numeric", hour: "numeric", minute: "2-digit", second: "2-digit", hour12: true });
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
  const [created] = await db
    .insert(table)
    .values({
      firstName: input.firstName.trim(),
      lastName: input.lastName.trim(),
      email,
      contactNumber: input.contactNumber.trim(),
      birthday: input.birthday,
      password: await bcrypt.hash(input.password, 10),
      createdAt: createdNow(),
    })
    .returning();
  return sessionFor({ ...created, role });
}

export async function getBootstrap(account: Account) {
  return buildBootstrap(account);
}

export async function updateProfile(
  account: Account,
  patch: Partial<{
    firstName: string;
    lastName: string;
    email: string;
    contactNumber: string;
    birthday: string;
    role: string;
    password: string;
    photo: string | null;
  }>
) {
  const firstName = typeof patch.firstName === "string" ? patch.firstName.trim() : account.firstName;
  const lastName = typeof patch.lastName === "string" ? patch.lastName.trim() : account.lastName;
  const email = typeof patch.email === "string" ? patch.email.trim().toLowerCase() : account.email;
  const contactNumber = typeof patch.contactNumber === "string" ? patch.contactNumber.trim() : account.contactNumber;
  const birthday = typeof patch.birthday === "string" ? patch.birthday : account.birthday;
  const nextRole: "campaigner" | "volunteer" = patch.role === "volunteer" ? "volunteer" : patch.role === "campaigner" ? "campaigner" : account.role;

  if (!firstName || !lastName) throw new Error("First and last name are required.");
  if (!email) throw new Error("Email is required.");

  if (email !== account.email) {
    const existing = await findAccountByEmail(email);
    if (existing && existing.id !== account.id) throw new Error("An account with this email already exists.");
  }

  let nextPassword = account.password;
  if (typeof patch.password === "string" && patch.password.trim()) {
    if (patch.password.length < 6) throw new Error("Password must be at least 6 characters.");
    nextPassword = await bcrypt.hash(patch.password, 10);
  }

  const photo = patch.photo === null || typeof patch.photo === "string" ? patch.photo : account.photo;
  const values = { firstName, lastName, email, contactNumber, birthday, password: nextPassword, photo };

  if (nextRole !== account.role) {
    const from = tableFor(account.role);
    const to = tableFor(nextRole);
    const [created] = await db.insert(to).values({ ...values, createdAt: account.createdAt }).returning();
    await db.delete(from).where(eq(from.id, account.id));
    const fresh = await findAccountById(created.id, nextRole);
    if (!fresh) throw new Error("Account not found.");
    return buildBootstrap(fresh);
  }

  const table = tableFor(account.role);
  await db.update(table).set(values).where(eq(table.id, account.id));
  const fresh = await findAccountById(account.id, nextRole);
  if (!fresh) throw new Error("Account not found.");
  return buildBootstrap(fresh);
}
