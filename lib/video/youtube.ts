import type { Video, VideoDetail, VideoProvider, Comment, Channel, ChannelSort } from "./types";

const API = "https://www.googleapis.com/youtube/v3";
const KEY = () => process.env.YOUTUBE_API_KEY || "";
const REGION = process.env.YOUTUBE_REGION || "US";

async function get(path: string, params: Record<string, string>): Promise<any> {
  const q = new URLSearchParams({ ...params, key: KEY() }).toString();
  const res = await fetch(`${API}/${path}?${q}`, { next: { revalidate: 600 } });
  if (!res.ok) throw new Error(`YouTube API ${res.status}`);
  return res.json();
}

function thumb(sn: any): string {
  const t = sn?.thumbnails || {};
  return t.maxres?.url || t.high?.url || t.medium?.url || t.default?.url || "";
}

function durationToSec(iso?: string): number | undefined {
  if (!iso) return undefined;
  const m = iso.match(/PT(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?/);
  if (!m) return undefined;
  return +(m[1] || 0) * 3600 + +(m[2] || 0) * 60 + +(m[3] || 0);
}

function parseDuration(iso?: string): string | undefined {
  if (!iso) return undefined;
  const m = iso.match(/PT(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?/);
  if (!m) return undefined;
  const h = +(m[1] || 0), mi = +(m[2] || 0), s = +(m[3] || 0);
  const p = (n: number) => String(n).padStart(2, "0");
  return h ? `${h}:${p(mi)}:${p(s)}` : `${mi}:${p(s)}`;
}

function fmtViews(v?: string): string | undefined {
  if (!v) return undefined;
  const n = Number(v);
  if (!isFinite(n)) return undefined;
  if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(1)} مليون مشاهدة`;
  if (n >= 1_000) return `${Math.round(n / 1_000)} ألف مشاهدة`;
  return `${n} مشاهدة`;
}

function fmtCount(v?: string): string | undefined {
  if (!v) return undefined;
  const n = Number(v);
  if (!isFinite(n)) return undefined;
  if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(1)} مليون`;
  if (n >= 1_000) return `${Math.round(n / 1_000)} ألف`;
  return `${n}`;
}

// Fisher–Yates shuffle (returns a new array; the input is not changed).
export function shuffle<T>(arr: T[]): T[] {
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j]!, a[i]!];
  }
  return a;
}

function fmtDate(iso?: string): string | undefined {
  if (!iso) return undefined;
  const sec = Math.floor((Date.now() - new Date(iso).getTime()) / 1000);
  const min = Math.floor(sec / 60);
  if (min < 1) return "الآن";
  if (min < 60) return `قبل ${min} دقيقة`;
  const hrs = Math.floor(min / 60);
  if (hrs < 24) return `قبل ${hrs} ساعة`;
  const days = Math.floor(hrs / 24);
  if (days < 7) return `قبل ${days} يوم`;
  if (days < 30) return `قبل ${Math.floor(days / 7)} أسبوع`;
  if (days < 365) return `قبل ${Math.floor(days / 30)} شهر`;
  return `قبل ${Math.floor(days / 365)} سنة`;
}

function mapFull(item: any): Video {
  const sn = item.snippet || {};
  return {
    id: typeof item.id === "string" ? item.id : item.id?.videoId,
    title: sn.title || "",
    channelTitle: sn.channelTitle || "",
    channelId: sn.channelId,
    thumbnail: thumb(sn),
    durationText: parseDuration(item.contentDetails?.duration),
    durationSec: durationToSec(item.contentDetails?.duration),
    viewsText: fmtViews(item.statistics?.viewCount),
    publishedText: fmtDate(sn.publishedAt),
  };
}

async function enrich(ids: string[]): Promise<Video[]> {
  if (!ids.length) return [];
  const data = await get("videos", { part: "snippet,contentDetails,statistics", id: ids.join(",") });
  return (data.items || []).map(mapFull);
}

