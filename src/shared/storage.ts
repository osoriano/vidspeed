const SPEED_KEY = "speed";

async function getStoredSpeed(): Promise<string | undefined> {
  const { [SPEED_KEY]: speed } = await browser.storage.local.get(SPEED_KEY);
  if (typeof speed === "string") {
    return speed;
  }

  if (speed == null) {
    console.log("[vidspeed] speed not found in storage");
  } else {
    console.error(
      `[vidspeed] unexpected speed value in storage: ${String(speed)}`,
    );
    console.error(speed);
  }
  return undefined;
}

async function storeSpeed(speed: string): Promise<void> {
  return browser.storage.local.set({ [SPEED_KEY]: speed });
}

function addSpeedStorageListener(
  speedStorageListener: (speed: string) => void,
): void {
  browser.storage.local.onChanged.addListener((storageChanges) => {
    const storageChange = storageChanges[SPEED_KEY];
    if (storageChange == null) {
      console.log("[vidspeed] skip unrelated storage change");
      console.log(storageChanges);
      return;
    }

    const newSpeed: unknown = storageChange.newValue;
    if (typeof newSpeed === "string") {
      speedStorageListener(newSpeed);
    } else {
      console.error(
        `[vidspeed] unexpected speed change value: ${String(newSpeed)}`,
      );
      console.error(newSpeed);
    }
  });
}

export { addSpeedStorageListener, getStoredSpeed, storeSpeed };
