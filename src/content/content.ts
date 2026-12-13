/**
 * Syncs the playback rate based on:
 * - Storage updates from the popup
 * - Rules from normalSpeedContent.ts (e.g. configured hostnames
 *   or music detection)
 */
import { isNormalSpeedVideo } from "src/content/normalSpeedContent.ts";
import {
  addNormalSpeedHostnamesStorageListener,
  addSpeedStorageListener,
  getStoredNormalSpeedHostnames,
  getStoredSpeed,
} from "src/shared/storage.ts";

const LOADED_METADATA_EVENT = "loadedmetadata";
const NAVIGATE_FINISH_EVENT = "yt-navigate-finish";

let currentSpeed: string | undefined = undefined;
let normalSpeedHostnames: Set<string> = new Set<string>();

async function main(): Promise<void> {
  try {
    await setInitialNormalSpeedHostnames();
    await setInitialSpeed();
    handleSpeedStorageUpdates();
    handleNormalSpeedHostnamesStorageUpdates();
    handleVideoLoadedMetadataEvent();
    handleYouTubeNavigateEvent();
  } catch (err) {
    console.error(`[vidspeed] failed to run: ${String(err)}`);
    console.error(err);
  }
}

async function setInitialNormalSpeedHostnames(): Promise<void> {
  normalSpeedHostnames = await getStoredNormalSpeedHostnames();
  console.log(
    `[vidspeed] initial normal speed hostnames: ${Array.from(normalSpeedHostnames).join(", ")}`,
  );
}

async function setInitialSpeed(): Promise<void> {
  const initialSpeed = await getStoredSpeed();
  if (initialSpeed != null) {
    currentSpeed = initialSpeed;
    console.log(`[vidspeed] initial speed: ${currentSpeed}`);
    setVideoSpeed();
  } else {
    console.log(`[vidspeed] initial speed not set`);
  }
}

function handleNormalSpeedHostnamesStorageUpdates(): void {
  addNormalSpeedHostnamesStorageListener((newNormalSpeedHostnames) => {
    normalSpeedHostnames = newNormalSpeedHostnames;
    console.log(
      `[vidspeed] updated normal speed hostnames: ${Array.from(normalSpeedHostnames).join(", ")}`,
    );
    setVideoSpeed();
  });
}

function handleSpeedStorageUpdates(): void {
  addSpeedStorageListener((newSpeed) => {
    currentSpeed = newSpeed;
    console.log(`[vidspeed] updated speed: ${currentSpeed}`);
    setVideoSpeed();
  });
}

function handleVideoLoadedMetadataEvent(): void {
  document.addEventListener(
    LOADED_METADATA_EVENT,
    (ev) => {
      if (ev.target instanceof HTMLVideoElement) {
        console.log(
          `[vidspeed] ${LOADED_METADATA_EVENT}: set speed ${String(currentSpeed)}`,
        );
        setSingleVideoSpeed(ev.target);
      }
    },
    true,
  );
}

/**
 * YouTube switches videos without reloading the page. Re-check once it's done,
 * in case the player data wasn't updated yet when the video loaded.
 */
function handleYouTubeNavigateEvent(): void {
  document.addEventListener(NAVIGATE_FINISH_EVENT, () => {
    console.log(
      `[vidspeed] ${NAVIGATE_FINISH_EVENT}: re-checking with updated player data`,
    );
    setVideoSpeed();
  });
}

function setVideoSpeed(): void {
  document.querySelectorAll("video").forEach(setSingleVideoSpeed);
}

function setSingleVideoSpeed(videoElement: HTMLVideoElement): void {
  if (currentSpeed == null) {
    console.log("[vidspeed] skip speed update due to speed not set");
    return;
  }
  if (isNormalSpeedVideo(videoElement, normalSpeedHostnames)) {
    console.log("[vidspeed] video determined to play at normal speed");
    videoElement.playbackRate = 1.0;
    videoElement.defaultPlaybackRate = 1.0;
    return;
  }
  const playbackRate = Number(currentSpeed);
  videoElement.playbackRate = playbackRate;
  videoElement.defaultPlaybackRate = playbackRate;
}

void main();
