# Playlist Converter

Convert songs and playlists between **YouTube Music** and **Spotify**.

**Live app:** [playlist-converter-chi.vercel.app](https://playlist-converter-chi.vercel.app/)

Paste a song or playlist URL from either service to get the matching link on the other.

A shared link can include the source URL: `?url=` fills in the box, and `&auto=1` converts it automatically.

Playlist conversion currently loads one page of tracks, up to 50 from YouTube or 100 from Spotify.

## Run locally

- Node.js 18+
- [Vercel CLI](https://vercel.com/docs/cli)
- A Spotify developer app
- A Google Cloud project with the YouTube Data API enabled

Create `.env.local`, or pull it with `vercel env pull .env.local`:

```env
VERCEL_SPOTIFY_CLIENT=
VERCEL_SPOTIFY_SECRET=
VERCEL_GOOGLE_CLIENT=
VERCEL_GOOGLE_SECRET=
VERCEL_YOUTUBE_API_KEY=
```

```bash
vercel dev
```

## Stack

React, TypeScript, and Vite, with Vercel serverless functions. API keys stay on the server. YouTube and Spotify login use httpOnly cookies.

Pushing to `main` deploys the live app.
