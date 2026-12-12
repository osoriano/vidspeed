const STORAGE_KEY = "speed";

function applySpeedToAllVideos(speed) {
  document.querySelectorAll("video").forEach((videoElement) => {
    videoElement.playbackRate = speed;
  });
}

browser.storage.local.onChanged.addListener((changes) => {
  if (!(STORAGE_KEY in changes)) {
    console.log(`[vidspeed] skip unrelated storage change`);
    console.log(changes);
    return;
  }
  const updatedSpeed = changes[STORAGE_KEY].newValue;
  console.log(`[vidspeed] updated speed: ${updatedSpeed}`);
  applySpeedToAllVideos(updatedSpeed);
});

browser.storage.local
  .get(STORAGE_KEY)
  .then(({ [STORAGE_KEY]: initialSpeed }) => {
    if (initialSpeed) {
      console.log(`[vidspeed] initial speed: ${initialSpeed}`);
      applySpeedToAllVideos(initialSpeed);
    } else {
      console.log(`[vidspeed] initial speed not set`);
    }
  })
  .catch((err) => {
    console.error(`[vidspeed] failed to set initial speed: ${err}`);
    console.error(err);
  });
