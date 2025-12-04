import { describe, expect, it, vi, beforeEach } from "vitest";
import { appRouter } from "./routers";
import type { TrpcContext } from "./_core/context";

// Mock the database module
vi.mock("./db", () => ({
  getDashboardStats: vi.fn().mockResolvedValue({
    totalTracks: 5,
    totalStreams: 10000,
    totalRevenue: 5000,
    activeCampaigns: 2,
  }),
  getTracksByUser: vi.fn().mockResolvedValue([
    { id: 1, title: "Test Track", artist: "Test Artist", platform: "spotify", lifetimeStreams: 1000 },
  ]),
  createTrack: vi.fn().mockResolvedValue({ insertId: 1 }),
  updateTrack: vi.fn().mockResolvedValue({ affectedRows: 1 }),
  deleteTrack: vi.fn().mockResolvedValue({ affectedRows: 1 }),
  getAnalyticsByUser: vi.fn().mockResolvedValue([]),
  createAnalytics: vi.fn().mockResolvedValue({ insertId: 1 }),
  getRevenueByUser: vi.fn().mockResolvedValue([]),
  createRevenue: vi.fn().mockResolvedValue({ insertId: 1 }),
  getPromptsByUser: vi.fn().mockResolvedValue([]),
  createPrompt: vi.fn().mockResolvedValue({ insertId: 1 }),
  updatePrompt: vi.fn().mockResolvedValue({ affectedRows: 1 }),
  deletePrompt: vi.fn().mockResolvedValue({ affectedRows: 1 }),
  getConversationsByUser: vi.fn().mockResolvedValue([]),
  getMessagesByConversation: vi.fn().mockResolvedValue([]),
  createConversation: vi.fn().mockResolvedValue({ insertId: 1 }),
  addMessage: vi.fn().mockResolvedValue({ insertId: 1 }),
  getCampaignsByUser: vi.fn().mockResolvedValue([]),
  createCampaign: vi.fn().mockResolvedValue({ insertId: 1 }),
  updateCampaign: vi.fn().mockResolvedValue({ affectedRows: 1 }),
  getTasksByUser: vi.fn().mockResolvedValue([]),
  createTask: vi.fn().mockResolvedValue({ insertId: 1 }),
  updateTask: vi.fn().mockResolvedValue({ affectedRows: 1 }),
  deleteTask: vi.fn().mockResolvedValue({ affectedRows: 1 }),
}));

// Mock LLM
vi.mock("./_core/llm", () => ({
  invokeLLM: vi.fn().mockResolvedValue({
    choices: [{ message: { content: "This is a test AI response." } }],
  }),
}));

type AuthenticatedUser = NonNullable<TrpcContext["user"]>;

function createAuthContext(): TrpcContext {
  const user: AuthenticatedUser = {
    id: 1,
    openId: "test-user-123",
    email: "test@example.com",
    name: "Test User",
    loginMethod: "manus",
    role: "user",
    createdAt: new Date(),
    updatedAt: new Date(),
    lastSignedIn: new Date(),
  };

  return {
    user,
    req: {
      protocol: "https",
      headers: {},
    } as TrpcContext["req"],
    res: {
      clearCookie: vi.fn(),
    } as unknown as TrpcContext["res"],
  };
}

describe("Dashboard Router", () => {
  it("returns dashboard stats for authenticated user", async () => {
    const ctx = createAuthContext();
    const caller = appRouter.createCaller(ctx);

    const result = await caller.dashboard.stats();

    expect(result).toEqual({
      totalTracks: 5,
      totalStreams: 10000,
      totalRevenue: 5000,
      activeCampaigns: 2,
    });
  });
});

