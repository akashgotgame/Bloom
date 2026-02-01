# 🌸 BLOOM — Content Distribution Platform

**One piece of content. Every platform. Effortlessly.**

## Vision

Bloom takes a single piece of content and distributes it across all social platforms with platform-specific formatting, scheduling, and tracking. Upload once, bloom everywhere.

## Core Features

### v1 (Today's Build)
1. **Content Input** — Upload video/image/text
2. **Platform Selection** — Choose where to post (Twitter/X, Instagram, TikTok, YouTube, LinkedIn, Threads, Bluesky)
3. **Platform Formatting** — Auto-adapt content per platform (aspect ratios, character limits, hashtag strategies)
4. **Scheduling** — Set post times per platform or use optimal-time suggestions
5. **Queue View** — See all pending posts across platforms
6. **Status Tracking** — Posted/failed/pending states

### v2 (Future)
- Analytics aggregation
- A/B caption testing
- AI caption generation
- Engagement-based reposting
- Team collaboration

## Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                         FRONTEND                            │
│                    Next.js 14 (App Router)                  │
│  ┌─────────┐  ┌─────────┐  ┌─────────┐  ┌─────────┐        │
│  │ Upload  │  │ Queue   │  │Schedule │  │ Status  │        │
│  │  Page   │  │  View   │  │ Manager │  │ Dashboard│       │
│  └─────────┘  └─────────┘  └─────────┘  └─────────┘        │
└─────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────┐
│                        API LAYER                            │
│                   Next.js API Routes                        │
│  ┌─────────┐  ┌─────────┐  ┌─────────┐  ┌─────────┐        │
│  │ /upload │  │ /posts  │  │/schedule│  │/platforms│       │
│  └─────────┘  └─────────┘  └─────────┘  └─────────┘        │
└─────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────┐
│                       DATABASE                              │
│                 PostgreSQL + Prisma ORM                     │
│  ┌─────────┐  ┌─────────┐  ┌─────────┐  ┌─────────┐        │
│  │  Users  │  │  Posts  │  │Platforms│  │Schedules│        │
│  └─────────┘  └─────────┘  └─────────┘  └─────────┘        │
└─────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────┐
│                    WORKER LAYER                             │
│              Cron Jobs / Background Tasks                   │
│  ┌──────────────────┐  ┌──────────────────┐                │
│  │ Schedule Checker │  │  Post Publisher  │                │
│  │   (every min)    │  │ (platform APIs)  │                │
│  └──────────────────┘  └──────────────────┘                │
└─────────────────────────────────────────────────────────────┘
```

## Database Schema

### Users
```sql
- id: UUID (PK)
- discord_id: String (unique)
- username: String
- email: String?
- avatar_url: String?
- created_at: DateTime
- updated_at: DateTime
```

### Posts
```sql
- id: UUID (PK)
- user_id: UUID (FK -> Users)
- title: String?
- content_type: Enum (VIDEO, IMAGE, TEXT, CAROUSEL)
- original_file_url: String?
- original_text: String?
- status: Enum (DRAFT, QUEUED, PUBLISHING, PUBLISHED, FAILED)
- created_at: DateTime
- updated_at: DateTime
```

### Platforms
```sql
- id: UUID (PK)
- user_id: UUID (FK -> Users)
- platform_type: Enum (TWITTER, INSTAGRAM, TIKTOK, YOUTUBE, LINKEDIN, THREADS, BLUESKY)
- credentials: JSON (encrypted)
- is_connected: Boolean
- created_at: DateTime
```

### ScheduledPosts
```sql
- id: UUID (PK)
- post_id: UUID (FK -> Posts)
- platform_id: UUID (FK -> Platforms)
- scheduled_for: DateTime
- caption: String?
- hashtags: String[]
- platform_specific_data: JSON
- status: Enum (PENDING, POSTED, FAILED, CANCELLED)
- posted_at: DateTime?
- error_message: String?
- created_at: DateTime
```

## API Endpoints

### Auth
- `POST /api/auth/discord` — Discord OAuth callback
- `GET /api/auth/me` — Get current user
- `POST /api/auth/logout` — Logout

### Posts
- `POST /api/posts` — Create new post (upload content)
- `GET /api/posts` — List user's posts
- `GET /api/posts/:id` — Get post details
- `DELETE /api/posts/:id` — Delete post

### Platforms
- `GET /api/platforms` — List connected platforms
- `POST /api/platforms/:type/connect` — Initiate platform OAuth
- `DELETE /api/platforms/:id` — Disconnect platform

### Scheduling
- `POST /api/schedule` — Schedule post to platforms
- `GET /api/schedule` — Get scheduled posts queue
- `PATCH /api/schedule/:id` — Update scheduled post
- `DELETE /api/schedule/:id` — Cancel scheduled post

## Tech Stack

- **Frontend:** Next.js 14, React, TailwindCSS, shadcn/ui
- **Backend:** Next.js API Routes
- **Database:** PostgreSQL
- **ORM:** Prisma
- **Auth:** Discord OAuth (NextAuth.js)
- **File Storage:** Local (v1) → S3/R2 (v2)
- **Scheduling:** Vercel Cron / node-cron

## File Structure

```
bloom/
├── prisma/
│   └── schema.prisma
├── src/
│   ├── app/
│   │   ├── api/
│   │   │   ├── auth/
│   │   │   ├── posts/
│   │   │   ├── platforms/
│   │   │   └── schedule/
│   │   ├── dashboard/
│   │   ├── upload/
│   │   ├── queue/
│   │   └── layout.tsx
│   ├── components/
│   ├── lib/
│   │   ├── prisma.ts
│   │   ├── auth.ts
│   │   └── platforms/
│   └── types/
├── public/
└── package.json
```

---

*Spec created: 2026-01-29 09:00 CST*
