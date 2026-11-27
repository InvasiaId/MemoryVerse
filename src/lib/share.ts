import { ILLUSTRATED_POLAROIDS } from "@/lib/artwork";
import { MAP_THEMES } from "@/lib/maps";
import {
  CharacterCustomization,
  DEFAULT_AVATAR,
  DecorPropId,
  LightingMood,
  MemoryWorld,
} from "@/types/memory";

const MAX_SAFE_QUERY_CHARS = 6500;

const FALLBACK_ART_BY_INDEX = [
  ILLUSTRATED_POLAROIDS.sakuraBridge,
  ILLUSTRATED_POLAROIDS.birthdayCake,
  ILLUSTRATED_POLAROIDS.classroomDesk,
  ILLUSTRATED_POLAROIDS.campusDeskNight,
  ILLUSTRATED_POLAROIDS.rainyStop,
  ILLUSTRATED_POLAROIDS.weddingArch,
];

export function encodeUtf8ToBase64Url(input: string): string {
  const bytes = new TextEncoder().encode(input);
  let binary = "";
  for (let i = 0; i < bytes.length; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  const base64 =
    typeof btoa === "function"
      ? btoa(binary)
      : Buffer.from(bytes).toString("base64");
  return base64.replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/g, "");
}

export function decodeBase64UrlToUtf8(encoded: string): string | null {
  if (!encoded || typeof encoded !== "string") return null;
  try {
    const normalized = encoded.replace(/-/g, "+").replace(/_/g, "/");
    const padLength = (4 - (normalized.length % 4)) % 4;
    const padded = normalized + "=".repeat(padLength);
    if (typeof atob === "function") {
      const binary = atob(padded);
      const bytes = new Uint8Array(binary.length);
      for (let i = 0; i < binary.length; i++) {
        bytes[i] = binary.charCodeAt(i);
      }
      return new TextDecoder("utf-8", { fatal: true }).decode(bytes);
    }
    return Buffer.from(padded, "base64").toString("utf-8");
  } catch {
    return null;
  }
}

interface CompactWorldPayload {
  v: 1;
  id: string;
  t: string;
  st: string;
  cn: string;
  m: MemoryWorld["mapId"];
  pt: MemoryWorld["passTier"];
  pm: MemoryWorld["privacyMode"];
  pin?: string;
  gw: 0 | 1;
  sw: 0 | 1;
  ml: MemoryWorld["melodyId"];
  lm?: LightingMood;
  av?: CharacterCustomization;
  dp?: DecorPropId[];
  cl: 0 | 1;
  mem: Array<{
    t: string;
    s: string;
    d: string;
    a: string;
    img: string;
    vl?: string;
  }>;
  tc: {
    e: 0 | 1;
    u: string;
    rn: string;
    sh: string;
    sl: string;
  };
  p: {
    e: 0 | 1;
    tw: string;
    pl: string;
  };
  ln: Array<{
    sn: string;
    msg: string;
    c: string;
  }>;
}

const ART_KEYS = Object.entries(ILLUSTRATED_POLAROIDS);

function packImageRef(url: string, idx: number, stripHeavyBinary: boolean): string {
  for (const [key, val] of ART_KEYS) {
    if (url === val) return `@art:${key}`;
  }
  if (stripHeavyBinary && url.startsWith("data:") && url.length > 900) {
    return `@art:${ART_KEYS[idx % ART_KEYS.length][0]}`;
  }
  return url;
}

function unpackImageRef(ref: string, idx: number): string {
  if (ref.startsWith("@art:")) {
    const key = ref.slice(5) as keyof typeof ILLUSTRATED_POLAROIDS;
    if (ILLUSTRATED_POLAROIDS[key]) return ILLUSTRATED_POLAROIDS[key];
  }
  if (!ref) return FALLBACK_ART_BY_INDEX[idx % FALLBACK_ART_BY_INDEX.length];
  return ref;
}

export function serializeWorldForUrl(world: MemoryWorld): {
  token: string;
  strippedBinaryMedia: boolean;
} {
  const buildPayload = (stripHeavyBinary: boolean): CompactWorldPayload => ({
    v: 1,
    id: world.id,
    t: world.title.slice(0, 90),
    st: world.subtitle.slice(0, 160),
    cn: world.creatorName.slice(0, 60),
    m: world.mapId,
    pt: world.passTier,
    pm: world.privacyMode,
    pin: world.privacyMode === "pin_locked" ? world.pinCode : undefined,
    gw: world.giftWrapEnabled ? 1 : 0,
    sw: world.sharedWorldEnabled ? 1 : 0,
    ml: world.melodyId,
    lm: world.lightingMood ?? "morning",
    av: world.avatar,
    dp: world.decorProps,
    cl: world.candlesLit ? 1 : 0,
    mem: world.memories.slice(0, 16).map((slot, idx) => ({
      t: slot.title.slice(0, 80),
      s: slot.story.slice(0, 380),
      d: slot.dateLabel.slice(0, 40),
      a: slot.authorName.slice(0, 40),
      img: packImageRef(slot.imageUrl, idx, stripHeavyBinary),
      vl: slot.voiceNoteLabel?.slice(0, 50),
    })),
    tc: {
      e: world.timeCapsule.enabled ? 1 : 0,
      u: world.timeCapsule.unlockAtIso,
      rn: world.timeCapsule.recipientName.slice(0, 60),
      sh: world.timeCapsule.sealedHint.slice(0, 140),
      // Do NOT embed secret letter in client URL if capsule is locked in the future!
      sl:
        Date.parse(world.timeCapsule.unlockAtIso) <= Date.now()
          ? world.timeCapsule.secretLetter.slice(0, 450)
          : "",
    },
    p: {
      e: world.portal.enabled ? 1 : 0,
      tw: world.portal.targetWorldId,
      pl: world.portal.portalLabel.slice(0, 60),
    },
    ln: world.lanterns.slice(0, 10).map((l) => ({
      sn: l.senderName.slice(0, 40),
      msg: l.message.slice(0, 160),
      c: l.colorHex,
    })),
  });

  const fullToken = encodeUtf8ToBase64Url(JSON.stringify(buildPayload(false)));
  if (fullToken.length <= MAX_SAFE_QUERY_CHARS) {
    return { token: fullToken, strippedBinaryMedia: false };
  }

  const compactToken = encodeUtf8ToBase64Url(JSON.stringify(buildPayload(true)));
  return { token: compactToken, strippedBinaryMedia: true };
}

