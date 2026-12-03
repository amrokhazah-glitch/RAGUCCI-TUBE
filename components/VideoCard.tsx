import Link from "next/link";
import type { Video } from "@/lib/video/types";

export default function VideoCard({ v }: { v: Video }) {
  const sub = [v.viewsText, v.publishedText].filter(Boolean).join(" · ");
  return (
    <Link className="card" href={`/watch/${v.id}`}>
      <div className="thumb">
        {v.thumbnail ? <img src={v.thumbnail} alt="" loading="lazy" decoding="async" referrerPolicy="no-referrer" /> : null}
        {v.durationText ? <span className="dur">{v.durationText}</span> : null}
      </div>
      <div className="meta">
        <div className="avatar">
          {v.channelThumbnail ? <img src={v.channelThumbnail} alt="" loading="lazy" referrerPolicy="no-referrer" /> : null}
        </div>
        <div className="mt">
          <div className="t">{v.title}</div>
          <div className="c"><span>{v.channelTitle}</span>{sub ? ` · ${sub}` : ""}</div>
        </div>
        <span className="opts" aria-hidden="true">⋮</span>
      </div>
    </Link>
  );
}
