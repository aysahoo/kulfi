import assert from 'node:assert/strict';
import test from 'node:test';
import { Colors, DarkColors, playerStyles } from '../src/constants/palette.ts';

function luminance(hex) {
  const [r, g, b] = hex.slice(1).match(/../g).map(channel => {
    const value = parseInt(channel, 16) / 255;
    return value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function checkContrast(ink, surface, minimum, label) {
  const a = luminance(ink);
  const b = luminance(surface);
  const contrast = (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
  assert.ok(contrast >= minimum, `${label} has contrast ${contrast.toFixed(2)}, expected at least ${minimum}`);
}

for (const [mode, colors] of Object.entries({ light: Colors, dark: DarkColors })) {
  test(mode + ' text stays readable on controls and game tiles', () => {
    for (const [ink, surface] of [
      ['cloudEdge', 'background'], ['comimiInk', 'background'], ['comimiHeart', 'background'],
      ['textSecondary', 'backgroundElement'], ['textSecondary', 'primaryTint'],
      ['textSecondary', 'errorTint'], ['textSecondary', 'backgroundSelected'],
      ['success', 'successTint'], ['error', 'background'], ['text', 'border'],
      ['text', 'background'], ['textSecondary', 'background'], ['text', 'backgroundSelected'],
      ['berryText', 'primaryTint'], ['selectedText', 'backgroundSelected'], ['accent', 'background'], ['berryText', 'background'], ['onButton', 'button'],
      ['onButton', 'activeBlue'], ['onSecondaryButton', 'primaryTint'], ['error', 'errorTint'],
      ['success', 'successTile'], ['onGoldTint', 'goldTile'], ['textSecondary', 'border'],
      ['streakText', 'background'], ['text', 'successTint'], ['text', 'goldTint'],
    ]) {
      checkContrast(colors[ink], colors[surface], 4.5, `${ink} on ${surface}`);
    }
  });

  test(mode + ' focus, navigation, presence dots and streak icons remain visible', () => {
    for (const [ink, surface] of [
      ['accent', 'backgroundSelected'], ['accent', 'backgroundElement'],
      ['onAvatar', 'secondary'], ['secondary', 'background'],
      ['onButton', 'completedPuzzle'], ['presenceOnline', 'background'], ['iconMuted', 'background'], ['primary', 'background'], ['streakFlame', 'background'],
    ]) {
      checkContrast(colors[ink], colors[surface], 3, `${ink} on ${surface}`);
    }
  });

  test(mode + ' players share readable turn, score and piece colors', () => {
    const players = playerStyles(colors);
    assert.equal(players[1].icon, 'heart');
    assert.equal(players[1].ink, colors.berryText);
    assert.equal(players[2].icon, 'star');
    assert.equal(players[2].ink, colors.selectedText);
    for (const { icon, ink, tint, fill, color } of Object.values(players)) {
      checkContrast(ink, colors.background, 4.5, icon + ' turn');
      checkContrast(ink, tint, 4.5, icon + ' inactive score');
      checkContrast(colors.onButton, fill, 4.5, icon + ' active score');
      checkContrast(colors.onPiece, color, 3, icon + ' piece');
      checkContrast(color, colors.background, 3, icon + ' line');
    }
  });
}
