import { getProvider } from "@/lib/video/provider";
import { shuffle } from "@/lib/video/youtube";
import VideoCard from "@/components/VideoCard";
import type { Video } from "@/lib/video/types";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { fetchSubscriptionFeed } from "@/lib/youtube-user";

export const dynamic = "force-dynamic";

const CHIPS = ["الكل", "موسيقى", "رياضة", "ألعاب", "أخبار", "أفلام", "تعليم", "بودكاست", "تقنية", "مباشر"];

// A spread of YouTube categories so the home feed feels varied, like the real app.
const CATEGORIES = ["10", "20", "17", "24", "25", "28", "22", "1", "26"];

function dedupe(videos: Video[]): Video[] {
  const seen = new Set<string>();
  const out: Video[] = [];
  for (const v of videos) {
    if (!v.id || seen.has(v.id)) continue;
    seen.add(v.id);
    out.push(v);
  }
  return out;
}

export default async function Home() {
  const provider = getProvider();
  const session = await getServerSession(authOptions);
  const token = (session as unknown as { accessToken?: string })?.accessToken;

  // Two random categories each load → a fresh, shuffled mix every time.
  const picked = shuffle(CATEGORIES).slice(0, 2);
  const [personal, general, catA, catB] = await Promise.all([
    token ? fetchSubscriptionFeed(token).catch(() => []) : Promise.resolve<Video[]>([]),
    provider.trending().catch(() => [] as Video[]),
    provider.trending(picked[0]).catch(() => [] as Video[]),
    provider.trending(picked[1]).catch(() => [] as Video[]),
  ]);

  const main = shuffle(dedupe([...personal, ...general, ...catA, ...catB]));
  const shorts = general.length ? general.slice(0, 10) : main.slice(0, 10);

  return (
    <>
      <div className="chips">
        {CHIPS.map((c, i) => <div key={c} className={"chip" + (i === 0 ? " on" : "")}>{c}</div>)}
      </div>

      <div className="sec-h"><h2>مقترحة لك</h2></div>
      <div className="grid">{main.map((v) => <VideoCard key={v.id} v={v} />)}</div>

      <div className="sec-h"><h2>RAGUCCI Shorts</h2><span className="tag">قصيرة</span></div>
      <div className="shorts">
        {shorts.map((v) => (
          <a key={"s" + v.id} className="short" href={`/watch/${v.id}`}>
            <div className="sv">{v.thumbnail ? <img src={v.thumbnail} alt="" loading="lazy" referrerPolicy="no-referrer" /> : null}</div>
            <div className="st">{v.title}</div>
            <div className="sc">{v.channelTitle}</div>
          </a>
        ))}
      </div>
    </>
  );
}
