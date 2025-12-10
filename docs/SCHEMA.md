# Database Schema

This document describes all database tables in the Brzi AI Command Center.

## Entity Relationship Diagram

```
┌─────────────┐     ┌─────────────┐     ┌─────────────┐
│    users    │────<│   tracks    │────<│  analytics  │
└─────────────┘     └─────────────┘     └─────────────┘
       │                   │
       │                   │
       ▼                   ▼
┌─────────────┐     ┌─────────────┐
│    tasks    │     │   revenue   │
└─────────────┘     └─────────────┘
       │
       │
       ▼
┌─────────────┐     ┌─────────────┐
│  campaigns  │     │   prompts   │
└─────────────┘     └─────────────┘
       │
       │
       ▼
┌─────────────┐     ┌─────────────┐
│conversations│────<│  messages   │
└─────────────┘     └─────────────┘
```

## Core Tables

### users

Stores user accounts authenticated via Manus OAuth.

| Column | Type | Constraints | Description |
|--------|------|-------------|-------------|
| id | INT | PK, AUTO_INCREMENT | Unique identifier |
| openId | VARCHAR(64) | UNIQUE, NOT NULL | Manus OAuth ID |
| name | TEXT | | Display name |
| email | VARCHAR(320) | | Email address |
| loginMethod | VARCHAR(64) | | OAuth provider |
| role | ENUM('user', 'admin') | DEFAULT 'user' | User role |
| createdAt | TIMESTAMP | DEFAULT NOW() | Account creation |
| updatedAt | TIMESTAMP | ON UPDATE NOW() | Last update |
| lastSignedIn | TIMESTAMP | | Last login time |

### tracks

Stores music releases and their metadata.

| Column | Type | Constraints | Description |
|--------|------|-------------|-------------|
| id | INT | PK, AUTO_INCREMENT | Unique identifier |
| userId | INT | FK → users.id | Owner |
| title | VARCHAR(255) | NOT NULL | Track title |
| artist | VARCHAR(255) | | Artist name |
| album | VARCHAR(255) | | Album name |
| isrc | VARCHAR(12) | | ISRC code |
| upc | VARCHAR(14) | | UPC code |
| releaseDate | DATE | | Release date |
| status | VARCHAR(20) | DEFAULT 'draft' | draft/released/scheduled |
| coverUrl | TEXT | | Album artwork URL |
| spotifyId | VARCHAR(64) | | Spotify track ID |
| createdAt | TIMESTAMP | DEFAULT NOW() | Created date |
| updatedAt | TIMESTAMP | ON UPDATE NOW() | Updated date |

### analytics

Stores streaming and engagement statistics.

| Column | Type | Constraints | Description |
|--------|------|-------------|-------------|
| id | INT | PK, AUTO_INCREMENT | Unique identifier |
| userId | INT | FK → users.id | Owner |
| trackId | INT | FK → tracks.id | Associated track |
| platform | VARCHAR(50) | NOT NULL | spotify/youtube/apple_music |
| date | DATE | NOT NULL | Statistics date |
| streams | INT | DEFAULT 0 | Stream count |
| listeners | INT | DEFAULT 0 | Unique listeners |
| saves | INT | DEFAULT 0 | Saves/likes |
| shares | INT | DEFAULT 0 | Share count |
| createdAt | TIMESTAMP | DEFAULT NOW() | Created date |

### revenue

Stores earnings and payout records.

| Column | Type | Constraints | Description |
|--------|------|-------------|-------------|
| id | INT | PK, AUTO_INCREMENT | Unique identifier |
| userId | INT | FK → users.id | Owner |
| trackId | INT | FK → tracks.id | Associated track |
| platform | VARCHAR(50) | NOT NULL | Revenue source |
| amountCents | INT | NOT NULL | Amount in cents |
| period | VARCHAR(20) | | Reporting period |
| reportingDate | DATE | | Report date |
| status | VARCHAR(20) | DEFAULT 'pending' | pending/paid |
| createdAt | TIMESTAMP | DEFAULT NOW() | Created date |

### campaigns

Stores marketing campaign data.

