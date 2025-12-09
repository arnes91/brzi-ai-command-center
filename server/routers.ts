import { COOKIE_NAME } from "@shared/const";
import { getSessionCookieOptions } from "./_core/cookies";
import { systemRouter } from "./_core/systemRouter";
import { publicProcedure, protectedProcedure, router } from "./_core/trpc";
import { z } from "zod";
import { invokeLLM } from "./_core/llm";
import * as db from "./db";
import * as spotifyService from "./services/spotify";
import * as youtubeService from "./services/youtube";
import * as fileParser from "./services/fileParser";
import { storagePut } from "./storage";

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

  // ============================================
  // DATA IMPORTS
  // ============================================
  dataImports: router({
    list: protectedProcedure.query(async ({ ctx }) => {
      return db.getDataImportsByUser(ctx.user.id);
    }),
    
    getById: protectedProcedure
      .input(z.object({ id: z.number() }))
      .query(async ({ input }) => {
        return db.getDataImportById(input.id);
      }),
    
    parseFile: protectedProcedure
      .input(z.object({
        content: z.string(),
        fileName: z.string(),
      }))
      .mutation(async ({ input }) => {
        const parsed = fileParser.parseDelimitedFile(input.content);
        const sourceType = fileParser.detectSourceType(parsed.headers);
        return {
          headers: parsed.headers,
          rowCount: parsed.rowCount,
          sourceType,
          preview: parsed.rows.slice(0, 10), // First 10 rows for preview
          delimiter: parsed.delimiter,
        };
      }),
    
    importEarnings: protectedProcedure
      .input(z.object({
        content: z.string(),
        fileName: z.string(),
        sourceType: z.enum(["distrokid", "spotify_artists", "youtube"]),
      }))
      .mutation(async ({ ctx, input }) => {
        const parsed = fileParser.parseDelimitedFile(input.content);
        
        // Create import record
        const importResult = await db.createDataImport({
          userId: ctx.user.id,
          fileName: input.fileName,
          sourceType: input.sourceType,
          status: "processing",
          recordCount: parsed.rowCount,
        });
        
        // Get the import ID (MySQL returns insertId)
        const importId = Number((importResult as any)[0]?.insertId || 1);
        
        try {
          if (input.sourceType === "distrokid") {
            const earnings = parsed.rows.map(row => {
              const mapped = fileParser.mapDistroKidRow(row);
              return {
                userId: ctx.user.id,
                importId,
                reportingDate: mapped.reportingDate,
                saleMonth: mapped.saleMonth,
                store: mapped.store,
                artist: mapped.artist,
                title: mapped.title,
                isrc: mapped.isrc,
                upc: mapped.upc,
                quantity: mapped.quantity,
                earningsCents: mapped.earningsCents,
                country: undefined,
              };
            });
            
            await db.createImportedEarnings(earnings);
            
            const totalEarnings = earnings.reduce((sum, e) => sum + (e.earningsCents || 0), 0);
            await db.updateDataImport(importId, {
              status: "completed",
              totalEarningsCents: totalEarnings,
              processedAt: new Date(),
            });
          } else if (input.sourceType === "youtube" || input.sourceType === "spotify_artists") {
            const analytics = parsed.rows.map(row => {
              if (input.sourceType === "youtube") {
                const mapped = fileParser.mapYouTubeRow(row);
                return {
                  userId: ctx.user.id,
                  importId,
                  date: mapped.date || new Date(),
                  source: "youtube",
                  contentTitle: mapped.contentTitle,
                  contentId: mapped.contentId,
                  views: mapped.views,
                  watchTimeMinutes: mapped.watchTimeMinutes,
                  subscribers: mapped.subscribers,
                  likes: mapped.likes,
                  comments: mapped.comments,
                  shares: mapped.shares,
                  impressions: mapped.impressions,
                  ctr: mapped.ctr,
                  estimatedRevenueCents: mapped.estimatedRevenueCents,
                };
              } else {
                const mapped = fileParser.mapSpotifyArtistsRow(row);
                return {
                  userId: ctx.user.id,
                  importId,
                  date: mapped.date || new Date(),
                  source: "spotify_artists",
                  contentTitle: mapped.contentTitle,
                  streams: mapped.streams,
                  listeners: mapped.listeners,
                  saves: mapped.saves,
                };
              }
            });
            
            await db.createImportedAnalytics(analytics);
            await db.updateDataImport(importId, {
              status: "completed",
              processedAt: new Date(),
            });
          }
          
          return { success: true, importId, recordCount: parsed.rowCount };
        } catch (error) {
          await db.updateDataImport(importId, {
            status: "failed",
            errorMessage: String(error),
          });
          throw error;
        }
      }),
    
    deleteImport: protectedProcedure
      .input(z.object({ id: z.number() }))
      .mutation(async ({ input }) => {
        const importData = await db.getDataImportById(input.id);
        if (!importData) throw new Error("Import not found");
        
        if (importData.sourceType === "distrokid") {
          await db.deleteImportedEarningsByImport(input.id);
        } else {
          await db.deleteImportedAnalyticsByImport(input.id);
        }
        
        return { success: true };
      }),
  }),

  // ============================================
  // IMPORTED EARNINGS
  // ============================================
  importedEarnings: router({
    list: protectedProcedure
      .input(z.object({
        store: z.string().optional(),
        startDate: z.date().optional(),
        endDate: z.date().optional(),
        search: z.string().optional(),
        category: z.string().optional(),
        limit: z.number().optional().default(50),
        offset: z.number().optional().default(0),
      }).optional())
      .query(async ({ ctx, input }) => {
        return db.getImportedEarningsByUser(ctx.user.id, input);
      }),
    
    summaryByStore: protectedProcedure.query(async ({ ctx }) => {
      return db.getEarningsSummaryByStore(ctx.user.id);
    }),
    
    summaryByMonth: protectedProcedure.query(async ({ ctx }) => {
      return db.getEarningsSummaryByMonth(ctx.user.id);
    }),
    
    updateCategory: protectedProcedure
      .input(z.object({ id: z.number(), category: z.string() }))
      .mutation(async ({ input }) => {
        await db.updateEarningCategory(input.id, input.category);
        return { success: true };
      }),
    
    updateTags: protectedProcedure
      .input(z.object({ id: z.number(), tags: z.string() }))
      .mutation(async ({ input }) => {
        await db.updateEarningTags(input.id, input.tags);
        return { success: true };
      }),
    
    exportAll: protectedProcedure.query(async ({ ctx }) => {
      const data = await db.getAllImportedEarningsForExport(ctx.user.id);
      return data;
    }),
  }),

  // ============================================
  // IMPORTED ANALYTICS
  // ============================================
  importedAnalytics: router({
    list: protectedProcedure
      .input(z.object({
        source: z.string().optional(),
        startDate: z.date().optional(),
        endDate: z.date().optional(),
        search: z.string().optional(),
        limit: z.number().optional().default(50),
        offset: z.number().optional().default(0),
      }).optional())
      .query(async ({ ctx, input }) => {
        return db.getImportedAnalyticsByUser(ctx.user.id, input);
      }),
    
    exportAll: protectedProcedure.query(async ({ ctx }) => {
      const data = await db.getAllImportedAnalyticsForExport(ctx.user.id);
      return data;
    }),
  }),
});

export type AppRouter = typeof appRouter;
