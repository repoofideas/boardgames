/**
 * Small pictures for the box sides. Drawn for this site, on a 120 by 120 grid.
 * Each hints at a game's setting; none copies a game's own artwork.
 */
const C = '#fff3d6'; // cream
const S = '#f7bf2a'; // sun
const T = '#ea5a3d'; // tomato
const G = '#3dbb8a'; // green
const B = '#8dbcff'; // sky
const K = '#f6b3cd'; // pink
const I = '#1c1b4d'; // ink

const num = (x: number, y: number, size: number, fill: string, text: string) =>
  `<text x="${x}" y="${y}" font-size="${size}" font-weight="900" text-anchor="middle" fill="${fill}">${text}</text>`;
const line = (d: string, colour: string, width = 5) =>
  `<path d="${d}" fill="none" stroke="${colour}" stroke-width="${width}" stroke-linecap="round" stroke-linejoin="round"/>`;
const dot = (x: number, y: number, r: number, fill: string) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}"/>`;
const box = (x: number, y: number, w: number, h: number, fill: string, r = 0, more = '') =>
  `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${fill}" ${more}/>`;
const shape = (d: string, fill: string) => `<path d="${d}" fill="${fill}"/>`;
const stars = (...at: [number, number][]) => at.map(([x, y]) => dot(x, y, 2.2, C)).join('');

