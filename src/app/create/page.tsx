"use client";

import React, { Suspense, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { CameraFocusTarget, DioramaCanvas } from "@/components/canvas/DioramaCanvas";
import {
  CassetteIcon,
  CheckBadgeIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
  GiftBoxIcon,
  IslandLogoIcon,
  LockKeyIcon,
  MicRecordIcon,
  PlusFrameIcon,
  PolaroidIcon,
  PortalArchIcon,
  ShareLinkIcon,
  SharedUsersIcon,
  TimeCapsuleIcon,
} from "@/components/ui/Icons";
import { ILLUSTRATED_POLAROIDS } from "@/lib/artwork";
import { cozyAudio } from "@/lib/audioEngine";
import { sanitizePinCode } from "@/lib/capsule";
import { compressImageClient } from "@/lib/imageCompressor";
import { LIFE_MAP_LIST, MAP_THEMES } from "@/lib/maps";
import { serializeWorldForUrl } from "@/lib/share";
import { useMemoryStore } from "@/store/useMemoryStore";
import {
  LifeMapId,
  MelodyId,
  MemorySlot,
  MemoryWorld,
  PrivacyMode,
} from "@/types/memory";

const PRESET_ART_LIST = [
  { label: "Jembatan Sakura", url: ILLUSTRATED_POLAROIDS.sakuraBridge },
  { label: "Kue Ulang Tahun", url: ILLUSTRATED_POLAROIDS.birthdayCake },
  { label: "Kelas Sore", url: ILLUSTRATED_POLAROIDS.classroomDesk },
  { label: "Meja Belajar Malam", url: ILLUSTRATED_POLAROIDS.campusDeskNight },
  { label: "Halte Hujan", url: ILLUSTRATED_POLAROIDS.rainyStop },
  { label: "Altar Taman", url: ILLUSTRATED_POLAROIDS.weddingArch },
];

function createInitialSlots(mapId: LifeMapId, creatorName: string): MemorySlot[] {
  const theme = MAP_THEMES[mapId];
  const defaultTitles = [
    "Awal Cerita Kita",
    "Sore yang Selalu Diingat",
    "Tawa Paling Keras Hari Itu",
    "Harapan untuk Langkah Berikutnya",
  ];
  const defaultStories = [
    "Momen sederhana yang waktu itu terasa biasa saja, tapi sekarang jadi salah satu kenangan paling hangat.",
    "Foto yang selalu bikin senyum setiap kali dibuka kembali.",
    "Terima kasih sudah hadir dan menemani perjalanan sejauh ini.",
    "Semoga cerita baik kita terus bertambah di pulau-pulau berikutnya.",
  ];

  return theme.hotspotTemplates.map((tpl, idx) => ({
    id: `draft-slot-${idx}`,
    slotIndex: idx,
    hotspotLabel: tpl.hotspotLabel,
    title: defaultTitles[idx] ?? `Kenangan ${idx + 1}`,
    story: defaultStories[idx] ?? "",
    dateLabel: new Intl.DateTimeFormat("id-ID", {
      day: "numeric",
      month: "long",
      year: "numeric",
    }).format(new Date()),
    authorName: creatorName || "Aku",
    imageUrl: PRESET_ART_LIST[idx % PRESET_ART_LIST.length].url,
    position: tpl.position,
    rotationY: tpl.rotationY,
    cameraPos: tpl.cameraPos,
    cameraTarget: tpl.cameraTarget,
  }));
}

function CreateWizardInner() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const hydrate = useMemoryStore((s) => s.hydrate);
  const getAllWorlds = useMemoryStore((s) => s.getAllWorlds);
  const saveWorld = useMemoryStore((s) => s.saveWorld);
  const userWorlds = useMemoryStore((s) => s.userWorlds);

  useEffect(() => {
    hydrate();
  }, [hydrate]);

  const initialTemplateParam = searchParams.get("template") as LifeMapId | null;
  const validInitialMap: LifeMapId =
    initialTemplateParam && MAP_THEMES[initialTemplateParam]
      ? initialTemplateParam
      : "sweetheart-garden";

  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [mapId, setMapId] = useState<LifeMapId>(validInitialMap);
  const [title, setTitle] = useState("Pulau Kenangan Kita");
  const [subtitle, setSubtitle] = useState(
    "Kumpulan foto, suara, dan cerita hangat yang tak ingin terlupa."
  );
  const [creatorName, setCreatorName] = useState("Nisa");

  const [slots, setSlots] = useState<MemorySlot[]>(() =>
    createInitialSlots(validInitialMap, "Nisa")
  );
  const [activeSlotIdx, setActiveSlotIdx] = useState(0);
  const [focusTarget, setFocusTarget] = useState<CameraFocusTarget>({ kind: "overview" });

  // Step 3 settings
  const [capsuleEnabled, setCapsuleEnabled] = useState(true);
  const [capsuleUnlockLocal, setCapsuleUnlockLocal] = useState(() => {
    const future = new Date(Date.now() + 86400000 * 30);
    return future.toISOString().slice(0, 16);
  });
  const [capsuleRecipient, setCapsuleRecipient] = useState("Kita di Masa Depan");
  const [capsuleHint, setCapsuleHint] = useState(
    "Surat rahasia yang baru boleh dibuka saat tanggal spesial tiba."
  );
  const [capsuleSecret, setCapsuleSecret] = useState(
    "Terima kasih sudah bertahan dan terus tumbuh sejauh ini. Semoga saat surat ini terbuka, hati kita jauh lebih tenang dan bahagia."
  );

  const [portalEnabled, setPortalEnabled] = useState(true);
  const [portalTargetId, setPortalTargetId] = useState("eternal-chapel");
  const [portalLabel, setPortalLabel] = useState("Menuju Babak Berikutnya");

  const [melodyId, setMelodyId] = useState<MelodyId>("music-box-dawn");
  const [giftWrapEnabled, setGiftWrapEnabled] = useState(true);
  const [sharedWorldEnabled, setSharedWorldEnabled] = useState(true);
  const [privacyMode, setPrivacyMode] = useState<PrivacyMode>("unlisted");
  const [pinCode, setPinCode] = useState("");

  // Media helpers
  const [uploadingPhoto, setUploadingPhoto] = useState(false);
  const [recordingMic, setRecordingMic] = useState(false);
  const [recordSeconds, setRecordSeconds] = useState(0);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const recordTimerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const [errorMsg, setErrorMsg] = useState("");
  const [publishedWorld, setPublishedWorld] = useState<MemoryWorld | null>(null);
  const [copiedShare, setCopiedShare] = useState(false);

  // Sync slot 3D hotspot coordinates whenever user switches map theme in Step 1
  const handleChangeMap = (nextMap: LifeMapId) => {
    setMapId(nextMap);
    const nextTheme = MAP_THEMES[nextMap];
    setSlots((prev) =>
      nextTheme.hotspotTemplates.map((tpl, idx) => {
        const existing = prev[idx];
        return {
          id: existing?.id ?? `draft-slot-${idx}`,
          slotIndex: idx,
          hotspotLabel: tpl.hotspotLabel,
          title: existing?.title ?? `Kenangan ${idx + 1}`,
          story: existing?.story ?? "",
          dateLabel: existing?.dateLabel ?? "Hari Istimewa",
          authorName: existing?.authorName || creatorName || "Aku",
          imageUrl: existing?.imageUrl ?? PRESET_ART_LIST[idx % PRESET_ART_LIST.length].url,
          voiceNoteUrl: existing?.voiceNoteUrl,
          voiceNoteLabel: existing?.voiceNoteLabel,
          position: tpl.position,
          rotationY: tpl.rotationY,
          cameraPos: tpl.cameraPos,
          cameraTarget: tpl.cameraTarget,
        };
      })
    );
    setFocusTarget({ kind: "overview" });
    cozyAudio.playFoley("click");
  };

  // Smart Auto-Decorator: batch upload up to 4 photos into all frames automatically
  const handleBatchAutoDecorate = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files ?? []).slice(0, 4);
    if (files.length === 0) return;
    setUploadingPhoto(true);
    setErrorMsg("");
    try {
      const compressedList = await Promise.all(files.map((f) => compressImageClient(f)));
      setSlots((prev) =>
        prev.map((slot, idx) => {
          const item = compressedList[idx];
          if (!item) return slot;
          const rawName = files[idx].name.replace(/\.[^.]+$/, "").replace(/[-_]+/g, " ");
          return {
            ...slot,
            imageUrl: item.dataUrl,
            title:
              rawName.length > 2 && rawName.length < 40
                ? rawName.charAt(0).toUpperCase() + rawName.slice(1)
                : slot.title,
          };
        })
      );
      cozyAudio.playFoley("chime");
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "Gagal menata foto otomatis.");
    } finally {
      setUploadingPhoto(false);
    }
  };

  const handleSingleSlotPhoto = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingPhoto(true);
    setErrorMsg("");
    try {
      const compressed = await compressImageClient(file);
      setSlots((prev) =>
        prev.map((s, idx) =>
          idx === activeSlotIdx ? { ...s, imageUrl: compressed.dataUrl } : s
        )
      );
      cozyAudio.playFoley("paper");
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "Gagal mengunggah foto.");
    } finally {
      setUploadingPhoto(false);
    }
  };

  const stopMicRecording = () => {
    if (recordTimerRef.current) {
      clearInterval(recordTimerRef.current);
      recordTimerRef.current = null;
    }
    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== "inactive") {
      mediaRecorderRef.current.stop();
    }
    setRecordingMic(false);
  };

  const startMicRecording = async () => {
    setErrorMsg("");
    if (
      typeof navigator === "undefined" ||
      !navigator.mediaDevices?.getUserMedia ||
      typeof window.MediaRecorder === "undefined"
    ) {
      // Fallback: attach warm music-box voice greeting note so user isn't blocked on devices without mic
      setSlots((prev) =>
        prev.map((s, idx) =>
          idx === activeSlotIdx
            ? { ...s, voiceNoteLabel: "Pesan nada hangat terlampir" }
            : s
        )
      );
      setErrorMsg(
        "Browser ini tidak mengizinkan mikrofon langsung; nada kotak musik hangat otomatis dilampirkan pada bingkai ini."
      );
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const recorder = new MediaRecorder(stream);
      const chunks: BlobPart[] = [];
      mediaRecorderRef.current = recorder;
      setRecordSeconds(0);
      setRecordingMic(true);

      recorder.ondataavailable = (ev) => {
        if (ev.data.size > 0) chunks.push(ev.data);
      };
      recorder.onstop = () => {
        stream.getTracks().forEach((t) => t.stop());
        const blob = new Blob(chunks, { type: recorder.mimeType || "audio/webm" });
        const reader = new FileReader();
        reader.onloadend = () => {
          const base64Audio = String(reader.result);
          setSlots((prev) =>
            prev.map((s, idx) =>
              idx === activeSlotIdx
                ? {
                    ...s,
                    voiceNoteUrl: base64Audio,
                    voiceNoteLabel: `Rekaman suara asli (${Math.max(1, recordSeconds)} dtk)`,
                  }
                : s
            )
          );
        };
        reader.readAsDataURL(blob);
      };

      recorder.start();
      recordTimerRef.current = setInterval(() => {
        setRecordSeconds((sec) => {
          if (sec >= 19) {
            stopMicRecording();
            return 20;
          }
          return sec + 1;
        });
      }, 1000);
    } catch {
      setSlots((prev) =>
        prev.map((s, idx) =>
          idx === activeSlotIdx
            ? { ...s, voiceNoteLabel: "Pesan nada hangat terlampir" }
            : s
        )
      );
      setErrorMsg(
        "Akses mikrofon ditolak perangkat; kami melampirkan nada kotak musik hangat sebagai gantinya."
      );
    }
  };

  useEffect(() => {
    return () => {
      stopMicRecording();
      cozyAudio.stopAmbience();
    };
  }, []);

  const draftWorld: MemoryWorld = useMemo(() => {
    const parsedUnlock = Date.parse(capsuleUnlockLocal);
    const unlockIso = Number.isNaN(parsedUnlock)
      ? new Date(Date.now() + 86400000 * 30).toISOString()
      : new Date(parsedUnlock).toISOString();

    return {
      id: "draft-preview",
      slug: "draft-preview",
      title: title.trim() || "Pulau Kenangan Baru",
      subtitle: subtitle.trim() || MAP_THEMES[mapId].tagline,
      creatorName: creatorName.trim() || "Sahabat",
      mapId,
      passTier: MAP_THEMES[mapId].recommendedPass,
      privacyMode,
      pinCode: privacyMode === "pin_locked" ? sanitizePinCode(pinCode) : undefined,
      giftWrapEnabled,
      sharedWorldEnabled,
      melodyId,
      candlesLit: mapId === "birthday-bakery",
      memories: slots.map((s) => ({
        ...s,
        authorName: s.authorName || creatorName.trim() || "Sahabat",
      })),
      timeCapsule: {
        enabled: capsuleEnabled,
        unlockAtIso: unlockIso,
        recipientName: capsuleRecipient.trim() || "Masa Depan",
        sealedHint: capsuleHint.trim() || "Kapsul waktu rahasia",
        secretLetter: capsuleSecret.trim() || "Semoga selalu bahagia.",
      },
      portal: {
        enabled: portalEnabled,
        targetWorldId: portalTargetId,
        portalLabel: portalLabel.trim() || "Menuju Pulau Berikutnya",
      },
      lanterns: [
        {
          id: "preview-lantern",
          senderName: creatorName.trim() || "Pemilik",
          message: "Selamat datang di pulau kenangan ini!",
          createdAt: "Hari ini",
          colorHex: "#F2C96B",
        },
      ],
      collaborators: [
        {
          id: "owner-collab",
          name: creatorName.trim() || "Pemilik",
          coatColor: MAP_THEMES[mapId].palette.accent,
          role: "Pemilik",
        },
      ],
      createdAt: new Date().toISOString(),
    };
  }, [
    title,
    subtitle,
    creatorName,
    mapId,
    privacyMode,
    pinCode,
    giftWrapEnabled,
    sharedWorldEnabled,
    melodyId,
    slots,
    capsuleEnabled,
    capsuleUnlockLocal,
    capsuleRecipient,
    capsuleHint,
    capsuleSecret,
    portalEnabled,
    portalTargetId,
    portalLabel,
  ]);

  const handlePublish = () => {
    setErrorMsg("");
    if (!title.trim()) {
      setErrorMsg("Berikan judul untuk pulaumu terlebih dahulu pada Langkah 1.");
      setStep(1);
      return;
    }
    const cleanPin = sanitizePinCode(pinCode);
    if (privacyMode === "pin_locked" && cleanPin.length < 4) {
      setErrorMsg("Untuk mengunci pulau dengan PIN, masukkan minimal 4 angka (misal 1402).");
      return;
    }

    const slugBase = title
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "")
      .slice(0, 28);
    const uniqueId = `${slugBase || "pulau"}-${Date.now().toString(36).slice(-4)}`;

    const finalWorld: MemoryWorld = {
      ...draftWorld,
      id: uniqueId,
      slug: uniqueId,
    };

    saveWorld(finalWorld);
    cozyAudio.playFoley("chime");
    setPublishedWorld(finalWorld);
  };

  const activeSlot = slots[activeSlotIdx] ?? slots[0];
  const availablePortalWorlds = useMemo(() => {
    void userWorlds;
    return getAllWorlds();
  }, [getAllWorlds, userWorlds]);

  if (publishedWorld) {
    const { token } = serializeWorldForUrl(publishedWorld);
    const sharePath = `/world?id=${encodeURIComponent(publishedWorld.id)}&s=${token}`;

    return (
      <main className="min-h-screen bg-[#FBF9F3] flex items-center justify-center p-4 sm:p-6">
        <div className="mv-paper-sheet max-w-lg w-full p-6 sm:p-8 text-center space-y-5">
          <span className="w-14 h-14 mx-auto rounded-2xl bg-[#EEF4EC] border border-[#BBDCC6] text-[#377557] flex items-center justify-center">
            <CheckBadgeIcon size={28} />
          </span>
          <div className="space-y-1.5">
            <p className="text-xs font-semibold text-[#4E9A76]">Pulau 3D Berhasil Diterbitkan</p>
            <h1 className="font-display text-2xl sm:text-3xl font-semibold text-[#2A2730]">
              {publishedWorld.title}
            </h1>
            <p className="text-sm text-[#655E6E]">
              Dunia kenanganmu sudah siap dikunjungi dan dibagikan lewat WhatsApp atau Instagram tanpa perlu mengunduh aplikasi.
            </p>
          </div>

          <div className="mv-stamp-card p-4 text-left space-y-2 text-xs text-[#4A4453]">
            <div className="flex justify-between">
              <span className="text-[#7A7384]">Tema Pulau:</span>
              <strong className="text-[#2A2730]">{MAP_THEMES[publishedWorld.mapId].name}</strong>
            </div>
            <div className="flex justify-between">
              <span className="text-[#7A7384]">Mode Kado Kejutan:</span>
              <strong className="text-[#2A2730]">
                {publishedWorld.giftWrapEnabled ? "Aktif (Kotak Kado Berpita)" : "Langsung Terbuka"}
              </strong>
            </div>
            <div className="flex justify-between">
              <span className="text-[#7A7384]">Keamanan Akses:</span>
              <strong className="text-[#2A2730]">
                {publishedWorld.privacyMode === "pin_locked"
                  ? `Terkunci PIN (${publishedWorld.pinCode})`
                  : "Tautan Pribadi (Unlisted)"}
              </strong>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row gap-3 pt-1">
            <button
              type="button"
              onClick={async () => {
                const origin = window.location.origin;
                const basePrefix = window.location.pathname.startsWith("/MemoryVerse")
                  ? "/MemoryVerse"
                  : "";
                const fullUrl = `${origin}${basePrefix}${sharePath}`;
                try {
                  await navigator.clipboard.writeText(fullUrl);
                  setCopiedShare(true);
                } catch {
                  window.prompt("Salin tautan pulaumu:", fullUrl);
                }
              }}
              className="mv-btn-secondary flex-1 py-2.5 px-4 text-sm"
            >
              <ShareLinkIcon size={16} />
              <span>{copiedShare ? "Tautan Tersalin!" : "Salin Tautan WhatsApp"}</span>
            </button>

            <button
              type="button"
              onClick={() => router.push(sharePath)}
              className="mv-btn-primary flex-1 py-2.5 px-4 text-sm"
            >
              <span>Masuk ke Pulau 3D</span>
              <ChevronRightIcon size={16} />
            </button>
          </div>

          <button
            type="button"
            onClick={() => setPublishedWorld(null)}
            className="text-xs text-[#686272] hover:underline cursor-pointer"
          >
            Kembali mengedit pulau ini
          </button>
        </div>
      </main>
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-[#FBF9F3]">
      {/* Builder Top Header */}
      <header className="border-b border-[#E5DDD0] bg-[#FFFDF9] px-4 sm:px-6 h-15 flex items-center justify-between gap-3">
        <Link href="/" className="flex items-center gap-2">
          <IslandLogoIcon size={22} />
          <span className="font-display text-lg font-semibold text-[#2A2730]">MemoryVerse</span>
          <span className="hidden sm:inline text-xs text-[#7A7384] border-l border-[#E5DDD0] pl-2.5 ml-1">
            Meja Rakit Pulau (3 Langkah Mudah)
          </span>
        </Link>

        {/* Step Indicator */}
        <div className="flex items-center gap-1.5 text-xs font-semibold">
          {[
            { num: 1 as const, label: "1. Pilih Pulau" },
            { num: 2 as const, label: "2. Tempel Foto" },
            { num: 3 as const, label: "3. Kapsul & Kado" },
          ].map((item) => (
            <button
              key={item.num}
              type="button"
              onClick={() => {
                setStep(item.num);
                setFocusTarget(
                  item.num === 2 ? { kind: "slot", slotIndex: activeSlotIdx } : { kind: "overview" }
                );
              }}
              className={`px-3 py-1.5 rounded-full border transition-colors cursor-pointer ${
                step === item.num
                  ? "bg-[#2A2730] text-[#FAF6F0] border-[#2A2730]"
                  : "bg-[#FBF9F3] text-[#655E6E] border-[#E5DDD0] hover:text-[#2A2730]"
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>
      </header>

      {/* Main Split Workspace */}
      <div className="flex-1 grid grid-cols-1 lg:grid-cols-12 max-w-7xl w-full mx-auto p-4 sm:p-6 gap-6">
        {/* Left: Tactile Step Form */}
        <section className="lg:col-span-5 mv-paper-sheet p-5 sm:p-6 flex flex-col justify-between order-2 lg:order-1">
          <div className="space-y-5">
            {step === 1 && (
              <>
                <div>
                  <h1 className="font-display text-2xl font-semibold text-[#2A2730]">
                    Pilih pulau sesuai babak hidupmu
                  </h1>
                  <p className="text-xs text-[#655E6E] mt-1">
                    Tidak perlu mengatur objek tiga dimensi secara rumit. Pilih suasana pulau, lalu beri judul cerita.
                  </p>
                </div>

                {/* Smart Auto-Decorator */}
                <div className="mv-stamp-card p-3.5 bg-[#FDFBF6] flex items-center justify-between gap-3">
                  <div className="text-xs">
                    <strong className="block text-[#2A2730]">
                      Penata Otomatis (Hemat Waktu)
                    </strong>
                    <span className="text-[#686272]">
                      Pilih hingga 4 foto sekaligus dari HP—otomatis masuk ke semua bingkai pulau!
                    </span>
                  </div>
                  <label className="mv-btn-secondary px-3 py-1.5 text-xs shrink-0">
                    <PlusFrameIcon size={14} />
                    <span>{uploadingPhoto ? "Menata..." : "Pilih Foto"}</span>
                    <input
                      type="file"
                      accept="image/*"
                      multiple
                      onChange={handleBatchAutoDecorate}
                      className="hidden"
                    />
                  </label>
                </div>

                <div className="space-y-2">
                  <label className="block text-xs font-semibold text-[#4A4453]">
                    Tema Pulau Kehidupan
                  </label>
                  <div className="grid grid-cols-1 gap-2 max-h-56 overflow-y-auto pr-1">
                    {LIFE_MAP_LIST.map((m) => (
                      <button
                        key={m.id}
                        type="button"
                        onClick={() => handleChangeMap(m.id)}
                        className={`text-left p-3 rounded-2xl border transition-all cursor-pointer flex items-center justify-between gap-3 ${
                          mapId === m.id
                            ? "bg-[#FBEEF1] border-[#D85A7F] shadow-[0_2px_0_0_#D85A7F]"
                            : "bg-[#FBF9F3] border-[#E5DDD0] hover:bg-[#F4EFE4]"
                        }`}
                      >
                        <div>
                          <div className="font-display text-sm font-semibold text-[#2A2730]">
                            {m.name}{" "}
                            <span className="font-sans font-normal text-xs text-[#686272]">
                              ({m.periodLabel})
                            </span>
                          </div>
                          <p className="text-[11px] text-[#655E6E] mt-0.5 line-clamp-1">
                            {m.tagline}
                          </p>
                        </div>
                        <span
                          className="w-5 h-5 rounded-full shrink-0 border border-[#2A2730]/20"
                          style={{ backgroundColor: m.palette.grassTop }}
                        />
                      </button>
                    ))}
                  </div>
                </div>

                <div className="space-y-3">
                  <div>
                    <label className="block text-xs font-semibold text-[#4A4453] mb-1">
                      Judul Dunia Kenangan
                    </label>
                    <input
                      type="text"
                      value={title}
                      onChange={(e) => setTitle(e.target.value)}
                      placeholder="Contoh: Kejutan Ulang Tahun Ke-25 Dinda"
                      maxLength={80}
                      className="w-full rounded-xl border border-[#D8CEBE] bg-[#FBF9F3] px-3.5 py-2 text-sm focus:outline-none focus:border-[#D85A7F]"
                    />
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-semibold text-[#4A4453] mb-1">
                        Nama Pembuat / Pengirim
                      </label>
                      <input
                        type="text"
                        value={creatorName}
                        onChange={(e) => setCreatorName(e.target.value)}
                        maxLength={50}
                        className="w-full rounded-xl border border-[#D8CEBE] bg-[#FBF9F3] px-3.5 py-2 text-sm focus:outline-none focus:border-[#D85A7F]"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-[#4A4453] mb-1">
                        Lagu Kotak Musik
                      </label>
                      <select
                        value={melodyId}
                        onChange={(e) => {
                          const next = e.target.value as MelodyId;
                          setMelodyId(next);
                          cozyAudio.startAmbience(next);
                        }}
                        className="w-full rounded-xl border border-[#D8CEBE] bg-[#FBF9F3] px-3 py-2 text-sm focus:outline-none focus:border-[#D85A7F]"
                      >
                        <option value="music-box-dawn">Embun Pagi (Ceria)</option>
                        <option value="meadow-waltz">Senja Taman (Romantis)</option>
                        <option value="campus-rain">Rintik Sore (Nostalgia)</option>
                        <option value="chapel-breeze">Lonceng Harapan (Syahdu)</option>
                      </select>
                    </div>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#4A4453] mb-1">
                      Kalimat Sambutan Singkat
                    </label>
                    <input
                      type="text"
                      value={subtitle}
                      onChange={(e) => setSubtitle(e.target.value)}
                      maxLength={140}
                      className="w-full rounded-xl border border-[#D8CEBE] bg-[#FBF9F3] px-3.5 py-2 text-sm focus:outline-none focus:border-[#D85A7F]"
                    />
                  </div>
                </div>
              </>
            )}

            {step === 2 && activeSlot && (
              <>
                <div>
                  <h2 className="font-display text-2xl font-semibold text-[#2A2730]">
                    Tempel foto & cerita di setiap sudut
                  </h2>
                  <p className="text-xs text-[#655E6E] mt-1">
                    Ketuk nomor bingkai di bawah. Kamera di samping otomatis menyorot letak bingkai tersebut di pulau.
                  </p>
                </div>

                {/* Slot selector pills */}
                <div className="grid grid-cols-4 gap-2">
                  {slots.map((s, idx) => (
                    <button
                      key={s.id}
                      type="button"
                      onClick={() => {
                        setActiveSlotIdx(idx);
                        setFocusTarget({ kind: "slot", slotIndex: idx });
                        cozyAudio.playFoley("paper");
                      }}
                      className={`py-2 px-2 rounded-xl border text-xs font-semibold cursor-pointer ${
                        activeSlotIdx === idx
                          ? "bg-[#D85A7F] text-white border-[#9E3353]"
                          : "bg-[#FBF9F3] text-[#4A4453] border-[#E5DDD0]"
                      }`}
                    >
                      Bingkai #{idx + 1}
                    </button>
                  ))}
                </div>

                <div className="space-y-3">
                  <div className="flex items-center gap-3 p-3 rounded-2xl border border-[#E5DDD0] bg-[#FBF9F3]">
                    <img
                      src={activeSlot.imageUrl}
                      alt={activeSlot.title}
                      className="w-16 h-14 rounded-lg object-cover border border-[#D8CEBE] shrink-0"
                    />
                    <div className="flex-1 min-w-0">
                      <p className="text-xs font-semibold text-[#2A2730] truncate">
                        Lokasi: {activeSlot.hotspotLabel}
                      </p>
                      <label className="inline-flex items-center gap-1.5 mt-1.5 mv-btn-secondary px-3 py-1 text-xs">
                        <PolaroidIcon size={14} />
                        <span>{uploadingPhoto ? "Memproses..." : "Unggah Foto dari HP"}</span>
                        <input
                          type="file"
                          accept="image/*"
                          onChange={handleSingleSlotPhoto}
                          className="hidden"
                        />
                      </label>
                    </div>
                  </div>

                  {/* Quick gouache artwork picker if user has no photo handy */}
                  <div>
                    <span className="block text-[11px] text-[#7A7384] mb-1">
                      Atau pakai ilustrasi buku cerita:
                    </span>
                    <div className="flex flex-wrap gap-1.5">
                      {PRESET_ART_LIST.map((art) => (
                        <button
                          key={art.label}
                          type="button"
                          onClick={() =>
                            setSlots((prev) =>
                              prev.map((s, i) =>
                                i === activeSlotIdx ? { ...s, imageUrl: art.url } : s
                              )
                            )
                          }
                          className="px-2.5 py-1 rounded-full text-[11px] bg-[#F4EFE4] hover:bg-[#EAE2D3] text-[#4A4453] cursor-pointer"
                        >
                          {art.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-2.5">
                    <div>
                      <label className="block text-xs font-semibold text-[#4A4453] mb-1">
                        Judul Momen
                      </label>
                      <input
                        type="text"
                        value={activeSlot.title}
                        onChange={(e) => {
                          const val = e.target.value;
                          setSlots((prev) =>
                            prev.map((s, i) => (i === activeSlotIdx ? { ...s, title: val } : s))
                          );
                        }}
                        maxLength={70}
                        className="w-full rounded-xl border border-[#D8CEBE] bg-[#FBF9F3] px-3 py-2 text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-[#4A4453] mb-1">
                        Tanggal Kenangan
                      </label>
                      <input
                        type="text"
                        value={activeSlot.dateLabel}
                        onChange={(e) => {
                          const val = e.target.value;
                          setSlots((prev) =>
                            prev.map((s, i) => (i === activeSlotIdx ? { ...s, dateLabel: val } : s))
                          );
                        }}
                        placeholder="Misal: 14 Februari 2025"
                        maxLength={35}
                        className="w-full rounded-xl border border-[#D8CEBE] bg-[#FBF9F3] px-3 py-2 text-sm"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-[#4A4453] mb-1">
                      Cerita Hangat
                    </label>
                    <textarea
                      rows={3}
                      value={activeSlot.story}
                      onChange={(e) => {
                        const val = e.target.value;
                        setSlots((prev) =>
                          prev.map((s, i) => (i === activeSlotIdx ? { ...s, story: val } : s))
                        );
                      }}
                      maxLength={380}
                      className="w-full rounded-xl border border-[#D8CEBE] bg-[#FBF9F3] px-3 py-2 text-sm"
                    />
                  </div>

                  {/* Voice-Attached Memory Recorder */}
                  <div className="flex items-center justify-between gap-2 p-3 rounded-xl border border-[#E5DDD0] bg-[#FBF9F3]">
                    <div className="flex items-center gap-2 text-xs">
                      <CassetteIcon size={16} className="text-[#D85A7F]" />
                      <span className="text-[#3D3846] font-medium">
                        {activeSlot.voiceNoteLabel || "Rekam suara cerita (opsional)"}
                      </span>
                    </div>
                    {recordingMic ? (
                      <button
                        type="button"
                        onClick={stopMicRecording}
                        className="mv-btn-primary px-3 py-1 text-xs"
                      >
                        Selesai ({recordSeconds} dtk)
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={startMicRecording}
                        className="mv-btn-secondary px-3 py-1 text-xs"
                      >
                        <MicRecordIcon size={14} />
                        <span>Rekam Suara</span>
                      </button>
                    )}
                  </div>
                </div>
              </>
            )}

            {step === 3 && (
              <>
                <div>
                  <h2 className="font-display text-2xl font-semibold text-[#2A2730]">
                    Kapsul waktu, portal & bungkus kado
                  </h2>
                  <p className="text-xs text-[#655E6E] mt-1">
                    Tambahkan kejutan yang membuat pulaumu terasa hidup saat dibuka orang tersayang.
                  </p>
                </div>

                {/* Time Capsule Config */}
                <div className="p-3.5 rounded-2xl border border-[#E5DDD0] bg-[#FBF9F3] space-y-2.5">
                  <label className="flex items-center justify-between cursor-pointer">
                    <span className="flex items-center gap-2 text-xs font-semibold text-[#2A2730]">
                      <TimeCapsuleIcon size={16} className="text-[#B88428]" />
                      <span>Aktifkan Time Capsule (Surat Terkunci Waktu)</span>
                    </span>
                    <input
                      type="checkbox"
                      checked={capsuleEnabled}
                      onChange={(e) => {
                        setCapsuleEnabled(e.target.checked);
                        if (e.target.checked) setFocusTarget({ kind: "capsule" });
                      }}
                      className="accent-[#D85A7F]"
                    />
                  </label>
                  {capsuleEnabled && (
                    <div className="space-y-2 pt-1">
                      <div className="grid grid-cols-2 gap-2">
                        <div>
                          <label className="block text-[11px] font-semibold text-[#655E6E] mb-0.5">
                            Tanggal & Jam Buka
                          </label>
                          <input
                            type="datetime-local"
                            value={capsuleUnlockLocal}
                            onChange={(e) => setCapsuleUnlockLocal(e.target.value)}
                            className="w-full rounded-lg border border-[#D8CEBE] bg-white px-2.5 py-1.5 text-xs"
                          />
                        </div>
                        <div>
                          <label className="block text-[11px] font-semibold text-[#655E6E] mb-0.5">
                            Untuk Siapa
                          </label>
                          <input
                            type="text"
                            value={capsuleRecipient}
                            onChange={(e) => setCapsuleRecipient(e.target.value)}
                            maxLength={50}
                            className="w-full rounded-lg border border-[#D8CEBE] bg-white px-2.5 py-1.5 text-xs"
                          />
                        </div>
                      </div>
                      <textarea
                        rows={2}
                        value={capsuleSecret}
                        onChange={(e) => setCapsuleSecret(e.target.value)}
                        placeholder="Isi surat rahasia yang baru muncul setelah tanggal di atas tercapai..."
                        maxLength={450}
                        className="w-full rounded-lg border border-[#D8CEBE] bg-white px-2.5 py-1.5 text-xs"
                      />
                    </div>
                  )}
                </div>

                {/* Memory Portal Config */}
                <div className="p-3.5 rounded-2xl border border-[#E5DDD0] bg-[#FBF9F3] space-y-2.5">
                  <label className="flex items-center justify-between cursor-pointer">
                    <span className="flex items-center gap-2 text-xs font-semibold text-[#2A2730]">
                      <PortalArchIcon size={16} className="text-[#4E9A76]" />
                      <span>Hubungkan Memory Portal ke Babak Hidup Lain</span>
                    </span>
                    <input
                      type="checkbox"
                      checked={portalEnabled}
                      onChange={(e) => setPortalEnabled(e.target.checked)}
                      className="accent-[#D85A7F]"
                    />
                  </label>
                  {portalEnabled && (
                    <div className="grid grid-cols-2 gap-2 pt-1">
                      <div>
                        <label className="block text-[11px] font-semibold text-[#655E6E] mb-0.5">
                          Pulau Tujuan Portal
                        </label>
                        <select
                          value={portalTargetId}
                          onChange={(e) => setPortalTargetId(e.target.value)}
                          className="w-full rounded-lg border border-[#D8CEBE] bg-white px-2 py-1.5 text-xs"
                        >
                          {availablePortalWorlds.map((w) => (
                            <option key={w.id} value={w.id}>
                              {w.title}
                            </option>
                          ))}
                        </select>
                      </div>
                      <div>
                        <label className="block text-[11px] font-semibold text-[#655E6E] mb-0.5">
                          Tulisan di Atas Gerbang
                        </label>
                        <input
                          type="text"
                          value={portalLabel}
                          onChange={(e) => setPortalLabel(e.target.value)}
                          maxLength={45}
                          className="w-full rounded-lg border border-[#D8CEBE] bg-white px-2.5 py-1.5 text-xs"
                        />
                      </div>
                    </div>
                  )}
                </div>

                {/* Gift Wrap, Shared World & PIN Privacy */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  <label className="flex items-center gap-2.5 p-3 rounded-xl border border-[#E5DDD0] bg-[#FBF9F3] cursor-pointer">
                    <input
                      type="checkbox"
                      checked={giftWrapEnabled}
                      onChange={(e) => setGiftWrapEnabled(e.target.checked)}
                      className="accent-[#D85A7F]"
                    />
                    <span className="text-xs font-medium text-[#2A2730] flex items-center gap-1.5">
                      <GiftBoxIcon size={15} className="text-[#D85A7F]" />
                      <span>Bungkus Kotak Kado</span>
                    </span>
                  </label>

                  <label className="flex items-center gap-2.5 p-3 rounded-xl border border-[#E5DDD0] bg-[#FBF9F3] cursor-pointer">
                    <input
                      type="checkbox"
                      checked={sharedWorldEnabled}
                      onChange={(e) => setSharedWorldEnabled(e.target.checked)}
                      className="accent-[#D85A7F]"
                    />
                    <span className="text-xs font-medium text-[#2A2730] flex items-center gap-1.5">
                      <SharedUsersIcon size={15} className="text-[#4E9A76]" />
                      <span>Shared World Bersama</span>
                    </span>
                  </label>
                </div>

                <div className="p-3.5 rounded-2xl border border-[#E5DDD0] bg-[#FBF9F3] space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <span className="flex items-center gap-1.5 text-xs font-semibold text-[#2A2730]">
                      <LockKeyIcon size={15} />
                      <span>Pengaturan Privasi Pulau</span>
                    </span>
                    <select
                      value={privacyMode}
                      onChange={(e) => setPrivacyMode(e.target.value as PrivacyMode)}
                      className="rounded-lg border border-[#D8CEBE] bg-white px-2.5 py-1 text-xs"
                    >
                      <option value="unlisted">Hanya Pemilik Link</option>
                      <option value="pin_locked">Kunci dengan PIN Angka</option>
                      <option value="public">Tampil di Galeri Publik</option>
                    </select>
                  </div>
                  {privacyMode === "pin_locked" && (
                    <input
                      type="text"
                      inputMode="numeric"
                      value={pinCode}
                      onChange={(e) => setPinCode(sanitizePinCode(e.target.value))}
                      placeholder="Buat PIN 4–6 angka (contoh: 1402)"
                      maxLength={6}
                      className="w-full rounded-lg border border-[#D8CEBE] bg-white px-3 py-1.5 text-xs tracking-widest font-semibold"
                    />
                  )}
                </div>
              </>
            )}

            {errorMsg && (
              <div className="rounded-xl bg-[#FBEEF1] border border-[#F0C4D1] px-3.5 py-2.5 text-xs text-[#9E3353] font-medium">
                {errorMsg}
              </div>
            )}
          </div>

          {/* Step Navigation Footer */}
          <div className="flex items-center justify-between gap-3 pt-5 mt-5 border-t border-[#ECE5D8]">
            {step > 1 ? (
              <button
                type="button"
                onClick={() => {
                  const prevStep = (step - 1) as 1 | 2;
                  setStep(prevStep);
                  setFocusTarget(
                    prevStep === 2
                      ? { kind: "slot", slotIndex: activeSlotIdx }
                      : { kind: "overview" }
                  );
                }}
                className="mv-btn-secondary px-4 py-2 text-xs"
              >
                <ChevronLeftIcon size={15} />
                <span>Kembali</span>
              </button>
            ) : (
              <Link href="/" className="mv-btn-secondary px-4 py-2 text-xs">
                Batal
              </Link>
            )}

            {step < 3 ? (
              <button
                type="button"
                onClick={() => {
                  const nextStep = (step + 1) as 2 | 3;
                  setStep(nextStep);
                  setFocusTarget(
                    nextStep === 2
                      ? { kind: "slot", slotIndex: activeSlotIdx }
                      : { kind: "overview" }
                  );
                }}
                className="mv-btn-primary px-5 py-2 text-xs"
              >
                <span>Lanjut Langkah {step + 1}</span>
                <ChevronRightIcon size={15} />
              </button>
            ) : (
              <button
                type="button"
                onClick={handlePublish}
                className="mv-btn-primary px-6 py-2.5 text-sm"
              >
                <CheckBadgeIcon size={17} />
                <span>Terbitkan & Bagikan Dunia</span>
              </button>
            )}
          </div>
        </section>

        {/* Right: Live Interactive 3D Diorama Preview */}
        <section className="lg:col-span-7 h-[360px] sm:h-[460px] lg:h-auto min-h-[360px] mv-paper-sheet overflow-hidden relative order-1 lg:order-2 flex flex-col">
          <div className="absolute top-3 left-3 right-3 z-10 flex items-center justify-between pointer-events-none">
            <span className="bg-[#FFFDF9]/92 border border-[#E2D9C8] rounded-full px-3 py-1 text-xs font-semibold text-[#2A2730]">
              Pratinjau Langsung: {MAP_THEMES[mapId].name}
            </span>
            <button
              type="button"
              onClick={() => setFocusTarget({ kind: "overview" })}
              className="pointer-events-auto mv-btn-secondary px-3 py-1 text-[11px]"
            >
              Pandangan Penuh
            </button>
          </div>

          <div className="flex-1 w-full h-full">
            <DioramaCanvas
              world={draftWorld}
              selectedSlotIndex={step === 2 ? activeSlotIdx : null}
              focusTarget={focusTarget}
              autoRotateIdle={step !== 2}
              onSelectSlot={(idx) => {
                setActiveSlotIdx(idx);
                setStep(2);
                setFocusTarget({ kind: "slot", slotIndex: idx });
              }}
              onSelectCapsule={() => {
                setStep(3);
                setFocusTarget({ kind: "capsule" });
              }}
              onTraversePortal={() => {
                setStep(3);
              }}
              onToggleCassette={() => {
                cozyAudio.playVoiceNote(activeSlot?.voiceNoteUrl);
              }}
            />
          </div>
        </section>
      </div>
    </div>
  );
}

export default function CreateWorldPage() {
  return (
    <Suspense
      fallback={
        <main className="min-h-screen flex items-center justify-center bg-[#FBF9F3] p-6">
          <p className="font-display text-lg text-[#554E5E]">Menyiapkan meja rakit pulau...</p>
        </main>
      }
    >
      <CreateWizardInner />
    </Suspense>
  );
}
