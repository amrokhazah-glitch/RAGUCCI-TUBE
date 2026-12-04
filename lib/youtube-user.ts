import type { Video } from "./video/types";

export interface Channel {
  id: string;
  title: string;
  thumbnail: string;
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

function fmtViews(v?: string): string | undefined {
  if (!v) return undefined;
  const n = Number(v);
  if (!isFinite(n)) return undefined;
  if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(1)} مليون مشاهدة`;
  if (n >= 1_000) return `${Math.round(n / 1_000)} ألف مشاهدة`;
  return `${n} مشاهدة`;
}

function parseDuration(iso?: string): string | undefined {
  if (!iso) return undefined;
  const m = iso.match(/PT(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?/);
  if (!m) return undefined;
  const h = +(m[1] || 0), mi = +(m[2] || 0), s = +(m[3] || 0);
  const p = (n: number) => String(n).padStart(2, "0");
  return h ? `${h}:${p(mi)}:${p(s)}` : `${mi}:${p(s)}`;
}

function durationSeconds(iso?: string): number | undefined {
  if (!iso) return undefined;
  const m = iso.match(/PT(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?/);
  if (!m) return undefined;
  return (+(m[1] || 0)) * 3600 + (+(m[2] || 0)) * 60 + (+(m[3] || 0));
}

// The signed-in user's own YouTube subscriptions (official OAuth, youtube.readonly).
export async function fetchSubscriptions(accessToken: string): Promise<Channel[]> {
  const url =
    "https://www.googleapis.com/youtube/v3/subscriptions?part=snippet&mine=true&maxResults=50&order=alphabetical";
  try {
    const res = await fetch(url, { headers: { Authorization: `Bearer ${accessToken}` }, cache: "no-store" });
    if (!res.ok) return [];
    const data = await res.json();
    return (data.items || []).map((it: any): Channel => {
      const sn = it.snippet || {};
      const t = sn.thumbnails || {};
      return {
        id: sn.resourceId?.channelId || it.id,
        title: sn.title || "",
        thumbnail: t.high?.url || t.medium?.url || t.default?.url || "",
      };
    });
  } catch {
    return [];
  }
}

// Latest uploads from the channels the user is subscribed to, newest first.
export async function fetchSubscriptionFeed(accessToken: string): Promise<Video[]> {
  const H = { Authorization: `Bearer ${accessToken}` };
  try {
    // 1) subscriptions -> channel ids
    const subRes = await fetch(
      "https://www.googleapis.com/youtube/v3/subscriptions?part=snippet&mine=true&maxResults=50",
      { headers: H, cache: "no-store" }
    );
    if (!subRes.ok) return [];
    const subData = await subRes.json();
    const channelIds: string[] = (subData.items || [])
      .map((i: any) => i.snippet?.resourceId?.channelId)
      .filter(Boolean);
    if (!channelIds.length) return [];

    // 2) channels -> "uploads" playlist ids + avatars (one batched call, up to 50)
    const chRes = await fetch(
      `https://www.googleapis.com/youtube/v3/channels?part=contentDetails,snippet&id=${channelIds.slice(0, 50).join(",")}&maxResults=50`,
      { headers: H, cache: "no-store" }
    );
    const chData = await chRes.json();
    const uploads: string[] = [];
    const avatar: Record<string, string> = {};
    for (const c of chData.items || []) {
      const up = c.contentDetails?.relatedPlaylists?.uploads;
      if (up) uploads.push(up);
      const t = c.snippet?.thumbnails || {};
      avatar[c.id] = t.medium?.url || t.default?.url || "";
    }

    // 3) recent uploads per channel (in parallel; cap channels to stay fast)
    const lists = await Promise.all(
      uploads.slice(0, 30).map(async (pid) => {
        try {
          const r = await fetch(
            `https://www.googleapis.com/youtube/v3/playlistItems?part=snippet&playlistId=${pid}&maxResults=3`,
            { headers: H, cache: "no-store" }
          );
          if (!r.ok) return [];
          const d = await r.json();
          return d.items || [];
        } catch {
          return [];
        }
      })
    );

    // 4) merge, sort newest first, dedupe
    const merged = lists.flat().map((it: any) => {
      const sn = it.snippet || {};
      const t = sn.thumbnails || {};
      return {
        id: sn.resourceId?.videoId as string,
        title: sn.title || "",
        channelTitle: sn.videoOwnerChannelTitle || sn.channelTitle || "",
        channelId: sn.videoOwnerChannelId as string | undefined,
        channelThumbnail: avatar[sn.videoOwnerChannelId] || "",
        thumbnail: t.maxres?.url || t.high?.url || t.medium?.url || t.default?.url || "",
        publishedText: fmtDate(sn.publishedAt),
        ts: new Date(sn.publishedAt || 0).getTime(),
      };
    }).filter((v) => v.id && !v.title.startsWith("Deleted") && !v.title.startsWith("Private"));

    merged.sort((a, b) => b.ts - a.ts);

    const seen = new Set<string>();
    const out: Video[] = [];
    for (const v of merged) {
      if (seen.has(v.id)) continue;
      seen.add(v.id);
      out.push({ id: v.id, title: v.title, channelTitle: v.channelTitle, channelId: v.channelId, channelThumbnail: v.channelThumbnail, thumbnail: v.thumbnail, publishedText: v.publishedText });
    }
    const feed = out.slice(0, 48);

    // 5) views + duration (one batched call per 50 videos)
    const stats: Record<string, { views?: string; dur?: string; sec?: number }> = {};
    for (let i = 0; i < feed.length; i += 50) {
      try {
        const ids = feed.slice(i, i + 50).map((v) => v.id).join(",");
        const r = await fetch(
          `https://www.googleapis.com/youtube/v3/videos?part=contentDetails,statistics&id=${ids}&maxResults=50`,
          { headers: H, cache: "no-store" }
        );
        if (!r.ok) continue;
        const d = await r.json();
        for (const it of d.items || []) {
          stats[it.id] = {
            views: fmtViews(it.statistics?.viewCount),
            dur: parseDuration(it.contentDetails?.duration),
            sec: durationSeconds(it.contentDetails?.duration),
          };
        }
      } catch {
        // keep going without stats for this batch
      }
    }
    return feed.map((v) => ({
      ...v,
      viewsText: stats[v.id]?.views,
      durationText: stats[v.id]?.dur,
      durationSec: stats[v.id]?.sec,
    }));
  } catch {
    return [];
  }
}
