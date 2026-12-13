import type { Metadata, Viewport } from "next";
import { Cormorant_Garamond, Jost } from "next/font/google";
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
  title: "Tecno Albert Laptops | Equipos Importados Seminuevos Grado A+",
  description:
    "Catálogo oficial de laptops importadas seminuevas certificadas por Tecno Albert Labranza. 100% piezas originales, cargador original, mantención preventiva y garantía.",
  icons: {
    icon: "/images/logo_empresa.png",
    apple: "/images/logo_empresa.png",
  },
  openGraph: {
    type: "website",
    locale: "es_CL",
    title: "Tecno Albert Laptops | Equipos Seminuevos Grado A+",
    description:
      "Laptops importadas en estado como nuevas, 100% originales, con cargador original y garantía de Tecno Albert Labranza. Envíos por Bluexpress a todo Chile.",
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
