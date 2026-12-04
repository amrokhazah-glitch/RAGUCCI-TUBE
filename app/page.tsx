import { getProvider } from "@/lib/video/provider";
import { shuffle } from "@/lib/video/youtube";
import VideoCard from "@/components/VideoCard";
import type { Video } from "@/lib/video/types";
import Link from "next/link";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { fetchSubscriptionFeed } from "@/lib/youtube-user";

export const dynamic = "force-dynamic";

// Each chip is a real filter. `cat` = a YouTube category (chart=mostPopular);
// `q` = a search term for chips that have no clean category.
const CHIPS: { key: string; label: string; cat?: string; q?: string }[] = [
  { key: "all", label: "الكل" },
  { key: "music", label: "موسيقى", cat: "10" },
  { key: "sports", label: "رياضة", cat: "17" },
  { key: "gaming", label: "ألعاب", cat: "20" },
  { key: "news", label: "أخبار", cat: "25" },
  { key: "movies", label: "أفلام", cat: "1" },
  { key: "edu", label: "تعليم", cat: "27" },
  { key: "podcast", label: "بودكاست", q: "بودكاست" },
  { key: "tech", label: "تقنية", cat: "28" },
  { key: "live", label: "مباشر", q: "بث مباشر" },
];

// A spread of YouTube categories so the "all" feed feels varied, like the real app.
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

export default async function Home({ searchParams }: { searchParams: { c?: string } }) {
  const provider = getProvider();
  const selected = CHIPS.find((c) => c.key === searchParams.c) || CHIPS[0]!;

  // ---- a specific category is selected ----
  if (selected.key !== "all") {
    let vids: Video[] = [];
    if (selected.cat) {
      vids = await provider.trending(selected.cat).catch(() => [] as Video[]);
    }
    // category charts aren't available for every category/region → fall back to search
    if (!vids.length) vids = await provider.search(selected.q || selected.label).catch(() => [] as Video[]);
    const list = dedupe(vids);

    return (
      <>
        <Chips selectedKey={selected.key} />
        <div className="sec-h"><h2>{selected.label}</h2></div>
        {list.length ? (
          <div className="grid">{list.map((v) => <VideoCard key={v.id} v={v} />)}</div>
        ) : (
          <p className="muted" style={{ padding: "10px 2px" }}>ما في فيديوهات لهالتصنيف هلأ.</p>
        )}
      </>
    );
  }

  // ---- "الكل": fresh shuffled mix every load ----
  const session = await getServerSession(authOptions);
  const token = (session as unknown as { accessToken?: string })?.accessToken;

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
      <Chips selectedKey="all" />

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

function Chips({ selectedKey }: { selectedKey: string }) {
  return (
    <div className="chips">
      {CHIPS.map((c) => (
        <Link
          key={c.key}
          href={c.key === "all" ? "/" : `/?c=${c.key}`}
          className={"chip" + (c.key === selectedKey ? " on" : "")}
        >
          {c.label}
        </Link>
      ))}
    </div>
  );
}
