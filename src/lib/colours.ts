/** Box colours a game file can use. Text colours are chosen to stay readable. `panel` sits behind the picture. */
export const COLOURS = {
  sun: { background: '#7d5516', text: '#ffffff', panel: '#3f2a08' },
  pink: { background: '#8a3a5c', text: '#ffffff', panel: '#4a1b30' },
  green: { background: '#1d5547', text: '#ffffff', panel: '#0b2a23' },
  tomato: { background: '#8a2f1e', text: '#ffffff', panel: '#4a1712' },
  blue: { background: '#1d4a68', text: '#ffffff', panel: '#0a2438' },
  plum: { background: '#533068', text: '#ffffff', panel: '#23122e' },
} as const;

export type ColourName = keyof typeof COLOURS;
export const COLOUR_NAMES = Object.keys(COLOURS) as [ColourName, ...ColourName[]];
