export type LifeMapId =
  | "sweetheart-garden"
  | "birthday-bakery"
  | "classroom-breeze"
  | "campus-loft"
  | "eternal-chapel";

export type PrivacyMode = "unlisted" | "pin_locked" | "public";

export type PassTier = "starter" | "celebration" | "wedding" | "plus";

export type MelodyId =
  | "music-box-dawn"
  | "meadow-waltz"
  | "campus-rain"
  | "chapel-breeze";

export type ViewDimensionMode = "2.5d" | "3d";

export type LightingMood = "morning" | "sunset" | "night";

export type EnvironmentKind = "indoor-room" | "hybrid-parlor" | "courtyard-pavilion";

export type HairStyleId = "bob" | "ponytail" | "short-tuft";

export type AvatarAccessoryId = "beret" | "bow" | "glasses" | "none";

export type DecorPropId = "sleeping-cat" | "acoustic-guitar" | "star-telescope" | "tea-picnic" | "flower-vase";

export interface CharacterCustomization {
  skinTone: string;
  hairStyle: HairStyleId;
  hairColor: string;
  coatColor: string;
  accessory: AvatarAccessoryId;
}

export interface ObstacleBox {
  minX: number;
  maxX: number;
  minZ: number;
  maxZ: number;
}

export interface MemorySlot {
  id: string;
  slotIndex: number;
  hotspotLabel: string;
  title: string;
  story: string;
  dateLabel: string;
  authorName: string;
  imageUrl: string;
  voiceNoteUrl?: string;
  voiceNoteLabel?: string;
  mountStyle?: "wall" | "easel" | "album";
  position: [number, number, number];
  rotationY: number;
  cameraPos: [number, number, number];
  cameraTarget: [number, number, number];
}

export interface TimeCapsuleData {
  enabled: boolean;
  unlockAtIso: string;
  recipientName: string;
  sealedHint: string;
  secretLetter: string;
  secretImageUrl?: string;
  isRedactedByServer?: boolean;
}

export interface PortalConnection {
  enabled: boolean;
  targetWorldId: string;
  portalLabel: string;
}

export interface WishingLantern {
  id: string;
  senderName: string;
  message: string;
  createdAt: string;
  colorHex: string;
}

export interface CollaboratorSpirit {
  id: string;
  name: string;
  coatColor: string;
  role: "Pemilik" | "Pasangan" | "Sahabat" | "Keluarga";
}

export interface MemoryWorld {
  id: string;
  slug: string;
  title: string;
  subtitle: string;
  creatorName: string;
  mapId: LifeMapId;
  passTier: PassTier;
  privacyMode: PrivacyMode;
  pinCode?: string;
  pinVerifiedToken?: string;
  requiresServerPin?: boolean;
  giftWrapEnabled: boolean;
  sharedWorldEnabled: boolean;
  melodyId: MelodyId;
  lightingMood?: LightingMood;
  avatar?: CharacterCustomization;
  decorProps?: DecorPropId[];
  candlesLit: boolean;
  memories: MemorySlot[];
  timeCapsule: TimeCapsuleData;
  portal: PortalConnection;
  lanterns: WishingLantern[];
  collaborators: CollaboratorSpirit[];
  createdAt: string;
}

export interface MapThemeConfig {
  id: LifeMapId;
  name: string;
  environmentKind: EnvironmentKind;
  periodLabel: string;
  tagline: string;
  recommendedPass: PassTier;
  priceLabel: string;
  palette: {
    bgTop: string;
    bgBottom: string;
    hemiSky: string;
    hemiGround: string;
    sunColor: string;
    grassTop: string;
    earthRim: string;
    wallPrimary: string;
    wallTrim: string;
    floorPrimary: string;
    accent: string;
    secondary: string;
  };
  walkBounds: {
    minX: number;
    maxX: number;
    minZ: number;
    maxZ: number;
  };
  obstacles: ObstacleBox[];
  spawnPos: [number, number];
  defaultCameraPos: [number, number, number];
  defaultCameraTarget: [number, number, number];
  capsulePos: [number, number, number];
  capsuleCameraPos: [number, number, number];
  portalPos: [number, number, number];
  cassettePos: [number, number, number];
  albumBookPos: [number, number, number];
  albumCameraPos: [number, number, number];
  decorAnchors: Record<DecorPropId, [number, number, number]>;
  hotspotTemplates: Array<{
    slotIndex: number;
    hotspotLabel: string;
    mountStyle: "wall" | "easel";
    position: [number, number, number];
    rotationY: number;
    cameraPos: [number, number, number];
    cameraTarget: [number, number, number];
  }>;
}

export const DEFAULT_AVATAR: CharacterCustomization = {
  skinTone: "#FFE8D6",
  hairStyle: "bob",
  hairColor: "#46312A",
  coatColor: "#D85A7F",
  accessory: "beret",
};
