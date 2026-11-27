"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import { useFrame } from "@react-three/fiber";
import { RoundedBox, useCursor } from "@react-three/drei";
import {
  CollaboratorSpirit,
  DecorPropId,
  EnvironmentKind,
  MemorySlot,
  PortalConnection,
  TimeCapsuleData,
  WishingLantern,
} from "@/types/memory";
import { ChibiCharacter3D } from "./ChibiCharacter3D";

function useSafePhotoTexture(imageUrl: string): THREE.Texture | null {
  const [texture, setTexture] = useState<THREE.Texture | null>(null);

  useEffect(() => {
    if (!imageUrl || typeof window === "undefined") {
      setTexture(null);
      return;
    }
    let cancelled = false;
    let createdTex: THREE.Texture | null = null;

    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => {
      if (cancelled) return;
      const canvas = document.createElement("canvas");
      canvas.width = 512;
      canvas.height = 420;
      const ctx = canvas.getContext("2d");
      if (ctx) {
        ctx.fillStyle = "#FAF6F0";
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        const scale = Math.max(
          canvas.width / (img.naturalWidth || img.width || 512),
          canvas.height / (img.naturalHeight || img.height || 420)
        );
        const dw = (img.naturalWidth || img.width || 512) * scale;
        const dh = (img.naturalHeight || img.height || 420) * scale;
        ctx.drawImage(img, (canvas.width - dw) / 2, (canvas.height - dh) / 2, dw, dh);
      }
      createdTex = new THREE.CanvasTexture(canvas);
      createdTex.colorSpace = THREE.SRGBColorSpace;
      createdTex.needsUpdate = true;
      setTexture(createdTex);
    };
    img.onerror = () => {
      if (!cancelled) setTexture(null);
    };
    img.src = imageUrl;

    return () => {
      cancelled = true;
      if (createdTex) createdTex.dispose();
    };
  }, [imageUrl]);

  return texture;
}

/**
 * Generates subtle wood plank or tile floor texture procedurally on an in-memory canvas
 * so large 13m x 11m floors look rich, warm, and crafted without external asset weight.
 */
function useCraftedFloorTexture(
  kind: EnvironmentKind,
  baseHex: string
): THREE.CanvasTexture | null {
  const [tex, setTex] = useState<THREE.CanvasTexture | null>(null);

  useEffect(() => {
    if (typeof document === "undefined") return;
    const canvas = document.createElement("canvas");
    canvas.width = 512;
    canvas.height = 512;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    ctx.fillStyle = baseHex;
    ctx.fillRect(0, 0, 512, 512);

    if (kind === "indoor-room") {
      // Warm alternating wood parquet / subtle tile grid lines
      ctx.strokeStyle = "rgba(74, 52, 36, 0.11)";
      ctx.lineWidth = 3;
      const rows = 8;
      const rowH = 512 / rows;
      for (let r = 0; r <= rows; r++) {
        const y = r * rowH;
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(512, y);
        ctx.stroke();

        const offset = (r % 2) * 128;
        for (let x = offset; x < 512; x += 256) {
          ctx.beginPath();
          ctx.moveTo(x, y);
          ctx.lineTo(x, y + rowH);
          ctx.stroke();
        }
      }
    } else if (kind === "hybrid-parlor") {
      // Soft conservatory limestone grid
      ctx.strokeStyle = "rgba(120, 98, 78, 0.12)";
      ctx.lineWidth = 2;
      for (let i = 0; i <= 512; i += 64) {
        ctx.beginPath();
        ctx.moveTo(i, 0);
        ctx.lineTo(i, 512);
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(0, i);
        ctx.lineTo(512, i);
        ctx.stroke();
      }
    } else {
      // Dappled meadow grass texture
      ctx.fillStyle = "rgba(255, 255, 255, 0.06)";
      for (let i = 0; i < 90; i++) {
        const rx = ((i * 73) % 490) + 10;
        const ry = ((i * 137) % 490) + 10;
        ctx.beginPath();
        ctx.arc(rx, ry, 10 + (i % 8), 0, Math.PI * 2);
        ctx.fill();
      }
    }

    const created = new THREE.CanvasTexture(canvas);
    created.colorSpace = THREE.SRGBColorSpace;
    created.wrapS = THREE.RepeatWrapping;
    created.wrapT = THREE.RepeatWrapping;
    created.repeat.set(4, 3.5);
    created.needsUpdate = true;
    setTex(created);

    return () => {
      created.dispose();
    };
  }, [kind, baseHex]);

  return tex;
}

