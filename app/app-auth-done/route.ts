import { cookies } from "next/headers";

export const dynamic = "force-dynamic";

// After Google sign-in completes inside the iOS app's secure Safari window,
// NextAuth redirects here. We collect the session cookie(s) and hand them back
// to the app via its custom URL scheme, which closes the window and signs the
// in-app RAGUCCI TUBE web view in. Only the app receives this redirect.
export async function GET() {
  const jar = cookies().getAll().filter((c) => c.name.includes("next-auth.session-token"));
  const payload = jar.map((c) => ({ n: c.name, v: c.value }));
  const b64 = Buffer.from(JSON.stringify(payload), "utf8").toString("base64");
  const target = `raguccitube://auth?d=${encodeURIComponent(b64)}`;

  const html =
    `<!doctype html><html lang="ar"><head><meta charset="utf-8">` +
    `<meta name="viewport" content="width=device-width, initial-scale=1"></head>` +
    `<body style="background:#0e0c0d;color:#f3ede2;font-family:-apple-system,sans-serif;` +
    `display:grid;place-items:center;height:100vh;margin:0;text-align:center">` +
    `<div><div style="font-size:22px;font-weight:800">تم تسجيل الدخول ✓</div>` +
    `<p style="color:#9a8e84;margin-top:10px">جارٍ الرجوع إلى التطبيق…</p>` +
    `<a id="back" href="${target}" style="color:#d4af37">اضغط هنا إذا لم يرجع تلقائياً</a></div>` +
    `<script>location.replace(${JSON.stringify(target)});` +
    `setTimeout(function(){document.getElementById('back').style.display='inline-block';},800);</script>` +
    `</body></html>`;

  return new Response(html, { headers: { "content-type": "text/html; charset=utf-8" } });
}
