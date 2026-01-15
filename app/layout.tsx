import "./globals.css";
import type { Metadata, Viewport } from "next";
import PWARegister from "../components/PWARegister";
import TabBar from "../components/TabBar";

export const metadata: Metadata = {
  title: "Salud App",
  description: "Dieta + hábitos + deporte + progreso (offline-first)",
  manifest: "/manifest.webmanifest",
};

export const viewport: Viewport = {
  themeColor: "#ffffff",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="es" suppressHydrationWarning>
      <body>
        <PWARegister />
        <div className="appShell">
          <header className="topBar">
            <div className="topBarInner">
              <div className="appTitle">Salud</div>
            </div>
          </header>

          <main className="content">{children}</main>

          <TabBar />
        </div>
      </body>
    </html>
  );
}
