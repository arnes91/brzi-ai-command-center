import { eq } from "drizzle-orm";
import { drizzle } from "drizzle-orm/mysql2";
import { 
  InsertUser, users, 
  tracks, InsertTrack,
  analytics as analyticsTable, InsertAnalytics,
  revenue as revenueTable, InsertRevenue,
  prompts as promptsTable, InsertPrompt,
  aiConversations as aiConversationsTable,
  aiMessages as aiMessagesTable,
  campaigns as campaignsTable, InsertCampaign,
  tasks as tasksTable, InsertTask
} from "../drizzle/schema";
import { ENV } from './_core/env';

let _db: ReturnType<typeof drizzle> | null = null;

// Lazily create the drizzle instance so local tooling can run without a DB.
export async function getDb() {
  if (!_db && process.env.DATABASE_URL) {
    try {
      _db = drizzle(process.env.DATABASE_URL);
    } catch (error) {
      console.warn("[Database] Failed to connect:", error);
      _db = null;
    }
  }
  return _db;
}

export async function upsertUser(user: InsertUser): Promise<void> {
  if (!user.openId) {
    throw new Error("User openId is required for upsert");
  }

  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot upsert user: database not available");
    return;
  }

  try {
    const values: InsertUser = {
      openId: user.openId,
    };
    const updateSet: Record<string, unknown> = {};

    const textFields = ["name", "email", "loginMethod"] as const;
    type TextField = (typeof textFields)[number];

    const assignNullable = (field: TextField) => {
      const value = user[field];
      if (value === undefined) return;
      const normalized = value ?? null;
      values[field] = normalized;
      updateSet[field] = normalized;
    };

    textFields.forEach(assignNullable);

    if (user.lastSignedIn !== undefined) {
      values.lastSignedIn = user.lastSignedIn;
      updateSet.lastSignedIn = user.lastSignedIn;
    }
    if (user.role !== undefined) {
      values.role = user.role;
      updateSet.role = user.role;
    } else if (user.openId === ENV.ownerOpenId) {
      values.role = 'admin';
      updateSet.role = 'admin';
    }

    if (!values.lastSignedIn) {
      values.lastSignedIn = new Date();
    }

    if (Object.keys(updateSet).length === 0) {
      updateSet.lastSignedIn = new Date();
    }

    await db.insert(users).values(values).onDuplicateKeyUpdate({
      set: updateSet,
    });
  } catch (error) {
    console.error("[Database] Failed to upsert user:", error);
    throw error;
  }
}

export async function getUserByOpenId(openId: string) {
  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot get user: database not available");
    return undefined;
  }

  const result = await db.select().from(users).where(eq(users.openId, openId)).limit(1);

  return result.length > 0 ? result[0] : undefined;
}

// ============================================
// TRACKS QUERIES
// ============================================

export async function getTracksByUser(userId: number) {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(tracks).where(eq(tracks.userId, userId)).orderBy(tracks.createdAt);
}

export async function createTrack(track: InsertTrack) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  const result = await db.insert(tracks).values(track);
  return result;
}

export async function updateTrack(id: number, data: Partial<InsertTrack>) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db.update(tracks).set(data).where(eq(tracks.id, id));
}

export async function deleteTrack(id: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db.delete(tracks).where(eq(tracks.id, id));
}

// ============================================
// ANALYTICS QUERIES
// ============================================

export async function getAnalyticsByUser(userId: number, limit = 30) {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(analyticsTable).where(eq(analyticsTable.userId, userId)).orderBy(analyticsTable.date).limit(limit);
}

export async function createAnalytics(data: InsertAnalytics) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  return db.insert(analyticsTable).values(data);
}

// ============================================
// REVENUE QUERIES
// ============================================

export async function getRevenueByUser(userId: number) {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(revenueTable).where(eq(revenueTable.userId, userId)).orderBy(revenueTable.month);
}

export async function createRevenue(data: InsertRevenue) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  return db.insert(revenueTable).values(data);
}

// ============================================
// PROMPTS QUERIES
// ============================================

export async function getPromptsByUser(userId: number) {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(promptsTable).where(eq(promptsTable.userId, userId)).orderBy(promptsTable.category);
}

export async function createPrompt(data: InsertPrompt) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  return db.insert(promptsTable).values(data);
}

export async function updatePrompt(id: number, data: Partial<InsertPrompt>) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db.update(promptsTable).set(data).where(eq(promptsTable.id, id));
}

export async function deletePrompt(id: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db.delete(promptsTable).where(eq(promptsTable.id, id));
}

// ============================================
// AI CONVERSATIONS QUERIES
// ============================================

export async function getConversationsByUser(userId: number) {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(aiConversationsTable).where(eq(aiConversationsTable.userId, userId)).orderBy(aiConversationsTable.updatedAt);
}

export async function createConversation(userId: number, title?: string) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  const result = await db.insert(aiConversationsTable).values({ userId, title });
  return result;
}

