import React from "react";

interface IconProps {
  className?: string;
  size?: number;
}

const baseProps = (size = 20, className = "") => ({
  width: size,
  height: size,
  viewBox: "0 0 24 24",
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 1.85,
  strokeLinecap: "round" as const,
  strokeLinejoin: "round" as const,
  className,
  "aria-hidden": true as const,
});

export function IslandLogoIcon({ size = 26, className = "" }: IconProps) {
  return (
    <svg {...baseProps(size, className)}>
      <path
        d="M3.5 14.5C3.5 12.6 7.3 11 12 11C16.7 11 20.5 12.6 20.5 14.5C20.5 17.2 16.8 19.5 12 19.5C7.2 19.5 3.5 17.2 3.5 14.5Z"
        fill="#A8CEB8"
        stroke="#2A2730"
      />
      <path
        d="M8.5 12V7.8L12 5L15.5 7.8V12"
        fill="#FAF6F0"
        stroke="#2A2730"
      />
      <path d="M7.3 8.4L12 4.5L16.7 8.4" stroke="#D85A7F" strokeWidth={2.1} />
      <circle cx="17.5" cy="5.5" r="1.4" fill="#F2C96B" stroke="none" />
    </svg>
  );
}

export function PolaroidIcon({ size = 20, className = "" }: IconProps) {
  return (
    <svg {...baseProps(size, className)}>
      <rect x="4" y="3" width="16" height="18" rx="2.5" />
      <rect x="7" y="6" width="10" height="9" rx="1.2" />
      <path d="M8.5 13L10.8 10.7L12.8 12.6L14.3 11.2L15.8 13" />
    </svg>
  );
}

export function CassetteIcon({ size = 20, className = "" }: IconProps) {
  return (
    <svg {...baseProps(size, className)}>
      <rect x="2.5" y="5" width="19" height="14" rx="2.8" />
      <circle cx="8.5" cy="11.5" r="2" />
      <circle cx="15.5" cy="11.5" r="2" />
      <path d="M10.5 11.5H13.5" />
      <path d="M6.5 19L8 15.8H16L17.5 19" />
    </svg>
  );
}

export function TimeCapsuleIcon({ size = 20, className = "" }: IconProps) {
  return (
    <svg {...baseProps(size, className)}>
      <rect x="3.5" y="9.5" width="17" height="10.5" rx="2.4" />
      <path d="M4.5 9.5C4.5 6.5 7.8 4.5 12 4.5C16.2 4.5 19.5 6.5 19.5 9.5" />
      <rect x="10.2" y="12" width="3.6" height="4.2" rx="1" />
      <path d="M3.5 13.5H10.2M13.8 13.5H20.5" />
    </svg>
  );
}

export function PortalArchIcon({ size = 20, className = "" }: IconProps) {
  return (
    <svg {...baseProps(size, className)}>
      <path d="M5 20V11C5 7.1 8.1 4 12 4C15.9 4 19 7.1 19 11V20" />
      <path d="M8.2 20V11.4C8.2 9.1 9.9 7.3 12 7.3C14.1 7.3 15.8 9.1 15.8 11.4V20" />
      <path d="M3 20H21" />
      <circle cx="12" cy="12.5" r="1.2" fill="currentColor" stroke="none" />
    </svg>
  );
}

export function GiftBoxIcon({ size = 20, className = "" }: IconProps) {
  return (
    <svg {...baseProps(size, className)}>
      <rect x="3.5" y="8.5" width="17" height="4" rx="1.2" />
      <path d="M5 12.5V19C5 20.1 5.9 21 7 21H17C18.1 21 19 20.1 19 19V12.5" />
      <path d="M12 8.5V21" />
      <path d="M12 8.5C9.5 8.5 7.5 7.2 7.5 5.5C7.5 4.2 8.6 3.5 9.8 3.5C11.2 3.5 12 5.4 12 8.5Z" />
      <path d="M12 8.5C14.5 8.5 16.5 7.2 16.5 5.5C16.5 4.2 15.4 3.5 14.2 3.5C12.8 3.5 12 5.4 12 8.5Z" />
    </svg>
  );
}

export function LanternIcon({ size = 20, className = "" }: IconProps) {
  return (
    <svg {...baseProps(size, className)}>
      <path d="M9 4H15" />
      <rect x="6.5" y="6.5" width="11" height="11.5" rx="3.5" />
      <path d="M9.5 18L8.5 21M14.5 18L15.5 21" />
      <path d="M12 10.2V13.8" />
    </svg>
  );
}

export function SharedUsersIcon({ size = 20, className = "" }: IconProps) {
  return (
    <svg {...baseProps(size, className)}>
      <circle cx="9" cy="8.5" r="3" />
      <path d="M3.8 18.5C4.4 15.6 6.5 14 9 14C11.5 14 13.6 15.6 14.2 18.5" />
      <circle cx="16.2" cy="9.5" r="2.4" />
      <path d="M15 14.2C17.2 14.4 19 15.8 19.6 18.5" />
    </svg>
  );
}

