# Board game guide for house guests: design

Status: draft, waiting for the host's approval.
Items marked **(my call)** were chosen by Claude, not by the host.

## Why this exists

The host normally picks games for guests in person: asks how familiar they are with board games and how long they want to play, then recommends something. When the host is busy or cooking, guests who know nothing about board games have nobody to ask. This website stands in for the host on the guests' own phones.

It works if a group of newcomers can go from "what should we play?" to the right box on the table, and start learning it, without interrupting the host.

## Goals

- Recommend a few suitable games from three quick questions.
- Teach newcomers what BoardGameGeek (BGG) "weight" means as they go.
- Give every game a friendly page: theme, player count, time, weight, what you do, who it suits, where it is, how to learn it.
- Work fully in English and Korean.
- Let the host add a game by hand.

## Not included

- Accounts, logins, ratings, reservations, play tracking or an admin screen.
- Live calls to BGG or any other service while guests use the site.
- Full rules text. Rules are taught by linked videos.

## What would make it a failure

- It feels like a database to search instead of a host helping you choose.
- It recommends a game that doesn't work for the number of people playing.
- It uses hobby jargon without explaining it.
- A newcomer group is sent to a very hard game with no warning.

## The guest's path

Mockups the host has seen: `.superpowers/brainstorm/80737-1798301107/content/guest-flow-v2.html`. The host asked for the changes in version 2 and has raised no objection to the look since.

### 1. Arrive

Guests scan a QR code and the site opens in the browser. It starts in Korean if the phone's language is Korean, otherwise English **(my call)**. An English / 한국어 switch is at the top of every screen. The choice is remembered on that phone.

### 2. Questions (one screen)

**Played as a small game:** guests see one question at a time. A tap answers it and hops a player piece along a track; guests can tap an earlier space to change an answer. Above the track is the host's table, which fills up as they answer: one piece per guest, more boxes for more experience, a clock for the time. The button rolls a die across the table, then opens the suggestions.

| Question | Answers (English) | Answers (Korean) |
|---|---|---|
| How many of you are playing? / 몇 명이서 하세요? | 1, 2, 3, 4, 5, 6, 7+ | same |
| What have you played before? / 어떤 게임을 해보셨어요? | Monopoly, Uno, that sort of thing | 모노폴리, 우노 정도요 |
| | A few newer ones, like Catan | 카탄 같은 게임도 몇 번 해봤어요 |
| | Lots, bring on the big boxes | 많이 해봤어요. 큰 박스로 주세요 |
| What are you in the mood for? / 어떤 게임이 끌리세요? | Working as a team, Beating each other, Luck and bluffing, Solving a puzzle, Surprise us | 한 팀으로 힘 합치기, 서로 겨루기, 운과 배짱, 차분히 머리 쓰기, 아무거나 좋아요 |
| How long do you want to play? / 얼마나 놀다 가실래요? | Half an hour | 30분 정도 |
| | About an hour | 1시간 정도 |
| | 1+ hours | 1시간 이상 |

Nothing is preselected **(my call)**. The "Show us some games / 게임 추천받기" button is enabled once every visible question is answered.

**"1+ hours" adds a fifth question** and a fifth space on the track:

- "How should the evening go? / 오늘 밤은 어떻게 놀까요?"
- "A warm-up, then a big one" / "가볍게 몸 풀고, 큰 게임 하나"
- "Straight to one big game" / "바로 큰 게임 하나"

The host asked for this choice; the wording is **my call**. Switching to a shorter time hides the question and clears its answer.

### 3. Suggestions

