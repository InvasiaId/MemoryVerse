"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { ContactShadows, OrbitControls } from "@react-three/drei";
import type { OrbitControls as OrbitControlsImpl } from "three-stdlib";
import {
  CassetteIcon,
  CloseCrossIcon,
  LockKeyIcon,
  PolaroidIcon,
  PortalArchIcon,
  TimeCapsuleIcon,
} from "@/components/ui/Icons";
import { isCapsuleUnlocked } from "@/lib/capsule";
import { MAP_THEMES } from "@/lib/maps";
import {
  DEFAULT_AVATAR,
  LightingMood,
  MapThemeConfig,
  MemoryWorld,
  ViewDimensionMode,
} from "@/types/memory";
import { ChibiCharacter3D } from "./ChibiCharacter3D";
import {
  ArchitecturalStageBase,
  CozyDecorProps3D,
  CozySpiritCollaborators3D,
  FloatingWishingLanterns3D,
  MemoryPortalArch3D,
  PolaroidStand3D,
  RetroCassettePlayer3D,
  ScrapbookAlbumStand3D,
  TimeCapsuleChest3D,
  WalkTargetRing3D,
} from "./DioramaProps";
import { MapEnvironmentSwitch } from "./MapEnvironments";

export type CameraFocusTarget =
  | { kind: "overview" }
  | { kind: "slot"; slotIndex: number }
  | { kind: "capsule" };

export type NearbyAction =
  | { kind: "slot"; slotIndex: number; label: string }
  | { kind: "capsule"; label: string }
  | { kind: "portal"; label: string }
  | { kind: "cassette"; label: string }
  | { kind: "candles"; label: string }
  | null;

interface PinAnchor {
  key: string;
  worldPos: [number, number, number];
}

function formatPinText(raw: string, maxChars: number): string {
  const clean = raw.trim();
  if (clean.length <= maxChars) return clean;
  return `${clean.slice(0, maxChars - 1).trimEnd()}…`;
}

function shortestAngleLerp(current: number, target: number, alpha: number): number {
  let diff = ((target - current + Math.PI) % (Math.PI * 2)) - Math.PI;
  if (diff < -Math.PI) diff += Math.PI * 2;
  return current + diff * alpha;
}

function isInsideAnyObstacle(x: number, z: number, theme: MapThemeConfig, radius = 0.34): boolean {
  for (const box of theme.obstacles) {
    if (
      x > box.minX - radius &&
      x < box.maxX + radius &&
      z > box.minZ - radius &&
      z < box.maxZ + radius
    ) {
      return true;
    }
  }
  return false;
}

