import { promises as fs } from "fs";
import path from "path";
import { isCapsuleUnlocked, sanitizePinCode } from "@/lib/capsule";
import { CURATED_WORLDS } from "@/lib/sampleWorlds";
import { MemoryWorld } from "@/types/memory";

const DATA_DIR = path.join(process.cwd(), "data");
const DB_FILE = path.join(DATA_DIR, "worlds-db.json");
const DB_TMP_FILE = path.join(DATA_DIR, "worlds-db.tmp.json");

const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL;
const SUPABASE_SERVICE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY;

const globalForDb = globalThis as unknown as {
  __mvDbCache?: Record<string, MemoryWorld>;
  __mvLoadPromise?: Promise<Record<string, MemoryWorld>>;
  __mvWriteQueue?: Promise<void>;
};

function hasSupabaseConfig(): boolean {
  return Boolean(SUPABASE_URL && SUPABASE_SERVICE_KEY);
}

async function readLocalJsonDb(): Promise<Record<string, MemoryWorld>> {
  if (globalForDb.__mvDbCache) {
    return globalForDb.__mvDbCache;
  }
  if (!globalForDb.__mvLoadPromise) {
    globalForDb.__mvLoadPromise = (async () => {
      try {
        const raw = await fs.readFile(DB_FILE, "utf-8");
        const parsed = JSON.parse(raw);
        const valid =
          parsed && typeof parsed === "object" ? (parsed as Record<string, MemoryWorld>) : {};
        globalForDb.__mvDbCache = valid;
        return valid;
      } catch {
        const empty: Record<string, MemoryWorld> = {};
        globalForDb.__mvDbCache = empty;
        return empty;
      }
    })();
  }
  return globalForDb.__mvLoadPromise;
}

async function writeLocalJsonDb(records: Record<string, MemoryWorld>): Promise<void> {
  // Keep the single shared cache object reference intact across all concurrent requests
  globalForDb.__mvDbCache = records;
  const nextWrite = (globalForDb.__mvWriteQueue ?? Promise.resolve()).then(async () => {
    const serialized = JSON.stringify(globalForDb.__mvDbCache ?? {}, null, 2);
    await fs.mkdir(DATA_DIR, { recursive: true });
    try {
      await fs.writeFile(DB_TMP_FILE, serialized, "utf-8");
      await fs.rename(DB_TMP_FILE, DB_FILE);
    } catch {
      await fs.writeFile(DB_FILE, serialized, "utf-8");
    }
  });

  globalForDb.__mvWriteQueue = nextWrite.catch(() => {});
  await nextWrite;
}

export async function dbGetWorld(id: string): Promise<MemoryWorld | null> {
  if (hasSupabaseConfig()) {
    try {
      const res = await fetch(
        `${SUPABASE_URL}/rest/v1/memory_worlds?id=eq.${encodeURIComponent(id)}&select=payload`,
        {
          headers: {
            apikey: SUPABASE_SERVICE_KEY!,
            Authorization: `Bearer ${SUPABASE_SERVICE_KEY!}`,
          },
          cache: "no-store",
        }
      );
      if (res.ok) {
        const rows = (await res.json()) as Array<{ payload: MemoryWorld }>;
        if (rows[0]?.payload) return rows[0].payload;
      }
    } catch {
      // Fall back to local file store if network unreachable
    }
  }

  const records = await readLocalJsonDb();
  if (records[id]) return records[id];

  const curated = CURATED_WORLDS.find((w) => w.id === id || w.slug === id);
  return curated ?? null;
}

export async function dbListUserWorlds(): Promise<MemoryWorld[]> {
  if (hasSupabaseConfig()) {
    try {
      const res = await fetch(
        `${SUPABASE_URL}/rest/v1/memory_worlds?order=created_at.desc&limit=50&select=payload`,
        {
          headers: {
            apikey: SUPABASE_SERVICE_KEY!,
            Authorization: `Bearer ${SUPABASE_SERVICE_KEY!}`,
          },
          cache: "no-store",
        }
      );
      if (res.ok) {
        const rows = (await res.json()) as Array<{ payload: MemoryWorld }>;
        return rows.map((r) => r.payload);
      }
    } catch {
      // Fall back cleanly
    }
  }

  const records = await readLocalJsonDb();
  return Object.values(records).sort((a, b) =>
    (b.createdAt || "").localeCompare(a.createdAt || "")
  );
}

export async function dbSaveWorld(world: MemoryWorld): Promise<MemoryWorld> {
  if (hasSupabaseConfig()) {
    try {
      await fetch(`${SUPABASE_URL}/rest/v1/memory_worlds`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          apikey: SUPABASE_SERVICE_KEY!,
          Authorization: `Bearer ${SUPABASE_SERVICE_KEY!}`,
          Prefer: "resolution=merge-duplicates",
        },
        body: JSON.stringify({
          id: world.id,
          slug: world.slug,
          privacy_mode: world.privacyMode,
          unlock_at: world.timeCapsule.unlockAtIso,
          payload: world,
          created_at: world.createdAt,
        }),
      });
    } catch {
      // Continue saving locally as backup
    }
  }

  const records = await readLocalJsonDb();
  records[world.id] = world;
  await writeLocalJsonDb(records);
  return world;
}

export async function dbDeleteWorld(id: string): Promise<boolean> {
  if (hasSupabaseConfig()) {
    try {
      await fetch(`${SUPABASE_URL}/rest/v1/memory_worlds?id=eq.${encodeURIComponent(id)}`, {
        method: "DELETE",
        headers: {
          apikey: SUPABASE_SERVICE_KEY!,
          Authorization: `Bearer ${SUPABASE_SERVICE_KEY!}`,
        },
      });
    } catch {
      // Continue deleting locally
    }
  }

  const records = await readLocalJsonDb();
  if (!records[id]) return false;
  delete records[id];
  await writeLocalJsonDb(records);
  return true;
}

/**
 * Enforces strict server-side security before returning any MemoryWorld JSON to a client:
 * 1. Never exposes raw `pinCode` over the wire. If locked & unverified, marks `requiresServerPin: true`.
 * 2. Redacts `timeCapsule.secretLetter` & `secretImageUrl` on the server until `now >= unlockAtIso`.
 */
export function sanitizeWorldForClient(
  world: MemoryWorld,
  providedPin?: string | null,
  nowMs: number = Date.now()
): MemoryWorld {
  const capsuleUnlocked = isCapsuleUnlocked(world.timeCapsule, nowMs);
  const safeCapsule = capsuleUnlocked
    ? { ...world.timeCapsule, isRedactedByServer: false }
    : {
        ...world.timeCapsule,
        secretLetter: "",
        secretImageUrl: undefined,
        isRedactedByServer: true,
      };

  const isPinLocked = world.privacyMode === "pin_locked" && Boolean(world.pinCode);
  const pinMatches =
    !isPinLocked ||
    (Boolean(providedPin) &&
      sanitizePinCode(providedPin!) === sanitizePinCode(world.pinCode!));

  if (!pinMatches) {
    return {
      ...world,
      pinCode: undefined,
      requiresServerPin: true,
      // Redact private stories & photos until viewer enters the right PIN!
      memories: world.memories.map((m) => ({
        ...m,
        story: "",
        voiceNoteUrl: undefined,
      })),
      timeCapsule: {
        ...safeCapsule,
        secretLetter: "",
        secretImageUrl: undefined,
      },
    };
  }

  return {
    ...world,
    pinCode: undefined,
    requiresServerPin: false,
    timeCapsule: safeCapsule,
  };
}
