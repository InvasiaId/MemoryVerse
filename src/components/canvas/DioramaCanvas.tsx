"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { ContactShadows, OrbitControls } from "@react-three/drei";
import type { OrbitControls as OrbitControlsImpl } from "three-stdlib";
import {
  CassetteIcon,
  LockKeyIcon,
  PolaroidIcon,
  PortalArchIcon,
  TimeCapsuleIcon,
} from "@/components/ui/Icons";
import { isCapsuleUnlocked } from "@/lib/capsule";
import { MAP_THEMES } from "@/lib/maps";
import { MemoryWorld } from "@/types/memory";
import {
  CozySpiritCollaborators3D,
  FloatingWishingLanterns3D,
  MemoryPortalArch3D,
  PolaroidStand3D,
  RetroCassettePlayer3D,
  StratifiedIslandBase,
  TimeCapsuleChest3D,
} from "./DioramaProps";
import { MapEnvironmentSwitch } from "./MapEnvironments";

export type CameraFocusTarget =
  | { kind: "overview" }
  | { kind: "slot"; slotIndex: number }
  | { kind: "capsule" };

interface PinAnchor {
  key: string;
  worldPos: [number, number, number];
}

function formatPinText(raw: string, maxChars: number): string {
  const clean = raw.trim();
  if (clean.length <= maxChars) return clean;
  return `${clean.slice(0, maxChars - 1).trimEnd()}…`;
}

/**
 * Projects 3D anchor points directly onto pure React DOM overlay elements via refs at 60fps.
 * Avoids @react-three/drei <Html> root unmount bugs in React 19, keeps pin sizes crisp
 * regardless of camera zoom, and clips cleanly inside the canvas bounds.
 */
function ScreenSpacePinProjector({
  anchors,
  pinRefs,
}: {
  anchors: PinAnchor[];
  pinRefs: React.MutableRefObject<Record<string, HTMLButtonElement | null>>;
}) {
  const { camera, size } = useThree();
  const tempVec = useMemo(() => new THREE.Vector3(), []);

  useFrame(() => {
    const padX = 24;
    const padTop = 52;
    const padBottom = 48;

    for (const anchor of anchors) {
      const el = pinRefs.current[anchor.key];
      if (!el) continue;

      tempVec.set(anchor.worldPos[0], anchor.worldPos[1], anchor.worldPos[2]);
      tempVec.project(camera);

      // Hide pins behind camera or far outside canvas viewport
      if (
        tempVec.z > 1 ||
        tempVec.x < -0.96 ||
        tempVec.x > 0.96 ||
        tempVec.y < -0.92 ||
        tempVec.y > 0.92
      ) {
        el.style.opacity = "0";
        el.style.pointerEvents = "none";
        continue;
      }

      const rawX = (tempVec.x * 0.5 + 0.5) * size.width;
      const rawY = (-tempVec.y * 0.5 + 0.5) * size.height;

      // Hide if overlapping reserved top/bottom HUD chrome in fullscreen viewer
      if (rawX < padX || rawX > size.width - padX || rawY < padTop || rawY > size.height - padBottom) {
        el.style.opacity = "0";
        el.style.pointerEvents = "none";
        continue;
      }

      el.style.opacity = "1";
      el.style.pointerEvents = "auto";
      el.style.transform = `translate3d(${rawX.toFixed(1)}px, ${rawY.toFixed(1)}px, 0) translate(-50%, -100%)`;
    }
  });

  return null;
}

