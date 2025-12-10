# Development Guide

This guide provides detailed instructions for developing and extending the Brzi AI Command Center.

## Architecture Overview

The application follows a modern full-stack architecture with clear separation of concerns:

```
┌─────────────────────────────────────────────────────────────┐
│                      Frontend (React 19)                     │
│  ┌─────────┐  ┌─────────┐  ┌─────────┐  ┌─────────────────┐ │
│  │  Pages  │  │Components│  │ Hooks   │  │  tRPC Client   │ │
│  └────┬────┘  └────┬────┘  └────┬────┘  └────────┬────────┘ │
└───────┼────────────┼───────────┼─────────────────┼──────────┘
        │            │           │                 │
        └────────────┴───────────┴─────────────────┘
                              │
                    ┌─────────▼─────────┐
                    │   tRPC Protocol   │
                    └─────────┬─────────┘
                              │
┌─────────────────────────────┼───────────────────────────────┐
│                      Backend (Express)                       │
│  ┌─────────────┐  ┌────────▼────────┐  ┌──────────────────┐ │
│  │  Services   │  │    Routers      │  │   Auth/Context   │ │
│  │ (Spotify,   │  │  (Procedures)   │  │                  │ │
│  │  YouTube)   │  └────────┬────────┘  └──────────────────┘ │
│  └─────────────┘           │                                 │
│                   ┌────────▼────────┐                        │
│                   │    Database     │                        │
│                   │  (Drizzle ORM)  │                        │
│                   └─────────────────┘                        │
└─────────────────────────────────────────────────────────────┘
```

## Development Workflow

### 1. Database Changes

When modifying the database schema:

```bash
# 1. Edit the schema file
# drizzle/schema.ts

# 2. Generate and apply migrations
pnpm db:push

# 3. Update db.ts with new queries
# server/db.ts
```

**Schema Best Practices:**
- Use `int` for IDs with `autoincrement()`
- Store money as cents (integer) to avoid floating-point issues
- Use `timestamp` for dates with `defaultNow()`
- Add proper indexes for frequently queried columns

### 2. Backend Development

**Adding a New Procedure:**

```typescript
// server/routers.ts
import { z } from "zod";
import { protectedProcedure, router } from "./_core/trpc";

export const appRouter = router({
  // ... existing routers
  
  myFeature: router({
    list: protectedProcedure.query(async ({ ctx }) => {
      // ctx.user contains the authenticated user
      return await getMyFeatureItems(ctx.user.id);
    }),
    
    create: protectedProcedure
      .input(z.object({
        name: z.string().min(1),
        value: z.number().positive(),
      }))
      .mutation(async ({ ctx, input }) => {
        return await createMyFeatureItem(ctx.user.id, input);
      }),
  }),
});
```

**Procedure Types:**
- `publicProcedure` - No authentication required
- `protectedProcedure` - Requires authenticated user

### 3. Frontend Development

**Creating a New Page:**

```tsx
// client/src/pages/MyFeature.tsx
import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export default function MyFeature() {
  const { data, isLoading } = trpc.myFeature.list.useQuery();
  const createMutation = trpc.myFeature.create.useMutation({
    onSuccess: () => {
      // Invalidate and refetch
      trpc.useUtils().myFeature.list.invalidate();
    },
  });

  if (isLoading) {
    return <div>Loading...</div>;
  }

  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold mb-4">My Feature</h1>
      {data?.map((item) => (
        <Card key={item.id}>
          <CardHeader>
            <CardTitle>{item.name}</CardTitle>
          </CardHeader>
          <CardContent>
            <p>{item.value}</p>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
```

**Registering the Route:**

```tsx
// client/src/App.tsx
import MyFeature from "./pages/MyFeature";

function Router() {
  return (
    <Switch>
      {/* ... existing routes */}
      <Route path="/my-feature" component={MyFeature} />
    </Switch>
  );
}
```

### 4. Testing

**Writing Tests:**

```typescript
// server/my-feature.test.ts
import { describe, expect, it } from "vitest";
import { appRouter } from "./routers";

describe("myFeature", () => {
  it("creates an item successfully", async () => {
    const ctx = createTestContext({ userId: 1 });
    const caller = appRouter.createCaller(ctx);
    
    const result = await caller.myFeature.create({
      name: "Test Item",
      value: 100,
    });
    
    expect(result.id).toBeDefined();
    expect(result.name).toBe("Test Item");
  });
});
```

