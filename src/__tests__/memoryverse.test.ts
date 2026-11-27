import { describe, expect, it } from "vitest";
import {
  getCapsuleCountdown,
  isCapsuleUnlocked,
  maskLockedCapsule,
  sanitizePinCode,
  verifyWorldPin,
} from "@/lib/capsule";
import { validateImageFile } from "@/lib/imageCompressor";
import { LIFE_MAP_LIST, MAP_THEMES } from "@/lib/maps";
import { CURATED_WORLDS } from "@/lib/sampleWorlds";
import { dbDeleteWorld, dbGetWorld, dbSaveWorld, sanitizeWorldForClient } from "@/lib/serverDb";
import { deserializeWorldFromUrl, serializeWorldForUrl } from "@/lib/share";
import { resolveWalkStep } from "@/components/canvas/DioramaCanvas";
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

  it("prevents player character from walking out of room bounds or through furniture obstacles", () => {
    const bedroom = MAP_THEMES["campus-loft"];
    // Attempting to walk past east boundary clamps cleanly at walkBounds.maxX
    const [clampedX] = resolveWalkStep(5.0, 2.0, 9.5, 2.0, bedroom);
    expect(clampedX).toBeLessThanOrEqual(bedroom.walkBounds.maxX);

    // Attempting to walk straight into the center cake table in birthday-bakery blocks entry cleanly
    const bakery = MAP_THEMES["birthday-bakery"];
    const [safeX, safeZ] = resolveWalkStep(0.0, 2.0, 0.0, 0.2, bakery);
    expect(safeX).toBe(0.0);
    expect(safeZ).toBe(2.0);
  });
});

describe("Server-side redaction, multi-photo album, & avatar customization", () => {
  it("redacts PIN-locked stories and future Time Capsule secrets on the server", () => {
    const lockedWorld: MemoryWorld = {
      ...CURATED_WORLDS[0],
      privacyMode: "pin_locked",
      pinCode: "2508",
      timeCapsule: {
        enabled: true,
        unlockAtIso: "2032-01-01T00:00:00.000Z",
        recipientName: "Masa Depan",
        sealedHint: "Petunjuk luar",
        secretLetter: "SURAT_RAHASIA_SERVER",
      },
    };

    const unverified = sanitizeWorldForClient(
      lockedWorld,
      null,
      Date.parse("2026-11-27T00:00:00.000Z")
    );
    expect(unverified.requiresServerPin).toBe(true);
    expect(unverified.pinCode).toBeUndefined();
    expect(unverified.memories[0].story).toBe("");
    expect(unverified.timeCapsule.secretLetter).toBe("");

    const verifiedPin = sanitizeWorldForClient(
      lockedWorld,
      "2508",
      Date.parse("2026-11-27T00:00:00.000Z")
    );
    expect(verifiedPin.requiresServerPin).toBe(false);
    expect(verifiedPin.pinCode).toBeUndefined();
    expect(verifiedPin.memories[0].story.length).toBeGreaterThan(5);
    // Still locked by future Time Capsule date even after PIN unlock!
    expect(verifiedPin.timeCapsule.secretLetter).toBe("");
    expect(verifiedPin.timeCapsule.isRedactedByServer).toBe(true);
  });

  it("never embeds future-locked Time Capsule secret text inside portable URL tokens and preserves >4 album slots", () => {
    const eightSlots = Array.from({ length: 8 }, (_, idx) => ({
      ...CURATED_WORLDS[3].memories[idx % 4],
      id: `slot-${idx}`,
      slotIndex: idx,
      title: `Halaman Kenangan ${idx + 1}`,
    }));

    const multiWorld: MemoryWorld = {
      ...CURATED_WORLDS[3],
      lightingMood: "night",
      avatar: {
        skinTone: "#F3CFB3",
        hairStyle: "ponytail",
        hairColor: "#262024",
        coatColor: "#4E9A76",
        accessory: "glasses",
      },
      decorProps: ["sleeping-cat", "acoustic-guitar"],
      memories: eightSlots,
      timeCapsule: {
        enabled: true,
        unlockAtIso: "2099-01-01T00:00:00.000Z",
        recipientName: "Masa Depan",
        sealedHint: "Segel Rapat",
        secretLetter: "TIDAK_BOLEH_BOCOR_DI_URL",
      },
    };

    const { token } = serializeWorldForUrl(multiWorld);
    const restored = deserializeWorldFromUrl(token);
    expect(restored).not.toBeNull();
    expect(restored?.memories.length).toBe(8);
    expect(restored?.lightingMood).toBe("night");
    expect(restored?.avatar?.hairStyle).toBe("ponytail");
    expect(restored?.avatar?.accessory).toBe("glasses");
    expect(restored?.decorProps).toContain("sleeping-cat");
    expect(restored?.timeCapsule.secretLetter).toBe("");
    // Extra album slots (#5..#8) must target the 3D Scrapbook Album Stand rather than Frame #1
    const chapelTheme = MAP_THEMES[CURATED_WORLDS[3].mapId];
    expect(restored?.memories[4].mountStyle).toBe("album");
    expect(restored?.memories[4].cameraPos).toEqual(chapelTheme.albumCameraPos);
  });

  it("keeps per-map 3D decor anchors and album stands clear of Koi ponds and room obstacles", () => {
    for (const theme of LIFE_MAP_LIST) {
      expect(theme.albumBookPos.length).toBe(3);
      expect(theme.albumCameraPos.length).toBe(3);
      const anchorEntries = Object.entries(theme.decorAnchors);
      expect(anchorEntries.length).toBe(5);

      const allPlacedPoints = [...anchorEntries.map(([, pos]) => pos), theme.albumBookPos];
      for (const [px, py, pz] of allPlacedPoints) {
        expect(Number.isFinite(px) && Number.isFinite(py) && Number.isFinite(pz)).toBe(true);
        for (const box of theme.obstacles) {
          const insideObstacle =
            px > box.minX && px < box.maxX && pz > box.minZ && pz < box.maxZ;
          expect(insideObstacle).toBe(false);
        }
      }
    }
  });

  it("handles concurrent dbSaveWorld and dbGetWorld calls without file truncation races", async () => {
    const testIds = ["concurrent-test-a", "concurrent-test-b", "concurrent-test-c"];
    await Promise.all(
      testIds.map((id, i) =>
        dbSaveWorld({
          ...CURATED_WORLDS[0],
          id,
          slug: id,
          title: `Concurrent World ${i}`,
        })
      )
    );

    const fetched = await Promise.all(testIds.map((id) => dbGetWorld(id)));
    for (let i = 0; i < testIds.length; i++) {
      expect(fetched[i]).not.toBeNull();
      expect(fetched[i]?.title).toBe(`Concurrent World ${i}`);
    }

    await Promise.all(testIds.map((id) => dbDeleteWorld(id)));
  });
});
