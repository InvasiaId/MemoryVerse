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
  CloseCrossIcon,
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
  AvatarAccessoryId,
  CharacterCustomization,
  DEFAULT_AVATAR,
  DecorPropId,
  HairStyleId,
  LifeMapId,
  LightingMood,
  MelodyId,
  MemorySlot,
  MemoryWorld,
  PrivacyMode,
  ViewDimensionMode,
} from "@/types/memory";

const PRESET_ART_LIST = [
  { label: "Jembatan Sakura", url: ILLUSTRATED_POLAROIDS.sakuraBridge },
  { label: "Kue Ulang Tahun", url: ILLUSTRATED_POLAROIDS.birthdayCake },
  { label: "Kelas Sore", url: ILLUSTRATED_POLAROIDS.classroomDesk },
  { label: "Meja Belajar Malam", url: ILLUSTRATED_POLAROIDS.campusDeskNight },
  { label: "Halte Hujan", url: ILLUSTRATED_POLAROIDS.rainyStop },
  { label: "Altar Taman", url: ILLUSTRATED_POLAROIDS.weddingArch },
];

const DECOR_OPTIONS: Array<{ id: DecorPropId; label: string }> = [
  { id: "sleeping-cat", label: "Kucing Tidur" },
  { id: "acoustic-guitar", label: "Gitar Akustik" },
  { id: "star-telescope", label: "Teleskop Bintang" },
  { id: "tea-picnic", label: "Piknik Teh" },
  { id: "flower-vase", label: "Vas Bunga" },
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
    "Semoga cerita baik kita terus bertambah di dunia-dunia berikutnya.",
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
    mountStyle: tpl.mountStyle,
    position: tpl.position,
    rotationY: tpl.rotationY,
    cameraPos: tpl.cameraPos,
    cameraTarget: tpl.cameraTarget,
  }));
}

const COAT_SWATCHES = ["#D85A7F", "#4E9A76", "#5B8FB9", "#E06D53", "#8B6BB7", "#C68B59"];
const HAIR_SWATCHES = ["#4A3228", "#221E24", "#8A563C", "#C98B56", "#7A4964"];
const SKIN_SWATCHES = ["#FCE0CE", "#F5CCA8", "#DFA87D", "#B87D56"];

