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

export interface Vec3Tuple {
  0: number;
  1: number;
  2: number;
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
  giftWrapEnabled: boolean;
  sharedWorldEnabled: boolean;
  melodyId: MelodyId;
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
    accent: string;
    secondary: string;
  };
  defaultCameraPos: [number, number, number];
  defaultCameraTarget: [number, number, number];
  capsulePos: [number, number, number];
  capsuleCameraPos: [number, number, number];
  portalPos: [number, number, number];
  cassettePos: [number, number, number];
  hotspotTemplates: Array<{
    slotIndex: number;
    hotspotLabel: string;
    position: [number, number, number];
    rotationY: number;
    cameraPos: [number, number, number];
    cameraTarget: [number, number, number];
  }>;
}
