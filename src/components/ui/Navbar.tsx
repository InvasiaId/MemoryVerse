"use client";

import React, { useState } from "react";
import Link from "next/link";
import { CloseCrossIcon, IslandLogoIcon, PlusFrameIcon } from "./Icons";

export function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 border-b border-[#E5DDD0] bg-[#FBF9F3]/92 backdrop-blur-md">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
        <Link
          href="/"
          className="flex items-center gap-2.5 group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D85A7F] rounded-xl shrink-0"
          aria-label="Beranda MemoryVerse"
        >
          <span className="w-9 h-9 rounded-xl bg-[#FFFDF9] border border-[#E2D9C8] shadow-[0_2px_0_0_#E2D9C8] flex items-center justify-center group-hover:-translate-y-0.5 transition-transform">
            <IslandLogoIcon size={24} />
          </span>
          <span className="font-display text-xl font-semibold tracking-tight text-[#2A2730]">
            MemoryVerse
          </span>
        </Link>

        <nav className="hidden lg:flex items-center gap-6 text-sm font-medium text-[#554E5E] whitespace-nowrap">
          <a href="#jelajahi-pulau" className="hover:text-[#2A2730] transition-colors">
            Contoh Dunia
          </a>
          <a href="#cara-pakai" className="hover:text-[#2A2730] transition-colors">
            Cara Pakai
          </a>
          <a href="#fitur-utama" className="hover:text-[#2A2730] transition-colors">
            Fitur Kenangan
          </a>
          <a href="#katalog-kado" className="hover:text-[#2A2730] transition-colors">
            Untuk Acara
          </a>
          <a href="#paket-harga" className="hover:text-[#2A2730] transition-colors">
            Paket Harga
          </a>
        </nav>

        <div className="hidden lg:flex items-center gap-2.5 shrink-0">
          <Link href="/world?id=sweetheart-garden" className="mv-btn-secondary px-4 py-2 text-sm">
            Lihat Demo 3D
          </Link>
          <Link href="/create" className="mv-btn-primary px-4 py-2 text-sm">
            <PlusFrameIcon size={17} />
            <span>Buat Dunia Gratis</span>
          </Link>
        </div>

        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          aria-expanded={mobileOpen}
          aria-label="Menu navigasi"
          className="lg:hidden mv-btn-secondary px-3.5 py-2 text-xs"
        >
          {mobileOpen ? <CloseCrossIcon size={18} /> : <span>Menu</span>}
        </button>
      </div>

      {mobileOpen && (
        <div className="lg:hidden border-t border-[#E5DDD0] bg-[#FBF9F3] px-4 py-4 space-y-3">
          <div className="flex flex-col gap-2 text-sm font-medium text-[#4A4453]">
            <a
              href="#jelajahi-pulau"
              onClick={() => setMobileOpen(false)}
              className="py-1.5"
            >
              Contoh Dunia
            </a>
            <a
              href="#cara-pakai"
              onClick={() => setMobileOpen(false)}
              className="py-1.5"
            >
              Cara Pakai (3 Menit)
            </a>
            <a
              href="#fitur-utama"
              onClick={() => setMobileOpen(false)}
              className="py-1.5"
            >
              Fitur Kenangan
            </a>
            <a
              href="#katalog-kado"
              onClick={() => setMobileOpen(false)}
              className="py-1.5"
            >
              Untuk Acara
            </a>
            <a
              href="#paket-harga"
              onClick={() => setMobileOpen(false)}
              className="py-1.5"
            >
              Paket Harga
            </a>
          </div>
          <div className="pt-2 flex flex-col sm:flex-row gap-2.5">
            <Link
              href="/world?id=sweetheart-garden"
              onClick={() => setMobileOpen(false)}
              className="mv-btn-secondary px-4 py-2.5 text-sm w-full"
            >
              Lihat Demo 3D
            </Link>
            <Link
              href="/create"
              onClick={() => setMobileOpen(false)}
              className="mv-btn-primary px-4 py-2.5 text-sm w-full"
            >
              <PlusFrameIcon size={17} />
              <span>Buat Dunia Gratis</span>
            </Link>
          </div>
        </div>
      )}
    </header>
  );
}
