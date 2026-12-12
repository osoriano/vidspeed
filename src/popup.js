const sliderElement = document.getElementById("vidspeed-slider");
const valueElement = document.getElementById("vidspeed-value");
const presetButtons = document.querySelectorAll(".vidspeed-presets-button");

const MIN_SPEED = Number(sliderElement.min);
const MAX_SPEED = Number(sliderElement.max);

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
});

for (const button of presetButtons) {
  button.addEventListener("click", () => {
    console.log(`button speed: ${button.dataset.speed}`);
    setSpeed(button.dataset.speed);
  });
}

console.log(`initial speed: ${sliderElement.value}`);
setSpeed(sliderElement.value);
