import js from "@eslint/js";
import eslintConfigPrettier from "eslint-config-prettier";
import checkFile from "eslint-plugin-check-file";
import importPlugin from "eslint-plugin-import";
import { defineConfig, globalIgnores } from "eslint/config";
import globals from "globals";
import tseslint from "typescript-eslint";

export default defineConfig([
  globalIgnores(["coverage", "dist"]),
  {
    settings: {
      "import/resolver": {
        typescript: true,
        node: true,
      },
    },
    extends: [
      js.configs.recommended,
      ...tseslint.configs.strictTypeChecked,
      ...tseslint.configs.stylisticTypeChecked,
      importPlugin.flatConfigs.recommended,
      importPlugin.flatConfigs.typescript,
    ],
    files: ["**/*.ts"],
    languageOptions: {
      ecmaVersion: "latest",
      globals: {
        ...globals.browser,
        ...globals.webextensions,
      },
      parserOptions: {
        project: ["./tsconfig.node.json", "./tsconfig.app.json"],
        tsconfigRootDir: import.meta.dirname,
      },
    },
    plugins: {
      "check-file": checkFile,
    },
    rules: {
      "no-restricted-syntax": [
        "error",
        {
          selector: "ExportDefaultDeclaration",
          message: "Please use named exports instead.",
        },
      ],
      "@typescript-eslint/explicit-function-return-type": "error",
      "import/exports-last": "error",
      "import/extensions": [
        "error",
        "ignorePackages",
        { checkTypeImports: true },
      ],
      "object-shorthand": "error",
      "@typescript-eslint/no-restricted-imports": [
        "error",
        {
          patterns: [
            {
              group: [".", "..", "./*", "../*"],
              message:
                "Relative imports (including type imports) are not allowed. Use path aliases instead.",
              allowTypeImports: false, // Explicitly catches `import type`
            },
          ],
        },
      ],
      "check-file/no-index": "error",
      "check-file/filename-naming-convention": [
        "error",
        {
          "**/*.ts": "CAMEL_CASE",
        },
        {
          ignoreMiddleExtensions: true,
        },
      ],
    },
  },
  // todo consider css file linting
  eslintConfigPrettier,
]);
