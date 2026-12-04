import Link from "next/link";
import type { Video } from "@/lib/video/types";

export default function VideoCard({ v }: { v: Video }) {
  const sub = [v.viewsText, v.publishedText].filter(Boolean).join(" · ");
  const chHref = v.channelId ? `/channel/${v.channelId}` : undefined;
  return (
    <div className="card">
      <Link className="thumb" href={`/watch/${v.id}`}>
        {v.thumbnail ? <img src={v.thumbnail} alt="" loading="lazy" decoding="async" referrerPolicy="no-referrer" /> : null}
        {v.durationText ? <span className="dur">{v.durationText}</span> : null}
      </Link>
      <div className="meta">
        {chHref ? (
          <Link className="avatar" href={chHref} aria-label={v.channelTitle}>
            {v.channelThumbnail ? <img src={v.channelThumbnail} alt="" loading="lazy" referrerPolicy="no-referrer" /> : null}
          </Link>
        ) : (
          <div className="avatar">
            {v.channelThumbnail ? <img src={v.channelThumbnail} alt="" loading="lazy" referrerPolicy="no-referrer" /> : null}
          </div>
        )}
        <div className="mt">
          <Link className="t" href={`/watch/${v.id}`}>{v.title}</Link>
          <div className="c">
            {chHref ? <Link href={chHref}>{v.channelTitle}</Link> : <span>{v.channelTitle}</span>}
            {sub ? ` · ${sub}` : ""}
          </div>
        </div>
        <span className="opts" aria-hidden="true">⋮</span>
      </div>
    </div>
  );
}