| Column | Type | Constraints | Description |
|--------|------|-------------|-------------|
| id | INT | PK, AUTO_INCREMENT | Unique identifier |
| userId | INT | FK → users.id | Owner |
| name | VARCHAR(255) | NOT NULL | Campaign name |
| description | TEXT | | Campaign details |
| platform | VARCHAR(50) | | Target platform |
| budgetCents | INT | DEFAULT 0 | Budget in cents |
| spentCents | INT | DEFAULT 0 | Amount spent |
| startDate | DATE | | Start date |
| endDate | DATE | | End date |
| status | VARCHAR(20) | DEFAULT 'draft' | draft/active/completed |
| createdAt | TIMESTAMP | DEFAULT NOW() | Created date |
| updatedAt | TIMESTAMP | ON UPDATE NOW() | Updated date |

### tasks

Stores task management data.

| Column | Type | Constraints | Description |
|--------|------|-------------|-------------|
| id | INT | PK, AUTO_INCREMENT | Unique identifier |
| userId | INT | FK → users.id | Owner |
| title | VARCHAR(255) | NOT NULL | Task title |
| description | TEXT | | Task details |
| priority | VARCHAR(10) | DEFAULT 'medium' | low/medium/high |
| status | VARCHAR(20) | DEFAULT 'pending' | pending/in_progress/completed |
| dueDate | DATE | | Due date |
| completedAt | TIMESTAMP | | Completion time |
| createdAt | TIMESTAMP | DEFAULT NOW() | Created date |
| updatedAt | TIMESTAMP | ON UPDATE NOW() | Updated date |

### prompts

Stores AI prompt library.

| Column | Type | Constraints | Description |
|--------|------|-------------|-------------|
| id | INT | PK, AUTO_INCREMENT | Unique identifier |
| userId | INT | FK → users.id | Owner |
| title | VARCHAR(255) | NOT NULL | Prompt title |
| content | TEXT | NOT NULL | Prompt content |
| category | VARCHAR(100) | | Category name |
| tags | TEXT | | Comma-separated tags |
| usageCount | INT | DEFAULT 0 | Times used |
| createdAt | TIMESTAMP | DEFAULT NOW() | Created date |
| updatedAt | TIMESTAMP | ON UPDATE NOW() | Updated date |

### conversations

Stores AI chat conversation metadata.

| Column | Type | Constraints | Description |
|--------|------|-------------|-------------|
| id | INT | PK, AUTO_INCREMENT | Unique identifier |
| userId | INT | FK → users.id | Owner |
| title | VARCHAR(255) | | Conversation title |
| createdAt | TIMESTAMP | DEFAULT NOW() | Created date |
| updatedAt | TIMESTAMP | ON UPDATE NOW() | Last message time |

### messages

Stores individual chat messages.

| Column | Type | Constraints | Description |
|--------|------|-------------|-------------|
| id | INT | PK, AUTO_INCREMENT | Unique identifier |
| conversationId | INT | FK → conversations.id | Parent conversation |
| role | VARCHAR(20) | NOT NULL | user/assistant/system |
| content | TEXT | NOT NULL | Message content |
| createdAt | TIMESTAMP | DEFAULT NOW() | Sent time |

## Import Tables

### dataImports

Stores metadata about file imports.

| Column | Type | Constraints | Description |
|--------|------|-------------|-------------|
| id | INT | PK, AUTO_INCREMENT | Unique identifier |
| userId | INT | FK → users.id | Owner |
| filename | VARCHAR(255) | NOT NULL | Original filename |
| sourceType | VARCHAR(50) | NOT NULL | distrokid/spotify_artists/youtube |
| rowCount | INT | DEFAULT 0 | Rows imported |
| status | VARCHAR(20) | DEFAULT 'pending' | pending/completed/failed |
| errorMessage | TEXT | | Error details if failed |
| createdAt | TIMESTAMP | DEFAULT NOW() | Import time |

### importedEarnings

Stores parsed earnings from DistroKid and similar sources.

