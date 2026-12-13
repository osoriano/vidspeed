import { fileURLToPath } from "node:url";
import { defineConfig } from "vitest/config";

/**
 * Use absolute paths since there are multiple builds in this project.
 * Prevents this Vite warning:
 *   [plugin builtin:vite-alias] ... To avoid duplicating modules, you should resolve to an absolute path.
 */
function projectPath(path: string): string {
  return fileURLToPath(new URL(path, import.meta.url));
}

// eslint-disable-next-line no-restricted-syntax
export default defineConfig({
  resolve: {
    alias: {
      src: projectPath("./src"),
    },
  },
  // For options, see: https://vitest.dev/config/
  test: {
    include: ["src/**/*.test.ts"],
  },
});