export function ArchitecturalStageBase({
  environmentKind,
  floorColor,
  grassColor,
  earthColor,
  wallColor,
  trimColor,
  onFloorPointerDown,
  onFloorPointerUp,
}: {
  environmentKind: EnvironmentKind;
  floorColor: string;
  grassColor: string;
  earthColor: string;
  wallColor: string;
  trimColor: string;
  onFloorPointerDown?: (e: { clientX: number; clientY: number }) => void;
  onFloorPointerUp?: (
    point: THREE.Vector3,
    e: { clientX: number; clientY: number }
  ) => void;
}) {
  const floorTex = useCraftedFloorTexture(
    environmentKind,
    environmentKind === "courtyard-pavilion" ? grassColor : floorColor
  );

  const isIndoor = environmentKind === "indoor-room";
  const northWallRef = useRef<THREE.Group>(null);
  const westWallRef = useRef<THREE.Group>(null);

  // Sims-style automatic wall drop when user orbits behind cutaway walls in 3D mode
  useFrame(({ camera }) => {
    if (!isIndoor) return;
    if (northWallRef.current) {
      const targetScaleY = camera.position.z < -2.2 ? 0.14 : 1.0;
      northWallRef.current.scale.y = THREE.MathUtils.lerp(
        northWallRef.current.scale.y,
        targetScaleY,
        0.18
      );
    }
    if (westWallRef.current) {
      const targetScaleY = camera.position.x < -3.0 ? 0.14 : 1.0;
      westWallRef.current.scale.y = THREE.MathUtils.lerp(
        westWallRef.current.scale.y,
        targetScaleY,
        0.18
      );
    }
  });

  return (
    <group>
      {/* Architectural Diorama Plinth Base (y = -0.45..0) */}
      <RoundedBox
        args={[13.8, 0.44, 11.8]}
        radius={0.14}
        smoothness={4}
        position={[0, -0.24, 0]}
        receiveShadow
        castShadow
      >
        <meshStandardMaterial color={earthColor} roughness={0.88} />
      </RoundedBox>
      <RoundedBox
        args={[14.1, 0.14, 12.1]}
        radius={0.06}
        position={[0, -0.46, 0]}
        receiveShadow
      >
        <meshStandardMaterial color="#7C563E" roughness={0.92} />
      </RoundedBox>

      {/* Main Walkable Floor Surface at y = 0 */}
      <mesh
        position={[0, 0.005, 0]}
        rotation={[-Math.PI / 2, 0, 0]}
        receiveShadow
        onPointerDown={(e) => {
          onFloorPointerDown?.({ clientX: e.clientX, clientY: e.clientY });
        }}
        onPointerUp={(e) => {
          e.stopPropagation();
          onFloorPointerUp?.(e.point, { clientX: e.clientX, clientY: e.clientY });
        }}
      >
        <planeGeometry args={[13.2, 11.2]} />
        <meshStandardMaterial
          key={floorTex?.uuid ?? "plain"}
          color={environmentKind === "courtyard-pavilion" ? grassColor : floorColor}
          map={floorTex ?? undefined}
          roughness={0.84}
        />
      </mesh>

      {/* Cutaway Dollhouse Room Walls for Indoor Worlds (with Sims-style auto-drop on back orbit) */}
      {isIndoor && (
        <group>
          <group ref={northWallRef}>
            {/* North Back Wall (z = -5.42) */}
            <RoundedBox
              args={[13.3, 3.65, 0.34]}
              radius={0.06}
              position={[0, 1.82, -5.42]}
              castShadow
              receiveShadow
            >
              <meshStandardMaterial color={wallColor} roughness={0.85} />
            </RoundedBox>
            {/* North Lower Wainscoting Wood Panel */}
            <RoundedBox
              args={[13.1, 1.05, 0.07]}
              radius={0.02}
              position={[0, 0.54, -5.23]}
              receiveShadow
            >
              <meshStandardMaterial color={trimColor} roughness={0.78} />
            </RoundedBox>
            {/* North White Baseboard Molding */}
            <RoundedBox args={[13.12, 0.14, 0.09]} radius={0.02} position={[0, 0.08, -5.21]}>
              <meshStandardMaterial color="#FFFDF9" roughness={0.72} />
            </RoundedBox>
            {/* North Top Crown Cap */}
            <RoundedBox args={[13.36, 0.12, 0.4]} radius={0.03} position={[0, 3.66, -5.42]}>
              <meshStandardMaterial color={trimColor} roughness={0.75} />
            </RoundedBox>
          </group>

          <group ref={westWallRef}>
            {/* West Left Wall (x = -6.48) */}
            <RoundedBox
              args={[0.34, 3.65, 11.4]}
              radius={0.06}
              position={[-6.48, 1.82, 0.1]}
              castShadow
              receiveShadow
            >
              <meshStandardMaterial color={wallColor} roughness={0.85} />
            </RoundedBox>
            {/* West Lower Wainscoting Wood Panel */}
            <RoundedBox
              args={[0.07, 1.05, 11.1]}
              radius={0.02}
              position={[-6.29, 0.54, 0.1]}
              receiveShadow
            >
              <meshStandardMaterial color={trimColor} roughness={0.78} />
            </RoundedBox>
            {/* West Baseboard */}
            <RoundedBox args={[0.09, 0.14, 11.12]} radius={0.02} position={[-6.27, 0.08, 0.1]}>
              <meshStandardMaterial color="#FFFDF9" roughness={0.72} />
            </RoundedBox>
            {/* West Top Crown Cap */}
            <RoundedBox args={[0.4, 0.12, 11.46]} radius={0.03} position={[-6.48, 3.66, 0.1]}>
              <meshStandardMaterial color={trimColor} roughness={0.75} />
            </RoundedBox>
          </group>
        </group>
      )}
    </group>
  );
}

export function PottedPlant3D({
  position,
  potColor = "#C97B5A",
  scale = 1,
}: {
  position: [number, number, number];
  potColor?: string;
  scale?: number;
}) {
  const potGeo = useMemo(() => {
    const pts = [
      new THREE.Vector2(0, 0),
      new THREE.Vector2(0.18, 0),
      new THREE.Vector2(0.25, 0.36),
      new THREE.Vector2(0.28, 0.42),
      new THREE.Vector2(0.22, 0.42),
      new THREE.Vector2(0.2, 0.34),
      new THREE.Vector2(0, 0.34),
    ];
    return new THREE.LatheGeometry(pts, 18);
  }, []);

  return (
    <group position={position} scale={scale}>
      <mesh geometry={potGeo} castShadow receiveShadow>
        <meshStandardMaterial color={potColor} roughness={0.76} />
      </mesh>
      <mesh position={[0, 0.35, 0]}>
        <cylinderGeometry args={[0.21, 0.21, 0.04, 16]} />
        <meshStandardMaterial color="#594032" roughness={0.95} />
      </mesh>
      {[0, 1.1, 2.2, 3.3, 4.4, 5.4].map((ang, idx) => (
        <group key={idx} position={[0, 0.38, 0]} rotation={[0.38, ang, 0]}>
          <mesh position={[0, 0.24, 0.08]} scale={[0.65, 1.35, 0.2]} castShadow>
            <sphereGeometry args={[0.14, 12, 10]} />
            <meshStandardMaterial
              color={idx % 2 === 0 ? "#4E9A76" : "#6BB38E"}
              roughness={0.72}
            />
          </mesh>
        </group>
      ))}
    </group>
  );
}

