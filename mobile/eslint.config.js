// https://docs.expo.dev/guides/using-eslint/
const { defineConfig } = require('eslint/config');
const expoConfig = require('eslint-config-expo/flat');

module.exports = defineConfig([
  expoConfig,
  {
    files: ['src/**/*.{ts,tsx}'],
    // These files draw fixed artwork or define the palette itself.
    ignores: [
      'src/constants/palette.ts',
      'src/components/comimi/cloud.tsx',
      'src/components/{game-poster,partner-orbit,pebble-assembly,pebble-splash-effects}.tsx',
      'src/components/{splash-animation-preview,splash-artwork,welcome-accents}.tsx',
    ],
    rules: {
      'no-restricted-syntax': ['error', {
        selector: String.raw`Literal[value=/^(#[a-f0-9]{3,8}$|(rgb|hsl)a?\()/i]`,
        message: 'Use a semantic color from constants/palette.ts for UI colors.',
      }],
    },
  },
  {
    files: ['src/{app,components}/**/*.tsx'],
    ignores: ['src/app/_layout.tsx', 'src/components/{game-poster,win-confetti}.tsx'],
    rules: {
      'no-restricted-imports': ['error', {
        patterns: [{
          group: ['**/constants/theme', '**/constants/palette'],
          importNames: ['Colors', 'DarkColors'],
          message: 'Use useTheme() or themed() so UI colors follow Appearance.',
        }],
      }],
    },
  },
  {
    ignores: ['dist/*'],
  },
]);
