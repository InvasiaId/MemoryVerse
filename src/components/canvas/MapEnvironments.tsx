"use client";

import React, { useRef } from "react";
import * as THREE from "three";
import { useFrame } from "@react-three/fiber";
import { RoundedBox } from "@react-three/drei";
import { PottedPlant3D, SculptedTree } from "./DioramaProps";
import { LifeMapId } from "@/types/memory";

/**
 * 1. SWEETHEART GARDEN — Cozy Timber Cottage Veranda + Spacious Koi Pond & Sakura Courtyard
 */
export function SweetheartGardenScene() {
  const koiGroupRef = useRef<THREE.Group>(null);

  useFrame((state) => {
    if (!koiGroupRef.current) return;
    const t = state.clock.elapsedTime * 0.7;
    const koi1 = koiGroupRef.current.children[0];
    const koi2 = koiGroupRef.current.children[1];
    if (koi1) {
      koi1.position.x = 2.05 + Math.cos(t) * 0.55;
      koi1.position.z = -1.9 + Math.sin(t) * 0.65;
      koi1.rotation.y = -t;
    }
    if (koi2) {
      koi2.position.x = 2.05 + Math.cos(t + Math.PI) * 0.5;
      koi2.position.z = 2.1 + Math.sin(t + Math.PI) * 0.55;
      koi2.rotation.y = -(t + Math.PI);
    }
  });

  return (
    <group>
      {/* COZY TIMBER COTTAGE & VERANDA (North-West Zone) */}
      <group position={[-3.6, 0, -3.7]}>
        {/* Raised timber porch deck */}
        <RoundedBox args={[4.4, 0.22, 3.0]} radius={0.05} position={[0, 0.11, 0.2]} receiveShadow castShadow>
          <meshStandardMaterial color="#BA825B" roughness={0.8} />
        </RoundedBox>
        {/* Front porch steps */}
        <RoundedBox args={[1.4, 0.12, 0.45]} radius={0.03} position={[0.9, 0.06, 1.85]} receiveShadow>
          <meshStandardMaterial color="#C8916A" roughness={0.8} />
        </RoundedBox>

        {/* Cottage main cabin body */}
        <RoundedBox args={[4.1, 2.55, 2.2]} radius={0.08} position={[0, 1.48, -0.25]} castShadow receiveShadow>
          <meshStandardMaterial color="#FFF7EC" roughness={0.82} />
        </RoundedBox>
        {/* Pitched pastel gable roof */}
        <group position={[0, 2.95, -0.25]}>
          <RoundedBox
            args={[4.5, 0.18, 1.65]}
            radius={0.05}
            position={[0, 0.35, 0.58]}
            rotation={[0.52, 0, 0]}
            castShadow
          >
            <meshStandardMaterial color="#D87A88" roughness={0.76} />
          </RoundedBox>
          <RoundedBox
            args={[4.5, 0.18, 1.65]}
            radius={0.05}
            position={[0, 0.35, -0.58]}
            rotation={[-0.52, 0, 0]}
            castShadow
          >
            <meshStandardMaterial color="#D87A88" roughness={0.76} />
          </RoundedBox>
        </group>

        {/* Cottage wooden front door (right side of cabin so left wall holds Frame #0 cleanly!) */}
        <group position={[0.95, 1.18, 0.86]}>
          <RoundedBox args={[0.95, 1.9, 0.08]} radius={0.03} castShadow>
            <meshStandardMaterial color="#9E6544" roughness={0.76} />
          </RoundedBox>
          <mesh position={[0, 0.35, 0.05]}>
            <circleGeometry args={[0.22, 18]} />
            <meshStandardMaterial color="#FFEAB3" emissive="#FFD479" emissiveIntensity={0.65} />
          </mesh>
        </group>

        {/* Porch railing & side table for Cassette */}
        <RoundedBox args={[0.95, 0.52, 0.65]} radius={0.05} position={[0.75, 0.48, 4.55]} castShadow>
          <meshStandardMaterial color="#C48C64" roughness={0.78} />
        </RoundedBox>
      </group>

      {/* WINDING STEPPING STONE WALKWAY */}
      {[
        [-2.6, 0.02, -0.9],
        [-1.8, 0.02, -0.3],
        [-0.9, 0.02, 0.1],
        [0.0, 0.02, 0.2],
        [3.6, 0.02, 0.25],
        [4.1, 0.02, -0.8],
        [4.4, 0.02, -2.0],
      ].map(([sx, sy, sz], i) => (
        <RoundedBox
          key={i}
          args={[0.68, 0.05, 0.54]}
          radius={0.12}
          position={[sx, sy, sz]}
          rotation={[0, (i % 3) * 0.2, 0]}
          receiveShadow
        >
          <meshStandardMaterial color="#E5DDD0" roughness={0.88} />
        </RoundedBox>
      ))}

      {/* SPACIOUS KOI STREAM & LILY PADS (Flat water basin at y = 0.02!) */}
      <group position={[2.05, 0.02, 0.1]}>
        <RoundedBox args={[2.35, 0.04, 6.4]} radius={0.015} receiveShadow>
          <meshStandardMaterial color="#8EC9D8" roughness={0.2} metalness={0.08} />
        </RoundedBox>
        {/* Rounded stone bank borders along left and right stream edges */}
        {[-2.6, -1.6, 1.5, 2.6].map((sz, i) => (
          <React.Fragment key={i}>
            <mesh position={[-1.22, 0.04, sz]} scale={[1.2, 0.45, 1.3]} receiveShadow>
              <sphereGeometry args={[0.24, 12, 10]} />
              <meshStandardMaterial color="#D4C9BA" roughness={0.88} />
            </mesh>
            <mesh position={[1.22, 0.04, sz]} scale={[1.2, 0.45, 1.3]} receiveShadow>
              <sphereGeometry args={[0.24, 12, 10]} />
              <meshStandardMaterial color="#D4C9BA" roughness={0.88} />
            </mesh>
          </React.Fragment>
        ))}
        {/* Lily pads + lotus */}
        {[
          [-0.45, 0.035, -2.2],
          [0.5, 0.035, -1.5],
          [-0.35, 0.035, 1.8],
          [0.45, 0.035, 2.4],
        ].map(([lx, ly, lz], idx) => (
          <group key={idx} position={[lx, ly, lz]}>
            <mesh rotation={[-Math.PI / 2, 0, idx]}>
              <circleGeometry args={[0.26, 16, 0, Math.PI * 1.85]} />
              <meshStandardMaterial color="#5DA87B" roughness={0.75} />
            </mesh>
            {idx % 2 === 0 && (
              <mesh position={[0, 0.06, 0]}>
                <sphereGeometry args={[0.09, 12, 10]} />
                <meshStandardMaterial color="#F6B8C6" roughness={0.65} />
              </mesh>
            )}
          </group>
        ))}
      </group>

      {/* Swimming animated Koi fish */}
      <group ref={koiGroupRef}>
        <mesh position={[2.05, 0.045, -1.9]} scale={[0.55, 0.35, 1.3]}>
          <sphereGeometry args={[0.11, 12, 10]} />
          <meshStandardMaterial color="#EC6A4B" roughness={0.4} />
        </mesh>
        <mesh position={[2.05, 0.045, 2.1]} scale={[0.55, 0.35, 1.3]}>
          <sphereGeometry args={[0.1, 12, 10]} />
          <meshStandardMaterial color="#F2A541" roughness={0.4} />
        </mesh>
      </group>

      {/* ARCHED WOODEN FOOTBRIDGE ACROSS STREAM (Walkable at z = 0.2!) */}
      <group position={[2.05, 0.06, 0.2]}>
        {[-1.2, -0.8, -0.4, 0, 0.4, 0.8, 1.2].map((bx, idx) => {
          const archY = Math.cos((bx / 1.45) * (Math.PI / 2)) * 0.24;
          return (
            <RoundedBox
              key={idx}
              args={[0.36, 0.08, 1.55]}
              radius={0.025}
              position={[bx, archY, 0]}
              castShadow
              receiveShadow
            >
              <meshStandardMaterial color="#C3825A" roughness={0.8} />
            </RoundedBox>
          );
        })}
        {[-1.1, 0, 1.1].map((px, idx) => (
          <React.Fragment key={idx}>
            <RoundedBox args={[0.09, 0.52, 0.09]} radius={0.025} position={[px, 0.42, 0.72]} castShadow>
              <meshStandardMaterial color="#965D3C" roughness={0.82} />
            </RoundedBox>
            <RoundedBox args={[0.09, 0.52, 0.09]} radius={0.025} position={[px, 0.42, -0.72]} castShadow>
              <meshStandardMaterial color="#965D3C" roughness={0.82} />
            </RoundedBox>
          </React.Fragment>
        ))}
        <RoundedBox args={[2.5, 0.06, 0.07]} radius={0.02} position={[0, 0.64, 0.72]}>
          <meshStandardMaterial color="#D85A7F" roughness={0.72} />
        </RoundedBox>
        <RoundedBox args={[2.5, 0.06, 0.07]} radius={0.02} position={[0, 0.64, -0.72]}>
          <meshStandardMaterial color="#D85A7F" roughness={0.72} />
        </RoundedBox>
      </group>

      {/* PERIMETER SAKURA TREES & GARDEN BENCH */}
      <SculptedTree
        position={[4.95, 0, 3.65]}
        foliagePrimary="#F5AFC0"
        foliageSecondary="#FCD4DE"
        scale={1.25}
      />
      <SculptedTree
        position={[-5.15, 0, 0.55]}
        foliagePrimary="#F2A4B7"
        foliageSecondary="#FBE0E6"
        scale={1.12}
      />
      <SculptedTree
        position={[1.35, 0, -4.45]}
        foliagePrimary="#F5AFC0"
        foliageSecondary="#FAD0DA"
        scale={1.05}
      />

      {/* Wrought-iron & slat wood couple bench */}
      <group position={[-3.35, 0, 1.55]} rotation={[0, 0.55, 0]}>
        <RoundedBox args={[1.45, 0.09, 0.52]} radius={0.03} position={[0, 0.36, 0]} castShadow>
          <meshStandardMaterial color="#BA7D57" roughness={0.78} />
        </RoundedBox>
        <RoundedBox args={[1.45, 0.42, 0.08]} radius={0.03} position={[0, 0.62, -0.22]} castShadow>
          <meshStandardMaterial color="#BA7D57" roughness={0.78} />
        </RoundedBox>
        <RoundedBox args={[0.1, 0.38, 0.48]} radius={0.03} position={[-0.58, 0.19, 0]}>
          <meshStandardMaterial color="#4D4752" roughness={0.6} />
        </RoundedBox>
        <RoundedBox args={[0.1, 0.38, 0.48]} radius={0.03} position={[0.58, 0.19, 0]}>
          <meshStandardMaterial color="#4D4752" roughness={0.6} />
        </RoundedBox>
      </group>

      {/* Japanese stone lantern */}
      <group position={[0.45, 0, -3.55]}>
        <RoundedBox args={[0.48, 0.18, 0.48]} radius={0.05} position={[0, 0.09, 0]} castShadow>
          <meshStandardMaterial color="#CFC6B8" roughness={0.88} />
        </RoundedBox>
        <mesh position={[0, 0.45, 0]} castShadow>
          <cylinderGeometry args={[0.12, 0.15, 0.55, 12]} />
          <meshStandardMaterial color="#CFC6B8" roughness={0.88} />
        </mesh>
        <RoundedBox args={[0.38, 0.32, 0.38]} radius={0.05} position={[0, 0.85, 0]}>
          <meshStandardMaterial color="#FFF3C4" emissive="#FFD275" emissiveIntensity={0.75} />
        </RoundedBox>
        <mesh position={[0, 1.14, 0]} castShadow>
          <coneGeometry args={[0.38, 0.26, 4]} />
          <meshStandardMaterial color="#B5ACA0" roughness={0.88} />
        </mesh>
      </group>
    </group>
  );
}