export async function getMessagesByConversation(conversationId: number) {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(aiMessagesTable).where(eq(aiMessagesTable.conversationId, conversationId)).orderBy(aiMessagesTable.createdAt);
}

export async function addMessage(conversationId: number, role: string, content: string) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  return db.insert(aiMessagesTable).values({ conversationId, role, content });
}

// ============================================
// CAMPAIGNS QUERIES
// ============================================

export async function getCampaignsByUser(userId: number) {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(campaignsTable).where(eq(campaignsTable.userId, userId)).orderBy(campaignsTable.createdAt);
}

export async function createCampaign(data: InsertCampaign) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  return db.insert(campaignsTable).values(data);
}

export async function updateCampaign(id: number, data: Partial<InsertCampaign>) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db.update(campaignsTable).set(data).where(eq(campaignsTable.id, id));
}

// ============================================
// TASKS QUERIES
// ============================================

export async function getTasksByUser(userId: number) {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(tasksTable).where(eq(tasksTable.userId, userId)).orderBy(tasksTable.dueDate);
}

export async function createTask(data: InsertTask) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  return db.insert(tasksTable).values(data);
}

export async function updateTask(id: number, data: Partial<InsertTask>) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db.update(tasksTable).set(data).where(eq(tasksTable.id, id));
}

export async function deleteTask(id: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db.delete(tasksTable).where(eq(tasksTable.id, id));
}

// ============================================
// DASHBOARD STATS
// ============================================

export async function getDashboardStats(userId: number) {
  const db = await getDb();
  if (!db) return { totalTracks: 0, totalStreams: 0, totalRevenue: 0, activeCampaigns: 0 };
  
  const userTracks = await db.select().from(tracks).where(eq(tracks.userId, userId));
  const userRevenue = await db.select().from(revenueTable).where(eq(revenueTable.userId, userId));
  const userCampaigns = await db.select().from(campaignsTable).where(eq(campaignsTable.userId, userId));
  
  const totalStreams = userTracks.reduce((sum, t) => sum + (t.lifetimeStreams || 0), 0);
  const totalRevenue = userRevenue.reduce((sum, r) => sum + (r.netUsd || 0), 0);
  const activeCampaigns = userCampaigns.filter(c => c.status === 'active').length;
  
  return {
    totalTracks: userTracks.length,
    totalStreams,
    totalRevenue,
    activeCampaigns,
  };
}


// ============================================
// DATA IMPORTS QUERIES
// ============================================

import { 
  dataImports as dataImportsTable, InsertDataImport,
  importedEarnings as importedEarningsTable, InsertImportedEarning,
  importedAnalytics as importedAnalyticsTable, InsertImportedAnalytic
} from "../drizzle/schema";
import { desc, and, gte, lte, like, sql } from "drizzle-orm";

export async function getDataImportsByUser(userId: number) {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(dataImportsTable)
    .where(eq(dataImportsTable.userId, userId))
    .orderBy(desc(dataImportsTable.createdAt));
}

export async function createDataImport(data: InsertDataImport) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  const result = await db.insert(dataImportsTable).values(data);
  return result;
}

export async function updateDataImport(id: number, data: Partial<InsertDataImport>) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db.update(dataImportsTable).set(data).where(eq(dataImportsTable.id, id));
}

export async function getDataImportById(id: number) {
  const db = await getDb();
  if (!db) return null;
  const result = await db.select().from(dataImportsTable).where(eq(dataImportsTable.id, id)).limit(1);
  return result[0] || null;
}

// ============================================
// IMPORTED EARNINGS QUERIES
// ============================================

export async function createImportedEarnings(data: InsertImportedEarning[]) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  if (data.length === 0) return;
  // Insert in batches of 100 to avoid query size limits
  const batchSize = 100;
  for (let i = 0; i < data.length; i += batchSize) {
    const batch = data.slice(i, i + batchSize);
    await db.insert(importedEarningsTable).values(batch);
  }
}

export async function getImportedEarningsByUser(
  userId: number,
  options?: {
    store?: string;
    startDate?: Date;
    endDate?: Date;
    search?: string;
    category?: string;
    limit?: number;
    offset?: number;
  }
) {
  const db = await getDb();
  if (!db) return { data: [], total: 0 };
  
  const conditions = [eq(importedEarningsTable.userId, userId)];
  
  if (options?.store) {
    conditions.push(eq(importedEarningsTable.store, options.store));
  }
  if (options?.startDate) {
    conditions.push(gte(importedEarningsTable.reportingDate, options.startDate));
  }
  if (options?.endDate) {
    conditions.push(lte(importedEarningsTable.reportingDate, options.endDate));
  }
  if (options?.search) {
    conditions.push(like(importedEarningsTable.title, `%${options.search}%`));
  }
  if (options?.category) {
    conditions.push(eq(importedEarningsTable.category, options.category));
  }
  
  const whereClause = and(...conditions);
  
  // Get total count
  const countResult = await db.select({ count: sql<number>`count(*)` })
    .from(importedEarningsTable)
    .where(whereClause);
  const total = countResult[0]?.count || 0;
  
  // Get paginated data
  let query = db.select().from(importedEarningsTable)
    .where(whereClause)
    .orderBy(desc(importedEarningsTable.reportingDate));
  
  if (options?.limit) {
    query = query.limit(options.limit) as typeof query;
  }
  if (options?.offset) {
    query = query.offset(options.offset) as typeof query;
  }
  
  const data = await query;
  return { data, total };
}