export function deserializeWorldFromUrl(token: string): MemoryWorld | null {
  const json = decodeBase64UrlToUtf8(token);
  if (!json) return null;

  try {
    const parsed = JSON.parse(json) as CompactWorldPayload;
    if (!parsed || parsed.v !== 1 || !parsed.m || !MAP_THEMES[parsed.m]) {
      return null;
    }

    const theme = MAP_THEMES[parsed.m];
    const rawMem = Array.isArray(parsed.mem) && parsed.mem.length > 0 ? parsed.mem : [];
    const totalCount = Math.max(theme.hotspotTemplates.length, rawMem.length);

    const memories = Array.from({ length: totalCount }, (_, idx) => {
      const tpl = theme.hotspotTemplates[idx];
      const fallbackTpl = theme.hotspotTemplates[idx % theme.hotspotTemplates.length];
      const m = rawMem[idx];
      return {
        id: `${parsed.id}-slot-${idx}`,
        slotIndex: idx,
        hotspotLabel: tpl ? tpl.hotspotLabel : `Halaman Album #${idx + 1}`,
        mountStyle: tpl ? tpl.mountStyle : ("album" as const),
        title: m?.t || `Kenangan ${idx + 1}`,
        story: m?.s || "",
        dateLabel: m?.d || "Momen Spesial",
        authorName: m?.a || parsed.cn || "Sahabat",
        imageUrl: unpackImageRef(m?.img || "", idx),
        voiceNoteLabel: m?.vl,
        position: tpl ? tpl.position : ([0, 0.85, 0] as [number, number, number]),
        rotationY: tpl ? tpl.rotationY : 0,
        cameraPos: tpl ? tpl.cameraPos : fallbackTpl.cameraPos,
        cameraTarget: tpl ? tpl.cameraTarget : fallbackTpl.cameraTarget,
      };
    });

    return {
      id: parsed.id || "shared-world",
      slug: parsed.id || "shared-world",
      title: parsed.t || "Dunia Kenangan",
      subtitle: parsed.st || theme.tagline,
      creatorName: parsed.cn || "Anonim",
      mapId: parsed.m,
      passTier: parsed.pt || "starter",
      privacyMode: parsed.pm || "unlisted",
      pinCode: parsed.pin,
      giftWrapEnabled: parsed.gw === 1,
      sharedWorldEnabled: parsed.sw === 1,
      melodyId: parsed.ml || "music-box-dawn",
      lightingMood: parsed.lm ?? "morning",
      avatar: parsed.av ?? { ...DEFAULT_AVATAR, coatColor: theme.palette.accent },
      decorProps: parsed.dp ?? [],
      candlesLit: parsed.cl === 1,
      memories,
      timeCapsule: {
        enabled: parsed.tc?.e === 1,
        unlockAtIso: parsed.tc?.u || new Date(Date.now() + 86400000 * 30).toISOString(),
        recipientName: parsed.tc?.rn || "Masa Depan",
        sealedHint: parsed.tc?.sh || "Kapsul waktu rahasia",
        secretLetter: parsed.tc?.sl || "",
      },
      portal: {
        enabled: parsed.p?.e === 1,
        targetWorldId: parsed.p?.tw || "sweetheart-garden",
        portalLabel: parsed.p?.pl || "Menuju Pulau Berikutnya",
      },
      lanterns: Array.isArray(parsed.ln)
        ? parsed.ln.map((item, idx) => ({
            id: `shared-l-${idx}`,
            senderName: item.sn || "Tamu",
            message: item.msg || "",
            createdAt: "Baru saja",
            colorHex: item.c || "#F2C96B",
          }))
        : [],
      collaborators: [
        {
          id: "shared-owner",
          name: parsed.cn || "Pemilik",
          coatColor: theme.palette.accent,
          role: "Pemilik",
        },
      ],
      createdAt: new Date().toISOString(),
    };
  } catch {
    return null;
  }
}
