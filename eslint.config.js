import js from "@eslint/js";
import eslintConfigPrettier from "eslint-config-prettier";
import checkFile from "eslint-plugin-check-file";
import importPlugin from "eslint-plugin-import";
import { defineConfig, globalIgnores } from "eslint/config";
import globals from "globals";

// eslint-disable-next-line no-restricted-syntax
export default defineConfig([
  globalIgnores(["node_modules"]),
  {
    settings: {
      "import/resolver": {
        typescript: true,
        node: true,
      },
    },
    extends: [js.configs.recommended, importPlugin.flatConfigs.recommended],
    files: ["**/*.js"],
    languageOptions: {
      ecmaVersion: "latest",
      globals: {
        ...globals.browser,
        ...globals.webextensions,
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
      "import/exports-last": "error",
      "import/extensions": [
        "error",
        "ignorePackages",
        { checkTypeImports: true },
      ],
      "object-shorthand": "error",
      "check-file/no-index": "error",
      "check-file/filename-naming-convention": [
        "error",
        {
          "**/*.js": "CAMEL_CASE",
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
