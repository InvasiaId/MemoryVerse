import type { Metadata } from "next";
import { Fredoka, Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";

const fredoka = Fredoka({
  subsets: ["latin"],
  weight: ["500", "600", "700"],
  variable: "--font-fredoka",
  display: "swap",
});

const jakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-jakarta",
  display: "swap",
});

export const metadata: Metadata = {
  title: "MemoryVerse — Dunia Miniatur 3D untuk Menyimpan & Membagikan Kenangan",
  description:
    "Abadikan setiap babak hidupmu di pulau diorama 3D yang hangat. Dilengkapi Memory Portal, Time Capsule rahasia, dan Shared World tanpa aplikasi tambahan.",
  openGraph: {
    title: "MemoryVerse — Rumah Kecil 3D untuk Setiap Kenangan Berharga",
    description:
      "Pilih pulau babak hidupmu, tempelkan foto, suara, dan kapsul waktu dalam tiga menit, lalu bagikan lewat satu tautan.",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="id" className={`${fredoka.variable} ${jakarta.variable}`}>
      <body className="min-h-screen flex flex-col selection:bg-[#f6ccd8] selection:text-[#2a2730]">
        {children}
      </body>
    </html>
  );
}
