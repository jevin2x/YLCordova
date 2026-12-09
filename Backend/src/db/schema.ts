import { pgTable, serial, text } from "drizzle-orm/pg-core";

const base = {
  id: serial("id").primaryKey(),
  firstName: text("first_name").notNull(),
  lastName: text("last_name").notNull(),
  email: text("email").notNull().unique(),
  contactNumber: text("contact_number").notNull().default(""),
  birthday: text("birthday").notNull().default(""),
  password: text("password").notNull(),
  photo: text("photo"),
  createdAt: text("created_at").notNull(),
};

export const campaigners = pgTable("campaigners", { ...base });
export const volunteerLeaders = pgTable("volunteer_leaders", { ...base });
