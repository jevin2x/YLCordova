import { bigint, pgTable, text, uuid } from "drizzle-orm/pg-core";

const base = {
  id: uuid("id").defaultRandom().primaryKey(),
  firstName: text("first_name").notNull(),
  lastName: text("last_name").notNull(),
  email: text("email").notNull().unique(),
  contactNumber: text("contact_number").notNull().default(""),
  birthday: text("birthday").notNull().default(""),
  password: text("password").notNull(),
  photo: text("photo"),
  createdAt: bigint("created_at", { mode: "number" }).notNull(),
};

export const campaigners = pgTable("campaigners", { ...base });
export const volunteerLeaders = pgTable("volunteer_leaders", { ...base });