function SmoothCameraRig({
  world,
  focusTarget,
  autoRotateIdle,
}: {
  world: MemoryWorld;
  focusTarget: CameraFocusTarget;
  autoRotateIdle: boolean;
}) {
  const { camera } = useThree();
  const controlsRef = useRef<OrbitControlsImpl | null>(null);
  const animatingRef = useRef(false);
  const desiredPos = useRef(new THREE.Vector3(...MAP_THEMES[world.mapId].defaultCameraPos));
  const desiredLook = useRef(new THREE.Vector3(...MAP_THEMES[world.mapId].defaultCameraTarget));

  useEffect(() => {
    const theme = MAP_THEMES[world.mapId];
    if (focusTarget.kind === "slot") {
      const slot = world.memories[focusTarget.slotIndex];
      if (slot) {
        desiredPos.current.set(...slot.cameraPos);
        desiredLook.current.set(...slot.cameraTarget);
        animatingRef.current = true;
        return;
      }
    }
    if (focusTarget.kind === "capsule") {
      desiredPos.current.set(...theme.capsuleCameraPos);
      desiredLook.current.set(...theme.capsulePos);
      animatingRef.current = true;
      return;
    }
    desiredPos.current.set(...theme.defaultCameraPos);
    desiredLook.current.set(...theme.defaultCameraTarget);
    animatingRef.current = true;
  }, [world.id, world.mapId, world.memories, focusTarget]);

  useFrame((_, delta) => {
    const controls = controlsRef.current;
    if (!controls) return;

    if (animatingRef.current) {
      const step = 1 - Math.exp(-4.2 * Math.min(delta, 0.05));
      camera.position.lerp(desiredPos.current, step);
      controls.target.lerp(desiredLook.current, step);

      if (
        camera.position.distanceTo(desiredPos.current) < 0.04 &&
        controls.target.distanceTo(desiredLook.current) < 0.04
      ) {
        animatingRef.current = false;
      }
    }
    controls.update();
  });

  return (
    <OrbitControls
      ref={controlsRef}
      makeDefault
      enablePan={false}
      enableDamping
      dampingFactor={0.07}
      minDistance={2.6}
      maxDistance={11.2}
      minPolarAngle={Math.PI / 6.2}
      maxPolarAngle={Math.PI / 2.22}
      autoRotate={autoRotateIdle && focusTarget.kind === "overview"}
      autoRotateSpeed={0.48}
      onStart={() => {
        animatingRef.current = false;
      }}
    />
  );
}

function detectWebGLSupport(): boolean {
  if (typeof window === "undefined") return true;
  try {
    const canvas = document.createElement("canvas");
    return Boolean(
      window.WebGLRenderingContext &&
        (canvas.getContext("webgl2") || canvas.getContext("webgl"))
    );
  } catch {
    return false;
  }
}

export interface DioramaCanvasProps {
  world: MemoryWorld;
  selectedSlotIndex: number | null;
  focusTarget: CameraFocusTarget;
  autoRotateIdle?: boolean;
  compactPins?: boolean;
  hidePins?: boolean;
  isPlayingCassette?: boolean;
  canvasRef?: React.RefObject<HTMLCanvasElement | null>;
  onSelectSlot: (slotIndex: number) => void;
  onSelectCapsule: () => void;
  onTraversePortal: () => void;
  onToggleCassette: () => void;
  onToggleCandles?: () => void;
}

