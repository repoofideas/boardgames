# Board game guide

A small website that helps house guests choose a board game, in English and Korean.

Everything here, including photos, is public. Don't add anything you wouldn't show a stranger.

## Add a game

You can do all of this on github.com.

1. Open `src/content/games/_template.yaml`, click the copy button at the top right of the file, and go back to the `games` folder.
2. Click **Add file**, then **Create new file**. Name it after the game with small letters and dashes, ending in `.yaml`, such as `ticket-to-ride.yaml`.
3. Paste, then replace the example text with your game's details. Keep the quotation marks around sentences.
4. Click **Commit changes**. The site updates itself in a few minutes.

To change a game, open its file, click the pencil, edit, and commit.

### What each line means

| Line | What to write |
|---|---|
| `title` | The name on the box |
| `titleKo` | The Korean name. Can be blank. |
| `level` | `1` jump right in, `2` a small step up, `3` settle in for the evening, `4` best with you teaching |
| `bggId` | The number in the game's BoardGameGeek address. Can be blank. |
| `bggWeight` | The game's BoardGameGeek weight, from 1 to 5. Can be blank. |
| `bggRating` | The game's BoardGameGeek rating, from 1 to 10. Games at 8.0 or higher get a large picture. Can be blank. |
| `players` | Every number of players that works, such as `[2, 3, 4]` |
| `andUp` | `true` if any larger number works too, otherwise `false` |
| `bestWith` | Player counts it's best with, such as `[3, 4]`. The site suggests it more often to those groups. Can be left out. |
| `lessWith` | Player counts it allows but isn't good with. The site suggests it less often to those groups. Can be left out. |
| `minutes` | Shortest and longest playing time. Use the same number twice if there's only one. |
| `moods` | How it feels to play: `team` working together, `rivals` beating each other, `risk` luck and bluffing, `puzzle` thinking it through. List all that fit. |
| `colour` | The background of the drawing, for games without a photo or cover: `sun`, `pink`, `green`, `tomato`, `blue` or `plum` |
| `art` | The picture on the box: `meeple`, `cards`, `minds`, `hotdog`, `shoe`, `flag`, `dice`, `magnifier`, `tiles`, `rails`, `mountains`, `helmet`, `bomb`, `castle`, `plane`, `ring`, `kraken`, `planet`, `treehouse`, `cargo`, `skyline`, `chest`, `dragon`, `spire`, `globe`, `rocket`, `dunes`, `book`. Used only when a game has no photo and no cover. Can be blank. |
| `askHost` | `true` means the site never suggests it and tells guests to ask you first |
| `hostPick` | `true` puts a "Host's pick" sticker on the box. Can be left out. |
| `photo` | See "Add a photo". Can be blank. |
| `location` | Where the box is, such as `{ en: "Top shelf, on the left", ko: "맨 위 칸 왼쪽" }`. Can be blank. |
| `themeShort` | The setting in a few words, 40 characters at most |
| `theme` | The setting in a sentence or two |
| `description` | What the game is, in one short sentence, 90 characters at most |
| `whatYouDo` | What a player does on their turn |
| `pickItIf` | Who will enjoy it |
| `video` | A YouTube link for each language. Leave `ko` blank to show Korean guests the English video. |

The site picks games using `level`, `players`, `minutes`, `moods` and `askHost`, so those matter most.

## Add a photo

**Turn off location first.** Phone photos often record where they were taken, which would be your home.

- **iPhone:** in the photo picker, tap **Options** and turn **Location** off.
- **Android:** open the photo's details, and remove the location.

Then:

1. Open `src/content/games/photos`, click **Add file**, then **Upload files**. Use a simple name such as `ticket-to-ride.jpg`.
2. In the game's file, write `photo: ./photos/ticket-to-ride.jpg`.

Any size works. The site shrinks photos and turns them the right way up.

The site refuses photos that contain a location, but by then the file is already public on GitHub. Deleting it isn't enough, because GitHub keeps old versions. Ask Claude to remove it from the project's history.

## Check that it worked

Open the **Actions** tab. The newest line is your change.

- **Green tick:** the site is up to date. Reload it on your phone.
- **Red cross:** something in the file needs fixing. **The live site hasn't changed.** Click the line, then **build**, and look for the red text. It names the file and the problem:

| Message | What it means |
|---|---|
| `games → ticket-to-ride ... theme.ko: Required` | The Korean line under `theme` is missing |
| `ticket-to-ride.yaml failed to parse ... at line 18` | Something is wrong on or just above line 18, often a missing quotation mark |
| `is too long; keep it to 90 characters` | Shorten that line |
| `Could not find requested image` | The `photo` line and the photo's name don't match. Capital letters count. |
| `box.jpg contains the location` | See "Add a photo" |
| `No game can be suggested to 2 players` | Every game for that group size was removed or changed |

## On your own computer

Needs Node 22.23.4 or newer.

| Command | What it does |
|---|---|
| `npm install` | Sets everything up, once |
| `npm run dev` | Shows the site at `http://localhost:4321/boardgames/` while you edit |
| `npm test` | Checks the picking rules |
| `npm run build && npm run e2e` | Tests the whole site in phone-sized browsers (first run `npx playwright install chromium webkit`) |
| `npm run qr -- https://yourname.github.io/boardgames/` | Makes a printable QR code in the `qr` folder |
| `npm run bgg` | Fills in weights, best group sizes and covers from BoardGameGeek; see below |

## Fill in BoardGameGeek weights

1. Give each game its `bggId`.
2. On a Mac, save your token once in the Keychain: run `security add-generic-password -U -a "$USER" -s bgg-token -w`, then paste it when asked. On another computer, run `read -s BGG_TOKEN && export BGG_TOKEN` and paste it. Never save the token in a file here.
3. Run `npm run bgg`.

It changes only `bggWeight`, `bggRating`, `bestWith` and `lessWith`, and saves a small copy of each missing cover in `src/assets/covers`, named after the `bggId`. To stop using a cover, delete that file; to use your own photo instead, fill in `photo`. Cover art belongs to each game's publisher. If BoardGameGeek has different player counts or times, it lists them for you to decide. Check that the name it prints is the edition you own.

## Move to another host

The site is plain files. Run `SITE_URL=https://example.com BASE_PATH=/ npm run build` and upload the `dist` folder. Make a new QR code afterwards.
