import type { Metadata, Viewport } from "next";
import { Cinzel, IBM_Plex_Sans, Hind_Siliguri } from "next/font/google";
import "./globals.css";

const display = Cinzel({
  subsets: ["latin"],
  weight: ["600", "700"],
  variable: "--font-display",
});
const body = IBM_Plex_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-body",
});
const bangla = Hind_Siliguri({
  subsets: ["bengali"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-bangla",
});

// Set NEXT_PUBLIC_SITE_URL on Vercel (e.g. https://bangladesh-civ.vercel.app) so share previews use absolute URLs.
const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: "Bangladesh Atlas · interactive 2D/3D district map",
  description:
    "An interactive atlas of Bangladesh with real boundaries for all 64 districts and a 3D mode. Built with Next.js and MapLibre from BBS Census 2022 data.",
  openGraph: {
    title: "Bangladesh Atlas",
    description:
      "Interactive 2D/3D map of all 64 districts, built with Next.js, MapLibre and real census data.",
    type: "website",
  },
  twitter: { card: "summary_large_image" },
};

export const viewport: Viewport = { themeColor: "#0b1622" };

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="en"
      className={`${display.variable} ${body.variable} ${bangla.variable}`}
    >
      <body>{children}</body>
    </html>
  );
}
