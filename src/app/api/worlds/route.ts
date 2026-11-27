import { NextRequest, NextResponse } from "next/server";
import { dbListUserWorlds, dbSaveWorld, sanitizeWorldForClient } from "@/lib/serverDb";
import { MemoryWorld } from "@/types/memory";

export const dynamic = "force-dynamic";

export async function GET() {
  const worlds = await dbListUserWorlds();
  const safeList = worlds.map((w) => sanitizeWorldForClient(w, w.pinCode));
  return NextResponse.json({ worlds: safeList });
}

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json()) as { world?: MemoryWorld };
    if (!body?.world || !body.world.id || !body.world.mapId) {
      return NextResponse.json(
        { error: "Data dunia kenangan tidak lengkap." },
        { status: 400 }
      );
    }

    const saved = await dbSaveWorld(body.world);
    return NextResponse.json({
      world: sanitizeWorldForClient(saved, body.world.pinCode),
    });
  } catch {
    return NextResponse.json(
      { error: "Gagal menyimpan dunia kenangan di server." },
      { status: 500 }
    );
  }
}