function CreateWizardInner() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const hydrate = useMemoryStore((s) => s.hydrate);
  const hydrated = useMemoryStore((s) => s.hydrated);
  const getAllWorlds = useMemoryStore((s) => s.getAllWorlds);
  const getWorldById = useMemoryStore((s) => s.getWorldById);
  const fetchServerWorld = useMemoryStore((s) => s.fetchServerWorld);
  const verifyServerPin = useMemoryStore((s) => s.verifyServerPin);
  const saveWorld = useMemoryStore((s) => s.saveWorld);
  const userWorlds = useMemoryStore((s) => s.userWorlds);

  useEffect(() => {
    hydrate();
  }, [hydrate]);

  const editIdParam = searchParams.get("edit");
  const initialTemplateParam = searchParams.get("template") as LifeMapId | null;
  const validInitialMap: LifeMapId =
    initialTemplateParam && MAP_THEMES[initialTemplateParam]
      ? initialTemplateParam
      : "campus-loft";

  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [editingWorldId, setEditingWorldId] = useState<string | null>(null);
  const [editRequiresPin, setEditRequiresPin] = useState(false);
  const [editPinInput, setEditPinInput] = useState("");
  const [editPinError, setEditPinError] = useState("");
  const [verifyingEditPin, setVerifyingEditPin] = useState(false);
  const [avatarPreviewSignal, setAvatarPreviewSignal] = useState(0);
  const [isDirty, setIsDirty] = useState(false);

  const [mapId, setMapId] = useState<LifeMapId>(validInitialMap);
  const [title, setTitle] = useState("Ruang Kenangan Kita");
  const [subtitle, setSubtitle] = useState(
    "Kumpulan foto, suara, dan cerita hangat yang tak ingin terlupa."
  );
  const [creatorName, setCreatorName] = useState("Nisa");
  const [lightingMood, setLightingMood] = useState<LightingMood>("morning");
  const [avatar, setAvatar] = useState<CharacterCustomization>({
    ...DEFAULT_AVATAR,
    coatColor: MAP_THEMES[validInitialMap].palette.accent,
  });
  const [decorProps, setDecorProps] = useState<DecorPropId[]>(["sleeping-cat"]);

  const [slots, setSlots] = useState<MemorySlot[]>(() =>
    createInitialSlots(validInitialMap, "Nisa")
  );
  const [activeSlotIdx, setActiveSlotIdx] = useState(0);
  const [focusTarget, setFocusTarget] = useState<CameraFocusTarget>({ kind: "overview" });
  const [previewMode, setPreviewMode] = useState<ViewDimensionMode>("2.5d");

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

  // Preserve existing guest lanterns & collaborators when editing a world
  const existingWorldRef = useRef<MemoryWorld | null>(null);

  useEffect(() => {
    if (editIdParam) {
      fetchServerWorld(editIdParam);
    }
  }, [editIdParam, fetchServerWorld]);

  // Load existing world if `?edit=<id>` is passed
  const loadedEditRef = useRef(false);
  useEffect(() => {
    void userWorlds;
    if (!hydrated || !editIdParam || loadedEditRef.current) return;
    const existing = getWorldById(editIdParam);
    if (!existing) return;
    loadedEditRef.current = true;
    existingWorldRef.current = existing;
    setEditingWorldId(existing.id);
    setMapId(existing.mapId);
    setTitle(existing.title);
    setSubtitle(existing.subtitle);
    setCreatorName(existing.creatorName);
    setLightingMood(existing.lightingMood ?? "morning");
    setAvatar(
      existing.avatar ?? {
        ...DEFAULT_AVATAR,
        coatColor: MAP_THEMES[existing.mapId].palette.accent,
      }
    );
    setDecorProps(existing.decorProps ?? []);
    setSlots(existing.memories);
    setCapsuleEnabled(existing.timeCapsule.enabled);
    setCapsuleUnlockLocal(existing.timeCapsule.unlockAtIso.slice(0, 16));
    setCapsuleRecipient(existing.timeCapsule.recipientName);
    setCapsuleHint(existing.timeCapsule.sealedHint);
    if (existing.timeCapsule.secretLetter) {
      setCapsuleSecret(existing.timeCapsule.secretLetter);
    }
    setPortalEnabled(existing.portal.enabled);
    setPortalTargetId(existing.portal.targetWorldId);
    setPortalLabel(existing.portal.portalLabel);
    setMelodyId(existing.melodyId);
    setGiftWrapEnabled(existing.giftWrapEnabled);
    setSharedWorldEnabled(existing.sharedWorldEnabled);
    setPrivacyMode(existing.privacyMode);
    setPinCode(existing.pinCode ?? "");
    if (existing.privacyMode === "pin_locked" && !existing.pinCode) {
      setEditRequiresPin(true);
    }
  }, [hydrated, editIdParam, getWorldById, userWorlds]);

  // Warn before closing tab with unsaved edits
  useEffect(() => {
    if (!isDirty) return;
    const onBeforeUnload = (e: BeforeUnloadEvent) => {
      e.preventDefault();
      e.returnValue = "";
    };
    window.addEventListener("beforeunload", onBeforeUnload);
    return () => window.removeEventListener("beforeunload", onBeforeUnload);
  }, [isDirty]);

  const [uploadingPhoto, setUploadingPhoto] = useState(false);
  const [recordingMic, setRecordingMic] = useState(false);
  const [recordSeconds, setRecordSeconds] = useState(0);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const recordTimerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const [errorMsg, setErrorMsg] = useState("");
  const [publishing, setPublishing] = useState(false);
  const [publishedWorld, setPublishedWorld] = useState<MemoryWorld | null>(null);
  const [copiedShare, setCopiedShare] = useState(false);

  const handleChangeMap = (nextMap: LifeMapId) => {
    setMapId(nextMap);
    setIsDirty(true);
    const nextTheme = MAP_THEMES[nextMap];
    setSlots((prev) =>
      prev.map((existing, idx) => {
        const tpl = nextTheme.hotspotTemplates[idx];
        return {
          ...existing,
          slotIndex: idx,
          hotspotLabel: tpl ? tpl.hotspotLabel : `Halaman Album #${idx + 1}`,
          mountStyle: tpl ? tpl.mountStyle : "album",
          position: tpl ? tpl.position : nextTheme.albumBookPos,
          rotationY: tpl ? tpl.rotationY : 0,
          cameraPos: tpl ? tpl.cameraPos : nextTheme.albumCameraPos,
          cameraTarget: tpl
            ? tpl.cameraTarget
            : [
                nextTheme.albumBookPos[0],
                nextTheme.albumBookPos[1] + 0.85,
                nextTheme.albumBookPos[2],
              ],
        };
      })
    );
    setFocusTarget({ kind: "overview" });
    cozyAudio.playFoley("click");
  };

  // Multi-photo batch uploader (up to 16 photos!)
  const handleBatchAutoDecorate = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files ?? []).slice(0, 16);
    if (files.length === 0) return;
    setUploadingPhoto(true);
    setErrorMsg("");
    try {
      const compressedList = await Promise.all(files.map((f) => compressImageClient(f)));
      const theme = MAP_THEMES[mapId];
      const totalCount = Math.max(slots.length, compressedList.length);

      const nextSlots: MemorySlot[] = Array.from({ length: totalCount }, (_, idx) => {
        const prevSlot = slots[idx];
        const tpl = theme.hotspotTemplates[idx];
        const uploaded = compressedList[idx];
        const rawName = files[idx]?.name.replace(/\.[^.]+$/, "").replace(/[-_]+/g, " ") ?? "";

        return {
          id: prevSlot?.id ?? `draft-slot-${idx}-${Date.now()}`,
          slotIndex: idx,
          hotspotLabel: tpl ? tpl.hotspotLabel : `Halaman Album #${idx + 1}`,
          mountStyle: tpl ? tpl.mountStyle : "album",
          title:
            uploaded && rawName.length > 2 && rawName.length < 40
              ? rawName.charAt(0).toUpperCase() + rawName.slice(1)
              : prevSlot?.title ?? `Kenangan ${idx + 1}`,
          story: prevSlot?.story ?? "Momen indah yang diabadikan di sini.",
          dateLabel:
            prevSlot?.dateLabel ??
            new Intl.DateTimeFormat("id-ID", {
              day: "numeric",
              month: "long",
              year: "numeric",
            }).format(new Date()),
          authorName: creatorName || "Aku",
          imageUrl: uploaded
            ? uploaded.dataUrl
            : prevSlot?.imageUrl ?? PRESET_ART_LIST[idx % PRESET_ART_LIST.length].url,
          voiceNoteUrl: prevSlot?.voiceNoteUrl,
          voiceNoteLabel: prevSlot?.voiceNoteLabel,
          position: tpl ? tpl.position : theme.albumBookPos,
          rotationY: tpl ? tpl.rotationY : 0,
          cameraPos: tpl ? tpl.cameraPos : theme.albumCameraPos,
          cameraTarget: tpl
            ? tpl.cameraTarget
            : [theme.albumBookPos[0], theme.albumBookPos[1] + 0.85, theme.albumBookPos[2]],
        };
      });

      setSlots(nextSlots);
      setIsDirty(true);
      cozyAudio.playFoley("chime");
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "Gagal menata foto otomatis.");
    } finally {
      setUploadingPhoto(false);
    }
  };

  const handleAddExtraMemorySlot = () => {
    if (slots.length >= 16) return;
    const theme = MAP_THEMES[mapId];
    const idx = slots.length;
    const newSlot: MemorySlot = {
      id: `draft-slot-${idx}-${Date.now()}`,
      slotIndex: idx,
      hotspotLabel: `Halaman Album #${idx + 1}`,
      mountStyle: "album",
      title: `Kenangan Tambahan #${idx + 1}`,
      story: "",
      dateLabel: new Intl.DateTimeFormat("id-ID", {
        day: "numeric",
        month: "long",
        year: "numeric",
      }).format(new Date()),
      authorName: creatorName || "Aku",
      imageUrl: PRESET_ART_LIST[idx % PRESET_ART_LIST.length].url,
      position: theme.albumBookPos,
      rotationY: 0,
      cameraPos: theme.albumCameraPos,
      cameraTarget: [theme.albumBookPos[0], theme.albumBookPos[1] + 0.85, theme.albumBookPos[2]],
    };
    setSlots([...slots, newSlot]);
    setActiveSlotIdx(idx);
    setFocusTarget({ kind: "slot", slotIndex: idx });
    setIsDirty(true);
    cozyAudio.playFoley("paper");
  };

  const handleRemoveExtraSlot = (idxToRemove: number) => {
    if (slots.length <= 4) return;
    const reindexed = slots
      .filter((_, i) => i !== idxToRemove)
      .map((s, newIdx) => ({ ...s, slotIndex: newIdx }));
    setSlots(reindexed);
    setActiveSlotIdx(Math.max(0, idxToRemove - 1));
    setIsDirty(true);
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
      setIsDirty(true);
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
      setSlots((prev) =>
        prev.map((s, idx) =>
          idx === activeSlotIdx
            ? { ...s, voiceNoteLabel: "Pesan nada hangat terlampir" }
            : s
        )
      );
      setErrorMsg(
        "Browser ini tidak mengizinkan mikrofon langsung; nada kotak musik hangat otomatis dilampirkan."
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
          setIsDirty(true);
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
      id: editingWorldId || "draft-preview",
      slug: editingWorldId || "draft-preview",
      title: title.trim() || "Dunia Kenangan Baru",
      subtitle: subtitle.trim() || MAP_THEMES[mapId].tagline,
      creatorName: creatorName.trim() || "Sahabat",
      mapId,
      passTier: MAP_THEMES[mapId].recommendedPass,
      privacyMode,
      pinCode: privacyMode === "pin_locked" ? sanitizePinCode(pinCode) : undefined,
      giftWrapEnabled,
      sharedWorldEnabled,
      melodyId,
      lightingMood,
      avatar,
      decorProps,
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
        portalLabel: portalLabel.trim() || "Menuju Dunia Berikutnya",
      },
      lanterns:
        existingWorldRef.current?.lanterns && existingWorldRef.current.lanterns.length > 0
          ? existingWorldRef.current.lanterns
          : [
              {
                id: "preview-lantern",
                senderName: creatorName.trim() || "Pemilik",
                message: "Selamat datang di ruangan kenangan ini!",
                createdAt: "Hari ini",
                colorHex: "#F2C96B",
              },
            ],
      collaborators:
        existingWorldRef.current?.collaborators && existingWorldRef.current.collaborators.length > 0
          ? existingWorldRef.current.collaborators
          : [
              {
                id: "owner-collab",
                name: creatorName.trim() || "Pemilik",
                coatColor: avatar.coatColor,
                role: "Pemilik",
              },
            ],
      createdAt: existingWorldRef.current?.createdAt ?? new Date().toISOString(),
    };
  }, [
    editingWorldId,
    title,
    subtitle,
    creatorName,
    mapId,
    privacyMode,
    pinCode,
    giftWrapEnabled,
    sharedWorldEnabled,
    melodyId,
    lightingMood,
    avatar,
    decorProps,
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

  const handlePublish = async () => {
    setErrorMsg("");
    if (!title.trim()) {
      setErrorMsg("Berikan judul untuk duniamu terlebih dahulu pada Langkah 1.");
      setStep(1);
      return;
    }
    const cleanPin = sanitizePinCode(pinCode);
    if (privacyMode === "pin_locked" && cleanPin.length < 4) {
      setErrorMsg("Untuk mengunci dunia dengan PIN, masukkan minimal 4 angka (misal 1402).");
      return;
    }

    setPublishing(true);
    const slugBase = title
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "")
      .slice(0, 28);
    const uniqueId =
      editingWorldId || `${slugBase || "ruang"}-${Date.now().toString(36).slice(-4)}`;

    const finalWorld: MemoryWorld = {
      ...draftWorld,
      id: uniqueId,
      slug: uniqueId,
    };

    await saveWorld(finalWorld);
    setIsDirty(false);
    setPublishing(false);
    cozyAudio.playFoley("chime");
    setPublishedWorld(finalWorld);
  };

  const activeSlot = slots[activeSlotIdx] ?? slots[0];
  const availablePortalWorlds = useMemo(() => {
    void userWorlds;
    return getAllWorlds();
  }, [getAllWorlds, userWorlds]);

  const toggleDecorProp = (propId: DecorPropId) => {
    setIsDirty(true);
    setDecorProps((prev) =>
      prev.includes(propId) ? prev.filter((p) => p !== propId) : [...prev, propId]
    );
  };

  if (editRequiresPin && editingWorldId) {
    return (
      <main className="min-h-screen bg-[#FBF9F3] flex items-center justify-center p-4">
        <div className="mv-paper-sheet max-w-sm w-full p-6 text-center space-y-4">
          <span className="w-12 h-12 mx-auto rounded-2xl bg-[#FBEEF1] border border-[#F0C4D1] text-[#D85A7F] flex items-center justify-center">
            <LockKeyIcon size={24} />
          </span>
          <div>
            <p className="text-xs font-semibold text-[#7A6B5D]">Verifikasi Pemilik Dunia</p>
            <h1 className="font-display text-2xl font-semibold text-[#2A2730] mt-1">{title}</h1>
            <p className="text-xs text-[#686272] mt-1">
              Dunia ini dilindungi PIN. Masukkan kode PIN sebelum mengubah isi ruangan atau foto.
            </p>
          </div>
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              setVerifyingEditPin(true);
              setEditPinError("");
              const clean = sanitizePinCode(editPinInput);
              const res = await verifyServerPin(editingWorldId, clean);
              setVerifyingEditPin(false);
              if (res.valid) {
                setPinCode(clean);
                setEditRequiresPin(false);
                cozyAudio.playFoley("chime");
              } else {
                setEditPinError("Kode PIN belum sesuai. Pastikan kamu memasukkan PIN pemilik.");
              }
            }}
            className="space-y-3"
          >
            <input
              type="password"
              inputMode="numeric"
              autoComplete="off"
              value={editPinInput}
              onChange={(e) => setEditPinInput(e.target.value)}
              placeholder="Masukkan PIN…"
              maxLength={6}
              className="w-full text-center tracking-[0.35em] font-display text-xl rounded-xl border border-[#D8CEBE] bg-[#FBF9F3] px-4 py-2.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D85A7F]"
            />
            {editPinError && (
              <p role="alert" className="text-xs text-[#B83B5E] font-medium">
                {editPinError}
              </p>
            )}
            <button
              type="submit"
              disabled={verifyingEditPin}
              className="mv-btn-primary w-full py-2.5 text-sm"
            >
              {verifyingEditPin ? "Memeriksa PIN…" : "Buka Meja Edit"}
            </button>
          </form>
          <Link href={`/world?id=${encodeURIComponent(editingWorldId)}`} className="inline-block text-xs text-[#686272] hover:underline">
            Kembali ke dunia 3D
          </Link>
        </div>
      </main>
    );
  }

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
            <p className="text-xs font-semibold text-[#4E9A76]">
              {editingWorldId ? "Perubahan Berhasil Disimpan" : "Dunia 3D Berhasil Diterbitkan"}
            </p>
            <h1 className="font-display text-2xl sm:text-3xl font-semibold text-[#2A2730]">
              {publishedWorld.title}
            </h1>
            <p className="text-sm text-[#655E6E]">
              Tersimpan di server & siap dibagikan lewat WhatsApp atau Instagram tanpa mengunduh aplikasi.
            </p>
          </div>

          <div className="mv-stamp-card p-4 text-left space-y-2 text-xs text-[#4A4453]">
            <div className="flex justify-between">
              <span className="text-[#7A7384]">Ruangan / Taman:</span>
              <strong className="text-[#2A2730]">{MAP_THEMES[publishedWorld.mapId].name}</strong>
            </div>
            <div className="flex justify-between tabular-nums">
              <span className="text-[#7A7384]">Jumlah Kenangan:</span>
              <strong className="text-[#2A2730]">{publishedWorld.memories.length} foto & cerita</strong>
            </div>
            <div className="flex justify-between">
              <span className="text-[#7A7384]">Keamanan Akses:</span>
              <strong className="text-[#2A2730]">
                {publishedWorld.privacyMode === "pin_locked"
                  ? `Terkunci PIN Server (${publishedWorld.pinCode})`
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
                  window.prompt("Salin tautan duniamu:", fullUrl);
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
              <span>Masuk ke Dunia 3D</span>
              <ChevronRightIcon size={16} />
            </button>
          </div>

          <button
            type="button"
            onClick={() => setPublishedWorld(null)}
            className="text-xs text-[#686272] hover:underline cursor-pointer"
          >
            Kembali mengedit dunia ini
          </button>
        </div>
      </main>
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-[#FBF9F3]">
      <header className="border-b border-[#E5DDD0] bg-[#FFFDF9] px-4 sm:px-6 h-15 flex items-center justify-between gap-3">
        <Link
          href="/"
          className="flex items-center gap-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D85A7F] rounded-lg"
        >
          <IslandLogoIcon size={22} />
          <span className="font-display text-lg font-semibold text-[#2A2730]">MemoryVerse</span>
          <span className="hidden sm:inline text-xs text-[#7A7384] border-l border-[#E5DDD0] pl-2.5 ml-1">
            {editingWorldId ? "Edit Dunia Kenangan" : "Meja Rakit Dunia (3 Langkah)"}
          </span>
        </Link>

        <div className="flex items-center gap-1.5 text-xs font-semibold">
          {[
            { num: 1 as const, label: "1. Ruang & Avatar" },
            { num: 2 as const, label: `2. Foto (${slots.length})` },
            { num: 3 as const, label: "3. Kapsul & Dekor" },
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

      <div className="flex-1 grid grid-cols-1 lg:grid-cols-12 max-w-7xl w-full mx-auto p-4 sm:p-6 gap-6">
        <section className="lg:col-span-5 mv-paper-sheet p-5 sm:p-6 flex flex-col justify-between order-2 lg:order-1">
          <div className="space-y-4">
            {step === 1 && (
              <>
                <div>
                  <h1 className="font-display text-2xl font-semibold text-[#2A2730]">
                    Pilih ruangan, suasana & karaktermu
                  </h1>
                  <p className="text-xs text-[#655E6E] mt-1">
                    Pilih ruangan interior atau halaman taman, sesuaikan pencahayaan waktu, dan dandani karakter Chibi-mu.
                  </p>
                </div>

                {/* Smart Auto-Decorator up to 16 photos */}
                <div className="mv-stamp-card p-3.5 bg-[#FDFBF6] flex items-center justify-between gap-3">
                  <div className="text-xs">
                    <strong className="block text-[#2A2730]">Penata Otomatis (Hingga 16 Foto)</strong>
                    <span className="text-[#686272]">
                      Pilih banyak foto sekaligus dari HP—otomatis masuk ke bingkai & album cerita!
                    </span>
                  </div>
                  <label className="mv-btn-secondary px-3 py-1.5 text-xs shrink-0">
                    <PlusFrameIcon size={14} />
                    <span>{uploadingPhoto ? "Menata…" : "Pilih Foto"}</span>
                    <input
                      type="file"
                      accept="image/*"
                      multiple
                      onChange={handleBatchAutoDecorate}
                      className="hidden"
                    />
                  </label>
                </div>

                <div className="space-y-1.5">
                  <span className="block text-xs font-semibold text-[#4A4453]">
                    Tema Ruangan / Halaman
                  </span>
                  <div className="grid grid-cols-1 gap-2 max-h-44 overflow-y-auto pr-1">
                    {LIFE_MAP_LIST.map((m) => (
                      <button
                        key={m.id}
                        type="button"
                        onClick={() => handleChangeMap(m.id)}
                        className={`text-left p-2.5 rounded-2xl border transition-colors cursor-pointer flex items-center justify-between gap-3 ${
                          mapId === m.id
                            ? "bg-[#FBEEF1] border-[#D85A7F] shadow-[0_2px_0_0_#D85A7F]"
                            : "bg-[#FBF9F3] border-[#E5DDD0] hover:bg-[#F4EFE4]"
                        }`}
                      >
                        <div className="min-w-0">
                          <div className="font-display text-sm font-semibold text-[#2A2730] truncate">
                            {m.name}{" "}
                            <span className="font-sans font-normal text-xs text-[#686272]">
                              ({m.periodLabel})
                            </span>
                          </div>
                        </div>
                        <span
                          className="w-4 h-4 rounded-full shrink-0 border border-[#2A2730]/20"
                          style={{ backgroundColor: m.palette.accent }}
                        />
                      </button>
                    ))}
                  </div>
                </div>

                {/* Lighting Mood + Quick Chibi Customizer */}
                <div className="p-3 rounded-2xl border border-[#E5DDD0] bg-[#FBF9F3] space-y-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-semibold text-[#2A2730]">Suasana Waktu:</span>
                    <div className="inline-flex rounded-full bg-white border border-[#D8CEBE] p-0.5 text-[11px] font-semibold">
                      {(
                        [
                          { id: "morning", label: "Pagi" },
                          { id: "sunset", label: "Senja" },
                          { id: "night", label: "Malam" },
                        ] as Array<{ id: LightingMood; label: string }>
                      ).map((lm) => (
                        <button
                          key={lm.id}
                          type="button"
                          onClick={() => {
                            setLightingMood(lm.id);
                            setIsDirty(true);
                          }}
                          className={`px-2.5 py-0.5 rounded-full cursor-pointer ${
                            lightingMood === lm.id
                              ? "bg-[#2A2730] text-white"
                              : "text-[#554E5E]"
                          }`}
                        >
                          {lm.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-2 pt-1 border-t border-[#ECE5D8]">
                    <div>
                      <label htmlFor="avatar-hair" className="block text-[11px] font-semibold text-[#655E6E] mb-0.5">
                        Rambut Karakter
                      </label>
                      <select
                        id="avatar-hair"
                        value={avatar.hairStyle}
                        onChange={(e) => {
                          setAvatar({ ...avatar, hairStyle: e.target.value as HairStyleId });
                          setAvatarPreviewSignal((n) => n + 1);
                          setIsDirty(true);
                        }}
                        className="w-full rounded-lg border border-[#D8CEBE] bg-white px-2 py-1 text-xs text-[#2A2730]"
                      >
                        <option value="bob">Bob Poni</option>
                        <option value="ponytail">Kuncir Kuda</option>
                        <option value="short-tuft">Pendek Jambul</option>
                      </select>
                    </div>
                    <div>
                      <label htmlFor="avatar-acc" className="block text-[11px] font-semibold text-[#655E6E] mb-0.5">
                        Aksesori Kepala
                      </label>
                      <select
                        id="avatar-acc"
                        value={avatar.accessory}
                        onChange={(e) => {
                          setAvatar({
                            ...avatar,
                            accessory: e.target.value as AvatarAccessoryId,
                          });
                          setAvatarPreviewSignal((n) => n + 1);
                          setIsDirty(true);
                        }}
                        className="w-full rounded-lg border border-[#D8CEBE] bg-white px-2 py-1 text-xs text-[#2A2730]"
                      >
                        <option value="beret">Topi Baret</option>
                        <option value="bow">Pita Manis</option>
                        <option value="glasses">Kacamata Bulat</option>
                        <option value="none">Tanpa Topi</option>
                      </select>
                    </div>
                  </div>

                  {/* Coat, Hair & Skin Swatches */}
                  <div className="grid grid-cols-3 gap-2 pt-1.5 border-t border-[#ECE5D8]">
                    <div>
                      <span className="block text-[10px] font-semibold text-[#655E6E] mb-1">
                        Warna Baju
                      </span>
                      <div className="flex flex-wrap gap-1">
                        {COAT_SWATCHES.map((hex) => (
                          <button
                            key={hex}
                            type="button"
                            aria-label={`Warna baju ${hex}`}
                            onClick={() => {
                              setAvatar({ ...avatar, coatColor: hex });
                              setAvatarPreviewSignal((n) => n + 1);
                              setIsDirty(true);
                            }}
                            style={{ backgroundColor: hex }}
                            className={`w-4.5 h-4.5 rounded-full border cursor-pointer ${
                              avatar.coatColor === hex
                                ? "ring-2 ring-[#2A2730] border-white"
                                : "border-[#2A2730]/20"
                            }`}
                          />
                        ))}
                      </div>
                    </div>
                    <div>
                      <span className="block text-[10px] font-semibold text-[#655E6E] mb-1">
                        Warna Rambut
                      </span>
                      <div className="flex flex-wrap gap-1">
                        {HAIR_SWATCHES.map((hex) => (
                          <button
                            key={hex}
                            type="button"
                            aria-label={`Warna rambut ${hex}`}
                            onClick={() => {
                              setAvatar({ ...avatar, hairColor: hex });
                              setAvatarPreviewSignal((n) => n + 1);
                              setIsDirty(true);
                            }}
                            style={{ backgroundColor: hex }}
                            className={`w-4.5 h-4.5 rounded-full border cursor-pointer ${
                              avatar.hairColor === hex
                                ? "ring-2 ring-[#2A2730] border-white"
                                : "border-[#2A2730]/20"
                            }`}
                          />
                        ))}
                      </div>
                    </div>
                    <div>
                      <span className="block text-[10px] font-semibold text-[#655E6E] mb-1">
                        Warna Kulit
                      </span>
                      <div className="flex flex-wrap gap-1">
                        {SKIN_SWATCHES.map((hex) => (
                          <button
                            key={hex}
                            type="button"
                            aria-label={`Warna kulit ${hex}`}
                            onClick={() => {
                              setAvatar({ ...avatar, skinTone: hex });
                              setAvatarPreviewSignal((n) => n + 1);
                              setIsDirty(true);
                            }}
                            style={{ backgroundColor: hex }}
                            className={`w-4.5 h-4.5 rounded-full border cursor-pointer ${
                              avatar.skinTone === hex
                                ? "ring-2 ring-[#2A2730] border-white"
                                : "border-[#2A2730]/20"
                            }`}
                          />
                        ))}
                      </div>
                    </div>
                  </div>
                </div>

                <div className="space-y-2.5">
                  <div>
                    <label htmlFor="world-title" className="block text-xs font-semibold text-[#4A4453] mb-1">
                      Judul Dunia Kenangan
                    </label>
                    <input
                      id="world-title"
                      name="worldTitle"
                      type="text"
                      autoComplete="off"
                      value={title}
                      onChange={(e) => {
                        setTitle(e.target.value);
                        setIsDirty(true);
                      }}
                      placeholder="Contoh: Kejutan Ulang Tahun Ke-25 Dinda…"
                      maxLength={80}
                      className="w-full rounded-xl border border-[#D8CEBE] bg-[#FBF9F3] px-3.5 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D85A7F]"
                    />
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    <div>
                      <label htmlFor="creator-name" className="block text-xs font-semibold text-[#4A4453] mb-1">
                        Nama Pembuat / Pengirim
                      </label>
                      <input
                        id="creator-name"
                        name="creatorName"
                        type="text"
                        autoComplete="name"
                        value={creatorName}
                        onChange={(e) => {
                          setCreatorName(e.target.value);
                          setIsDirty(true);
                        }}
                        maxLength={50}
                        className="w-full rounded-xl border border-[#D8CEBE] bg-[#FBF9F3] px-3.5 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D85A7F]"
                      />
                    </div>
                    <div>
                      <label htmlFor="melody-select" className="block text-xs font-semibold text-[#4A4453] mb-1">
                        Lagu Kotak Musik
                      </label>
                      <select
                        id="melody-select"
                        value={melodyId}
                        onChange={(e) => {
                          const next = e.target.value as MelodyId;
                          setMelodyId(next);
                          setIsDirty(true);
                          cozyAudio.startAmbience(next);
                        }}
                        className="w-full rounded-xl border border-[#D8CEBE] bg-[#FBF9F3] px-3 py-2 text-sm text-[#2A2730] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D85A7F]"
                      >
                        <option value="music-box-dawn">Embun Pagi (Ceria)</option>
                        <option value="meadow-waltz">Senja Taman (Romantis)</option>
                        <option value="campus-rain">Rintik Sore (Nostalgia)</option>
                        <option value="chapel-breeze">Lonceng Harapan (Syahdu)</option>
                      </select>
                    </div>
                  </div>
                </div>
              </>
            )}

            {step === 2 && activeSlot && (
              <>
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <h2 className="font-display text-2xl font-semibold text-[#2A2730]">
                      Tempel foto, cerita & suara
                    </h2>
                    <p className="text-xs text-[#655E6E] mt-0.5">
                      Bingkai #1–#4 tampil di dinding/easel ruangan; halaman #5 ke atas tersimpan di urutan tur album.
                    </p>
                  </div>
                  {slots.length < 16 && (
                    <button
                      type="button"
                      onClick={handleAddExtraMemorySlot}
                      className="mv-btn-secondary px-3 py-1.5 text-xs shrink-0"
                    >
                      <PlusFrameIcon size={14} />
                      <span>Tambah Foto</span>
                    </button>
                  )}
                </div>

                {/* Scrollable multi-slot pills */}
                <div className="flex flex-wrap gap-1.5 max-h-24 overflow-y-auto pr-1">
                  {slots.map((s, idx) => (
                    <div key={s.id} className="inline-flex items-center">
                      <button
                        type="button"
                        onClick={() => {
                          setActiveSlotIdx(idx);
                          setFocusTarget({ kind: "slot", slotIndex: idx });
                          cozyAudio.playFoley("paper");
                        }}
                        className={`py-1.5 px-2.5 rounded-xl border text-xs font-semibold cursor-pointer tabular-nums ${
                          activeSlotIdx === idx
                            ? "bg-[#D85A7F] text-white border-[#9E3353]"
                            : "bg-[#FBF9F3] text-[#4A4453] border-[#E5DDD0]"
                        }`}
                      >
                        #{idx + 1}
                      </button>
                      {idx >= 4 && activeSlotIdx === idx && (
                        <button
                          type="button"
                          aria-label={`Hapus kenangan nomor ${idx + 1}`}
                          onClick={() => handleRemoveExtraSlot(idx)}
                          className="ml-0.5 p-1 text-[#B83B5E] hover:bg-[#FBEEF1] rounded-full cursor-pointer"
                        >
                          <CloseCrossIcon size={13} />
                        </button>
                      )}
                    </div>
                  ))}
                </div>

                <div className="space-y-3">
                  <div className="flex items-center gap-3 p-3 rounded-2xl border border-[#E5DDD0] bg-[#FBF9F3]">
                    <img
                      src={activeSlot.imageUrl}
                      alt={activeSlot.title}
                      width={64}
                      height={56}
                      className="w-16 h-14 rounded-lg object-cover border border-[#D8CEBE] shrink-0"
                    />
                    <div className="flex-1 min-w-0">
                      <p className="text-xs font-semibold text-[#2A2730] truncate">
                        Lokasi: {activeSlot.hotspotLabel}
                      </p>
                      <label className="inline-flex items-center gap-1.5 mt-1.5 mv-btn-secondary px-3 py-1 text-xs">
                        <PolaroidIcon size={14} />
                        <span>{uploadingPhoto ? "Memproses…" : "Unggah Foto dari HP"}</span>
                        <input
                          type="file"
                          accept="image/*"
                          onChange={handleSingleSlotPhoto}
                          className="hidden"
                        />
                      </label>
                    </div>
                  </div>

                  <div>
                    <span className="block text-[11px] text-[#7A7384] mb-1">
                      Atau pakai ilustrasi buku cerita:
                    </span>
                    <div className="flex flex-wrap gap-1.5">
                      {PRESET_ART_LIST.map((art) => (
                        <button
                          key={art.label}
                          type="button"
                          onClick={() => {
                            setIsDirty(true);
                            setSlots((prev) =>
                              prev.map((s, i) =>
                                i === activeSlotIdx ? { ...s, imageUrl: art.url } : s
                              )
                            );
                          }}
                          className="px-2.5 py-1 rounded-full text-[11px] bg-[#F4EFE4] hover:bg-[#EAE2D3] text-[#4A4453] cursor-pointer"
                        >
                          {art.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-2.5">
                    <div>
                      <label htmlFor="slot-title" className="block text-xs font-semibold text-[#4A4453] mb-1">
                        Judul Momen
                      </label>
                      <input
                        id="slot-title"
                        type="text"
                        value={activeSlot.title}
                        onChange={(e) => {
                          const val = e.target.value;
                          setIsDirty(true);
                          setSlots((prev) =>
                            prev.map((s, i) => (i === activeSlotIdx ? { ...s, title: val } : s))
                          );
                        }}
                        maxLength={70}
                        className="w-full rounded-xl border border-[#D8CEBE] bg-[#FBF9F3] px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D85A7F]"
                      />
                    </div>
                    <div>
                      <label htmlFor="slot-date" className="block text-xs font-semibold text-[#4A4453] mb-1">
                        Tanggal Kenangan
                      </label>
                      <input
                        id="slot-date"
                        type="text"
                        value={activeSlot.dateLabel}
                        onChange={(e) => {
                          const val = e.target.value;
                          setIsDirty(true);
                          setSlots((prev) =>
                            prev.map((s, i) => (i === activeSlotIdx ? { ...s, dateLabel: val } : s))
                          );
                        }}
                        placeholder="Misal: 14 Februari 2025…"
                        maxLength={35}
                        className="w-full rounded-xl border border-[#D8CEBE] bg-[#FBF9F3] px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D85A7F]"
                      />
                    </div>
                  </div>

                  <div>
                    <label htmlFor="slot-story" className="block text-xs font-semibold text-[#4A4453] mb-1">
                      Cerita Hangat
                    </label>
                    <textarea
                      id="slot-story"
                      rows={3}
                      value={activeSlot.story}
                      onChange={(e) => {
                        const val = e.target.value;
                        setIsDirty(true);
                        setSlots((prev) =>
                          prev.map((s, i) => (i === activeSlotIdx ? { ...s, story: val } : s))
                        );
                      }}
                      maxLength={380}
                      className="w-full rounded-xl border border-[#D8CEBE] bg-[#FBF9F3] px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D85A7F]"
                    />
                  </div>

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
                        className="mv-btn-primary px-3 py-1 text-xs tabular-nums"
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
                    Dekorasi ekstra, kapsul waktu & portal
                  </h2>
                  <p className="text-xs text-[#655E6E] mt-1">
                    Tambahkan stiker perabot 3D serta kunci pesan masa depan di dalam Time Capsule.
                  </p>
                </div>

                {/* Selectable 3D Cozy Decor Stickers */}
                <div className="p-3 rounded-2xl border border-[#E5DDD0] bg-[#FBF9F3] space-y-2">
                  <span className="block text-xs font-semibold text-[#2A2730]">
                    Dekorasi Tambahan di Dalam Ruangan
                  </span>
                  <div className="flex flex-wrap gap-1.5">
                    {DECOR_OPTIONS.map((opt) => {
                      const active = decorProps.includes(opt.id);
                      return (
                        <button
                          key={opt.id}
                          type="button"
                          onClick={() => toggleDecorProp(opt.id)}
                          className={`px-3 py-1 rounded-full text-xs font-semibold border cursor-pointer transition-colors ${
                            active
                              ? "bg-[#EEF4EC] text-[#2E664B] border-[#4E9A76]"
                              : "bg-white text-[#655E6E] border-[#D8CEBE]"
                          }`}
                        >
                          {active ? `✓ ${opt.label}` : `+ ${opt.label}`}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Time Capsule Config */}
                <div className="p-3.5 rounded-2xl border border-[#E5DDD0] bg-[#FBF9F3] space-y-2.5">
                  <label className="flex items-center justify-between cursor-pointer">
                    <span className="flex items-center gap-2 text-xs font-semibold text-[#2A2730]">
                      <TimeCapsuleIcon size={16} className="text-[#B88428]" />
                      <span>Aktifkan Time Capsule (Disegel Server)</span>
                    </span>
                    <input
                      type="checkbox"
                      checked={capsuleEnabled}
                      onChange={(e) => {
                        setCapsuleEnabled(e.target.checked);
                        setIsDirty(true);
                        if (e.target.checked) setFocusTarget({ kind: "capsule" });
                      }}
                      className="accent-[#D85A7F]"
                    />
                  </label>
                  {capsuleEnabled && (
                    <div className="space-y-2 pt-1">
                      <div className="grid grid-cols-2 gap-2">
                        <div>
                          <label htmlFor="cap-date" className="block text-[11px] font-semibold text-[#655E6E] mb-0.5">
                            Tanggal & Jam Buka
                          </label>
                          <input
                            id="cap-date"
                            type="datetime-local"
                            value={capsuleUnlockLocal}
                            onChange={(e) => {
                              setCapsuleUnlockLocal(e.target.value);
                              setIsDirty(true);
                            }}
                            className="w-full rounded-lg border border-[#D8CEBE] bg-white px-2.5 py-1.5 text-xs"
                          />
                        </div>
                        <div>
                          <label htmlFor="cap-rec" className="block text-[11px] font-semibold text-[#655E6E] mb-0.5">
                            Untuk Siapa
                          </label>
                          <input
                            id="cap-rec"
                            type="text"
                            value={capsuleRecipient}
                            onChange={(e) => {
                              setCapsuleRecipient(e.target.value);
                              setIsDirty(true);
                            }}
                            maxLength={50}
                            className="w-full rounded-lg border border-[#D8CEBE] bg-white px-2.5 py-1.5 text-xs"
                          />
                        </div>
                      </div>
                      <textarea
                        rows={2}
                        aria-label="Isi surat rahasia kapsul waktu"
                        value={capsuleSecret}
                        onChange={(e) => {
                          setCapsuleSecret(e.target.value);
                          setIsDirty(true);
                        }}
                        placeholder="Isi surat rahasia yang baru muncul setelah tanggal di atas tercapai…"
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
                      <span>Pintu Memory Portal ke Babak Hidup Lain</span>
                    </span>
                    <input
                      type="checkbox"
                      checked={portalEnabled}
                      onChange={(e) => {
                        setPortalEnabled(e.target.checked);
                        setIsDirty(true);
                      }}
                      className="accent-[#D85A7F]"
                    />
                  </label>
                  {portalEnabled && (
                    <div className="grid grid-cols-2 gap-2 pt-1">
                      <div>
                        <label htmlFor="portal-target" className="block text-[11px] font-semibold text-[#655E6E] mb-0.5">
                          Dunia Tujuan Portal
                        </label>
                        <select
                          id="portal-target"
                          value={portalTargetId}
                          onChange={(e) => {
                            setPortalTargetId(e.target.value);
                            setIsDirty(true);
                          }}
                          className="w-full rounded-lg border border-[#D8CEBE] bg-white px-2 py-1.5 text-xs text-[#2A2730]"
                        >
                          {availablePortalWorlds.map((w) => (
                            <option key={w.id} value={w.id}>
                              {w.title}
                            </option>
                          ))}
                        </select>
                      </div>
                      <div>
                        <label htmlFor="portal-label" className="block text-[11px] font-semibold text-[#655E6E] mb-0.5">
                          Tulisan Pintu
                        </label>
                        <input
                          id="portal-label"
                          type="text"
                          value={portalLabel}
                          onChange={(e) => {
                            setPortalLabel(e.target.value);
                            setIsDirty(true);
                          }}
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
                      onChange={(e) => {
                        setGiftWrapEnabled(e.target.checked);
                        setIsDirty(true);
                      }}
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
                      onChange={(e) => {
                        setSharedWorldEnabled(e.target.checked);
                        setIsDirty(true);
                      }}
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
                    <label htmlFor="privacy-mode" className="flex items-center gap-1.5 text-xs font-semibold text-[#2A2730]">
                      <LockKeyIcon size={15} />
                      <span>Pengaturan Privasi Dunia</span>
                    </label>
                    <select
                      id="privacy-mode"
                      value={privacyMode}
                      onChange={(e) => {
                        setPrivacyMode(e.target.value as PrivacyMode);
                        setIsDirty(true);
                      }}
                      className="rounded-lg border border-[#D8CEBE] bg-white px-2.5 py-1 text-xs text-[#2A2730]"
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
                      aria-label="Kode PIN angka 4 sampai 6 digit"
                      spellCheck={false}
                      autoComplete="off"
                      value={pinCode}
                      onChange={(e) => {
                        setPinCode(sanitizePinCode(e.target.value));
                        setIsDirty(true);
                      }}
                      placeholder="Buat PIN 4–6 angka (contoh: 1402)…"
                      maxLength={6}
                      className="w-full rounded-lg border border-[#D8CEBE] bg-white px-3 py-1.5 text-xs tracking-widest font-semibold"
                    />
                  )}
                </div>
              </>
            )}

            {errorMsg && (
              <div
                role="alert"
                aria-live="polite"
                className="rounded-xl bg-[#FBEEF1] border border-[#F0C4D1] px-3.5 py-2.5 text-xs text-[#9E3353] font-medium"
              >
                {errorMsg}
              </div>
            )}
          </div>

          <div className="flex items-center justify-between gap-3 pt-5 mt-5 border-t border-[#ECE5D8]">
            {step > 1 ? (
              <button
                type="button"
                onClick={() => {
                  const prevStep = (step - 1) as 1 | 2;
                  setStep(prevStep);
                  setFocusTarget(
                    prevStep === 2 && activeSlotIdx < 4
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
                    nextStep === 2 && activeSlotIdx < 4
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
                disabled={publishing}
                onClick={handlePublish}
                className="mv-btn-primary px-6 py-2.5 text-sm"
              >
                <CheckBadgeIcon size={17} />
                <span>
                  {publishing
                    ? "Menyimpan…"
                    : editingWorldId
                    ? "Simpan Perubahan"
                    : "Terbitkan & Bagikan Dunia"}
                </span>
              </button>
            )}
          </div>
        </section>

        <section className="lg:col-span-7 h-[380px] sm:h-[480px] lg:h-auto min-h-[380px] mv-paper-sheet overflow-hidden relative order-1 lg:order-2 flex flex-col">
          <div className="absolute top-3 left-3 right-3 z-20 flex flex-wrap items-center justify-between gap-2 pointer-events-none">
            <span className="bg-[#FFFDF9]/92 border border-[#E2D9C8] rounded-full px-3 py-1 text-xs font-semibold text-[#2A2730]">
              Pratinjau: {MAP_THEMES[mapId].name}
            </span>
            <div className="pointer-events-auto flex items-center gap-1.5">
              <div className="inline-flex rounded-full bg-[#FFFDF9] border border-[#D5CBBD] p-0.5 text-[11px] font-semibold">
                <button
                  type="button"
                  onClick={() => {
                    setFocusTarget({ kind: "overview" });
                    setPreviewMode("2.5d");
                  }}
                  className={`px-2.5 py-0.5 rounded-full cursor-pointer ${
                    previewMode === "2.5d" ? "bg-[#2A2730] text-white" : "text-[#554E5E]"
                  }`}
                >
                  2.5D
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setFocusTarget({ kind: "overview" });
                    setPreviewMode("3d");
                  }}
                  className={`px-2.5 py-0.5 rounded-full cursor-pointer ${
                    previewMode === "3d" ? "bg-[#2A2730] text-white" : "text-[#554E5E]"
                  }`}
                >
                  3D
                </button>
              </div>
              <button
                type="button"
                onClick={() => setFocusTarget({ kind: "overview" })}
                className="mv-btn-secondary px-3 py-1 text-[11px]"
              >
                Pandangan Penuh
              </button>
            </div>
          </div>

          <div className="flex-1 w-full h-full">
            <DioramaCanvas
              world={draftWorld}
              selectedSlotIndex={step === 2 ? activeSlotIdx : null}
              focusTarget={focusTarget}
              viewMode={previewMode}
              lightingMoodOverride={lightingMood}
              avatarPreviewSignal={avatarPreviewSignal}
              enableCharacterControl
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
              onClearFocus={() => setFocusTarget({ kind: "overview" })}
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
          <p className="font-display text-lg text-[#554E5E]">Menyiapkan meja rakit dunia…</p>
        </main>
      }
    >
      <CreateWizardInner />
    </Suspense>
  );
}
