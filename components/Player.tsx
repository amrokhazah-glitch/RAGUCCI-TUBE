"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";

declare global {
  interface Window {
    YT?: any;
    onYouTubeIframeAPIReady?: () => void;
  }
}

// Load the YouTube IFrame Player API once per page.
let apiPromise: Promise<any> | null = null;
function loadApi(): Promise<any> {
  if (typeof window === "undefined") return Promise.reject(new Error("no window"));
  if (window.YT && window.YT.Player) return Promise.resolve(window.YT);
  if (apiPromise) return apiPromise;
  apiPromise = new Promise((resolve) => {
    const prev = window.onYouTubeIframeAPIReady;
    window.onYouTubeIframeAPIReady = () => {
      prev && prev();
      resolve(window.YT);
    };
    const tag = document.createElement("script");
    tag.src = "https://www.youtube.com/iframe_api";
    document.head.appendChild(tag);
  });
  return apiPromise;
}

function fmt(t: number): string {
  if (!isFinite(t) || t < 0) t = 0;
  const h = Math.floor(t / 3600);
  const m = Math.floor((t % 3600) / 60);
  const s = Math.floor(t % 60);
  const p = (n: number) => String(n).padStart(2, "0");
  return h ? `${h}:${p(m)}:${p(s)}` : `${m}:${p(s)}`;
}

const SPEEDS = [0.25, 0.5, 0.75, 1, 1.25, 1.5, 1.75, 2];

type Sheet = null | "main" | "speed";

