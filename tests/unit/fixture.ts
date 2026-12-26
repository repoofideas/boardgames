/** A valid game, as it looks after reading the YAML: blank optional fields are null. */
export const validGame = () => ({
  title: 'Cascadia', titleKo: null, level: 2, bggId: null, bggWeight: null,
  players: [1, 2, 3, 4], andUp: false, minutes: { min: 30, max: 45 }, colour: 'green', askHost: false,
  photo: null, location: null,
  themeShort: { en: 'a', ko: 'b' }, theme: { en: 'a', ko: 'b' }, description: { en: 'a', ko: 'b' },
  whatYouDo: { en: 'a', ko: 'b' }, pickItIf: { en: 'a', ko: 'b' },
  video: { en: 'https://www.youtube.com/watch?v=w-r_TekunQI', ko: null },
});
