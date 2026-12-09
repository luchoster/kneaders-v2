import type { Metadata } from "next";
import type { ReactNode } from "react";
import { preconnect } from "react-dom";
import { Providers } from "@/components/providers";
import { SITE_DESCRIPTION, SITE_URL } from "@/lib/site";
import { fontVariables } from "./fonts";
import "./globals.css";

const description = SITE_DESCRIPTION;

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: "Kneaders Bakery & Café", template: "%s — Kneaders Bakery & Café" },
  description,
  // Set once in the root layout, so every page gets the same browser-tab icon.
  icons: { icon: [{ url: "/favicon.png", type: "image/png", sizes: "16x16" }] },
  openGraph: {
    type: "website",
    siteName: "Kneaders Bakery & Café",
    locale: "en_US",
    title: "Kneaders Bakery & Café",
    description,
    images: [{ url: "/kneaders-logo.png", alt: "Kneaders Bakery & Café" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Kneaders Bakery & Café",
    description,
    images: ["/kneaders-logo.png"],
  },
};

/** Scroll reveals start hidden and are shown by script, so without JavaScript they must be visible. */
const noScriptStyles = ".reveal{opacity:1!important;transform:none!important}";

export default function RootLayout({ children }: { children: ReactNode }) {
  // Photos are served straight from Sanity's CDN; open the connection before the HTML finishes parsing.
  preconnect("https://cdn.sanity.io");
  return (
    <html lang="en" className={fontVariables}>
      <head>
        <noscript>
          <style dangerouslySetInnerHTML={{ __html: noScriptStyles }} />
        </noscript>
      </head>
      <body>
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
