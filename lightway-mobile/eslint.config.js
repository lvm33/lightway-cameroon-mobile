// https://docs.expo.dev/guides/using-eslint/
const { defineConfig } = require('eslint/config');
const expoConfig = require('eslint-config-expo/flat');

module.exports = defineConfig([
  expoConfig,
  {
    ignores: ['dist/*'],
  },
  {
    rules: {
      // TypeScript (tsc --noEmit) already validates module resolution.
      // The import resolver can miss React Native packages in this environment.
      'import/no-unresolved': 'off',
    },
  },
]);
