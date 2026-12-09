CREATE TABLE "campaigners" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"first_name" text NOT NULL,
	"last_name" text NOT NULL,
	"email" text NOT NULL,
	"contact_number" text DEFAULT '' NOT NULL,
	"birthday" text DEFAULT '' NOT NULL,
	"password" text NOT NULL,
	"photo" text,
	"created_at" bigint NOT NULL,
	CONSTRAINT "campaigners_email_unique" UNIQUE("email")
);
--> statement-breakpoint
CREATE TABLE "volunteer_leaders" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"first_name" text NOT NULL,
	"last_name" text NOT NULL,
	"email" text NOT NULL,
	"contact_number" text DEFAULT '' NOT NULL,
	"birthday" text DEFAULT '' NOT NULL,
	"password" text NOT NULL,
	"photo" text,
	"created_at" bigint NOT NULL,
	CONSTRAINT "campaigners_email_unique" UNIQUE("email")
);
