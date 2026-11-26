"use client";

import React from "react";
import { RoundedBox } from "@react-three/drei";
import { SculptedTree } from "./DioramaProps";
import { LifeMapId } from "@/types/memory";

export function SweetheartGardenScene() {
  return (
    <group>
      {/* Mirror pond */}
      <mesh position={[0.05, 0.55, 0.15]} rotation={[-Math.PI / 2, 0, 0.2]} receiveShadow>
        <circleGeometry args={[1.25, 28]} />
        <meshStandardMaterial color="#9BD2DE" roughness={0.22} metalness={0.08} />
      </mesh>

      {/* Curved wooden bridge */}
      <group position={[0.05, 0.62, 0.15]} rotation={[0, 0.25, 0]}>
        {[-0.6, -0.3, 0, 0.3, 0.6].map((x, idx) => {
          const archY = Math.cos((x / 0.75) * (Math.PI / 2)) * 0.22;
          return (
            <RoundedBox
              key={idx}
              args={[0.26, 0.07, 0.86]}
              radius={0.025}
              position={[x, archY, 0]}
              castShadow
              receiveShadow
            >
              <meshStandardMaterial color="#C5855E" roughness={0.82} />
            </RoundedBox>
          );
        })}
        {/* Bridge handrail posts */}
        {[-0.6, 0, 0.6].map((x, idx) => (
          <React.Fragment key={idx}>
            <RoundedBox args={[0.06, 0.35, 0.06]} radius={0.02} position={[x, 0.28, 0.38]} castShadow>
              <meshStandardMaterial color="#9E6544" roughness={0.85} />
            </RoundedBox>
            <RoundedBox args={[0.06, 0.35, 0.06]} radius={0.02} position={[x, 0.28, -0.38]} castShadow>
              <meshStandardMaterial color="#9E6544" roughness={0.85} />
            </RoundedBox>
          </React.Fragment>
        ))}
      </group>

      {/* Sakura trees */}
      <SculptedTree
        position={[-1.95, 0.52, -1.55]}
        foliagePrimary="#F5AFC0"
        foliageSecondary="#FCD4DE"
        scale={1.08}
      />
      <SculptedTree
        position={[1.95, 0.52, 0.35]}
        foliagePrimary="#F2A4B7"
        foliageSecondary="#FBE0E6"
        scale={0.86}
      />

      {/* Cozy park bench */}
      <group position={[-1.55, 0.55, -0.35]} rotation={[0, 0.65, 0]}>
        <RoundedBox args={[0.92, 0.08, 0.36]} radius={0.03} position={[0, 0.22, 0]} castShadow>
          <meshStandardMaterial color="#BA7D57" roughness={0.8} />
        </RoundedBox>
        <RoundedBox args={[0.92, 0.28, 0.07]} radius={0.03} position={[0, 0.42, -0.15]} castShadow>
          <meshStandardMaterial color="#BA7D57" roughness={0.8} />
        </RoundedBox>
        <RoundedBox args={[0.08, 0.24, 0.32]} radius={0.02} position={[-0.36, 0.11, 0]}>
          <meshStandardMaterial color="#58525E" roughness={0.6} />
        </RoundedBox>
        <RoundedBox args={[0.08, 0.24, 0.32]} radius={0.02} position={[0.36, 0.11, 0]}>
          <meshStandardMaterial color="#58525E" roughness={0.6} />
        </RoundedBox>
      </group>

      {/* Warm garden lamp post */}
      <group position={[0.95, 0.54, -1.2]}>
        <mesh position={[0, 0.62, 0]} castShadow>
          <cylinderGeometry args={[0.045, 0.065, 1.24, 12]} />
          <meshStandardMaterial color="#58525E" roughness={0.65} />
        </mesh>
        <mesh position={[0, 1.3, 0]}>
          <sphereGeometry args={[0.16, 16, 14]} />
          <meshStandardMaterial color="#FFF3C4" emissive="#FFD57E" emissiveIntensity={0.65} />
        </mesh>
      </group>
    </group>
  );
}