| Column | Type | Constraints | Description |
|--------|------|-------------|-------------|
| id | INT | PK, AUTO_INCREMENT | Unique identifier |
| importId | INT | FK → dataImports.id | Parent import |
| userId | INT | FK → users.id | Owner |
| reportingDate | DATE | | Report date |
| saleMonth | VARCHAR(20) | | Sale period |
| store | VARCHAR(100) | | Platform/store |
| country | VARCHAR(100) | | Territory |
| artist | VARCHAR(255) | | Artist name |
| title | VARCHAR(255) | | Track title |
| isrc | VARCHAR(12) | | ISRC code |
| upc | VARCHAR(14) | | UPC code |
| quantity | INT | DEFAULT 0 | Streams/sales |
| earningsCents | INT | DEFAULT 0 | Earnings in cents |
| category | VARCHAR(100) | | User category |
| tags | TEXT | | User tags |
| createdAt | TIMESTAMP | DEFAULT NOW() | Created date |

### importedSpotifyAnalytics

Stores Spotify for Artists export data.

| Column | Type | Constraints | Description |
|--------|------|-------------|-------------|
| id | INT | PK, AUTO_INCREMENT | Unique identifier |
| importId | INT | FK → dataImports.id | Parent import |
| userId | INT | FK → users.id | Owner |
| date | DATE | NOT NULL | Statistics date |
| contentTitle | VARCHAR(255) | | Track/album title |
| streams | INT | DEFAULT 0 | Stream count |
| listeners | INT | DEFAULT 0 | Unique listeners |
| saves | INT | DEFAULT 0 | Library saves |
| createdAt | TIMESTAMP | DEFAULT NOW() | Created date |

### importedYouTubeAnalytics

Stores YouTube Studio export data.

| Column | Type | Constraints | Description |
|--------|------|-------------|-------------|
| id | INT | PK, AUTO_INCREMENT | Unique identifier |
| importId | INT | FK → dataImports.id | Parent import |
| userId | INT | FK → users.id | Owner |
| date | DATE | NOT NULL | Statistics date |
| contentTitle | VARCHAR(255) | | Video title |
| contentId | VARCHAR(64) | | YouTube video ID |
| views | INT | DEFAULT 0 | View count |
| watchTimeMinutes | INT | DEFAULT 0 | Watch time |
| subscribersGained | INT | DEFAULT 0 | New subscribers |
| likes | INT | DEFAULT 0 | Like count |
| comments | INT | DEFAULT 0 | Comment count |
| shares | INT | DEFAULT 0 | Share count |
| impressions | INT | DEFAULT 0 | Impression count |
| ctr | INT | DEFAULT 0 | CTR × 100 |
| estimatedRevenueCents | INT | DEFAULT 0 | Revenue in cents |
| createdAt | TIMESTAMP | DEFAULT NOW() | Created date |

## Indexes

Recommended indexes for query performance:

```sql
-- User lookups
CREATE INDEX idx_users_openId ON users(openId);
CREATE INDEX idx_users_email ON users(email);

-- Track queries
CREATE INDEX idx_tracks_userId ON tracks(userId);
CREATE INDEX idx_tracks_isrc ON tracks(isrc);
CREATE INDEX idx_tracks_status ON tracks(status);

-- Analytics queries
CREATE INDEX idx_analytics_userId_date ON analytics(userId, date);
CREATE INDEX idx_analytics_trackId ON analytics(trackId);
CREATE INDEX idx_analytics_platform ON analytics(platform);

-- Revenue queries
CREATE INDEX idx_revenue_userId_date ON revenue(userId, reportingDate);
CREATE INDEX idx_revenue_platform ON revenue(platform);

-- Import queries
CREATE INDEX idx_importedEarnings_userId ON importedEarnings(userId);
CREATE INDEX idx_importedEarnings_store ON importedEarnings(store);
CREATE INDEX idx_importedEarnings_reportingDate ON importedEarnings(reportingDate);
```

## Migrations

Database migrations are managed by Drizzle Kit:

```bash
# Generate migration from schema changes
pnpm db:push
```

This command:
1. Compares current schema with database
2. Generates SQL migration files
3. Applies migrations to database
