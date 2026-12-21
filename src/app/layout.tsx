import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import Script from "next/script";
import { Toaster } from "sonner";
import { SiteHeader } from "@/components/site/SiteHeader";
import { SiteFooter } from "@/components/site/SiteFooter";
import { SITE_URL } from "@/config/site";
import { GA_ID } from "@/lib/analytics";
import "./globals.css";

// Fonts live in the repo rather than next/font/google: Google sometimes answers
// with file URLs Next can't parse, which breaks dev and builds at random.
// Latin subsets; all three families are under the SIL Open Font License 1.1.
const inter = localFont({
  src: "../assets/fonts/inter-latin.woff2",
  weight: "400 700",
  variable: "--font-inter",
  display: "swap",
});

const spaceGrotesk = localFont({
  src: "../assets/fonts/space-grotesk-latin.woff2",
  weight: "500 700",
  variable: "--font-space-grotesk",
  display: "swap",
});

const instrumentSerif = localFont({
  src: [
    { path: "../assets/fonts/instrument-serif-latin.woff2", weight: "400", style: "normal" },
    { path: "../assets/fonts/instrument-serif-latin-italic.woff2", weight: "400", style: "italic" },
  ],
  variable: "--font-instrument-serif",
  display: "swap",
  adjustFontFallback: "Times New Roman",
});

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "Shri Maa Group · The Launchpad for Global Brands",
    template: "%s · Shri Maa Group",
  },
  description:
    "SMG is a global commerce, distribution and trade organization, enabling brands to launch, grow and scale across markets.",
  openGraph: {
    title: "Shri Maa Group",
    description: "The launchpad for global brands in India.",
    type: "website",
    siteName: "Shri Maa Group",
    url: SITE_URL,
  },
  twitter: {
    card: "summary_large_image",
  },
  robots: {
    index: true,
    follow: true,
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang="en"
      className={`${inter.variable} ${spaceGrotesk.variable} ${instrumentSerif.variable}`}
    >
      <body className="min-h-screen flex flex-col bg-background text-foreground">
        <SiteHeader />
        <main className="flex-1">{children}</main>
        <SiteFooter />
        <Toaster />
        {GA_ID && (
          <>
            <Script src={`https://www.googletagmanager.com/gtag/js?id=${GA_ID}`} strategy="afterInteractive" />
            <Script id="ga4" strategy="afterInteractive">
              {`window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}gtag('js',new Date());gtag('config','${GA_ID}');`}
            </Script>
          </>
        )}
      </body>
    </html>
  );
}