export function BirthdayBakeryScene({
  candlesLit,
  onToggleCandles,
}: {
  candlesLit: boolean;
  onToggleCandles?: () => void;
}) {
  return (
    <group>
      {/* Bakery back terrace facade */}
      <group position={[-0.75, 0.54, -1.55]} rotation={[0, 0.2, 0]}>
        <RoundedBox args={[2.35, 1.65, 0.24]} radius={0.08} position={[0, 0.82, 0]} castShadow receiveShadow>
          <meshStandardMaterial color="#FFF7EC" roughness={0.78} />
        </RoundedBox>
        {/* Striped scalloped awning */}
        {[-0.84, -0.42, 0, 0.42, 0.84].map((x, idx) => (
          <RoundedBox
            key={idx}
            args={[0.42, 0.16, 0.65]}
            radius={0.06}
            position={[x, 1.52, 0.32]}
            rotation={[0.28, 0, 0]}
            castShadow
          >
            <meshStandardMaterial color={idx % 2 === 0 ? "#E06D53" : "#FFFDF9"} roughness={0.7} />
          </RoundedBox>
        ))}
      </group>

      {/* Center round party table + 2-tier interactive cake */}
      <group
        position={[0.05, 0.54, 0.2]}
        onClick={(e) => {
          if (!onToggleCandles) return;
          e.stopPropagation();
          onToggleCandles();
        }}
      >
        {/* Pedestal table */}
        <mesh position={[0, 0.32, 0]} castShadow>
          <cylinderGeometry args={[0.12, 0.24, 0.62, 16]} />
          <meshStandardMaterial color="#D9C5B2" roughness={0.78} />
        </mesh>
        <mesh position={[0, 0.64, 0]} castShadow receiveShadow>
          <cylinderGeometry args={[0.88, 0.88, 0.09, 24]} />
          <meshStandardMaterial color="#FFFDF9" roughness={0.68} />
        </mesh>

        {/* Bottom cake tier */}
        <mesh position={[0, 0.84, 0]} castShadow>
          <cylinderGeometry args={[0.46, 0.48, 0.3, 24]} />
          <meshStandardMaterial color="#F6B8C6" roughness={0.65} />
        </mesh>
        {/* Top cake tier */}
        <mesh position={[0, 1.1, 0]} castShadow>
          <cylinderGeometry args={[0.31, 0.33, 0.24, 22]} />
          <meshStandardMaterial color="#FCE2A6" roughness={0.65} />
        </mesh>

        {/* 3 Birthday candles */}
        {[-0.12, 0, 0.12].map((cx, idx) => (
          <group key={idx} position={[cx, 1.3, idx === 1 ? -0.05 : 0.05]}>
            <mesh castShadow>
              <cylinderGeometry args={[0.025, 0.025, 0.18, 10]} />
              <meshStandardMaterial color={idx === 1 ? "#4E9A76" : "#D85A7F"} roughness={0.6} />
            </mesh>
            {candlesLit && (
              <mesh position={[0, 0.14, 0]} scale={[0.8, 1.35, 0.8]}>
                <sphereGeometry args={[0.042, 12, 10]} />
                <meshStandardMaterial
                  color="#FFD166"
                  emissive="#FF9F1C"
                  emissiveIntensity={1.1}
                />
              </mesh>
            )}
          </group>
        ))}
        {candlesLit && <pointLight position={[0, 1.6, 0]} color="#FFD27D" intensity={1.8} distance={3.5} />}
      </group>

      {/* Festive balloons cluster */}
      <group position={[1.75, 0.55, -0.65]}>
        {[
          [-0.18, 1.55, 0, "#F4A6B8"],
          [0.16, 1.72, -0.12, "#F2C96B"],
          [0.04, 1.42, 0.16, "#8CC49E"],
        ].map(([bx, by, bz, color], idx) => (
          <group key={idx}>
            <mesh position={[bx as number, by as number, bz as number]} scale={[1, 1.18, 1]} castShadow>
              <sphereGeometry args={[0.24, 18, 16]} />
              <meshStandardMaterial color={color as string} roughness={0.38} />
            </mesh>
            <mesh position={[(bx as number) * 0.5, (by as number) * 0.5, (bz as number) * 0.5]}>
              <cylinderGeometry args={[0.008, 0.008, by as number, 6]} />
              <meshBasicMaterial color="#C8BEB0" />
            </mesh>
          </group>
        ))}
      </group>

      {/* Wrapped gift boxes */}
      <group position={[-1.35, 0.55, 1.15]} rotation={[0, 0.35, 0]}>
        <RoundedBox args={[0.48, 0.42, 0.48]} radius={0.05} position={[0, 0.21, 0]} castShadow>
          <meshStandardMaterial color="#D85A7F" roughness={0.68} />
        </RoundedBox>
        <RoundedBox args={[0.51, 0.44, 0.1]} radius={0.02} position={[0, 0.21, 0]}>
          <meshStandardMaterial color="#FCE2A6" roughness={0.55} />
        </RoundedBox>
        <RoundedBox args={[0.1, 0.44, 0.51]} radius={0.02} position={[0, 0.21, 0]}>
          <meshStandardMaterial color="#FCE2A6" roughness={0.55} />
        </RoundedBox>
      </group>
    </group>
  );
}

