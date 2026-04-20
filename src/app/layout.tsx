import type { Metadata, Viewport } from "next";
import { Inter, Anton } from "next/font/google";
import "./globals.css";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  display: "swap",
});

const anton = Anton({
  variable: "--font-anton",
  subsets: ["latin"],
  weight: "400",
  display: "swap",
});

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL
  ? process.env.NEXT_PUBLIC_SITE_URL
  : process.env.VERCEL_URL
    ? `https://${process.env.VERCEL_URL}`
    : "http://localhost:3000";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: "Brand Builder — Bodega Élite",
  description:
    "Pipeline de 5 fases para construir marcas DTC con prompts listos para IA.",
  applicationName: "Brand Builder",
  openGraph: {
    title: "Brand Builder — Bodega Élite",
    description:
      "De una URL a marca completa: análisis, 30 nombres, empaque, landing y guiones.",
    siteName: "Bodega Élite",
    locale: "es_CO",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Brand Builder — Bodega Élite",
    description:
      "De una URL a marca completa: análisis, 30 nombres, empaque, landing y guiones.",
  },
};

export const viewport: Viewport = {
  themeColor: "#0a0a0a",
  colorScheme: "dark",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="es"
      className={`${inter.variable} ${anton.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col relative">
        <div className="ambient-bg" aria-hidden>
          <div
            className="ambient-orb"
            style={{
              width: 520,
              height: 520,
              top: -120,
              left: "-8%",
              background: "radial-gradient(circle, #d4af35 0%, transparent 70%)",
            }}
          />
          <div
            className="ambient-orb"
            style={{
              width: 620,
              height: 620,
              top: "30%",
              right: "-12%",
              background: "radial-gradient(circle, #866518 0%, transparent 70%)",
              animationDelay: "-8s",
            }}
          />
          <div
            className="ambient-orb"
            style={{
              width: 420,
              height: 420,
              bottom: "-10%",
              left: "30%",
              background: "radial-gradient(circle, #f2cf63 0%, transparent 70%)",
              animationDelay: "-16s",
              opacity: 0.18,
            }}
          />
        </div>
        <div className="relative z-10 flex flex-col min-h-full">{children}</div>
      </body>
    </html>
  );
}
