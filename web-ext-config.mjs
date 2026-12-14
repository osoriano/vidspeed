/**
 * Config for Mozilla's web-ext tool, which reads this file automatically.
 * For options, see: https://extensionworkshop.com/documentation/develop/web-ext-command-reference/
 */
export default {
  // web-ext has no option to list the files to include, so ignore everything
  // and then make exceptions ("!") for the files the extension needs. This
  // way lint checks, and the package contains, only what Firefox loads.
  ignoreFiles: [
    "**",
    "!manifest.json",
    "!icon.svg",
    // The directory itself must be included too, or its files are never seen
    "!dist",
    "!dist/**",
  ],
  build: {
    // Firefox installs .xpi files directly from about:addons
    filename: "{name}-{version}.xpi",
    // Repackaging the same version replaces the previous package
    overwriteDest: true,
  },
  lint: {
    // Fail on warnings too, since AMO reports them during signing
    warningsAsErrors: true,
  },
};
