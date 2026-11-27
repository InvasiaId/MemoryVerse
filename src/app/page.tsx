"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { CameraFocusTarget, DioramaCanvas } from "@/components/canvas/DioramaCanvas";
import {
  CassetteIcon,
  CheckBadgeIcon,
  ChevronRightIcon,
  GiftBoxIcon,
  IslandLogoIcon,
  LanternIcon,
  LockKeyIcon,
  PlayStoryIcon,
  PlusFrameIcon,
  PolaroidIcon,
  PortalArchIcon,
  SharedUsersIcon,
  TimeCapsuleIcon,
  VideoReelIcon,
} from "@/components/ui/Icons";
import { Navbar } from "@/components/ui/Navbar";
import { CheckoutPassModal } from "@/components/ui/WorldModals";
import { cozyAudio } from "@/lib/audioEngine";
import { getCapsuleCountdown } from "@/lib/capsule";
import { LIFE_MAP_LIST, MAP_THEMES } from "@/lib/maps";
import { CURATED_WORLDS } from "@/lib/sampleWorlds";
import { useMemoryStore } from "@/store/useMemoryStore";
import { LifeMapId, PassTier, ViewDimensionMode } from "@/types/memory";

export default function LandingPage() {
  const router = useRouter();
  const hydrate = useMemoryStore((s) => s.hydrate);
  const deleteWorld = useMemoryStore((s) => s.deleteWorld);
  const userWorlds = useMemoryStore((s) => s.userWorlds);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  // Interactive Hero state (defaults to Indoor Cozy Bedroom & Study Loft!)
  const [heroMapId, setHeroMapId] = useState<LifeMapId>("campus-loft");
  const [heroViewMode, setHeroViewMode] = useState<ViewDimensionMode>("2.5d");
  const [heroInteractionCard, setHeroInteractionCard] = useState<{
    badge: string;
    title: string;
    body: string;
  }>({
    badge: "Gerakkan Karakter (WASD / Ketuk Lantai)",
    title: "Kamar Rantau & Langkah Pertama",
    body: "Gunakan tombol WASD, panah, atau ketuk lantai ruangan untuk menggerakkan karakter Chibi-mu dalam Mode 2.5D maupun Mode 3D.",
  });
  const [heroSlotIdx, setHeroSlotIdx] = useState<number | null>(null);
  const [heroFocus, setHeroFocus] = useState<CameraFocusTarget>({ kind: "overview" });
  const [heroPlayingCassette, setHeroPlayingCassette] = useState(false);

  // Section 4 Life-Stage Map Switcher state
  const [showcaseMapId, setShowcaseMapId] = useState<LifeMapId>("birthday-bakery");
  const [showcaseViewMode, setShowcaseViewMode] = useState<ViewDimensionMode>("2.5d");
  const [checkoutTier, setCheckoutTier] = useState<PassTier | null>(null);
  // Deterministic initial timestamp avoids SSR -> Client hydration mismatch on live countdown
  const [nowMs, setNowMs] = useState<number | null>(null);

  useEffect(() => {
    hydrate();
    setNowMs(Date.now());
    const id = setInterval(() => setNowMs(Date.now()), 1000);
    return () => {
      clearInterval(id);
      cozyAudio.stopVoiceNote();
    };
  }, [hydrate]);

  const heroWorld = useMemo(
    () => CURATED_WORLDS.find((w) => w.mapId === heroMapId) ?? CURATED_WORLDS[3],
    [heroMapId]
  );
  const showcaseWorld = useMemo(
    () => CURATED_WORLDS.find((w) => w.mapId === showcaseMapId) ?? CURATED_WORLDS[1],
    [showcaseMapId]
  );

  const demoCountdown = getCapsuleCountdown(
    heroWorld.timeCapsule,
    nowMs ?? Date.parse("2026-11-26T12:00:00.000Z")
  );

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />

      <main className="flex-1">
        {/* SECTION 2: HERO — Tactile Storybook Desk + Live 3D Toybox */}
        <section className="mx-auto max-w-6xl px-4 sm:px-6 pt-8 pb-14 lg:py-16">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
            {/* Left Copy Column */}
            <div className="lg:col-span-6 space-y-6 order-2 lg:order-1">
              <div className="inline-flex items-center gap-2 rounded-full bg-[#EEF4EC] border border-[#C6DFCF] px-3.5 py-1.5 text-xs font-semibold text-[#2E664B]">
                <IslandLogoIcon size={16} />
                <span>Album kenangan tiga dimensi langsung di browser</span>
              </div>

              <h1 className="font-display text-3xl sm:text-5xl font-bold text-[#2A2730] leading-[1.13]">
                Rumah kecil tiga dimensi untuk setiap kenangan yang tak ingin kamu lupakan.
              </h1>

              <p className="text-base sm:text-lg text-[#554E5E] leading-relaxed max-w-[58ch]">
                Bangun ruangan hangat maupun halaman taman sesuai babak hidupmu, gerakkan karakter dalam mode 2.5D atau 3D, lalu tempelkan foto, suara, dan kapsul waktu untuk dibagikan lewat satu tautan.
              </p>

              <div className="flex flex-wrap items-center gap-3.5 pt-1">
                <Link href="/create" className="mv-btn-primary px-6 py-3.5 text-sm sm:text-base">
                  <PlusFrameIcon size={19} />
                  <span>Bangun Duniamu Gratis</span>
                </Link>
                <Link
                  href={`/world?id=${heroWorld.id}`}
                  className="mv-btn-secondary px-5 py-3.5 text-sm sm:text-base"
                >
                  <PlayStoryIcon size={16} className="text-[#D85A7F]" />
                  <span>Jelajahi Layar Penuh</span>
                </Link>
              </div>

              <div className="pt-2 flex flex-wrap items-center gap-x-6 gap-y-2 text-xs text-[#686272]">
                <span className="flex items-center gap-1.5">
                  <CheckBadgeIcon size={15} className="text-[#4E9A76]" />
                  <span>Tanpa keahlian desain 3D</span>
                </span>
                <span className="flex items-center gap-1.5">
                  <CheckBadgeIcon size={15} className="text-[#4E9A76]" />
                  <span>Ringan di ponsel standar</span>
                </span>
                <span className="flex items-center gap-1.5">
                  <CheckBadgeIcon size={15} className="text-[#4E9A76]" />
                  <span>Starter Island gratis selamanya</span>
                </span>
              </div>
            </div>

            {/* Right Interactive 3D Hero Stage */}
            <div className="lg:col-span-6 order-1 lg:order-2 space-y-3">
              <div className="mv-paper-sheet p-2.5 sm:p-3">
                {/* Quick scene & 2.5D/3D bar above Hero Diorama */}
                <div className="flex flex-wrap items-center justify-between gap-2 mb-2 px-1">
                  <div className="flex flex-wrap items-center gap-1">
                    {[
                      { id: "campus-loft" as LifeMapId, label: "Kamar Studio" },
                      { id: "birthday-bakery" as LifeMapId, label: "Kafe Pesta" },
                      { id: "classroom-breeze" as LifeMapId, label: "Ruang Kelas" },
                      { id: "sweetheart-garden" as LifeMapId, label: "Taman Pondok" },
                    ].map((item) => (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => {
                          cozyAudio.playFoley("click");
                          setHeroMapId(item.id);
                          setHeroSlotIdx(null);
                          setHeroFocus({ kind: "overview" });
                        }}
                        className={`px-2.5 py-1 rounded-full text-[11px] font-semibold border cursor-pointer ${
                          heroMapId === item.id
                            ? "bg-[#FBEEF1] text-[#D85A7F] border-[#D85A7F]"
                            : "bg-[#FBF9F3] text-[#554E5E] border-[#E5DDD0] hover:bg-[#F4EFE4]"
                        }`}
                      >
                        {item.label}
                      </button>
                    ))}
                  </div>

                  <div className="inline-flex rounded-full bg-[#FBF9F3] border border-[#D5CBBD] p-0.5 text-[11px] font-semibold">
                    <button
                      type="button"
                      onClick={() => {
                        setHeroFocus({ kind: "overview" });
                        setHeroViewMode("2.5d");
                      }}
                      className={`px-2.5 py-0.5 rounded-full cursor-pointer ${
                        heroViewMode === "2.5d" ? "bg-[#2A2730] text-white" : "text-[#554E5E]"
                      }`}
                    >
                      2.5D
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setHeroFocus({ kind: "overview" });
                        setHeroViewMode("3d");
                      }}
                      className={`px-2.5 py-0.5 rounded-full cursor-pointer ${
                        heroViewMode === "3d" ? "bg-[#2A2730] text-white" : "text-[#554E5E]"
                      }`}
                    >
                      3D
                    </button>
                  </div>
                </div>

                <div className="h-[370px] sm:h-[435px] w-full rounded-2xl overflow-hidden relative border border-[#E5DDD0]">
                  <DioramaCanvas
                    world={heroWorld}
                    selectedSlotIndex={heroSlotIdx}
                    focusTarget={heroFocus}
                    viewMode={heroViewMode}
                    enableCharacterControl
                    compactPins
                    isPlayingCassette={heroPlayingCassette}
                    onSelectSlot={(idx) => {
                      cozyAudio.playFoley("paper");
                      setHeroSlotIdx(idx);
                      setHeroFocus({ kind: "slot", slotIndex: idx });
                      const chosen = heroWorld.memories[idx];
                      if (chosen) {
                        setHeroInteractionCard({
                          badge: `Bingkai #${idx + 1} — ${chosen.dateLabel}`,
                          title: chosen.title,
                          body: chosen.story,
                        });
                      }
                    }}
                    onSelectCapsule={() => {
                      cozyAudio.playFoley("click");
                      setHeroSlotIdx(null);
                      setHeroFocus({ kind: "capsule" });
                      setHeroInteractionCard({
                        badge: "Time Capsule Terkunci",
                        title: `Untuk ${heroWorld.timeCapsule.recipientName}`,
                        body: `${heroWorld.timeCapsule.sealedHint} (Terbuka otomatis dalam ${demoCountdown.days} hari lagi).`,
                      });
                    }}
                    onTraversePortal={() => {
                      cozyAudio.playFoley("portal");
                      router.push(`/world?id=${heroWorld.portal.targetWorldId}`);
                    }}
                    onToggleCassette={() => {
                      if (heroPlayingCassette) {
                        cozyAudio.stopVoiceNote();
                        setHeroPlayingCassette(false);
                        return;
                      }
                      setHeroPlayingCassette(true);
                      setHeroInteractionCard({
                        badge: "Kaset Suara Kenangan",
                        title: "Memutar nada kotak musik & pesan suara...",
                        body: "Setiap kaset atau bingkai dapat ditempeli rekaman suara asli dari mikrofon ponselmu.",
                      });
                      cozyAudio.playVoiceNote(undefined, () => setHeroPlayingCassette(false));
                    }}
                    onClearFocus={() => {
                      setHeroSlotIdx(null);
                      setHeroFocus({ kind: "overview" });
                    }}
                  />

                  {heroFocus.kind !== "overview" && (
                    <button
                      type="button"
                      onClick={() => {
                        setHeroSlotIdx(null);
                        setHeroFocus({ kind: "overview" });
                      }}
                      className="absolute top-2.5 right-2.5 z-20 bg-[#FFFDF9]/92 border border-[#D8CEBE] rounded-full px-2.5 py-1 text-[11px] font-semibold text-[#4A4453] cursor-pointer hover:bg-white"
                    >
                      Kembali ke Karakter
                    </button>
                  )}
                </div>

                {/* Live Reactive Note Sheet beneath Hero Diorama */}
                <div className="mt-2.5 rounded-xl bg-[#FBF9F3] border border-[#ECE5D8] p-3.5 flex items-start justify-between gap-3">
                  <div className="space-y-0.5">
                    <span className="text-[11px] font-semibold text-[#D85A7F]">
                      {heroInteractionCard.badge}
                    </span>
                    <h2 className="font-display text-sm sm:text-base font-semibold text-[#2A2730]">
                      {heroInteractionCard.title}
                    </h2>
                    <p className="text-xs text-[#554E5E] leading-relaxed line-clamp-2">
                      {heroInteractionCard.body}
                    </p>
                  </div>
                  <Link
                    href={`/world?id=${heroWorld.id}`}
                    className="mv-btn-secondary px-3 py-1.5 text-xs shrink-0 self-center"
                  >
                    Layar Penuh
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* USER'S SAVED WORLDS (Appears dynamically once user creates a world) */}
        {userWorlds.length > 0 && (
          <section className="mx-auto max-w-6xl px-4 sm:px-6 pb-12">
            <div className="mv-paper-sheet p-5 sm:p-6 bg-[#FFFDF9]">
              <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
                <div>
                  <h2 className="font-display text-xl font-semibold text-[#2A2730]">
                    Dunia Kenangan yang Kamu Bangun
                  </h2>
                  <p className="text-xs text-[#686272]">
                    Tersimpan di server & perangkat ini—siap kamu buka, edit ulang, atau bagikan kapan saja.
                  </p>
                </div>
                <Link href="/create" className="mv-btn-secondary px-3.5 py-1.5 text-xs">
                  <PlusFrameIcon size={14} />
                  <span>Tambah Dunia Baru</span>
                </Link>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
                {userWorlds.map((w) => (
                  <div
                    key={w.id}
                    className="p-4 rounded-2xl border border-[#E5DDD0] bg-[#FBF9F3] hover:border-[#D85A7F] transition-colors flex flex-col justify-between gap-3"
                  >
                    <div>
                      <span className="text-[11px] font-semibold text-[#4E9A76]">
                        {MAP_THEMES[w.mapId]?.name}
                      </span>
                      <h3 className="font-display text-base font-semibold text-[#2A2730] mt-0.5">
                        {w.title}
                      </h3>
                      <p className="text-xs text-[#655E6E] line-clamp-2 mt-1">{w.subtitle}</p>
                    </div>
                    <div className="flex items-center justify-between gap-2 pt-2 border-t border-[#ECE5D8]">
                      <Link
                        href={`/world?id=${encodeURIComponent(w.id)}`}
                        className="text-xs font-semibold text-[#D85A7F] hover:underline tabular-nums"
                      >
                        Masuk ({w.memories.length} foto)
                      </Link>
                      <div className="flex items-center gap-1.5">
                        <Link
                          href={`/create?edit=${encodeURIComponent(w.id)}`}
                          className="px-2.5 py-1 rounded-full border border-[#D8CEBE] bg-white text-[11px] font-semibold text-[#4A4453] hover:bg-[#F4EFE4]"
                        >
                          Edit
                        </Link>
                        {confirmDeleteId === w.id ? (
                          <button
                            type="button"
                            onClick={() => {
                              deleteWorld(w.id);
                              setConfirmDeleteId(null);
                            }}
                            className="px-2.5 py-1 rounded-full bg-[#B83B5E] text-white text-[11px] font-semibold cursor-pointer"
                          >
                            Yakin Hapus?
                          </button>
                        ) : (
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteId(w.id)}
                            className="px-2.5 py-1 rounded-full border border-[#E5DDD0] text-[11px] font-medium text-[#7A7384] hover:text-[#B83B5E] cursor-pointer"
                          >
                            Hapus
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </section>
        )}

        {/* SECTION 3: POSTCARD STORIES (Authentic Editorial Pull-Quotes) */}
        <section className="mx-auto max-w-6xl px-4 sm:px-6 py-10">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {[
              {
                quote:
                  "Waktu kukirim link kotak kado ulang tahun ini ke pacarku yang lagi kerja di luar pulau, dia langsung telepon sambil terharu pas dengar rekaman suaraku di kaset meja.",
                sender: "Nadia, 24 — Jakarta",
                occasion: "Kado Ulang Tahun LDR",
              },
              {
                quote:
                  "Ibu saya yang biasanya bingung pakai aplikasi baru langsung lancar cuma pencet tombol Selanjutnya buat baca satu-satu foto masa kecil kami sekeluarga.",
                sender: "Rizky, 29 — Bandung",
                occasion: "Album Hari Ibu",
              },
              {
                quote:
                  "Satu kelas patungan bikin pulau perpisahan SMA lengkap sama kapsul waktu yang baru terbuka pas reuni tahun 2029 nanti. Jauh lebih berkesan dari grup chat biasa.",
                sender: "Fajar, 18 — Yogyakarta",
                occasion: "Buku Tahunan Kelas XII",
              },
            ].map((item) => (
              <article key={item.sender} className="mv-stamp-card p-5 flex flex-col justify-between gap-4">
                <p className="text-sm text-[#3D3846] leading-relaxed">“{item.quote}”</p>
                <div className="flex items-center justify-between text-xs border-t border-[#ECE5D8] pt-3">
                  <strong className="text-[#2A2730]">{item.sender}</strong>
                  <span className="text-[#4E9A76] font-semibold">{item.occasion}</span>
                </div>
              </article>
            ))}
          </div>
        </section>

        {/* SECTION 4: INTERACTIVE LIFE-STAGE SWITCHER (Scrapbook Index Tabs) */}
        <section id="jelajahi-pulau" className="scroll-mt-20 mx-auto max-w-6xl px-4 sm:px-6 py-14">
          <div className="max-w-2xl mb-7">
            <h2 className="font-display text-2xl sm:text-4xl font-bold text-[#2A2730]">
              Satu kehidupan, banyak pulau cerita yang saling terhubung
            </h2>
            <p className="text-sm sm:text-base text-[#554E5E] mt-2 leading-relaxed">
              Pilih babak kehidupan di bawah untuk mencoba suasana diorama setiap momen—mulai dari bangku sekolah, masa merantau kuliah, ulang tahun, hingga pernikahan.
            </p>
          </div>

          {/* Scrapbook Index Tabs */}
          <div className="flex flex-wrap gap-2 mb-5">
            {LIFE_MAP_LIST.map((theme) => {
              const active = showcaseMapId === theme.id;
              return (
                <button
                  key={theme.id}
                  type="button"
                  onClick={() => {
                    cozyAudio.playFoley("click");
                    setShowcaseMapId(theme.id);
                  }}
                  className={`px-4 py-2 rounded-full text-xs sm:text-sm font-semibold border transition-colors cursor-pointer ${
                    active
                      ? "bg-[#2A2730] text-[#FAF6F0] border-[#2A2730] shadow-[0_3px_0_0_#554E5E]"
                      : "bg-white text-[#554E5E] border-[#DFD6C7] hover:bg-[#F4EFE4]"
                  }`}
                >
                  {theme.periodLabel}
                </button>
              );
            })}
          </div>

          <div className="mv-paper-sheet p-4 sm:p-6 grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
            <div className="lg:col-span-7 h-[350px] sm:h-[410px] rounded-2xl overflow-hidden border border-[#E5DDD0] relative">
              <div className="absolute top-2.5 right-2.5 z-20 inline-flex rounded-full bg-[#FFFDF9]/95 border border-[#D5CBBD] p-0.5 text-[11px] font-semibold">
                <button
                  type="button"
                  onClick={() => setShowcaseViewMode("2.5d")}
                  className={`px-2.5 py-0.5 rounded-full cursor-pointer ${
                    showcaseViewMode === "2.5d" ? "bg-[#2A2730] text-white" : "text-[#554E5E]"
                  }`}
                >
                  2.5D
                </button>
                <button
                  type="button"
                  onClick={() => setShowcaseViewMode("3d")}
                  className={`px-2.5 py-0.5 rounded-full cursor-pointer ${
                    showcaseViewMode === "3d" ? "bg-[#2A2730] text-white" : "text-[#554E5E]"
                  }`}
                >
                  3D
                </button>
              </div>
              <DioramaCanvas
                world={showcaseWorld}
                selectedSlotIndex={null}
                focusTarget={{ kind: "overview" }}
                viewMode={showcaseViewMode}
                compactPins
                onSelectSlot={() => {
                  router.push(`/world?id=${showcaseWorld.id}`);
                }}
                onSelectCapsule={() => {
                  router.push(`/world?id=${showcaseWorld.id}`);
                }}
                onTraversePortal={() => {
                  router.push(`/world?id=${showcaseWorld.portal.targetWorldId}`);
                }}
                onToggleCassette={() => {
                  cozyAudio.playVoiceNote();
                }}
              />
            </div>

            <div className="lg:col-span-5 space-y-4">
              <span className="inline-block text-xs font-semibold text-[#4E9A76] bg-[#EEF4EC] px-3 py-1 rounded-full">
                {MAP_THEMES[showcaseMapId].name}
              </span>
              <h3 className="font-display text-2xl font-semibold text-[#2A2730]">
                {showcaseWorld.title}
              </h3>
              <p className="text-sm text-[#554E5E] leading-relaxed">
                {MAP_THEMES[showcaseMapId].tagline}
              </p>

              <div className="rounded-xl bg-[#FBF9F3] border border-[#ECE5D8] p-3.5 space-y-2 text-xs text-[#4A4453]">
                <div className="flex items-center gap-2">
                  <PolaroidIcon size={15} className="text-[#D85A7F]" />
                  <span>4 sudut bingkai cerita dengan sorotan kamera sinematik otomatis</span>
                </div>
                <div className="flex items-center gap-2">
                  <PortalArchIcon size={15} className="text-[#4E9A76]" />
                  <span>
                    Terhubung ke Memory Portal: <strong>{showcaseWorld.portal.portalLabel}</strong>
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <TimeCapsuleIcon size={15} className="text-[#B88428]" />
                  <span>Peti Time Capsule rahasia dengan segel tanggal pembukaan</span>
                </div>
              </div>

              <div className="flex flex-wrap gap-3 pt-2">
                <Link
                  href={`/world?id=${showcaseWorld.id}`}
                  className="mv-btn-secondary px-4 py-2.5 text-xs sm:text-sm"
                >
                  <PlayStoryIcon size={15} />
                  <span>Masuk ke Contoh Pulau Ini</span>
                </Link>
                <Link
                  href={`/create?template=${showcaseMapId}`}
                  className="mv-btn-primary px-4 py-2.5 text-xs sm:text-sm"
                >
                  <span>Pakai Tema Ini</span>
                  <ChevronRightIcon size={15} />
                </Link>
              </div>
            </div>
          </div>
        </section>

        {/* SECTION 5: SEMUDAH 1-2-3 (Zero-Confusion Reassurance) */}
        <section id="cara-pakai" className="scroll-mt-20 bg-[#F4EFE4]/75 border-y border-[#E5DDD0] py-16">
          <div className="mx-auto max-w-6xl px-4 sm:px-6">
            <div className="max-w-xl mb-10">
              <h2 className="font-display text-2xl sm:text-4xl font-bold text-[#2A2730]">
                Semudah menempel foto di buku album, ramah untuk semua usia
              </h2>
              <p className="text-sm sm:text-base text-[#554E5E] mt-2">
                Tidak ada sumbu koordinat rumit untuk pembuat, dan tidak ada kontrol game membingungkan untuk orang tua atau penerima kado.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {[
                {
                  stepNum: "Langkah 1",
                  title: "Pilih pulau babak hidupmu",
                  desc: "Seluruh pencahayaan hangat, pohon, meja kue, hingga ruang kelas sudah tertata proporsional sejak awal.",
                },
                {
                  stepNum: "Langkah 2",
                  title: "Tempel foto & rekaman suara",
                  desc: "Ketuk nomor bingkai dari galeri ponsel atau gunakan Penata Otomatis yang langsung menyusun semua fotomu dalam sekejap.",
                },
                {
                  stepNum: "Langkah 3",
                  title: "Segel jadi kado & kirim tautan",
                  desc: "Penerima cukup menekan tombol Putar Cerita Otomatis di WhatsApp tanpa daftar akun dan tanpa unduh aplikasi.",
                },
              ].map((s) => (
                <div key={s.stepNum} className="mv-paper-sheet p-6 space-y-2.5">
                  <span className="inline-block font-display text-xs font-semibold text-[#D85A7F] bg-[#FBEEF1] border border-[#F0C4D1] px-3 py-1 rounded-full">
                    {s.stepNum}
                  </span>
                  <h3 className="font-display text-xl font-semibold text-[#2A2730]">{s.title}</h3>
                  <p className="text-sm text-[#554E5E] leading-relaxed">{s.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* SECTION 6: STORYBOOK FEATURE SHOWCASE (Alternating Vignettes) */}
        <section id="fitur-utama" className="scroll-mt-20 mx-auto max-w-6xl px-4 sm:px-6 py-16 space-y-12">
          <div className="max-w-2xl">
            <h2 className="font-display text-2xl sm:text-4xl font-bold text-[#2A2730]">
              Tiga fitur inti yang membuat kenangan terasa hidup kembali
            </h2>
          </div>

          {/* Vignette 1: Memory Portal */}
          <div className="mv-paper-sheet p-6 sm:p-8 grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
            <div className="md:col-span-7 space-y-3">
              <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#4E9A76]">
                <PortalArchIcon size={16} />
                <span>Memory Portal Antar-Periode</span>
              </span>
              <h3 className="font-display text-2xl font-semibold text-[#2A2730]">
                Melangkah dari bangku sekolah langsung menuju pelaminan
              </h3>
              <p className="text-sm text-[#554E5E] leading-relaxed">
                Setiap pulau memiliki gerbang lengkung yang dapat kamu sambungkan ke pulau masa berikutnya. Pengunjung tidak sekadar melihat kumpulan foto acak, melainkan menyusuri perjalanan hidupmu secara utuh dari satu fase ke fase lainnya.
              </p>
            </div>
            <div className="md:col-span-5 mv-stamp-card p-5 bg-[#FBF9F3] space-y-3">
              <div className="flex items-center justify-between text-xs font-semibold text-[#2A2730]">
                <span>Classroom Breeze (2020)</span>
                <PortalArchIcon size={18} className="text-[#D85A7F]" />
                <span>Campus Loft (2024)</span>
              </div>
              <div className="h-2 rounded-full bg-[#E5DDD0] overflow-hidden">
                <div className="h-full w-2/3 bg-[#4E9A76] rounded-full" />
              </div>
              <p className="text-xs text-[#686272]">
                Coba ketuk gerbang portal putih di tepi pulau mana pun untuk merasakan perpindahan antar-dunia.
              </p>
            </div>
          </div>

          {/* Vignette 2: Time Capsule */}
          <div className="mv-paper-sheet p-6 sm:p-8 grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
            <div className="md:col-span-5 order-2 md:order-1 mv-stamp-card p-5 bg-[#FFFDF8] text-center space-y-2.5">
              <p className="text-xs font-semibold text-[#8C6518]">
                Contoh Hitung Mundur Kapsul Pernikahan Raka & Nisa
              </p>
              <div className="grid grid-cols-4 gap-2 tabular-nums">
                {[
                  { v: demoCountdown.days, l: "Hari" },
                  { v: demoCountdown.hours, l: "Jam" },
                  { v: demoCountdown.minutes, l: "Menit" },
                  { v: demoCountdown.seconds, l: "Detik" },
                ].map((box) => (
                  <div key={box.l} className="bg-white border border-[#E5DDD0] rounded-xl py-2">
                    <div className="font-display text-lg font-bold text-[#2A2730]">
                      {String(box.v).padStart(2, "0")}
                    </div>
                    <div className="text-[10px] text-[#686272]">{box.l}</div>
                  </div>
                ))}
              </div>
              <p className="text-[11px] text-[#686272]">
                Ingin melihat kapsul yang sudah terbuka? Kunjungi pulau{" "}
                <Link href="/world?id=birthday-bakery" className="text-[#D85A7F] font-semibold underline">
                  Ulang Tahun Alya
                </Link>
                .
              </p>
            </div>
            <div className="md:col-span-7 order-1 md:order-2 space-y-3">
              <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#B88428]">
                <TimeCapsuleIcon size={16} />
                <span>Time Capsule Terkunci Tanggal</span>
              </span>
              <h3 className="font-display text-2xl font-semibold text-[#2A2730]">
                Titipkan surat rahasia yang baru terbuka di masa depan
              </h3>
              <p className="text-sm text-[#554E5E] leading-relaxed">
                Simpan pesan untuk ulang tahun anak saat ia berusia tujuh belas tahun, janji ulang tahun pernikahan kelima, atau kapsul reuni angkatan sekolah. Sebelum waktunya tiba, isi surat tetap tersegel rapat di balik peti kayu bergembok emas.
              </p>
            </div>
          </div>

          {/* Vignette 3: Shared World, Lanterns & Video Exporter */}
          <div className="mv-paper-sheet p-6 sm:p-8 grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
            <div className="md:col-span-7 space-y-3">
              <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#D85A7F]">
                <SharedUsersIcon size={16} />
                <span>Shared World, Lentera Tamu & Video Story</span>
              </span>
              <h3 className="font-display text-2xl font-semibold text-[#2A2730]">
                Bangun pulau berdua dan biarkan sahabat menerbangkan lentera doa
              </h3>
              <p className="text-sm text-[#554E5E] leading-relaxed">
                Pasangan maupun sahabat satu geng dapat ikut menempelkan polaroid ke pulau yang sama. Tamu undangan juga bisa menerbangkan Lentera Harapan ke langit pulaumu, lalu kamu dapat merekam tur sinematik pulau menjadi video pendek siap unggah ke Story.
              </p>
            </div>
            <div className="md:col-span-5 grid grid-cols-2 gap-3 text-xs">
              <div className="rounded-2xl border border-[#E5DDD0] bg-[#FBF9F3] p-4 space-y-1.5">
                <LanternIcon size={20} className="text-[#D85A7F]" />
                <strong className="block text-[#2A2730]">Buku Tamu Lentera</strong>
                <p className="text-[#686272]">Pesan tamu berubah jadi lentera bercahaya di atas pulau.</p>
              </div>
              <div className="rounded-2xl border border-[#E5DDD0] bg-[#FBF9F3] p-4 space-y-1.5">
                <GiftBoxIcon size={20} className="text-[#4E9A76]" />
                <strong className="block text-[#2A2730]">Kotak Kado & Lilin</strong>
                <p className="text-[#686272]">Buka pita kejutan & tiup api lilin kue ulang tahun.</p>
              </div>
              <div className="rounded-2xl border border-[#E5DDD0] bg-[#FBF9F3] p-4 space-y-1.5">
                <CassetteIcon size={20} className="text-[#B88428]" />
                <strong className="block text-[#2A2730]">Suara di Balik Benda</strong>
                <p className="text-[#686272]">Rekam tawa dan pesan tulus langsung dari mikrofon.</p>
              </div>
              <div className="rounded-2xl border border-[#E5DDD0] bg-[#FBF9F3] p-4 space-y-1.5">
                <VideoReelIcon size={20} className="text-[#6C72B8]" />
                <strong className="block text-[#2A2730]">Simpan Video Tur</strong>
                <p className="text-[#686272]">Satu klik rekam pergerakan kamera untuk Reels/TikTok.</p>
              </div>
            </div>
          </div>
        </section>

        {/* SECTION 7: GIFTING & USE-CASE CATALOG */}
        <section id="katalog-kado" className="scroll-mt-20 mx-auto max-w-6xl px-4 sm:px-6 pb-16">
          <div className="max-w-2xl mb-8">
            <h2 className="font-display text-2xl sm:text-4xl font-bold text-[#2A2730]">
              Hadiah hangat yang tidak akan pernah layu
            </h2>
            <p className="text-sm sm:text-base text-[#554E5E] mt-2">
              Pilih skenario acara di bawah untuk langsung membuka meja rakit dengan tema pulau yang paling pas.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {[
              {
                title: "Kado Ulang Tahun & Sahabat",
                desc: "Lengkap dengan bungkus kado berpita, kue bertingkat dengan lilin tiup, dan ucapan suara geng.",
                template: "birthday-bakery" as LifeMapId,
                demoSlug: "birthday-bakery",
              },
              {
                title: "Kejutan Anniversary & LDR",
                desc: "Taman jembatan sakura hangat untuk merangkum foto kencan pertama hingga rencana masa depan.",
                template: "sweetheart-garden" as LifeMapId,
                demoSlug: "sweetheart-garden",
              },
              {
                title: "Undangan & Museum Pernikahan",
                desc: "Altar taman elegan dengan Memory Portal perjalanan cinta mempelai serta buku tamu lentera doa.",
                template: "eternal-chapel" as LifeMapId,
                demoSlug: "eternal-chapel",
              },
              {
                title: "Buku Tahunan Sekolah & Wisuda",
                desc: "Abadikan ruang kelas angkatan beserta kapsul waktu reuni lima tahun mendatang.",
                template: "classroom-breeze" as LifeMapId,
                demoSlug: "classroom-breeze",
              },
            ].map((card) => (
              <div
                key={card.title}
                className="mv-paper-sheet p-5 flex flex-col justify-between gap-4"
              >
                <div className="space-y-2">
                  <h3 className="font-display text-lg font-semibold text-[#2A2730]">
                    {card.title}
                  </h3>
                  <p className="text-xs text-[#655E6E] leading-relaxed">{card.desc}</p>
                </div>
                <div className="flex items-center gap-2 pt-2 border-t border-[#ECE5D8]">
                  <Link
                    href={`/world?id=${card.demoSlug}`}
                    className="mv-btn-secondary px-3 py-1.5 text-xs flex-1"
                  >
                    Contoh
                  </Link>
                  <Link
                    href={`/create?template=${card.template}`}
                    className="mv-btn-primary px-3 py-1.5 text-xs flex-1"
                  >
                    Gunakan
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* SECTION 8: HONEST KEEPSAKE PRICING */}
        <section id="paket-harga" className="scroll-mt-20 bg-[#F4EFE4]/80 border-y border-[#E5DDD0] py-16">
          <div className="mx-auto max-w-6xl px-4 sm:px-6">
            <div className="max-w-2xl mb-10">
              <h2 className="font-display text-2xl sm:text-4xl font-bold text-[#2A2730]">
                Pilihan paket yang jernih—mulai gratis atau sekali bayar untuk momen spesial
              </h2>
              <p className="text-sm sm:text-base text-[#554E6E] mt-2">
                Kenangan di pulau gratis tidak pernah dihapus. Untuk hadiah ulang tahun dan pernikahan, cukup bayar sekali per acara tanpa tagihan bulanan.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-stretch">
              {/* Tier 1: Starter */}
              <div className="mv-paper-sheet p-6 flex flex-col justify-between gap-6">
                <div className="space-y-3">
                  <span className="text-xs font-semibold text-[#4E9A76]">Gratis Selamanya</span>
                  <h3 className="font-display text-2xl font-bold text-[#2A2730]">Starter Island</h3>
                  <div className="font-display text-3xl font-bold text-[#2A2730]">Rp 0</div>
                  <p className="text-xs text-[#655E6E]">
                    Cocok untuk mencoba membangun pulau pertamamu dan menyimpan momen harian.
                  </p>
                  <ul className="space-y-2 text-xs text-[#3D3846] pt-2">
                    <li className="flex gap-2">
                      <CheckBadgeIcon size={15} className="text-[#4E9A76] shrink-0" />
                      <span>1 pulau kenangan aktif selamanya</span>
                    </li>
                    <li className="flex gap-2">
                      <CheckBadgeIcon size={15} className="text-[#4E9A76] shrink-0" />
                      <span>Hingga 15 foto polaroid & 1 Time Capsule</span>
                    </li>
                    <li className="flex gap-2">
                      <CheckBadgeIcon size={15} className="text-[#4E9A76] shrink-0" />
                      <span>Mode Putar Cerita Otomatis ramah awam</span>
                    </li>
                  </ul>
                </div>
                <Link href="/create" className="mv-btn-secondary w-full py-2.5 text-sm">
                  Mulai Gratis Sekarang
                </Link>
              </div>

              {/* Tier 2: Celebration & Wedding Pass (Primary Revenue Engine) */}
              <div className="mv-paper-sheet p-6 border-2 border-[#D85A7F] flex flex-col justify-between gap-6 relative bg-[#FFFDF9]">
                <div className="space-y-3">
                  <span className="inline-block text-xs font-semibold bg-[#FBEEF1] text-[#D85A7F] border border-[#F0C4D1] px-3 py-0.5 rounded-full">
                    Pilihan Favorit Kado & Acara
                  </span>
                  <h3 className="font-display text-2xl font-bold text-[#2A2730]">
                    Celebration & Wedding Pass
                  </h3>
                  <div>
                    <span className="font-display text-3xl font-bold text-[#2A2730]">
                      Rp 69.000
                    </span>
                    <span className="text-xs text-[#686272]"> / pulau (sekali bayar)</span>
                  </div>
                  <p className="text-xs text-[#655E6E]">
                    Untuk kado ulang tahun, wisuda, anniversary, atau paket Wedding World (Rp 299.000).
                  </p>
                  <ul className="space-y-2 text-xs text-[#3D3846] pt-2">
                    <li className="flex gap-2">
                      <CheckBadgeIcon size={15} className="text-[#D85A7F] shrink-0" />
                      <span>Buka semua tema pulau spesial & Kotak Kado 3D</span>
                    </li>
                    <li className="flex gap-2">
                      <CheckBadgeIcon size={15} className="text-[#D85A7F] shrink-0" />
                      <span>Hingga 50 foto, rekaman suara, & kunci PIN pribadi</span>
                    </li>
                    <li className="flex gap-2">
                      <CheckBadgeIcon size={15} className="text-[#D85A7F] shrink-0" />
                      <span>Buku tamu Lentera 3D & opsi cetak Gantungan NFC</span>
                    </li>
                  </ul>
                </div>
                <div className="space-y-2">
                  <button
                    type="button"
                    onClick={() => setCheckoutTier("celebration")}
                    className="mv-btn-primary w-full py-2.5 text-sm"
                  >
                    Pilih Celebration Pass
                  </button>
                  <button
                    type="button"
                    onClick={() => setCheckoutTier("wedding")}
                    className="w-full text-center text-xs font-semibold text-[#686272] hover:text-[#2A2730] py-1 cursor-pointer"
                  >
                    Lihat Paket Wedding World (Rp 299.000)
                  </button>
                </div>
              </div>

              {/* Tier 3: Plus Family Vault */}
              <div className="mv-paper-sheet p-6 flex flex-col justify-between gap-6">
                <div className="space-y-3">
                  <span className="text-xs font-semibold text-[#6C72B8]">Keluarga & Kolektor Cerita</span>
                  <h3 className="font-display text-2xl font-bold text-[#2A2730]">
                    MemoryVerse Plus
                  </h3>
                  <div>
                    <span className="font-display text-3xl font-bold text-[#2A2730]">
                      Rp 29.000
                    </span>
                    <span className="text-xs text-[#686272]"> / bulan</span>
                  </div>
                  <p className="text-xs text-[#655E6E]">
                    Cocok untuk jurnal tumbuh kembang anak dan pasangan yang merangkai banyak pulau sepanjang tahun.
                  </p>
                  <ul className="space-y-2 text-xs text-[#3D3846] pt-2">
                    <li className="flex gap-2">
                      <CheckBadgeIcon size={15} className="text-[#4E9A76] shrink-0" />
                      <span>Pulau & sambungan Memory Portal tak terbatas</span>
                    </li>
                    <li className="flex gap-2">
                      <CheckBadgeIcon size={15} className="text-[#4E9A76] shrink-0" />
                      <span>Shared World hingga 10 anggota keluarga</span>
                    </li>
                    <li className="flex gap-2">
                      <CheckBadgeIcon size={15} className="text-[#4E9A76] shrink-0" />
                      <span>Unduh arsip cadangan penuh kapan pun diinginkan</span>
                    </li>
                  </ul>
                </div>
                <button
                  type="button"
                  onClick={() => setCheckoutTier("plus")}
                  className="mv-btn-secondary w-full py-2.5 text-sm"
                >
                  Pelajari MemoryVerse Plus
                </button>
              </div>
            </div>
          </div>
        </section>

        {/* SECTION 9: PLAIN-LANGUAGE FAQ */}
        <section className="mx-auto max-w-4xl px-4 sm:px-6 py-16">
          <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#2A2730] mb-7">
            Pertanyaan yang sering ditanyakan
          </h2>
          <div className="space-y-3.5">
            {[
              {
                q: "Apakah saya harus mengerti desain tiga dimensi untuk membuat pulau?",
                a: "Sama sekali tidak. Semua pulau sudah jadi dan tertata rapi. Kamu hanya perlu memilih tema pulau, mengunggah foto dari galeri ponsel ke bingkai yang tersedia, lalu menyalin tautannya.",
              },
              {
                q: "Apakah orang tua atau teman yang menerima tautan harus mengunduh aplikasi?",
                a: "Tidak perlu mengunduh aplikasi maupun mendaftar akun. Saat tautan diklik dari WhatsApp atau Instagram, pulau langsung terbuka di browser ponsel lengkap dengan tombol Putar Cerita Otomatis.",
              },
              {
                q: "Bagaimana keamanan foto pribadi dan surat di dalam Time Capsule?",
                a: "Setiap pulau baru bersifat tidak terindeks mesin pencari (hanya yang memegang tautan yang bisa masuk) dan dapat kamu tambahkan kunci PIN angka. Isi surat Time Capsule juga disegel hingga tanggal buka tercapai.",
              },
              {
                q: "Apakah tampilan tiga dimensinya berat untuk ponsel kelas menengah?",
                a: "Setiap pulau dirancang bergaya miniatur hemat poligon dan setiap foto dikompresi otomatis sebelum disimpan, sehingga tetap mulus digerakkan satu jari dan hemat baterai.",
              },
            ].map((faq) => (
              <details
                key={faq.q}
                className="group mv-paper-sheet px-5 py-4 open:bg-[#FFFDF9]"
              >
                <summary className="font-display text-base font-semibold text-[#2A2730] cursor-pointer list-none flex items-center justify-between gap-4">
                  <span>{faq.q}</span>
                  <LockKeyIcon size={15} className="text-[#847D8F] shrink-0 opacity-60" />
                </summary>
                <p className="text-sm text-[#554E5E] leading-relaxed mt-2.5 pt-2.5 border-t border-[#ECE5D8]">
                  {faq.a}
                </p>
              </details>
            ))}
          </div>
        </section>
      </main>

      {/* SECTION 10: QUIET EVENING FOOTER */}
      <footer className="bg-[#2A2730] text-[#FAF6F0] pt-14 pb-10 border-t border-[#3E3947]">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="rounded-3xl bg-[#35313D] border border-[#494354] p-7 sm:p-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-6 mb-10">
            <div className="space-y-2 max-w-xl">
              <div className="inline-flex items-center gap-2 text-xs font-semibold text-[#F2C96B]">
                <LanternIcon size={16} />
                <span>Simpan cerita hari ini sebelum terlupa</span>
              </div>
              <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#FAF6F0]">
                Pulau pertamamu bisa dimulai malam ini tanpa biaya.
              </h2>
              <p className="text-sm text-[#CFC8D8]">
                Abadikan masa sekolah, kejutan ulang tahun, atau perjalanan bersama orang tersayang dalam tiga menit.
              </p>
            </div>
            <Link href="/create" className="mv-btn-primary px-6 py-3.5 text-sm shrink-0">
              <PlusFrameIcon size={18} />
              <span>Mulai Bangun Duniamu</span>
            </Link>
          </div>

          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-[#ACA4B8]">
            <div className="flex items-center gap-2.5">
              <IslandLogoIcon size={22} />
              <span className="font-display text-base font-semibold text-[#FAF6F0]">
                MemoryVerse
              </span>
              <span>— Platform Dunia Kenangan 3D Interaktif</span>
            </div>
            <div className="flex flex-wrap gap-5">
              <Link href="/world?id=sweetheart-garden" className="hover:text-white">
                Taman Pasangan
              </Link>
              <Link href="/world?id=birthday-bakery" className="hover:text-white">
                Ulang Tahun
              </Link>
              <Link href="/world?id=classroom-breeze" className="hover:text-white">
                Masa Sekolah
              </Link>
              <Link href="/world?id=eternal-chapel" className="hover:text-white">
                Pernikahan
              </Link>
            </div>
          </div>
        </div>
      </footer>

      {checkoutTier && (
        <CheckoutPassModal tier={checkoutTier} onClose={() => setCheckoutTier(null)} />
      )}
    </div>
  );
}