export const ART = {
  meeple: shape('M60 14c11 0 18 8 18 18 0 5-2 9-4 12 14 4 30 10 34 18 3 7-1 13-8 13H84c2 12 10 22 14 30 2 5-1 9-6 9H70c-4 0-5-14-10-14s-6 14-10 14H28c-5 0-8-4-6-9 4-8 12-18 14-30H20c-7 0-11-6-8-13 4-8 20-14 34-18-2-3-4-7-4-12 0-10 7-18 18-18z', S),
  cards:
    box(22, 32, 44, 62, T, 6, 'transform="rotate(-18 44 63)"') + box(56, 32, 44, 62, B, 6, 'transform="rotate(18 78 63)"') +
    box(37, 24, 46, 66, C, 6) + num(60, 73, 46, T, '7'),
  minds:
    dot(30, 72, 20, K) + shape('M14 112c0-14 7-22 16-22s16 8 16 22z', K) + dot(90, 72, 20, S) + shape('M74 112c0-14 7-22 16-22s16 8 16 22z', S) +
    line('M30 40a42 42 0 0 1 60 0', C) + line('M42 30a30 30 0 0 1 36 0', C, 4) + line('M50 18a16 16 0 0 1 20 0', C, 4) +
    dot(36, 70, 3, I) + dot(84, 70, 3, I) + line('M34 80q5 3 9-1M86 80q-5 3-9-1', I, 3),
  hotdog:
    line('M48 86L36 108M70 88l14 18', C, 6) + line('M34 60L14 48M86 56l20 10', C, 6) +
    box(34, 16, 52, 76, S, 26) + box(42, 6, 36, 92, T, 18) + line('M60 16q-9 6 0 12t0 12', C, 4) +
    dot(52, 56, 4, I) + dot(68, 56, 4, I) + shape('M50 66h20a10 10 0 0 1-20 0z', I),
  shoe:
    shape('M14 62h32l14 14c8 8 20 9 34 12 8 2 12 7 12 14H14z', T) + box(12, 98, 96, 10, C, 5) + line('M54 72l8-7M63 80l8-8', C, 4) +
    shape('M30 58C22 44 24 28 36 14c1 9 5 13 11 15-3 5-1 9 5 11-3 5-3 8 0 12-6 6-14 8-22 6z', S),
  flag:
    line('M34 20v92', C, 6) + box(38, 20, 60, 44, C) +
    [0, 1, 2, 3].flatMap(x => [0, 1, 2].filter(y => (x + y) % 2 === 0).map(y => box(38 + x * 15, 20 + y * 14.7, 15, 14.7, I))).join('') +
    line('M50 82h42a9 9 0 1 0-9-9M56 96h50M50 110h30', S, 5),
  dice:
    box(14, 42, 52, 52, C, 11, 'transform="rotate(-12 40 68)"') + box(60, 24, 46, 46, T, 10, 'transform="rotate(14 83 47)"') +
    dot(28, 58, 5, I) + dot(52, 78, 5, I) + dot(40, 68, 5, I) + dot(48, 53, 5, I) + dot(32, 83, 5, I) + dot(75, 34, 4.5, C) + dot(83, 47, 4.5, C) + dot(91, 60, 4.5, C),
  magnifier:
    line('M78 78l26 28', S, 13) + dot(52, 50, 38, S) + dot(52, 50, 29, C) +
    line('M52 34a16 16 0 0 1 16 16v6M36 58v-8a16 16 0 0 1 6-12M44 66V50a8 8 0 0 1 16 0v14M52 50v20', I, 3.5),
  tiles:
    box(8, 44, 34, 48, C, 5, 'transform="rotate(-8 25 68)"') + box(43, 32, 34, 48, C, 5) + box(78, 44, 34, 48, C, 5, 'transform="rotate(8 95 68)"') +
    num(25, 78, 27, T, '7') + num(60, 66, 27, '#2b46c8', '8') + num(95, 78, 27, '#0c7a55', '9') + box(6, 96, 108, 9, S, 4),
  rails:
    line('M-6 92C30 92 34 34 126 30', C, 30) + line('M-6 92C30 92 34 34 126 30', I, 3).replace('/>', ' stroke-dasharray="9 9"/>') +
    line('M74 -6V126M94 -6V126', S, 5) + line('M67 8h34M67 26h34M67 44h34M67 62h34M67 80h34M67 98h34M67 114h34', S, 5),
  mountains:
    dot(88, 32, 14, S) + shape('M-4 96L36 34l22 34 14-18 52 46z', B) + shape('M36 34l11 17-7 5-6-4-7 3z', C) + box(-4, 94, 128, 30, G) +
    shape('M24 58l14 24h-7l11 18H6l11-18h-7z', '#0b5f43') + shape('M92 66l12 20h-6l9 15H77l9-15h-6z', '#0b5f43') + line('M40 114q12-9 24 0t24 0', C, 4),
  helmet:
    box(24, 90, 72, 18, S, 8) + dot(60, 54, 38, S) + dot(60, 54, 25, I) + dot(60, 54, 19, B) + line('M50 46q5-6 11-6', C, 4) +
    box(14, 44, 12, 20, T, 4) + box(94, 44, 12, 20, T, 4) + dot(32, 99, 3, I) + dot(60, 99, 3, I) + dot(88, 99, 3, I) + dot(104, 24, 5, C) + dot(112, 10, 3, C),
  bomb:
    dot(52, 70, 36, I) + box(66, 28, 20, 16, I, 3, 'transform="rotate(38 76 36)"') + line('M82 32q10-16 22-8', C, 4) +
    shape('M104 8l4 10 10 1-8 7 3 10-9-6-9 6 3-10-8-7 10-1z', S) + line('M24 60h22l8 12h32', T, 5) + line('M20 76h30l8 10h22', B, 5) + line('M36 46q8-6 16-5', C, 4),
  castle:
    dot(72, 46, 34, C) + shape('M14 116V70h8v8h8v-8h8v8h8V48l12-18 12 18v30h8v-8h8v8h8v-8h8v46z', I) + box(54, 56, 8, 12, S, 4) + box(26, 90, 7, 11, S, 3) + box(84, 90, 7, 11, S, 3) +
    shape('M96 22c-5-7-10-6-14-3 1-4-1-7-3-9 0 4-3 5-3 5s-3-1-3-5c-2 2-4 5-3 9-4-3-9-4-14 3 6-1 9 1 10 5 4-2 7 0 10 4 3-4 6-6 10-4 1-4 4-6 10-5z', I),
  plane:
    `<g transform="rotate(-24 60 60)">${shape('M8 60c0-7 8-11 18-11h64c14 0 24 6 24 11s-10 11-24 11H26C16 71 8 67 8 60z', C)}${shape('M50 64h24L52 104H40z', S)}${shape('M54 50h18L58 22H48z', S)}${shape('M10 58L4 34h12l16 17z', T)}${shape('M96 51c8 1 14 4 17 7H98z', I)}${[46, 58, 70, 82].map(x => dot(x, 57, 2.6, I)).join('')}</g>` +
    line('M10 106h26M92 112h20', B, 5),
  ring:
    shape('M-4 116L42 56l12 8 10-10 60 62z', I) + shape('M42 56l12 8 10-10 8 8-9 9-8-5-9 7-10-8z', T) +
    `<ellipse cx="60" cy="40" rx="34" ry="28" fill="none" stroke="${S}" stroke-width="12"/>` + line('M34 30q8-12 22-13', C, 3),
  kraken:
    shape('M30 58h60l-10 22H40z', C) + line('M60 58V16', C, 5) + shape('M64 18l24 32H64z', C) + shape('M56 24L38 50h18z', S) + box(-4, 84, 128, 40, '#8dbcff') +
    line('M18 112C2 92 10 62 22 62c9 0 8 13 0 12', T, 10) + line('M102 112c16-20 8-56-4-58-9-1-9 12-1 13', T, 10) + line('M40 98q10-8 20 0t20 0', C, 4),
  planet:
    stars([16, 20], [100, 18], [22, 100], [106, 92], [52, 10]) + dot(60, 60, 28, T) + shape('M34 50q26 10 53-1l1 8q-28 11-56 2z', S) +
    `<path d="M33 72C14 82 8 90 12 94c8 7 40-6 64-24s38-36 32-42c-4-4-14-1-25 5" fill="none" stroke="${C}" stroke-width="5" stroke-linecap="round"/>`,
  treehouse:
    box(48, 66, 24, 48, '#a0582f') + dot(60, 40, 32, G) + dot(32, 56, 20, G) + dot(88, 56, 20, G) + shape('M52 114V96a8 8 0 0 1 16 0v18z', I) + dot(60, 80, 5, S) +
    dot(40, 48, 4, T) + dot(76, 34, 4, T) + dot(58, 24, 4, T) + dot(88, 60, 4, T) + line('M22 114h76', S, 5),
  cargo:
    box(26, 50, 22, 16, S, 1) + box(50, 50, 22, 16, T, 1) + box(38, 32, 22, 16, G, 1) + box(62, 32, 22, 16, C, 1) + box(50, 14, 22, 16, K, 1) + box(78, 44, 18, 26, C, 2) + box(82, 50, 10, 6, I) +
    shape('M8 70h104L98 98H22z', C) + shape('M15 84h90l-7 14H22z', T) + line('M4 106q9-8 18 0t18 0 18 0 18 0 18 0 18 0', B, 6),
  skyline:
    box(10, 58, 26, 58, S) + box(40, 34, 28, 82, C) + shape('M40 34l14-22 14 22z', T) + box(72, 50, 34, 66, K) +
    [48, 62, 76, 90].map(y => box(46, y, 6, 7, I) + box(56, y, 6, 7, I)).join('') + [68, 82, 96].map(y => box(15, y, 6, 7, I) + box(25, y, 6, 7, I)).join('') +
    [60, 74, 88].map(y => box(78, y, 6, 7, I) + box(92, y, 6, 7, I)).join(''),
  chest:
    dot(42, 44, 11, S) + dot(62, 36, 12, S) + dot(80, 46, 10, S) + shape('M60 40l10-10 10 10-10 14z', B) + box(16, 56, 88, 50, '#a0582f', 5) + box(16, 56, 88, 11, C, 3) +
    box(28, 56, 9, 50, C) + box(83, 56, 9, 50, C) + box(51, 60, 18, 21, S, 4) + dot(60, 69, 3.5, I) + stars([24, 24], [98, 24], [60, 12]),
  dragon:
    shape('M20 108c-6-34 8-62 34-72L46 10l24 20 24-12-8 24c12 8 20 18 22 28l-26 10c-10 2-16 8-14 28z', G) + dot(78, 50, 6, S) + dot(79, 50, 2.6, I) + dot(102, 66, 2.5, I) +
    shape('M22 78l-16-6 14-10zM30 54L16 44l18-4z', S) + line('M84 74l20-6', I, 3) + shape('M88 73l4 8 4-10z', C),
  spire:
    stars([18, 22], [104, 40], [100, 14]) + shape('M60 4l14 34H46z', T) + shape('M46 38h28l8 78H38z', C) + box(55, 46, 10, 14, I, 5) + box(54, 76, 12, 15, I, 6) + line('M43 66h34M40 98h40', S, 5) +
    line('M8 72h24M88 88h26M12 84h12', K, 6),
  globe:
    dot(58, 62, 40, B) + shape('M30 44q14-14 26-8t2 16-16 8-4 16-14-8 6-24zM70 62q14-6 20 4t-8 22-16-4 4-22z', G) +
    line('M88 28l-8 8M88 28V14M88 28h16M88 28l10-11M88 28l11 10M88 28L77 18', T, 4) + dot(88, 28, 9, T) + dot(24, 92, 6, T) + line('M24 92V80M24 92H12M24 92l9 9', T, 3),
  rocket:
    stars([18, 26], [98, 90], [22, 70]) + line('M8 104A84 84 0 0 1 104 8', S, 4) +
    `<g transform="rotate(45 62 60)">${shape('M62 10c14 12 18 30 16 54H46c-2-24 2-42 16-54z', C)}${shape('M46 48L30 72l16-4zM78 48l16 24-16-4z', T)}${dot(62, 40, 7, I)}${shape('M52 68h20l-10 26z', S)}</g>`,
  dunes:
    dot(30, 28, 13, C) + dot(54, 18, 6, C) + shape('M66 104V60c0-15 10-24 22-24s22 9 22 24v44z', '#a0582f') + dot(88, 56, 15, I) +
    shape('M75 48l9 6-9 3zM101 48l-9 6 9 3zM82 70l5-9 5 9z', C) + line('M68 80h40M68 92h40', S, 3) + shape('M-4 88q34-22 66 2t62 0v34H-4z', S) + shape('M-4 104q30-12 60 2t68-4v22H-4z', T),
  book:
    line('M14 40Q2 24 16 12M106 40q12-16-2-28M30 34Q22 18 34 8M90 34q8-16-4-26', G, 6) + shape('M60 50Q36 36 8 44v60q28-8 52 6 24-14 52-6V44Q84 36 60 50z', C) + line('M60 50v58', I, 3) +
    shape('M28 76q32-28 64 0-32 28-64 0z', G) + dot(60, 76, 11, S) + shape('M60 66q5 10 0 20-5-10 0-20z', I),
} as const;

export type ArtName = keyof typeof ART;
export const ART_NAMES = Object.keys(ART) as [ArtName, ...ArtName[]];
