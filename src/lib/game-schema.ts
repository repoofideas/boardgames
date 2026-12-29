import { z, type ZodType } from 'astro/zod';
import { ART_NAMES } from './art';
import { COLOUR_NAMES } from './colours';
import { MOODS, type PickGame } from './pick';

const line = z.string().trim().min(1, 'is empty');
const bothLanguages = z.strictObject({ en: line, ko: line });
/** Shown on the coloured boxes, where longer text would crowd a phone. */
const short = (max: number) => {
  const text = line.max(max, `is too long; keep it to ${max} characters`);
  return z.strictObject({ en: text, ko: text });
};
const youtube = z
  .string()
  .regex(/^https:\/\/(www\.youtube\.com\/watch\?v=|youtu\.be\/)[\w-]{11}/, 'must be a YouTube link starting with https://');
/** A field left blank in the YAML arrives as null. */
const optional = <T extends ZodType>(type: T) => type.nullish();

/** The shape of one game file. `photo` differs between the site build and tests. */
export const gameSchema = <T extends ZodType>(photo: T) =>
  z.strictObject({
    title: line,
    titleKo: optional(line),
    level: z.literal([1, 2, 3, 4]),
    bggId: optional(z.number().int().positive()),
    bggWeight: optional(z.number().min(1).max(5)),
    bggRating: optional(z.number().min(1).max(10)),
    players: z.array(z.number().int().positive()).min(1, 'needs at least one player count'),
    andUp: z.boolean().default(false),
    bestWith: optional(z.array(z.number().int().positive())),
    lessWith: optional(z.array(z.number().int().positive())),
    moods: optional(z.array(z.enum(MOODS))),
    minutes: z
      .strictObject({ min: z.number().int().positive(), max: z.number().int().positive() })
      .refine(m => m.min <= m.max, 'min must not be larger than max'),
    colour: z.enum(COLOUR_NAMES),
    art: optional(z.enum(ART_NAMES)),
    askHost: z.boolean().default(false),
    hostPick: z.boolean().default(false),
    photo: optional(photo),
    location: optional(bothLanguages),
    themeShort: short(40),
    theme: bothLanguages,
    description: short(90),
    whatYouDo: bothLanguages,
    pickItIf: bothLanguages,
    video: z.strictObject({ en: youtube, ko: optional(youtube) }),
  });

export type Game = z.output<ReturnType<typeof gameSchema<ZodType>>>;

export function toPickGame(id: string, game: Pick<Game, 'level' | 'bggWeight' | 'players' | 'andUp' | 'minutes' | 'askHost' | 'bestWith' | 'lessWith' | 'moods'>): PickGame {
  return {
    id,
    level: game.level,
    weight: game.bggWeight ?? null,
    players: game.players,
    andUp: game.andUp,
    maxMinutes: game.minutes.max,
    askHost: game.askHost,
    bestWith: game.bestWith ?? [],
    lessWith: game.lessWith ?? [],
    moods: game.moods ?? [],
  };
}
