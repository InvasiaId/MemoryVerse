import { MemoryWorld, TimeCapsuleData } from "@/types/memory";

export interface CapsuleCountdown {
  isUnlocked: boolean;
  totalRemainingMs: number;
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
  formattedDate: string;
}

export function isCapsuleUnlocked(
  capsule: TimeCapsuleData,
  nowMs: number = Date.now()
): boolean {
  if (!capsule.enabled) return false;
  const unlockMs = Date.parse(capsule.unlockAtIso);
  if (Number.isNaN(unlockMs)) {
    // Edge case: invalid timestamp defaults to locked until fixed
    return false;
  }
  return nowMs >= unlockMs;
}

export function getCapsuleCountdown(
  capsule: TimeCapsuleData,
  nowMs: number = Date.now()
): CapsuleCountdown {
  const unlockMs = Date.parse(capsule.unlockAtIso);
  if (Number.isNaN(unlockMs)) {
    return {
      isUnlocked: false,
      totalRemainingMs: 0,
      days: 0,
      hours: 0,
      minutes: 0,
      seconds: 0,
      formattedDate: "Tanggal belum diatur",
    };
  }

  const diff = Math.max(0, unlockMs - nowMs);
  const isUnlocked = nowMs >= unlockMs;

  const totalSeconds = Math.floor(diff / 1000);
  const days = Math.floor(totalSeconds / 86400);
  const hours = Math.floor((totalSeconds % 86400) / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;

  const formattedDate = new Intl.DateTimeFormat("id-ID", {
    day: "numeric",
    month: "long",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(new Date(unlockMs));

  return {
    isUnlocked,
    totalRemainingMs: diff,
    days,
    hours,
    minutes,
    seconds,
    formattedDate,
  };
}

/**
 * Redacts secret letter & media when capsule is still locked so view layers never leak it prematurely.
 */
export function maskLockedCapsule(
  capsule: TimeCapsuleData,
  nowMs: number = Date.now()
): TimeCapsuleData {
  if (!capsule.enabled || isCapsuleUnlocked(capsule, nowMs)) {
    return capsule;
  }
  return {
    ...capsule,
    secretLetter: "",
    secretImageUrl: undefined,
  };
}

export function sanitizePinCode(raw: string): string {
  return raw.replace(/\D/g, "").slice(0, 6);
}

export function verifyWorldPin(world: MemoryWorld, inputPin: string): boolean {
  if (world.privacyMode !== "pin_locked" || !world.pinCode) {
    return true;
  }
  return sanitizePinCode(inputPin) === sanitizePinCode(world.pinCode);
}
