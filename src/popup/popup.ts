/**
 * Manages the popup interaction. Saves the speed to storage,
 * which can then be read by the content script.
 */
import { getStoredSpeed, storeSpeed } from "src/shared/storage.ts";

const sliderElement = getTypedElementById("vidspeed-slider", HTMLInputElement);
const valueElement = getTypedElementById("vidspeed-value", HTMLOutputElement);
const presetButtons = document.querySelectorAll<HTMLButtonElement>(
  ".vidspeed-presets-button",
);

async function main(): Promise<void> {
  try {
    await initializeSpeedFromStorage();
    handleSliderInput();
    handleButtonClicks();
  } catch (err) {
    console.error(`failed to run: ${String(err)}`);
    console.error(err);
  }
}

async function initializeSpeedFromStorage(): Promise<void> {
  const initialSpeed = await getStoredSpeed();
  if (initialSpeed != null) {
    console.log(`initial speed: ${initialSpeed}`);
    updateViewForSpeed(initialSpeed);
  } else {
    console.log("no initial speed found");
    updateViewForSpeed(sliderElement.value);
  }
}

function handleSliderInput(): void {
  sliderElement.addEventListener("input", () => {
    console.log(`slider speed: ${sliderElement.value}`);
    updateViewForSpeed(sliderElement.value);
    saveSpeedtoStorage();
  });
}

function handleButtonClicks(): void {
  for (const button of presetButtons) {
    button.addEventListener("click", () => {
      const buttonSpeed = button.dataset.speed;
      if (buttonSpeed == null) {
        console.error("preset button is missing data-speed attribute");
        return;
      }
      console.log(`button speed: ${buttonSpeed}`);
      updateViewForSpeed(buttonSpeed);
      saveSpeedtoStorage();
    });
  }
}

function updateViewForSpeed(speed: string): void {
  sliderElement.value = speed;

  // Read back from the slider so the display matches its step rounding.
  const roundedSpeed = sliderElement.value;

  valueElement.textContent = `${Number(roundedSpeed).toFixed(2)}x`;

  for (const button of presetButtons) {
    const isActive = button.dataset.speed === roundedSpeed;
    button.classList.toggle("vidspeed-presets-button-active", isActive);
  }
}

function saveSpeedtoStorage(): void {
  storeSpeed(sliderElement.value).catch((err: unknown) => {
    console.error(`failed to save speed to storage: ${String(err)}`);
    console.error(err);
  });
}

function getTypedElementById<T extends HTMLElement>(
  id: string,
  type: new () => T,
): T {
  const element = document.getElementById(id);
  if (!(element instanceof type)) {
    throw new Error(`missing popup element: #${id}`);
  }
  return element;
}

void main();
