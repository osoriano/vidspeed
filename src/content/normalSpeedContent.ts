/**
 * Rules for videos that should play at normal speed, regardless of the speed
 * set in the popup:
 * - Hostnames configured by the user in the popup
 * - YouTube rules from youtube.ts (e.g. if the video is music)
 */
import { isYouTubeNormalSpeedVideo } from "src/content/youtube.ts";

function isNormalSpeedVideo(
  videoElement: HTMLVideoElement,
  normalSpeedHostnames: Set<string>,
): boolean {
  if (normalSpeedHostnames.has(window.location.hostname)) {
    console.log(
      `[vidspeed] hostname is using normal speed: ${window.location.hostname}`,
    );
    return true;
  }
  return isYouTubeNormalSpeedVideo(videoElement);
}

export { isNormalSpeedVideo };
