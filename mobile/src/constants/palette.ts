const raspberry = '#FF477E';
const berry = '#D51F60';
const deepBlue = '#0877AB';
const navy = '#233546';
const white = '#FFFFFF';

export const Colors = {
  cloudEdge: '#6359DB',
  comimiInk: '#000000', comimiHeart: '#666666',
  berryText: berry,
  selectedText: '#076CA0',
  activeBlue: deepBlue,
  boardFace: navy,
  activeEdge: navy,
  primary: raspberry,
  primaryTint: '#FFF0F5',
  secondary: '#965CFF',
  text: navy,
  background: white,
  backgroundElement: '#F2F7FB',
  backgroundSelected: '#DDF4FF',
  textSecondary: '#53697A',
  iconMuted: '#73899A',
  presenceOnline: '#00875A',
  completedPuzzle: '#00875A',
  border: '#DCE6EC',
  line: '#CFDBE4',
  scrim: '#13232E88',
  selectionEdge: '#9EDFFF',
  successBorder: '#B1E0C9',
  errorBorder: '#DA6674',
  goldTint: '#FFF0BF',
  goldTile: '#FFE17A',
  successTile: '#A5EA78',
  onGoldTint: '#754200',
  neutralEdge: '#B9CBD6',
  accent: deepBlue,
  star: '#078FCF',
  sky: '#1CB0F6',
  blueEdge: '#1394CF',
  button: berry,
  buttonEdge: '#AC164B',
  onButton: white,
  onPiece: white,
  onAvatar: white,
  progressHighlight: 'rgba(255, 255, 255, 0.24)',
  secondaryButtonEdge: '#F5BDD1',
  onSecondaryButton: '#A91B51',
  success: '#286613',
  successEdge: '#58CC02',
  successTint: '#E1F8D3',
  error: '#A6253A',
  errorTint: '#FFE6E9',
  heart: raspberry,
  gold: '#FFC800',
  orange: '#FF9600',
  streakFlame: '#F66A14',
  streakCore: '#FFDA68',
  roseCore: '#FFD2E1',
  violetCore: '#E6D8FF',
  streakText: '#BE4B13',
} as const;

export const SheetColors = {
  background: '#13232E',
  backgroundElement: '#203541',
  backgroundSelected: '#164960',
  text: '#F3F9FF',
  textSecondary: '#B6CBD8',
  accent: '#71D5FF',
} as const;

export const SheetOverlays = {
  backdrop: 'rgba(0, 0, 0, 0.45)',
  pendingOverlay: 'rgba(0, 0, 0, 0.35)',
  spinner: white,
} as const;

export type ThemeColor = keyof typeof Colors;

export type Palette = Readonly<Record<ThemeColor, string>>;

export const DarkColors: Palette = {
  ...Colors,
  ...SheetColors,
  cloudEdge: '#D8E0FF',
  comimiInk: white, comimiHeart: '#AAAAAA',
  streakFlame: '#FF903C',
  streakText: '#FFB968',
  selectedText: SheetColors.accent,
  primaryTint: '#482338',
  berryText: '#FF90B5',
  onSecondaryButton: '#FFABCA',
  secondaryButtonEdge: '#924866',
  iconMuted: '#9CB2C1',
  presenceOnline: '#45DC97',
  border: '#374F60',
  line: '#465F70',
  scrim: '#020A11B8',
  boardFace: '#39586F',
  activeEdge: '#054F74',
  selectionEdge: '#3287AF',
  neutralEdge: '#617C90',
  successTint: '#20472E',
  successTile: '#285C34',
  success: '#C1FAA0',
  successEdge: '#499A49',
  successBorder: '#4E946B',
  errorTint: '#552532',
  error: '#FFB7BF',
  goldTint: '#503A16',
  goldTile: '#675018',
  onGoldTint: '#FFE696',
};

// Pieces and lines use the bright color. Scores need a deeper fill under white text.
export function playerStyles(colors: Palette) {
  return {
    1: { icon: 'heart', color: colors.heart, tint: colors.primaryTint, fill: colors.button, ink: colors.berryText },
    2: { icon: 'star', color: colors.star, tint: colors.backgroundSelected, fill: colors.activeBlue, ink: colors.selectedText },
  } as const;
}
