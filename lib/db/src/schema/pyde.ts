import { createInsertSchema } from "drizzle-zod";
import { boolean, text, timestamp, uuid } from "drizzle-orm/pg-core";
import { z } from "zod/v4";
import { pgTable } from "drizzle-orm/pg-core";

export const projectsTable = pgTable("pyde_projects", {
  id: uuid("id").defaultRandom().primaryKey(),
  name: text("name").notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const filesTable = pgTable("pyde_files", {
  id: uuid("id").defaultRandom().primaryKey(),
  projectId: uuid("project_id").references(() => projectsTable.id, { onDelete: "cascade" }),
  name: text("name").notNull(),
  content: text("content").notNull().default(""),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow().$onUpdate(() => new Date()),
});

export const notesTable = pgTable("pyde_notes", {
  id: uuid("id").defaultRandom().primaryKey(),
  content: text("content").notNull().default(""),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow().$onUpdate(() => new Date()),
});

export const snippetsTable = pgTable("pyde_snippets", {
  id: uuid("id").defaultRandom().primaryKey(),
  title: text("title").notNull(),
  category: text("category").notNull(),
  code: text("code").notNull(),
  notes: text("notes").notNull().default(""),
  isCustom: boolean("is_custom").notNull().default(false),
});

export const insertProjectSchema = createInsertSchema(projectsTable).omit({ id: true, createdAt: true });
export const insertFileSchema = createInsertSchema(filesTable).omit({ id: true, createdAt: true, updatedAt: true });
export const insertNoteSchema = createInsertSchema(notesTable).omit({ id: true, updatedAt: true });
export const insertSnippetSchema = createInsertSchema(snippetsTable).omit({ id: true });

export type Project = typeof projectsTable.$inferSelect;
export type File = typeof filesTable.$inferSelect;
export type Note = typeof notesTable.$inferSelect;
export type Snippet = typeof snippetsTable.$inferSelect;
export type InsertProject = z.infer<typeof insertProjectSchema>;
export type InsertFile = z.infer<typeof insertFileSchema>;
export type InsertNote = z.infer<typeof insertNoteSchema>;
export type InsertSnippet = z.infer<typeof insertSnippetSchema>;