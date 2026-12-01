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

- Any answer on the prompt's list counts. The fewer players who give it, the deeper it takes you: common 6 m, uncommon 10 m, rare 15 m, legendary 22 m, plus 1 m per streak step (up to +5 m). The tier compares an answer's share of picks with the most popular answer for that prompt.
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

## Phones

Below 720 px wide the game fits one screen with no scrolling: the sea on top, a tab per player, and one question panel. A rival's tab lights up when their question opens; tap it to answer theirs, and the panel returns to your own question afterwards. Typed questions use the same tab layout on every screen size so there is only ever one text box.

## Layout

- `server.js`: static file server, parties, and the authoritative game loop. Clients never see a correct answer until the question is resolved, and other players' questions are withheld until they open for stealing.
- `questions.js`: question generation.
- `public/`: the client. `game.js` draws the sea on a 320x180 canvas and builds the question panels.

Known limits: parties live in memory (a server restart ends them), and a player who disconnects has to rejoin as a new diver between rounds.