describe("Tracks Router", () => {
  it("lists tracks for authenticated user", async () => {
    const ctx = createAuthContext();
    const caller = appRouter.createCaller(ctx);

    const result = await caller.tracks.list();

    expect(result).toHaveLength(1);
    expect(result[0].title).toBe("Test Track");
  });

  it("creates a new track", async () => {
    const ctx = createAuthContext();
    const caller = appRouter.createCaller(ctx);

    const result = await caller.tracks.create({
      title: "New Track",
      artist: "New Artist",
    });

    expect(result).toEqual({ insertId: 1 });
  });

  it("deletes a track", async () => {
    const ctx = createAuthContext();
    const caller = appRouter.createCaller(ctx);

    const result = await caller.tracks.delete({ id: 1 });

    expect(result).toEqual({ affectedRows: 1 });
  });
});

describe("Tasks Router", () => {
  it("lists tasks for authenticated user", async () => {
    const ctx = createAuthContext();
    const caller = appRouter.createCaller(ctx);

    const result = await caller.tasks.list();

    expect(Array.isArray(result)).toBe(true);
  });

  it("creates a new task", async () => {
    const ctx = createAuthContext();
    const caller = appRouter.createCaller(ctx);

    const result = await caller.tasks.create({
      title: "Test Task",
      priority: "high",
    });

    expect(result).toEqual({ insertId: 1 });
  });

  it("updates a task status", async () => {
    const ctx = createAuthContext();
    const caller = appRouter.createCaller(ctx);

    const result = await caller.tasks.update({
      id: 1,
      status: "done",
    });

    expect(result).toEqual({ affectedRows: 1 });
  });
});

describe("Prompts Router", () => {
  it("lists prompts for authenticated user", async () => {
    const ctx = createAuthContext();
    const caller = appRouter.createCaller(ctx);

    const result = await caller.prompts.list();

    expect(Array.isArray(result)).toBe(true);
  });

  it("creates a new prompt", async () => {
    const ctx = createAuthContext();
    const caller = appRouter.createCaller(ctx);

    const result = await caller.prompts.create({
      name: "Test Prompt",
      category: "General",
      content: "This is a test prompt content",
    });

    expect(result).toEqual({ insertId: 1 });
  });
});

describe("Campaigns Router", () => {
  it("lists campaigns for authenticated user", async () => {
    const ctx = createAuthContext();
    const caller = appRouter.createCaller(ctx);

    const result = await caller.campaigns.list();

    expect(Array.isArray(result)).toBe(true);
  });

  it("creates a new campaign", async () => {
    const ctx = createAuthContext();
    const caller = appRouter.createCaller(ctx);

    const result = await caller.campaigns.create({
      name: "Summer Campaign",
      platform: "instagram",
      budget: 10000,
    });

    expect(result).toEqual({ insertId: 1 });
  });
});

describe("Revenue Router", () => {
  it("lists revenue entries for authenticated user", async () => {
    const ctx = createAuthContext();
    const caller = appRouter.createCaller(ctx);

    const result = await caller.revenue.list();

    expect(Array.isArray(result)).toBe(true);
  });

  it("creates a new revenue entry", async () => {
    const ctx = createAuthContext();
    const caller = appRouter.createCaller(ctx);

    const result = await caller.revenue.create({
      month: "2024-01",
      platform: "spotify",
      grossUsd: 5000,
      streams: 10000,
    });

    expect(result).toEqual({ insertId: 1 });
  });
});

describe("AI Router", () => {
  it("lists conversations for authenticated user", async () => {
    const ctx = createAuthContext();
    const caller = appRouter.createCaller(ctx);

    const result = await caller.ai.conversations();

    expect(Array.isArray(result)).toBe(true);
  });

  it("creates a new conversation", async () => {
    const ctx = createAuthContext();
    const caller = appRouter.createCaller(ctx);

    const result = await caller.ai.createConversation({
      title: "Test Conversation",
    });

    expect(result).toEqual({ insertId: 1 });
  });

  it("generates a quick insight", async () => {
    const ctx = createAuthContext();
    const caller = appRouter.createCaller(ctx);

    const result = await caller.ai.quickInsight({});

    expect(result.insight).toBe("This is a test AI response.");
  });
});