// Add the real channel avatar to each video (one batched channels call per 50).
async function withAvatars(videos: Video[]): Promise<Video[]> {
  const ids = Array.from(new Set(videos.map((v) => v.channelId).filter(Boolean))) as string[];
  if (!ids.length) return videos;
  const map: Record<string, string> = {};
  for (let i = 0; i < ids.length; i += 50) {
    try {
      const data = await get("channels", { part: "snippet", id: ids.slice(i, i + 50).join(",") });
      for (const c of data.items || []) {
        const t = c.snippet?.thumbnails || {};
        map[c.id] = t.medium?.url || t.default?.url || "";
      }
    } catch {}
  }
  return videos.map((v) => ({ ...v, channelThumbnail: v.channelId ? map[v.channelId] : undefined }));
}

export const youtubeProvider: VideoProvider = {
  playable: true,

  async trending(category?: string) {
    const params: Record<string, string> = { part: "snippet,contentDetails,statistics", chart: "mostPopular", maxResults: "24", regionCode: REGION };
    if (category && category !== "0") params.videoCategoryId = category;
    const data = await get("videos", params);
    return withAvatars((data.items || []).map(mapFull));
  },

  async search(query: string) {
    const data = await get("search", { part: "snippet", type: "video", maxResults: "24", q: query });
    const ids = (data.items || []).map((i: any) => i.id?.videoId).filter(Boolean);
    return withAvatars(await enrich(ids));
  },

  async video(id: string) {
    const data = await get("videos", { part: "snippet,contentDetails,statistics", id });
    const item = (data.items || [])[0];
    if (!item) return null;
    const [base] = await withAvatars([mapFull(item)]);
    const detail: VideoDetail = { ...base!, description: item.snippet?.description || "" };
    return detail;
  },

  async related(id: string) {
    const v = await this.video(id);
    if (!v) return this.trending();
    const words = v.title.split(/\s+/).slice(0, 4).join(" ");
    const results = await this.search(words);
    // drop the current video and any Shorts (<= 3 min) so suggestions stay regular videos
    return results
      .filter((r) => r.id !== id)
      .filter((r) => r.durationSec == null || r.durationSec > 180)
      .slice(0, 12);
  },

  async channel(id: string) {
    const data = await get("channels", { part: "snippet,statistics,brandingSettings", id });
    const c = (data.items || [])[0];
    if (!c) return null;
    const sn = c.snippet || {};
    const t = sn.thumbnails || {};
    const stats = c.statistics || {};
    const subs = stats.hiddenSubscriberCount ? undefined : fmtCount(stats.subscriberCount);
    const out: Channel = {
      id: c.id,
      title: sn.title || "",
      avatar: t.high?.url || t.medium?.url || t.default?.url || "",
      banner: c.brandingSettings?.image?.bannerExternalUrl || undefined,
      description: sn.description || "",
      subsText: subs ? `${subs} مشترك` : undefined,
      videoCountText: stats.videoCount ? `${fmtCount(stats.videoCount)} فيديو` : undefined,
      handle: sn.customUrl || undefined,
    };
    return out;
  },

  async channelVideos(id: string, sort: ChannelSort = "date") {
    const data = await get("search", {
      part: "snippet", type: "video", channelId: id, order: sort, maxResults: "30",
    });
    const ids = (data.items || []).map((i: any) => i.id?.videoId).filter(Boolean);
    return withAvatars(await enrich(ids));
  },

  async comments(videoId: string) {
    try {
      const data = await get("commentThreads", {
        part: "snippet", videoId, maxResults: "20", order: "relevance", textFormat: "plainText",
      });
      return (data.items || []).map((it: any): Comment => {
        const s = it.snippet?.topLevelComment?.snippet || {};
        return {
          id: it.id,
          author: s.authorDisplayName || "",
          text: s.textDisplay || "",
          likesText: s.likeCount != null ? String(s.likeCount) : undefined,
          publishedText: fmtDate(s.publishedAt),
        };
      });
    } catch {
      return []; // comments may be disabled for the video
    }
  },
};
