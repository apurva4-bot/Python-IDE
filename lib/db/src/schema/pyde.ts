import { createInsertSchema } from "drizzle-zod";
import { boolean, index, integer, primaryKey, text, timestamp, uuid } from "drizzle-orm/pg-core";
import { z } from "zod/v4";
import { customType, pgTable } from "drizzle-orm/pg-core";

const bytea = customType<{ data: Buffer }>({ dataType: () => "bytea" });

export const projectsTable = pgTable("pyde_projects", {
  id: uuid("id").defaultRandom().primaryKey(),
  ownerId: text("owner_id"), // null = shared with everyone
  name: text("name").notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const filesTable = pgTable("pyde_files", {
  id: uuid("id").defaultRandom().primaryKey(),
  ownerId: text("owner_id"), // null = shared with everyone
  projectId: uuid("project_id").references(() => projectsTable.id, { onDelete: "cascade" }),
  name: text("name").notNull(),
  content: text("content").notNull().default(""),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow().$onUpdate(() => new Date()),
});

export const notesTable = pgTable("pyde_notes", {
  id: uuid("id").defaultRandom().primaryKey(),
  ownerId: text("owner_id"), // null = shared with everyone
  title: text("title").notNull().default("Untitled note"),
  content: text("content").notNull().default(""),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow().$onUpdate(() => new Date()),
});

export const noteAttachmentsTable = pgTable("pyde_note_attachments", {
  id: uuid("id").defaultRandom().primaryKey(),
  noteId: uuid("note_id").notNull().references(() => notesTable.id, { onDelete: "cascade" }),
  ownerId: text("owner_id"),
  name: text("name").notNull(),
  mimeType: text("mime_type").notNull(),
  sizeBytes: integer("size_bytes").notNull().default(0),
  objectPath: text("object_path"),
  externalUrl: text("external_url"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

// Uploaded file contents, used when Replit object storage is not available.
export const noteFilesTable = pgTable("pyde_note_files", {
  id: uuid("id").primaryKey(),
  noteId: uuid("note_id").notNull().references(() => notesTable.id, { onDelete: "cascade" }),
  mimeType: text("mime_type").notNull(),
  sizeBytes: integer("size_bytes").notNull(),
  content: bytea("content").notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const snippetsTable = pgTable("pyde_snippets", {
  id: uuid("id").defaultRandom().primaryKey(),
  ownerId: text("owner_id"), // null = shared with everyone
  title: text("title").notNull(),
  category: text("category").notNull(),
  code: text("code").notNull(),
  notes: text("notes").notNull().default(""),
  isCustom: boolean("is_custom").notNull().default(false),
});

export const usersTable = pgTable("pyde_users", {
  id: uuid("id").defaultRandom().primaryKey(),
  username: text("username").notNull().unique(), // a Gmail address, or a plain name on older accounts
  passwordHash: text("password_hash").notNull(),
  avatar: text("avatar").notNull().default("ginger"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const sessionsTable = pgTable("pyde_sessions", {
  tokenHash: text("token_hash").primaryKey(),
  userId: uuid("user_id").notNull().references(() => usersTable.id, { onDelete: "cascade" }),
  expiresAt: timestamp("expires_at", { withTimezone: true }).notNull(),
});

// Assistant questions per UTC day; who is a user id, or "*" for the whole site.
export const assistantUsageTable = pgTable("pyde_assistant_usage", {
  day: text("day").notNull(),
  who: text("who").notNull(),
  count: integer("count").notNull(),
}, (table) => [primaryKey({ columns: [table.day, table.who] })]);

// One submit on the Practice page. ownerId is a user id or a guest browser's "guest:" owner.
export const practiceAttemptsTable = pgTable("pyde_practice_attempts", {
  id: uuid("id").defaultRandom().primaryKey(),
  ownerId: text("owner_id").notNull(),
  problemId: text("problem_id").notNull(),
  topic: text("topic").notNull(),
  difficulty: text("difficulty").notNull(),
  passed: integer("passed").notNull(),
  total: integer("total").notNull(),
  timeSpentMs: integer("time_spent_ms").notNull(), // from opening the problem to this submit
  mockId: text("mock_id"), // set when the submit was part of a timed mock test
  code: text("code").notNull().default(""),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
}, (table) => [index("pyde_practice_attempts_owner").on(table.ownerId, table.createdAt)]);

/** Seconds spent in the Studio, per folder and per day. "scratch" is the files that are not in a folder. */
export const screenTimeTable = pgTable("pyde_screen_time", {
  ownerId: text("owner_id").notNull(),
  projectId: text("project_id").notNull(),
  day: text("day").notNull(), // the user's own calendar day, YYYY-MM-DD
  seconds: integer("seconds").notNull().default(0),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
}, (table) => [primaryKey({ columns: [table.ownerId, table.projectId, table.day] })]);

export const insertProjectSchema = createInsertSchema(projectsTable).omit({ id: true, createdAt: true });
export const insertFileSchema = createInsertSchema(filesTable).omit({ id: true, createdAt: true, updatedAt: true });
export const insertNoteSchema = createInsertSchema(notesTable).omit({ id: true, updatedAt: true });
export const insertNoteAttachmentSchema = createInsertSchema(noteAttachmentsTable).omit({ id: true, createdAt: true });
export const insertSnippetSchema = createInsertSchema(snippetsTable).omit({ id: true });

export type Project = typeof projectsTable.$inferSelect;
export type File = typeof filesTable.$inferSelect;
export type Note = typeof notesTable.$inferSelect;
export type NoteAttachment = typeof noteAttachmentsTable.$inferSelect;
export type Snippet = typeof snippetsTable.$inferSelect;
export type InsertProject = z.infer<typeof insertProjectSchema>;
export type InsertFile = z.infer<typeof insertFileSchema>;
export type InsertNote = z.infer<typeof insertNoteSchema>;
export type InsertNoteAttachment = z.infer<typeof insertNoteAttachmentSchema>;
export type InsertSnippet = z.infer<typeof insertSnippetSchema>;