export function ClassroomBreezeScene() {
  return (
    <group>
      {/* Dollhouse cutaway classroom walls */}
      <RoundedBox args={[3.4, 1.95, 0.18]} radius={0.06} position={[0, 1.48, -1.85]} castShadow receiveShadow>
        <meshStandardMaterial color="#FAF3E6" roughness={0.82} />
      </RoundedBox>
      <RoundedBox args={[0.18, 1.95, 3.1]} radius={0.06} position={[-1.78, 1.48, -0.38]} castShadow receiveShadow>
        <meshStandardMaterial color="#F5ECDC" roughness={0.82} />
      </RoundedBox>

      {/* Warm wood classroom floor platform */}
      <RoundedBox args={[3.35, 0.08, 3.05]} radius={0.03} position={[0, 0.56, -0.35]} receiveShadow>
        <meshStandardMaterial color="#D2A273" roughness={0.78} />
      </RoundedBox>

      {/* Green chalkboard on back wall */}
      <group position={[-0.25, 1.56, -1.73]}>
        <RoundedBox args={[1.85, 0.95, 0.07]} radius={0.03} castShadow>
          <meshStandardMaterial color="#B57E54" roughness={0.75} />
        </RoundedBox>
        <mesh position={[0, 0, 0.04]}>
          <planeGeometry args={[1.68, 0.78]} />
          <meshStandardMaterial color="#466D56" roughness={0.88} />
        </mesh>
      </group>

      {/* Sunlit window frame on left wall */}
      <group position={[-1.67, 1.6, -0.25]} rotation={[0, Math.PI / 2, 0]}>
        <RoundedBox args={[1.35, 1.05, 0.08]} radius={0.03}>
          <meshStandardMaterial color="#B57E54" roughness={0.75} />
        </RoundedBox>
        <mesh position={[0, 0, 0.045]}>
          <planeGeometry args={[1.18, 0.88]} />
          <meshBasicMaterial color="#D9EFF7" />
        </mesh>
      </group>

      {/* Two miniature wooden student desks */}
      {[
        [-0.65, 0.6, -0.35],
        [0.55, 0.6, 0.25],
      ].map(([dx, dy, dz], idx) => (
        <group key={idx} position={[dx, dy, dz]}>
          <RoundedBox args={[0.78, 0.07, 0.52]} radius={0.025} position={[0, 0.44, 0]} castShadow>
            <meshStandardMaterial color="#C38859" roughness={0.76} />
          </RoundedBox>
          <RoundedBox args={[0.68, 0.42, 0.42]} radius={0.02} position={[0, 0.21, 0]} castShadow>
            <meshStandardMaterial color="#9E6A43" roughness={0.84} />
          </RoundedBox>
        </group>
      ))}

      {/* Pastel lockers */}
      <RoundedBox args={[0.58, 1.48, 0.45]} radius={0.05} position={[1.25, 1.32, -1.48]} castShadow>
        <meshStandardMaterial color="#97C1A9" roughness={0.68} />
      </RoundedBox>
    </group>
  );
}

