import { getProvider } from "@/lib/video/provider";
import VideoCard from "@/components/VideoCard";
import SubscribeButton from "@/components/SubscribeButton";
import type { Video, Channel, ChannelSort } from "@/lib/video/types";

export const dynamic = "force-dynamic";

const SORTS: { key: ChannelSort; label: string }[] = [
  { key: "date", label: "الأحدث" },
  { key: "viewCount", label: "الأكثر مشاهدة" },
];

export default async function ChannelPage({
  params,
  searchParams,
}: {
  params: { id: string };
  searchParams: { sort?: string };
}) {
  const provider = getProvider();
  const sort: ChannelSort = searchParams.sort === "viewCount" ? "viewCount" : "date";

  let channel: Channel | null = null;
  let videos: Video[] = [];
  try {
    [channel, videos] = await Promise.all([
      provider.channel(params.id),
      provider.channelVideos(params.id, sort),
    ]);
  } catch {}

  if (!channel) return <p style={{ color: "var(--muted)" }}>القناة غير موجودة.</p>;

  const info = [channel.subsText, channel.videoCountText].filter(Boolean).join(" · ");

  return (
    <div className="chanpage">
      {channel.banner ? (
        <div className="chan-banner">
          <img src={`${channel.banner}=w1280`} alt="" referrerPolicy="no-referrer" />
        </div>
      ) : null}

      <div className="chan-head">
        <div className="chan-ava">
          {channel.avatar ? <img src={channel.avatar} alt="" referrerPolicy="no-referrer" /> : null}
        </div>
        <div className="chan-info">
          <h1>{channel.title}</h1>
          {channel.handle ? <div className="chan-handle">{channel.handle}</div> : null}
          {info ? <div className="chan-sub">{info}</div> : null}
          {channel.description ? <p className="chan-desc">{channel.description}</p> : null}
          <SubscribeButton channelId={params.id} />
        </div>
      </div>

      <div className="chan-tabs">
        {SORTS.map((s) => (
          <a
            key={s.key}
            className={"chip" + (s.key === sort ? " on" : "")}
            href={`/channel/${params.id}?sort=${s.key}`}
          >
            {s.label}
          </a>
        ))}
      </div>

      {videos.length === 0 ? (
        <p className="muted" style={{ padding: "16px 2px" }}>لا توجد فيديوهات لعرضها.</p>
      ) : (
        <div className="grid">{videos.map((v) => <VideoCard key={v.id} v={v} />)}</div>
      )}
    </div>
  );
}
