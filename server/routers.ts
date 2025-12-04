import { COOKIE_NAME } from "@shared/const";
import { getSessionCookieOptions } from "./_core/cookies";
import { systemRouter } from "./_core/systemRouter";
import { publicProcedure, protectedProcedure, router } from "./_core/trpc";
import { z } from "zod";
import { invokeLLM } from "./_core/llm";
import * as db from "./db";
import * as spotifyService from "./services/spotify";
import * as youtubeService from "./services/youtube";

export const appRouter = router({
    // if you need to use socket.io, read and register route in server/_core/index.ts, all api should start with '/api/' so that the gateway can route correctly
  system: systemRouter,
  auth: router({
    me: publicProcedure.query(opts => opts.ctx.user),
    logout: publicProcedure.mutation(({ ctx }) => {
      const cookieOptions = getSessionCookieOptions(ctx.req);
      ctx.res.clearCookie(COOKIE_NAME, { ...cookieOptions, maxAge: -1 });
      return {
        success: true,
      } as const;
    }),
  }),

  // ============================================
  // DASHBOARD
  // ============================================
  dashboard: router({
    stats: protectedProcedure.query(async ({ ctx }) => {
      return db.getDashboardStats(ctx.user.id);
    }),
  }),

  // ============================================
  // TRACKS / RELEASES
  // ============================================
  tracks: router({
    list: protectedProcedure.query(async ({ ctx }) => {
      return db.getTracksByUser(ctx.user.id);
    }),
    create: protectedProcedure
      .input(z.object({
        title: z.string().min(1),
        artist: z.string().min(1),
        isrc: z.string().optional(),
        releaseDate: z.date().optional(),
        platform: z.string().optional(),
        imageUrl: z.string().optional(),
      }))
      .mutation(async ({ ctx, input }) => {
        return db.createTrack({ ...input, userId: ctx.user.id });
      }),
    update: protectedProcedure
      .input(z.object({
        id: z.number(),
        title: z.string().optional(),
        artist: z.string().optional(),
        isrc: z.string().optional(),
        lifetimeStreams: z.number().optional(),
      }))
      .mutation(async ({ input }) => {
        const { id, ...data } = input;
        return db.updateTrack(id, data);
      }),
    delete: protectedProcedure
      .input(z.object({ id: z.number() }))
      .mutation(async ({ input }) => {
        return db.deleteTrack(input.id);
      }),
  }),

  // ============================================
  // ANALYTICS
  // ============================================
  analytics: router({
    list: protectedProcedure
      .input(z.object({ limit: z.number().optional() }).optional())
      .query(async ({ ctx, input }) => {
        return db.getAnalyticsByUser(ctx.user.id, input?.limit);
      }),
    create: protectedProcedure
      .input(z.object({
        trackId: z.number().optional(),
        date: z.date(),
        platform: z.string(),
        streams: z.number().optional(),
        revenue: z.number().optional(),
        listeners: z.number().optional(),
        saves: z.number().optional(),
      }))
      .mutation(async ({ ctx, input }) => {
        return db.createAnalytics({ ...input, userId: ctx.user.id });
      }),
  }),

  // ============================================
  // REVENUE
  // ============================================
  revenue: router({
    list: protectedProcedure.query(async ({ ctx }) => {
      return db.getRevenueByUser(ctx.user.id);
    }),
    create: protectedProcedure
      .input(z.object({
        month: z.string(),
        platform: z.string(),
        grossUsd: z.number().optional(),
        netUsd: z.number().optional(),
        streams: z.number().optional(),
      }))
      .mutation(async ({ ctx, input }) => {
        return db.createRevenue({ ...input, userId: ctx.user.id });
      }),
  }),

  // ============================================
  // PROMPTS LIBRARY
  // ============================================
  prompts: router({
    list: protectedProcedure.query(async ({ ctx }) => {
      return db.getPromptsByUser(ctx.user.id);
    }),
    create: protectedProcedure
      .input(z.object({
        category: z.string(),
        name: z.string(),
        content: z.string(),
        tags: z.string().optional(),
      }))
      .mutation(async ({ ctx, input }) => {
        return db.createPrompt({ ...input, userId: ctx.user.id });
      }),
    update: protectedProcedure
      .input(z.object({
        id: z.number(),
        name: z.string().optional(),
        content: z.string().optional(),
        category: z.string().optional(),
        tags: z.string().optional(),
      }))
      .mutation(async ({ input }) => {
        const { id, ...data } = input;
        return db.updatePrompt(id, data);
      }),
    delete: protectedProcedure
      .input(z.object({ id: z.number() }))
      .mutation(async ({ input }) => {
        return db.deletePrompt(input.id);
      }),
  }),

  // ============================================
  // AI MANAGER
  // ============================================
  ai: router({
    conversations: protectedProcedure.query(async ({ ctx }) => {
      return db.getConversationsByUser(ctx.user.id);
    }),
    messages: protectedProcedure
      .input(z.object({ conversationId: z.number() }))
      .query(async ({ input }) => {
        return db.getMessagesByConversation(input.conversationId);
      }),
    createConversation: protectedProcedure
      .input(z.object({ title: z.string().optional() }))
      .mutation(async ({ ctx, input }) => {
        return db.createConversation(ctx.user.id, input.title);
      }),
    chat: protectedProcedure
      .input(z.object({
        conversationId: z.number(),
        message: z.string(),
      }))
      .mutation(async ({ ctx, input }) => {
        // Save user message
        await db.addMessage(input.conversationId, "user", input.message);
        
        // Get conversation history
        const history = await db.getMessagesByConversation(input.conversationId);
        
        // Build messages for LLM
        const messages = [
          {
            role: "system" as const,
            content: `You are the AI Manager for Brzi AI Command Center, a music industry analytics and management platform. 
You help music artists and producers with:
- Strategic advice for music releases and marketing
- Analyzing streaming performance and revenue
- Content creation strategies for social media
- Industry trends and best practices
- Task prioritization and project management

Be concise, actionable, and data-driven in your responses. Use music industry terminology appropriately.`
          },
          ...history.map(m => ({
            role: m.role as "user" | "assistant",
            content: m.content
          }))
        ];
        
        // Call LLM
        const response = await invokeLLM({ messages });
        const rawContent = response.choices[0]?.message?.content;
        const assistantMessage = typeof rawContent === 'string' ? rawContent : "I apologize, I couldn't generate a response.";
        
        // Save assistant response
        await db.addMessage(input.conversationId, "assistant", assistantMessage);
        
        return { response: assistantMessage };
      }),
    quickInsight: protectedProcedure
      .input(z.object({ context: z.string().optional() }))
      .mutation(async ({ ctx, input }) => {
        const stats = await db.getDashboardStats(ctx.user.id);
        
        const response = await invokeLLM({
          messages: [
            {
              role: "system",
              content: "You are a music industry AI advisor. Provide a brief, actionable daily insight based on the user's stats."
            },
            {
              role: "user",
              content: `My current stats: ${stats.totalTracks} tracks, ${stats.totalStreams} total streams, $${(stats.totalRevenue / 100).toFixed(2)} revenue, ${stats.activeCampaigns} active campaigns. ${input.context || "Give me a strategic tip for today."}`
            }
          ]
        });
        
        const insightContent = response.choices[0]?.message?.content;
        return { insight: typeof insightContent === 'string' ? insightContent : "Focus on consistency in your releases." };
      }),
  }),

  // ============================================
  // CAMPAIGNS
  // ============================================
  campaigns: router({
    list: protectedProcedure.query(async ({ ctx }) => {
      return db.getCampaignsByUser(ctx.user.id);
    }),
    create: protectedProcedure
      .input(z.object({
        name: z.string(),
        trackId: z.number().optional(),
        platform: z.string().optional(),
        budget: z.number().optional(),
        startDate: z.date().optional(),
        endDate: z.date().optional(),
        notes: z.string().optional(),
      }))
      .mutation(async ({ ctx, input }) => {
        return db.createCampaign({ ...input, userId: ctx.user.id });
      }),
    update: protectedProcedure
      .input(z.object({
        id: z.number(),
        name: z.string().optional(),
        status: z.string().optional(),
        spent: z.number().optional(),
        notes: z.string().optional(),
      }))
      .mutation(async ({ input }) => {
        const { id, ...data } = input;
        return db.updateCampaign(id, data);
      }),
  }),

  // ============================================
  // SPOTIFY API
  // ============================================
  spotify: router({
    artistProfile: protectedProcedure.query(async () => {
      return spotifyService.getArtistDashboardStats();
    }),
    topTracks: protectedProcedure.query(async () => {
      const data = await spotifyService.getArtistTopTracks();
      return data.tracks;
    }),
    albums: protectedProcedure.query(async () => {
      const data = await spotifyService.getArtistAlbums();
      return data.items;
    }),
    relatedArtists: protectedProcedure.query(async () => {
      const data = await spotifyService.getRelatedArtists();
      return data.artists;
    }),
  }),

  // ============================================
  // YOUTUBE API
  // ============================================
  youtube: router({
    channels: protectedProcedure.query(async () => {
      return youtubeService.getBrziChannelStats();
    }),
    searchVideos: protectedProcedure
      .input(z.object({ query: z.string(), channelId: z.string().optional() }))
      .query(async ({ input }) => {
        return youtubeService.searchVideos(input.query, input.channelId);
      }),
  }),

  // ============================================
  // TASKS
  // ============================================
  tasks: router({
    list: protectedProcedure.query(async ({ ctx }) => {
      return db.getTasksByUser(ctx.user.id);
    }),
    create: protectedProcedure
      .input(z.object({
        title: z.string(),
        description: z.string().optional(),
        priority: z.string().optional(),
        dueDate: z.date().optional(),
      }))
      .mutation(async ({ ctx, input }) => {
        return db.createTask({ ...input, userId: ctx.user.id });
      }),
    update: protectedProcedure
      .input(z.object({
        id: z.number(),
        title: z.string().optional(),
        status: z.string().optional(),
        priority: z.string().optional(),
        completedAt: z.date().optional(),
      }))
      .mutation(async ({ input }) => {
        const { id, ...data } = input;
        return db.updateTask(id, data);
      }),
    delete: protectedProcedure
      .input(z.object({ id: z.number() }))
      .mutation(async ({ input }) => {
        return db.deleteTask(input.id);
      }),
  }),
});

export type AppRouter = typeof appRouter;
