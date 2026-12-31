# Rock Paper Scissors

Play the classic hand game against the computer. Built with HTML5, CSS3 and vanilla JavaScript (no frameworks or libraries).

## Live links

- Netlify: _add after deploying_
- Vercel: _add after deploying_

## Team

| Name | Roll no. | Responsibilities |
|------|----------|------------------|
|      |          |                  |
|      |          |                  |

## Features

- Easy, Medium and Hard difficulty
- Best of 3, 5 or 7 (draws are replayed)
- Three-count reveal; the result is decided before the animation starts
- Round log, with the AI's reasoning in Hard mode
- Statistics page with reset
- Keyboard play (R / P / S, then Enter), sound toggle, screen-reader announcements

## Screenshots

![Play screen on mobile](./assets/images/play-mobile.png)
![Statistics page](./assets/images/stats-desktop.png)

## How to run

Extract the zip, then double-click `index.html`. No server or install is needed.

Run the tests (needs Node.js) with `node tests/run-tests.js`.

## How the AI works

| Level | Strategy |
|-------|----------|
| Easy | Random |
| Medium | 70% random, 30% counters your most frequent move |
| Hard | Looks up what you did after your last 3 moves (then last 2) before, and counters it. Random if neither pattern has been seen. |

The Hard AI remembers your last 200 moves, across matches, until you reset statistics. Against a truly random player it can only win about a third of rounds.

## Project structure

```
index.html            play and match-end screens
pages/stats.html      statistics
css/                  style.css, responsive.css
js/app.js             entry point and events
js/game.js            rules and match scoring
js/ai.js              computer player
js/storage.js         localStorage helpers
js/ui.js              DOM rendering
js/sound.js           Web Audio beeps
js/stats-page.js      statistics page
tests/run-tests.js    console tests
data/seed.json        sample history used by the tests
```

## Declaration

The starting code was written with help from an AI assistant (Claude). _Edit this to describe what each team member changed or wrote._
