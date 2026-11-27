import { create } from "zustand";
import { CURATED_WORLDS } from "@/lib/sampleWorlds";
import {
  CharacterCustomization,
  LightingMood,
  MemorySlot,
  MemoryWorld,
  WishingLantern,
} from "@/types/memory";

const STORAGE_KEY = "memoryverse_user_worlds_v1";
const OWNER_PINS_KEY = "memoryverse_owner_pins_v1";

function loadOwnerPins(): Record<string, string> {
  if (typeof window === "undefined") return {};
  try {
    const raw = window.localStorage.getItem(OWNER_PINS_KEY);
    return raw ? JSON.parse(raw) : {};
  } catch {
    return {};
  }
}

function saveOwnerPin(worldId: string, pin?: string) {
  if (typeof window === "undefined") return;
  try {
    const pins = loadOwnerPins();
    if (pin) pins[worldId] = pin;
    else delete pins[worldId];
    window.localStorage.setItem(OWNER_PINS_KEY, JSON.stringify(pins));
  } catch {
    // Ignore storage errors
  }
}

function loadStoredWorlds(): MemoryWorld[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function saveStoredWorlds(worlds: MemoryWorld[]): boolean {
  if (typeof window === "undefined") return false;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(worlds));
    return true;
  } catch {
    try {
      const trimmed = worlds.map((w) => ({
        ...w,
        memories: w.memories.map((m) => ({
          ...m,
          voiceNoteUrl:
            m.voiceNoteUrl && m.voiceNoteUrl.length > 60_000 ? undefined : m.voiceNoteUrl,
        })),
      }));
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(trimmed));
      return true;
    } catch {
      return false;
    }
  }
}

interface MemoryStoreState {
  hydrated: boolean;
  userWorlds: MemoryWorld[];
  hydrate: () => Promise<void>;
  getAllWorlds: () => MemoryWorld[];
  getWorldById: (id: string) => MemoryWorld | undefined;
  fetchServerWorld: (id: string) => Promise<MemoryWorld | null>;
  verifyServerPin: (id: string, pin: string) => Promise<{ valid: boolean; world?: MemoryWorld }>;
  saveWorld: (world: MemoryWorld) => Promise<void>;
  deleteWorld: (id: string) => Promise<void>;
  addLantern: (worldId: string, lantern: WishingLantern) => void;
  addSharedMemory: (worldId: string, slotIndex: number, updated: Partial<MemorySlot>) => void;
  toggleCandles: (worldId: string, lit: boolean) => void;
  updateLightingMood: (worldId: string, mood: LightingMood) => void;
  updateAvatar: (worldId: string, avatar: CharacterCustomization) => void;
  updateAppearance: (
    worldId: string,
    avatar: CharacterCustomization,
    mood: LightingMood
  ) => void;
}