**The look:** like an art magazine (the host pointed to pinupmagazine.org). Black type on white, a large title from edge to edge, one bright blue, and the covers as the only other colour. Every cover shows its BGG weight and rating. Lists are ordered by weight; games rated 8.0 or higher get a large picture and the others go two to a row (the host's choice), each standing on a line that is thicker for heavier games. The heading greets the group by size, such as "Four of you? The perfect table".

**"You pick for us"** lets a spotlight hop between the games, moves the chosen one to the top and announces "Tonight you're playing …!" On a long visit it chooses a pair. It never picks the same one twice in a row.

**Host's pick:** games marked `hostPick` wear a sticker.

**Best group size:** BoardGameGeek voters say which player counts each game is best with, and which it isn't good with. The first come up more often for groups of that size, the second less often. Neither rules a game out.

**Mood** picks among the games that already fit the group, time and experience. With fewer than two matches, other games fill the list and a note says so. Older links without a mood mean "Surprise us".

**Half an hour, or about an hour:** up to four games as a stack of box spines, easiest at the top. Thicker boxes are heavier games. Each box has a small picture drawn for this site that hints at the setting, a visible lid edge, and symbols beside players and time. Games without a photo show the same picture on their page. Each box shows the title, a one-line theme, a one-line description, player count and time.

**One big game:** up to three big games in the same stack.

**A warm-up, then a big one:** one plan made of two boxes, labelled "Start with / 먼저" and "Then / 그다음", with the total time. A "Show another pair / 다른 조합 보기" button swaps in the next pair and loops at the end; it is hidden if there is only one pair.

Every version has "Browse all games / 게임 모두 보기" (showing the count) and "Change answers / 다시 고르기", which returns with the answers still filled in.

### 4. Game page

In order: photo of the box, title, short description, theme, players and time, weight, what you do on a turn, pick it if, where it is, how-to-play video.

- **Titles** are in English so they match the boxes. A Korean title is shown beside it, in Korean mode, when the game has one. Known so far: Magical Athlete is 야단법석 달리기.
- **Weight** shows the BGG score out of 5, a bar, and a plain sentence: "Weight is how much thinking a game asks for. Uno sits near 1." plus a line for the game's level.
- **Video** uses the guest's language. If there is no Korean video, Korean guests see the English one, labelled "영어 영상". Links are in `docs/how-to-play-videos.md`. They open on YouTube, not inside the page **(my call)**.
- **Level 4 games** carry a "Best with the host teaching / 집주인이 알려주면 더 좋아요" label, everywhere they appear.
- **Pandemic Legacy: Season 1** carries "Ask the host first / 먼저 집주인에게 물어보세요", because playing changes it permanently.
- The location line is hidden when a game has no location filled in.
- With no photo, a coloured panel with the game's title is shown.

### 5. Browse all

All games as the same box spines, easiest first. No search or filters at this size **(my call)**.

## How games are picked

Each game has a **level** set by the host. The BGG weight is displayed and sets the order of every list, but never changes the level. Games without a weight are placed among typical games of their level.

| Level | Games |
|---|---|
| 1. Jump right in | Flip 7, Wavelength card game, Hot Streak, Magical Athlete, Magical Athlete: Second Wind, Yahtzee, Clue, Rummikub, Railroad Ink Challenge |
| 2. A small step up | Cascadia, The Crew: Mission Deep Sea, Bomb Busters, Horrified, Sky Team, The Lord of the Rings: Duel for Middle-earth, Feed the Kraken, The Search for Planet X |
| 3. Settle in for the evening | Rolling Heights, Clank! Catacombs, Wyrmspan, Slay the Spire, Pandemic Legacy: Season 1, Everdell Duo, Container |
| 4. Best with the host teaching | Arcs, Dune: Imperium – Uprising, Arkham Horror: The Card Game |

The host approved these groupings. The selection rules below are **my call**:

1. **Never** suggest a game outside its supported player counts. "7+" means the game must allow at least 7. Counts can have gaps. The host lists Dune: Imperium – Uprising as 2 to 4.
2. **Never** suggest an "ask the host first" game. It appears only in Browse all.
3. Match level to experience, and time to the game's maximum listed playing time:

| Experience | Half an hour (up to 30 min) or about an hour (up to 60 min) | The big game of an evening |
|---|---|---|
| Monopoly, Uno | levels 1 and 2 | level 3, else 2 |
| A few newer ones | levels 1, 2 and 3 | level 3, else 2 |
| Lots | levels 2, 3 and 4, else 1 | level 4, then 3, else 2 |

4. For an evening, big games have no time limit. If no game of levels 2 to 4 fits the group, use level 1. "Then" means fill remaining places from that level; "else" means use it only when there would otherwise be nothing.
5. The warm-up is a level 1 game of up to 30 minutes, and never the same game as the big one.
6. If more games qualify than there is room for, vary the choice between visits, but keep it fixed while a guest moves around so the list doesn't change when they go back.
7. If nothing fits the time, show the shortest games that fit the group size and experience, with "These run a little longer / 조금 더 걸리는 게임이에요". If experience is what leaves nothing, relax that next. Group size is never relaxed.
8. If no warm-up fits, show the big game alone.

## Look

Follow the version 2 mockup: a blue question screen, colourful box spines, box thickness for weight, Gabarito for English and Noto Sans KR for Korean. Fonts are served from the site itself **(my call)**. Text must be readable on every spine colour, everything must work by keyboard and screen reader, and motion must respect the phone's reduced-motion setting. Design for phones first; on wider screens, centre the same layout.

Korean text uses a friendly 해요 style and is written as Korean, not translated line by line.

## How it's built

The host chose a website, and adding games by hand. The rest is **my call**:

- **Astro, building plain static pages.** No server or database.
- **One text file per game** in one folder, holding every field in both languages. The host adds games on GitHub in the browser (host's decision): copy the template, fill it in, upload a photo straight from a phone, and save. The site then updates itself. The build resizes photos and strips their location data. A README written for a non-programmer explains each field, with a filled-in example.
- **The build checks every file** and names the file and field if something is missing or impossible, such as a minimum time above the maximum. A game with no Korean video, Korean title, location, photo or BGG weight is still valid. If a check fails, the live site stays as it was, and the README shows where to read the error on GitHub.
- **The picking rules are plain functions, separate from the pages,** with automated tests that cover every combination of answers.
- **Hosting:** GitHub only, using GitHub Pages (host's decision, "for now"). The repository is public, because free GitHub Pages requires it, so nothing private may be committed. The site must work from a sub-path such as `/boardgames/`, and moving to another static host later should need only a settings change. The host creates the GitHub account before launch.
- **Privacy:** no tracking. Every page asks search engines not to list it with a `noindex` tag (a `robots.txt` file does not work from a sub-path), but anyone with the link can open it.
- **QR code:** a printable image made once the final address is known.

### Fields for each game

English title, Korean title (optional), level, BGG weight (optional), supported player counts (a list, so gaps are possible, with an optional "and up"), minimum and maximum minutes, theme (one line and full), short description, what you do, pick it if, location (optional), photo (optional), English video, Korean video (optional), ask-the-host-first flag, spine colour. Every piece of guest-facing text is in both languages.

## Content still to come

- **BGG numbers:** the host has applied for a BGG access token. When it arrives, use it once from the host's computer to fetch weight, players and time, then save them in the game files. The token must never be saved in the project. Until then, player counts and times come from publishers' pages or rulebooks, and the weight section still appears and explains weight, but shows the game's level in words with no number or bar.
- **When BGG disagrees** with the players or times already saved, the fetch lists the differences for the host to decide and changes nothing by itself. Only the weight is filled in automatically **(my call)**.
- **BGG credit:** once BGG data is used, the site needs a linked "Powered by BGG" logo and a credit. Confirm against BGG's current terms.
- **Photos:** the host takes one of each box. Until then, and by the host's choice on 29 December 2026, the site shows BGG's cover, copied with `npm run bgg`. The artwork belongs to the publishers, so covers can be removed one by one.
- **Locations:** supplied by the host.
- **Descriptions:** Claude drafts both languages for all 27 games; the host reviews them.
- **Cascadia: Landmarks** is mentioned on the Cascadia page, not listed as its own game.

## Launch

The site can go live without BGG weights, photos or shelf locations; each can be added later **(my call)**. It cannot go live until the host has reviewed the descriptions in both languages.

## Done means

- Every combination of answers gives at least one game that fits the group size.
- All 27 games have complete pages in both languages.
- The site works on a current iPhone and a current Android phone.
- The host can add a 28th game using only the README.
