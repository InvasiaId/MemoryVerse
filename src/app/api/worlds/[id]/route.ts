import { NextRequest, NextResponse } from "next/server";
import { sanitizePinCode } from "@/lib/capsule";
import {
  dbDeleteWorld,
  dbGetWorld,
  dbSaveWorld,
  sanitizeWorldForClient,
} from "@/lib/serverDb";
import {
  CharacterCustomization,
  LightingMood,
  MemorySlot,
  WishingLantern,
} from "@/types/memory";

export const dynamic = "force-dynamic";

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const world = await dbGetWorld(id);
  if (!world) {
    return NextResponse.json({ error: "Dunia tidak ditemukan." }, { status: 404 });
  }

  const pinHeader = req.headers.get("x-world-pin") ?? req.nextUrl.searchParams.get("pin");
  return NextResponse.json({
    world: sanitizeWorldForClient(world, pinHeader),
  });
}

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  // Server-side PIN verification endpoint
  const { id } = await params;
  const world = await dbGetWorld(id);
  if (!world) {
    return NextResponse.json({ error: "Dunia tidak ditemukan." }, { status: 404 });
  }

  const body = (await req.json().catch(() => ({}))) as { pin?: string };
  if (world.privacyMode === "pin_locked" && world.pinCode) {
    const cleanInput = sanitizePinCode(body.pin ?? "");
    const cleanExpected = sanitizePinCode(world.pinCode);
    if (cleanInput !== cleanExpected) {
      return NextResponse.json(
        { valid: false, error: "Kode PIN belum sesuai." },
        { status: 403 }
      );
    }
  }

  return NextResponse.json({
    valid: true,
    world: sanitizeWorldForClient(world, world.pinCode),
  });
}

export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const world = await dbGetWorld(id);
  if (!world) {
    return NextResponse.json({ error: "Dunia tidak ditemukan." }, { status: 404 });
  }

  const body = (await req.json()) as {
    addLantern?: WishingLantern;
    updateSlot?: { slotIndex: number; patch: Partial<MemorySlot> };
    candlesLit?: boolean;
    lightingMood?: LightingMood;
    avatar?: CharacterCustomization;
  };

  let updated = { ...world };

  if (body.addLantern) {
    updated = {
      ...updated,
      lanterns: [body.addLantern, ...updated.lanterns],
    };
  }

  if (body.updateSlot) {
    const { slotIndex, patch } = body.updateSlot;
    updated = {
      ...updated,
      memories: updated.memories.map((slot) =>
        slot.slotIndex === slotIndex ? { ...slot, ...patch } : slot
      ),
    };
  }

  if (typeof body.candlesLit === "boolean") {
    updated = { ...updated, candlesLit: body.candlesLit };
  }

  if (body.lightingMood) {
    updated = { ...updated, lightingMood: body.lightingMood };
  }

  if (body.avatar) {
    updated = { ...updated, avatar: body.avatar };
  }

  await dbSaveWorld(updated);
  return NextResponse.json({
    world: sanitizeWorldForClient(updated, updated.pinCode),
  });
}

export async function DELETE(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const deleted = await dbDeleteWorld(id);
  return NextResponse.json({ deleted });
}