export const useMemoryStore = create<MemoryStoreState>((set, get) => ({
  hydrated: false,
  userWorlds: [],

  hydrate: async () => {
    if (!get().hydrated) {
      const stored = loadStoredWorlds();
      set({ userWorlds: stored, hydrated: true });
    }

    // Sync with server DB when running on Node / Vercel / Local Server
    try {
      const res = await fetch("/api/worlds", { cache: "no-store" });
      if (res.ok) {
        const data = (await res.json()) as { worlds?: MemoryWorld[] };
        if (Array.isArray(data.worlds) && data.worlds.length > 0) {
          const local = get().userWorlds;
          const mergedMap = new Map<string, MemoryWorld>();
          const ownerPins = loadOwnerPins();
          for (const lw of local) mergedMap.set(lw.id, lw);
          for (const sw of data.worlds) {
            const existingLocal = mergedMap.get(sw.id);
            const savedPin = ownerPins[sw.id] || existingLocal?.pinCode;
            mergedMap.set(sw.id, savedPin ? { ...sw, pinCode: savedPin } : sw);
          }
          const merged = Array.from(mergedMap.values());
          saveStoredWorlds(merged);
          set({ userWorlds: merged });
        }
      }
    } catch {
      // Static hosting mode (e.g. GitHub Pages): local store remains authoritative
    }
  },

  getAllWorlds: () => {
    const userWorlds = get().userWorlds;
    const userIds = new Set(userWorlds.map((w) => w.id));
    const curatedRemaining = CURATED_WORLDS.filter((cw) => !userIds.has(cw.id));
    return [...userWorlds, ...curatedRemaining];
  },

  getWorldById: (id: string) => {
    const all = get().getAllWorlds();
    return all.find((w) => w.id === id || w.slug === id);
  },

  fetchServerWorld: async (id: string) => {
    try {
      const ownerPin = loadOwnerPins()[id];
      const headers: Record<string, string> = {};
      if (ownerPin) {
        headers["x-world-pin"] = ownerPin;
      }
      const res = await fetch(`/api/worlds/${encodeURIComponent(id)}`, {
        cache: "no-store",
        headers,
      });
      if (!res.ok) return null;
      const data = (await res.json()) as { world?: MemoryWorld };
      if (!data.world) return null;
      const hydratedWorld = ownerPin ? { ...data.world, pinCode: ownerPin } : data.world;
      const existing = get().userWorlds.filter((w) => w.id !== hydratedWorld.id);
      const next = [hydratedWorld, ...existing];
      set({ userWorlds: next });
      return hydratedWorld;
    } catch {
      return null;
    }
  },

  verifyServerPin: async (id: string, pin: string) => {
    try {
      const res = await fetch(`/api/worlds/${encodeURIComponent(id)}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ pin }),
      });
      if (!res.ok) {
        return { valid: false };
      }
      const data = (await res.json()) as { valid: boolean; world?: MemoryWorld };
      if (data.valid && data.world) {
        saveOwnerPin(id, pin);
        const unlockedWorld = { ...data.world, pinCode: pin };
        const existing = get().userWorlds.filter((w) => w.id !== unlockedWorld.id);
        set({ userWorlds: [unlockedWorld, ...existing] });
        return { valid: true, world: unlockedWorld };
      }
      return data;
    } catch {
      return { valid: false };
    }
  },

  saveWorld: async (world: MemoryWorld) => {
    saveOwnerPin(world.id, world.privacyMode === "pin_locked" ? world.pinCode : undefined);
    const existing = get().userWorlds.filter((w) => w.id !== world.id);
    const next = [world, ...existing];
    saveStoredWorlds(next);
    set({ userWorlds: next });

    try {
      await fetch("/api/worlds", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ world }),
      });
    } catch {
      // Offline / static fallback already saved locally
    }
  },

  deleteWorld: async (id: string) => {
    const next = get().userWorlds.filter((w) => w.id !== id);
    saveStoredWorlds(next);
    set({ userWorlds: next });

    try {
      await fetch(`/api/worlds/${encodeURIComponent(id)}`, {
        method: "DELETE",
      });
    } catch {
      // Ignore on static hosting
    }
  },

  addLantern: (worldId: string, lantern: WishingLantern) => {
    const target = get().getWorldById(worldId);
    if (!target) return;
    const updated: MemoryWorld = {
      ...target,
      lanterns: [lantern, ...target.lanterns],
    };
    const existing = get().userWorlds.filter((w) => w.id !== worldId);
    const next = [updated, ...existing];
    saveStoredWorlds(next);
    set({ userWorlds: next });

    fetch(`/api/worlds/${encodeURIComponent(worldId)}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ addLantern: lantern }),
    }).catch(() => {});
  },

  addSharedMemory: (worldId: string, slotIndex: number, patch: Partial<MemorySlot>) => {
    const target = get().getWorldById(worldId);
    if (!target) return;
    const updatedMemories = target.memories.map((slot) =>
      slot.slotIndex === slotIndex ? { ...slot, ...patch } : slot
    );
    const updated = { ...target, memories: updatedMemories };
    const existing = get().userWorlds.filter((w) => w.id !== worldId);
    const next = [updated, ...existing];
    saveStoredWorlds(next);
    set({ userWorlds: next });

    fetch(`/api/worlds/${encodeURIComponent(worldId)}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ updateSlot: { slotIndex, patch } }),
    }).catch(() => {});
  },

  toggleCandles: (worldId: string, lit: boolean) => {
    const target = get().getWorldById(worldId);
    if (!target) return;
    const updated = { ...target, candlesLit: lit };
    const existing = get().userWorlds.filter((w) => w.id !== worldId);
    const next = [updated, ...existing];
    saveStoredWorlds(next);
    set({ userWorlds: next });

    fetch(`/api/worlds/${encodeURIComponent(worldId)}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ candlesLit: lit }),
    }).catch(() => {});
  },

  updateLightingMood: (worldId: string, mood: LightingMood) => {
    const target = get().getWorldById(worldId);
    if (!target) return;
    const updated = { ...target, lightingMood: mood };
    const existing = get().userWorlds.filter((w) => w.id !== worldId);
    const next = [updated, ...existing];
    saveStoredWorlds(next);
    set({ userWorlds: next });

    fetch(`/api/worlds/${encodeURIComponent(worldId)}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ lightingMood: mood }),
    }).catch(() => {});
  },

  updateAvatar: (worldId: string, avatar: CharacterCustomization) => {
    const target = get().getWorldById(worldId);
    if (!target) return;
    const updated = { ...target, avatar };
    const existing = get().userWorlds.filter((w) => w.id !== worldId);
    const next = [updated, ...existing];
    saveStoredWorlds(next);
    set({ userWorlds: next });

    fetch(`/api/worlds/${encodeURIComponent(worldId)}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ avatar }),
    }).catch(() => {});
  },

  updateAppearance: (worldId: string, avatar: CharacterCustomization, mood: LightingMood) => {
    const target = get().getWorldById(worldId);
    if (!target) return;
    const updated = { ...target, avatar, lightingMood: mood };
    const existing = get().userWorlds.filter((w) => w.id !== worldId);
    const next = [updated, ...existing];
    saveStoredWorlds(next);
    set({ userWorlds: next });

    fetch(`/api/worlds/${encodeURIComponent(worldId)}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ avatar, lightingMood: mood }),
    }).catch(() => {});
  },
}));
