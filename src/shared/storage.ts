const SPEED_KEY = "speed";
const NORMAL_SPEED_HOSTNAMES_KEY = "normalSpeedHostnames";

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

async function getStoredNormalSpeedHostnames(): Promise<Set<string>> {
  const { [NORMAL_SPEED_HOSTNAMES_KEY]: normalSpeedHostnames } =
    await browser.storage.local.get(NORMAL_SPEED_HOSTNAMES_KEY);

  if (normalSpeedHostnames == null) {
    console.log("[vidspeed] normal speed hostnames not found in storage");
    return new Set();
  }

  if (isStringArray(normalSpeedHostnames)) {
    return new Set(normalSpeedHostnames);
  }

  console.error(
    `[vidspeed] unexpected normal speed hostnames in storage: ${String(normalSpeedHostnames)}`,
  );
  console.error(normalSpeedHostnames);
  return new Set();
}

async function storeNormalSpeedHostnames(
  normalSpeedHostnames: Set<string>,
): Promise<void> {
  return browser.storage.local.set({
    [NORMAL_SPEED_HOSTNAMES_KEY]: Array.from(normalSpeedHostnames),
  });
}

function addNormalSpeedHostnamesStorageListener(
  hostnamesStorageListener: (hostnames: Set<string>) => void,
): void {
  browser.storage.local.onChanged.addListener((storageChanges) => {
    const storageChange = storageChanges[NORMAL_SPEED_HOSTNAMES_KEY];
    if (storageChange == null) {
      console.log("[vidspeed] skip unrelated storage change");
      console.log(storageChanges);
      return;
    }

    const newNormalSpeedHostnames: unknown = storageChange.newValue;
    if (isStringArray(newNormalSpeedHostnames)) {
      hostnamesStorageListener(new Set(newNormalSpeedHostnames));
    } else {
      console.error(
        `[vidspeed] unexpected normal speed hostnames change: ${String(newNormalSpeedHostnames)}`,
      );
      console.error(newNormalSpeedHostnames);
    }
  });
}

function isStringArray(value: unknown): value is string[] {
  return (
    Array.isArray(value) && value.every((item) => typeof item === "string")
  );
}

export {
  addNormalSpeedHostnamesStorageListener,
  addSpeedStorageListener,
  getStoredNormalSpeedHostnames,
  getStoredSpeed,
  storeNormalSpeedHostnames,
  storeSpeed,
};
