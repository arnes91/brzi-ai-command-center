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
