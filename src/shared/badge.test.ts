import { assert, describe, test } from "vitest";

import { formatBadgeSpeed } from "src/shared/badge.ts";

describe("formatBadgeSpeed", () => {
  test("adds an x when it fits", () => {
    assert.equal(formatBadgeSpeed(1), "1x");
    assert.equal(formatBadgeSpeed(2), "2x");
    assert.equal(formatBadgeSpeed(1.5), "1.5x");
  });

  test("drops the x when it doesn't fit", () => {
    assert.equal(formatBadgeSpeed(0.25), "0.25");
    assert.equal(formatBadgeSpeed(1.25), "1.25");
  });

  test("rounds to two decimals", () => {
    assert.equal(formatBadgeSpeed(1.2000001), "1.2x");
  });
});
