/**
 * Manages the popup interaction. Saves the speed and the normal speed
 * hostnames to storage, which can then be read by the content script.
 * Also shows the speed on the toolbar badge.
 */
import { setSpeedBadge } from "src/shared/badge.ts";
import {
  getStoredNormalSpeedHostnames,
  getStoredSpeed,
  storeNormalSpeedHostnames,
  storeSpeed,
} from "src/shared/storage.ts";

const sliderElement = getTypedElementById("vidspeed-slider", HTMLInputElement);
const valueElement = getTypedElementById("vidspeed-value", HTMLOutputElement);
const presetButtons = document.querySelectorAll<HTMLButtonElement>(
  ".vidspeed-presets-button",
);
const siteToggle = getTypedElementById(
  "vidspeed-site-toggle",
  HTMLInputElement,
);
const siteHostnameElement = getTypedElementById(
  "vidspeed-site-hostname",
  HTMLElement,
);

async function main(): Promise<void> {
  try {
    await initializeSpeedFromStorage();
    handleSliderInput();
    handleButtonClicks();
    await initializeSiteToggle();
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
    updateSpeedBadge();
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
  updateSpeedBadge();
}

function updateSpeedBadge(): void {
  setSpeedBadge(sliderElement.value).catch((err: unknown) => {
    console.error(`failed to update the badge: ${String(err)}`);
    console.error(err);
  });
}

async function initializeSiteToggle(): Promise<void> {
  const [activeTab] = await browser.tabs.query({
    active: true,
    currentWindow: true,
  });

  if (activeTab == null) {
    console.error("active tab was empty");
    return;
  }

  const { url: siteUrlString } = activeTab;
  if (siteUrlString == null) {
    console.error("site url was empty");
    return;
  }

  const siteUrl = new URL(siteUrlString);
  const { hostname: siteHostname } = siteUrl;

  const normalSpeedHostnames = await getStoredNormalSpeedHostnames();
  const isNormalSpeedSite = normalSpeedHostnames.has(siteHostname);

  console.log(
    `initialized site hostname: ${siteHostname}, normal speed: ${String(isNormalSpeedSite)}`,
  );

  siteHostnameElement.textContent = siteHostname;
  siteToggle.checked = isNormalSpeedSite;

  siteToggle.addEventListener("change", () => {
    console.log(
      `site toggle for ${siteHostname}: ${String(siteToggle.checked)}`,
    );
    if (siteToggle.checked) {
      normalSpeedHostnames.add(siteHostname);
    } else {
      normalSpeedHostnames.delete(siteHostname);
    }
    storeNormalSpeedHostnames(normalSpeedHostnames).catch((err: unknown) => {
      console.error(
        `failed to save site ${siteHostname} to storage: ${String(err)}`,
      );
      console.error(err);
    });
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
