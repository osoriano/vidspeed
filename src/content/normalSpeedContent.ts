/**
 * Rules for videos that should play at normal speed, regardless of the speed
 * set in the popup.
 */
import { isYouTubeNormalSpeedVideo } from "src/content/youtube.ts";

function isNormalSpeedVideo(videoElement: HTMLVideoElement): boolean {
  return isYouTubeNormalSpeedVideo(videoElement);
}

export { isNormalSpeedVideo };
