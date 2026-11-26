import { create } from "zustand";
import { CURATED_WORLDS } from "@/lib/sampleWorlds";
import { MemorySlot, MemoryWorld, WishingLantern } from "@/types/memory";

const STORAGE_KEY = "memoryverse_user_worlds_v1";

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
    // Edge case: QuotaExceededError when user uploads several large images/audio clips.
    // Trim oldest custom voice blobs first so world creation never crashes.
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
  hydrate: () => void;
  getAllWorlds: () => MemoryWorld[];
  getWorldById: (id: string) => MemoryWorld | undefined;
  saveWorld: (world: MemoryWorld) => void;
  addLantern: (worldId: string, lantern: WishingLantern) => void;
  addSharedMemory: (worldId: string, slotIndex: number, updated: Partial<MemorySlot>) => void;
  toggleCandles: (worldId: string, lit: boolean) => void;
}

export const useMemoryStore = create<MemoryStoreState>((set, get) => ({
  hydrated: false,
  userWorlds: [],

  hydrate: () => {
    if (get().hydrated) return;
    const stored = loadStoredWorlds();
    set({ userWorlds: stored, hydrated: true });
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

  saveWorld: (world: MemoryWorld) => {
    const existing = get().userWorlds.filter((w) => w.id !== world.id);
    const next = [world, ...existing];
    saveStoredWorlds(next);
    set({ userWorlds: next });
  },

  addLantern: (worldId: string, lantern: WishingLantern) => {
    const target = get().getWorldById(worldId);
    if (!target) return;
    const updated: MemoryWorld = {
      ...target,
      lanterns: [lantern, ...target.lanterns],
    };
    get().saveWorld(updated);
  },

  addSharedMemory: (worldId: string, slotIndex: number, patch: Partial<MemorySlot>) => {
    const target = get().getWorldById(worldId);
    if (!target) return;
    const updatedMemories = target.memories.map((slot) =>
      slot.slotIndex === slotIndex ? { ...slot, ...patch } : slot
    );
    get().saveWorld({ ...target, memories: updatedMemories });
  },

  toggleCandles: (worldId: string, lit: boolean) => {
    const target = get().getWorldById(worldId);
    if (!target) return;
    get().saveWorld({ ...target, candlesLit: lit });
  },
}));
