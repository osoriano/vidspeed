/**
 * Reads video information from YouTube pages.
 *
 * Content scripts can't see page variables, so this uses Firefox's
 * wrappedJSObject to reach YouTube's own player data. These are undocumented
 * YouTube internals, so every field is treated as optional and missing data
 * is treated as "unknown".
 *
 * Note that the wrappedJSObject returns data from the page's realm,
 * so there are restrictions on how it can be used.
 */

const WATCH_HOSTNAME = "www.youtube.com";
const WATCH_PATHNAME = "/watch";
const MAIN_PLAYER_ID = "movie_player";
const MUSIC_CATEGORY = "Music";
const MUSIC_KEYWORDS = new Set([
  MUSIC_CATEGORY.toLowerCase(),
  "video game music",
]);
const ASMR_CATEGORY = "asmr";

/**
 * The parts of YouTube's player response that vidspeed reads. Every field is
 * optional, since YouTube may omit or change any of them.
 */
interface PlayerResponse {
  videoDetails?: {
    videoId?: string;
    title?: string;
    // Despite the name, this is the full description
    shortDescription?: string;
    keywords?: string[];
    author?: string;
  };
  microformat?: {
    playerMicroformatRenderer?: {
      category?: string;
    };
  };
}

/**
 * The main player element, with the page's own player object that Firefox
 * exposes to content scripts through wrappedJSObject.
 */
interface YouTubePlayerElement extends HTMLElement {
  wrappedJSObject?: {
    getPlayerResponse?: () => PlayerResponse | undefined;
  };
}

/**
 * Video metadata from a YouTube player response. Each field is null if it's
 * missing.
 */
interface YouTubeVideoMetadata {
  videoId: string;
  title: string | null;
  description: string | null;
  keywords: Set<string> | null;
  author: string | null;
  category: string | null;
}

/**
 * Returns true if the video element is the main player on a YouTube watch
 * page, and the current video's category is music.
 */
function isYouTubeNormalSpeedVideo(videoElement: HTMLVideoElement): boolean {
  const videoId = getWatchVideoId();
  if (videoId === null) {
    return false;
  }
  const player = document.getElementById(MAIN_PLAYER_ID);
  if (!player?.contains(videoElement)) {
    return false;
  }
  const metadata = getVideoMetadata(getPlayerResponse(player), videoId);
  if (metadata === null) {
    console.log(`[vidspeed] YouTube video ${videoId} metadata not available`);
    return false;
  }
  logVideoMetadata(metadata);
  if (
    metadata.category === MUSIC_CATEGORY ||
    containsMusicKeywords(metadata.keywords)
  ) {
    console.log("[vidspeed] using normal playback for music");
    return true;
  }

  if (
    metadata.author?.toLowerCase().includes(ASMR_CATEGORY) ||
    metadata.title?.toLowerCase().includes(ASMR_CATEGORY) ||
    metadata.keywords?.has(ASMR_CATEGORY)
  ) {
    console.log("[vidspeed] using normal playback for asmr");
    return true;
  }
  return false;
}

function getWatchVideoId(): string | null {
  const { hostname, pathname, search } = window.location;
  if (WATCH_HOSTNAME !== hostname || pathname !== WATCH_PATHNAME) {
    return null;
  }
  const searchParams = new URLSearchParams(search);
  const videoId = searchParams.get("v");
  if (videoId) {
    return videoId;
  }
  return null;
}

function getPlayerResponse(player: HTMLElement): PlayerResponse | undefined {
  try {
    const playerResponse = (
      player as YouTubePlayerElement
    ).wrappedJSObject?.getPlayerResponse?.();
    if (playerResponse === undefined) {
      console.log("[vidspeed] YouTube player response not found");
    }
    return playerResponse;
  } catch (err) {
    console.error(`[vidspeed] failed to read YouTube player: ${String(err)}`);
    console.error(err);
    return undefined;
  }
}

function getVideoMetadata(
  playerResponse: PlayerResponse | undefined,
  expectedVideoId: string,
): YouTubeVideoMetadata | null {
  const videoDetails = playerResponse?.videoDetails;
  if (videoDetails?.videoId !== expectedVideoId) {
    return null;
  }
  return {
    videoId: expectedVideoId,
    title: videoDetails.title ?? null,
    description: videoDetails.shortDescription ?? null,
    keywords: getVideoMetadataKeywords(videoDetails.keywords),
    author: videoDetails.author ?? null,
    category:
      playerResponse?.microformat?.playerMicroformatRenderer?.category ?? null,
  };
}

/**
 * Logs the metadata so it can be monitored when deciding on new rules.
 */
function logVideoMetadata(metadata: YouTubeVideoMetadata): void {
  const keywords =
    metadata.keywords == null ? "" : Array.from(metadata.keywords).join(", ");

  console.group(`[vidspeed] YouTube video ${metadata.videoId} metadata`);
  console.log(`title:       ${String(metadata.title)}`);
  console.log(`author:      ${String(metadata.author)}`);
  console.log(`category:    ${String(metadata.category)}`);
  console.log(`keywords:    ${keywords}`);
  console.log(`description: ${String(metadata.description)}`);
  console.groupEnd();
}

/**
 * Return a copy of the keywords, as a Set for convenience.
 *
 * Since the keywords come from another realm (e.g. page data),
 * avoid using keywords.map to avoid sending data to the page
 * realm, which throws an error:
 *   Error: Permission denied to object
 *
 * This instead returns a Set, so callers can use the standard Set methods.
 */
function getVideoMetadataKeywords(
  metadataKeywords?: string[],
): Set<string> | null {
  if (Array.isArray(metadataKeywords)) {
    const copiedMetadataKeywords = [];
    for (const metadataKeyword of metadataKeywords) {
      copiedMetadataKeywords.push(metadataKeyword.toLowerCase());
    }
    return new Set(copiedMetadataKeywords);
  }
  return null;
}

function containsMusicKeywords(metadataKeywords: Set<string> | null): boolean {
  if (metadataKeywords == null) {
    return false;
  }
  return !MUSIC_KEYWORDS.isDisjointFrom(metadataKeywords);
}

export { isYouTubeNormalSpeedVideo };