/**
 * 2. BIRTHDAY BAKERY — Full Cutaway Cozy Patisserie Cafe & Party Parlor Room
 */
export function BirthdayBakeryScene({
  candlesLit,
  onToggleCandles,
}: {
  candlesLit: boolean;
  onToggleCandles?: () => void;
}) {
  return (
    <group>
      {/* Festive Pastel Bunting Flags along North Wall */}
      {[-4.8, -3.8, -2.8, -1.8, -0.8, 0.2, 1.2, 2.2, 3.2].map((fx, idx) => (
        <mesh
          key={idx}
          position={[fx, 3.22 - Math.abs((idx % 3) - 1) * 0.06, -5.2]}
          rotation={[0, 0, Math.PI]}
        >
          <coneGeometry args={[0.18, 0.32, 3]} />
          <meshStandardMaterial
            color={["#D85A7F", "#F2C96B", "#8CC49E"][idx % 3]}
            roughness={0.72}
          />
        </mesh>
      ))}

      {/* PATISSERIE COUNTER & GLASS PASTRY SHOWCASE (North-West) */}
      <group position={[-3.2, 0, -4.05]}>
        <RoundedBox args={[4.4, 0.96, 1.15]} radius={0.07} position={[0, 0.48, 0]} castShadow receiveShadow>
          <meshStandardMaterial color="#E6B38E" roughness={0.76} />
        </RoundedBox>
        <RoundedBox args={[4.56, 0.1, 1.26]} radius={0.04} position={[0, 0.98, 0]} castShadow>
          <meshStandardMaterial color="#FFFDF9" roughness={0.6} />
        </RoundedBox>
        {/* Curved pastry glass case */}
        <RoundedBox args={[2.4, 0.72, 0.92]} radius={0.08} position={[-0.75, 1.38, 0.02]}>
          <meshStandardMaterial color="#E2F2F8" transparent opacity={0.48} roughness={0.2} />
        </RoundedBox>
        {/* Mini tarts & pastries inside case */}
        {[-1.4, -0.75, -0.1].map((px, i) => (
          <mesh key={i} position={[px, 1.15, 0.05]} castShadow>
            <cylinderGeometry args={[0.18, 0.18, 0.14, 16]} />
            <meshStandardMaterial
              color={["#F4A6B8", "#FCE2A6", "#C68B59"][i]}
              roughness={0.65}
            />
          </mesh>
        ))}
        {/* Retro espresso machine */}
        <RoundedBox args={[0.68, 0.62, 0.52]} radius={0.06} position={[1.35, 1.32, -0.05]} castShadow>
          <meshStandardMaterial color="#D85A7F" roughness={0.45} metalness={0.15} />
        </RoundedBox>
      </group>

      {/* Sideboard buffet table holding the Cassette player */}
      <RoundedBox args={[1.65, 0.82, 0.78]} radius={0.05} position={[2.85, 0.41, -3.95]} castShadow receiveShadow>
        <meshStandardMaterial color="#C8936C" roughness={0.78} />
      </RoundedBox>

      {/* PLUSH CAFE BOOTH SOFA (West Wall) */}
      <group position={[-4.95, 0, 0.7]}>
        <RoundedBox args={[1.25, 0.46, 2.75]} radius={0.12} position={[0, 0.23, 0]} castShadow>
          <meshStandardMaterial color="#E58F9E" roughness={0.82} />
        </RoundedBox>
        <RoundedBox args={[0.32, 1.05, 2.75]} radius={0.12} position={[-0.48, 0.56, 0]} castShadow>
          <meshStandardMaterial color="#D47486" roughness={0.82} />
        </RoundedBox>
      </group>

      {/* CENTRAL WOVEN PARTY RUG & INTERACTIVE 2-TIER BIRTHDAY CAKE */}
      <mesh position={[0, 0.012, 0.1]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <circleGeometry args={[2.35, 36]} />
        <meshStandardMaterial color="#FBF3E4" roughness={0.9} />
      </mesh>
      <mesh position={[0, 0.015, 0.1]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[2.05, 2.28, 36]} />
        <meshStandardMaterial color="#F4B393" roughness={0.88} />
      </mesh>

      <group
        position={[0, 0, 0.1]}
        onClick={(e) => {
          if (!onToggleCandles) return;
          e.stopPropagation();
          onToggleCandles();
        }}
      >
        {/* Turned pedestal table */}
        <mesh position={[0, 0.42, 0]} castShadow>
          <cylinderGeometry args={[0.18, 0.34, 0.84, 18]} />
          <meshStandardMaterial color="#D6BEA8" roughness={0.78} />
        </mesh>
        <mesh position={[0, 0.86, 0]} castShadow receiveShadow>
          <cylinderGeometry args={[1.18, 1.18, 0.11, 28]} />
          <meshStandardMaterial color="#FFFDF9" roughness={0.65} />
        </mesh>

        {/* Cake stand + 2-tier frosted cake with berries */}
        <mesh position={[0, 0.96, 0]}>
          <cylinderGeometry args={[0.64, 0.42, 0.08, 24]} />
          <meshStandardMaterial color="#EBD8C5" roughness={0.6} />
        </mesh>
        <mesh position={[0, 1.18, 0]} castShadow>
          <cylinderGeometry args={[0.56, 0.58, 0.36, 26]} />
          <meshStandardMaterial color="#F6B8C6" roughness={0.65} />
        </mesh>
        <mesh position={[0, 1.5, 0]} castShadow>
          <cylinderGeometry args={[0.38, 0.4, 0.28, 24]} />
          <meshStandardMaterial color="#FCE2A6" roughness={0.65} />
        </mesh>
        {/* Strawberries around top rim */}
        {[0, 1.05, 2.1, 3.14, 4.2, 5.25].map((ang, i) => (
          <mesh
            key={i}
            position={[Math.cos(ang) * 0.28, 1.66, Math.sin(ang) * 0.28]}
            castShadow
          >
            <sphereGeometry args={[0.048, 10, 10]} />
            <meshStandardMaterial color="#D84A5A" roughness={0.5} />
          </mesh>
        ))}

        {/* 3 Interactive Birthday Candles */}
        {[-0.14, 0, 0.14].map((cx, idx) => (
          <group key={idx} position={[cx, 1.74, idx === 1 ? -0.05 : 0.05]}>
            <mesh castShadow>
              <cylinderGeometry args={[0.028, 0.028, 0.22, 12]} />
              <meshStandardMaterial color={idx === 1 ? "#4E9A76" : "#D85A7F"} roughness={0.6} />
            </mesh>
            {candlesLit && (
              <mesh position={[0, 0.16, 0]} scale={[0.85, 1.4, 0.85]}>
                <sphereGeometry args={[0.048, 12, 10]} />
                <meshStandardMaterial
                  color="#FFD166"
                  emissive="#FF9F1C"
                  emissiveIntensity={1.2}
                />
              </mesh>
            )}
          </group>
        ))}
        {candlesLit && (
          <pointLight position={[0, 2.1, 0]} color="#FFD27D" intensity={2.4} distance={5.5} />
        )}
      </group>

      {/* Balloon bouquet & gift pile in spacious corners */}
      <group position={[4.55, 0, 2.25]}>
        {[
          [-0.24, 1.85, 0, "#F4A6B8"],
          [0.2, 2.1, -0.14, "#F2C96B"],
          [0.05, 1.68, 0.2, "#8CC49E"],
        ].map(([bx, by, bz, color], idx) => (
          <group key={idx}>
            <mesh position={[bx as number, by as number, bz as number]} scale={[1, 1.2, 1]} castShadow>
              <sphereGeometry args={[0.28, 18, 16]} />
              <meshStandardMaterial color={color as string} roughness={0.36} />
            </mesh>
            <mesh position={[(bx as number) * 0.5, (by as number) * 0.5, (bz as number) * 0.5]}>
              <cylinderGeometry args={[0.008, 0.008, by as number, 6]} />
              <meshBasicMaterial color="#C8BEB0" />
            </mesh>
          </group>
        ))}
      </group>

      <PottedPlant3D position={[-5.45, 0, -2.15]} scale={1.18} />
    </group>
  );
}

/**
 * 3. CLASSROOM BREEZE — Full Cutaway Sunlit School Classroom
 */
export function ClassroomBreezeScene() {
  return (
    <group>
      {/* WIDE CHALKBOARD & WALL CLOCK ON NORTH WALL */}
      <group position={[0.15, 2.05, -5.2]}>
        <RoundedBox args={[3.95, 1.45, 0.09]} radius={0.04} castShadow>
          <meshStandardMaterial color="#B57E54" roughness={0.75} />
        </RoundedBox>
        <mesh position={[0, 0, 0.05]}>
          <planeGeometry args={[3.72, 1.24]} />
          <meshStandardMaterial color="#426A53" roughness={0.88} />
        </mesh>
        {/* Chalk ledge + erasers */}
        <RoundedBox args={[3.95, 0.07, 0.18]} radius={0.02} position={[0, -0.72, 0.08]}>
          <meshStandardMaterial color="#9E6A43" roughness={0.8} />
        </RoundedBox>
        {/* School wall clock above chalkboard */}
        <mesh position={[0, 1.08, 0.04]} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.26, 0.26, 0.06, 24]} />
          <meshStandardMaterial color="#FFFDF9" roughness={0.6} />
        </mesh>
      </group>

      {/* TEACHER PODIUM DESK */}
      <group position={[0, 0, -3.55]}>
        <RoundedBox args={[2.15, 0.88, 0.92]} radius={0.05} position={[0, 0.44, 0]} castShadow receiveShadow>
          <meshStandardMaterial color="#B87F54" roughness={0.78} />
        </RoundedBox>
        <RoundedBox args={[2.28, 0.09, 1.04]} radius={0.03} position={[0, 0.89, 0]} castShadow>
          <meshStandardMaterial color="#CE9467" roughness={0.72} />
        </RoundedBox>
      </group>

      {/* TWO LARGE SUNLIT CLASSROOM WINDOWS ON WEST WALL */}
      {[-2.35, 2.35].map((wz, idx) => (
        <group key={idx} position={[-6.26, 2.15, wz]} rotation={[0, Math.PI / 2, 0]}>
          <RoundedBox args={[1.95, 1.45, 0.1]} radius={0.03}>
            <meshStandardMaterial color="#B57E54" roughness={0.75} />
          </RoundedBox>
          <mesh position={[0, 0, 0.055]}>
            <planeGeometry args={[1.74, 1.24]} />
            <meshBasicMaterial color="#D9EFF8" />
          </mesh>
          {/* Curtains */}
          <RoundedBox args={[0.28, 1.52, 0.12]} radius={0.05} position={[-0.88, -0.02, 0.08]}>
            <meshStandardMaterial color="#FFFDF9" roughness={0.85} />
          </RoundedBox>
          <RoundedBox args={[0.28, 1.52, 0.12]} radius={0.05} position={[0.88, -0.02, 0.08]}>
            <meshStandardMaterial color="#FFFDF9" roughness={0.85} />
          </RoundedBox>
        </group>
      ))}

      {/* Sunbeams on classroom floor */}
      {[-2.35, 2.35].map((wz, idx) => (
        <mesh
          key={idx}
          position={[-4.3, 0.012, wz + 0.35]}
          rotation={[-Math.PI / 2, 0, -0.18]}
        >
          <planeGeometry args={[2.4, 1.55]} />
          <meshBasicMaterial color="#FFF6D6" transparent opacity={0.34} />
        </mesh>
      ))}

      {/* 4 NEAT STUDENT DESK + CHAIR SETS WITH WIDE CENTRAL AISLE */}
      {[
        [-2.55, -0.65],
        [-2.55, 1.15],
        [2.55, -0.65],
        [2.55, 1.15],
      ].map(([dx, dz], idx) => (
        <group key={idx} position={[dx, 0, dz]}>
          {/* Desk top */}
          <RoundedBox args={[1.28, 0.08, 0.72]} radius={0.025} position={[0, 0.72, 0]} castShadow receiveShadow>
            <meshStandardMaterial color="#C88E60" roughness={0.74} />
          </RoundedBox>
          {/* Desk book cubby */}
          <RoundedBox args={[1.14, 0.18, 0.62]} radius={0.02} position={[0, 0.6, 0]} castShadow>
            <meshStandardMaterial color="#A67148" roughness={0.82} />
          </RoundedBox>
          {/* Steel legs */}
          {[-0.52, 0.52].map((lx, li) => (
            <RoundedBox key={li} args={[0.06, 0.7, 0.58]} radius={0.02} position={[lx, 0.35, 0]}>
              <meshStandardMaterial color="#69707A" roughness={0.6} />
            </RoundedBox>
          ))}
          {/* Open notebook on desk */}
          <RoundedBox args={[0.42, 0.025, 0.3]} radius={0.01} position={[-0.12, 0.77, 0.02]} rotation={[0, 0.12, 0]}>
            <meshStandardMaterial color="#FFFDF9" roughness={0.7} />
          </RoundedBox>
          {/* Student chair */}
          <group position={[0, 0, 0.58]}>
            <RoundedBox args={[0.52, 0.06, 0.46]} radius={0.02} position={[0, 0.42, 0]} castShadow>
              <meshStandardMaterial color="#BA8154" roughness={0.78} />
            </RoundedBox>
            <RoundedBox args={[0.52, 0.38, 0.06]} radius={0.02} position={[0, 0.64, 0.2]} castShadow>
              <meshStandardMaterial color="#BA8154" roughness={0.78} />
            </RoundedBox>
            <RoundedBox args={[0.46, 0.42, 0.42]} radius={0.02} position={[0, 0.21, 0]}>
              <meshStandardMaterial color="#69707A" roughness={0.65} />
            </RoundedBox>
          </group>
        </group>
      ))}

      {/* ROW OF PASTEL STUDENT LOCKERS (East-North) */}
      {[2.55, 3.3].map((lx, idx) => (
        <RoundedBox
          key={idx}
          args={[0.72, 2.05, 0.58]}
          radius={0.04}
          position={[lx, 1.02, -4.85]}
          castShadow
          receiveShadow
        >
          <meshStandardMaterial color={idx === 0 ? "#8EBCA2" : "#A6CEB6"} roughness={0.68} />
        </RoundedBox>
      ))}

      <PottedPlant3D position={[5.25, 0, 3.65]} scale={1.15} />
    </group>
  );
}

