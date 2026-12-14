/**
 * Shows the speed set in the popup on the toolbar badge.
 */

const MAX_BADGE_TEXT_LENGTH = 4;
const BADGE_COLOR = "#065fd4";
const BADGE_TEXT_COLOR = "#ffffff";

/**
 * Formats a speed for the badge, e.g. "2x", "1.5x", or "0.25" when the "x"
 * doesn't fit.
 */
function formatBadgeSpeed(speed: number): string {
  const number = String(Number(speed.toFixed(2)));
  const withSuffix = `${number}x`;
  return withSuffix.length <= MAX_BADGE_TEXT_LENGTH ? withSuffix : number;
}

/**
 * Sets the badge for all tabs to the given speed.
 */
async function setSpeedBadge(speed: string): Promise<void> {
  await Promise.all([
    browser.action.setBadgeText({ text: formatBadgeSpeed(Number(speed)) }),
    browser.action.setBadgeBackgroundColor({ color: BADGE_COLOR }),
    browser.action.setBadgeTextColor({ color: BADGE_TEXT_COLOR }),
  ]);
}

export { formatBadgeSpeed, setSpeedBadge };
