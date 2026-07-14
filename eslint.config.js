// https://docs.expo.dev/guides/using-eslint/
const { defineConfig } = require('eslint/config');
const expoConfig = require("eslint-config-expo/flat");

module.exports = defineConfig([
  expoConfig,
  {
    ignores: ["dist/*"],
  },
  {
    // Reanimated shared values are mutated via `.value` by design; the
    // React Compiler-era immutability/refs rules flag this API as an error.
    rules: {
      "react-hooks/immutability": "off",
      "react-hooks/refs": "off",
    },
  }
]);