export async function getEarningsSummaryByStore(userId: number) {
  const db = await getDb();
  if (!db) return [];
  
  const result = await db.select({
    store: importedEarningsTable.store,
    totalEarnings: sql<number>`SUM(${importedEarningsTable.earningsCents})`,
    totalStreams: sql<number>`SUM(${importedEarningsTable.quantity})`,
    trackCount: sql<number>`COUNT(DISTINCT ${importedEarningsTable.title})`,
  })
    .from(importedEarningsTable)
    .where(eq(importedEarningsTable.userId, userId))
    .groupBy(importedEarningsTable.store);
  
  return result;
}

export async function getEarningsSummaryByMonth(userId: number) {
  const db = await getDb();
  if (!db) return [];
  
  const result = await db.select({
    month: importedEarningsTable.saleMonth,
    totalEarnings: sql<number>`SUM(${importedEarningsTable.earningsCents})`,
    totalStreams: sql<number>`SUM(${importedEarningsTable.quantity})`,
  })
    .from(importedEarningsTable)
    .where(eq(importedEarningsTable.userId, userId))
    .groupBy(importedEarningsTable.saleMonth)
    .orderBy(importedEarningsTable.saleMonth);
  
  return result;
}

export async function updateEarningCategory(id: number, category: string) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db.update(importedEarningsTable)
    .set({ category })
    .where(eq(importedEarningsTable.id, id));
}

export async function updateEarningTags(id: number, tags: string) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db.update(importedEarningsTable)
    .set({ tags })
    .where(eq(importedEarningsTable.id, id));
}

export async function deleteImportedEarningsByImport(importId: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db.delete(importedEarningsTable).where(eq(importedEarningsTable.importId, importId));
}

// ============================================
// IMPORTED ANALYTICS QUERIES
// ============================================

export async function createImportedAnalytics(data: InsertImportedAnalytic[]) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  if (data.length === 0) return;
  const batchSize = 100;
  for (let i = 0; i < data.length; i += batchSize) {
    const batch = data.slice(i, i + batchSize);
    await db.insert(importedAnalyticsTable).values(batch);
  }
}

export async function getImportedAnalyticsByUser(
  userId: number,
  options?: {
    source?: string;
    startDate?: Date;
    endDate?: Date;
    search?: string;
    limit?: number;
    offset?: number;
  }
) {
  const db = await getDb();
  if (!db) return { data: [], total: 0 };
  
  const conditions = [eq(importedAnalyticsTable.userId, userId)];
  
  if (options?.source) {
    conditions.push(eq(importedAnalyticsTable.source, options.source));
  }
  if (options?.startDate) {
    conditions.push(gte(importedAnalyticsTable.date, options.startDate));
  }
  if (options?.endDate) {
    conditions.push(lte(importedAnalyticsTable.date, options.endDate));
  }
  if (options?.search) {
    conditions.push(like(importedAnalyticsTable.contentTitle, `%${options.search}%`));
  }
  
  const whereClause = and(...conditions);
  
  const countResult = await db.select({ count: sql<number>`count(*)` })
    .from(importedAnalyticsTable)
    .where(whereClause);
  const total = countResult[0]?.count || 0;
  
  let query = db.select().from(importedAnalyticsTable)
    .where(whereClause)
    .orderBy(desc(importedAnalyticsTable.date));
  
  if (options?.limit) {
    query = query.limit(options.limit) as typeof query;
  }
  if (options?.offset) {
    query = query.offset(options.offset) as typeof query;
  }
  
  const data = await query;
  return { data, total };
}

export async function deleteImportedAnalyticsByImport(importId: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db.delete(importedAnalyticsTable).where(eq(importedAnalyticsTable.importId, importId));
}

// ============================================
// EXPORT DATA QUERIES
// ============================================

export async function getAllImportedEarningsForExport(userId: number) {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(importedEarningsTable)
    .where(eq(importedEarningsTable.userId, userId))
    .orderBy(desc(importedEarningsTable.reportingDate));
}

export async function getAllImportedAnalyticsForExport(userId: number) {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(importedAnalyticsTable)
    .where(eq(importedAnalyticsTable.userId, userId))
    .orderBy(desc(importedAnalyticsTable.date));
}
