import assert from 'node:assert/strict';
import test from 'node:test';
import { Colors, DarkColors } from '../src/constants/palette.ts';

function luminance(hex) {
  const [r, g, b] = hex.slice(1).match(/../g).map(channel => {
    const value = parseInt(channel, 16) / 255;
    return value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

for (const [mode, colors] of Object.entries({ light: Colors, dark: DarkColors })) {
  test(mode + ' text stays readable on controls and game tiles', () => {
    for (const [ink, surface] of [
      ['text', 'background'], ['textSecondary', 'background'], ['text', 'backgroundSelected'],
      ['berryText', 'primaryTint'], ['selectedText', 'backgroundSelected'], ['accent', 'background'], ['berryText', 'background'], ['onButton', 'button'],
      ['onButton', 'activeBlue'], ['onSecondaryButton', 'primaryTint'], ['error', 'errorTint'],
      ['success', 'successTile'], ['onGoldTint', 'goldTile'], ['textSecondary', 'border'],
      ['text', 'successTint'], ['text', 'goldTint'],
    ]) {
      const a = luminance(colors[ink]);
      const b = luminance(colors[surface]);
      const contrast = (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
      assert.ok(contrast >= 4.5, `${ink} on ${surface} has contrast ${contrast}`);
    }
  });
}