export function SculptedTree({
  position,
  foliagePrimary = "#F6B8C6",
  foliageSecondary = "#FAD3DC",
  scale = 1,
}: {
  position: [number, number, number];
  foliagePrimary?: string;
  foliageSecondary?: string;
  scale?: number;
}) {
  const swayRef = useRef<THREE.Group>(null);
  useFrame((state) => {
    if (swayRef.current) {
      swayRef.current.rotation.z =
        Math.sin(state.clock.elapsedTime * 0.8 + position[0]) * 0.018;
    }
  });

  return (
    <group position={position} scale={scale}>
      {/* Root flare + curved timber trunk */}
      <mesh position={[0, 0.78, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[0.14, 0.26, 1.56, 16]} />
        <meshStandardMaterial color="#7D523E" roughness={0.88} />
      </mesh>
      <mesh position={[0.2, 1.25, 0.06]} rotation={[0, 0, -0.58]} castShadow>
        <cylinderGeometry args={[0.06, 0.1, 0.65, 12]} />
        <meshStandardMaterial color="#7D523E" roughness={0.88} />
      </mesh>
      <mesh position={[-0.18, 1.18, -0.05]} rotation={[0, 0, 0.52]} castShadow>
        <cylinderGeometry args={[0.06, 0.09, 0.58, 12]} />
        <meshStandardMaterial color="#7D523E" roughness={0.88} />
      </mesh>

      {/* Rich multi-layered cloud canopy */}
      <group ref={swayRef} position={[0, 1.88, 0]}>
        <mesh position={[0, 0.18, 0]} castShadow>
          <sphereGeometry args={[0.78, 22, 18]} />
          <meshStandardMaterial color={foliagePrimary} roughness={0.8} />
        </mesh>
        <mesh position={[-0.55, -0.04, 0.24]} castShadow>
          <sphereGeometry args={[0.58, 20, 16]} />
          <meshStandardMaterial color={foliageSecondary} roughness={0.8} />
        </mesh>
        <mesh position={[0.58, 0.0, 0.2]} castShadow>
          <sphereGeometry args={[0.6, 20, 16]} />
          <meshStandardMaterial color={foliageSecondary} roughness={0.8} />
        </mesh>
        <mesh position={[0.12, -0.06, -0.48]} castShadow>
          <sphereGeometry args={[0.56, 20, 16]} />
          <meshStandardMaterial color={foliagePrimary} roughness={0.8} />
        </mesh>
        <mesh position={[-0.22, 0.56, -0.06]} castShadow>
          <sphereGeometry args={[0.5, 18, 14]} />
          <meshStandardMaterial color={foliageSecondary} roughness={0.8} />
        </mesh>
      </group>
    </group>
  );
}

/**
 * Supports both Wall-Mounted Gallery Picture Frames (with brass gallery lamp)
 * and proportioned A-Frame Artist Easels so frames never clutter central walkways.
 */
export function PolaroidStand3D({
  slot,
  isSelected,
  isNearby = false,
  accentColor,
  onSelect,
}: {
  slot: MemorySlot;
  isSelected: boolean;
  isNearby?: boolean;
  accentColor: string;
  onSelect: (slotIndex: number) => void;
}) {
  const [hovered, setHovered] = useState(false);
  const photoTexture = useSafePhotoTexture(slot.imageUrl);
  const highlighted = isSelected || hovered || isNearby;
  const isWall = slot.mountStyle === "wall";

  if (isWall) {
    return (
      <group
        position={slot.position}
        rotation={[0, slot.rotationY, 0]}
        onClick={(e) => {
          e.stopPropagation();
          onSelect(slot.slotIndex);
        }}
        onPointerOver={(e) => {
          e.stopPropagation();
          setHovered(true);
          document.body.style.cursor = "pointer";
        }}
        onPointerOut={() => {
          setHovered(false);
          document.body.style.cursor = "auto";
        }}
      >
        {/* Brass gallery picture sconce lamp above frame */}
        <RoundedBox args={[0.46, 0.055, 0.14]} radius={0.025} position={[0, 0.64, 0.09]} castShadow>
          <meshStandardMaterial color="#E5B95C" roughness={0.38} metalness={0.35} />
        </RoundedBox>

        {/* Outer wooden gallery frame */}
        <RoundedBox args={[1.24, 1.06, 0.09]} radius={0.04} castShadow receiveShadow>
          <meshStandardMaterial
            color={highlighted ? accentColor : "#9E6D4B"}
            roughness={0.72}
          />
        </RoundedBox>

        {/* Ivory archival matboard */}
        <RoundedBox args={[1.08, 0.9, 0.05]} radius={0.02} position={[0, 0, 0.03]}>
          <meshStandardMaterial color="#FFFDF9" roughness={0.68} />
        </RoundedBox>

        {/* Photo print */}
        <mesh position={[0, 0.04, 0.058]}>
          <planeGeometry args={[0.92, 0.68]} />
          {photoTexture ? (
            <meshBasicMaterial key={photoTexture.uuid} map={photoTexture} toneMapped={false} />
          ) : (
            <meshStandardMaterial color="#F3E5D8" roughness={0.8} />
          )}
        </mesh>
      </group>
    );
  }

  // Proportioned Artist A-Frame Easel standing at ground y = 0
  return (
    <group
      position={slot.position}
      rotation={[0, slot.rotationY, 0]}
      onClick={(e) => {
        e.stopPropagation();
        onSelect(slot.slotIndex);
      }}
      onPointerOver={(e) => {
        e.stopPropagation();
        setHovered(true);
        document.body.style.cursor = "pointer";
      }}
      onPointerOut={() => {
        setHovered(false);
        document.body.style.cursor = "auto";
      }}
    >
      {/* Left, Right & Rear A-frame easel legs */}
      <mesh position={[-0.32, 0.78, 0.06]} rotation={[-0.1, 0, -0.09]} castShadow>
        <cylinderGeometry args={[0.032, 0.042, 1.62, 10]} />
        <meshStandardMaterial color="#9C6B49" roughness={0.82} />
      </mesh>
      <mesh position={[0.32, 0.78, 0.06]} rotation={[-0.1, 0, 0.09]} castShadow>
        <cylinderGeometry args={[0.032, 0.042, 1.62, 10]} />
        <meshStandardMaterial color="#9C6B49" roughness={0.82} />
      </mesh>
      <mesh position={[0, 0.72, -0.28]} rotation={[0.32, 0, 0]} castShadow>
        <cylinderGeometry args={[0.03, 0.04, 1.52, 10]} />
        <meshStandardMaterial color="#875A3B" roughness={0.85} />
      </mesh>
      {/* Easel ledge shelf */}
      <RoundedBox args={[0.98, 0.06, 0.14]} radius={0.02} position={[0, 0.68, 0.14]} castShadow>
        <meshStandardMaterial color="#875A3B" roughness={0.8} />
      </RoundedBox>

      {/* Tilted Polaroid canvas board */}
      <group position={[0, 1.16, 0.08]} rotation={[-0.1, 0, 0]}>
        <RoundedBox args={[0.96, 0.92, 0.07]} radius={0.04} castShadow receiveShadow>
          <meshStandardMaterial color="#FFFDF9" roughness={0.68} />
        </RoundedBox>
        {highlighted && (
          <RoundedBox args={[1.03, 0.99, 0.04]} radius={0.045} position={[0, 0, -0.025]}>
            <meshStandardMaterial color={accentColor} roughness={0.6} />
          </RoundedBox>
        )}
        <mesh position={[0, 0.06, 0.038]}>
          <planeGeometry args={[0.8, 0.64]} />
          {photoTexture ? (
            <meshBasicMaterial key={photoTexture.uuid} map={photoTexture} toneMapped={false} />
          ) : (
            <meshStandardMaterial color="#F3E5D8" roughness={0.8} />
          )}
        </mesh>
        <RoundedBox args={[0.48, 0.04, 0.02]} radius={0.015} position={[0, -0.34, 0.036]}>
          <meshStandardMaterial color={accentColor} roughness={0.7} />
        </RoundedBox>
      </group>
    </group>
  );
}

export function TimeCapsuleChest3D({
  capsule,
  isUnlocked,
  position,
  onSelect,
}: {
  capsule: TimeCapsuleData;
  isUnlocked: boolean;
  position: [number, number, number];
  onSelect: () => void;
}) {
  const lidRef = useRef<THREE.Group>(null);
  const glowRef = useRef<THREE.Mesh>(null);
  const [hovered, setHovered] = useState(false);

  useFrame((state) => {
    if (lidRef.current) {
      const targetRot = isUnlocked ? -0.95 : hovered ? -0.08 : 0;
      lidRef.current.rotation.x = THREE.MathUtils.lerp(lidRef.current.rotation.x, targetRot, 0.1);
    }
    if (glowRef.current) {
      const s = 1 + Math.sin(state.clock.elapsedTime * 2.4) * 0.08;
      glowRef.current.scale.setScalar(s);
    }
  });

  if (!capsule.enabled) return null;

  return (
    <group
      position={position}
      rotation={[0, 0.55, 0]}
      onClick={(e) => {
        e.stopPropagation();
        onSelect();
      }}
      onPointerOver={(e) => {
        e.stopPropagation();
        setHovered(true);
        document.body.style.cursor = "pointer";
      }}
      onPointerOut={() => {
        setHovered(false);
        document.body.style.cursor = "auto";
      }}
    >
      {/* Woven mat beneath chest */}
      <mesh position={[0, 0.012, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <circleGeometry args={[0.68, 24]} />
        <meshStandardMaterial color="#E6D7C3" roughness={0.9} />
      </mesh>

      <RoundedBox args={[0.92, 0.48, 0.62]} radius={0.06} position={[0, 0.25, 0]} castShadow receiveShadow>
        <meshStandardMaterial color="#8E5837" roughness={0.78} />
      </RoundedBox>

      <RoundedBox args={[0.11, 0.5, 0.65]} radius={0.02} position={[-0.26, 0.25, 0]}>
        <meshStandardMaterial color="#E5B95C" roughness={0.4} metalness={0.35} />
      </RoundedBox>
      <RoundedBox args={[0.11, 0.5, 0.65]} radius={0.02} position={[0.26, 0.25, 0]}>
        <meshStandardMaterial color="#E5B95C" roughness={0.4} metalness={0.35} />
      </RoundedBox>

      {isUnlocked && (
        <mesh ref={glowRef} position={[0, 0.44, 0]}>
          <sphereGeometry args={[0.24, 16, 12]} />
          <meshBasicMaterial color="#FFE394" />
        </mesh>
      )}

      <group ref={lidRef} position={[0, 0.48, -0.29]}>
        <RoundedBox args={[0.94, 0.26, 0.62]} radius={0.1} position={[0, 0.11, 0.29]} castShadow>
          <meshStandardMaterial color="#A36843" roughness={0.74} />
        </RoundedBox>
        <RoundedBox args={[0.18, 0.22, 0.09]} radius={0.03} position={[0, 0.02, 0.6]}>
          <meshStandardMaterial
            color={isUnlocked ? "#7CC696" : "#F2C96B"}
            roughness={0.38}
            metalness={0.35}
          />
        </RoundedBox>
      </group>
    </group>
  );
}

export function MemoryPortalArch3D({
  portal,
  position,
  accentColor,
  isIndoor,
  onTraverse,
}: {
  portal: PortalConnection;
  position: [number, number, number];
  accentColor: string;
  isIndoor?: boolean;
  onTraverse: () => void;
}) {
  const swirlRef = useRef<THREE.Mesh>(null);
  const [hovered, setHovered] = useState(false);

  useFrame((state) => {
    if (swirlRef.current) {
      swirlRef.current.rotation.z = state.clock.elapsedTime * 0.65;
    }
  });

  if (!portal.enabled) return null;

  // Architectural Wooden Room Doorway (slightly ajar with warm golden light) for Indoor Rooms!
  if (isIndoor) {
    return (
      <group
        position={position}
        onClick={(e) => {
          e.stopPropagation();
          onTraverse();
        }}
        onPointerOver={(e) => {
          e.stopPropagation();
          setHovered(true);
          document.body.style.cursor = "pointer";
        }}
        onPointerOut={() => {
          setHovered(false);
          document.body.style.cursor = "auto";
        }}
      >
        {/* Woven half-moon welcome mat */}
        <mesh position={[0, 0.015, 0.45]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
          <circleGeometry args={[0.72, 24, 0, Math.PI]} />
          <meshStandardMaterial color={accentColor} roughness={0.88} />
        </mesh>

        {/* Wooden doorframe casing */}
        <RoundedBox args={[1.56, 2.52, 0.22]} radius={0.04} position={[0, 1.26, -0.05]} castShadow>
          <meshStandardMaterial color="#8E5D3E" roughness={0.78} />
        </RoundedBox>

        {/* Warm luminous world-beyond backdrop inside doorway */}
        <mesh position={[0, 1.22, 0.07]}>
          <planeGeometry args={[1.24, 2.28]} />
          <meshBasicMaterial color={hovered ? "#FFF0C2" : "#FFE7B8"} />
        </mesh>

        {/* Slightly ajar crafted panelled wooden door leaf */}
        <group position={[-0.62, 0, 0.09]} rotation={[0, hovered ? -0.78 : -0.52, 0]}>
          <RoundedBox
            args={[1.22, 2.26, 0.08]}
            radius={0.03}
            position={[0.61, 1.13, 0]}
            castShadow
            receiveShadow
          >
            <meshStandardMaterial color="#B87E56" roughness={0.74} />
          </RoundedBox>
          {/* Upper frosted window pane in door */}
          <RoundedBox args={[0.82, 0.76, 0.09]} radius={0.02} position={[0.61, 1.66, 0]}>
            <meshStandardMaterial color="#FFF6D6" emissive="#FFD584" emissiveIntensity={0.55} />
          </RoundedBox>
          {/* Brass doorknob */}
          <mesh position={[1.06, 1.05, 0.07]}>
            <sphereGeometry args={[0.048, 12, 12]} />
            <meshStandardMaterial color="#F2C96B" roughness={0.35} metalness={0.45} />
          </mesh>
        </group>
      </group>
    );
  }

  // Garden Pergola Archway for Outdoor Courtyards
  return (
    <group
      position={position}
      rotation={[0, -0.55, 0]}
      onClick={(e) => {
        e.stopPropagation();
        onTraverse();
      }}
      onPointerOver={(e) => {
        e.stopPropagation();
        setHovered(true);
        document.body.style.cursor = "pointer";
      }}
      onPointerOut={() => {
        setHovered(false);
        document.body.style.cursor = "auto";
      }}
    >
      <RoundedBox args={[1.85, 0.08, 0.78]} radius={0.04} position={[0, 0.04, 0.22]} receiveShadow>
        <meshStandardMaterial color="#DFD6C7" roughness={0.85} />
      </RoundedBox>

      <RoundedBox args={[0.26, 2.15, 0.3]} radius={0.06} position={[-0.72, 1.08, 0]} castShadow>
        <meshStandardMaterial color="#FAF3E8" roughness={0.76} />
      </RoundedBox>
      <RoundedBox args={[0.26, 2.15, 0.3]} radius={0.06} position={[0.72, 1.08, 0]} castShadow>
        <meshStandardMaterial color="#FAF3E8" roughness={0.76} />
      </RoundedBox>

      <mesh position={[0, 2.12, 0]} castShadow>
        <torusGeometry args={[0.72, 0.15, 16, 32, Math.PI]} />
        <meshStandardMaterial color={accentColor} roughness={0.72} />
      </mesh>

      <mesh position={[0, 1.32, 0.02]}>
        <planeGeometry args={[1.22, 2.18]} />
        <meshBasicMaterial
          color={hovered ? "#FFE8F0" : "#E6F3FA"}
          transparent
          opacity={hovered ? 0.9 : 0.78}
          side={THREE.DoubleSide}
        />
      </mesh>

      <mesh ref={swirlRef} position={[0, 1.4, 0.04]}>
        <ringGeometry args={[0.26, 0.46, 28]} />
        <meshBasicMaterial color={accentColor} transparent opacity={0.55} side={THREE.DoubleSide} />
      </mesh>
    </group>
  );
}

export function RetroCassettePlayer3D({
  position,
  isPlaying,
  onTogglePlay,
}: {
  position: [number, number, number];
  isPlaying: boolean;
  onTogglePlay: () => void;
}) {
  const reelLeft = useRef<THREE.Mesh>(null);
  const reelRight = useRef<THREE.Mesh>(null);

  useFrame((_, delta) => {
    if (!isPlaying) return;
    if (reelLeft.current) reelLeft.current.rotation.y -= delta * 3.5;
    if (reelRight.current) reelRight.current.rotation.y -= delta * 3.5;
  });

  return (
    <group
      position={position}
      rotation={[0, -0.25, 0]}
      onClick={(e) => {
        e.stopPropagation();
        onTogglePlay();
      }}
      onPointerOver={() => {
        document.body.style.cursor = "pointer";
      }}
      onPointerOut={() => {
        document.body.style.cursor = "auto";
      }}
    >
      <RoundedBox args={[0.68, 0.24, 0.42]} radius={0.06} position={[0, 0.12, 0]} castShadow>
        <meshStandardMaterial color="#E99D7B" roughness={0.68} />
      </RoundedBox>
      <RoundedBox args={[0.44, 0.07, 0.24]} radius={0.025} position={[0, 0.23, 0]}>
        <meshStandardMaterial color="#FFFDF9" roughness={0.6} />
      </RoundedBox>
      <mesh ref={reelLeft} position={[-0.1, 0.27, 0]}>
        <cylinderGeometry args={[0.06, 0.06, 0.03, 12]} />
        <meshStandardMaterial color="#3E3232" roughness={0.6} />
      </mesh>
      <mesh ref={reelRight} position={[0.1, 0.27, 0]}>
        <cylinderGeometry args={[0.06, 0.06, 0.03, 12]} />
        <meshStandardMaterial color="#3E3232" roughness={0.6} />
      </mesh>
    </group>
  );
}

export function FloatingWishingLanterns3D({ lanterns }: { lanterns: WishingLantern[] }) {
  const groupRef = useRef<THREE.Group>(null);

  useFrame((state) => {
    if (!groupRef.current) return;
    groupRef.current.children.forEach((child, idx) => {
      child.position.y =
        3.65 + (idx % 3) * 0.48 + Math.sin(state.clock.elapsedTime * 0.95 + idx * 1.7) * 0.14;
      child.rotation.y = Math.sin(state.clock.elapsedTime * 0.4 + idx) * 0.2;
    });
  });

  const visibleLanterns = lanterns.slice(0, 8);
  if (visibleLanterns.length === 0) return null;

  return (
    <group ref={groupRef}>
      {visibleLanterns.map((lantern, idx) => {
        const angle = (idx / Math.max(visibleLanterns.length, 3)) * Math.PI * 1.5 - 0.6;
        const radius = 3.8 + (idx % 2) * 0.95;
        const x = Math.cos(angle) * radius;
        const z = Math.sin(angle) * radius - 0.6;
        return (
          <group key={lantern.id} position={[x, 3.8, z]}>
            <RoundedBox args={[0.28, 0.38, 0.28]} radius={0.08}>
              <meshStandardMaterial
                color={lantern.colorHex || "#F2C96B"}
                emissive={lantern.colorHex || "#F2C96B"}
                emissiveIntensity={0.5}
                roughness={0.5}
              />
            </RoundedBox>
            <mesh position={[0, -0.21, 0]}>
              <cylinderGeometry args={[0.08, 0.06, 0.05, 10]} />
              <meshStandardMaterial color="#7D5344" roughness={0.8} />
            </mesh>
          </group>
        );
      })}
    </group>
  );
}

export function CozySpiritCollaborators3D({
  enabled,
  collaborators,
}: {
  enabled: boolean;
  collaborators: CollaboratorSpirit[];
}) {
  if (!enabled || collaborators.length <= 1) return null;

  // Render detailed Chibi companions (excluding primary owner who is controlled directly by the player!)
  const companions = collaborators.slice(1, 3);

  return (
    <group>
      {companions.map((person, idx) => (
        <group
          key={person.id}
          position={[-0.95 + idx * 1.9, 0, 2.35]}
          rotation={[0, 0.25 - idx * 0.5, 0]}
        >
          <ChibiCharacter3D
            appearance={{
              coatColor: person.coatColor || "#4E9A76",
              hairColor: idx % 2 === 0 ? "#3B2B28" : "#6E473B",
              hatColor: person.coatColor || "#4E9A76",
              wearHat: idx % 2 === 1,
            }}
            isMoving={false}
            isPlayer={false}
            walkPhaseOffset={idx * 1.9 + 0.8}
          />
        </group>
      ))}
    </group>
  );
}

export function WalkTargetRing3D({ target }: { target: [number, number] | null }) {
  const ringRef = useRef<THREE.Mesh>(null);

  useFrame((state) => {
    if (ringRef.current && target) {
      const s = 0.85 + Math.sin(state.clock.elapsedTime * 5) * 0.14;
      ringRef.current.scale.set(s, s, 1);
    }
  });

  if (!target) return null;

  return (
    <mesh
      ref={ringRef}
      position={[target[0], 0.03, target[1]]}
      rotation={[-Math.PI / 2, 0, 0]}
    >
      <ringGeometry args={[0.25, 0.38, 28]} />
      <meshBasicMaterial color="#D85A7F" transparent opacity={0.9} />
    </mesh>
  );
}

/**
 * Handcrafted Wooden Lectern & Open Leather Scrapbook Album for Extra Memories (#5..#16)
 */
export function ScrapbookAlbumStand3D({
  position,
  extraCount,
  isSelected,
  accentColor,
  onSelect,
}: {
  position: [number, number, number];
  extraCount: number;
  isSelected: boolean;
  accentColor: string;
  onSelect: () => void;
}) {
  const [hovered, setHovered] = useState(false);
  useCursor(hovered);
  const ribbonRef = useRef<THREE.Mesh>(null);

  useFrame((state) => {
    if (ribbonRef.current) {
      ribbonRef.current.rotation.z = Math.sin(state.clock.elapsedTime * 2.0) * 0.05;
    }
  });

  if (extraCount <= 0) return null;

  return (
    <group
      position={position}
      onClick={(e) => {
        e.stopPropagation();
        onSelect();
      }}
      onPointerOver={(e) => {
        e.stopPropagation();
        setHovered(true);
      }}
      onPointerOut={() => setHovered(false)}
    >
      {/* Turned Oak Pedestal Base */}
      <mesh position={[0, 0.04, 0]} receiveShadow castShadow>
        <cylinderGeometry args={[0.34, 0.4, 0.08, 24]} />
        <meshStandardMaterial color="#7C5338" roughness={0.78} />
      </mesh>
      <mesh position={[0, 0.46, 0]} castShadow>
        <cylinderGeometry args={[0.08, 0.11, 0.78, 16]} />
        <meshStandardMaterial color="#8E6042" roughness={0.75} />
      </mesh>
      {/* Brass Collar Ring */}
      <mesh position={[0, 0.82, 0]}>
        <torusGeometry args={[0.095, 0.02, 10, 20]} />
        <meshStandardMaterial color="#E5B95C" roughness={0.35} metalness={0.45} />
      </mesh>

      {/* Tilted Reading Desk Top */}
      <group position={[0, 0.9, 0]} rotation={[0.42, 0, 0]}>
        <RoundedBox args={[0.88, 0.05, 0.62]} radius={0.02} castShadow receiveShadow>
          <meshStandardMaterial
            color={isSelected || hovered ? accentColor : "#6E472F"}
            roughness={0.68}
          />
        </RoundedBox>
        {/* Bottom Ledge Lip */}
        <RoundedBox args={[0.88, 0.06, 0.04]} radius={0.012} position={[0, 0.04, 0.29]} castShadow>
          <meshStandardMaterial color="#593823" roughness={0.75} />
        </RoundedBox>

        {/* Open Leather-Bound Album Cover */}
        <RoundedBox args={[0.76, 0.03, 0.5]} radius={0.012} position={[0, 0.038, -0.01]} castShadow>
          <meshStandardMaterial color="#A84B66" roughness={0.72} />
        </RoundedBox>

        {/* Left & Right Cream Archival Pages */}
        <RoundedBox
          args={[0.34, 0.042, 0.45]}
          radius={0.012}
          position={[-0.18, 0.062, -0.01]}
          rotation={[0, 0, -0.05]}
          castShadow
        >
          <meshStandardMaterial color="#FFFDF8" roughness={0.86} />
        </RoundedBox>
        <RoundedBox
          args={[0.34, 0.042, 0.45]}
          radius={0.012}
          position={[0.18, 0.062, -0.01]}
          rotation={[0, 0, 0.05]}
          castShadow
        >
          <meshStandardMaterial color="#FAF4E8" roughness={0.86} />
        </RoundedBox>

        {/* Mini Polaroid Print & Washi Tape on Pages */}
        <mesh position={[-0.18, 0.086, -0.03]} rotation={[-Math.PI / 2, 0, 0.06]}>
          <planeGeometry args={[0.21, 0.24]} />
          <meshStandardMaterial color="#F2C8D4" roughness={0.65} />
        </mesh>
        <mesh position={[0.18, 0.086, 0.03]} rotation={[-Math.PI / 2, 0, -0.08]}>
          <planeGeometry args={[0.21, 0.24]} />
          <meshStandardMaterial color="#BFDDF0" roughness={0.65} />
        </mesh>

        {/* Gold Bookmark Ribbon */}
        <mesh ref={ribbonRef} position={[0, 0.075, 0.26]}>
          <boxGeometry args={[0.045, 0.012, 0.18]} />
          <meshStandardMaterial color="#E5B95C" roughness={0.45} />
        </mesh>
      </group>
    </group>
  );
}

/**
 * Curated user-selectable 3D Sticker/Decor Props anchored cleanly per map layout
 */
export function CozyDecorProps3D({
  propsList,
  anchors,
}: {
  propsList?: DecorPropId[];
  anchors: Record<DecorPropId, [number, number, number]>;
}) {
  const catBreathRef = useRef<THREE.Mesh>(null);

  useFrame((state) => {
    if (catBreathRef.current) {
      const breath = 1 + Math.sin(state.clock.elapsedTime * 2.1) * 0.04;
      catBreathRef.current.scale.set(1.2, 0.72 * breath, 1.0);
    }
  });

  if (!propsList || propsList.length === 0) return null;

  return (
    <group>
      {/* 1. Sleeping Ginger Cat on Plush Cushion */}
      {propsList.includes("sleeping-cat") && (
        <group position={anchors["sleeping-cat"]}>
          <mesh position={[0, 0.05, 0]} scale={[1.2, 0.35, 1.1]} receiveShadow castShadow>
            <sphereGeometry args={[0.38, 18, 14]} />
            <meshStandardMaterial color="#F6D5DC" roughness={0.85} />
          </mesh>
          <mesh ref={catBreathRef} position={[0, 0.18, 0]} scale={[1.2, 0.72, 1]} castShadow>
            <sphereGeometry args={[0.22, 18, 14]} />
            <meshStandardMaterial color="#E89249" roughness={0.78} />
          </mesh>
          <mesh position={[0.18, 0.22, 0.08]} castShadow>
            <sphereGeometry args={[0.14, 16, 14]} />
            <meshStandardMaterial color="#E89249" roughness={0.78} />
          </mesh>
          {/* Cat ears */}
          <mesh position={[0.18, 0.35, 0.02]} rotation={[0, 0, -0.2]}>
            <coneGeometry args={[0.045, 0.09, 4]} />
            <meshStandardMaterial color="#D97C32" roughness={0.78} />
          </mesh>
          <mesh position={[0.18, 0.35, 0.14]} rotation={[0, 0, -0.2]}>
            <coneGeometry args={[0.045, 0.09, 4]} />
            <meshStandardMaterial color="#D97C32" roughness={0.78} />
          </mesh>
          {/* Curled tail */}
          <mesh position={[-0.22, 0.14, 0.12]} rotation={[Math.PI / 2, 0, 0.6]}>
            <torusGeometry args={[0.12, 0.035, 8, 16, Math.PI * 1.2]} />
            <meshStandardMaterial color="#D97C32" roughness={0.78} />
          </mesh>
        </group>
      )}

      {/* 2. Acoustic Wooden Guitar on Stand */}
      {propsList.includes("acoustic-guitar") && (
        <group position={anchors["acoustic-guitar"]} rotation={[-0.22, -0.45, 0]}>
          <mesh position={[0, 0.38, 0]} scale={[1, 1.15, 0.36]} castShadow>
            <sphereGeometry args={[0.28, 18, 14]} />
            <meshStandardMaterial color="#C67D43" roughness={0.62} />
          </mesh>
          <mesh position={[0, 0.64, 0]} scale={[0.82, 1.0, 0.35]} castShadow>
            <sphereGeometry args={[0.22, 16, 14]} />
            <meshStandardMaterial color="#C67D43" roughness={0.62} />
          </mesh>
          <mesh position={[0, 0.52, 0.095]}>
            <circleGeometry args={[0.085, 16]} />
            <meshBasicMaterial color="#3A2518" />
          </mesh>
          <RoundedBox args={[0.08, 0.65, 0.05]} radius={0.015} position={[0, 1.05, 0]} castShadow>
            <meshStandardMaterial color="#6D4328" roughness={0.75} />
          </RoundedBox>
        </group>
      )}

      {/* 3. Brass Starlight Telescope */}
      {propsList.includes("star-telescope") && (
        <group position={anchors["star-telescope"]} rotation={[0, -0.8, 0]}>
          {[-0.35, 0.35].map((ang, idx) => (
            <mesh key={idx} position={[Math.sin(ang) * 0.2, 0.52, Math.cos(ang) * 0.2]} rotation={[0.22, ang, 0]} castShadow>
              <cylinderGeometry args={[0.022, 0.03, 1.08, 8]} />
              <meshStandardMaterial color="#7D5238" roughness={0.8} />
            </mesh>
          ))}
          <mesh position={[0, 0.52, -0.22]} rotation={[-0.24, 0, 0]} castShadow>
            <cylinderGeometry args={[0.022, 0.03, 1.08, 8]} />
            <meshStandardMaterial color="#7D5238" roughness={0.8} />
          </mesh>
          <mesh position={[0, 1.08, 0]} rotation={[1.15, 0, 0]} castShadow>
            <cylinderGeometry args={[0.065, 0.095, 0.78, 16]} />
            <meshStandardMaterial color="#E5B95C" roughness={0.35} metalness={0.42} />
          </mesh>
        </group>
      )}

      {/* 4. Cozy Tea & Picnic Tray */}
      {propsList.includes("tea-picnic") && (
        <group position={anchors["tea-picnic"]}>
          <RoundedBox args={[0.92, 0.04, 0.72]} radius={0.08} position={[0, 0.02, 0]} receiveShadow>
            <meshStandardMaterial color="#F4C7D0" roughness={0.88} />
          </RoundedBox>
          <mesh position={[0, 0.06, 0]} receiveShadow>
            <cylinderGeometry args={[0.32, 0.32, 0.04, 20]} />
            <meshStandardMaterial color="#BA8258" roughness={0.78} />
          </mesh>
          <mesh position={[-0.08, 0.16, 0]} castShadow>
            <sphereGeometry args={[0.11, 14, 12]} />
            <meshStandardMaterial color="#FFFDF9" roughness={0.5} />
          </mesh>
          <mesh position={[0.14, 0.12, 0.06]} castShadow>
            <cylinderGeometry args={[0.05, 0.04, 0.08, 12]} />
            <meshStandardMaterial color="#FFFDF9" roughness={0.5} />
          </mesh>
        </group>
      )}

      {/* 5. Ceramic Flower Bouquet Vase */}
      {propsList.includes("flower-vase") && (
        <group position={anchors["flower-vase"]}>
          <mesh position={[0, 0.22, 0]} castShadow>
            <cylinderGeometry args={[0.12, 0.16, 0.44, 16]} />
            <meshStandardMaterial color="#8FB8CE" roughness={0.55} />
          </mesh>
          {[
            [-0.08, 0.52, 0, "#D85A7F"],
            [0.08, 0.56, 0.04, "#F2C96B"],
            [0, 0.58, -0.06, "#F5AFC0"],
          ].map(([fx, fy, fz, col], idx) => (
            <mesh key={idx} position={[fx as number, fy as number, fz as number]} castShadow>
              <sphereGeometry args={[0.095, 12, 10]} />
              <meshStandardMaterial color={col as string} roughness={0.7} />
            </mesh>
          ))}
        </group>
      )}
    </group>
  );
}
