# Bloom — Full Project Brief
### From Prototype to Production

**Date:** January 30, 2026
**Prepared for:** Akash
**Status:** Prototype complete, needs production hardening + end-to-end testing

---

## 1. What Bloom Is

**One-liner:** Upload content once, distribute it to YouTube Shorts, Instagram Reels, and TikTok — formatted perfectly for each platform.

**The problem:** Creators and agencies waste hours reformatting the same video for 3+ platforms. Each has different caption limits, hashtag rules, aspect ratios, and upload flows.

**The solution:** A single dashboard where you upload once, customize per-platform, and Bloom handles the rest — immediately or scheduled.

---

## 2. What's Already Built (Prototype)

### Tech Stack
- **Frontend:** Next.js 16 (App Router, Turbopack), React, Tailwind CSS
- **Backend:** Next.js API Routes (30+ endpoints)
- **Database:** PostgreSQL 17 + Prisma ORM
- **Auth:** NextAuth.js (Discord OAuth)
- **Platform APIs:** YouTube (googleapis), TikTok (Content Posting API), Instagram (Graph API / Reels)

### Codebase Stats
- 66 TypeScript/TSX files
- ~7,800 lines of code
- 30+ API routes
- 27 pages/routes in build output
- Full Prisma schema (Users, Posts, Platforms, ScheduledPosts)

### What Works (in prototype)
| Feature | Status | Notes |
|---------|--------|-------|
| Landing page | ✅ Done | Redesigned with sections, stats, CTA |
| Dashboard | ✅ Done | Connected platforms view, recent posts |
| Upload page | ✅ Done | Drag-drop, multi-file, caption per file |
| Queue page | ✅ Done | Pending/failed/posted, bulk actions, retry |
| Activity log | ✅ Done | Full post history with status |
| Post detail | ✅ Done | Inline edit title + caption |
| Scheduling | ✅ Done | Per-post scheduling with date picker |
| Settings | ✅ Done | Connected platform management |
| Analytics | ✅ Done | Stat cards, 14-day chart, platform breakdown |
| Calendar | ✅ Done | Week/month view, platform-colored events |
| PWA | ✅ Done | Installable from browser, service worker |
| YouTube adapter | ✅ Built | OAuth + Shorts upload via googleapis |
| TikTok adapter | ✅ Built | Content Posting API, file upload flow |
| Instagram adapter | ✅ Built | Reels via Graph API, container polling |
| Unified uploader | ✅ Built | `bloomPost()` → all 3 in one call |
| OAuth flows | ✅ Built | Google, TikTok, Instagram callbacks |
| Rate limiting | ✅ Built | Upload 5/min, publish 10/min, schedule 20/min |
| File validation | ✅ Built | 500MB max, format checks, duration cap |
| Token refresh | ✅ Built | Auto-refresh cron endpoint |
| Caption AI | ✅ Built | OpenAI or template fallback |
| Dark/light theme | ✅ Built | next-themes toggle |
| Loading skeletons | ✅ Built | Every page |
| Error boundaries | ✅ Built | Every route with retry |

### What Has NOT Been Tested
- ❌ **No real video has been uploaded end-to-end to any platform**
- ❌ **No OAuth flow has been tested with a real user clicking through**
- ❌ **No scheduled post has actually fired and published**
- ❌ **No token refresh has been verified in production**

This is the critical gap. The code exists — but it hasn't touched live platform APIs yet.

---

## 3. What a Developer Needs to Do

### Phase 1: Platform Integration Testing (Week 1-2) — CRITICAL
**This is the #1 priority. Nothing else matters until this works.**

#### 1.1 TikTok Integration
- [ ] Complete TikTok app review (Content Posting API) — **submitted, 1-5 business days**
- [ ] Test OAuth flow end-to-end (login → token → store)
- [ ] Test video upload to TikTok (file → chunk upload → publish)
- [ ] Handle TikTok's async publish flow (upload returns processing status, need to poll)
- [ ] Handle error cases: file too large, wrong format, rate limits, token expired
- [ ] Test token refresh flow

#### 1.2 Instagram Integration
- [ ] Complete Meta app review (Content Publishing permission) — **submitted, 1-5 business days**
- [ ] Test OAuth flow end-to-end
- [ ] Test Reel upload (video URL → container → publish)
- [ ] Handle Instagram's container status polling (IN_PROGRESS → FINISHED)
- [ ] Handle error cases: video too short/long, wrong aspect ratio, caption too long
- [ ] Verify business/creator account requirement

#### 1.3 YouTube Integration
- [ ] Test OAuth flow with real Google account
- [ ] Test Shorts upload via YouTube Data API v3
- [ ] Handle upload resumption on failure
- [ ] Verify Shorts detection (vertical video, ≤60s for Shorts)
- [ ] Test with YouTube's test user restrictions

