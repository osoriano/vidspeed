const STORAGE_KEY = "speed";

async function main() {
  try {
    await setInitialSpeed();
    handleSpeedUpdates();
  } catch (err) {
    console.error(`[vidspeed] failed to run: ${err}`);
    console.error(err);
  }
}

async function setInitialSpeed() {
  const { [STORAGE_KEY]: initialSpeed } =
    await browser.storage.local.get(STORAGE_KEY);
  if (initialSpeed) {
    console.log(`[vidspeed] initial speed: ${initialSpeed}`);
    setSpeed(initialSpeed);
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
    const updatedSpeed = changes[STORAGE_KEY].newValue;
    console.log(`[vidspeed] updated speed: ${updatedSpeed}`);
    setSpeed(updatedSpeed);
  });
}

function setSpeed(speed) {
  document.querySelectorAll("video").forEach((videoElement) => {
    videoElement.playbackRate = speed;
    videoElement.defaultPlaybackRate = speed;
  });
}

main();
