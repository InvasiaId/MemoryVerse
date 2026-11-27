"use client";

import React, { useRef } from "react";
import * as THREE from "three";
import { useFrame } from "@react-three/fiber";
import { RoundedBox } from "@react-three/drei";
import { AvatarAccessoryId, HairStyleId } from "@/types/memory";

export interface ChibiAppearance {
  coatColor: string;
  skinTone?: string;
  hairStyle?: HairStyleId;
  hairColor?: string;
  hatColor?: string;
  accessory?: AvatarAccessoryId;
  trimColor?: string;
  trouserColor?: string;
  backpackColor?: string;
  wearHat?: boolean;
}

export interface ChibiCharacter3DProps {
  appearance: ChibiAppearance;
  isMoving?: boolean;
  isPlayer?: boolean;
  reducedMotion?: boolean;
  walkPhaseOffset?: number;
}

export function ChibiCharacter3D({
  appearance,
  isMoving = false,
  isPlayer = false,
  reducedMotion = false,
  walkPhaseOffset = 0,
}: ChibiCharacter3DProps) {
  const bodyGroupRef = useRef<THREE.Group>(null);
  const headGroupRef = useRef<THREE.Group>(null);
  const ponytailRef = useRef<THREE.Group>(null);
  const leftArmRef = useRef<THREE.Group>(null);
  const rightArmRef = useRef<THREE.Group>(null);
  const leftLegRef = useRef<THREE.Group>(null);
  const rightLegRef = useRef<THREE.Group>(null);
  const leftEyeRef = useRef<THREE.Group>(null);
  const rightEyeRef = useRef<THREE.Group>(null);
  const playerRingRef = useRef<THREE.Mesh>(null);

  const walkClock = useRef(walkPhaseOffset);

  const skinHex = appearance.skinTone ?? "#FFE8D6";
  const hairHex = appearance.hairColor ?? "#46312A";
  const hairStyle: HairStyleId = appearance.hairStyle ?? "bob";
  const accessory: AvatarAccessoryId =
    appearance.accessory ?? (appearance.wearHat === false ? "none" : "beret");
  const hatHex = appearance.hatColor ?? appearance.coatColor;
  const trimHex = appearance.trimColor ?? "#FFFDF9";
  const trouserHex = appearance.trouserColor ?? "#544C5A";
  const packHex = appearance.backpackColor ?? "#A86D49";

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    const t = state.clock.elapsedTime + walkPhaseOffset;

    if (isMoving) {
      walkClock.current += dt * 10.5;
    } else {
      walkClock.current = THREE.MathUtils.lerp(
        walkClock.current,
        Math.round(walkClock.current / Math.PI) * Math.PI,
        0.15
      );
    }

    const swing = isMoving ? Math.sin(walkClock.current) : 0;
    const idleBreath = reducedMotion ? 0 : Math.sin(t * 2.2) * 0.014;
    const hop = isMoving ? Math.abs(Math.sin(walkClock.current)) * 0.065 : idleBreath;

    if (bodyGroupRef.current) {
      bodyGroupRef.current.position.y = hop;
      bodyGroupRef.current.rotation.x = THREE.MathUtils.lerp(
        bodyGroupRef.current.rotation.x,
        isMoving ? 0.075 : 0,
        0.18
      );
      bodyGroupRef.current.rotation.z = isMoving
        ? Math.cos(walkClock.current) * 0.035
        : reducedMotion
        ? 0
        : Math.sin(t * 1.3) * 0.012;
    }

    if (headGroupRef.current) {
      headGroupRef.current.rotation.y = isMoving
        ? Math.sin(walkClock.current * 0.5) * 0.05
        : reducedMotion
        ? 0
        : Math.sin(t * 0.9) * 0.07;
      headGroupRef.current.rotation.z = isMoving
        ? -Math.cos(walkClock.current) * 0.03
        : reducedMotion
        ? 0
        : Math.cos(t * 1.1) * 0.022;
    }

    if (ponytailRef.current) {
      ponytailRef.current.rotation.x = isMoving
        ? -0.35 + Math.abs(Math.sin(walkClock.current)) * 0.28
        : -0.25 + (reducedMotion ? 0 : Math.sin(t * 2) * 0.04);
    }

    if (leftLegRef.current && rightLegRef.current) {
      leftLegRef.current.rotation.x = THREE.MathUtils.lerp(
        leftLegRef.current.rotation.x,
        swing * 0.62,
        0.25
      );
      rightLegRef.current.rotation.x = THREE.MathUtils.lerp(
        rightLegRef.current.rotation.x,
        -swing * 0.62,
        0.25
      );
    }

    if (leftArmRef.current && rightArmRef.current) {
      leftArmRef.current.rotation.x = THREE.MathUtils.lerp(
        leftArmRef.current.rotation.x,
        -swing * 0.58,
        0.25
      );
      rightArmRef.current.rotation.x = THREE.MathUtils.lerp(
        rightArmRef.current.rotation.x,
        swing * 0.58,
        0.25
      );
      leftArmRef.current.rotation.z = 0.16 + (reducedMotion ? 0 : Math.sin(t * 1.8) * 0.022);
      rightArmRef.current.rotation.z = -0.16 - (reducedMotion ? 0 : Math.sin(t * 1.8) * 0.022);
    }

    const blinkCycle = t % 3.8;
    const isBlinking = !reducedMotion && blinkCycle > 3.66;
    const eyeScaleY = isBlinking ? 0.12 : 1;
    if (leftEyeRef.current && rightEyeRef.current) {
      leftEyeRef.current.scale.y = THREE.MathUtils.lerp(leftEyeRef.current.scale.y, eyeScaleY, 0.45);
      rightEyeRef.current.scale.y = THREE.MathUtils.lerp(rightEyeRef.current.scale.y, eyeScaleY, 0.45);
    }

    if (playerRingRef.current && !reducedMotion) {
      const pulse = 1 + Math.sin(t * 2.6) * 0.05;
      playerRingRef.current.scale.set(pulse, pulse, 1);
    }
  });

  return (
    <group>
      {/* Dynamic foot contact shadow */}
      <mesh position={[0, 0.016, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[0.33, 24]} />
        <meshBasicMaterial color="#3D2E24" transparent opacity={0.25} />
      </mesh>

      {isPlayer && (
        <mesh ref={playerRingRef} position={[0, 0.024, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <ringGeometry args={[0.36, 0.43, 32]} />
          <meshBasicMaterial color="#D85A7F" transparent opacity={0.75} />
        </mesh>
      )}

      <group ref={bodyGroupRef}>
        {/* LEFT LEG + BOOT */}
        <group ref={leftLegRef} position={[-0.115, 0.34, 0]}>
          <mesh position={[0, -0.12, 0]} castShadow>
            <capsuleGeometry args={[0.068, 0.14, 8, 12]} />
            <meshStandardMaterial color={trouserHex} roughness={0.82} />
          </mesh>
          <RoundedBox args={[0.155, 0.12, 0.22]} radius={0.045} position={[0, -0.26, 0.03]} castShadow>
            <meshStandardMaterial color="#6D4736" roughness={0.72} />
          </RoundedBox>
          <RoundedBox args={[0.165, 0.035, 0.23]} radius={0.015} position={[0, -0.315, 0.03]}>
            <meshStandardMaterial color="#EFE6D8" roughness={0.85} />
          </RoundedBox>
        </group>

        {/* RIGHT LEG + BOOT */}
        <group ref={rightLegRef} position={[0.115, 0.34, 0]}>
          <mesh position={[0, -0.12, 0]} castShadow>
            <capsuleGeometry args={[0.068, 0.14, 8, 12]} />
            <meshStandardMaterial color={trouserHex} roughness={0.82} />
          </mesh>
          <RoundedBox args={[0.155, 0.12, 0.22]} radius={0.045} position={[0, -0.26, 0.03]} castShadow>
            <meshStandardMaterial color="#6D4736" roughness={0.72} />
          </RoundedBox>
          <RoundedBox args={[0.165, 0.035, 0.23]} radius={0.015} position={[0, -0.315, 0.03]}>
            <meshStandardMaterial color="#EFE6D8" roughness={0.85} />
          </RoundedBox>
        </group>

        {/* LAYERED CARDIGAN COAT + COLLAR + BACKPACK */}
        <group position={[0, 0.54, 0]}>
          <mesh castShadow receiveShadow>
            <cylinderGeometry args={[0.19, 0.27, 0.42, 20]} />
            <meshStandardMaterial color={appearance.coatColor} roughness={0.78} />
          </mesh>
          <mesh position={[0, -0.195, 0]}>
            <torusGeometry args={[0.258, 0.024, 10, 24]} />
            <meshStandardMaterial color={trimHex} roughness={0.75} />
          </mesh>
          <mesh position={[0, 0.19, 0.01]} rotation={[Math.PI / 2, 0, 0]} castShadow>
            <torusGeometry args={[0.175, 0.048, 12, 24]} />
            <meshStandardMaterial color={trimHex} roughness={0.72} />
          </mesh>
          {[-0.04, 0.06].map((by, idx) => (
            <mesh key={idx} position={[0, by, 0.235]} rotation={[Math.PI / 2, 0, 0]}>
              <cylinderGeometry args={[0.024, 0.024, 0.02, 12]} />
              <meshStandardMaterial color="#8F5E3E" roughness={0.65} />
            </mesh>
          ))}

          <group position={[0, 0.01, -0.22]}>
            <RoundedBox args={[0.28, 0.3, 0.15]} radius={0.055} castShadow>
              <meshStandardMaterial color={packHex} roughness={0.72} />
            </RoundedBox>
            <RoundedBox args={[0.29, 0.11, 0.16]} radius={0.04} position={[0, 0.09, -0.005]}>
              <meshStandardMaterial color="#8C5637" roughness={0.7} />
            </RoundedBox>
            <RoundedBox args={[0.055, 0.065, 0.03]} radius={0.01} position={[0, 0.03, -0.082]}>
              <meshStandardMaterial color="#F2C96B" roughness={0.35} metalness={0.35} />
            </RoundedBox>
          </group>
        </group>

        {/* LEFT & RIGHT ARMS */}
        <group ref={leftArmRef} position={[-0.23, 0.69, 0]}>
          <mesh position={[-0.02, -0.13, 0]} castShadow>
            <capsuleGeometry args={[0.062, 0.16, 8, 12]} />
            <meshStandardMaterial color={appearance.coatColor} roughness={0.78} />
          </mesh>
          <mesh position={[-0.02, -0.21, 0]}>
            <cylinderGeometry args={[0.066, 0.066, 0.04, 12]} />
            <meshStandardMaterial color={trimHex} roughness={0.75} />
          </mesh>
          <mesh position={[-0.02, -0.265, 0.01]} castShadow>
            <sphereGeometry args={[0.058, 14, 12]} />
            <meshStandardMaterial color={skinHex} roughness={0.7} />
          </mesh>
        </group>

        <group ref={rightArmRef} position={[0.23, 0.69, 0]}>
          <mesh position={[0.02, -0.13, 0]} castShadow>
            <capsuleGeometry args={[0.062, 0.16, 8, 12]} />
            <meshStandardMaterial color={appearance.coatColor} roughness={0.78} />
          </mesh>
          <mesh position={[0.02, -0.21, 0]}>
            <cylinderGeometry args={[0.066, 0.066, 0.04, 12]} />
            <meshStandardMaterial color={trimHex} roughness={0.75} />
          </mesh>
          <mesh position={[0.02, -0.265, 0.01]} castShadow>
            <sphereGeometry args={[0.058, 14, 12]} />
            <meshStandardMaterial color={skinHex} roughness={0.7} />
          </mesh>
        </group>

        {/* HEAD, FACE, HAIR STYLES & ACCESSORIES */}
        <group ref={headGroupRef} position={[0, 1.0, 0]}>
          <mesh scale={[1.07, 0.97, 1.0]} castShadow receiveShadow>
            <sphereGeometry args={[0.285, 26, 22]} />
            <meshStandardMaterial color={skinHex} roughness={0.68} />
          </mesh>

          <mesh position={[-0.29, -0.02, -0.01]} scale={[0.55, 0.8, 0.65]}>
            <sphereGeometry args={[0.075, 12, 10]} />
            <meshStandardMaterial color={skinHex} roughness={0.72} />
          </mesh>
          <mesh position={[0.29, -0.02, -0.01]} scale={[0.55, 0.8, 0.65]}>
            <sphereGeometry args={[0.075, 12, 10]} />
            <meshStandardMaterial color={skinHex} roughness={0.72} />
          </mesh>

          {/* Eyes */}
          <group ref={leftEyeRef} position={[-0.105, -0.015, 0.258]}>
            <mesh scale={[0.85, 1.15, 0.4]}>
              <sphereGeometry args={[0.042, 14, 12]} />
              <meshStandardMaterial color="#2C2228" roughness={0.25} />
            </mesh>
            <mesh position={[0.014, 0.018, 0.016]}>
              <sphereGeometry args={[0.014, 8, 8]} />
              <meshBasicMaterial color="#FFFFFF" />
            </mesh>
          </group>

          <group ref={rightEyeRef} position={[0.105, -0.015, 0.258]}>
            <mesh scale={[0.85, 1.15, 0.4]}>
              <sphereGeometry args={[0.042, 14, 12]} />
              <meshStandardMaterial color="#2C2228" roughness={0.25} />
            </mesh>
            <mesh position={[0.014, 0.018, 0.016]}>
              <sphereGeometry args={[0.014, 8, 8]} />
              <meshBasicMaterial color="#FFFFFF" />
            </mesh>
          </group>

          {/* Cheek blushes & smile */}
          <mesh position={[-0.165, -0.075, 0.235]} rotation={[0, -0.32, 0]} scale={[1.35, 0.75, 0.2]}>
            <sphereGeometry args={[0.036, 12, 10]} />
            <meshBasicMaterial color="#F49DB0" transparent opacity={0.68} />
          </mesh>
          <mesh position={[0.165, -0.075, 0.235]} rotation={[0, 0.32, 0]} scale={[1.35, 0.75, 0.2]}>
            <sphereGeometry args={[0.036, 12, 10]} />
            <meshBasicMaterial color="#F49DB0" transparent opacity={0.68} />
          </mesh>
          <mesh position={[0, -0.095, 0.272]} rotation={[0, 0, Math.PI]}>
            <torusGeometry args={[0.032, 0.0075, 8, 16, Math.PI]} />
            <meshBasicMaterial color="#7C4B46" />
          </mesh>

          {/* Hair Cap + Front Bangs */}
          <mesh position={[0, 0.045, -0.035]} scale={[1.11, 1.03, 1.08]} castShadow>
            <sphereGeometry args={[0.29, 24, 20, 0, Math.PI * 2, 0, Math.PI * 0.68]} />
            <meshStandardMaterial color={hairHex} roughness={0.78} />
          </mesh>
          <mesh position={[-0.09, 0.145, 0.235]} rotation={[0.25, 0, 0.22]} scale={[0.9, 1.25, 0.55]}>
            <sphereGeometry args={[0.09, 14, 12]} />
            <meshStandardMaterial color={hairHex} roughness={0.78} />
          </mesh>
          <mesh position={[0.02, 0.16, 0.248]} rotation={[0.28, 0, -0.08]} scale={[0.95, 1.2, 0.55]}>
            <sphereGeometry args={[0.092, 14, 12]} />
            <meshStandardMaterial color={hairHex} roughness={0.78} />
          </mesh>
          <mesh position={[0.125, 0.135, 0.225]} rotation={[0.25, 0, -0.28]} scale={[0.85, 1.2, 0.55]}>
            <sphereGeometry args={[0.085, 14, 12]} />
            <meshStandardMaterial color={hairHex} roughness={0.78} />
          </mesh>

          {/* Hair Style Variants */}
          {hairStyle === "bob" && (
            <>
              <mesh position={[-0.255, -0.03, 0.11]} rotation={[0.08, 0, 0.14]} castShadow>
                <capsuleGeometry args={[0.058, 0.16, 8, 12]} />
                <meshStandardMaterial color={hairHex} roughness={0.78} />
              </mesh>
              <mesh position={[0.255, -0.03, 0.11]} rotation={[0.08, 0, -0.14]} castShadow>
                <capsuleGeometry args={[0.058, 0.16, 8, 12]} />
                <meshStandardMaterial color={hairHex} roughness={0.78} />
              </mesh>
            </>
          )}

          {hairStyle === "ponytail" && (
            <group ref={ponytailRef} position={[0, 0.08, -0.28]}>
              <mesh position={[0, -0.08, -0.09]} rotation={[0.45, 0, 0]} castShadow>
                <capsuleGeometry args={[0.085, 0.22, 10, 14]} />
                <meshStandardMaterial color={hairHex} roughness={0.78} />
              </mesh>
              <mesh position={[0, 0.02, -0.02]}>
                <torusGeometry args={[0.055, 0.018, 8, 16]} />
                <meshStandardMaterial color={hatHex} roughness={0.6} />
              </mesh>
            </group>
          )}

          {hairStyle === "short-tuft" && (
            <mesh position={[0.02, 0.31, 0.04]} rotation={[0, 0, -0.35]} scale={[0.7, 1.3, 0.6]}>
              <sphereGeometry args={[0.075, 12, 10]} />
              <meshStandardMaterial color={hairHex} roughness={0.78} />
            </mesh>
          )}

          {/* Accessory Variants */}
          {accessory === "beret" && (
            <group position={[0.03, 0.255, -0.02]} rotation={[0.1, 0, -0.14]}>
              <mesh scale={[1.22, 0.44, 1.22]} castShadow>
                <sphereGeometry args={[0.255, 22, 16]} />
                <meshStandardMaterial color={hatHex} roughness={0.82} />
              </mesh>
              <mesh position={[0, -0.055, 0]} rotation={[Math.PI / 2, 0, 0]}>
                <torusGeometry args={[0.23, 0.024, 10, 24]} />
                <meshStandardMaterial color={trimHex} roughness={0.78} />
              </mesh>
              <mesh position={[0, 0.12, 0]} rotation={[0, 0, -0.25]}>
                <capsuleGeometry args={[0.018, 0.05, 6, 8]} />
                <meshStandardMaterial color={trimHex} roughness={0.78} />
              </mesh>
            </group>
          )}

          {accessory === "bow" && (
            <group position={[0.14, 0.27, 0.12]} rotation={[0.15, -0.2, -0.28]}>
              <mesh position={[-0.08, 0, 0]} scale={[1.2, 0.75, 0.45]}>
                <sphereGeometry args={[0.075, 12, 10]} />
                <meshStandardMaterial color="#D85A7F" roughness={0.65} />
              </mesh>
              <mesh position={[0.08, 0, 0]} scale={[1.2, 0.75, 0.45]}>
                <sphereGeometry args={[0.075, 12, 10]} />
                <meshStandardMaterial color="#D85A7F" roughness={0.65} />
              </mesh>
              <mesh>
                <sphereGeometry args={[0.038, 10, 10]} />
                <meshStandardMaterial color="#FFFDF9" roughness={0.65} />
              </mesh>
            </group>
          )}

          {accessory === "glasses" && (
            <group position={[0, -0.012, 0.275]}>
              <mesh position={[-0.105, 0, 0]}>
                <torusGeometry args={[0.062, 0.009, 8, 22]} />
                <meshStandardMaterial color="#D9A441" roughness={0.35} metalness={0.45} />
              </mesh>
              <mesh position={[0.105, 0, 0]}>
                <torusGeometry args={[0.062, 0.009, 8, 22]} />
                <meshStandardMaterial color="#D9A441" roughness={0.35} metalness={0.45} />
              </mesh>
              <mesh position={[0, 0.01, 0]} rotation={[0, 0, Math.PI / 2]}>
                <cylinderGeometry args={[0.007, 0.007, 0.09, 8]} />
                <meshStandardMaterial color="#D9A441" roughness={0.35} metalness={0.45} />
              </mesh>
            </group>
          )}
        </group>
      </group>
    </group>
  );
}