export function CandleIcon({ size = 20, className = "" }: IconProps) {
  return (
    <svg {...baseProps(size, className)}>
      <path d="M12 3.2C13.6 5.2 14 6.6 14 7.5C14 8.7 13.1 9.5 12 9.5C10.9 9.5 10 8.7 10 7.5C10 6.6 10.4 5.2 12 3.2Z" />
      <rect x="9" y="11.5" width="6" height="9" rx="1.5" />
      <path d="M6 20.5H18" />
    </svg>
  );
}

export function PlayStoryIcon({ size = 18, className = "" }: IconProps) {
  return (
    <svg {...baseProps(size, className)}>
      <polygon points="7,5 18,12 7,19" fill="currentColor" stroke="currentColor" />
    </svg>
  );
}

export function PauseStoryIcon({ size = 18, className = "" }: IconProps) {
  return (
    <svg {...baseProps(size, className)}>
      <rect x="6.5" y="5" width="3.8" height="14" rx="1" fill="currentColor" />
      <rect x="13.7" y="5" width="3.8" height="14" rx="1" fill="currentColor" />
    </svg>
  );
}

export function ChevronLeftIcon({ size = 18, className = "" }: IconProps) {
  return (
    <svg {...baseProps(size, className)}>
      <path d="M14.5 5.5L8.5 12L14.5 18.5" />
    </svg>
  );
}

export function ChevronRightIcon({ size = 18, className = "" }: IconProps) {
  return (
    <svg {...baseProps(size, className)}>
      <path d="M9.5 5.5L15.5 12L9.5 18.5" />
    </svg>
  );
}

export function VolumeOnIcon({ size = 18, className = "" }: IconProps) {
  return (
    <svg {...baseProps(size, className)}>
      <polygon points="4,9.5 8.5,9.5 13,5.5 13,18.5 8.5,14.5 4,14.5" />
      <path d="M16.2 8.8C17.5 10.3 17.5 13.7 16.2 15.2" />
      <path d="M18.8 6.5C21 9.5 21 14.5 18.8 17.5" />
    </svg>
  );
}

export function VolumeOffIcon({ size = 18, className = "" }: IconProps) {
  return (
    <svg {...baseProps(size, className)}>
      <polygon points="4,9.5 8.5,9.5 13,5.5 13,18.5 8.5,14.5 4,14.5" />
      <path d="M16.5 9.5L21 14.5M21 9.5L16.5 14.5" />
    </svg>
  );
}

export function LockKeyIcon({ size = 20, className = "" }: IconProps) {
  return (
    <svg {...baseProps(size, className)}>
      <rect x="5" y="10.5" width="14" height="10" rx="2.5" />
      <path d="M8 10.5V7.5C8 5.3 9.8 3.5 12 3.5C14.2 3.5 16 5.3 16 7.5V10.5" />
      <circle cx="12" cy="15.5" r="1.3" fill="currentColor" stroke="none" />
    </svg>
  );
}

export function ShareLinkIcon({ size = 18, className = "" }: IconProps) {
  return (
    <svg {...baseProps(size, className)}>
      <path d="M9.5 14.5L14.5 9.5" />
      <path d="M11.5 6.8L13.8 4.5C15.5 2.8 18.2 2.8 19.8 4.5C21.5 6.2 21.5 8.9 19.8 10.5L17.5 12.8" />
      <path d="M12.5 17.2L10.2 19.5C8.5 21.2 5.8 21.2 4.2 19.5C2.5 17.8 2.5 15.1 4.2 13.5L6.5 11.2" />
    </svg>
  );
}

export function MicRecordIcon({ size = 18, className = "" }: IconProps) {
  return (
    <svg {...baseProps(size, className)}>
      <rect x="9" y="3.5" width="6" height="10.5" rx="3" />
      <path d="M5.5 11.5C5.5 15.1 8.4 18 12 18C15.6 18 18.5 15.1 18.5 11.5" />
      <path d="M12 18V21M9 21H15" />
    </svg>
  );
}

export function VideoReelIcon({ size = 18, className = "" }: IconProps) {
  return (
    <svg {...baseProps(size, className)}>
      <rect x="3" y="6" width="13" height="12" rx="2.5" />
      <polygon points="16,10 21,7.5 21,16.5 16,14" />
    </svg>
  );
}

export function CheckBadgeIcon({ size = 18, className = "" }: IconProps) {
  return (
    <svg {...baseProps(size, className)}>
      <circle cx="12" cy="12" r="8.8" />
      <path d="M8.3 12.2L10.9 14.8L15.8 9.6" />
    </svg>
  );
}

export function PlusFrameIcon({ size = 18, className = "" }: IconProps) {
  return (
    <svg {...baseProps(size, className)}>
      <circle cx="12" cy="12" r="8.8" />
      <path d="M12 8.2V15.8M8.2 12H15.8" />
    </svg>
  );
}

export function CloseCrossIcon({ size = 18, className = "" }: IconProps) {
  return (
    <svg {...baseProps(size, className)}>
      <path d="M6.5 6.5L17.5 17.5M17.5 6.5L6.5 17.5" />
    </svg>
  );
}

export function CompassResetIcon({ size = 18, className = "" }: IconProps) {
  return (
    <svg {...baseProps(size, className)}>
      <circle cx="12" cy="12" r="8.8" />
      <polygon points="10.2,10.2 15.8,8.2 13.8,13.8 8.2,15.8" />
    </svg>
  );
}
