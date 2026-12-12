const STORAGE_KEY = "speed";
const LOADED_METADATA_EVENT = "loadedmetadata";

let currentSpeed = null;

async function main() {
  try {
    await setInitialSpeed();
    handleSpeedUpdates();
    handleVideoEvents();
  } catch (err) {
    console.error(`[vidspeed] failed to run: ${err}`);
    console.error(err);
  }
}

async function setInitialSpeed() {
  const { [STORAGE_KEY]: initialSpeed } =
    await browser.storage.local.get(STORAGE_KEY);
  if (initialSpeed) {
    currentSpeed = initialSpeed;
    console.log(`[vidspeed] initial speed: ${currentSpeed}`);
    setSpeed();
  } else {
    console.log(`[vidspeed] initial speed not set`);
  }
}

function handleSpeedUpdates() {
  browser.storage.local.onChanged.addListener((changes) => {
    if (!(STORAGE_KEY in changes)) {
      console.log(`[vidspeed] skip unrelated storage change`);
      console.log(changes);
      return;
    }
    currentSpeed = changes[STORAGE_KEY].newValue;
    console.log(`[vidspeed] updated speed: ${currentSpeed}`);
    setSpeed();
  });
}

function handleVideoEvents() {
  document.addEventListener(
    LOADED_METADATA_EVENT,
    (ev) => {
      if (ev.target instanceof HTMLVideoElement) {
        console.log(
          `[vidspeed] ${LOADED_METADATA_EVENT}: set speed ${currentSpeed}`,
        );
        setSingleSpeed(ev.target);
      }
    },
    true,
  );
}

function setSpeed() {
  document.querySelectorAll("video").forEach(setSingleSpeed);
}

function setSingleSpeed(videoElement) {
  if (currentSpeed == null) {
    console.log("[vidspeed] skip speed update due to speed not set");
    return;
  }
  videoElement.playbackRate = currentSpeed;
  videoElement.defaultPlaybackRate = currentSpeed;
}

main();
