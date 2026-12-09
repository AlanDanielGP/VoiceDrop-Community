export const DEFAULT_MAX_CLIP_SECONDS = 10;
export const STANDARD_CLIP_MAX_SECONDS = 11;
export const PREMIUM_CLIP_MAX_SECONDS = 20;
export const MAX_AUDIO_FILE_SIZE_MB = 3;
export const MAX_VIDEO_FILE_SIZE_MB = 8;
export const MAX_AUDIO_FILE_SIZE_LABEL = `${MAX_AUDIO_FILE_SIZE_MB} MB`;
export const MAX_VIDEO_FILE_SIZE_LABEL = `${MAX_VIDEO_FILE_SIZE_MB} MB`;
export const MAX_AUDIO_FILE_SIZE_BYTES = MAX_AUDIO_FILE_SIZE_MB * 1024 * 1024;
export const MAX_VIDEO_FILE_SIZE_BYTES = MAX_VIDEO_FILE_SIZE_MB * 1024 * 1024;
export const MAX_VIDEO_AVERAGE_BITRATE_BPS = 3_500_000;
export const MAX_VIDEO_AVERAGE_BITRATE_LABEL = "3.5 Mbps";
export const MAX_VIDEO_WIDTH_PX = 1280;
export const MAX_VIDEO_HEIGHT_PX = 720;

const CLIP_EXTENSION_MAP: Record<string, string> = {
  "audio/webm": "webm",
  "audio/mp4": "m4a",
  "audio/mpeg": "mp3",
  "audio/wav": "wav",
  "video/mp4": "mp4",
  "video/webm": "webm",
};

export const ALLOWED_AUDIO_CONTENT_TYPES = Object.keys(CLIP_EXTENSION_MAP).filter(
  (contentType) => contentType.startsWith("audio/"),
);

export const ALLOWED_VIDEO_CONTENT_TYPES = Object.keys(CLIP_EXTENSION_MAP).filter(
  (contentType) => contentType.startsWith("video/"),
);

export const ALLOWED_CLIP_CONTENT_TYPES = Object.keys(CLIP_EXTENSION_MAP);

export type ClipMediaKind = "audio" | "video";

export function normalizeClipContentType(contentType: string) {
  const normalized = contentType.toLowerCase().split(";")[0]?.trim() ?? "";

  if (normalized === "audio/x-wav") {
    return "audio/wav";
  }

  return normalized;
}

export function normalizeAudioContentType(contentType: string) {
  return normalizeClipContentType(contentType);
}

export function normalizeVideoContentType(contentType: string) {
  return normalizeClipContentType(contentType);
}

export function isAllowedAudioContentType(contentType: string) {
  return ALLOWED_AUDIO_CONTENT_TYPES.includes(
    normalizeAudioContentType(contentType),
  );
}

export function isAllowedVideoContentType(contentType: string) {
  return ALLOWED_VIDEO_CONTENT_TYPES.includes(
    normalizeVideoContentType(contentType),
  );
}

export function isAllowedClipContentType(contentType: string) {
  return ALLOWED_CLIP_CONTENT_TYPES.includes(
    normalizeClipContentType(contentType),
  );
}

export function inferClipMediaKind(contentType: string): ClipMediaKind | null {
  const normalized = normalizeClipContentType(contentType);

  if (isAllowedAudioContentType(normalized)) {
    return "audio";
  }

  if (isAllowedVideoContentType(normalized)) {
    return "video";
  }

  return null;
}

export function getClipFileExtension(contentType: string) {
  const normalized = normalizeClipContentType(contentType);
  const extension = CLIP_EXTENSION_MAP[normalized];

  if (!extension) {
    throw new Error("Unsupported clip content type.");
  }

  return extension;
}

export function getAudioFileExtension(contentType: string) {
  return getClipFileExtension(contentType);
}

export function getMaxFileSizeBytesForContentType(contentType: string) {
  const mediaKind = inferClipMediaKind(contentType);

  if (mediaKind === "audio") {
    return MAX_AUDIO_FILE_SIZE_BYTES;
  }

  if (mediaKind === "video") {
    return MAX_VIDEO_FILE_SIZE_BYTES;
  }

  throw new Error("Unsupported clip content type.");
}

export function estimateAverageBitrateBps(
  fileSizeBytes: number,
  durationSeconds: number,
) {
  if (!Number.isFinite(fileSizeBytes) || !Number.isFinite(durationSeconds)) {
    return 0;
  }

  if (fileSizeBytes <= 0 || durationSeconds <= 0) {
    return 0;
  }

  return Math.round((fileSizeBytes * 8) / durationSeconds);
}

export function buildClipS3Key(streamerId: string, contentType: string) {
  const extension = getClipFileExtension(contentType);
  return `clips/${streamerId}/${globalThis.crypto.randomUUID()}.${extension}`;
}