export function CampusLoftScene() {
  return (
    <group>
      {/* Cozy studio room cutaway */}
      <RoundedBox args={[3.3, 1.95, 0.18]} radius={0.06} position={[0, 1.48, -1.8]} castShadow receiveShadow>
        <meshStandardMaterial color="#EDE8F2" roughness={0.82} />
      </RoundedBox>
      <RoundedBox args={[3.25, 0.08, 3.0]} radius={0.03} position={[0, 0.56, -0.35]} receiveShadow>
        <meshStandardMaterial color="#BE8A60" roughness={0.76} />
      </RoundedBox>

      {/* Study desk + warm lamp */}
      <group position={[-0.95, 0.6, -1.25]}>
        <RoundedBox args={[1.25, 0.08, 0.65]} radius={0.03} position={[0, 0.48, 0]} castShadow>
          <meshStandardMaterial color="#9E6B47" roughness={0.75} />
        </RoundedBox>
        <RoundedBox args={[0.1, 0.48, 0.58]} radius={0.02} position={[-0.52, 0.24, 0]} castShadow>
          <meshStandardMaterial color="#7B5236" roughness={0.82} />
        </RoundedBox>
        <RoundedBox args={[0.1, 0.48, 0.58]} radius={0.02} position={[0.52, 0.24, 0]} castShadow>
          <meshStandardMaterial color="#7B5236" roughness={0.82} />
        </RoundedBox>
        {/* Warm desk lamp */}
        <mesh position={[-0.38, 0.72, -0.12]} castShadow>
          <cylinderGeometry args={[0.03, 0.08, 0.38, 10]} />
          <meshStandardMaterial color="#E5A95C" roughness={0.5} />
        </mesh>
        <mesh position={[-0.32, 0.9, -0.08]} rotation={[0, 0, -0.4]}>
          <coneGeometry args={[0.15, 0.2, 14]} />
          <meshStandardMaterial color="#D85A7F" roughness={0.65} />
        </mesh>
        <pointLight position={[-0.28, 0.82, 0]} color="#FFE09E" intensity={1.9} distance={3.2} />
      </group>

      {/* Bookshelf with colorful spines */}
      <group position={[1.15, 0.6, -1.45]}>
        <RoundedBox args={[0.92, 1.52, 0.38]} radius={0.04} position={[0, 0.76, 0]} castShadow>
          <meshStandardMaterial color="#A8744F" roughness={0.8} />
        </RoundedBox>
        {[-0.25, -0.1, 0.06, 0.22].map((bx, i) => (
          <RoundedBox
            key={i}
            args={[0.11, 0.32, 0.26]}
            radius={0.02}
            position={[bx, 1.05, 0.05]}
          >
            <meshStandardMaterial
              color={["#D85A7F", "#F2C96B", "#4E9A76", "#6C72B8"][i]}
              roughness={0.68}
            />
          </RoundedBox>
        ))}
      </group>

      {/* Plush rounded couch */}
      <group position={[-1.15, 0.6, 0.55]} rotation={[0, Math.PI / 2, 0]}>
        <RoundedBox args={[1.18, 0.32, 0.58]} radius={0.09} position={[0, 0.16, 0]} castShadow>
          <meshStandardMaterial color="#8DA9C4" roughness={0.84} />
        </RoundedBox>
        <RoundedBox args={[1.18, 0.48, 0.18]} radius={0.08} position={[0, 0.34, -0.22]} castShadow>
          <meshStandardMaterial color="#7B98B5" roughness={0.84} />
        </RoundedBox>
      </group>
    </group>
  );
}

export function EternalChapelScene() {
  return (
    <group>
      {/* Ivory aisle runner */}
      <RoundedBox args={[1.05, 0.05, 3.6]} radius={0.02} position={[0, 0.56, 0.15]} receiveShadow>
        <meshStandardMaterial color="#FFFDF9" roughness={0.72} />
      </RoundedBox>

      {/* Floral wedding arch */}
      <group position={[0, 0.56, -1.65]}>
        <mesh position={[0, 1.1, 0]} castShadow>
          <torusGeometry args={[0.92, 0.1, 14, 32, Math.PI]} />
          <meshStandardMaterial color="#D7AE84" roughness={0.72} />
        </mesh>
        <RoundedBox args={[0.18, 1.15, 0.18]} radius={0.05} position={[-0.92, 0.56, 0]} castShadow>
          <meshStandardMaterial color="#D7AE84" roughness={0.72} />
        </RoundedBox>
        <RoundedBox args={[0.18, 1.15, 0.18]} radius={0.05} position={[0.92, 0.56, 0]} castShadow>
          <meshStandardMaterial color="#D7AE84" roughness={0.72} />
        </RoundedBox>

        {/* Sculpted rose garlands */}
        {[
          [-0.86, 1.35, 0.08, "#F5AFC0"],
          [-0.55, 1.82, 0.08, "#FFFDF9"],
          [0, 2.02, 0.08, "#D85A7F"],
          [0.55, 1.82, 0.08, "#FFFDF9"],
          [0.86, 1.35, 0.08, "#F5AFC0"],
        ].map(([fx, fy, fz, col], idx) => (
          <mesh key={idx} position={[fx as number, fy as number, fz as number]} castShadow>
            <sphereGeometry args={[0.2, 16, 14]} />
            <meshStandardMaterial color={col as string} roughness={0.75} />
          </mesh>
        ))}
      </group>

      {/* Guest garden pews */}
      {[-1.15, 1.15].map((sideX, sIdx) =>
        [0.05, 0.85].map((rowZ, rIdx) => (
          <RoundedBox
            key={`${sIdx}-${rIdx}`}
            args={[0.82, 0.26, 0.28]}
            radius={0.05}
            position={[sideX, 0.68, rowZ]}
            castShadow
          >
            <meshStandardMaterial color="#C8966E" roughness={0.78} />
          </RoundedBox>
        ))
      )}

      <SculptedTree
        position={[-2.15, 0.52, -1.25]}
        foliagePrimary="#9AD1AD"
        foliageSecondary="#BEE3CA"
        scale={0.92}
      />
      <SculptedTree
        position={[2.15, 0.52, -0.95]}
        foliagePrimary="#F6C2CF"
        foliageSecondary="#FDE4EA"
        scale={0.92}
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