/**
 * 4. CAMPUS & CAREER LOFT — Detailed Cozy Bedroom & Study Studio Room
 */
export function CampusLoftScene() {
  return (
    <group>
      {/* COZY LAYERED WOODEN BED IN NORTH-WEST CORNER */}
      <group position={[-4.25, 0, -3.35]}>
        {/* Wooden bedframe + headboard */}
        <RoundedBox args={[2.75, 0.36, 3.15]} radius={0.06} position={[0, 0.18, 0]} castShadow receiveShadow>
          <meshStandardMaterial color="#9E6B47" roughness={0.78} />
        </RoundedBox>
        <RoundedBox args={[2.75, 1.25, 0.18]} radius={0.06} position={[0, 0.68, -1.5]} castShadow>
          <meshStandardMaterial color="#8A5B3B" roughness={0.8} />
        </RoundedBox>
        {/* Plush cream mattress */}
        <RoundedBox args={[2.55, 0.28, 2.95]} radius={0.09} position={[0, 0.46, 0.02]} castShadow>
          <meshStandardMaterial color="#FFFDF9" roughness={0.78} />
        </RoundedBox>
        {/* Duvet blanket */}
        <RoundedBox args={[2.58, 0.24, 2.05]} radius={0.09} position={[0, 0.52, 0.46]} castShadow>
          <meshStandardMaterial color="#8AA9C4" roughness={0.84} />
        </RoundedBox>
        {/* Two pillows + accent cushion */}
        <RoundedBox args={[0.92, 0.18, 0.52]} radius={0.08} position={[-0.62, 0.66, -1.02]} rotation={[0.15, 0, 0]} castShadow>
          <meshStandardMaterial color="#FFFDF9" roughness={0.75} />
        </RoundedBox>
        <RoundedBox args={[0.92, 0.18, 0.52]} radius={0.08} position={[0.62, 0.66, -1.02]} rotation={[0.15, 0, 0]} castShadow>
          <meshStandardMaterial color="#FFFDF9" roughness={0.75} />
        </RoundedBox>
        <RoundedBox args={[0.52, 0.18, 0.38]} radius={0.08} position={[0, 0.7, -0.78]} rotation={[0.2, 0, 0]}>
          <meshStandardMaterial color="#D85A7F" roughness={0.78} />
        </RoundedBox>
        {/* Cozy pair of bedroom slippers beside bed */}
        <RoundedBox args={[0.16, 0.05, 0.3]} radius={0.025} position={[1.62, 0.03, 0.45]} rotation={[0, 0.18, 0]}>
          <meshStandardMaterial color="#F4B393" roughness={0.85} />
        </RoundedBox>
        <RoundedBox args={[0.16, 0.05, 0.3]} radius={0.025} position={[1.84, 0.03, 0.48]} rotation={[0, -0.08, 0]}>
          <meshStandardMaterial color="#F4B393" roughness={0.85} />
        </RoundedBox>
      </group>

      {/* STARRY BEDROOM WINDOW + CURTAINS + WALL CLOCK ON NORTH WALL */}
      <group position={[-1.55, 2.2, -5.2]}>
        <RoundedBox args={[1.68, 1.38, 0.1]} radius={0.03}>
          <meshStandardMaterial color="#9E6B47" roughness={0.76} />
        </RoundedBox>
        <mesh position={[0, 0, 0.055]}>
          <planeGeometry args={[1.46, 1.18]} />
          <meshBasicMaterial color="#384366" />
        </mesh>
        {/* Crescent moon & tiny stars in window */}
        <mesh position={[0.36, 0.28, 0.062]}>
          <circleGeometry args={[0.14, 18]} />
          <meshBasicMaterial color="#FCE59B" />
        </mesh>
        <mesh position={[-0.32, 0.34, 0.062]}>
          <circleGeometry args={[0.028, 8]} />
          <meshBasicMaterial color="#FFFDF9" />
        </mesh>
        <mesh position={[-0.12, 0.12, 0.062]}>
          <circleGeometry args={[0.022, 8]} />
          <meshBasicMaterial color="#FFFDF9" />
        </mesh>
        {/* Soft fabric curtains */}
        <RoundedBox args={[0.26, 1.46, 0.12]} radius={0.05} position={[-0.78, -0.02, 0.08]}>
          <meshStandardMaterial color="#F6D5DC" roughness={0.86} />
        </RoundedBox>
        <RoundedBox args={[0.26, 1.46, 0.12]} radius={0.05} position={[0.78, -0.02, 0.08]}>
          <meshStandardMaterial color="#F6D5DC" roughness={0.86} />
        </RoundedBox>
      </group>

      {/* STUDY DESK, OPEN LAPTOP & WARM GOOSENECK LAMP (North Center) */}
      <group position={[0.85, 0, -4.25]}>
        <RoundedBox args={[2.75, 0.1, 1.15]} radius={0.04} position={[0, 0.84, 0]} castShadow receiveShadow>
          <meshStandardMaterial color="#A8734E" roughness={0.74} />
        </RoundedBox>
        <RoundedBox args={[0.65, 0.82, 1.05]} radius={0.04} position={[-0.98, 0.41, 0]} castShadow>
          <meshStandardMaterial color="#8B5D3D" roughness={0.8} />
        </RoundedBox>
        <RoundedBox args={[0.14, 0.82, 1.05]} radius={0.03} position={[1.18, 0.41, 0]} castShadow>
          <meshStandardMaterial color="#8B5D3D" roughness={0.8} />
        </RoundedBox>
        {/* Open glowing laptop */}
        <RoundedBox args={[0.62, 0.03, 0.42]} radius={0.015} position={[0.28, 0.9, 0.08]}>
          <meshStandardMaterial color="#CFD6DF" roughness={0.45} />
        </RoundedBox>
        <RoundedBox
          args={[0.62, 0.4, 0.03]}
          radius={0.015}
          position={[0.28, 1.09, -0.12]}
          rotation={[-0.2, 0, 0]}
        >
          <meshStandardMaterial color="#E6F0FA" emissive="#B8D8F8" emissiveIntensity={0.45} />
        </RoundedBox>
        {/* Warm brass desk lamp */}
        <mesh position={[-0.92, 1.16, -0.2]} castShadow>
          <cylinderGeometry args={[0.04, 0.12, 0.56, 12]} />
          <meshStandardMaterial color="#E5A95C" roughness={0.45} />
        </mesh>
        <mesh position={[-0.82, 1.42, -0.12]} rotation={[0, 0, -0.45]}>
          <coneGeometry args={[0.2, 0.26, 16]} />
          <meshStandardMaterial color="#D85A7F" roughness={0.65} />
        </mesh>
        <pointLight position={[-0.78, 1.28, 0]} color="#FFE09E" intensity={2.5} distance={5.2} />
      </group>

      {/* TALL OPEN-FRONT BOOKSHELF WITH COLORFUL BOOKS & GRADUATION CAP (North-East) */}
      <group position={[2.95, 0, -4.8]}>
        {/* Back panel + side uprights */}
        <RoundedBox args={[1.38, 2.45, 0.1]} radius={0.03} position={[0, 1.22, -0.22]} castShadow>
          <meshStandardMaterial color="#85583A" roughness={0.82} />
        </RoundedBox>
        <RoundedBox args={[0.1, 2.45, 0.54]} radius={0.03} position={[-0.64, 1.22, 0]} castShadow>
          <meshStandardMaterial color="#9E6B47" roughness={0.78} />
        </RoundedBox>
        <RoundedBox args={[0.1, 2.45, 0.54]} radius={0.03} position={[0.64, 1.22, 0]} castShadow>
          <meshStandardMaterial color="#9E6B47" roughness={0.78} />
        </RoundedBox>
        {/* 4 horizontal shelves */}
        {[0.12, 0.82, 1.52, 2.38].map((sy, sIdx) => (
          <RoundedBox key={sIdx} args={[1.36, 0.08, 0.54]} radius={0.02} position={[0, sy, 0]} castShadow>
            <meshStandardMaterial color="#A8734E" roughness={0.76} />
          </RoundedBox>
        ))}
        {/* Books on middle & top shelves */}
        {[-0.42, -0.24, -0.06, 0.14, 0.34].map((bx, i) => (
          <React.Fragment key={i}>
            <RoundedBox
              args={[0.14, 0.44 - (i % 2) * 0.06, 0.36]}
              radius={0.02}
              position={[bx, 1.78, 0.04]}
              castShadow
            >
              <meshStandardMaterial
                color={["#D85A7F", "#F2C96B", "#4E9A76", "#6C72B8", "#E06D53"][i]}
                roughness={0.68}
              />
            </RoundedBox>
            <RoundedBox
              args={[0.15, 0.42, 0.36]}
              radius={0.02}
              position={[bx, 1.07, 0.04]}
              castShadow
            >
              <meshStandardMaterial
                color={["#7E99B4", "#E5A95C", "#D85A7F", "#8CC49E", "#B5825B"][i]}
                roughness={0.68}
              />
            </RoundedBox>
          </React.Fragment>
        ))}
        {/* Graduation mortarboard cap atop shelf */}
        <group position={[0, 2.52, 0.04]} rotation={[0, 0.25, 0]}>
          <RoundedBox args={[0.52, 0.04, 0.52]} radius={0.01} position={[0, 0.08, 0]} castShadow>
            <meshStandardMaterial color="#2E2B36" roughness={0.7} />
          </RoundedBox>
          <mesh position={[0, 0.02, 0]}>
            <cylinderGeometry args={[0.18, 0.18, 0.1, 14]} />
            <meshStandardMaterial color="#2E2B36" roughness={0.7} />
          </mesh>
        </group>
      </group>

      {/* Swivel study chair in front of desk */}
      <group position={[1.15, 0, -3.15]} rotation={[0, Math.PI, 0]}>
        <RoundedBox args={[0.58, 0.08, 0.54]} radius={0.03} position={[0, 0.48, 0]} castShadow>
          <meshStandardMaterial color="#6C72B8" roughness={0.78} />
        </RoundedBox>
        <RoundedBox args={[0.56, 0.46, 0.09]} radius={0.04} position={[0, 0.74, -0.22]} castShadow>
          <meshStandardMaterial color="#5C62A8" roughness={0.78} />
        </RoundedBox>
        <mesh position={[0, 0.24, 0]}>
          <cylinderGeometry args={[0.04, 0.22, 0.46, 12]} />
          <meshStandardMaterial color="#58525E" roughness={0.6} />
        </mesh>
      </group>

      {/* READING SOFA + LAYERED WOVEN CENTER RUG */}
      <mesh position={[0.15, 0.012, 0.85]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <circleGeometry args={[2.25, 36]} />
        <meshStandardMaterial color="#EFE7DA" roughness={0.92} />
      </mesh>
      <mesh position={[0.15, 0.015, 0.85]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[1.85, 2.15, 36]} />
        <meshStandardMaterial color="#B8C4DF" roughness={0.9} />
      </mesh>

      <group position={[-4.65, 0, 2.1]} rotation={[0, Math.PI / 2, 0]}>
        <RoundedBox args={[2.25, 0.44, 0.98]} radius={0.12} position={[0, 0.22, 0]} castShadow>
          <meshStandardMaterial color="#7E99B4" roughness={0.84} />
        </RoundedBox>
        <RoundedBox args={[2.25, 0.82, 0.28]} radius={0.12} position={[0, 0.48, -0.36]} castShadow>
          <meshStandardMaterial color="#6D88A4" roughness={0.84} />
        </RoundedBox>
        {/* Throw pillows on reading sofa */}
        <RoundedBox args={[0.42, 0.36, 0.18]} radius={0.07} position={[-0.72, 0.56, -0.14]} rotation={[0.15, 0, -0.2]}>
          <meshStandardMaterial color="#F2C96B" roughness={0.8} />
        </RoundedBox>
        <RoundedBox args={[0.38, 0.34, 0.18]} radius={0.07} position={[0.72, 0.56, -0.14]} rotation={[0.15, 0, 0.2]}>
          <meshStandardMaterial color="#F5B8C8" roughness={0.8} />
        </RoundedBox>
      </group>

      <PottedPlant3D position={[-5.35, 0, 4.15]} scale={1.2} />
    </group>
  );
}

/**
 * 5. ETERNAL CHAPEL — Conservatory Arched Columns, Elevated Floral Altar & Wide Aisle
 */
export function EternalChapelScene() {
  return (
    <group>
      {/* CONSERVATORY IVORY ARCHED COLONNADE ALONG NORTH & WEST PERIMETER */}
      {[-4.8, -2.4, 2.4].map((cx, idx) => (
        <RoundedBox
          key={idx}
          args={[0.32, 3.2, 0.32]}
          radius={0.08}
          position={[cx, 1.6, -5.05]}
          castShadow
        >
          <meshStandardMaterial color="#FFFDF9" roughness={0.7} />
        </RoundedBox>
      ))}

      {/* ELEVATED FLORAL WEDDING ALTAR DAIS */}
      <group position={[0, 0, -4.15]}>
        <RoundedBox args={[3.95, 0.2, 1.85]} radius={0.06} position={[0, 0.1, 0]} receiveShadow castShadow>
          <meshStandardMaterial color="#F3EADF" roughness={0.76} />
        </RoundedBox>
        <RoundedBox args={[3.35, 0.2, 1.45]} radius={0.06} position={[0, 0.28, -0.12]} receiveShadow castShadow>
          <meshStandardMaterial color="#FFFDF9" roughness={0.72} />
        </RoundedBox>

        {/* Grand floral wedding arch */}
        <mesh position={[0, 1.85, -0.35]} castShadow>
          <torusGeometry args={[1.38, 0.14, 16, 36, Math.PI]} />
          <meshStandardMaterial color="#D7AE84" roughness={0.7} />
        </mesh>
        <RoundedBox args={[0.24, 1.65, 0.24]} radius={0.06} position={[-1.38, 1.1, -0.35]} castShadow>
          <meshStandardMaterial color="#D7AE84" roughness={0.7} />
        </RoundedBox>
        <RoundedBox args={[0.24, 1.65, 0.24]} radius={0.06} position={[1.38, 1.1, -0.35]} castShadow>
          <meshStandardMaterial color="#D7AE84" roughness={0.7} />
        </RoundedBox>

        {[
          [-1.32, 2.1, -0.22, "#F5AFC0"],
          [-0.85, 2.85, -0.22, "#FFFDF9"],
          [-0.3, 3.18, -0.22, "#D85A7F"],
          [0.3, 3.18, -0.22, "#FFFDF9"],
          [0.85, 2.85, -0.22, "#F5AFC0"],
          [1.32, 2.1, -0.22, "#8CC49E"],
        ].map(([fx, fy, fz, col], idx) => (
          <mesh key={idx} position={[fx as number, fy as number, fz as number]} castShadow>
            <sphereGeometry args={[0.28, 16, 14]} />
            <meshStandardMaterial color={col as string} roughness={0.74} />
          </mesh>
        ))}
      </group>

      {/* WIDE IVORY AISLE RUNNER (Walkable 2.4m wide!) */}
      <RoundedBox args={[1.95, 0.03, 7.6]} radius={0.015} position={[0, 0.015, 0.65]} receiveShadow>
        <meshStandardMaterial color="#FFFDF9" roughness={0.72} />
      </RoundedBox>

      {/* 6 SYMMETRIC WOODEN GUEST PEWS */}
      {[-2.45, 2.45].map((sideX, sIdx) =>
        [-0.95, 0.35, 1.65].map((rowZ, rIdx) => (
          <group key={`${sIdx}-${rIdx}`} position={[sideX, 0, rowZ]}>
            <RoundedBox args={[1.85, 0.42, 0.48]} radius={0.06} position={[0, 0.21, 0]} castShadow receiveShadow>
              <meshStandardMaterial color="#C8966E" roughness={0.78} />
            </RoundedBox>
            <RoundedBox args={[1.85, 0.44, 0.1]} radius={0.04} position={[0, 0.56, 0.19]} castShadow>
              <meshStandardMaterial color="#B5825B" roughness={0.78} />
            </RoundedBox>
          </group>
        ))
      )}

      {/* Wedding reception cake table on East side (also holds Cassette) */}
      <group position={[4.15, 0, 0.45]}>
        <RoundedBox args={[1.45, 0.86, 0.95]} radius={0.06} position={[0, 0.43, 0]} castShadow receiveShadow>
          <meshStandardMaterial color="#FFFDF9" roughness={0.7} />
        </RoundedBox>
      </group>

      <SculptedTree
        position={[-5.25, 0, -3.85]}
        foliagePrimary="#9AD1AD"
        foliageSecondary="#BEE3CA"
        scale={1.15}
      />
      <SculptedTree
        position={[5.15, 0, 3.45]}
        foliagePrimary="#F6C2CF"
        foliageSecondary="#FDE4EA"
        scale={1.15}
      />
    </group>
  );
}

export function MapEnvironmentSwitch({
  mapId,
  candlesLit,
  onToggleCandles,
}: {
  mapId: LifeMapId;
  candlesLit: boolean;
  onToggleCandles?: () => void;
}) {
  switch (mapId) {
    case "sweetheart-garden":
      return <SweetheartGardenScene />;
    case "birthday-bakery":
      return <BirthdayBakeryScene candlesLit={candlesLit} onToggleCandles={onToggleCandles} />;
    case "classroom-breeze":
      return <ClassroomBreezeScene />;
    case "campus-loft":
      return <CampusLoftScene />;
    case "eternal-chapel":
      return <EternalChapelScene />;
    default:
      return <SweetheartGardenScene />;
  }
}
