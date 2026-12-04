import { getProvider } from "@/lib/video/provider";
import type { Video } from "@/lib/video/types";
import WatchActions from "@/components/WatchActions";

export default async function Watch({ params }: { params: { id: string } }) {
  const provider = getProvider();
  const v = await provider.video(params.id);
  let related: Video[] = [];
  try { related = await provider.related(params.id); } catch {}
  let comments = await provider.comments(params.id).catch(() => []);

  if (!v) return <p style={{ color: "var(--muted)" }}>الفيديو غير موجود.</p>;
  const sub = [v.viewsText, v.publishedText].filter(Boolean).join(" · ");

  return (
    <div className="watch">
      <div>
        <div className="player">
          {provider.playable ? (
            <iframe
              src={`https://www.youtube.com/embed/${v.id}`}
              title={v.title}
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
              allowFullScreen
            />
          ) : (
            <div className="placeholder">المشغّل يشتغل بعد ربط مصدر الفيديو الرسمي (YouTube API).</div>
          )}
        </div>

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

        <div className="comments">
          <div className="sec-h"><h2>التعليقات</h2><span className="tag">{comments.length}</span></div>
          <div className="addc">
            <div className="avatar" />
            <input placeholder="أضف تعليقاً…" />
          </div>
          {comments.length === 0 ? (
            <p className="muted" style={{ padding: "10px 2px" }}>لا توجد تعليقات.</p>
          ) : comments.map((c) => (
            <div key={c.id} className="cmt">
              <div className="avatar" />
              <div className="cbody">
                <div className="chead"><b>{c.author}</b><span>{c.publishedText}</span></div>
                <div className="ctext">{c.text}</div>
                <div className="cfoot"><svg viewBox="0 0 24 24"><path d="M1 21h4V9H1zm22-11a2 2 0 00-2-2h-6.31l.95-4.57A2 2 0 0012 2L7 9v12h11a2 2 0 001.8-1.1l3-7a2 2 0 00.2-.9z" /></svg>{c.likesText || "0"}</div>
              </div>
            </div>
          ))}
        </div>
      </div>

      <aside className="rel">
        {related.map((r) => (
          <a key={r.id} href={`/watch/${r.id}`}>
            <div className="thumb">{r.thumbnail ? <img src={r.thumbnail} alt="" loading="lazy" /> : null}</div>
            <div className="mt">
              <div className="t">{r.title}</div>
              <div className="c">{r.channelTitle}</div>
            </div>
          </a>
        ))}
      </aside>
    </div>
  );
}
