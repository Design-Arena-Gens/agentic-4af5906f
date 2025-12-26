import "./globals.css";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Agentic Video Studio",
  description:
    "Erstelle in wenigen Minuten ein beeindruckendes YouTube-Video inklusive Storyboard, Skript und automatisch gerendertem Video.",
  icons: {
    icon: "/icon.svg"
  }
};

export default function RootLayout({
  children
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="de">
      <body>
        <div className="app-shell">
          <main className="content-wrapper">{children}</main>
          <footer className="footer">
            Agentic Video Studio · Entwickelt für blitzschnelle
            Content-Produktion auf YouTube.
          </footer>
        </div>
      </body>
    </html>
  );
}
