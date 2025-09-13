import { sql } from "drizzle-orm";
import { pgTable, text, varchar, integer, boolean, timestamp, jsonb } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  username: text("username").notNull().unique(),
  password: text("password").notNull(),
});

export const botConfigs = pgTable("bot_configs", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  token: text("token").notNull(),
  name: text("name"),
  username: text("username"),
  isConnected: boolean("is_connected").default(false),
  settings: jsonb("settings").default({}),
});

export const telegramUsers = pgTable("telegram_users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  telegramId: text("telegram_id").notNull().unique(),
  username: text("username"),
  firstName: text("first_name"),
  lastName: text("last_name"),
  status: text("status").default("active"), // active, banned, restricted
  permissions: text("permissions").default("user"), // user, admin
  lastActive: timestamp("last_active"),
});

export const channels = pgTable("channels", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  telegramId: text("telegram_id").notNull().unique(),
  title: text("title"),
  username: text("username"),
  type: text("type"), // private, group, supergroup, channel
  memberCount: integer("member_count").default(0),
});

export const mediaFiles = pgTable("media_files", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  filename: text("filename").notNull(),
  originalName: text("original_name").notNull(),
  mimeType: text("mime_type").notNull(),
  size: integer("size").notNull(),
  path: text("path").notNull(),
  type: text("type").notNull(), // image, video, document, audio
});

export const messages = pgTable("messages", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  content: text("content").notNull(),
  type: text("type").default("text"), // text, photo, video, document
  recipient: text("recipient"), // telegram_id, channel_id, or "all"
  recipientType: text("recipient_type").default("user"), // user, channel, all
  mediaId: varchar("media_id").references(() => mediaFiles.id),
  status: text("status").default("draft"), // draft, sent, failed
  sentAt: timestamp("sent_at"),
  options: jsonb("options").default({}),
});

export const automations = pgTable("automations", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: text("name").notNull(),
  trigger: text("trigger").notNull(), // command, keyword, join, leave, schedule
  triggerValue: text("trigger_value").notNull(),
  responseType: text("response_type").notNull(), // text, photo, document, action
  responseContent: text("response_content").notNull(),
  isActive: boolean("is_active").default(true),
  conditions: jsonb("conditions").default({}),
});

export const activityLogs = pgTable("activity_logs", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  type: text("type").notNull(), // message_sent, user_joined, automation_triggered, error
  description: text("description").notNull(),
  userId: text("user_id"),
  metadata: jsonb("metadata").default({}),
  timestamp: timestamp("timestamp").default(sql`now()`),
});

// Insert schemas
export const insertUserSchema = createInsertSchema(users).pick({
  username: true,
  password: true,
});

export const insertBotConfigSchema = createInsertSchema(botConfigs).pick({
  token: true,
  name: true,
  username: true,
  settings: true,
});

// Safe update schema that excludes sensitive fields
export const updateBotConfigSchema = createInsertSchema(botConfigs).pick({
  name: true,
  settings: true,
}).partial();

export const insertTelegramUserSchema = createInsertSchema(telegramUsers).pick({
  telegramId: true,
  username: true,
  firstName: true,
  lastName: true,
  status: true,
  permissions: true,
});

export const insertChannelSchema = createInsertSchema(channels).pick({
  telegramId: true,
  title: true,
  username: true,
  type: true,
  memberCount: true,
});

export const insertMediaFileSchema = createInsertSchema(mediaFiles).pick({
  filename: true,
  originalName: true,
  mimeType: true,
  size: true,
  path: true,
  type: true,
});

export const insertMessageSchema = createInsertSchema(messages).pick({
  content: true,
  type: true,
  recipient: true,
  recipientType: true,
  mediaId: true,
  options: true,
});

export const insertAutomationSchema = createInsertSchema(automations).pick({
  name: true,
  trigger: true,
  triggerValue: true,
  responseType: true,
  responseContent: true,
  conditions: true,
});

export const insertActivityLogSchema = createInsertSchema(activityLogs).pick({
  type: true,
  description: true,
  userId: true,
  metadata: true,
});

// Types
export type InsertUser = z.infer<typeof insertUserSchema>;
export type User = typeof users.$inferSelect;

export type InsertBotConfig = z.infer<typeof insertBotConfigSchema>;
export type UpdateBotConfig = z.infer<typeof updateBotConfigSchema>;
export type BotConfig = typeof botConfigs.$inferSelect;

export type InsertTelegramUser = z.infer<typeof insertTelegramUserSchema>;
export type TelegramUser = typeof telegramUsers.$inferSelect;

export type InsertChannel = z.infer<typeof insertChannelSchema>;
export type Channel = typeof channels.$inferSelect;

export type InsertMediaFile = z.infer<typeof insertMediaFileSchema>;
export type MediaFile = typeof mediaFiles.$inferSelect;

export type InsertMessage = z.infer<typeof insertMessageSchema>;
export type Message = typeof messages.$inferSelect;

export type InsertAutomation = z.infer<typeof insertAutomationSchema>;
export type Automation = typeof automations.$inferSelect;

export type InsertActivityLog = z.infer<typeof insertActivityLogSchema>;
export type ActivityLog = typeof activityLogs.$inferSelect;
