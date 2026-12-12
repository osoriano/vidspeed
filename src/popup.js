const sliderElement = document.getElementById("vidspeed-slider");
const valueElement = document.getElementById("vidspeed-value");
const presetButtons = document.querySelectorAll(".vidspeed-presets-button");

const STORAGE_KEY = "speed";

async function getInitialSpeed() {
  const { [STORAGE_KEY]: initialSpeed } =
    await browser.storage.local.get(STORAGE_KEY);
  if (initialSpeed) {
    return initialSpeed;
  }
  return sliderElement.value;
}

function saveSpeed() {
  browser.storage.local
    .set({ [STORAGE_KEY]: sliderElement.value })
    .catch((error) => {
      console.error(`failed to save speed to storage: ${error}`);
      console.error(error);
    });
}

function setSpeed(speed) {
  sliderElement.value = speed;

  // Read back from the slider so the display matches its step rounding.
  speed = sliderElement.value;

  valueElement.textContent = `${Number(speed).toFixed(2)}x`;

  for (const button of presetButtons) {
    const isActive = button.dataset.speed === speed;
    button.classList.toggle("vidspeed-presets-button-active", isActive);
  }
}

sliderElement.addEventListener("input", () => {
  console.log(`slider speed: ${sliderElement.value}`);
  setSpeed(sliderElement.value);
  saveSpeed();
});

for (const button of presetButtons) {
  button.addEventListener("click", () => {
    console.log(`button speed: ${button.dataset.speed}`);
    setSpeed(button.dataset.speed);
    saveSpeed();
  });
}

const initialSpeed = await getInitialSpeed();
console.log(`initial speed: ${initialSpeed}`);
setSpeed(initialSpeed);