#### 1.4 Unified Flow
- [ ] Test `bloomPost()` — upload same video to all 3 platforms simultaneously
- [ ] Handle partial failures (YouTube succeeds, TikTok fails → show mixed status)
- [ ] Verify external post IDs are stored correctly
- [ ] Test retry flow for individual platform failures

### Phase 2: Auth & Security (Week 2)

#### 2.1 Authentication Hardening
- [ ] Add `NEXTAUTH_SECRET` to production env (currently missing)
- [ ] Decide: single-user (lock to Akash) or multi-user
- [ ] If single-user: add middleware that blocks unauthorized access
- [ ] If multi-user: add user isolation (each user sees only their posts/platforms)
- [ ] Secure all API routes (currently no auth checks on most endpoints)
- [ ] Add CSRF protection

#### 2.2 Credential Security
- [ ] Encrypt platform credentials at rest (currently stored as JSON in DB)
- [ ] Rotate OAuth tokens properly on refresh
- [ ] Add token expiry monitoring and alerts
- [ ] Secure file upload directory (prevent path traversal)

### Phase 3: Production Deployment (Week 2-3)

#### 3.1 Hosting
- [ ] Deploy to Vercel (recommended — zero-config for Next.js)
- [ ] Set up custom domain (e.g., bloom.app, trybloom.io, or subdomain)
- [ ] Configure environment variables in hosting dashboard
- [ ] Set up PostgreSQL in production (Vercel Postgres, Supabase, or Railway)
- [ ] Migrate database schema to production DB

#### 3.2 File Storage
- [ ] Move from local filesystem to cloud storage (S3, Cloudflare R2, or Vercel Blob)
- [ ] Update upload route to write to cloud storage
- [ ] Update platform adapters to read from cloud URLs
- [ ] Add CDN for serving uploaded media

#### 3.3 Cron Jobs
- [ ] Set up Vercel Cron (or external) for:
  - Scheduled post publishing (every 5 minutes)
  - Token refresh (every 30 minutes)
  - Stale post cleanup (daily)
- [ ] Add monitoring for cron failures

#### 3.4 Monitoring & Logging
- [ ] Add error tracking (Sentry recommended)
- [ ] Add structured logging for all platform API calls
- [ ] Set up uptime monitoring
- [ ] Add Slack/Discord alerts for failures

### Phase 4: Polish & Missing Features (Week 3-4)

#### 4.1 Real Analytics
- [ ] Pull actual view/like/comment counts from each platform API
- [ ] YouTube: YouTube Analytics API (requires separate OAuth scope)
- [ ] TikTok: Research API (limited, may need TikTok For Business)
- [ ] Instagram: Instagram Insights API (requires business account)
- [ ] Store metrics in DB, update on schedule
- [ ] Replace placeholder analytics with real data

#### 4.2 Content Intelligence
- [ ] Best time to post: analyze past engagement data, suggest optimal windows
- [ ] Duplicate detection: hash uploaded files, warn on re-upload
- [ ] Multi-format preview: show how caption/video will render on each platform
- [ ] Caption limits: YouTube (100 chars title, 5000 desc), TikTok (2200 chars), Instagram (2200 chars)

#### 4.3 Team Features (if multi-user)
- [ ] Invite team members
- [ ] Role-based access (admin, editor, viewer)
- [ ] Approval workflow (editor creates, admin approves)
- [ ] Activity audit log

---

## 4. Platform API Requirements

### TikTok
- **API:** Content Posting API (v2)
- **Auth:** OAuth 2.0 (Authorization Code)
- **App Review:** Required before production — submitted
- **Key limits:** 500 video uploads/day, 5 requests/second
- **Gotchas:** Async upload flow (upload → processing → ready), chunk upload for large files

### Instagram
- **API:** Instagram Graph API (Reels)
- **Auth:** Facebook Login (OAuth 2.0)
- **App Review:** Required — need "instagram_content_publish" permission
- **Key limits:** 25 content publishes per 24h per user
- **Gotchas:** Must be Business/Creator account linked to Facebook Page, container status polling required

### YouTube
- **API:** YouTube Data API v3
- **Auth:** Google OAuth 2.0
- **App Review:** Not required for testing (test users), needed for production launch
- **Key limits:** 10,000 quota units/day (video upload = 1,600 units → ~6 uploads/day on free tier)
- **Gotchas:** Shorts detection is automatic if vertical + ≤60s, quota is tight on free tier

---

## 5. Developer Profile Needed

### Must Have
- **Next.js / React** — the entire app is Next.js 16 App Router
- **TypeScript** — all 66 files are TS/TSX
- **REST API integration** — heavy API work with 3 different platform APIs
- **OAuth 2.0** — must understand token flows, refresh cycles, scopes
- **PostgreSQL + Prisma** — schema exists, may need migrations
- **Cloud deployment** — Vercel deployment experience

