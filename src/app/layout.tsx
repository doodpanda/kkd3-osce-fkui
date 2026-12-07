import type { Metadata, Viewport } from "next";
import { Plus_Jakarta_Sans, IBM_Plex_Mono } from "next/font/google";
import "@/components/iso/iso.css";
import "./globals.css";

const jakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
  variable: "--font-jakarta",
  display: "swap"
});

const ibmMono = IBM_Plex_Mono({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-ibm-mono",
  display: "swap"
});

export const metadata: Metadata = {
  title: "Iluminator KKD 3 - Simulator 12 Stasiun OSCE & Tilik Ringkas FKUI",
  description:
    "Simulator latihan 12 stasiun OSCE KKD 3 Kurikulum FKUI dengan panggung 3D anatomi interaktif, meja baca PACS radiologi, blanko resep, Mode Simulasi Terpandu, dan Mode OSCE Real (Silent Bypass)."
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#0B0F14"
};

export default function RootLayout({
  children
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="id"
      data-theme="dark"
      className={`${jakarta.variable} ${ibmMono.variable}`}
      suppressHydrationWarning
    >
      <body className="iso" data-theme="dark" suppressHydrationWarning>
        {children}
      </body>
    </html>
  );
}
