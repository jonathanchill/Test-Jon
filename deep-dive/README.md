# Deep Dive

A party quiz game with pixel-art diving. Up to 5 players join a party with a 4-letter code, everyone answers their own questions to dive deeper, and anyone can steal a question its owner is slow on.

## Run it

Needs Node 20 or newer.

```bash
cd deep-dive
npm install
npm start
```

Then open http://localhost:3000. One player starts a party and shares the code or the invite link; the others join. Set `PORT` to use another port.

Because the game needs a live server (WebSockets), it cannot run on GitHub Pages like the French app in the repo root. To play with people outside your network, deploy this folder to any Node host (Render, Railway, Fly.io, a VPS) with `npm start` as the start command.

## Rules

The default pack is **Rare answers**: each prompt is open ("Name a noble gas") and you type anything that fits.

- Any answer on the prompt's list counts. The fewer players who give it, the deeper it takes you: common 8 m, uncommon 13 m, rare 19 m, legendary 28 m, plus 1 m per streak step (up to +5 m). The tier compares an answer's share of picks with the most popular answer for that prompt.
- Small typos are forgiven, and so are case, accents, punctuation and a leading "the".
- An answer that is not on the list costs your streak, and you can try again until the timer runs out.
- For the first 10 seconds a question belongs to its owner. After that it is open until it expires at 20 seconds: the owner can still answer, but so can everyone else.
- A steal is scored by rarity too and breaks the owner's streak. A wrong steal costs 5 m and locks you out of that question.
- Deepest diver when the clock runs out wins.

The multiple-choice packs (maths, trivia, French) work the same way with shorter timers (6 seconds alone, 13 in total), a flat 10 m per answer plus streak, and a wrong answer from the owner opens the question to the party at once. Maths gets harder every 50 m.

All of these numbers are constants at the top of `server.js` and in `TIERS` in `questions.js`.

## Where rarity comes from

Each answer in `RARITY_BANK` (`questions.js`) starts with a seed: our guess at how many players in a hundred would give it. Every accepted answer in a real game adds one to that answer's count, so rarity drifts towards what players actually say. The crowd counts are saved in `data/rarity.json` (not committed) and survive restarts as long as that file does.

Answers that were not on the list are collected in the same file under `suggestions`, with how often each was tried. They are not accepted automatically, because wrong answers are also popular. Review them now and then and add the good ones to `RARITY_BANK` as `'Answer:seed|alias|alias'`.

## Other question packs

`questions.js` also holds generated maths, a trivia bank, a mix of the two, and a French pack built from the flashcards in `../content/units` (offered only when that folder exists). To add trivia, append rows to `TRIVIA` as `[question, correct, wrong, wrong, wrong]`.

## The dive

The sea fills the whole window and the question panel floats over it, on phones and desktops alike. Each player has a tab; a rival's tab lights up when their question opens, and tapping it lets you answer theirs.

- **The way down:** open ocean first (Sunlit Shallows, Twilight Reef from 80 m, Midnight Waters from 180 m) with mountain ranges and little castles in the distance. At 260 m you reach the sea floor, where a drowned castle and a lit sunken city stand beside a cave mouth. Below that the dive continues through winding caves (Sea Caves, Crystal Depths from 400 m, The Endless Deep from 560 m) that never end. Below about 130 m it gets dark and every diver carries a lamp.
- **Discoveries:** fourteen landmarks, from the Coral Garden at 40 m to The Leviathan at 520 m. The results screen lists the ones you reached.
- **Treasure:** chests are scattered all the way down. Tap or click one when it is on screen for +5 m (golden chests +10 m, the Lost Treasure at 280 m +20 m). Each player can open each chest once.
- **Music:** an original chiptune theme, synthesised in the browser (no audio files), starts when you create or join a party. The ♪ button in the top right, or the M key, mutes all sound; the choice is remembered.
- **Personal best:** your deepest dive per pack and round length is kept in the browser and drawn as a line to beat.
- **Bot rivals:** the host can add up to three bots in the lobby (one by default), so the stealing works when you play alone. Bots answer like the crowd, sometimes dither so you can steal from them, and sometimes steal from you. Their answers do not count towards the crowd rarity data.

## Layout

- `server.js`: static file server, parties, and the authoritative game loop. Clients never see a correct answer until the question is resolved, and other players' questions are withheld until they open for stealing.
- `questions.js`: question generation.
- `public/`: the client. `game.js` draws the sea on a 320x180 canvas and builds the question panels.

Known limits: parties live in memory (a server restart ends them), and a player who disconnects has to rejoin as a new diver between rounds.
