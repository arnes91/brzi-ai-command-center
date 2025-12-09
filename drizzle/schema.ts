import { int, mysqlEnum, mysqlTable, text, timestamp, varchar } from "drizzle-orm/mysql-core";

/**
 * Core user table backing auth flow.
 * Extend this file with additional tables as your product grows.
 * Columns use camelCase to match both database fields and generated types.
 */
export const users = mysqlTable("users", {
  /**
   * Surrogate primary key. Auto-incremented numeric value managed by the database.
   * Use this for relations between tables.
   */
  id: int("id").autoincrement().primaryKey(),
  /** Manus OAuth identifier (openId) returned from the OAuth callback. Unique per user. */
  openId: varchar("openId", { length: 64 }).notNull().unique(),
  name: text("name"),
  email: varchar("email", { length: 320 }),
  loginMethod: varchar("loginMethod", { length: 64 }),
  role: mysqlEnum("role", ["user", "admin"]).default("user").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
  lastSignedIn: timestamp("lastSignedIn").defaultNow().notNull(),
});

export type User = typeof users.$inferSelect;
export type InsertUser = typeof users.$inferInsert;

// Tracks table - stores music releases
export const tracks = mysqlTable("tracks", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull(),
  title: varchar("title", { length: 255 }).notNull(),
  artist: varchar("artist", { length: 255 }).notNull(),
  isrc: varchar("isrc", { length: 20 }),
  releaseDate: timestamp("releaseDate"),
  platform: varchar("platform", { length: 50 }).default("spotify"),
  imageUrl: text("imageUrl"),
  isEligible: int("isEligible").default(0),
  lifetimeStreams: int("lifetimeStreams").default(0),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type Track = typeof tracks.$inferSelect;
export type InsertTrack = typeof tracks.$inferInsert;

// Analytics table - stores streaming data over time
export const analytics = mysqlTable("analytics", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull(),
  trackId: int("trackId"),
  date: timestamp("date").notNull(),
  platform: varchar("platform", { length: 50 }).notNull(),
  streams: int("streams").default(0),
  revenue: int("revenue").default(0), // stored in cents
  listeners: int("listeners").default(0),
  saves: int("saves").default(0),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type Analytics = typeof analytics.$inferSelect;
export type InsertAnalytics = typeof analytics.$inferInsert;

// Revenue table - tracks earnings and payouts
export const revenue = mysqlTable("revenue", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull(),
  month: varchar("month", { length: 7 }).notNull(), // YYYY-MM format
  platform: varchar("platform", { length: 50 }).notNull(),
  grossUsd: int("grossUsd").default(0), // cents
  netUsd: int("netUsd").default(0), // cents after fees
  streams: int("streams").default(0),
  isPaid: int("isPaid").default(0),
  paidAt: timestamp("paidAt"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type Revenue = typeof revenue.$inferSelect;
export type InsertRevenue = typeof revenue.$inferInsert;

// Prompts table - stores prompt library
export const prompts = mysqlTable("prompts", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull(),
  category: varchar("category", { length: 100 }).notNull(),
  name: varchar("name", { length: 255 }).notNull(),
  content: text("content").notNull(),
  tags: text("tags"),
  usageCount: int("usageCount").default(0),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type Prompt = typeof prompts.$inferSelect;
export type InsertPrompt = typeof prompts.$inferInsert;

// AI Conversations table - stores chat history with AI manager
export const aiConversations = mysqlTable("aiConversations", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull(),
  title: varchar("title", { length: 255 }),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type AiConversation = typeof aiConversations.$inferSelect;

// AI Messages table - individual messages in conversations
export const aiMessages = mysqlTable("aiMessages", {
  id: int("id").autoincrement().primaryKey(),
  conversationId: int("conversationId").notNull(),
  role: varchar("role", { length: 20 }).notNull(), // user, assistant, system
  content: text("content").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type AiMessage = typeof aiMessages.$inferSelect;

// Marketing Campaigns table
export const campaigns = mysqlTable("campaigns", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull(),
  name: varchar("name", { length: 255 }).notNull(),
  trackId: int("trackId"),
  platform: varchar("platform", { length: 50 }),
  status: varchar("status", { length: 50 }).default("draft"),
  budget: int("budget").default(0), // cents
  spent: int("spent").default(0), // cents
  startDate: timestamp("startDate"),
  endDate: timestamp("endDate"),
  notes: text("notes"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type Campaign = typeof campaigns.$inferSelect;
export type InsertCampaign = typeof campaigns.$inferInsert;

// Tasks table - for project management
export const tasks = mysqlTable("tasks", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull(),
  title: varchar("title", { length: 255 }).notNull(),
  description: text("description"),
  status: varchar("status", { length: 50 }).default("todo"),
  priority: varchar("priority", { length: 20 }).default("medium"),
  dueDate: timestamp("dueDate"),
  completedAt: timestamp("completedAt"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type Task = typeof tasks.$inferSelect;
export type InsertTask = typeof tasks.$inferInsert;

// Imported Earnings table - stores earnings from DistroKid, Spotify, etc.
export const importedEarnings = mysqlTable("importedEarnings", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull(),
  importId: int("importId").notNull(), // links to dataImports table
  reportingDate: timestamp("reportingDate"),
  saleMonth: varchar("saleMonth", { length: 7 }), // YYYY-MM
  store: varchar("store", { length: 100 }), // Spotify, Apple Music, Amazon, etc.
  country: varchar("country", { length: 100 }),
  artist: varchar("artist", { length: 255 }),
  title: varchar("title", { length: 255 }),
  isrc: varchar("isrc", { length: 20 }),
  upc: varchar("upc", { length: 20 }),
  quantity: int("quantity").default(0), // streams or downloads
  earningsCents: int("earningsCents").default(0), // stored in cents for precision
  currency: varchar("currency", { length: 10 }).default("USD"),
  category: varchar("category", { length: 100 }), // user-defined category
  tags: text("tags"), // comma-separated tags
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type ImportedEarning = typeof importedEarnings.$inferSelect;
export type InsertImportedEarning = typeof importedEarnings.$inferInsert;

// Imported Analytics table - stores analytics from YouTube, Spotify for Artists
export const importedAnalytics = mysqlTable("importedAnalytics", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull(),
  importId: int("importId").notNull(),
  date: timestamp("date").notNull(),
  source: varchar("source", { length: 50 }).notNull(), // youtube, spotify_artists
  contentTitle: varchar("contentTitle", { length: 255 }),
  contentId: varchar("contentId", { length: 100 }), // video ID, track URI, etc.
  views: int("views").default(0),
  watchTimeMinutes: int("watchTimeMinutes").default(0),
  subscribers: int("subscribers").default(0),
  likes: int("likes").default(0),
  comments: int("comments").default(0),
  shares: int("shares").default(0),
  impressions: int("impressions").default(0),
  ctr: int("ctr").default(0), // click-through rate * 100 (e.g., 5.5% = 550)
  estimatedRevenueCents: int("estimatedRevenueCents").default(0),
  streams: int("streams").default(0), // for Spotify
  listeners: int("listeners").default(0),
  saves: int("saves").default(0),
  category: varchar("category", { length: 100 }),
  tags: text("tags"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type ImportedAnalytic = typeof importedAnalytics.$inferSelect;
export type InsertImportedAnalytic = typeof importedAnalytics.$inferInsert;

// Data Imports table - tracks import history
export const dataImports = mysqlTable("dataImports", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull(),
  fileName: varchar("fileName", { length: 255 }).notNull(),
  fileUrl: text("fileUrl"), // S3 URL for original file
  sourceType: varchar("sourceType", { length: 50 }).notNull(), // distrokid, youtube, spotify_artists
  recordCount: int("recordCount").default(0),
  totalEarningsCents: int("totalEarningsCents").default(0),
  dateRangeStart: timestamp("dateRangeStart"),
  dateRangeEnd: timestamp("dateRangeEnd"),
  status: varchar("status", { length: 50 }).default("pending"), // pending, processing, completed, failed
  errorMessage: text("errorMessage"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  processedAt: timestamp("processedAt"),
});

export type DataImport = typeof dataImports.$inferSelect;
export type InsertDataImport = typeof dataImports.$inferInsert;
