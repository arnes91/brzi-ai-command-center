# API Reference

This document describes all tRPC procedures available in the Brzi AI Command Center.

## Authentication

### `auth.me`
**Type:** Query (Public)

Returns the currently authenticated user or `null` if not logged in.

```typescript
const { data: user } = trpc.auth.me.useQuery();
// Returns: User | null
```

### `auth.logout`
**Type:** Mutation (Public)

Clears the session cookie and logs out the user.

```typescript
const logout = trpc.auth.logout.useMutation();
await logout.mutateAsync();
// Returns: { success: true }
```

---

## Tracks

### `tracks.list`
**Type:** Query (Protected)

Returns all tracks for the authenticated user.

```typescript
const { data: tracks } = trpc.tracks.list.useQuery();
// Returns: Track[]
```

### `tracks.create`
**Type:** Mutation (Protected)

Creates a new track.

**Input:**
| Field | Type | Required | Description |
|-------|------|----------|-------------|
| title | string | Yes | Track title |
| artist | string | No | Artist name |
| album | string | No | Album name |
| isrc | string | No | ISRC code |
| releaseDate | Date | No | Release date |
| status | string | No | draft, released, scheduled |

```typescript
const create = trpc.tracks.create.useMutation();
await create.mutateAsync({
  title: "GLITCH WAIFU",
  artist: "Brzi Arzi",
  status: "released"
});
```

### `tracks.update`
**Type:** Mutation (Protected)

Updates an existing track.

### `tracks.delete`
**Type:** Mutation (Protected)

Deletes a track by ID.

---

## Analytics

### `analytics.getStats`
**Type:** Query (Protected)

Returns aggregated statistics for the dashboard.

```typescript
const { data: stats } = trpc.analytics.getStats.useQuery();
// Returns: {
//   totalStreams: number,
//   totalRevenue: number,
//   totalTracks: number,
//   monthlyGrowth: number
// }
```

### `analytics.getStreamingData`
**Type:** Query (Protected)

Returns streaming data for charts.

**Input:**
| Field | Type | Required | Description |
|-------|------|----------|-------------|
| period | string | No | 7d, 30d, 90d, 1y |

---

## Revenue

### `revenue.list`
**Type:** Query (Protected)

Returns all revenue entries.

### `revenue.create`
**Type:** Mutation (Protected)

Creates a new revenue entry.

**Input:**
| Field | Type | Required | Description |
|-------|------|----------|-------------|
| platform | string | Yes | spotify, apple_music, youtube, etc. |
| amountCents | number | Yes | Amount in cents |
| period | string | No | Reporting period |
| trackId | number | No | Associated track ID |

### `revenue.calculatePayout`
**Type:** Query (Protected)

Calculates estimated payout based on streams.

**Input:**
| Field | Type | Required | Description |
|-------|------|----------|-------------|
| streams | number | Yes | Number of streams |
| platform | string | No | Platform for rate calculation |

---

## Campaigns

### `campaigns.list`
**Type:** Query (Protected)

Returns all marketing campaigns.

### `campaigns.create`
**Type:** Mutation (Protected)

Creates a new campaign.

**Input:**
| Field | Type | Required | Description |
|-------|------|----------|-------------|
| name | string | Yes | Campaign name |
| platform | string | No | Target platform |
| budget | number | No | Budget in cents |
| startDate | Date | No | Start date |
| endDate | Date | No | End date |
| status | string | No | draft, active, completed |

---

## Tasks

### `tasks.list`
**Type:** Query (Protected)

Returns all tasks for the user.

### `tasks.create`
**Type:** Mutation (Protected)

Creates a new task.

**Input:**
| Field | Type | Required | Description |
|-------|------|----------|-------------|
| title | string | Yes | Task title |
| description | string | No | Task description |
| priority | string | No | low, medium, high |
| dueDate | Date | No | Due date |
| status | string | No | pending, in_progress, completed |

### `tasks.updateStatus`
**Type:** Mutation (Protected)

Updates task status.

---

## Prompts

### `prompts.list`
**Type:** Query (Protected)

Returns all prompts, optionally filtered by category.

**Input:**
| Field | Type | Required | Description |
|-------|------|----------|-------------|
| category | string | No | Filter by category |
| search | string | No | Search in title/content |

### `prompts.create`
**Type:** Mutation (Protected)

Creates a new prompt.

**Input:**
| Field | Type | Required | Description |
|-------|------|----------|-------------|
| title | string | Yes | Prompt title |
| content | string | Yes | Prompt content |
| category | string | No | Category name |
| tags | string | No | Comma-separated tags |

---

## AI

### `ai.chat`
**Type:** Mutation (Protected)

Sends a message to the AI and receives a response.

**Input:**
| Field | Type | Required | Description |
|-------|------|----------|-------------|
| message | string | Yes | User message |
| conversationId | number | No | Existing conversation ID |

```typescript
const chat = trpc.ai.chat.useMutation();
const response = await chat.mutateAsync({
  message: "What's the best strategy for releasing a new single?"
});
// Returns: { response: string, conversationId: number }
```

### `ai.quickInsight`
**Type:** Query (Protected)

Generates a quick AI insight for the dashboard.

---

## Spotify

### `spotify.getArtist`
**Type:** Query (Protected)

Fetches artist profile from Spotify API.

```typescript
const { data: artist } = trpc.spotify.getArtist.useQuery();
// Returns: {
//   name: string,
//   followers: number,
//   popularity: number,
//   genres: string[],
//   images: { url: string }[]
// }
```

### `spotify.getTopTracks`
**Type:** Query (Protected)

Fetches artist's top tracks.

---

## YouTube

### `youtube.getChannels`
**Type:** Query (Protected)

Fetches YouTube channel statistics.

```typescript
const { data: channels } = trpc.youtube.getChannels.useQuery();
// Returns: YouTubeChannel[]
```

---

## Data Import

### `dataImport.parseFile`
**Type:** Mutation (Protected)

Parses an uploaded file and returns preview data.

**Input:**
| Field | Type | Required | Description |
|-------|------|----------|-------------|
| content | string | Yes | File content (base64 or text) |
| filename | string | Yes | Original filename |

```typescript
const parse = trpc.dataImport.parseFile.useMutation();
const result = await parse.mutateAsync({
  content: fileContent,
  filename: "earnings.tsv"
});
// Returns: {
//   headers: string[],
//   preview: object[],
//   rowCount: number,
//   sourceType: string
// }
```

### `dataImport.importData`
**Type:** Mutation (Protected)

Imports parsed data into the database.

**Input:**
| Field | Type | Required | Description |
|-------|------|----------|-------------|
| sourceType | string | Yes | distrokid, spotify_artists, youtube |
| rows | object[] | Yes | Parsed row data |

### `dataImport.listImports`
**Type:** Query (Protected)

Returns history of data imports.

### `dataImport.getEarnings`
**Type:** Query (Protected)

Returns imported earnings with filtering.

**Input:**
| Field | Type | Required | Description |
|-------|------|----------|-------------|
| platform | string | No | Filter by platform |
| startDate | Date | No | Start of date range |
| endDate | Date | No | End of date range |
| category | string | No | Filter by category |

---

## Error Handling

All procedures may return the following error codes:

| Code | Description |
|------|-------------|
| UNAUTHORIZED | User not authenticated |
| FORBIDDEN | User lacks permission |
| NOT_FOUND | Resource not found |
| BAD_REQUEST | Invalid input data |
| INTERNAL_SERVER_ERROR | Server error |

**Error Response Format:**
```typescript
{
  code: string,
  message: string,
  data?: object
}
```
