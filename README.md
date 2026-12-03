# RAGUCCI TUBE

A personal video platform with its own RAGUCCI identity — modern, dark, responsive.
Content comes from an official, pluggable **VideoProvider** (YouTube Data API v3);
playback uses the official embedded player. No bypassing of any service's ads or protections.

## Stack
- Next.js (App Router) + TypeScript
- Custom RAGUCCI design (global CSS)
- `lib/video` — provider abstraction (`youtube` + `mock` fallback)
- Later phases: NextAuth (auth), Prisma + PostgreSQL (users, history, playlists, subscriptions)

## Run locally
```
npm install
npm run dev
```
Without a `YOUTUBE_API_KEY` the app shows mock data so the UI is visible.
Add a key in `.env.local` (see `.env.example`) to load real videos.

## Build phases
1. UI + identity ✅
2. YouTube Data API (home / search / watch) — needs `YOUTUBE_API_KEY`
3. Auth + profile
4. Playlists, history, subscriptions (DB)
5. Shorts
6. Notifications + settings
7. Performance + polish
