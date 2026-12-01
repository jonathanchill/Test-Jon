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

- Each player has their own multiple-choice question. A right answer is worth 10 m, plus 2 m per streak step (up to +10 m).
- For the first 6 seconds a question belongs to its owner. After that it is open: the owner can still answer, but so can everyone else. It expires at 13 seconds.
- A wrong answer from the owner locks them out and opens the question to the party for 5 seconds.
- A successful steal is worth 10 m to the thief and breaks the owner's streak. A wrong steal costs 5 m and locks you out of that question.
- Maths questions get harder every 50 m. Deepest diver when the clock runs out wins.

All of these numbers are constants at the top of `server.js`.

## Question packs

`questions.js` holds the packs: generated maths, a trivia bank, a mix of the two, and a French pack built from the flashcards in `../content/units` (offered only when that folder exists). To add trivia, append rows to `TRIVIA` as `[question, correct, wrong, wrong, wrong]`.

## Layout

- `server.js`: static file server, parties, and the authoritative game loop. Clients never see a correct answer until the question is resolved, and other players' questions are withheld until they open for stealing.
- `questions.js`: question generation.
- `public/`: the client. `game.js` draws the sea on a 320x180 canvas and builds the question panels.

Known limits: parties live in memory (a server restart ends them), and a player who disconnects has to rejoin as a new diver between rounds.
