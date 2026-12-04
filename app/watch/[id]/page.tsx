import { getProvider } from "@/lib/video/provider";
import { shuffle } from "@/lib/video/youtube";
import type { Video } from "@/lib/video/types";
import WatchActions from "@/components/WatchActions";
import Player from "@/components/Player";
import Comments from "@/components/Comments";
import VideoCard from "@/components/VideoCard";

export default async function Watch({ params }: { params: { id: string } }) {
  const provider = getProvider();
  const v = await provider.video(params.id);
  let related: Video[] = [];
  try { related = await provider.related(params.id); } catch {}
  const comments = await provider.comments(params.id).catch(() => []);

  if (!v) return <p style={{ color: "var(--muted)" }}>الفيديو غير موجود.</p>;
  const sub = [v.viewsText, v.publishedText].filter(Boolean).join(" · ");
  const suggested = shuffle(related);

  return (
    <div className="watch">
      {provider.playable ? (
        <Player videoId={v.id} nextId={suggested[0]?.id} poster={v.thumbnail} />
      ) : (
        <div className="player">
          <div className="placeholder">المشغّل يشتغل بعد ربط مصدر الفيديو الرسمي (YouTube API).</div>
        </div>
      )}

      <h1 className="wtitle">{v.title}</h1>
      <div className="wmeta">{sub}</div>

      <WatchActions videoId={v.id} title={v.title} />

      {v.channelId ? (
        <a className="chrow" href={`/channel/${v.channelId}`}>
          <div className="avatar">
            {v.channelThumbnail ? <img src={v.channelThumbnail} alt="" referrerPolicy="no-referrer" /> : null}
          </div>
          <div><div className="cn">{v.channelTitle}</div></div>
        </a>
      ) : (
        <div className="chrow">
          <div className="avatar" />
          <div><div className="cn">{v.channelTitle}</div></div>
        </div>
      )}

      <div className="desc">{v.description || "لا يوجد وصف."}</div>

      <Comments comments={comments} />

      {suggested.length > 0 && (
        <>
          <div className="sec-h" style={{ marginTop: 22 }}><h2>مقترحة لك</h2></div>
          <div className="grid">{suggested.map((r) => <VideoCard key={r.id} v={r} />)}</div>
        </>
      )}
    </div>
  );
}
