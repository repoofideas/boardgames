# Where player counts and times come from

Checked December 2026. BoardGameGeek numbers will be compared with these once the access token arrives.

| Game | Players | Minutes | Source |
|---|---|---|---|
| Cascadia, with Landmarks | 1 to 6 | 30 to 45 | https://alderac.com/cascadia and the Landmarks rulebook, https://alderac.com/wp-content/uploads/2025/02/Cascadia_Landmarks_Rulebook.pdf (1 to 4 without Landmarks) |
| Flip 7 | 3 or more | 20 | Retail listing, https://www.target.com/p/-/A-94179127 |
| Wyrmspan | 1 to 5 | 90 | Publisher, https://store.stonemaiergames.com/products/wyrmspan |
| Pandemic Legacy: Season 1 | 2 to 4 | 45 to 60 | Publisher, https://zmangames.com/en/products/pandemic-legacy-season-1 and co-designer, https://leacock.com/pandemic-legacy |
| Wavelength card game | 2 to 6 or more | 15 | Publisher listing for Wavelength 1-10, https://www.cmyk.games/products/wavelength-1-10 |
| The Crew: Mission Deep Sea | 2 to 5 | 20 | https://www.boardgames.ca/the-crew-mission-deep-sea.html |
| Container | 3 to 5 | 45 to 90 | https://www.boardgamebliss.com/products/container-1 (another shop lists 90 to 120 for the deluxe edition) |
| The Search for Planet X | 1 to 4 | 60 to 75 | Publisher, https://renegadegamestudios.com/the-search-for-planet-x/ |
| Feed the Kraken | 5 to 11 | 45 to 90 | https://dicetower.com/board-game/271601 |
| Bomb Busters | 2 to 5 | 20 to 40 | Publisher, https://pegasus.de/en/bombbusters |
| Hot Streak | 2 to 9 | 20 | https://www.miniaturemarket.com/Hot-Streak/CMYHOTSTREAK00 |
| Magical Athlete | 2 to 6 | 30 | https://www.miniaturemarket.com/Magical-Athlete/CMYMAGICALATHELETE00 |
| Magical Athlete: Second Wind | 2 to 6 | 60 | https://store.asmodee.com/products/magical-athlete-second-wind |
| Horrified | 1 to 5 | 60 | Publisher, https://www.ravensburger.us/en-US/products/games/board-games/horrified-universal-monsters-60001836 |
| Arcs | 2 to 4 | 60 to 120 | https://www.asmodee.co.uk/products/led06000-arcs |
| Sky Team | 2 | 15 to 20 | https://asmodee.co.uk/products/csgsky-sky-team |
| Clue | 3 to 6 | 45 | Publisher (2013 edition), https://consumercare.hasbro.com/product/clue-game-2013-edition/9BCB9C5E-5056-9047-F505-6D1166C5961E and https://www.boardgamebliss.com/products/clue. **Depends on edition:** newer ones also allow 2. |
| Slay the Spire: The Board Game | 1 to 4 | 60 to 150 | Rulebook (60 to 90 per act) and https://coopboardgames.com/cooperative-board-game-reviews/slay-the-spire/ |
| Dune: Imperium – Uprising | 1 to 4, or 6 | 60 to 120 | https://meeplerules.com/en/games/dune-imperium-uprising (setup exists for 1 to 4 and 6 only) and https://asmodee.co.uk/products/dwd01015-dune-imperium-uprising |
| Clank! Catacombs | 2 to 4 | 45 to 90 | https://www.asmodee.co.uk/products/dwd02006-clank-catacombs |
| Rolling Heights | 2 to 4 | 45 to 60 | https://www.lib.uidaho.edu/games/items/games_0121.html. Playing alone needs separate rules from the publisher, so it is left out. |
| Arkham Horror: The Card Game | 1 to 2 | 60 to 120 | https://www.nobleknight.com/P/2147667987 (original 2016 set). **Depends on edition:** the 2021 and 2026 sets allow 1 to 4. |
| Yahtzee | 2 or more | 30 | Publisher, https://consumercare.hasbro.com/en-ca/product/yahtzee-classic/8F0B984E-6D40-1014-8BF0-9EFBF894F9D4 (players); https://en.wikipedia.org/wiki/Yahtzee (time) |
| Rummikub | 2 to 4 | 20 to 60 | Publisher instructions, https://cdn.shopify.com/s/files/1/1144/4282/files/Rummikub_Game_Instructions_PDF.pdf (players); shops list 20 to 60 minutes |
| The Lord of the Rings: Duel for Middle-earth | 2 | 30 to 45 | https://www.nobleknight.com/P/2148195704 |
| Everdell Duo | 1 to 2 | 30 to 45 | https://shop.asmodee.ca/en/stg2698en |
| Railroad Ink Challenge | 1 to 4 | 15 to 30 | https://www.boardgameoracle.com/en-NZ/boardgame/price/oIlI04-plq/railroad-ink-challenge-lush-green-edition |

## Weights

BoardGameGeek weights as shown on https://www.boardgamesbot.com on 27 December 2026, copied by hand while the BoardGameGeek token is pending. Some were rounded there to one decimal. `npm run bgg` will replace them with BoardGameGeek's own figures.

- Wavelength 1-10 and Magical Athlete: Second Wind had no weight yet.
- Railroad Ink Challenge uses the Lush Green figure (2.1); Shining Yellow is 2.0. Its `bggId` is blank until the edition is known.
- Arkham Horror uses the original 2016 set.
