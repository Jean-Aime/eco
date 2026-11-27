import type { Metadata } from "next";
import { Archivo, IBM_Plex_Mono, Newsreader } from "next/font/google";
import "./globals.css";
import { PublicChrome } from "@/components/public-chrome";
import { listPublishedServices } from "@/lib/catalogue";
import { getPublicCompanySettings } from "@/lib/company-settings";

export const dynamic = "force-dynamic";

const display = Newsreader({
  subsets: ["latin"],
  style: ["normal", "italic"],
  variable: "--font-newsreader",
  display: "swap",
});

const sans = Archivo({
  subsets: ["latin"],
  variable: "--font-archivo",
  display: "swap",
});

const mono = IBM_Plex_Mono({
  subsets: ["latin"],
  weight: ["400", "500"],
  variable: "--font-plex-mono",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL("https://ecohealth.rw"),
  title: {
    default:
      "EcoHealth & Transport Solutions Ltd — Environmental, health, safety and transport",
    template: "%s — EcoHealth & Transport Solutions Ltd",
  },
  description:
    "A Rwandan environmental, health, safety and transport practice based in Kicukiro, Kigali. EHS consultancy, transport and logistics, PPE supply, rigging and lifting, professional training, environmental management, telecommunications field support and waste management.",
  keywords: [
    "EHS consultancy Rwanda",
    "health and safety Rwanda",
    "transport and logistics Kigali",
    "PPE supply Rwanda",
    "rigging and lifting Kigali",
    "safety training Rwanda",
    "waste management Kigali",
  ],
  authors: [{ name: "EcoHealth & Transport Solutions Ltd" }],
  openGraph: {
    type: "website",
    locale: "en_RW",
    siteName: "EcoHealth & Transport Solutions Ltd",
    title:
      "EcoHealth & Transport Solutions Ltd — Environmental, health, safety and transport",
    description:
      "Environmental health and safety, transport and logistics, protective equipment, rigging and lifting, training, environmental management, telecommunications field support and waste management — practised as one discipline.",
    images: [{ url: "/media/hero-yard.jpg", width: 1568, height: 672 }],
  },
  twitter: { card: "summary_large_image" },
  robots: { index: true, follow: true },
};

export default async function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const [publishedServices, company] = await Promise.all([
    listPublishedServices(),
    getPublicCompanySettings(),
  ]);
  const menu = publishedServices.map((service) => ({
    code: service.code,
    slug: service.slug,
    label: service.name,
  }));

  return (
    <html lang="en" className={`${display.variable} ${sans.variable} ${mono.variable}`}>
      <head>
        {/* Reveal transitions are progressive enhancement — never let them hide content. */}
        <noscript>
          <style>{`.reveal{opacity:1 !important;transform:none !important}`}</style>
        </noscript>
      </head>
      <body>
        <PublicChrome
          menu={menu}
          company={company}
        >
          {children}
        </PublicChrome>
      </body>
    </html>
  );
}
