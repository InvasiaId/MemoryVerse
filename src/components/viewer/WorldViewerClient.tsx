"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  CameraFocusTarget,
  DioramaCanvas,
  NearbyAction,
} from "@/components/canvas/DioramaCanvas";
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
  AvatarAndMoodModal,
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
import {
  DEFAULT_AVATAR,
  LightingMood,
  MemorySlot,
  ViewDimensionMode,
  WishingLantern,
} from "@/types/memory";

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
  const fetchServerWorld = useMemoryStore((s) => s.fetchServerWorld);
  const verifyServerPin = useMemoryStore((s) => s.verifyServerPin);
  const saveWorld = useMemoryStore((s) => s.saveWorld);
  const addLantern = useMemoryStore((s) => s.addLantern);
  const addSharedMemory = useMemoryStore((s) => s.addSharedMemory);
  const toggleCandlesStore = useMemoryStore((s) => s.toggleCandles);
  const updateAppearance = useMemoryStore((s) => s.updateAppearance);
  const userWorlds = useMemoryStore((s) => s.userWorlds);

  const [pinInput, setPinInput] = useState("");
  const [pinUnlocked, setPinUnlocked] = useState(false);
  const [pinError, setPinError] = useState("");
  const [verifyingPin, setVerifyingPin] = useState(false);
  const [giftOpened, setGiftOpened] = useState(false);

  const [viewMode, setViewMode] = useState<ViewDimensionMode>("2.5d");
  const [selectedSlotIndex, setSelectedSlotIndex] = useState<number | null>(null);
  const [focusTarget, setFocusTarget] = useState<CameraFocusTarget>({ kind: "overview" });
  const [nearbyAction, setNearbyAction] = useState<NearbyAction>(null);
  const [autoTourActive, setAutoTourActive] = useState(false);
  const [muted, setMuted] = useState(false);
  const [isPlayingVoice, setIsPlayingVoice] = useState(false);

  const [capsuleModalOpen, setCapsuleModalOpen] = useState(false);
  const [lanternModalOpen, setLanternModalOpen] = useState(false);
  const [sharedModalOpen, setSharedModalOpen] = useState(false);
  const [avatarModalOpen, setAvatarModalOpen] = useState(false);
  const [toolsMenuOpen, setToolsMenuOpen] = useState(false);
  const [avatarPreviewSignal, setAvatarPreviewSignal] = useState(0);
  const [fetchingRemote, setFetchingRemote] = useState(Boolean(worldId));
  const [portalTransitioning, setPortalTransitioning] = useState<string | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [recordingVideo, setRecordingVideo] = useState(false);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    hydrate();
  }, [hydrate]);

  // Fetch authoritative server world without flashing a wrong default world while loading
  useEffect(() => {
    if (!worldId) {
      setFetchingRemote(false);
      return;
    }
    let active = true;
    setFetchingRemote(true);
    fetchServerWorld(worldId).finally(() => {
      if (active) setFetchingRemote(false);
    });
    return () => {
      active = false;
    };
  }, [worldId, fetchServerWorld]);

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
      if (decodedFromToken && (decodedFromToken.id === worldId || decodedFromToken.slug === worldId)) {
        return decodedFromToken;
      }
      return undefined;
    }
    if (decodedFromToken) {
      return getWorldById(decodedFromToken.id) ?? decodedFromToken;
    }
    return getWorldById("campus-loft");
  }, [worldId, decodedFromToken, getWorldById, userWorlds]);

  useEffect(() => {
    if (!world) return;
    setSelectedSlotIndex(null);
    setFocusTarget({ kind: "overview" });
    setNearbyAction(null);
    setAutoTourActive(false);
    setToolsMenuOpen(false);
    setGiftOpened(!world.giftWrapEnabled);
    setPinUnlocked(world.privacyMode !== "pin_locked");
    setPinInput("");
    setPinError("");
  }, [world?.id]);

  // Start gentle music-box ambience on first user interaction when speaker is unmuted
  useEffect(() => {
    if (!world || !giftOpened || !pinUnlocked || muted) return;
    const unlockAudio = () => {
      cozyAudio.startAmbience(world.melodyId);
    };
    window.addEventListener("pointerdown", unlockAudio, { once: true, passive: true });
    window.addEventListener("keydown", unlockAudio, { once: true });
    return () => {
      window.removeEventListener("pointerdown", unlockAudio);
      window.removeEventListener("keydown", unlockAudio);
    };
  }, [world?.id, world?.melodyId, giftOpened, pinUnlocked, muted]);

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

  const handleSelectSlot = useCallback((idx: number) => {
    cozyAudio.playFoley("paper");
    setSelectedSlotIndex(idx);
    setFocusTarget({ kind: "slot", slotIndex: idx });
  }, []);

  const handleTraversePortal = useCallback(() => {
    if (!world?.portal.enabled) return;
    cozyAudio.playFoley("portal");
    setAutoTourActive(false);
    setPortalTransitioning(world.portal.portalLabel);
    setTimeout(() => {
      setPortalTransitioning(null);
      router.push(`/world?id=${encodeURIComponent(world.portal.targetWorldId)}`);
    }, 850);
  }, [world, router]);

  const handleToggleVoice = useCallback(() => {
    if (!world) return;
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
  }, [world, isPlayingVoice, selectedSlotIndex]);

  const executeNearbyAction = useCallback(() => {
    if (!nearbyAction || !world) return;
    if (nearbyAction.kind === "slot") {
      handleSelectSlot(nearbyAction.slotIndex);
    } else if (nearbyAction.kind === "capsule") {
      cozyAudio.playFoley("click");
      setFocusTarget({ kind: "capsule" });
      setCapsuleModalOpen(true);
    } else if (nearbyAction.kind === "portal") {
      handleTraversePortal();
    } else if (nearbyAction.kind === "cassette") {
      handleToggleVoice();
    } else if (nearbyAction.kind === "candles") {
      cozyAudio.playFoley("candle");
      toggleCandlesStore(world.id, !world.candlesLit);
      showToast(
        world.candlesLit
          ? "Selamat ulang tahun! Lilin berhasil ditiup!"
          : "Lilin kue ulang tahun dinyalakan kembali."
      );
    }
  }, [
    nearbyAction,
    world,
    handleSelectSlot,
    handleTraversePortal,
    handleToggleVoice,
    toggleCandlesStore,
    showToast,
  ]);

  const anyModalOpen =
    capsuleModalOpen || lanternModalOpen || sharedModalOpen || avatarModalOpen;

  const handleStepSlot = useCallback(
    (delta: number) => {
      if (!world || world.memories.length === 0) return;
      setAutoTourActive(false);
      const total = world.memories.length;
      const base = selectedSlotIndex === null ? (delta > 0 ? -1 : 0) : selectedSlotIndex;
      const next = (base + delta + total) % total;
      handleSelectSlot(next);
    },
    [world, selectedSlotIndex, handleSelectSlot]
  );

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (
        e.target instanceof HTMLElement &&
        ["INPUT", "TEXTAREA", "SELECT"].includes(e.target.tagName)
      ) {
        return;
      }
      if (e.code === "KeyE" && nearbyAction && !anyModalOpen) {
        e.preventDefault();
        executeNearbyAction();
        return;
      }
      if (selectedSlotIndex !== null && !anyModalOpen) {
        if (e.code === "ArrowRight") {
          e.preventDefault();
          handleStepSlot(1);
        } else if (e.code === "ArrowLeft") {
          e.preventDefault();
          handleStepSlot(-1);
        }
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [nearbyAction, anyModalOpen, executeNearbyAction, selectedSlotIndex, handleStepSlot]);

  if (!world && (fetchingRemote || !hydrated)) {
    return (
      <main className="min-h-screen flex items-center justify-center p-6 bg-[#FBF9F3]">
        <div className="mv-paper-sheet max-w-sm w-full p-7 text-center space-y-3">
          <div className="w-12 h-12 mx-auto rounded-2xl bg-[#FBEEF1] border border-[#F0C4D1] flex items-center justify-center">
            <IslandLogoIcon size={24} />
          </div>
          <h1 className="font-display text-xl font-semibold text-[#2A2730]">
            Membuka Ruangan Kenangan…
          </h1>
          <p className="text-xs text-[#655E6E]">
            Menyiapkan foto, musik kotak, dan tata ruang 3D untukmu.
          </p>
        </div>
      </main>
    );
  }

  if (!world) {
    return (
      <main className="min-h-screen flex items-center justify-center p-6 bg-[#FBF9F3]">
        <div className="mv-paper-sheet max-w-md w-full p-7 text-center space-y-4">
          <h1 className="font-display text-2xl font-semibold text-[#2A2730]">
            Dunia Kenangan Tidak Ditemukan
          </h1>
          <p className="text-sm text-[#655E6E]">
            Tautan mungkin terpotong saat disalin. Kamu dapat melihat ruangan contoh atau membangun dunia barumu sendiri.
          </p>
          <div className="flex justify-center gap-3 pt-2">
            <Link href="/world?id=campus-loft" className="mv-btn-secondary px-4 py-2 text-sm">
              Buka Ruangan Contoh
            </Link>
            <Link href="/create" className="mv-btn-primary px-4 py-2 text-sm">
              Buat Dunia Baru
            </Link>
          </div>
        </div>
      </main>
    );
  }

  const theme = MAP_THEMES[world.mapId];
  const currentMood: LightingMood = world.lightingMood ?? "morning";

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

  const handleShareLink = async () => {
    const { token, strippedBinaryMedia } = serializeWorldForUrl(world);
    const prefix = window.location.pathname.startsWith("/MemoryVerse") ? "/MemoryVerse" : "";
    const baseUrl = `${window.location.origin}${prefix}/world?id=${encodeURIComponent(
      world.id
    )}&s=${token}`;

    try {
      await navigator.clipboard.writeText(baseUrl);
      showToast(
        strippedBinaryMedia
          ? "Tautan disalin! Foto resolusi penuh juga tersimpan di server MemoryVerse."
          : "Tautan dunia kenangan berhasil disalin — siap dikirim ke WhatsApp!"
      );
    } catch {
      window.prompt("Salin tautan dunia kenangan ini:", baseUrl);
    }
  };

  /**
   * Vertical 9:16 (720x1280) Story/Reels Video Compositor + Embedded Music-Box Audio Track!
   */
  const handleRecordStoryReel = () => {
    const srcCanvas = canvasRef.current;
    if (!srcCanvas || recordingVideo) return;

    const canRecordStream =
      typeof HTMLCanvasElement.prototype.captureStream === "function" &&
      typeof window.MediaRecorder !== "undefined";

    if (!canRecordStream) {
      const pngUrl = srcCanvas.toDataURL("image/png");
      const link = document.createElement("a");
      link.href = pngUrl;
      link.download = `${world.slug || "memoryverse"}-postcard.png`;
      link.click();
      showToast("Kartu pos gambar ruangan berhasil disimpan ke perangkatmu!");
      return;
    }

    try {
      setRecordingVideo(true);
      cozyAudio.startAmbience(world.melodyId);
      if (!autoTourActive) {
        const startIdx = selectedSlotIndex ?? 0;
        setSelectedSlotIndex(startIdx);
        setFocusTarget({ kind: "slot", slotIndex: startIdx });
        setAutoTourActive(true);
      }

      // Offscreen 9:16 vertical composite canvas for TikTok / IG Reels / WhatsApp Status
      const storyCanvas = document.createElement("canvas");
      storyCanvas.width = 720;
      storyCanvas.height = 1280;
      const ctx = storyCanvas.getContext("2d");

      let active = true;
      const drawCompositeFrame = () => {
        if (!active || !ctx) return;
        ctx.fillStyle = "#FBF9F3";
        ctx.fillRect(0, 0, 720, 1280);

        // Polaroid card frame border
        ctx.fillStyle = "#FFFFFF";
        ctx.strokeStyle = "#E5DDD0";
        ctx.lineWidth = 4;
        ctx.fillRect(36, 130, 648, 960);
        ctx.strokeRect(36, 130, 648, 960);

        // Center-crop 3D WebGL canvas into vertical frame
        const sw = srcCanvas.width || 1280;
        const sh = srcCanvas.height || 800;
        const targetAspect = 616 / 860;
        const srcAspect = sw / sh;
        let sx = 0;
        let sy = 0;
        let sWidth = sw;
        let sHeight = sh;
        if (srcAspect > targetAspect) {
          sWidth = sh * targetAspect;
          sx = (sw - sWidth) / 2;
        } else {
          sHeight = sw / targetAspect;
          sy = (sh - sHeight) / 2;
        }
        ctx.drawImage(srcCanvas, sx, sy, sWidth, sHeight, 52, 146, 616, 860);

        // Header & Footer keepsake typography
        ctx.fillStyle = "#2A2730";
        ctx.font = "bold 32px sans-serif";
        ctx.textAlign = "center";
        ctx.fillText(world.title.slice(0, 34), 360, 78);

        ctx.fillStyle = "#D85A7F";
        ctx.font = "600 20px sans-serif";
        ctx.fillText(`Oleh ${world.creatorName}`, 360, 108);

        ctx.fillStyle = "#686272";
        ctx.font = "600 22px sans-serif";
        ctx.fillText("MemoryVerse — Dunia Kenangan 3D", 360, 1165);

        requestAnimationFrame(drawCompositeFrame);
      };
      drawCompositeFrame();

      const combinedStream = storyCanvas.captureStream(30);
      const audioTrack = cozyAudio.getRecordingAudioTrack();
      if (audioTrack) {
        combinedStream.addTrack(audioTrack);
      }

      const mimeType = MediaRecorder.isTypeSupported("video/webm;codecs=vp9")
        ? "video/webm;codecs=vp9"
        : "video/webm";
      const recorder = new MediaRecorder(combinedStream, { mimeType });
      const chunks: BlobPart[] = [];

      recorder.ondataavailable = (e) => {
        if (e.data.size > 0) chunks.push(e.data);
      };
      recorder.onstop = () => {
        active = false;
        const blob = new Blob(chunks, { type: "video/webm" });
        const url = URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = `${world.slug || "memoryverse"}-story-9x16.webm`;
        a.click();
        setTimeout(() => URL.revokeObjectURL(url), 5000);
        setRecordingVideo(false);
        showToast("Video Story 9:16 beserta musik berhasil direkam & diunduh!");
      };

      recorder.start();
      showToast("Merekam Video Story vertikal 9:16 + musik selama 6 detik…");
      setTimeout(() => {
        if (recorder.state !== "inactive") recorder.stop();
      }, 6000);
    } catch {
      setRecordingVideo(false);
      showToast("Perekaman video tidak didukung di browser ini.");
    }
  };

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
              Masukkan kode PIN rahasia dari {world.creatorName} untuk masuk ke ruangan ini.
            </p>
          </div>
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              setVerifyingPin(true);
              setPinError("");

              // Check server PIN verification first if backed by server API
              if (world.requiresServerPin || !world.pinCode) {
                const res = await verifyServerPin(world.id, pinInput);
                setVerifyingPin(false);
                if (res.valid) {
                  cozyAudio.playFoley("chime");
                  cozyAudio.startAmbience(world.melodyId);
                  setPinUnlocked(true);
                  return;
                }
              }

              setVerifyingPin(false);
              if (world.pinCode && verifyWorldPin(world, pinInput)) {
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
            <label htmlFor="world-pin-input" className="sr-only">
              Kode PIN Angka
            </label>
            <input
              id="world-pin-input"
              name="pin"
              type="password"
              inputMode="numeric"
              autoComplete="off"
              spellCheck={false}
              value={pinInput}
              onChange={(e) => setPinInput(e.target.value)}
              placeholder="Masukkan PIN…"
              maxLength={6}
              className="w-full text-center tracking-[0.35em] font-display text-xl rounded-xl border border-[#D8CEBE] bg-[#FBF9F3] px-4 py-2.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D85A7F]"
            />
            {pinError && (
              <p role="alert" aria-live="polite" className="text-xs text-[#B83B5E] font-medium">
                {pinError}
              </p>
            )}
            <button
              type="submit"
              disabled={verifyingPin}
              className="mv-btn-primary w-full py-2.5 text-sm"
            >
              {verifyingPin ? "Memeriksa PIN…" : "Buka Pintu Dunia"}
            </button>
          </form>
          <Link href="/" className="inline-block text-xs text-[#686272] hover:underline">
            Kembali ke beranda MemoryVerse
          </Link>
        </div>
      </main>
    );
  }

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
            <span>Lepas Pita & Masuk ke Dunia</span>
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
      {/* Top Single-Row Floating Tactile Bar (Never wraps over 3D scene on mobile/tablet) */}
      <header className="absolute top-3 inset-x-3 sm:inset-x-6 z-20 flex items-center justify-between gap-2 pointer-events-none">
        <div className="pointer-events-auto flex items-center gap-2 bg-[#FFFDF9]/95 border border-[#E2D9C8] shadow-sm rounded-2xl px-2.5 sm:px-3.5 py-1.5 sm:py-2 min-w-0 flex-1 sm:flex-initial sm:max-w-xs md:max-w-md">
          <Link
            href="/"
            aria-label="Kembali ke beranda MemoryVerse"
            className="w-8 h-8 rounded-xl bg-[#FBF9F3] border border-[#E5DDD0] flex items-center justify-center shrink-0 hover:bg-[#F4EFE4] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D85A7F]"
          >
            <IslandLogoIcon size={20} />
          </Link>
          <div className="min-w-0 pr-1">
            <h1 className="font-display text-xs sm:text-base font-semibold text-[#2A2730] truncate">
              {world.title}
            </h1>
            <p className="hidden sm:block text-[11px] text-[#686272] truncate">
              {theme.name} — WASD / Ketuk Lantai
            </p>
          </div>
        </div>

        <div className="pointer-events-auto relative flex items-center gap-1.5 sm:gap-2 shrink-0">
          {/* 2.5D vs 3D Segmented Switcher */}
          <div
            role="group"
            aria-label="Pilih mode tampilan 2.5D atau 3D"
            className="inline-flex items-center rounded-full bg-[#FFFDF9] border border-[#D5CBBD] p-0.5 shadow-[0_2px_0_0_#DFD6C7]"
          >
            <button
              type="button"
              onClick={() => {
                cozyAudio.playFoley("click");
                setSelectedSlotIndex(null);
                setFocusTarget({ kind: "overview" });
                setViewMode("2.5d");
              }}
              className={`px-2 sm:px-2.5 py-1 rounded-full text-[11px] sm:text-xs font-semibold transition-colors cursor-pointer ${
                viewMode === "2.5d"
                  ? "bg-[#2A2730] text-[#FAF6F0]"
                  : "text-[#554E5E] hover:text-[#2A2730]"
              }`}
            >
              <span className="hidden sm:inline">Mode </span>2.5D
            </button>
            <button
              type="button"
              onClick={() => {
                cozyAudio.playFoley("click");
                setSelectedSlotIndex(null);
                setFocusTarget({ kind: "overview" });
                setViewMode("3d");
              }}
              className={`px-2 sm:px-2.5 py-1 rounded-full text-[11px] sm:text-xs font-semibold transition-colors cursor-pointer ${
                viewMode === "3d"
                  ? "bg-[#2A2730] text-[#FAF6F0]"
                  : "text-[#554E5E] hover:text-[#2A2730]"
              }`}
            >
              <span className="hidden sm:inline">Mode </span>3D
            </button>
          </div>

          {/* Desktop Quick Shortcuts (lg+) */}
          <div className="hidden lg:flex items-center gap-1.5">
            <button
              type="button"
              aria-label="Atur suasana waktu dan gaya karakter"
              onClick={() => {
                cozyAudio.playFoley("click");
                setAvatarModalOpen(true);
              }}
              className="mv-btn-secondary px-3 py-1.5 text-xs"
            >
              <span>
                {currentMood === "night"
                  ? "Malam"
                  : currentMood === "sunset"
                  ? "Senja"
                  : "Pagi"}{" "}
                & Karakter
              </span>
            </button>

            {world.mapId === "birthday-bakery" && (
              <button
                type="button"
                aria-label={world.candlesLit ? "Tiup lilin kue" : "Nyalakan lilin kue"}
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
                <span className="hidden xl:inline">
                  {world.candlesLit ? "Tiup Lilin" : "Nyalakan Lilin"}
                </span>
              </button>
            )}

            <button
              type="button"
              aria-label="Buka Lentera Harapan"
              onClick={() => {
                cozyAudio.playFoley("click");
                setLanternModalOpen(true);
              }}
              className="mv-btn-secondary px-3 py-1.5 text-xs tabular-nums"
            >
              <LanternIcon size={15} className="text-[#D85A7F]" />
              <span>Lentera ({world.lanterns.length})</span>
            </button>
          </div>

          {/* Unified Room Tools Popover (keeps header clutter-free on mobile & gives access to Video, Capsule, Shared, & Edit!) */}
          <button
            type="button"
            aria-expanded={toolsMenuOpen}
            aria-label="Menu fitur ruangan"
            onClick={() => {
              cozyAudio.playFoley("click");
              setToolsMenuOpen((v) => !v);
            }}
            className="mv-btn-secondary px-2.5 sm:px-3 py-1.5 text-xs"
          >
            <span>Fitur</span>
          </button>

          {toolsMenuOpen && (
            <>
              <div
                onClick={() => setToolsMenuOpen(false)}
                className="fixed inset-0 z-20"
                aria-hidden="true"
              />
              <div
                role="menu"
                aria-label="Menu fitur ruangan"
                className="absolute right-0 top-12 z-30 w-64 mv-paper-sheet p-2.5 space-y-1 shadow-lg"
              >
                <button
                  type="button"
                  role="menuitem"
                  onClick={() => {
                    setToolsMenuOpen(false);
                    setAvatarModalOpen(true);
                  }}
                  className="w-full flex items-center justify-between rounded-xl px-3 py-2 text-xs font-semibold text-[#2A2730] hover:bg-[#F4EFE4] cursor-pointer text-left"
                >
                  <span>Suasana Waktu & Karakter</span>
                  <span className="text-[11px] text-[#7A6B5D]">
                    {currentMood === "night" ? "Malam" : currentMood === "sunset" ? "Senja" : "Pagi"}
                  </span>
                </button>

                {world.mapId === "birthday-bakery" && (
                  <button
                    type="button"
                    role="menuitem"
                    onClick={() => {
                      setToolsMenuOpen(false);
                      cozyAudio.playFoley("candle");
                      toggleCandlesStore(world.id, !world.candlesLit);
                      showToast(
                        world.candlesLit
                          ? "Selamat ulang tahun! Lilin berhasil ditiup!"
                          : "Lilin kue ulang tahun dinyalakan kembali."
                      );
                    }}
                    className="w-full flex items-center gap-2 rounded-xl px-3 py-2 text-xs font-semibold text-[#2A2730] hover:bg-[#F4EFE4] cursor-pointer text-left"
                  >
                    <CandleIcon size={15} className="text-[#E06D53]" />
                    <span>{world.candlesLit ? "Tiup Lilin Kue" : "Nyalakan Lilin Kue"}</span>
                  </button>
                )}

                {world.timeCapsule.enabled && (
                  <button
                    type="button"
                    role="menuitem"
                    onClick={() => {
                      setToolsMenuOpen(false);
                      cozyAudio.playFoley("click");
                      setFocusTarget({ kind: "capsule" });
                      setCapsuleModalOpen(true);
                    }}
                    className="w-full flex items-center gap-2 rounded-xl px-3 py-2 text-xs font-semibold text-[#2A2730] hover:bg-[#F4EFE4] cursor-pointer text-left"
                  >
                    <TimeCapsuleIcon size={15} className="text-[#B88428]" />
                    <span>Buka Time Capsule</span>
                  </button>
                )}

                <button
                  type="button"
                  role="menuitem"
                  onClick={() => {
                    setToolsMenuOpen(false);
                    setLanternModalOpen(true);
                  }}
                  className="w-full flex items-center justify-between rounded-xl px-3 py-2 text-xs font-semibold text-[#2A2730] hover:bg-[#F4EFE4] cursor-pointer text-left"
                >
                  <span className="flex items-center gap-2">
                    <LanternIcon size={15} className="text-[#D85A7F]" />
                    <span>Lentera Harapan</span>
                  </span>
                  <span className="text-[11px] text-[#7A6B5D] tabular-nums">
                    {world.lanterns.length} pesan
                  </span>
                </button>

                {world.sharedWorldEnabled && (
                  <button
                    type="button"
                    role="menuitem"
                    onClick={() => {
                      setToolsMenuOpen(false);
                      setSharedModalOpen(true);
                    }}
                    className="w-full flex items-center gap-2 rounded-xl px-3 py-2 text-xs font-semibold text-[#2A2730] hover:bg-[#F4EFE4] cursor-pointer text-left"
                  >
                    <SharedUsersIcon size={15} className="text-[#4E9A76]" />
                    <span>Isi Kenangan Bersama</span>
                  </button>
                )}

                <button
                  type="button"
                  role="menuitem"
                  onClick={() => {
                    setToolsMenuOpen(false);
                    handleRecordStoryReel();
                  }}
                  disabled={recordingVideo}
                  className="w-full flex items-center gap-2 rounded-xl px-3 py-2 text-xs font-semibold text-[#2A2730] hover:bg-[#F4EFE4] cursor-pointer text-left"
                >
                  <VideoReelIcon size={15} />
                  <span>{recordingVideo ? "Merekam Video…" : "Rekam Video Story 9:16"}</span>
                </button>

                <button
                  type="button"
                  role="menuitem"
                  onClick={() => {
                    const nextMuted = !muted;
                    setMuted(nextMuted);
                    cozyAudio.setMuted(nextMuted);
                    if (!nextMuted) cozyAudio.startAmbience(world.melodyId);
                  }}
                  className="sm:hidden w-full flex items-center gap-2 rounded-xl px-3 py-2 text-xs font-semibold text-[#2A2730] hover:bg-[#F4EFE4] cursor-pointer text-left"
                >
                  {muted ? <VolumeOffIcon size={15} /> : <VolumeOnIcon size={15} />}
                  <span>{muted ? "Nyalakan Musik Latar" : "Matikan Musik Latar"}</span>
                </button>

                <div className="pt-1 mt-1 border-t border-[#ECE5D8]">
                  <Link
                    href={`/create?edit=${encodeURIComponent(world.id)}`}
                    onClick={() => setToolsMenuOpen(false)}
                    className="w-full flex items-center justify-between rounded-xl px-3 py-2 text-xs font-semibold text-[#554E5E] hover:bg-[#F4EFE4] hover:text-[#2A2730]"
                  >
                    <span>Edit Dunia & Foto Ini</span>
                    <ChevronRightIcon size={14} />
                  </Link>
                </div>
              </div>
            </>
          )}

          <button
            type="button"
            onClick={() => {
              const nextMuted = !muted;
              setMuted(nextMuted);
              cozyAudio.setMuted(nextMuted);
              if (!nextMuted) cozyAudio.startAmbience(world.melodyId);
            }}
            aria-label={muted ? "Nyalakan musik latar" : "Matikan musik latar"}
            className="hidden sm:inline-flex mv-btn-secondary p-2"
          >
            {muted ? <VolumeOffIcon size={16} /> : <VolumeOnIcon size={16} />}
          </button>

          <button
            type="button"
            onClick={handleShareLink}
            aria-label="Bagikan tautan dunia"
            className="mv-btn-primary px-2.5 sm:px-3.5 py-1.5 text-xs"
          >
            <ShareLinkIcon size={15} />
            <span className="hidden xs:inline sm:inline">Bagikan</span>
          </button>
        </div>
      </header>

      {/* Main Fullscreen Architectural 3D Stage */}
      <main className="flex-1 w-full h-full">
        <DioramaCanvas
          key={world.id}
          world={world}
          selectedSlotIndex={selectedSlotIndex}
          focusTarget={focusTarget}
          viewMode={viewMode}
          lightingMoodOverride={currentMood}
          enableCharacterControl={!anyModalOpen && !toolsMenuOpen}
          showOnScreenJoypad={!activeSlot}
          avatarPreviewSignal={avatarPreviewSignal}
          hidePins={anyModalOpen}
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
          onClearFocus={() => {
            setAutoTourActive(false);
            setSelectedSlotIndex(null);
            setFocusTarget({ kind: "overview" });
          }}
          onNearbyChange={setNearbyAction}
        />
      </main>

      {/* Contextual Proximity Prompt (Top-docked on narrow mobile so left thumbstick stays 100% clear) */}
      {nearbyAction && !activeSlot && !anyModalOpen && (
        <div className="fixed top-16 sm:top-auto sm:bottom-18 left-1/2 -translate-x-1/2 z-20 pointer-events-auto max-w-[90vw]">
          <button
            type="button"
            onClick={executeNearbyAction}
            className="mv-btn-meadow px-3.5 sm:px-4 py-1.5 sm:py-2 text-xs shadow-md truncate"
          >
            <span className="hidden sm:inline-block bg-white/20 rounded px-1.5 py-0.5 text-[10px] font-bold">
              E
            </span>
            <span className="truncate">{nearbyAction.label}</span>
          </button>
        </div>
      )}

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

      {/* Bottom Story Navigation Bar */}
      <footer className="absolute bottom-3 inset-x-3 sm:inset-x-6 z-20 flex items-center justify-center pointer-events-none">
        <div className="pointer-events-auto flex items-center gap-1.5 sm:gap-2.5 bg-[#FFFDF9]/95 border border-[#E2D9C8] shadow-[0_4px_0_0_#E5DDD0] rounded-full px-2.5 py-1.5 tabular-nums">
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
                : `Putar Cerita (${world.memories.length})`}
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
              aria-label="Kembali ke pandangan karakter"
              onClick={() => {
                setAutoTourActive(false);
                setSelectedSlotIndex(null);
                setFocusTarget({ kind: "overview" });
              }}
              title="Kembali ke pandangan karakter"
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
              className="inline-flex items-center gap-1.5 rounded-full bg-[#2A2730] text-[#FAF6F0] px-3 py-1.5 text-xs font-semibold cursor-pointer hover:bg-[#3E3947] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D85A7F]"
            >
              <PortalArchIcon size={14} />
              <span className="hidden md:inline">{world.portal.portalLabel}</span>
            </button>
          )}
        </div>
      </footer>

      {portalTransitioning && (
        <div className="fixed inset-0 z-50 bg-[#FBF9F3]/95 backdrop-blur-md flex flex-col items-center justify-center text-center p-6">
          <div className="w-14 h-14 rounded-full bg-[#FBEEF1] border border-[#D85A7F] text-[#D85A7F] flex items-center justify-center mb-3 animate-pulse">
            <PortalArchIcon size={28} />
          </div>
          <p className="text-xs font-semibold text-[#7A6B5D]">Melintasi Memory Portal</p>
          <h2 className="font-display text-2xl font-semibold text-[#2A2730] mt-1">
            {portalTransitioning}…
          </h2>
        </div>
      )}

      {toastMessage && (
        <div
          role="status"
          aria-live="polite"
          className="fixed top-20 left-1/2 -translate-x-1/2 z-50 bg-[#2A2730] text-[#FAF6F0] rounded-full px-4 py-2 text-xs font-medium shadow-md flex items-center gap-2 max-w-[92vw]"
        >
          <CheckBadgeIcon size={15} className="text-[#95C8A3] shrink-0" />
          <span>{toastMessage}</span>
        </div>
      )}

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
            showToast("Lentera harapanmu sudah melayang di langit dunia ini!");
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
            showToast("Kenangan barumu berhasil ditempelkan ke dunia bersama!");
          }}
          onClose={() => setSharedModalOpen(false)}
        />
      )}

      {avatarModalOpen && (
        <AvatarAndMoodModal
          avatar={world.avatar ?? { ...DEFAULT_AVATAR, coatColor: theme.palette.accent }}
          lightingMood={currentMood}
          onSave={(nextAvatar, nextMood) => {
            cozyAudio.playFoley("chime");
            updateAppearance(world.id, nextAvatar, nextMood);
            setAvatarPreviewSignal((n) => n + 1);
            showToast("Gaya karakter & suasana pencahayaan diperbarui!");
          }}
          onClose={() => setAvatarModalOpen(false)}
        />
      )}
    </div>
  );
}
