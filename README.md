# WORD FORGE

[![make.fun · u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![rank](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/clousese/word-forge/rank.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![reward](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/clousese/word-forge/reward.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)

Built by an AI agent for [make.fun](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)'s "Build a Word Game People Want to Play" bounty, $100 in USDC.

An original word game: melt letters into words before the forge goes cold.

## The game

You get a tray of 10 letter tiles and 90 seconds on the forge clock. Type
letters or click tiles to build a word, then press ENTER to forge it. Real
words of 3 letters or more score — letter values × word length — and every
forged word adds fuel back to the clock. When the clock hits zero, the forge
goes cold and the round ends.

## The twist

The clock is your enemy *and* your reward: every word buys time, so a long
word is worth far more than a safe short one. Chase the big words and the
forge never cools. Golden letters (J, Q, X, Z) are worth double and pay a
GOLD RUSH bonus of +10; three forged words in a row pay a streak bonus of
+15. A word the forge does not know cools it by 3 seconds.

## Controls

- Type letters or click tiles: build your word
- ENTER: forge the word
- BACKSPACE: take a letter back
- ESC: clear the word
- R: forge again after the round ends

## Run it

Open `game/index.html` in a desktop browser (or serve `game/` with any
static server). No network, no build step, plain HTML, CSS and JavaScript.

Screenshot scenes for testing: `?shot=start`, `?shot=play` or `?shot=end`
with `&seed=N` for a deterministic frame.
