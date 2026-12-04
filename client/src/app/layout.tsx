import type { Metadata } from "next";
import { Montserrat, Nunito_Sans } from "next/font/google";
import { siteConfig } from "@/config/site";
import { assetUrl } from "@/lib/api";
import { getSiteContent } from "@/lib/site-content";
import { AuthProvider } from "@/providers/AuthProvider";
import "./globals.css";

const montserrat = Montserrat({ subsets: ["latin"], variable: "--font-montserrat", weight: ["400", "600", "700"] });
const nunito = Nunito_Sans({ subsets: ["latin"], variable: "--font-nunito", weight: ["400", "600"] });

export async function generateMetadata(): Promise<Metadata> {
  const { site } = await getSiteContent();
  const description = site.siteDescription || siteConfig.description;
  const image = site.ogImage ? assetUrl(site.ogImage) : undefined;
  return {
    title: { default: site.siteTitle || "Construction Company in Nepal | Shilakshya Griha Nirman", template: "%s | Shilakshya Griha Nirman" },
    description,
    icons: { icon: "/icons/favicon-32x32.png", apple: "/icons/apple-touch-icon.png" },
    ...(image && { openGraph: { images: [image] } }),
  };
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${montserrat.variable} ${nunito.variable}`}>
      <head>
        {/* Scroll-reveal content stays visible if JavaScript is off (see components/motion/Reveal.tsx) */}
        <noscript>
          <style>{"[data-reveal]{opacity:1!important;transform:none!important;transition:none!important}"}</style>
        </noscript>
      </head>
      <body>
        <AuthProvider>{children}</AuthProvider>
      </body>
    </html>
  );
}
