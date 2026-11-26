import { describe, expect, it } from "vitest";
import {
  getCapsuleCountdown,
  isCapsuleUnlocked,
  maskLockedCapsule,
  sanitizePinCode,
  verifyWorldPin,
} from "@/lib/capsule";
import { validateImageFile } from "@/lib/imageCompressor";
import { LIFE_MAP_LIST } from "@/lib/maps";
import { CURATED_WORLDS } from "@/lib/sampleWorlds";
import { deserializeWorldFromUrl, serializeWorldForUrl } from "@/lib/share";
import { MemoryWorld, TimeCapsuleData } from "@/types/memory";

describe("Time Capsule security & edge cases", () => {
  const sampleCapsule: TimeCapsuleData = {
    enabled: true,
    unlockAtIso: "2030-05-20T10:00:00.000Z",
    recipientName: "Raka & Nisa",
    sealedHint: "Untuk ulang tahun pernikahan",
    secretLetter: "Pesan rahasia yang tidak boleh bocor sebelum waktunya.",
    secretImageUrl: "data:image/svg+xml;utf8,secret",
  };

  it("keeps capsule locked and strips secret content before unlock timestamp", () => {
    const now = Date.parse("2026-11-26T12:00:00.000Z");
    expect(isCapsuleUnlocked(sampleCapsule, now)).toBe(false);

    const masked = maskLockedCapsule(sampleCapsule, now);
    expect(masked.secretLetter).toBe("");
    expect(masked.secretImageUrl).toBeUndefined();
    expect(masked.sealedHint).toBe(sampleCapsule.sealedHint);
  });

  it("unlocks at exact boundary millisecond and reveals secret letter", () => {
    const exactUnlock = Date.parse("2030-05-20T10:00:00.000Z");
    expect(isCapsuleUnlocked(sampleCapsule, exactUnlock)).toBe(true);

    const unmasked = maskLockedCapsule(sampleCapsule, exactUnlock);
    expect(unmasked.secretLetter).toContain("Pesan rahasia");
  });

  it("handles malformed or empty ISO date strings without throwing RangeError", () => {
    const broken: TimeCapsuleData = {
      ...sampleCapsule,
      unlockAtIso: "tanggal-rusak-tidak-valid",
    };
    expect(isCapsuleUnlocked(broken)).toBe(false);
    const countdown = getCapsuleCountdown(broken);
    expect(countdown.isUnlocked).toBe(false);
    expect(countdown.formattedDate).toBe("Tanggal belum diatur");
  });

  it("stays locked when capsule is disabled even if timestamp is in the past", () => {
    const disabledPast: TimeCapsuleData = {
      ...sampleCapsule,
      enabled: false,
      unlockAtIso: "2020-01-01T00:00:00.000Z",
    };
    expect(isCapsuleUnlocked(disabledPast, Date.parse("2026-11-26T00:00:00.000Z"))).toBe(false);
  });
});

describe("PIN privacy verification edge cases", () => {
  const baseWorld: MemoryWorld = {
    ...CURATED_WORLDS[0],
    privacyMode: "pin_locked",
    pinCode: "1402",
  };

  it("sanitizes non-digit input characters cleanly", () => {
    expect(sanitizePinCode(" 14-02 ab! ")).toBe("1402");
    expect(sanitizePinCode("123456789")).toBe("123456");
  });

  it("rejects wrong PIN and accepts matching sanitized PIN", () => {
    expect(verifyWorldPin(baseWorld, "9999")).toBe(false);
    expect(verifyWorldPin(baseWorld, "")).toBe(false);
    expect(verifyWorldPin(baseWorld, "14-02")).toBe(true);
  });

  it("always allows access when privacyMode is unlisted or public", () => {
    const unlistedWorld: MemoryWorld = { ...baseWorld, privacyMode: "unlisted" };
    expect(verifyWorldPin(unlistedWorld, "")).toBe(true);
  });
});

describe("Portable Share URL serialization & edge cases", () => {
  it("round-trips Unicode text, quotes, newlines, and PIN settings accurately", () => {
    const custom: MemoryWorld = {
      ...CURATED_WORLDS[0],
      id: "uji-pulau-1",
      title: "Kenangan “Raka & Nisa” — Musim Hujan",
      subtitle: "Baris pertama\nBaris kedua dengan karakter khusus: é, ü, Rp 50.000",
      privacyMode: "pin_locked",
      pinCode: "2512",
      giftWrapEnabled: true,
    };

    const { token, strippedBinaryMedia } = serializeWorldForUrl(custom);
    expect(strippedBinaryMedia).toBe(false);

    const restored = deserializeWorldFromUrl(token);
    expect(restored).not.toBeNull();
    expect(restored?.title).toBe(custom.title);
    expect(restored?.privacyMode).toBe("pin_locked");
    expect(restored?.pinCode).toBe("2512");
    expect(restored?.giftWrapEnabled).toBe(true);
  });

  it("gracefully strips oversized binary DataURLs so share URLs never exceed safe browser limits", () => {
    const hugeFakeImage = "data:image/webp;base64," + "A".repeat(40_000);
    const heavyWorld: MemoryWorld = {
      ...CURATED_WORLDS[1],
      memories: CURATED_WORLDS[1].memories.map((m) => ({
        ...m,
        imageUrl: hugeFakeImage,
      })),
    };

    const { token, strippedBinaryMedia } = serializeWorldForUrl(heavyWorld);
    expect(strippedBinaryMedia).toBe(true);
    expect(token.length).toBeLessThanOrEqual(6500);

    const restored = deserializeWorldFromUrl(token);
    expect(restored).not.toBeNull();
    expect(restored?.memories[0].imageUrl.startsWith("data:image/svg+xml")).toBe(true);
  });

  it("returns null instead of crashing on truncated or corrupted URL tokens", () => {
    expect(deserializeWorldFromUrl("")).toBeNull();
    expect(deserializeWorldFromUrl("%%%not-valid-base64%%%")).toBeNull();
    expect(deserializeWorldFromUrl("eyJ2IjoxLCJtIjoiaW52YWxpZC1tYXAifQ")).toBeNull();
  });
});

describe("Image upload validation & Curated World graph integrity", () => {
  it("validates image mime types and 15MB upper limit", () => {
    expect(validateImageFile(null)).toContain("Pilih file");

    const pdfMock = { type: "application/pdf", size: 1024 } as File;
    expect(validateImageFile(pdfMock)).toContain("harus berupa gambar");

    const hugeImgMock = { type: "image/jpeg", size: 20 * 1024 * 1024 } as File;
    expect(validateImageFile(hugeImgMock)).toContain("maksimal 15 MB");

    const validImgMock = { type: "image/webp", size: 500 * 1024 } as File;
    expect(validateImageFile(validImgMock)).toBeNull();
  });

  it("ensures every curated world links to an existing Memory Portal target and valid map coordinates", () => {
    const ids = new Set(CURATED_WORLDS.map((w) => w.id));
    for (const world of CURATED_WORLDS) {
      expect(ids.has(world.portal.targetWorldId)).toBe(true);
      expect(world.memories.length).toBeGreaterThanOrEqual(4);
      for (const slot of world.memories) {
        expect(slot.position.every((n) => Number.isFinite(n))).toBe(true);
        expect(slot.cameraPos.every((n) => Number.isFinite(n))).toBe(true);
      }
    }
    expect(LIFE_MAP_LIST.length).toBe(5);
  });
});
