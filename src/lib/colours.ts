/** Box colours a game file can use. Text colours are chosen to stay readable. `panel` sits behind the picture. */
export const COLOURS = {
  sun: { background: '#f7bf2a', text: '#1c1b4d', panel: '#1c1b4d' },
  pink: { background: '#f6b3cd', text: '#1c1b4d', panel: '#6b2a6e' },
  green: { background: '#0c7a55', text: '#ffffff', panel: '#064a35' },
  tomato: { background: '#c93a21', text: '#ffffff', panel: '#7a1d10' },
  blue: { background: '#2b46c8', text: '#ffffff', panel: '#16267e' },
  plum: { background: '#6b2a6e', text: '#ffffff', panel: '#3b1240' },
} as const;

export type ColourName = keyof typeof COLOURS;
export const COLOUR_NAMES = Object.keys(COLOURS) as [ColourName, ...ColourName[]];
