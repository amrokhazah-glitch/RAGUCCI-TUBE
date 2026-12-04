import { getProvider } from "@/lib/video/provider";
import type { Video } from "@/lib/video/types";

const ACTIONS: { label: string; d: string }[] = [
  { label: "أعجبني", d: "M1 21h4V9H1zm22-11a2 2 0 00-2-2h-6.31l.95-4.57A2 2 0 0012 2L7 9v12h11a2 2 0 001.8-1.1l3-7a2 2 0 00.2-.9z" },
  { label: "لم يعجبني", d: "M23 3h-4v12h4zM1 14a2 2 0 002 2h6.31l-.95 4.57A2 2 0 0012 22l5-7V3H6a2 2 0 00-1.8 1.1l-3 7A2 2 0 001 12z" },
  { label: "مشاركة", d: "M18 16a3 3 0 00-2.4 1.2l-7-4a3 3 0 000-2.4l7-4A3 3 0 1015 5l-7 4a3 3 0 100 6l7 4a3 3 0 103-3z" },
  { label: "حفظ", d: "M17 3H7a2 2 0 00-2 2v16l7-3 7 3V5a2 2 0 00-2-2z" },
];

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

        <div className="actions">
          {ACTIONS.map((a) => (
            <button key={a.label} className="act">
              <svg viewBox="0 0 24 24"><path d={a.d} /></svg>{a.label}
            </button>
          ))}
        </div>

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
