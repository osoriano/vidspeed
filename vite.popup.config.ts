import { fileURLToPath } from "node:url";
import { defineConfig } from "vite";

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
  root: projectPath("./src/popup"),
  // Extension pages are loaded from moz-extension://<id>/dist/popup/, so asset
  // URLs must be relative instead of starting from the extension root
  base: "./",
  resolve: {
    alias: {
      src: projectPath("./src"),
    },
  },
  // For options, see: https://vite.dev/config/build-options
  build: {
    outDir: projectPath("./dist/popup"),
    emptyOutDir: true,
    minify: false,
    rolldownOptions: {
      input: projectPath("./src/popup/popup.html"),
    },
  },
});