### Nice to Have
- Previous experience with TikTok, Instagram, or YouTube APIs
- Cloud storage (S3/R2) experience
- Monitoring/observability (Sentry, etc.)
- PWA experience (already built but may need tuning)

### Not Needed
- Design work (UI is complete)
- Database design (schema is complete)
- Architecture decisions (made)

---

## 6. Estimated Timeline

| Phase | Duration | Blocker |
|-------|----------|---------|
| Phase 1: Platform testing | 1-2 weeks | TikTok/Instagram app reviews |
| Phase 2: Auth & security | 3-5 days | None |
| Phase 3: Production deploy | 2-3 days | Domain + hosting choice |
| Phase 4: Polish & features | 1-2 weeks | Platform analytics API access |
| **Total** | **3-5 weeks** | |

**Critical path:** Platform app reviews (TikTok + Instagram). Nothing can ship to real users until those are approved. A dev can work on Phase 2-3 while waiting.

---

## 7. Deliverables at Completion

1. **Working production app** at a custom domain
2. **Real video uploads** confirmed working on all 3 platforms
3. **Scheduling** confirmed — posts publish at set times
4. **Analytics** pulling real data from platform APIs
5. **Auth** locked down to authorized users only
6. **Monitoring** — errors tracked, cron jobs monitored, alerts configured
7. **Documentation** — API keys, deployment process, platform review status

---

## 8. File Structure Reference

```
projects/bloom/
├── prisma/
│   └── schema.prisma          # DB schema (Users, Posts, Platforms, ScheduledPosts)
├── public/
│   ├── manifest.json          # PWA manifest
│   ├── sw.js                  # Service worker
│   └── icons/                 # App icons
├── src/
│   ├── app/
│   │   ├── page.tsx           # Landing page
│   │   ├── layout.tsx         # Root layout + providers
│   │   ├── (dashboard)/
│   │   │   ├── dashboard/     # Main dashboard
│   │   │   ├── upload/        # Upload page (single + bulk)
│   │   │   ├── queue/         # Queue management
│   │   │   ├── activity/      # Activity log
│   │   │   ├── analytics/     # Analytics dashboard
│   │   │   ├── calendar/      # Content calendar
│   │   │   ├── settings/      # Platform connections
│   │   │   └── post/[id]/     # Post detail + scheduling
│   │   └── api/
│   │       ├── upload/        # File upload
│   │       ├── posts/         # CRUD + publish + retry + edit + duplicate
│   │       ├── schedule/      # Scheduling + bulk actions
│   │       ├── platforms/     # Platform connection management
│   │       ├── connect/       # OAuth initiation
│   │       ├── auth/          # NextAuth + OAuth callbacks
│   │       ├── stats/         # Dashboard statistics
│   │       ├── activity/      # Activity log data
│   │       ├── ai/caption/    # AI caption generation
│   │       └── cron/          # Scheduled publishing + token refresh
│   ├── components/
│   │   ├── nav.tsx            # Navigation (responsive + hamburger)
│   │   ├── skeleton.tsx       # Loading skeletons
│   │   ├── empty-state.tsx    # Empty state components
│   │   ├── theme-toggle.tsx   # Dark/light switch
│   │   ├── toast.tsx          # Toast notifications
│   │   └── providers.tsx      # Session + theme providers
│   └── lib/
│       ├── prisma.ts          # Database client
│       ├── auth.ts            # NextAuth config
│       ├── rate-limit.ts      # Rate limiter
│       ├── file-validation.ts # Upload validation
│       └── platforms/
│           ├── youtube.ts     # YouTube adapter
│           ├── tiktok.ts      # TikTok adapter
│           ├── instagram.ts   # Instagram adapter
│           ├── uploader.ts    # Unified bloomPost()
│           ├── token-refresh.ts
│           └── index.ts
├── .env                       # API keys (not committed)
├── package.json
└── tsconfig.json
```

---

## 9. Environment Variables Required

```
DATABASE_URL=postgresql://...
NEXTAUTH_SECRET=<random-string>
NEXTAUTH_URL=https://your-domain.com
APP_URL=https://your-domain.com

# TikTok
TIKTOK_CLIENT_KEY=<from developers.tiktok.com>
TIKTOK_CLIENT_SECRET=<from developers.tiktok.com>

# Google/YouTube
GOOGLE_CLIENT_ID=<from console.cloud.google.com>
GOOGLE_CLIENT_SECRET=<from console.cloud.google.com>

# Meta/Instagram
META_APP_ID=<from developers.facebook.com>
META_APP_SECRET=<from developers.facebook.com>

# Optional
OPENAI_API_KEY=<for AI captions>
```

---

*This brief covers everything needed to take Bloom from working prototype to production-ready app. The code is written — what's needed is integration testing, security hardening, and deployment.*
