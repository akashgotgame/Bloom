/**
 * Unified uploader — takes a video file and publishes to selected platforms
 */
import { prisma } from "@/lib/prisma";
import * as youtube from "./youtube";
import * as igApi from "./instagram";
import * as tiktokApi from "./tiktok";
import fs from "fs";
import path from "path";

export interface BloomPostParams {
  userId: string;
  filePath: string;
  caption: string;
  platforms: ("YOUTUBE" | "INSTAGRAM" | "TIKTOK")[];
  hashtags?: string[];
  scheduledFor?: Date;
}

export interface PlatformResult {
  platform: string;
  success: boolean;
  url?: string;
  error?: string;
}

export async function bloomPost(params: BloomPostParams): Promise<PlatformResult[]> {
  const results: PlatformResult[] = [];

  // Get connected platforms with credentials
  const connectedPlatforms = await prisma.platform.findMany({
    where: {
      userId: params.userId,
      platformType: { in: params.platforms },
      isConnected: true,
    },
  });

  const fullCaption = params.hashtags?.length
    ? `${params.caption}\n\n${params.hashtags.map((t) => `#${t}`).join(" ")}`
    : params.caption;

  for (const platform of params.platforms) {
    const connected = connectedPlatforms.find((p) => p.platformType === platform);
    if (!connected?.credentials) {
      results.push({
        platform,
        success: false,
        error: `${platform} not connected`,
      });
      continue;
    }

    const creds = connected.credentials as Record<string, unknown>;

    try {
      switch (platform) {
        case "YOUTUBE": {
          youtube.setTokens({
            access_token: creds.access_token as string,
            refresh_token: creds.refresh_token as string,
          });

          const result = await youtube.uploadShort({
            filePath: params.filePath,
            title: params.caption.slice(0, 100), // YT title limit
            description: fullCaption,
            tags: params.hashtags,
            privacyStatus: "public",
          });

          results.push({
            platform: "YOUTUBE",
            success: true,
            url: result.url,
          });
          break;
        }

        case "INSTAGRAM": {
          // IG requires a public URL for the video, not a file path
          // In production, upload to S3/R2 first and pass the URL
          // For now, the video must be accessible via URL
          const videoUrl = creds.video_url as string; // placeholder
          
          const result = await igApi.uploadReel({
            igUserId: creds.ig_user_id as string,
            accessToken: creds.access_token as string,
            videoUrl: params.filePath, // In prod: public URL
            caption: fullCaption,
          });

          results.push({
            platform: "INSTAGRAM",
            success: true,
            url: result.url,
          });
          break;
        }

        case "TIKTOK": {
          const stat = fs.statSync(params.filePath);
          const videoBuffer = fs.readFileSync(params.filePath);

          // Init upload
          const initResult = await tiktokApi.initVideoUpload(
            creds.access_token as string,
            stat.size
          );

          if (initResult.data?.upload_url) {
            // Upload chunk
            await tiktokApi.uploadVideoChunk(
              initResult.data.upload_url,
              videoBuffer,
              stat.size
            );

            // Publish
            const publishResult = await tiktokApi.publishVideo(
              creds.access_token as string,
              initResult.data.publish_id,
              params.caption
            );

            results.push({
              platform: "TIKTOK",
              success: true,
              url: publishResult.data?.share_url,
            });
          } else {
            throw new Error(`TikTok init failed: ${JSON.stringify(initResult)}`);
          }
          break;
        }
      }
    } catch (err) {
      results.push({
        platform,
        success: false,
        error: err instanceof Error ? err.message : String(err),
      });
    }
  }

  return results;
}
