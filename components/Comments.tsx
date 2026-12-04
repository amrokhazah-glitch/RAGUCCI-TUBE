"use client";

import { useState } from "react";
import type { Comment } from "@/lib/video/types";

const LIKE = "M1 21h4V9H1zm22-11a2 2 0 00-2-2h-6.31l.95-4.57A2 2 0 0012 2L7 9v12h11a2 2 0 001.8-1.1l3-7a2 2 0 00.2-.9z";

export default function Comments({ comments }: { comments: Comment[] }) {
  const [open, setOpen] = useState(false);
  const first = comments[0];

  return (
    <>
      <button className="cbar" onClick={() => comments.length && setOpen(true)}>
        <div className="cbar-top">
          <span>التعليقات</span>
          <span className="cbar-n">{comments.length}</span>
        </div>
        {first ? (
          <div className="cbar-first">
            <div className="avatar" />
            <span className="cbar-ft">{first.text}</span>
          </div>
        ) : (
          <div className="cbar-ft" style={{ marginTop: 8 }}>لا توجد تعليقات.</div>
        )}
      </button>

      {open && (
        <div className="csheet-wrap" onClick={() => setOpen(false)}>
          <div className="csheet" onClick={(e) => e.stopPropagation()}>
            <div className="csheet-h">
              <b>التعليقات</b>
              <span className="csheet-n">{comments.length}</span>
              <button className="csheet-x" onClick={() => setOpen(false)} aria-label="إغلاق">✕</button>
            </div>
            <div className="csheet-body">
              <div className="addc">
                <div className="avatar" />
                <input placeholder="أضف تعليقاً…" />
              </div>
              {comments.map((c) => (
                <div key={c.id} className="cmt">
                  <div className="avatar" />
                  <div className="cbody">
                    <div className="chead"><b>{c.author}</b><span>{c.publishedText}</span></div>
                    <div className="ctext">{c.text}</div>
                    <div className="cfoot"><svg viewBox="0 0 24 24"><path d={LIKE} /></svg>{c.likesText || "0"}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </>
  );
}