export function resolveWalkStep(
  currX: number,
  currZ: number,
  nextX: number,
  nextZ: number,
  theme: MapThemeConfig
): [number, number] {
  const clampedX = THREE.MathUtils.clamp(nextX, theme.walkBounds.minX, theme.walkBounds.maxX);
  const clampedZ = THREE.MathUtils.clamp(nextZ, theme.walkBounds.minZ, theme.walkBounds.maxZ);

  const finalX = isInsideAnyObstacle(clampedX, currZ, theme) ? currX : clampedX;
  const finalZ = isInsideAnyObstacle(finalX, clampedZ, theme) ? currZ : clampedZ;
  return [finalX, finalZ];
}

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
    const padX = 28;
    const padTop = 78;
    const padBottom = 74;

    for (const anchor of anchors) {
      const el = pinRefs.current[anchor.key];
      if (!el) continue;

      tempVec.set(anchor.worldPos[0], anchor.worldPos[1], anchor.worldPos[2]);
      tempVec.project(camera);

      if (
        tempVec.z > 1 ||
        tempVec.x < -0.95 ||
        tempVec.x > 0.95 ||
        tempVec.y < -0.92 ||
        tempVec.y > 0.92
      ) {
        el.style.opacity = "0";
        el.style.pointerEvents = "none";
        continue;
      }

      const rawX = (tempVec.x * 0.5 + 0.5) * size.width;
      const rawY = (-tempVec.y * 0.5 + 0.5) * size.height;

      if (
        rawX < padX ||
        rawX > size.width - padX ||
        rawY < padTop ||
        rawY > size.height - padBottom
      ) {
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

/**
 * Smooth 360-degree Virtual Analog Thumbstick for mobile & mouse character control
 */
function AnalogThumbstick({
  joypadInputRef,
  onStartMove,
  onCollapse,
}: {
  joypadInputRef: React.MutableRefObject<{ x: number; y: number }>;
  onStartMove: () => void;
  onCollapse: () => void;
}) {
  const padRef = useRef<HTMLDivElement>(null);
  const [knobOffset, setKnobOffset] = useState<{ x: number; y: number }>({ x: 0, y: 0 });
  const draggingRef = useRef(false);
  const maxRadius = 32;

  const updateVector = (clientX: number, clientY: number) => {
    const el = padRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    const dx = clientX - cx;
    const dy = clientY - cy;
    const dist = Math.hypot(dx, dy);
    const clamped = Math.min(dist, maxRadius);
    const angle = Math.atan2(dy, dx);
    const kx = Math.cos(angle) * clamped;
    const ky = Math.sin(angle) * clamped;

    setKnobOffset({ x: kx, y: ky });
    joypadInputRef.current = {
      x: kx / maxRadius,
      y: -ky / maxRadius, // Screen up (-Y) maps to forward (+Y)
    };
  };

  const resetStick = () => {
    draggingRef.current = false;
    setKnobOffset({ x: 0, y: 0 });
    joypadInputRef.current = { x: 0, y: 0 };
  };

  return (
    <div className="absolute bottom-20 left-4 sm:left-6 z-20 flex items-start gap-1">
      <div
        ref={padRef}
        role="application"
        aria-label="Analog penggerak karakter 360 derajat"
        onPointerDown={(e) => {
          e.currentTarget.setPointerCapture(e.pointerId);
          draggingRef.current = true;
          onStartMove();
          updateVector(e.clientX, e.clientY);
        }}
        onPointerMove={(e) => {
          if (!draggingRef.current) return;
          updateVector(e.clientX, e.clientY);
        }}
        onPointerUp={resetStick}
        onPointerCancel={resetStick}
        style={{ touchAction: "none" }}
        className="relative w-24 h-24 rounded-full bg-[#FFFDF9]/90 border-2 border-[#DFD6C7] shadow-md flex items-center justify-center cursor-grab active:cursor-grabbing select-none"
      >
        <div className="w-16 h-16 rounded-full border border-dashed border-[#D8CEBE] flex items-center justify-center pointer-events-none">
          <span className="text-[9px] font-bold text-[#847D8F] opacity-65">360°</span>
        </div>
        <div
          style={{
            transform: `translate3d(${knobOffset.x.toFixed(1)}px, ${knobOffset.y.toFixed(1)}px, 0)`,
          }}
          className="absolute w-10 h-10 rounded-full bg-[#D85A7F] border-2 border-[#9E3353] shadow-[0_2px_0_0_#9E3353] pointer-events-none transition-transform duration-75"
        />
      </div>
      <button
        type="button"
        onClick={() => {
          resetStick();
          onCollapse();
        }}
        aria-label="Sembunyikan tombol analog"
        title="Sembunyikan analog"
        className="w-6 h-6 -ml-3 rounded-full bg-[#FFFDF9] border border-[#D8CEBE] text-[#686272] hover:text-[#2A2730] flex items-center justify-center shadow-xs cursor-pointer"
      >
        <CloseCrossIcon size={11} />
      </button>
    </div>
  );
}

function CharacterAndCameraStage({
  world,
  theme,
  viewMode,
  focusTarget,
  enableCharacterControl,
  reducedMotion,
  avatarPreviewSignal = 0,
  joypadInputRef,
  walkTarget,
  onClearWalkTarget,
  onClearFocusTarget,
  onNearbyChange,
}: {
  world: MemoryWorld;
  theme: MapThemeConfig;
  viewMode: ViewDimensionMode;
  focusTarget: CameraFocusTarget;
  enableCharacterControl: boolean;
  reducedMotion: boolean;
  avatarPreviewSignal?: number;
  joypadInputRef: React.MutableRefObject<{ x: number; y: number }>;
  walkTarget: [number, number] | null;
  onClearWalkTarget: () => void;
  onClearFocusTarget: () => void;
  onNearbyChange?: (action: NearbyAction) => void;
}) {
  const { camera, size } = useThree();
  const controlsRef = useRef<OrbitControlsImpl | null>(null);
  const playerGroupRef = useRef<THREE.Group>(null);

  const playerPos = useRef<[number, number]>([...theme.spawnPos]);
  const playerHeading = useRef<number>(0.52);
  const [isMovingState, setIsMovingState] = useState(false);
  const movingFlagRef = useRef(false);
  const keysPressed = useRef<Set<string>>(new Set());
  const lastNearbyKey = useRef<string>("none");

  const focusAnimating = useRef(false);
  const desiredCamPos = useRef(new THREE.Vector3());
  const desiredCamLook = useRef(new THREE.Vector3());

  useEffect(() => {
    playerPos.current = [...theme.spawnPos];
    // Face warm 3/4 diagonal toward camera on entry so character expression & outfit are visible!
    playerHeading.current = 0.52;
    if (playerGroupRef.current) {
      playerGroupRef.current.position.set(theme.spawnPos[0], 0, theme.spawnPos[1]);
      playerGroupRef.current.rotation.y = 0.52;
    }
  }, [world.id, theme]);

  useEffect(() => {
    if (avatarPreviewSignal > 0) {
      playerHeading.current = 0.52;
      if (playerGroupRef.current) {
        playerGroupRef.current.rotation.y = 0.52;
      }
    }
  }, [avatarPreviewSignal]);

  useEffect(() => {
    if (focusTarget.kind === "slot") {
      keysPressed.current.delete("ArrowLeft");
      keysPressed.current.delete("ArrowRight");
    }
  }, [focusTarget.kind]);

  useEffect(() => {
    if (!enableCharacterControl || typeof window === "undefined") return;

    const isTypingElement = (el: EventTarget | null) => {
      if (!(el instanceof HTMLElement)) return false;
      const tag = el.tagName;
      return tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT" || el.isContentEditable;
    };

    const onKeyDown = (e: KeyboardEvent) => {
      if (isTypingElement(e.target)) return;
      const code = e.code;
      // Reserve ArrowLeft & ArrowRight for flipping memory photos while a story card is open
      if (focusTarget.kind === "slot" && (code === "ArrowLeft" || code === "ArrowRight")) {
        return;
      }
      if (
        code === "KeyW" ||
        code === "KeyA" ||
        code === "KeyS" ||
        code === "KeyD" ||
        code === "ArrowUp" ||
        code === "ArrowDown" ||
        code === "ArrowLeft" ||
        code === "ArrowRight"
      ) {
        e.preventDefault();
        keysPressed.current.add(code);
        onClearWalkTarget();
        if (focusTarget.kind !== "overview") {
          onClearFocusTarget();
        }
      }
    };

    const onKeyUp = (e: KeyboardEvent) => {
      keysPressed.current.delete(e.code);
    };

    const onBlur = () => {
      keysPressed.current.clear();
    };

    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("keyup", onKeyUp);
    window.addEventListener("blur", onBlur);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("keyup", onKeyUp);
      window.removeEventListener("blur", onBlur);
    };
  }, [enableCharacterControl, focusTarget.kind, onClearWalkTarget, onClearFocusTarget]);

  useEffect(() => {
    const persp = camera as THREE.PerspectiveCamera;
    const aspectScale = size.width < 640 ? 1.26 : 1.0;

    if (focusTarget.kind === "slot") {
      const slot = world.memories[focusTarget.slotIndex];
      if (slot) {
        persp.fov = 38;
        persp.updateProjectionMatrix();
        if (slot.mountStyle === "album") {
          desiredCamPos.current.set(...theme.albumCameraPos);
          desiredCamLook.current.set(
            theme.albumBookPos[0],
            theme.albumBookPos[1] + 0.85,
            theme.albumBookPos[2]
          );
        } else {
          desiredCamPos.current.set(...slot.cameraPos);
          desiredCamLook.current.set(...slot.cameraTarget);
        }
        focusAnimating.current = true;
        return;
      }
    }

    if (focusTarget.kind === "capsule") {
      persp.fov = 38;
      persp.updateProjectionMatrix();
      desiredCamPos.current.set(...theme.capsuleCameraPos);
      desiredCamLook.current.set(theme.capsulePos[0], 0.55, theme.capsulePos[2]);
      focusAnimating.current = true;
      return;
    }

    if (viewMode === "2.5d") {
      // Telephoto 16-deg isometric lens creates crisp orthographic-feel parallel room walls!
      persp.fov = 16.5;
      persp.updateProjectionMatrix();
      const [px, pz] = playerPos.current;
      desiredCamLook.current.set(px * 0.42, 0.95, pz * 0.42);
      desiredCamPos.current.set(
        px * 0.42 + 25.4 * aspectScale,
        22.8 * aspectScale,
        pz * 0.42 + 26.4 * aspectScale
      );
      focusAnimating.current = true;
    } else {
      persp.fov = 45;
      persp.updateProjectionMatrix();
      const [px, pz] = playerPos.current;
      desiredCamLook.current.set(px, 1.0, pz);
      desiredCamPos.current.set(px + 5.2 * aspectScale, 5.2 * aspectScale, pz + 6.8 * aspectScale);
      focusAnimating.current = true;
    }
  }, [viewMode, focusTarget, world.id, world.memories, theme, camera, size.width]);

  const camForward = useMemo(() => new THREE.Vector3(), []);
  const camRight = useMemo(() => new THREE.Vector3(), []);

  useFrame((_, rawDelta) => {
    const dt = Math.min(rawDelta, 0.05);
    const controls = controlsRef.current;

    let inputX = joypadInputRef.current.x;
    let inputY = joypadInputRef.current.y;

    if (keysPressed.current.has("KeyA") || keysPressed.current.has("ArrowLeft")) inputX -= 1;
    if (keysPressed.current.has("KeyD") || keysPressed.current.has("ArrowRight")) inputX += 1;
    if (keysPressed.current.has("KeyW") || keysPressed.current.has("ArrowUp")) inputY += 1;
    if (keysPressed.current.has("KeyS") || keysPressed.current.has("ArrowDown")) inputY -= 1;

    let moveWorldX = 0;
    let moveWorldZ = 0;
    const baseSpeed = 4.2;
    let analogMagnitude = 1;

    if (enableCharacterControl && (Math.abs(inputX) > 0.04 || Math.abs(inputY) > 0.04)) {
      analogMagnitude = Math.min(1, Math.hypot(inputX, inputY));
      if (viewMode === "2.5d") {
        const inv = Math.SQRT1_2;
        moveWorldX = inputX * inv - inputY * inv;
        moveWorldZ = -inputX * inv - inputY * inv;
      } else {
        camera.getWorldDirection(camForward);
        camForward.y = 0;
        if (camForward.lengthSq() < 0.0001) camForward.set(0, 0, -1);
        camForward.normalize();
        camRight.set(-camForward.z, 0, camForward.x);

        moveWorldX = camRight.x * inputX + camForward.x * inputY;
        moveWorldZ = camRight.z * inputX + camForward.z * inputY;
      }

      const len = Math.hypot(moveWorldX, moveWorldZ);
      if (len > 0.001) {
        moveWorldX /= len;
        moveWorldZ /= len;
      }
    } else if (enableCharacterControl && walkTarget) {
      const dx = walkTarget[0] - playerPos.current[0];
      const dz = walkTarget[1] - playerPos.current[1];
      const dist = Math.hypot(dx, dz);
      if (dist < 0.16) {
        onClearWalkTarget();
      } else {
        moveWorldX = dx / dist;
        moveWorldZ = dz / dist;
      }
    }

    const isMovingNow = Math.hypot(moveWorldX, moveWorldZ) > 0.04;
    if (isMovingNow !== movingFlagRef.current) {
      movingFlagRef.current = isMovingNow;
      setIsMovingState(isMovingNow);
    }

    let deltaMovedX = 0;
    let deltaMovedZ = 0;

    if (isMovingNow) {
      const [currX, currZ] = playerPos.current;
      const stepSpeed = baseSpeed * (0.45 + 0.55 * analogMagnitude);
      const candX = currX + moveWorldX * stepSpeed * dt;
      const candZ = currZ + moveWorldZ * stepSpeed * dt;
      const [resolvedX, resolvedZ] = resolveWalkStep(currX, currZ, candX, candZ, theme);

      deltaMovedX = resolvedX - currX;
      deltaMovedZ = resolvedZ - currZ;
      playerPos.current = [resolvedX, resolvedZ];

      if (walkTarget && Math.hypot(deltaMovedX, deltaMovedZ) < 0.001) {
        onClearWalkTarget();
      }

      const targetAngle = Math.atan2(moveWorldX, moveWorldZ);
      playerHeading.current = shortestAngleLerp(playerHeading.current, targetAngle, 0.22);
    }

    if (playerGroupRef.current) {
      playerGroupRef.current.position.set(playerPos.current[0], 0, playerPos.current[1]);
      playerGroupRef.current.rotation.y = playerHeading.current;
    }

    if (onNearbyChange && enableCharacterControl) {
      const [px, pz] = playerPos.current;
      let found: NearbyAction = null;
      let bestDist = 2.15;

      for (const slot of world.memories) {
        if (slot.mountStyle === "album") continue;
        const d = Math.hypot(px - slot.position[0], pz - slot.position[2]);
        if (d < bestDist) {
          bestDist = d;
          found = { kind: "slot", slotIndex: slot.slotIndex, label: `Baca "${slot.title}"` };
        }
      }

      if (world.memories.length > 4) {
        const dAlbum = Math.hypot(px - theme.albumBookPos[0], pz - theme.albumBookPos[2]);
        if (dAlbum < bestDist) {
          bestDist = dAlbum;
          found = {
            kind: "slot",
            slotIndex: 4,
            label: `Buka Buku Album (+${world.memories.length - 4} foto)`,
          };
        }
      }

      if (world.timeCapsule.enabled) {
        const dCap = Math.hypot(px - theme.capsulePos[0], pz - theme.capsulePos[2]);
        if (dCap < bestDist) {
          bestDist = dCap;
          found = { kind: "capsule", label: "Periksa Peti Time Capsule" };
        }
      }

      if (world.portal.enabled) {
        const dPort = Math.hypot(px - theme.portalPos[0], pz - theme.portalPos[2]);
        if (dPort < bestDist) {
          bestDist = dPort;
          found = { kind: "portal", label: world.portal.portalLabel };
        }
      }

      const dCas = Math.hypot(px - theme.cassettePos[0], pz - theme.cassettePos[2]);
      if (dCas < bestDist) {
        bestDist = dCas;
        found = { kind: "cassette", label: "Putar Kaset Suara" };
      }

      if (world.mapId === "birthday-bakery") {
        const dCake = Math.hypot(px - 0, pz - 0.1);
        if (dCake < 2.25 && dCake < bestDist) {
          found = {
            kind: "candles",
            label: world.candlesLit ? "Tiup Lilin Kue Ulang Tahun" : "Nyalakan Lilin Kue",
          };
        }
      }

      const nextKey = found ? `${found.kind}-${found.label}` : "none";
      if (nextKey !== lastNearbyKey.current) {
        lastNearbyKey.current = nextKey;
        onNearbyChange(found);
      }
    }

    if (!controls) return;
    const smoothStep = 1 - Math.exp(-5.0 * dt);

    if (focusTarget.kind !== "overview") {
      if (focusAnimating.current) {
        camera.position.lerp(desiredCamPos.current, smoothStep);
        controls.target.lerp(desiredCamLook.current, smoothStep);
        if (camera.position.distanceTo(desiredCamPos.current) < 0.05) {
          focusAnimating.current = false;
        }
      }
    } else if (viewMode === "2.5d") {
      const aspectScale = size.width < 640 ? 1.26 : 1.0;
      const [px, pz] = playerPos.current;
      const targetX = px * 0.42;
      const targetZ = pz * 0.42;

      desiredCamLook.current.set(targetX, 0.95, targetZ);
      desiredCamPos.current.set(
        targetX + 25.4 * aspectScale,
        22.8 * aspectScale,
        targetZ + 26.4 * aspectScale
      );

      controls.target.lerp(desiredCamLook.current, smoothStep);
      if (focusAnimating.current || isMovingNow) {
        camera.position.lerp(desiredCamPos.current, smoothStep);
        if (camera.position.distanceTo(desiredCamPos.current) < 0.08) {
          focusAnimating.current = false;
        }
      }
    } else {
      if (focusAnimating.current) {
        camera.position.lerp(desiredCamPos.current, smoothStep);
        controls.target.lerp(desiredCamLook.current, smoothStep);
        if (camera.position.distanceTo(desiredCamPos.current) < 0.08) {
          focusAnimating.current = false;
        }
      } else if (isMovingNow) {
        camera.position.x += deltaMovedX;
        camera.position.z += deltaMovedZ;
        controls.target.x = THREE.MathUtils.lerp(controls.target.x, playerPos.current[0], 0.2);
        controls.target.y = THREE.MathUtils.lerp(controls.target.y, 1.0, 0.2);
        controls.target.z = THREE.MathUtils.lerp(controls.target.z, playerPos.current[1], 0.2);
      }
    }

    controls.update();
  });

  const avatarConfig = world.avatar ?? {
    ...DEFAULT_AVATAR,
    coatColor: theme.palette.accent,
  };

  return (
    <>
      <group ref={playerGroupRef} position={[theme.spawnPos[0], 0, theme.spawnPos[1]]}>
        <ChibiCharacter3D
          appearance={{
            coatColor: avatarConfig.coatColor,
            skinTone: avatarConfig.skinTone,
            hairStyle: avatarConfig.hairStyle,
            hairColor: avatarConfig.hairColor,
            hatColor: avatarConfig.coatColor,
            accessory: avatarConfig.accessory,
          }}
          isMoving={isMovingState}
          isPlayer={enableCharacterControl}
          reducedMotion={reducedMotion}
        />
      </group>

      <OrbitControls
        ref={controlsRef}
        makeDefault
        autoRotate={false}
        enablePan={false}
        enableRotate={viewMode === "3d"}
        enableDamping
        dampingFactor={0.08}
        minDistance={viewMode === "2.5d" ? 22 : 3.2}
        maxDistance={viewMode === "2.5d" ? 54 : 18.5}
        minPolarAngle={Math.PI / 6.5}
        maxPolarAngle={Math.PI / 2.18}
        onStart={() => {
          focusAnimating.current = false;
        }}
      />
    </>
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

function resolveMoodLighting(mood: LightingMood, theme: MapThemeConfig) {
  if (mood === "night") {
    return {
      bgTop: "#22253A",
      bgBottom: "#383B56",
      hemiSky: "#8BA2D6",
      hemiGround: "#4D3D38",
      hemiIntensity: 0.72,
      sunColor: "#9EB7F0",
      sunIntensity: 0.65,
      sunPos: [-8, 13, 6] as [number, number, number],
      warmRoomGlow: true,
    };
  }
  if (mood === "sunset") {
    return {
      bgTop: "#F8CCB8",
      bgBottom: "#FCEFE4",
      hemiSky: "#FFE5CE",
      hemiGround: "#9E7864",
      hemiIntensity: 1.25,
      sunColor: "#FFB37B",
      sunIntensity: 1.85,
      sunPos: [12, 9.5, 9] as [number, number, number],
      warmRoomGlow: false,
    };
  }
  return {
    bgTop: theme.palette.bgTop,
    bgBottom: theme.palette.bgBottom,
    hemiSky: theme.palette.hemiSky,
    hemiGround: theme.palette.hemiGround,
    hemiIntensity: 1.4,
    sunColor: theme.palette.sunColor,
    sunIntensity: 1.75,
    sunPos: [9.5, 14.5, 8.5] as [number, number, number],
    warmRoomGlow: false,
  };
}

export interface DioramaCanvasProps {
  world: MemoryWorld;
  selectedSlotIndex: number | null;
  focusTarget: CameraFocusTarget;
  viewMode?: ViewDimensionMode;
  lightingMoodOverride?: LightingMood;
  enableCharacterControl?: boolean;
  showOnScreenJoypad?: boolean;
  avatarPreviewSignal?: number;
  compactPins?: boolean;
  hidePins?: boolean;
  isPlayingCassette?: boolean;
  canvasRef?: React.RefObject<HTMLCanvasElement | null>;
  onSelectSlot: (slotIndex: number) => void;
  onSelectCapsule: () => void;
  onTraversePortal: () => void;
  onToggleCassette: () => void;
  onToggleCandles?: () => void;
  onClearFocus?: () => void;
  onNearbyChange?: (action: NearbyAction) => void;
}

export function DioramaCanvas({
  world,
  selectedSlotIndex,
  focusTarget,
  viewMode = "2.5d",
  lightingMoodOverride,
  enableCharacterControl = false,
  showOnScreenJoypad = false,
  avatarPreviewSignal = 0,
  compactPins = false,
  hidePins = false,
  isPlayingCassette = false,
  canvasRef,
  onSelectSlot,
  onSelectCapsule,
  onTraversePortal,
  onToggleCassette,
  onToggleCandles,
  onClearFocus,
  onNearbyChange,
}: DioramaCanvasProps) {
  const [webglAvailable, setWebglAvailable] = useState(true);
  const [sceneReady, setSceneReady] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);
  const [walkTarget, setWalkTarget] = useState<[number, number] | null>(null);
  const [joypadExpanded, setJoypadExpanded] = useState(false);

  const pinRefs = useRef<Record<string, HTMLButtonElement | null>>({});
  const pointerDownPos = useRef<{ x: number; y: number } | null>(null);
  const joypadInputRef = useRef<{ x: number; y: number }>({ x: 0, y: 0 });

  const theme = MAP_THEMES[world.mapId] ?? MAP_THEMES["sweetheart-garden"];
  const activeMood: LightingMood = lightingMoodOverride ?? world.lightingMood ?? "morning";
  const moodLight = resolveMoodLighting(activeMood, theme);
  const unlocked = isCapsuleUnlocked(world.timeCapsule);

  useEffect(() => {
    setWebglAvailable(detectWebGLSupport());
    if (typeof window !== "undefined" && window.matchMedia) {
      const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
      setReducedMotion(mq.matches);
      // Auto-expand analog stick on touch/coarse screens; keep desktop compact by default
      const coarse = window.matchMedia("(pointer: coarse)");
      setJoypadExpanded(coarse.matches || window.innerWidth < 768);
    }
  }, []);

  useEffect(() => {
    setWalkTarget(null);
  }, [world.id]);

  const handleClearWalkTarget = useCallback(() => {
    setWalkTarget(null);
  }, []);

  const handleClearFocus = useCallback(() => {
    onClearFocus?.();
  }, [onClearFocus]);

  // Physical frames mounted in 3D space (first 4 architectural hotspots); slots 5+ live in album lectern
  const physicalSlots = useMemo(
    () => world.memories.filter((m) => m.mountStyle !== "album").slice(0, 4),
    [world.memories]
  );
  const extraAlbumCount = Math.max(0, world.memories.length - 4);

  const anchors = useMemo<PinAnchor[]>(() => {
    const list: PinAnchor[] = physicalSlots.map((slot) => ({
      key: `slot-${slot.slotIndex}`,
      worldPos: [
        slot.position[0],
        slot.mountStyle === "wall" ? slot.position[1] + 0.78 : 1.85,
        slot.position[2],
      ],
    }));

    if (extraAlbumCount > 0) {
      list.push({
        key: "album",
        worldPos: [
          theme.albumBookPos[0],
          theme.albumBookPos[1] + 1.38,
          theme.albumBookPos[2],
        ],
      });
    }

    if (world.timeCapsule.enabled) {
      list.push({
        key: "capsule",
        worldPos: [theme.capsulePos[0], theme.capsulePos[1] + 0.92, theme.capsulePos[2]],
      });
    }

    if (world.portal.enabled && !compactPins) {
      list.push({
        key: "portal",
        worldPos: [theme.portalPos[0], theme.portalPos[1] + 2.65, theme.portalPos[2]],
      });
    }

    list.push({
      key: "cassette",
      worldPos: [theme.cassettePos[0], theme.cassettePos[1] + 0.52, theme.cassettePos[2]],
    });

    return list;
  }, [physicalSlots, extraAlbumCount, world.timeCapsule.enabled, world.portal.enabled, theme, compactPins]);

  if (!webglAvailable) {
    return (
      <div
        className="w-full h-full flex flex-col items-center justify-center p-6 text-center rounded-3xl border border-[#E5DDD0]"
        style={{
          background: `linear-gradient(180deg, ${moodLight.bgTop} 0%, ${moodLight.bgBottom} 100%)`,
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
        </div>
      </div>
    );
  }

  return (
    <div
      className="relative w-full h-full select-none overflow-hidden transition-colors duration-500"
      style={{
        background: `linear-gradient(180deg, ${moodLight.bgTop} 0%, ${moodLight.bgBottom} 100%)`,
      }}
    >
      {!sceneReady && (
        <div className="absolute inset-0 flex items-center justify-center pointer-events-none z-0">
          <span className="rounded-full bg-[#FFFDF9]/88 border border-[#E5DDD0] px-3.5 py-1.5 text-xs font-medium text-[#655E6E]">
            Menyiapkan ruangan & karakter…
          </span>
        </div>
      )}

      <Canvas
        shadows="percentage"
        dpr={[1, 1.75]}
        camera={{ position: [25.4, 22.8, 26.4], fov: 16.5, near: 0.5, far: 140 }}
        gl={{ antialias: true, alpha: true, preserveDrawingBuffer: true }}
        onCreated={({ gl }) => {
          if (canvasRef) {
            canvasRef.current = gl.domElement;
          }
          setSceneReady(true);
        }}
      >
        <hemisphereLight
          args={[moodLight.hemiSky, moodLight.hemiGround, moodLight.hemiIntensity]}
        />
        <directionalLight
          position={moodLight.sunPos}
          intensity={moodLight.sunIntensity}
          color={moodLight.sunColor}
          castShadow
          shadow-mapSize-width={1024}
          shadow-mapSize-height={1024}
          shadow-camera-near={1}
          shadow-camera-far={44}
          shadow-camera-left={-9.5}
          shadow-camera-right={9.5}
          shadow-camera-top={9.5}
          shadow-camera-bottom={-9.5}
          shadow-bias={-0.0005}
        />

        {/* Cozy warm interior lamps when Night Mode is active */}
        {moodLight.warmRoomGlow && (
          <>
            <pointLight position={[-2.2, 2.8, -2.5]} color="#FFD285" intensity={5.2} distance={11} />
            <pointLight position={[2.2, 2.6, 1.2]} color="#FFC978" intensity={4.4} distance={10} />
          </>
        )}

        <group key={world.id}>
          <ArchitecturalStageBase
            environmentKind={theme.environmentKind}
            floorColor={theme.palette.floorPrimary}
            grassColor={theme.palette.grassTop}
            earthColor={theme.palette.earthRim}
            wallColor={theme.palette.wallPrimary}
            trimColor={theme.palette.wallTrim}
            onFloorPointerDown={(ev) => {
              pointerDownPos.current = { x: ev.clientX, y: ev.clientY };
            }}
            onFloorPointerUp={(pt, ev) => {
              if (!enableCharacterControl || !pointerDownPos.current) return;
              const dragDist = Math.hypot(
                ev.clientX - pointerDownPos.current.x,
                ev.clientY - pointerDownPos.current.y
              );
              if (dragDist <= 6) {
                onClearFocus?.();
                setWalkTarget([
                  THREE.MathUtils.clamp(pt.x, theme.walkBounds.minX, theme.walkBounds.maxX),
                  THREE.MathUtils.clamp(pt.z, theme.walkBounds.minZ, theme.walkBounds.maxZ),
                ]);
              }
            }}
          />

          <MapEnvironmentSwitch
            mapId={world.mapId}
            candlesLit={world.candlesLit}
            onToggleCandles={onToggleCandles}
          />

          <CozyDecorProps3D propsList={world.decorProps} anchors={theme.decorAnchors} />

          {physicalSlots.map((slot) => (
            <PolaroidStand3D
              key={slot.id}
              slot={slot}
              isSelected={selectedSlotIndex === slot.slotIndex}
              accentColor={theme.palette.accent}
              onSelect={(idx) => {
                if (enableCharacterControl) {
                  setWalkTarget([
                    THREE.MathUtils.clamp(slot.position[0], theme.walkBounds.minX, theme.walkBounds.maxX),
                    THREE.MathUtils.clamp(
                      slot.position[2] + (slot.mountStyle === "wall" ? 1.1 : 0.9),
                      theme.walkBounds.minZ,
                      theme.walkBounds.maxZ
                    ),
                  ]);
                }
                onSelectSlot(idx);
              }}
            />
          ))}

          {extraAlbumCount > 0 && (
            <ScrapbookAlbumStand3D
              position={theme.albumBookPos}
              extraCount={extraAlbumCount}
              isSelected={selectedSlotIndex !== null && selectedSlotIndex >= 4}
              accentColor={theme.palette.accent}
              onSelect={() => {
                const targetIdx =
                  selectedSlotIndex !== null && selectedSlotIndex >= 4 ? selectedSlotIndex : 4;
                onSelectSlot(targetIdx);
              }}
            />
          )}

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
            isIndoor={theme.environmentKind === "indoor-room"}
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

          <WalkTargetRing3D target={walkTarget} />

          {/* Floor-level contact shadows (y = 0.018) baked over 2 frames so furniture sits grounded without draining mobile GPU */}
          <ContactShadows
            position={[0, 0.018, 0]}
            frames={2}
            opacity={0.32}
            scale={16}
            blur={2.1}
            far={2.8}
            color="#4A3525"
          />
        </group>

        <CharacterAndCameraStage
          world={world}
          theme={theme}
          viewMode={viewMode}
          focusTarget={focusTarget}
          enableCharacterControl={enableCharacterControl}
          reducedMotion={reducedMotion}
          avatarPreviewSignal={avatarPreviewSignal}
          joypadInputRef={joypadInputRef}
          walkTarget={walkTarget}
          onClearWalkTarget={handleClearWalkTarget}
          onClearFocusTarget={handleClearFocus}
          onNearbyChange={onNearbyChange}
        />

        <ScreenSpacePinProjector anchors={anchors} pinRefs={pinRefs} />
      </Canvas>

      {/* Projected Screen-Space Pins */}
      {!hidePins && (
        <div className="absolute inset-0 pointer-events-none z-10 overflow-hidden">
          {physicalSlots.map((slot) => {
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
                className={`absolute flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-semibold border shadow-xs transition-colors cursor-pointer whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D85A7F] ${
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

          {extraAlbumCount > 0 && (
            <button
              key={`${world.id}-album`}
              ref={(el) => {
                pinRefs.current["album"] = el;
              }}
              type="button"
              onClick={() =>
                onSelectSlot(
                  selectedSlotIndex !== null && selectedSlotIndex >= 4 ? selectedSlotIndex : 4
                )
              }
              aria-label={`Buka buku album tambahan (${extraAlbumCount} foto)`}
              style={{ opacity: 0, top: 0, left: 0 }}
              className={`absolute flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-semibold border shadow-xs transition-colors cursor-pointer whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D85A7F] ${
                selectedSlotIndex !== null && selectedSlotIndex >= 4
                  ? "bg-[#D85A7F] text-white border-[#9E3353]"
                  : "bg-[#FFFDF9]/95 text-[#2A2730] border-[#D8CEBE] hover:bg-white"
              }`}
            >
              <PolaroidIcon size={13} />
              <span>
                {compactPins ? `+${extraAlbumCount}` : `Buku Album (+${extraAlbumCount})`}
              </span>
            </button>
          )}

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
              className={`absolute flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-semibold border shadow-xs cursor-pointer whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D85A7F] ${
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
              className="absolute flex items-center gap-1 rounded-full bg-[#2A2730]/95 text-[#FAF6F0] px-2.5 py-1 text-[11px] font-semibold border border-[#544E5E] shadow-xs cursor-pointer whitespace-nowrap hover:bg-[#3D3846] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D85A7F]"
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
            className={`absolute flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-semibold border shadow-xs cursor-pointer whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D85A7F] ${
              isPlayingCassette
                ? "bg-[#4E9A76] text-white border-[#2E664B]"
                : "bg-white/95 text-[#2A2730] border-[#D8CEBE]"
            }`}
          >
            <CassetteIcon size={12} />
            <span>{compactPins ? "Suara" : isPlayingCassette ? "Memutar…" : "Kaset"}</span>
          </button>
        </div>
      )}

      {enableCharacterControl && showOnScreenJoypad && !hidePins && (
        joypadExpanded ? (
          <AnalogThumbstick
            joypadInputRef={joypadInputRef}
            onStartMove={() => {
              onClearFocus?.();
              setWalkTarget(null);
            }}
            onCollapse={() => setJoypadExpanded(false)}
          />
        ) : (
          <button
            type="button"
            onClick={() => setJoypadExpanded(true)}
            aria-label="Tampilkan analog penggerak karakter"
            className="absolute bottom-20 left-4 sm:left-6 z-20 rounded-full bg-[#FFFDF9]/92 border border-[#DFD6C7] shadow-xs px-3 py-1.5 text-[11px] font-semibold text-[#554E5E] hover:text-[#2A2730] hover:bg-white cursor-pointer"
          >
            Analog 360°
          </button>
        )
      )}
    </div>
  );
}
