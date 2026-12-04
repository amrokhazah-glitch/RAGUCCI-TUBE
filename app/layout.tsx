import "./globals.css";
import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import TopBar from "@/components/TopBar";
import Sidebar from "@/components/Sidebar";
import BottomNav from "@/components/BottomNav";
import Providers from "@/components/Providers";

export const metadata: Metadata = {
  title: "RAGUCCI TUBE",
  description: "منصّة فيديو RAGUCCI TUBE — تجربة مشاهدة حديثة ونظيفة.",
  // run without the browser's own bars when added to the iPhone home screen
  appleWebApp: { capable: true, statusBarStyle: "black-translucent", title: "RAGUCCI TUBE" },
};

export const viewport: Viewport = {
  themeColor: "#0b0a0b",
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="ar" dir="rtl">
      <body>
        <Providers>
          <TopBar />
          <div className="shell">
            <Sidebar />
            <main className="main">{children}</main>
          </div>
          <BottomNav />
        </Providers>
      </body>
    </html>
  );
}
