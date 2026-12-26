/** Box colours a game file can use. Text colours are chosen to stay readable. */
export const COLOURS = {
  sun: { background: '#f7bf2a', text: '#1c1b4d' },
  pink: { background: '#f6b3cd', text: '#1c1b4d' },
  green: { background: '#0c7a55', text: '#ffffff' },
  tomato: { background: '#c93a21', text: '#ffffff' },
  blue: { background: '#2b46c8', text: '#ffffff' },
  plum: { background: '#6b2a6e', text: '#ffffff' },
} as const;

export type ColourName = keyof typeof COLOURS;
export const COLOUR_NAMES = Object.keys(COLOURS) as [ColourName, ...ColourName[]];
