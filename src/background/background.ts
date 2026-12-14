/**
 * Handles the keyboard shortcuts declared in the manifest's "commands". Saves
 * the speed to storage, like the popup, so the content scripts apply it.
 * Shortcuts can be changed in about:addons > Manage Extension Shortcuts.
 */
import { setSpeedBadge } from "src/shared/badge.ts";
import { storeSpeed } from "src/shared/storage.ts";

// Matches the manifest's command names
const COMMAND_SPEEDS = new Map<string, string>([
  ["set-speed-1", "1"],
  ["set-speed-2", "2"],
  ["set-speed-3", "3"],
]);

function main(): void {
  browser.commands.onCommand.addListener((command) => {
    handleCommand(command).catch((err: unknown) => {
      console.error(`[vidspeed] failed to run command ${command}`);
      console.error(err);
    });
  });
}

async function handleCommand(command: string): Promise<void> {
  const speed = COMMAND_SPEEDS.get(command);
  if (speed == null) {
    console.error(`[vidspeed] unknown command: ${command}`);
    return;
  }
  console.log(`[vidspeed] command ${command}: set speed ${speed}`);
  await Promise.all([storeSpeed(speed), setSpeedBadge(speed)]);
}

main();