**Running Tests:**

```bash
# Run all tests
pnpm test

# Run specific test file
pnpm test server/my-feature.test.ts

# Watch mode
pnpm test --watch
```

## API Services

### Spotify API Integration

The Spotify service (`server/services/spotify.ts`) provides:

```typescript
// Get artist profile
const artist = await getArtistProfile("7ATJUlhB74YW6Gp1oPv6Fm");

// Get top tracks
const tracks = await getArtistTopTracks("7ATJUlhB74YW6Gp1oPv6Fm", "US");
```

**Authentication Flow:**
1. Client credentials grant (no user login required)
2. Access token cached for 1 hour
3. Automatic refresh on expiration

### YouTube API Integration

The YouTube service (`server/services/youtube.ts`) provides:

```typescript
// Get channel by handle
const channel = await getChannelByHandle("brziarzi");

// Get channel statistics
const stats = await getChannelStats("UC...");
```

### File Parser Service

The file parser (`server/services/fileParser.ts`) handles:

```typescript
// Parse uploaded file
const result = parseDelimitedFile(fileContent);
// Returns: { headers, rows, delimiter, rowCount }

// Detect source type
const sourceType = detectSourceType(headers);
// Returns: "distrokid" | "spotify_artists" | "youtube" | "unknown"

// Map to schema
const mappedRow = mapDistroKidRow(row);
```

## Database Schema

### Core Tables

| Table | Purpose |
|-------|---------|
| `users` | User accounts with OAuth data |
| `tracks` | Music releases with metadata |
| `analytics` | Streaming/view statistics |
| `revenue` | Earnings records |
| `campaigns` | Marketing campaigns |
| `tasks` | Task management |
| `prompts` | AI prompt library |
| `conversations` | AI chat history |

### Import Tables

| Table | Purpose |
|-------|---------|
| `dataImports` | Import job metadata |
| `importedEarnings` | Parsed earnings data |
| `importedSpotifyAnalytics` | Spotify streaming data |
| `importedYouTubeAnalytics` | YouTube metrics |

## Styling Guidelines

### Tailwind CSS 4

The project uses Tailwind CSS 4 with custom theme variables:

```css
/* client/src/index.css */
@theme inline {
  --color-primary: oklch(0.7 0.15 280);
  --color-accent: oklch(0.8 0.2 145);
  --color-background: oklch(0.15 0.02 280);
}
```

### Component Library

Use shadcn/ui components from `@/components/ui/*`:

```tsx
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Dialog } from "@/components/ui/dialog";
```

### Dark Theme

The application uses a dark cyberpunk theme. Key colors:
- Primary: Purple (#a855f7)
- Accent: Green (#22c55e)
- Background: Dark slate (#0f172a)

## Deployment

### Manus Platform

The application is optimized for Manus deployment:

1. Push changes to the repository
2. Create a checkpoint via `webdev_save_checkpoint`
3. Click "Publish" in the Manus UI

### External Deployment

For deployment outside Manus:

1. Build the application:
   ```bash
   pnpm build
   ```

2. Set environment variables on your host

3. Start the production server:
   ```bash
   pnpm start
   ```

## Troubleshooting

### Common Issues

**Database Connection Failed:**
- Check `DATABASE_URL` format
- Ensure SSL is enabled for remote databases
- Verify network connectivity

**Spotify API Errors:**
- Verify client credentials
- Check rate limits (429 errors)
- Ensure artist ID is valid

**Build Errors:**
- Run `pnpm check` for TypeScript errors
- Clear node_modules and reinstall
- Check for circular imports

### Debug Mode

Enable verbose logging:

```bash
DEBUG=* pnpm dev
```

## Resources

- [tRPC Documentation](https://trpc.io/docs)
- [Drizzle ORM](https://orm.drizzle.team/)
- [Spotify Web API](https://developer.spotify.com/documentation/web-api)
- [YouTube Data API](https://developers.google.com/youtube/v3)
- [shadcn/ui Components](https://ui.shadcn.com/)
