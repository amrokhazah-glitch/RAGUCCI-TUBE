import type { VideoProvider } from "./types";
import { youtubeProvider } from "./youtube";
import { mockProvider } from "./mock";

// Pick the active video source. With a YouTube API key set we use the official
// YouTube Data API; otherwise we fall back to mock data so the UI still runs.
export function getProvider(): VideoProvider {
  return process.env.YOUTUBE_API_KEY ? youtubeProvider : mockProvider;
}
