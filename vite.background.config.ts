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
  root: projectPath("./src/background"),
  resolve: {
    alias: {
      src: projectPath("./src"),
    },
  },
  // For options, see: https://vite.dev/config/build-options
  build: {
    outDir: projectPath("./dist/background"),
    emptyOutDir: true,
    minify: false,
    // For options, see: https://vite.dev/guide/build#library-mode
    lib: {
      entry: projectPath("./src/background/background.ts"),
      // Bundle into a single classic script, like the content script
      formats: ["iife"],
      name: "vidspeedBackground",
      fileName: () => "background.js",
    },
  },
});
