"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { CameraFocusTarget, DioramaCanvas } from "@/components/canvas/DioramaCanvas";
import {
  CandleIcon,
  CheckBadgeIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
  CompassResetIcon,
  GiftBoxIcon,
  IslandLogoIcon,
  LanternIcon,
  LockKeyIcon,
  PauseStoryIcon,
  PlayStoryIcon,
  PortalArchIcon,
  ShareLinkIcon,
  SharedUsersIcon,
  TimeCapsuleIcon,
  VideoReelIcon,
  VolumeOffIcon,
  VolumeOnIcon,
} from "@/components/ui/Icons";
import {
  LanternGuestbookModal,
  MemoryCardOverlay,
  SharedWorldContributeModal,
  TimeCapsuleModal,
} from "@/components/ui/WorldModals";
import { cozyAudio } from "@/lib/audioEngine";
import { verifyWorldPin } from "@/lib/capsule";
import { MAP_THEMES } from "@/lib/maps";
import { deserializeWorldFromUrl, serializeWorldForUrl } from "@/lib/share";
import { useMemoryStore } from "@/store/useMemoryStore";
import { MemorySlot, WishingLantern } from "@/types/memory";

export function WorldViewerClient({
  worldId,
  shareToken,
}: {
  worldId?: string;
  shareToken?: string;
}) {
  const router = useRouter();
  const hydrate = useMemoryStore((s) => s.hydrate);
  const hydrated = useMemoryStore((s) => s.hydrated);
  const getWorldById = useMemoryStore((s) => s.getWorldById);
  const saveWorld = useMemoryStore((s) => s.saveWorld);
  const addLantern = useMemoryStore((s) => s.addLantern);
  const addSharedMemory = useMemoryStore((s) => s.addSharedMemory);
  const toggleCandlesStore = useMemoryStore((s) => s.toggleCandles);
  const userWorlds = useMemoryStore((s) => s.userWorlds);

  const [pinInput, setPinInput] = useState("");
  const [pinUnlocked, setPinUnlocked] = useState(false);
  const [pinError, setPinError] = useState("");
  const [giftOpened, setGiftOpened] = useState(false);

  const [selectedSlotIndex, setSelectedSlotIndex] = useState<number | null>(null);
  const [focusTarget, setFocusTarget] = useState<CameraFocusTarget>({ kind: "overview" });
  const [autoTourActive, setAutoTourActive] = useState(false);
  const [muted, setMuted] = useState(false);
  const [isPlayingVoice, setIsPlayingVoice] = useState(false);

  const [capsuleModalOpen, setCapsuleModalOpen] = useState(false);
  const [lanternModalOpen, setLanternModalOpen] = useState(false);
  const [sharedModalOpen, setSharedModalOpen] = useState(false);
  const [portalTransitioning, setPortalTransitioning] = useState<string | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [recordingVideo, setRecordingVideo] = useState(false);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    hydrate();
  }, [hydrate]);

  // Decode portable URL world if provided and persist locally so edits/lanterns work seamlessly
  const decodedFromToken = useMemo(() => {
    if (!shareToken) return null;
    return deserializeWorldFromUrl(shareToken);
  }, [shareToken]);

  useEffect(() => {
    if (hydrated && decodedFromToken && !getWorldById(decodedFromToken.id)) {
      saveWorld(decodedFromToken);
    }
  }, [hydrated, decodedFromToken, getWorldById, saveWorld]);

  const world = useMemo(() => {
    void userWorlds;
    if (worldId) {
      const found = getWorldById(worldId);
      if (found) return found;
    }
    if (decodedFromToken) {
      return getWorldById(decodedFromToken.id) ?? decodedFromToken;
    }
    return getWorldById("sweetheart-garden");
  }, [worldId, decodedFromToken, getWorldById, userWorlds]);

  // Reset per-world ceremony states when switching worlds via Memory Portal
  useEffect(() => {
    if (!world) return;
    setSelectedSlotIndex(null);
    setFocusTarget({ kind: "overview" });
    setAutoTourActive(false);
    setGiftOpened(!world.giftWrapEnabled);
    setPinUnlocked(world.privacyMode !== "pin_locked");
    setPinInput("");
    setPinError("");
  }, [world?.id]);

  // Stop audio cleanly on unmount
  useEffect(() => {
    return () => {
      cozyAudio.stopAmbience();
      cozyAudio.stopVoiceNote();
    };
  }, []);

  const showToast = useCallback((msg: string) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage((curr) => (curr === msg ? null : curr));
    }, 3400);
  }, []);

  // Guided Cinematic Story Auto-Play loop
  useEffect(() => {
    if (!autoTourActive || !world || world.memories.length === 0) return;

    const timer = setInterval(() => {
      setSelectedSlotIndex((prev) => {
        const nextIdx = prev === null ? 0 : (prev + 1) % world.memories.length;
        setFocusTarget({ kind: "slot", slotIndex: nextIdx });
        cozyAudio.playFoley("paper");
        return nextIdx;
      });
    }, 5200);

    return () => clearInterval(timer);
  }, [autoTourActive, world]);

  if (!world) {
    return (
      <main className="min-h-screen flex items-center justify-center p-6 bg-[#FBF9F3]">
        <div className="mv-paper-sheet max-w-md w-full p-7 text-center space-y-4">
          <h1 className="font-display text-2xl font-semibold text-[#2A2730]">
            Pulau Kenangan Tidak Ditemukan
          </h1>
          <p className="text-sm text-[#655E6E]">
            Tautan mungkin terpotong saat disalin. Kamu dapat melihat pulau contoh atau membangun pulau barumu sendiri.
          </p>
          <div className="flex justify-center gap-3 pt-2">
            <Link href="/world?id=sweetheart-garden" className="mv-btn-secondary px-4 py-2 text-sm">
              Buka Pulau Contoh
            </Link>
            <Link href="/create" className="mv-btn-primary px-4 py-2 text-sm">
              Buat Pulau Baru
            </Link>
          </div>
        </div>
      </main>
    );
  }

  const theme = MAP_THEMES[world.mapId];

  const handleSelectSlot = (idx: number) => {
    cozyAudio.playFoley("paper");
    setSelectedSlotIndex(idx);
    setFocusTarget({ kind: "slot", slotIndex: idx });
  };

  const handleStepSlot = (delta: number) => {
    setAutoTourActive(false);
    const total = world.memories.length;
    if (total === 0) return;
    const base = selectedSlotIndex === null ? (delta > 0 ? -1 : 0) : selectedSlotIndex;
    const next = (base + delta + total) % total;
    handleSelectSlot(next);
  };

  const handleToggleAutoTour = () => {
    if (autoTourActive) {
      setAutoTourActive(false);
      return;
    }
    cozyAudio.startAmbience(world.melodyId);
    const startIdx = selectedSlotIndex ?? 0;
    setSelectedSlotIndex(startIdx);
    setFocusTarget({ kind: "slot", slotIndex: startIdx });
    setAutoTourActive(true);
  };

  const handleTraversePortal = () => {
    if (!world.portal.enabled) return;
    cozyAudio.playFoley("portal");
    setAutoTourActive(false);
    setPortalTransitioning(world.portal.portalLabel);
    setTimeout(() => {
      setPortalTransitioning(null);
      router.push(`/world?id=${encodeURIComponent(world.portal.targetWorldId)}`);
    }, 900);
  };

  const handleToggleVoice = () => {
    if (isPlayingVoice) {
      cozyAudio.stopVoiceNote();
      setIsPlayingVoice(false);
      return;
    }
    const activeSlot =
      selectedSlotIndex !== null ? world.memories[selectedSlotIndex] : world.memories[0];
    setIsPlayingVoice(true);
    cozyAudio.playVoiceNote(activeSlot?.voiceNoteUrl, () => {
      setIsPlayingVoice(false);
    });
  };

  const handleShareLink = async () => {
    const { token, strippedBinaryMedia } = serializeWorldForUrl(world);
    const baseUrl = `${window.location.origin}${window.location.pathname}?id=${encodeURIComponent(
      world.id
    )}&s=${token}`;

    try {
      await navigator.clipboard.writeText(baseUrl);
      showToast(
        strippedBinaryMedia
          ? "Tautan disalin! (Foto ukuran besar diringkas otomatis agar muat di pesan chat)"
          : "Tautan dunia kenangan berhasil disalin — siap dikirim ke WhatsApp!"
      );
    } catch {
      window.prompt("Salin tautan dunia kenangan ini:", baseUrl);
    }
  };

  const handleRecordStoryReel = () => {
    const canvas = canvasRef.current;
    if (!canvas || recordingVideo) return;

    const canRecordStream =
      typeof canvas.captureStream === "function" && typeof window.MediaRecorder !== "undefined";

    if (!canRecordStream) {
      // Fallback: download crisp PNG keepsake postcard if MediaRecorder isn't supported
      const pngUrl = canvas.toDataURL("image/png");
      const link = document.createElement("a");
      link.href = pngUrl;
      link.download = `${world.slug || "memoryverse"}-postcard.png`;
      link.click();
      showToast("Kartu pos gambar pulau berhasil disimpan ke perangkatmu!");
      return;
    }

    try {
      setRecordingVideo(true);
      if (!autoTourActive) {
        const startIdx = selectedSlotIndex ?? 0;
        setSelectedSlotIndex(startIdx);
        setFocusTarget({ kind: "slot", slotIndex: startIdx });
        setAutoTourActive(true);
      }

      const stream = canvas.captureStream(30);
      const mimeType = MediaRecorder.isTypeSupported("video/webm;codecs=vp9")
        ? "video/webm;codecs=vp9"
        : "video/webm";
      const recorder = new MediaRecorder(stream, { mimeType });
      const chunks: BlobPart[] = [];

      recorder.ondataavailable = (e) => {
        if (e.data.size > 0) chunks.push(e.data);
      };
      recorder.onstop = () => {
        const blob = new Blob(chunks, { type: "video/webm" });
        const url = URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = `${world.slug || "memoryverse"}-story-tour.webm`;
        a.click();
        setTimeout(() => URL.revokeObjectURL(url), 5000);
        setRecordingVideo(false);
        showToast("Video tur 3D selesai direkam & diunduh — siap dibagikan ke Story/Reels!");
      };

      recorder.start();
      showToast("Merekam tur sinematik pulau selama 6 detik...");
      setTimeout(() => {
        if (recorder.state !== "inactive") recorder.stop();
      }, 6000);
    } catch {
      setRecordingVideo(false);
      showToast("Perekaman video tidak didukung di browser ini.");
    }
  };

  // 1) PIN Gate Ceremony
  if (!pinUnlocked) {
    return (
      <main className="min-h-screen flex items-center justify-center p-4 bg-[#FBF9F3]">
        <div className="mv-paper-sheet max-w-sm w-full p-6 text-center space-y-4">
          <span className="w-12 h-12 mx-auto rounded-2xl bg-[#FBEEF1] border border-[#F0C4D1] text-[#D85A7F] flex items-center justify-center">
            <LockKeyIcon size={24} />
          </span>
          <div>
            <p className="text-xs font-semibold text-[#7A6B5D]">Dunia Pribadi Terkunci PIN</p>
            <h1 className="font-display text-2xl font-semibold text-[#2A2730] mt-1">
              {world.title}
            </h1>
            <p className="text-xs text-[#686272] mt-1">
              Masukkan kode PIN rahasia dari {world.creatorName} untuk membuka pintu pulau ini.
            </p>
          </div>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (verifyWorldPin(world, pinInput)) {
                cozyAudio.playFoley("chime");
                cozyAudio.startAmbience(world.melodyId);
                setPinUnlocked(true);
                setPinError("");
              } else {
                setPinError("Kode PIN belum sesuai. Coba tanyakan petunjuk tanggal spesialnya.");
              }
            }}
            className="space-y-3"
          >
            <input
              type="password"
              inputMode="numeric"
              value={pinInput}
              onChange={(e) => setPinInput(e.target.value)}
              placeholder="Masukkan PIN angka"
              maxLength={6}
              className="w-full text-center tracking-[0.35em] font-display text-xl rounded-xl border border-[#D8CEBE] bg-[#FBF9F3] px-4 py-2.5 focus:outline-none focus:border-[#D85A7F]"
            />
            {pinError && <p className="text-xs text-[#B83B5E] font-medium">{pinError}</p>}
            <button type="submit" className="mv-btn-primary w-full py-2.5 text-sm">
              Buka Pintu Dunia
            </button>
          </form>
          <Link href="/" className="inline-block text-xs text-[#686272] hover:underline">
            Kembali ke beranda MemoryVerse
          </Link>
        </div>
      </main>
    );
  }

  // 2) Gift Wrap Unboxing Ceremony
  if (!giftOpened) {
    return (
      <main
        className="min-h-screen flex items-center justify-center p-4"
        style={{
          background: `linear-gradient(180deg, ${theme.palette.bgTop} 0%, ${theme.palette.bgBottom} 100%)`,
        }}
      >
        <div className="mv-paper-sheet max-w-md w-full p-7 text-center space-y-5">
          <div className="w-20 h-20 mx-auto rounded-3xl bg-[#FBEEF1] border-2 border-[#D85A7F] shadow-[0_5px_0_0_#AB3C5D] flex items-center justify-center text-[#D85A7F]">
            <GiftBoxIcon size={40} />
          </div>
          <div className="space-y-1.5">
            <p className="text-xs font-semibold text-[#7A6B5D]">
              Kiriman Kado Kenangan dari {world.creatorName}
            </p>
            <h1 className="font-display text-2xl sm:text-3xl font-semibold text-[#2A2730]">
              {world.title}
            </h1>
            <p className="text-sm text-[#554E5E] leading-relaxed">{world.subtitle}</p>
          </div>
          <button
            type="button"
            onClick={() => {
              cozyAudio.playFoley("chime");
              cozyAudio.startAmbience(world.melodyId);
              setGiftOpened(true);
            }}
            className="mv-btn-primary w-full py-3 text-sm"
          >
            <GiftBoxIcon size={18} />
            <span>Lepas Pita & Masuk ke Pulau 3D</span>
          </button>
          <p className="text-[11px] text-[#7A7384]">
            Nyalakan volume ponselmu untuk mendengarkan kotak musik & rekaman suara di dalamnya.
          </p>
        </div>
      </main>
    );
  }

  const activeSlot: MemorySlot | null =
    selectedSlotIndex !== null ? world.memories[selectedSlotIndex] ?? null : null;

  return (
    <div className="relative w-screen h-dvh overflow-hidden flex flex-col bg-[#FBF9F3]">
      {/* Top Floating Tactile Bar */}
      <header className="absolute top-3 inset-x-3 sm:inset-x-6 z-20 flex flex-wrap items-center justify-between gap-2 pointer-events-none">
        <div className="pointer-events-auto flex items-center gap-2.5 bg-[#FFFDF9]/95 border border-[#E2D9C8] shadow-sm rounded-2xl px-3.5 py-2 max-w-full">
          <Link
            href="/"
            aria-label="Kembali ke beranda MemoryVerse"
            className="w-8 h-8 rounded-xl bg-[#FBF9F3] border border-[#E5DDD0] flex items-center justify-center shrink-0 hover:bg-[#F4EFE4]"
          >
            <IslandLogoIcon size={20} />
          </Link>
          <div className="min-w-0 pr-1">
            <h1 className="font-display text-sm sm:text-base font-semibold text-[#2A2730] truncate">
              {world.title}
            </h1>
            <p className="text-[11px] text-[#686272] truncate">
              {theme.periodLabel} — oleh {world.creatorName}
            </p>
          </div>
        </div>

        <div className="pointer-events-auto flex flex-wrap items-center gap-2">
          {world.mapId === "birthday-bakery" && (
            <button
              type="button"
              onClick={() => {
                cozyAudio.playFoley("candle");
                toggleCandlesStore(world.id, !world.candlesLit);
                showToast(
                  world.candlesLit
                    ? "Selamat ulang tahun! Lilin berhasil ditiup, semoga semua harapanmu terkabul!"
                    : "Lilin kue ulang tahun dinyalakan kembali."
                );
              }}
              className="mv-btn-secondary px-3 py-1.5 text-xs"
            >
              <CandleIcon size={15} className="text-[#E06D53]" />
              <span>{world.candlesLit ? "Tiup Lilin Kue" : "Nyalakan Lilin"}</span>
            </button>
          )}

          {world.timeCapsule.enabled && (
            <button
              type="button"
              aria-label="Buka Time Capsule"
              onClick={() => {
                cozyAudio.playFoley("click");
                setFocusTarget({ kind: "capsule" });
                setCapsuleModalOpen(true);
              }}
              className="mv-btn-secondary px-3 py-1.5 text-xs"
            >
              <TimeCapsuleIcon size={15} className="text-[#B88428]" />
              <span className="hidden sm:inline">Time Capsule</span>
            </button>
          )}

          <button
            type="button"
            aria-label="Buka Lentera Harapan"
            onClick={() => {
              cozyAudio.playFoley("click");
              setLanternModalOpen(true);
            }}
            className="mv-btn-secondary px-3 py-1.5 text-xs"
          >
            <LanternIcon size={15} className="text-[#D85A7F]" />
            <span>Lentera ({world.lanterns.length})</span>
          </button>

          {world.sharedWorldEnabled && (
            <button
              type="button"
              aria-label="Isi kenangan bersama"
              onClick={() => setSharedModalOpen(true)}
              className="mv-btn-secondary px-3 py-1.5 text-xs"
            >
              <SharedUsersIcon size={15} className="text-[#4E9A76]" />
              <span className="hidden sm:inline">Isi Bersama</span>
            </button>
          )}

          <button
            type="button"
            aria-label="Rekam video tur pulau"
            onClick={handleRecordStoryReel}
            disabled={recordingVideo}
            className="mv-btn-secondary px-3 py-1.5 text-xs"
            title="Rekam video pendek tur pulau untuk Story/Reels"
          >
            <VideoReelIcon size={15} />
            <span className="hidden md:inline">
              {recordingVideo ? "Merekam..." : "Video Story"}
            </span>
          </button>

          <button
            type="button"
            onClick={() => {
              const nextMuted = !muted;
              setMuted(nextMuted);
              cozyAudio.setMuted(nextMuted);
            }}
            aria-label={muted ? "Nyalakan musik latar" : "Matikan musik latar"}
            className="mv-btn-secondary p-2"
          >
            {muted ? <VolumeOffIcon size={16} /> : <VolumeOnIcon size={16} />}
          </button>

          <button
            type="button"
            onClick={handleShareLink}
            className="mv-btn-primary px-3.5 py-1.5 text-xs"
          >
            <ShareLinkIcon size={15} />
            <span>Bagikan</span>
          </button>
        </div>
      </header>

      {/* Main Fullscreen 3D Diorama Stage */}
      <main className="flex-1 w-full h-full">
        <DioramaCanvas
          world={world}
          selectedSlotIndex={selectedSlotIndex}
          focusTarget={focusTarget}
          autoRotateIdle={!autoTourActive && selectedSlotIndex === null}
          hidePins={capsuleModalOpen || lanternModalOpen || sharedModalOpen}
          isPlayingCassette={isPlayingVoice}
          canvasRef={canvasRef}
          onSelectSlot={(idx) => {
            setAutoTourActive(false);
            handleSelectSlot(idx);
          }}
          onSelectCapsule={() => {
            setAutoTourActive(false);
            cozyAudio.playFoley("click");
            setFocusTarget({ kind: "capsule" });
            setCapsuleModalOpen(true);
          }}
          onTraversePortal={handleTraversePortal}
          onToggleCassette={handleToggleVoice}
          onToggleCandles={() => {
            cozyAudio.playFoley("candle");
            toggleCandlesStore(world.id, !world.candlesLit);
          }}
        />
      </main>

      {/* Selected Polaroid Clean 2D Reading Sheet */}
      {activeSlot && (
        <MemoryCardOverlay
          slot={activeSlot}
          totalSlots={world.memories.length}
          isPlayingVoice={isPlayingVoice}
          onPlayVoice={handleToggleVoice}
          onPrev={() => handleStepSlot(-1)}
          onNext={() => handleStepSlot(1)}
          onClose={() => {
            setAutoTourActive(false);
            setSelectedSlotIndex(null);
            setFocusTarget({ kind: "overview" });
          }}
        />
      )}

      {/* Bottom Zero-Confusion Story Navigation Bar */}
      <footer className="absolute bottom-3 inset-x-3 sm:inset-x-6 z-20 flex items-center justify-center pointer-events-none">
        <div className="pointer-events-auto flex items-center gap-1.5 sm:gap-2.5 bg-[#FFFDF9]/95 border border-[#E2D9C8] shadow-[0_4px_0_0_#E5DDD0] rounded-full px-2.5 py-1.5">
          <button
            type="button"
            onClick={() => handleStepSlot(-1)}
            aria-label="Kenangan sebelumnya"
            className="mv-btn-secondary px-3 py-1.5 text-xs"
          >
            <ChevronLeftIcon size={15} />
            <span className="hidden sm:inline">Sebelumnya</span>
          </button>

          <button
            type="button"
            onClick={handleToggleAutoTour}
            className="mv-btn-primary px-4 py-1.5 text-xs"
          >
            {autoTourActive ? <PauseStoryIcon size={15} /> : <PlayStoryIcon size={15} />}
            <span>
              {autoTourActive
                ? "Jeda Cerita"
                : selectedSlotIndex !== null
                ? `Cerita ${selectedSlotIndex + 1}/${world.memories.length}`
                : "Putar Cerita Otomatis"}
            </span>
          </button>

          <button
            type="button"
            onClick={() => handleStepSlot(1)}
            aria-label="Kenangan selanjutnya"
            className="mv-btn-secondary px-3 py-1.5 text-xs"
          >
            <span className="hidden sm:inline">Selanjutnya</span>
            <ChevronRightIcon size={15} />
          </button>

          {focusTarget.kind !== "overview" && (
            <button
              type="button"
              aria-label="Lihat seluruh pulau dari jauh"
              onClick={() => {
                setAutoTourActive(false);
                setSelectedSlotIndex(null);
                setFocusTarget({ kind: "overview" });
              }}
              title="Lihat seluruh pulau dari jauh"
              className="mv-btn-secondary p-2 text-xs"
            >
              <CompassResetIcon size={15} />
            </button>
          )}

          {world.portal.enabled && (
            <button
              type="button"
              aria-label={world.portal.portalLabel}
              onClick={handleTraversePortal}
              title={world.portal.portalLabel}
              className="inline-flex items-center gap-1.5 rounded-full bg-[#2A2730] text-[#FAF6F0] px-3 py-1.5 text-xs font-semibold cursor-pointer hover:bg-[#3E3947]"
            >
              <PortalArchIcon size={14} />
              <span className="hidden md:inline">{world.portal.portalLabel}</span>
            </button>
          )}
        </div>
      </footer>

      {/* Subtle Viral Acquisition Badge for Starter Worlds */}
      {world.passTier === "starter" && (
        <Link
          href="/create"
          className="hidden lg:flex items-center gap-1.5 fixed bottom-4 left-6 z-20 bg-[#FFFDF9]/90 border border-[#E5DDD0] rounded-full px-3 py-1 text-[11px] font-medium text-[#554E5E] hover:text-[#2A2730]"
        >
          <IslandLogoIcon size={15} />
          <span>Dibuat di MemoryVerse — Bangun pulaumu gratis</span>
        </Link>
      )}

      {/* Portal Travel Veil */}
      {portalTransitioning && (
        <div className="fixed inset-0 z-50 bg-[#FBF9F3]/95 backdrop-blur-md flex flex-col items-center justify-center text-center p-6">
          <div className="w-14 h-14 rounded-full bg-[#FBEEF1] border border-[#D85A7F] text-[#D85A7F] flex items-center justify-center mb-3 animate-pulse">
            <PortalArchIcon size={28} />
          </div>
          <p className="text-xs font-semibold text-[#7A6B5D]">Melintasi Memory Portal</p>
          <h2 className="font-display text-2xl font-semibold text-[#2A2730] mt-1">
            {portalTransitioning}...
          </h2>
        </div>
      )}

      {/* Tactile Toast Feedback */}
      {toastMessage && (
        <div
          role="status"
          className="fixed top-20 left-1/2 -translate-x-1/2 z-50 bg-[#2A2730] text-[#FAF6F0] rounded-full px-4 py-2 text-xs font-medium shadow-md flex items-center gap-2 max-w-[92vw]"
        >
          <CheckBadgeIcon size={15} className="text-[#95C8A3] shrink-0" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Modals */}
      {capsuleModalOpen && (
        <TimeCapsuleModal
          capsule={world.timeCapsule}
          onClose={() => {
            setCapsuleModalOpen(false);
            setFocusTarget({ kind: "overview" });
          }}
        />
      )}

      {lanternModalOpen && (
        <LanternGuestbookModal
          lanterns={world.lanterns}
          onAddLantern={(item: WishingLantern) => {
            cozyAudio.playFoley("chime");
            addLantern(world.id, item);
            showToast("Lentera harapanmu sudah melayang di langit pulau!");
          }}
          onClose={() => setLanternModalOpen(false)}
        />
      )}

      {sharedModalOpen && (
        <SharedWorldContributeModal
          slots={world.memories}
          onSaveContribution={(idx, patch) => {
            cozyAudio.playFoley("chime");
            addSharedMemory(world.id, idx, patch);
            handleSelectSlot(idx);
            showToast("Kenangan barumu berhasil ditempelkan ke pulau bersama!");
          }}
          onClose={() => setSharedModalOpen(false)}
        />
      )}
    </div>
  );
}
