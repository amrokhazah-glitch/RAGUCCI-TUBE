export interface Channel {
  id: string;
  title: string;
  thumbnail: string;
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
