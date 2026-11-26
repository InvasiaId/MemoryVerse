"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import { useFrame } from "@react-three/fiber";
import { RoundedBox } from "@react-three/drei";
import {
  CollaboratorSpirit,
  MemorySlot,
  PortalConnection,
  TimeCapsuleData,
  WishingLantern,
} from "@/types/memory";

/**
 * Loads an image URL (SVG data URI, WebP data URI, or standard URL) into an SRGB Three.js Texture
 * safely without throwing suspense errors on malformed user inputs.
 */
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

export function StratifiedIslandBase({
  grassColor,
  earthColor,
}: {
  grassColor: string;
  earthColor: string;
}) {
  const { grassGeo, earthGeo, bottomGeo } = useMemo(() => {
    const createOrganicShape = (radiusX: number, radiusY: number) => {
      const shape = new THREE.Shape();
      const segments = 32;
      for (let i = 0; i <= segments; i++) {
        const theta = (i / segments) * Math.PI * 2;
        const wobble = 1 + 0.055 * Math.sin(theta * 3) + 0.035 * Math.cos(theta * 5);
        const x = Math.cos(theta) * radiusX * wobble;
        const y = Math.sin(theta) * radiusY * wobble;
        if (i === 0) shape.moveTo(x, y);
        else shape.lineTo(x, y);
      }
      shape.closePath();
      return shape;
    };

    const gGeo = new THREE.ExtrudeGeometry(createOrganicShape(3.65, 3.35), {
      depth: 0.24,
      bevelEnabled: true,
      bevelThickness: 0.14,
      bevelSize: 0.14,
      bevelSegments: 5,
    });
    gGeo.rotateX(Math.PI / 2);

    const eGeo = new THREE.ExtrudeGeometry(createOrganicShape(3.42, 3.12), {
      depth: 0.52,
      bevelEnabled: true,
      bevelThickness: 0.16,
      bevelSize: 0.14,
      bevelSegments: 4,
    });
    eGeo.rotateX(Math.PI / 2);

    const bGeo = new THREE.ExtrudeGeometry(createOrganicShape(2.65, 2.42), {
      depth: 0.35,
      bevelEnabled: true,
      bevelThickness: 0.18,
      bevelSize: 0.18,
      bevelSegments: 4,
    });
    bGeo.rotateX(Math.PI / 2);

    return { grassGeo: gGeo, earthGeo: eGeo, bottomGeo: bGeo };
  }, []);

  return (
    <group position={[0, 0, 0]}>
      <mesh geometry={grassGeo} position={[0, 0.42, 0]} receiveShadow castShadow>
        <meshStandardMaterial color={grassColor} roughness={0.86} metalness={0.02} />
      </mesh>
      <mesh geometry={earthGeo} position={[0, 0.12, 0]} receiveShadow castShadow>
        <meshStandardMaterial color={earthColor} roughness={0.9} metalness={0.02} />
      </mesh>
      <mesh geometry={bottomGeo} position={[0, -0.36, 0]} receiveShadow>
        <meshStandardMaterial color="#8F654A" roughness={0.94} metalness={0.02} />
      </mesh>

      {[
        [-1.1, 0.44, 2.35, 0.28],
        [-0.55, 0.44, 2.55, 0.22],
        [2.1, 0.44, -0.75, 0.25],
        [2.35, 0.44, -1.25, 0.22],
      ].map(([x, y, z, r], idx) => (
        <mesh key={idx} position={[x, y, z]} scale={[1.2, 0.38, 1]} receiveShadow>
          <sphereGeometry args={[r, 16, 12]} />
          <meshStandardMaterial color="#DFD6C7" roughness={0.88} />
        </mesh>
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
      swayRef.current.rotation.z = Math.sin(state.clock.elapsedTime * 0.9 + position[0]) * 0.022;
    }
  });

  return (
    <group position={position} scale={scale}>
      <mesh position={[0, 0.55, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[0.11, 0.19, 1.1, 14]} />
        <meshStandardMaterial color="#855844" roughness={0.88} />
      </mesh>
      <mesh position={[0.14, 0.88, 0.04]} rotation={[0, 0, -0.55]} castShadow>
        <cylinderGeometry args={[0.05, 0.08, 0.48, 10]} />
        <meshStandardMaterial color="#855844" roughness={0.88} />
      </mesh>

      <group ref={swayRef} position={[0, 1.28, 0]}>
        <mesh position={[0, 0.12, 0]} castShadow>
          <sphereGeometry args={[0.56, 20, 16]} />
          <meshStandardMaterial color={foliagePrimary} roughness={0.82} />
        </mesh>
        <mesh position={[-0.38, -0.05, 0.18]} castShadow>
          <sphereGeometry args={[0.42, 18, 14]} />
          <meshStandardMaterial color={foliageSecondary} roughness={0.82} />
        </mesh>
        <mesh position={[0.4, -0.02, 0.14]} castShadow>
          <sphereGeometry args={[0.44, 18, 14]} />
          <meshStandardMaterial color={foliageSecondary} roughness={0.82} />
        </mesh>
        <mesh position={[0.08, -0.06, -0.34]} castShadow>
          <sphereGeometry args={[0.4, 18, 14]} />
          <meshStandardMaterial color={foliagePrimary} roughness={0.82} />
        </mesh>
        <mesh position={[-0.12, 0.42, -0.05]} castShadow>
          <sphereGeometry args={[0.36, 16, 14]} />
          <meshStandardMaterial color={foliageSecondary} roughness={0.82} />
        </mesh>
      </group>
    </group>
  );
}

export function PolaroidStand3D({
  slot,
  isSelected,
  accentColor,
  onSelect,
}: {
  slot: MemorySlot;
  isSelected: boolean;
  accentColor: string;
  onSelect: (slotIndex: number) => void;
}) {
  const groupRef = useRef<THREE.Group>(null);
  const [hovered, setHovered] = useState(false);
  const photoTexture = useSafePhotoTexture(slot.imageUrl);

  useFrame((state) => {
    if (!groupRef.current) return;
    const targetY =
      slot.position[1] +
      (isSelected || hovered ? 0.08 : 0) +
      Math.sin(state.clock.elapsedTime * 1.8 + slot.slotIndex) * 0.015;
    groupRef.current.position.y = THREE.MathUtils.lerp(groupRef.current.position.y, targetY, 0.12);
  });

  return (
    <group
      ref={groupRef}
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
      {/* Wooden easel pedestal */}
      <RoundedBox args={[0.14, 0.45, 0.14]} radius={0.04} position={[0, -0.36, -0.06]} castShadow>
        <meshStandardMaterial color="#A87653" roughness={0.85} />
      </RoundedBox>

      {/* Beveled Polaroid tactile frame */}
      <group rotation={[-0.08, 0, 0]}>
        <RoundedBox
          args={[0.92, 1.04, 0.08]}
          radius={0.045}
          smoothness={4}
          castShadow
          receiveShadow
        >
          <meshStandardMaterial
            color={isSelected ? "#FFF8EC" : "#FFFDF9"}
            roughness={0.68}
          />
        </RoundedBox>

        {(isSelected || hovered) && (
          <RoundedBox args={[0.98, 1.1, 0.05]} radius={0.05} position={[0, 0, -0.025]}>
            <meshStandardMaterial color={accentColor} roughness={0.6} />
          </RoundedBox>
        )}

        <mesh position={[0, 0.08, 0.043]}>
          <planeGeometry args={[0.76, 0.64]} />
          {photoTexture ? (
            <meshBasicMaterial key={photoTexture.uuid} map={photoTexture} toneMapped={false} />
          ) : (
            <meshStandardMaterial color="#F3E5D8" roughness={0.8} />
          )}
        </mesh>

        <RoundedBox args={[0.52, 0.045, 0.02]} radius={0.015} position={[0, -0.35, 0.04]}>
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
      rotation={[0, 0.48, 0]}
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
      <RoundedBox args={[0.78, 0.42, 0.54]} radius={0.06} position={[0, 0.21, 0]} castShadow receiveShadow>
        <meshStandardMaterial color="#9C6442" roughness={0.78} />
      </RoundedBox>

      <RoundedBox args={[0.1, 0.44, 0.57]} radius={0.02} position={[-0.22, 0.21, 0]}>
        <meshStandardMaterial color="#E5B95C" roughness={0.42} metalness={0.35} />
      </RoundedBox>
      <RoundedBox args={[0.1, 0.44, 0.57]} radius={0.02} position={[0.22, 0.21, 0]}>
        <meshStandardMaterial color="#E5B95C" roughness={0.42} metalness={0.35} />
      </RoundedBox>

      {isUnlocked && (
        <mesh ref={glowRef} position={[0, 0.38, 0]}>
          <sphereGeometry args={[0.22, 16, 12]} />
          <meshBasicMaterial color="#FFE394" />
        </mesh>
      )}

      <group ref={lidRef} position={[0, 0.41, -0.25]}>
        <RoundedBox args={[0.8, 0.24, 0.54]} radius={0.09} position={[0, 0.1, 0.25]} castShadow>
          <meshStandardMaterial color="#AD714C" roughness={0.75} />
        </RoundedBox>
        <RoundedBox args={[0.16, 0.2, 0.08]} radius={0.03} position={[0, 0.02, 0.52]}>
          <meshStandardMaterial
            color={isUnlocked ? "#7CC696" : "#F2C96B"}
            roughness={0.38}
            metalness={0.3}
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
  onTraverse,
}: {
  portal: PortalConnection;
  position: [number, number, number];
  accentColor: string;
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

  return (
    <group
      position={position}
      rotation={[0, -0.65, 0]}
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
      <RoundedBox args={[1.55, 0.16, 0.62]} radius={0.06} position={[0, 0.08, 0]} receiveShadow castShadow>
        <meshStandardMaterial color="#DFD6C7" roughness={0.85} />
      </RoundedBox>

      <RoundedBox args={[0.24, 1.45, 0.28]} radius={0.06} position={[-0.54, 0.82, 0]} castShadow>
        <meshStandardMaterial color="#FAF3E8" roughness={0.78} />
      </RoundedBox>
      <RoundedBox args={[0.24, 1.45, 0.28]} radius={0.06} position={[0.54, 0.82, 0]} castShadow>
        <meshStandardMaterial color="#FAF3E8" roughness={0.78} />
      </RoundedBox>

      <mesh position={[0, 1.52, 0]} castShadow>
        <torusGeometry args={[0.54, 0.13, 14, 28, Math.PI]} />
        <meshStandardMaterial color={accentColor} roughness={0.72} />
      </mesh>

      <mesh position={[0, 0.96, 0]}>
        <planeGeometry args={[0.88, 1.48]} />
        <meshBasicMaterial
          color={hovered ? "#FFE8F0" : "#E8F4FA"}
          transparent
          opacity={hovered ? 0.88 : 0.72}
          side={THREE.DoubleSide}
        />
      </mesh>

      <mesh ref={swirlRef} position={[0, 1.05, 0.02]}>
        <ringGeometry args={[0.18, 0.34, 24]} />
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
      rotation={[0, -0.35, 0]}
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
      <RoundedBox args={[0.58, 0.2, 0.38]} radius={0.05} position={[0, 0.1, 0]} castShadow>
        <meshStandardMaterial color="#F4B393" roughness={0.68} />
      </RoundedBox>
      <RoundedBox args={[0.38, 0.06, 0.22]} radius={0.02} position={[0, 0.19, 0]}>
        <meshStandardMaterial color="#FFFDF9" roughness={0.6} />
      </RoundedBox>
      <mesh ref={reelLeft} position={[-0.09, 0.225, 0]}>
        <cylinderGeometry args={[0.055, 0.055, 0.03, 12]} />
        <meshStandardMaterial color="#3E3232" roughness={0.6} />
      </mesh>
      <mesh ref={reelRight} position={[0.09, 0.225, 0]}>
        <cylinderGeometry args={[0.055, 0.055, 0.03, 12]} />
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
        2.55 + (idx % 3) * 0.42 + Math.sin(state.clock.elapsedTime * 1.1 + idx * 1.7) * 0.12;
      child.rotation.y = Math.sin(state.clock.elapsedTime * 0.5 + idx) * 0.2;
    });
  });

  const visibleLanterns = lanterns.slice(0, 8);
  if (visibleLanterns.length === 0) return null;

  return (
    <group ref={groupRef}>
      {visibleLanterns.map((lantern, idx) => {
        const angle = (idx / Math.max(visibleLanterns.length, 3)) * Math.PI * 2 + 0.4;
        const radius = 2.05 + (idx % 2) * 0.55;
        const x = Math.cos(angle) * radius;
        const z = Math.sin(angle) * radius;
        return (
          <group key={lantern.id} position={[x, 2.6, z]}>
            <RoundedBox args={[0.24, 0.32, 0.24]} radius={0.07}>
              <meshStandardMaterial
                color={lantern.colorHex || "#F2C96B"}
                emissive={lantern.colorHex || "#F2C96B"}
                emissiveIntensity={0.45}
                roughness={0.5}
              />
            </RoundedBox>
            <mesh position={[0, -0.18, 0]}>
              <cylinderGeometry args={[0.07, 0.05, 0.04, 10]} />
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
  const spiritsRef = useRef<THREE.Group>(null);

  useFrame((state) => {
    if (!spiritsRef.current) return;
    spiritsRef.current.children.forEach((child, idx) => {
      child.position.y = 0.56 + Math.abs(Math.sin(state.clock.elapsedTime * 1.6 + idx)) * 0.04;
    });
  });

  if (!enabled || collaborators.length === 0) return null;

  return (
    <group ref={spiritsRef}>
      {collaborators.slice(0, 3).map((person, idx) => (
        <group
          key={person.id}
          position={[0.55 + idx * 0.48, 0.56, 1.55 - idx * 0.18]}
          rotation={[0, -0.35 + idx * 0.25, 0]}
        >
          <mesh position={[0, 0.2, 0]} castShadow>
            <coneGeometry args={[0.18, 0.42, 16]} />
            <meshStandardMaterial color={person.coatColor} roughness={0.78} />
          </mesh>
          <mesh position={[0, 0.47, 0]} castShadow>
            <sphereGeometry args={[0.145, 18, 16]} />
            <meshStandardMaterial color="#FFEAD9" roughness={0.72} />
          </mesh>
          <mesh position={[0, 0.58, -0.02]} scale={[1.15, 0.48, 1.15]} castShadow>
            <sphereGeometry args={[0.14, 16, 12]} />
            <meshStandardMaterial color={person.coatColor} roughness={0.75} />
          </mesh>
        </group>
      ))}
    </group>
  );
}