export default function Player({ videoId, nextId, prevId, poster }: { videoId: string; nextId?: string; prevId?: string; poster?: string }) {
  const router = useRouter();
  const rootRef = useRef<HTMLDivElement>(null);
  const mountRef = useRef<HTMLDivElement>(null);
  const playerRef = useRef<any>(null);
  const hideTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const [ready, setReady] = useState(false);
  const [playing, setPlaying] = useState(false);
  const [cur, setCur] = useState(0);
  const [dur, setDur] = useState(0);
  const [show, setShow] = useState(true);
  const [locked, setLocked] = useState(false);
  const [fs, setFs] = useState(false);
  const [nativeFs, setNativeFs] = useState(false);
  const [muted, setMuted] = useState(true);
  const [sheet, setSheet] = useState<Sheet>(null);
  const [speed, setSpeed] = useState(1);
  const [cc, setCc] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  // create the player
  useEffect(() => {
    let cancelled = false;
    loadApi().then((YT) => {
      if (cancelled || !mountRef.current) return;
      playerRef.current = new YT.Player(mountRef.current, {
        videoId,
        playerVars: {
          // mute:1 lets the video autoplay on phones (iOS blocks autoplay with
          // sound); the first tap un-mutes it.
          controls: 0, modestbranding: 1, rel: 0, playsinline: 1, fs: 0,
          iv_load_policy: 3, disablekb: 1, autoplay: 1, mute: 1, cc_load_policy: 0,
        },
        events: {
          onReady: (e: any) => {
            setReady(true);
            setDur(e.target.getDuration() || 0);
            try { e.target.unloadModule?.("captions"); e.target.unloadModule?.("cc"); } catch {}
            try { e.target.mute?.(); e.target.playVideo?.(); } catch {}
          },
          onStateChange: (e: any) => {
            const YTP = window.YT.PlayerState;
            setPlaying(e.data === YTP.PLAYING);
            if (e.data === YTP.PLAYING) setDur(e.target.getDuration() || 0);
            if (e.data === YTP.ENDED && nextId) router.push(`/watch/${nextId}`);
          },
        },
      });
    });
    return () => {
      cancelled = true;
      try { playerRef.current?.destroy?.(); } catch {}
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [videoId]);

  // keep our fullscreen flag in sync if the user leaves native fullscreen
  useEffect(() => {
    const onFsChange = () => {
      if (!document.fullscreenElement) { setNativeFs(false); setFs(false); }
    };
    document.addEventListener("fullscreenchange", onFsChange);
    return () => document.removeEventListener("fullscreenchange", onFsChange);
  }, []);

  // poll current time
  useEffect(() => {
    const id = setInterval(() => {
      const p = playerRef.current;
      if (p && p.getCurrentTime) {
        setCur(p.getCurrentTime() || 0);
        const d = p.getDuration?.() || 0;
        if (d) setDur(d);
      }
    }, 250);
    return () => clearInterval(id);
  }, []);

  const flashToast = useCallback((msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 1800);
  }, []);

  const armHide = useCallback(() => {
    if (hideTimer.current) clearTimeout(hideTimer.current);
    hideTimer.current = setTimeout(() => setShow(false), 3200);
  }, []);

  const reveal = useCallback(() => {
    setShow(true);
    armHide();
  }, [armHide]);

  useEffect(() => { if (playing) armHide(); else { if (hideTimer.current) clearTimeout(hideTimer.current); setShow(true); } }, [playing, armHide]);

  const unmute = () => {
    const p = playerRef.current; if (!p) return;
    try { p.unMute?.(); p.setVolume?.(100); p.playVideo?.(); } catch {}
    setMuted(false);
  };

  const togglePlay = () => {
    const p = playerRef.current; if (!p) return;
    if (muted) { unmute(); reveal(); return; }
    if (playing) p.pauseVideo(); else p.playVideo();
    reveal();
  };

  const seek = (v: number) => { playerRef.current?.seekTo(v, true); setCur(v); reveal(); };

  const setRate = (r: number) => { try { playerRef.current?.setPlaybackRate(r); } catch {}; setSpeed(r); setSheet(null); };

  const toggleCc = () => {
    const p = playerRef.current; if (!p) return;
    try {
      if (cc) { p.unloadModule?.("captions"); p.unloadModule?.("cc"); }
      else {
        p.loadModule?.("captions"); p.loadModule?.("cc");
        p.setOption?.("captions", "track", { languageCode: "ar" });
      }
    } catch {}
    setCc(!cc); reveal();
  };

  const toggleFs = async () => {
    reveal();
    if (fs) {
      // leaving fullscreen
      try { if (document.fullscreenElement) await document.exitFullscreen(); } catch {}
      try { (screen.orientation as any)?.unlock?.(); } catch {}
      setNativeFs(false); setFs(false);
      return;
    }
    // entering: prefer real fullscreen (Android/desktop); iOS falls back to the
    // CSS rotate trick since it can't fullscreen a non-video element.
    const el = rootRef.current as any;
    let native = false;
    try {
      if (el?.requestFullscreen) { await el.requestFullscreen(); native = !!document.fullscreenElement; }
    } catch {}
    try { await (screen.orientation as any)?.lock?.("landscape"); } catch {}
    setNativeFs(native);
    setFs(true);
  };

  return (
    <div ref={rootRef} className={"ytp" + (fs ? (nativeFs ? " fsnat" : " fs") : "")}>
      <div className="ytp-frame"><div ref={mountRef} className="ytp-mount" /></div>

      {/* catches taps so YouTube's own chrome never activates; first tap un-mutes */}
      <div className="ytp-catch" onClick={() => { if (locked) return; if (muted) { unmute(); reveal(); return; } show ? setShow(false) : reveal(); }} />

      {/* opaque cover whenever the video isn't actively playing — keeps YouTube's
          own thumbnail / play button / title / end-screen fully hidden so only
          our player is ever visible */}
      {!playing && !locked && (
        <div
          className="ytp-cover"
          style={poster ? { backgroundImage: `url(${poster})` } : undefined}
          onClick={() => { if (muted) unmute(); else playerRef.current?.playVideo?.(); reveal(); }}
        />
      )}

      {/* muted badge — invites one tap to turn the sound on */}
      {muted && playing && !locked && (
        <button className="ytp-muted" onClick={(e) => { e.stopPropagation(); unmute(); }} aria-label="تشغيل الصوت">
          <svg viewBox="0 0 24 24"><path d="M4 9v6h4l5 5V4L8 9H4zm11.5 3a3.5 3.5 0 00-2-3.15v6.3A3.5 3.5 0 0015.5 12z" /><path d="M3 3l18 18" stroke="currentColor" strokeWidth="2" fill="none" strokeLinecap="round" /></svg>
          <span>اضغط للصوت</span>
        </button>
      )}

      {/* loading / tap-to-start veil */}
      {!ready && <div className="ytp-load"><span /></div>}

      {/* locked: everything hidden except the unlock button */}
      {locked ? (
        <button className="ytp-unlock" onClick={(e) => { e.stopPropagation(); setLocked(false); reveal(); }} aria-label="فتح القفل">
          <svg viewBox="0 0 24 24"><path d="M12 17a2 2 0 100-4 2 2 0 000 4zm6-9h-1V6a5 5 0 00-10 0h2a3 3 0 016 0v2H6a2 2 0 00-2 2v10a2 2 0 002 2h12a2 2 0 002-2V10a2 2 0 00-2-2z" /></svg>
        </button>
      ) : (
        show && (
          <div className="ytp-ov" onClick={(e) => e.stopPropagation()}>
            {/* top bar */}
            <div className="ytp-top">
              <button className="ytp-ic" onClick={() => (fs ? setFs(false) : undefined)} aria-label="تصغير">
                <svg viewBox="0 0 24 24"><path d="M7 10l5 5 5-5z" /></svg>
              </button>
              <div className="ytp-top-r">
                <button className="ytp-ic" onClick={() => flashToast("البثّ غير متاح داخل التطبيق")} aria-label="بث">
                  <svg viewBox="0 0 24 24"><path d="M1 18v3h3a3 3 0 00-3-3zm0-4v2a5 5 0 015 5h2a7 7 0 00-7-7zm0-4v2a9 9 0 019 9h2A11 11 0 001 10zM21 3H3a2 2 0 00-2 2v3h2V5h18v14h-7v2h7a2 2 0 002-2V5a2 2 0 00-2-2z" /></svg>
                </button>
                <button className={"ytp-ic" + (cc ? " on" : "")} onClick={toggleCc} aria-label="الترجمة">
                  <svg viewBox="0 0 24 24"><path d="M19 4H5a2 2 0 00-2 2v12a2 2 0 002 2h14a2 2 0 002-2V6a2 2 0 00-2-2zM10 11H8.5v-.5h-2v3h2V13H10v1a1 1 0 01-1 1H6a1 1 0 01-1-1v-4a1 1 0 011-1h3a1 1 0 011 1v1zm7 0h-1.5v-.5h-2v3h2V13H17v1a1 1 0 01-1 1h-3a1 1 0 01-1-1v-4a1 1 0 011-1h3a1 1 0 011 1v1z" /></svg>
                </button>
                <button className="ytp-ic" onClick={() => setSheet("main")} aria-label="الإعدادات">
                  <svg viewBox="0 0 24 24"><path d="M19.4 13a7.9 7.9 0 000-2l2.1-1.6-2-3.4L17 7a7.6 7.6 0 00-1.7-1l-.3-2.5h-4l-.3 2.5A7.6 7.6 0 009 7L6.5 6 4.5 9.4 6.6 11a7.9 7.9 0 000 2l-2.1 1.6 2 3.4L9 17a7.6 7.6 0 001.7 1l.3 2.5h4l.3-2.5A7.6 7.6 0 0017 17l2.5 1 2-3.4L19.4 13zM12 15.5A3.5 3.5 0 1112 8.5a3.5 3.5 0 010 7z" /></svg>
                </button>
              </div>
            </div>

            {/* left download */}
            <button className="ytp-ic ytp-dl" onClick={() => flashToast("تنزيل فيديوهات يوتيوب غير متاح")} aria-label="تنزيل">
              <svg viewBox="0 0 24 24"><path d="M12 16l-5-5h3V4h4v7h3l-5 5zm-7 2h14v2H5z" /></svg>
            </button>

            {/* center transport */}
            <div className="ytp-center">
              <button className="ytp-ic ytp-skip" disabled={!prevId} onClick={() => prevId && router.push(`/watch/${prevId}`)} aria-label="السابق">
                <svg viewBox="0 0 24 24"><path d="M6 6h2v12H6zm3.5 6l8.5 6V6z" /></svg>
              </button>
              <button className="ytp-ic ytp-play" onClick={togglePlay} aria-label={playing ? "إيقاف" : "تشغيل"}>
                {playing
                  ? <svg viewBox="0 0 24 24"><path d="M6 5h4v14H6zm8 0h4v14h-4z" /></svg>
                  : <svg viewBox="0 0 24 24"><path d="M8 5v14l11-7z" /></svg>}
              </button>
              <button className="ytp-ic ytp-skip" disabled={!nextId} onClick={() => nextId && router.push(`/watch/${nextId}`)} aria-label="التالي">
                <svg viewBox="0 0 24 24"><path d="M16 6h2v12h-2zM6 18l8.5-6L6 6z" /></svg>
              </button>
            </div>

            {/* bottom bar */}
            <div className="ytp-bot">
              <span className="ytp-time">{fmt(cur)} / {fmt(dur)}</span>
              <button className="ytp-ic ytp-fs" onClick={toggleFs} aria-label="ملء الشاشة">
                {fs
                  ? <svg viewBox="0 0 24 24"><path d="M5 16h3v3h2v-5H5v2zm3-8H5v2h5V5H8v3zm6 11h2v-3h3v-2h-5v5zm2-11V5h-2v5h5V8h-3z" /></svg>
                  : <svg viewBox="0 0 24 24"><path d="M7 14H5v5h5v-2H7v-3zm-2-4h2V7h3V5H5v5zm12 7h-3v2h5v-5h-2v3zM14 5v2h3v3h2V5h-5z" /></svg>}
              </button>
            </div>

            {/* scrubber */}
            <input
              className="ytp-bar"
              type="range"
              dir="ltr"
              min={0}
              max={dur || 0}
              step={1}
              value={cur}
              style={{ ["--pct" as string]: (dur ? (cur / dur) * 100 : 0) + "%" }}
              onChange={(e) => seek(Number(e.target.value))}
              aria-label="شريط التقدم"
            />
          </div>
        )
      )}

      {/* settings bottom sheet */}
      {sheet && !locked && (
        <div className="ytp-sheet-wrap" onClick={(e) => { e.stopPropagation(); setSheet(null); }}>
          <div className="ytp-sheet" onClick={(e) => e.stopPropagation()}>
            {sheet === "main" && (
              <>
                <button className="ytp-row" onClick={() => setSheet("speed")}>
                  <span className="ri"><svg viewBox="0 0 24 24"><path d="M12 4a8 8 0 108 8h-2a6 6 0 11-6-6V4z" /><path d="M11 8h2v5h-2z" /></svg></span>
                  <span className="rt">سرعة التشغيل</span><span className="rv">{speed === 1 ? "عادية" : speed + "×"} ›</span>
                </button>
                <button className="ytp-row" onClick={() => { toggleCc(); }}>
                  <span className="ri"><svg viewBox="0 0 24 24"><path d="M19 4H5a2 2 0 00-2 2v12a2 2 0 002 2h14a2 2 0 002-2V6a2 2 0 00-2-2zm-9 7H6.5v3H10a1 1 0 001-1h1a2 2 0 01-2 2H6a1 1 0 01-1-1v-4a1 1 0 011-1h4a2 2 0 012 2h-1a1 1 0 00-1-1H6.5v.5H10z" /></svg></span>
                  <span className="rt">الترجمة</span><span className="rv">{cc ? "تشغيل" : "إيقاف"}</span>
                </button>
                <button className="ytp-row" onClick={() => { setLocked(true); setSheet(null); setShow(false); }}>
                  <span className="ri"><svg viewBox="0 0 24 24"><path d="M12 17a2 2 0 100-4 2 2 0 000 4zm6-9h-1V6a5 5 0 00-10 0h2a3 3 0 016 0v2H6a2 2 0 00-2 2v10a2 2 0 002 2h12a2 2 0 002-2V10a2 2 0 00-2-2z" /></svg></span>
                  <span className="rt">قفل الشاشة</span><span className="rv">›</span>
                </button>
              </>
            )}
            {sheet === "speed" && (
              <>
                <div className="ytp-sheet-h" onClick={() => setSheet("main")}>‹ سرعة التشغيل</div>
                {SPEEDS.map((r) => (
                  <button key={r} className={"ytp-row" + (r === speed ? " sel" : "")} onClick={() => setRate(r)}>
                    <span className="rt">{r === 1 ? "عادية" : r + "×"}</span>{r === speed ? <span className="rv">✓</span> : null}
                  </button>
                ))}
              </>
            )}
          </div>
        </div>
      )}

      {toast && <div className="ytp-toast">{toast}</div>}
    </div>
  );
}
