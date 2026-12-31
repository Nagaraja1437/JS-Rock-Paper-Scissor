// Run with: node tests/run-tests.js
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';

// The browser files are plain scripts, so load them the way the browser does.
for (const file of ['game.js', 'ai.js']) {
  vm.runInThisContext(readFileSync(new URL(`../js/${file}`, import.meta.url), 'utf8'));
}
const { MOVES, COUNTER, outcome, createMatch, addRound, matchWinner, chooseAiMove, predictNext } =
  vm.runInThisContext(
    '({ MOVES, COUNTER, outcome, createMatch, addRound, matchWinner, chooseAiMove, predictNext })',
  );

// 1. All nine combinations, written out by hand on purpose.
const table = [
  ['rock', 'rock', 'draw'], ['rock', 'paper', 'loss'], ['rock', 'scissors', 'win'],
  ['paper', 'rock', 'win'], ['paper', 'paper', 'draw'], ['paper', 'scissors', 'loss'],
  ['scissors', 'rock', 'loss'], ['scissors', 'paper', 'win'], ['scissors', 'scissors', 'draw'],
];
for (const [me, ai, expected] of table) assert.equal(outcome(me, ai), expected, `${me} v ${ai}`);
for (const move of MOVES) assert.equal(outcome(move, COUNTER[move]), 'loss');

// 2. Match scoring: draws do not count towards the target.
const match = createMatch(5);
['win', 'draw', 'win', 'loss'].forEach((result) => addRound(match, { result }));
assert.equal(matchWinner(match), null);
addRound(match, { result: 'win' });
assert.equal(matchWinner(match), 'me');

// 3. Prediction
const seed = JSON.parse(readFileSync(new URL('../data/seed.json', import.meta.url))).lastSequence;
assert.equal(predictNext(seed, 2), 'scissors');
assert.equal(predictNext(seed, 3), 'scissors');
assert.equal(predictNext(['rock', 'paper'], 2), null);
assert.equal(chooseAiMove('hard', seed).move, 'rock');

// 4. Win rate of the AI against scripted players.
function aiWinRate(difficulty, script, rounds = 3000) {
  const history = [];
  let wins = 0;
  for (let i = 0; i < rounds; i += 1) {
    const move = script(i);
    const ai = chooseAiMove(difficulty, history.slice(-200)).move;
    if (outcome(move, ai) === 'loss') wins += 1;
    history.push(move);
  }
  return wins / rounds;
}

const alwaysRock = () => 'rock';
const cycle = (i) => MOVES[i % 3];
const show = (label, rate) => console.log(`${label.padEnd(26)} AI wins ${(rate * 100).toFixed(1)}%`);

for (const difficulty of ['easy', 'medium', 'hard']) {
  show(`${difficulty} vs always rock`, aiWinRate(difficulty, alwaysRock));
  show(`${difficulty} vs R-P-S cycle`, aiWinRate(difficulty, cycle));
}
assert.ok(aiWinRate('hard', alwaysRock) > 0.9);
assert.ok(aiWinRate('hard', cycle) > 0.9);
assert.ok(Math.abs(aiWinRate('easy', alwaysRock) - 1 / 3) < 0.05);

console.log('All tests passed.');
