import { ContentType, PlatformType, PostStatus, ScheduleStatus } from "@prisma/client";

export type { ContentType, PlatformType, PostStatus, ScheduleStatus };

export interface CreatePostInput {
  title?: string;
  contentType: ContentType;
  originalUrl?: string;
  originalText?: string;
}

export interface SchedulePostInput {
  postId: string;
  platformId: string;
  scheduledFor: Date;
  caption?: string;
  hashtags?: string[];
  platformSpecificData?: Record<string, unknown>;
}

export interface PlatformConfig {
  type: PlatformType;
  name: string;
  icon: string;
  color: string;
  maxCaptionLength: number;
  supportsVideo: boolean;
  supportsImage: boolean;
  supportsCarousel: boolean;
  aspectRatios: string[];
}

export const PLATFORM_CONFIGS: Record<PlatformType, PlatformConfig> = {
  TWITTER: {
    type: "TWITTER",
    name: "X (Twitter)",
    icon: "𝕏",
    color: "#000000",
    maxCaptionLength: 280,
    supportsVideo: true,
    supportsImage: true,
    supportsCarousel: true,
    aspectRatios: ["16:9", "1:1"],
  },
  INSTAGRAM: {
    type: "INSTAGRAM",
    name: "Instagram",
    icon: "📸",
    color: "#E4405F",
    maxCaptionLength: 2200,
    supportsVideo: true,
    supportsImage: true,
    supportsCarousel: true,
    aspectRatios: ["1:1", "4:5", "9:16"],
  },
  TIKTOK: {
    type: "TIKTOK",
    name: "TikTok",
    icon: "🎵",
    color: "#000000",
    maxCaptionLength: 2200,
    supportsVideo: true,
    supportsImage: false,
    supportsCarousel: false,
    aspectRatios: ["9:16"],
  },
  YOUTUBE: {
    type: "YOUTUBE",
    name: "YouTube",
    icon: "▶️",
    color: "#FF0000",
    maxCaptionLength: 5000,
    supportsVideo: true,
    supportsImage: false,
    supportsCarousel: false,
    aspectRatios: ["16:9", "9:16"],
  },
  LINKEDIN: {
    type: "LINKEDIN",
    name: "LinkedIn",
    icon: "💼",
    color: "#0A66C2",
    maxCaptionLength: 3000,
    supportsVideo: true,
    supportsImage: true,
    supportsCarousel: true,
    aspectRatios: ["1:1", "16:9"],
  },
  THREADS: {
    type: "THREADS",
    name: "Threads",
    icon: "🧵",
    color: "#000000",
    maxCaptionLength: 500,
    supportsVideo: true,
    supportsImage: true,
    supportsCarousel: true,
    aspectRatios: ["1:1", "4:5"],
  },
  BLUESKY: {
    type: "BLUESKY",
    name: "Bluesky",
    icon: "🦋",
    color: "#0085FF",
    maxCaptionLength: 300,
    supportsVideo: false,
    supportsImage: true,
    supportsCarousel: true,
    aspectRatios: ["16:9", "1:1"],
  },
};
