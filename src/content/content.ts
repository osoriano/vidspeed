/**
 * Syncs the playback rate based on:
 * - Storage updates from the popup
 * - Rules from normalSpeedContent.ts (e.g. if the video is music)
 */
import { isNormalSpeedVideo } from "src/content/normalSpeedContent.ts";
import { addSpeedStorageListener, getStoredSpeed } from "src/shared/storage.ts";

const LOADED_METADATA_EVENT = "loadedmetadata";

let currentSpeed: string | undefined = undefined;

async function main(): Promise<void> {
  try {
    await setInitialSpeed();
    handleSpeedStorageUpdates();
    handleVideoLoadedMetadataEvent();
  } catch (err) {
    console.error(`[vidspeed] failed to run: ${String(err)}`);
    console.error(err);
  }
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

function setVideoSpeed(): void {
  document.querySelectorAll("video").forEach(setSingleVideoSpeed);
}

function setSingleVideoSpeed(videoElement: HTMLVideoElement): void {
  if (currentSpeed == null) {
    console.log("[vidspeed] skip speed update due to speed not set");
    return;
  }
  if (isNormalSpeedVideo()) {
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