export function DioramaCanvas({
  world,
  selectedSlotIndex,
  focusTarget,
  autoRotateIdle = true,
  compactPins = false,
  hidePins = false,
  isPlayingCassette = false,
  canvasRef,
  onSelectSlot,
  onSelectCapsule,
  onTraversePortal,
  onToggleCassette,
  onToggleCandles,
}: DioramaCanvasProps) {
  const [webglAvailable, setWebglAvailable] = useState(true);
  const [sceneReady, setSceneReady] = useState(false);
  const pinRefs = useRef<Record<string, HTMLButtonElement | null>>({});

  const theme = MAP_THEMES[world.mapId] ?? MAP_THEMES["sweetheart-garden"];
  const unlocked = isCapsuleUnlocked(world.timeCapsule);
  const worldYOffset = -0.35;

  useEffect(() => {
    setWebglAvailable(detectWebGLSupport());
  }, []);

  const anchors = useMemo<PinAnchor[]>(() => {
    const list: PinAnchor[] = world.memories.map((slot) => ({
      key: `slot-${slot.slotIndex}`,
      worldPos: [slot.position[0], slot.position[1] + worldYOffset + 0.68, slot.position[2]],
    }));

    if (world.timeCapsule.enabled) {
      list.push({
        key: "capsule",
        worldPos: [
          theme.capsulePos[0],
          theme.capsulePos[1] + worldYOffset + 0.72,
          theme.capsulePos[2],
        ],
      });
    }

    if (world.portal.enabled && !compactPins) {
      list.push({
        key: "portal",
        worldPos: [
          theme.portalPos[0],
          theme.portalPos[1] + worldYOffset + 1.82,
          theme.portalPos[2],
        ],
      });
    }

    list.push({
      key: "cassette",
      worldPos: [
        theme.cassettePos[0],
        theme.cassettePos[1] + worldYOffset + 0.42,
        theme.cassettePos[2],
      ],
    });

    return list;
  }, [world.memories, world.timeCapsule.enabled, world.portal.enabled, theme, compactPins]);

  if (!webglAvailable) {
    return (
      <div
        className="w-full h-full flex flex-col items-center justify-center p-6 text-center rounded-3xl border border-[#E5DDD0]"
        style={{
          background: `linear-gradient(180deg, ${theme.palette.bgTop} 0%, ${theme.palette.bgBottom} 100%)`,
        }}
      >
        <p className="font-display text-xl font-semibold text-[#2A2730] mb-2">{world.title}</p>
        <p className="text-sm text-[#655E6E] max-w-md mb-5">
          Mode pratinjau ringan aktif untuk perangkat ini. Pilih kenangan di bawah untuk membuka cerita lengkapnya.
        </p>
        <div className="flex flex-wrap justify-center gap-2.5">
          {world.memories.map((slot) => (
            <button
              key={slot.id}
              type="button"
              onClick={() => onSelectSlot(slot.slotIndex)}
              className="mv-btn-secondary px-3.5 py-2 text-xs"
            >
              {slot.title}
            </button>
          ))}
          {world.timeCapsule.enabled && (
            <button type="button" onClick={onSelectCapsule} className="mv-btn-primary px-3.5 py-2 text-xs">
              Time Capsule
            </button>
          )}
        </div>
      </div>
    );
  }

  return (
    <div
      className="relative w-full h-full select-none overflow-hidden"
      style={{
        background: `linear-gradient(180deg, ${theme.palette.bgTop} 0%, ${theme.palette.bgBottom} 100%)`,
      }}
    >
      {!sceneReady && (
        <div className="absolute inset-0 flex items-center justify-center pointer-events-none z-0">
          <span className="rounded-full bg-[#FFFDF9]/85 border border-[#E5DDD0] px-3.5 py-1.5 text-xs font-medium text-[#655E6E]">
            Menata cahaya pulau...
          </span>
        </div>
      )}

      <Canvas
        shadows="percentage"
        dpr={[1, 1.75]}
        camera={{ position: theme.defaultCameraPos, fov: 42, near: 0.1, far: 60 }}
        gl={{ antialias: true, alpha: true, preserveDrawingBuffer: true }}
        onCreated={({ gl }) => {
          if (canvasRef) {
            canvasRef.current = gl.domElement;
          }
          setSceneReady(true);
        }}
      >
        <hemisphereLight args={[theme.palette.hemiSky, theme.palette.hemiGround, 1.35]} />
        <directionalLight
          position={[5.5, 8.5, 5.2]}
          intensity={1.75}
          color={theme.palette.sunColor}
          castShadow
          shadow-mapSize-width={1024}
          shadow-mapSize-height={1024}
          shadow-camera-near={1}
          shadow-camera-far={24}
          shadow-camera-left={-5}
          shadow-camera-right={5}
          shadow-camera-top={5}
          shadow-camera-bottom={-5}
          shadow-bias={-0.0006}
        />

        {/* Keyed by world.id so portal transitions always mount fresh textures and geometry */}
        <group key={world.id} position={[0, worldYOffset, 0]}>
          <StratifiedIslandBase
            grassColor={theme.palette.grassTop}
            earthColor={theme.palette.earthRim}
          />

          <MapEnvironmentSwitch
            mapId={world.mapId}
            candlesLit={world.candlesLit}
            onToggleCandles={onToggleCandles}
          />

          {world.memories.map((slot) => (
            <PolaroidStand3D
              key={slot.id}
              slot={slot}
              isSelected={selectedSlotIndex === slot.slotIndex}
              accentColor={theme.palette.accent}
              onSelect={onSelectSlot}
            />
          ))}

          <TimeCapsuleChest3D
            capsule={world.timeCapsule}
            isUnlocked={unlocked}
            position={theme.capsulePos}
            onSelect={onSelectCapsule}
          />

          <MemoryPortalArch3D
            portal={world.portal}
            position={theme.portalPos}
            accentColor={theme.palette.accent}
            onTraverse={onTraversePortal}
          />

          <RetroCassettePlayer3D
            position={theme.cassettePos}
            isPlaying={isPlayingCassette}
            onTogglePlay={onToggleCassette}
          />

          <FloatingWishingLanterns3D lanterns={world.lanterns} />

          <CozySpiritCollaborators3D
            enabled={world.sharedWorldEnabled}
            collaborators={world.collaborators}
          />

          <ContactShadows
            position={[0, -0.58, 0]}
            opacity={0.28}
            scale={9.5}
            blur={2.4}
            far={2.5}
            color="#5C4435"
          />
        </group>

        <ScreenSpacePinProjector anchors={anchors} pinRefs={pinRefs} />

        <SmoothCameraRig
          world={world}
          focusTarget={focusTarget}
          autoRotateIdle={autoRotateIdle}
        />
      </Canvas>

      {/* Crisp Projected Overlay Pins (Pure React DOM — zero createRoot/removeChild race conditions) */}
      {!hidePins && (
        <div className="absolute inset-0 pointer-events-none z-10 overflow-hidden">
          {world.memories.map((slot) => {
            const selected = selectedSlotIndex === slot.slotIndex;
            const key = `slot-${slot.slotIndex}`;
            return (
              <button
                key={`${world.id}-${key}`}
                ref={(el) => {
                  pinRefs.current[key] = el;
                }}
                type="button"
                onClick={() => onSelectSlot(slot.slotIndex)}
                aria-label={`Buka kenangan ${slot.title}`}
                style={{ opacity: 0, top: 0, left: 0 }}
                className={`absolute flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-semibold border shadow-xs transition-colors cursor-pointer whitespace-nowrap ${
                  selected
                    ? "bg-[#D85A7F] text-white border-[#9E3353]"
                    : "bg-[#FFFDF9]/95 text-[#2A2730] border-[#D8CEBE] hover:bg-white"
                }`}
              >
                {slot.voiceNoteLabel || slot.voiceNoteUrl ? (
                  <CassetteIcon size={13} />
                ) : (
                  <PolaroidIcon size={13} />
                )}
                <span>
                  {compactPins
                    ? `#${slot.slotIndex + 1}`
                    : `#${slot.slotIndex + 1} ${formatPinText(slot.title, 15)}`}
                </span>
              </button>
            );
          })}

          {world.timeCapsule.enabled && (
            <button
              key={`${world.id}-capsule`}
              ref={(el) => {
                pinRefs.current["capsule"] = el;
              }}
              type="button"
              onClick={onSelectCapsule}
              aria-label="Buka Time Capsule"
              style={{ opacity: 0, top: 0, left: 0 }}
              className={`absolute flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-semibold border shadow-xs cursor-pointer whitespace-nowrap ${
                unlocked
                  ? "bg-[#4E9A76] text-white border-[#2E664B]"
                  : "bg-[#FDF5DF] text-[#5C4418] border-[#E2C275]"
              }`}
            >
              {unlocked ? <TimeCapsuleIcon size={13} /> : <LockKeyIcon size={13} />}
              <span>{compactPins ? "Kapsul" : unlocked ? "Kapsul Terbuka" : "Time Capsule"}</span>
            </button>
          )}

          {world.portal.enabled && !compactPins && (
            <button
              key={`${world.id}-portal`}
              ref={(el) => {
                pinRefs.current["portal"] = el;
              }}
              type="button"
              onClick={onTraversePortal}
              aria-label={world.portal.portalLabel}
              style={{ opacity: 0, top: 0, left: 0 }}
              className="absolute flex items-center gap-1 rounded-full bg-[#2A2730]/95 text-[#FAF6F0] px-2.5 py-1 text-[11px] font-semibold border border-[#544E5E] shadow-xs cursor-pointer whitespace-nowrap hover:bg-[#3D3846]"
            >
              <PortalArchIcon size={13} />
              <span>{formatPinText(world.portal.portalLabel, 20)}</span>
            </button>
          )}

          <button
            key={`${world.id}-cassette`}
            ref={(el) => {
              pinRefs.current["cassette"] = el;
            }}
            type="button"
            onClick={onToggleCassette}
            aria-label="Putar kaset suara"
            style={{ opacity: 0, top: 0, left: 0 }}
            className={`absolute flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-semibold border shadow-xs cursor-pointer whitespace-nowrap ${
              isPlayingCassette
                ? "bg-[#4E9A76] text-white border-[#2E664B]"
                : "bg-white/95 text-[#2A2730] border-[#D8CEBE]"
            }`}
          >
            <CassetteIcon size={12} />
            <span>{compactPins ? "Suara" : isPlayingCassette ? "Memutar..." : "Kaset"}</span>
          </button>
        </div>
      )}
    </div>
  );
}
