import type { Metadata, Viewport } from "next";
import { Cormorant_Garamond, Jost } from "next/font/google";
import { BRAND } from "@/lib/brand";
import "./globals.css";

const cormorant = Cormorant_Garamond({
  subsets: ["latin"],
  weight: ["400", "600", "700"],
  variable: "--font-cormorant",
  display: "swap",
});

const jost = Jost({
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700"],
  variable: "--font-jost",
  display: "swap",
});

const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL || "https://tecnoalbertlabranza.vercel.app").replace(/\/+$/, "");

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: BRAND.siteTitle,
  description: BRAND.siteDescription,
  icons: {
    icon: "/images/logo_empresa.png",
    apple: "/images/logo_empresa.png",
  },
  openGraph: {
    type: "website",
    locale: "es_CL",
    title: BRAND.siteTitle,
    description: BRAND.siteDescription,
    images: ["/images/logo_empresa.png"],
  },
};

export const viewport: Viewport = {
  themeColor: "#2a3b47",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="es" className={`${cormorant.variable} ${jost.variable}`}>
      <body>{children}</body>
    </html>
  );
}
