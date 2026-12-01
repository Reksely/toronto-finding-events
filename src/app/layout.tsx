/**
 * Root layout: loads Arc's design tokens and fonts, and fixes the app to Arc's
 * dark theme (DECISIONS.md D9).
 */
import type { Metadata } from "next";
import { Geist, Inter } from "next/font/google";
import "@/components/arc/foundation.css";
import "./globals.css";

// Arc's foundation.css reads these two variables for --font-display and --font-body.
const geist = Geist({ variable: "--font-geist", subsets: ["latin"] });
const inter = Inter({ variable: "--font-inter", subsets: ["latin"] });

export const metadata: Metadata = {
  title: "Toronto Events",
  description: "Leisure events in Toronto, on a map.",
};

/** Returns the <html> shell every page renders inside: dark theme, Arc fonts, full height. */
export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      data-theme="dark"
      className={`${geist.variable} ${inter.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}
