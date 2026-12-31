// DOM rendering only: no game decisions are made here.

const ICONS = { rock: '✊', paper: '✋', scissors: '✌️' };

const RESULT_TEXT = {
  win: 'You win this round',
  loss: 'The computer wins this round',
  draw: 'Draw. Play it again',
};

const $ = (selector) => document.querySelector(selector);

function capitalise(word) {
  return word[0].toUpperCase() + word.slice(1);
}

function renderScore(match, name) {
  $('#my-name').textContent = name || 'You';
  $('#my-score').textContent = match.score.me;
  $('#ai-score').textContent = match.score.ai;
  $('#round-info').textContent =
    `Round ${match.rounds.length + 1} · Best of ${match.bestOf} · ` +
    `first to ${winsNeeded(match.bestOf)}`;
}

function markSelected(move) {
  document.querySelectorAll('.choice').forEach((button) => {
    button.setAttribute('aria-pressed', String(button.dataset.move === move));
  });
}

function setBusy(busy) {
  document.querySelectorAll('.choice, .setting').forEach((el) => {
    el.disabled = busy;
  });
}

/** Both hands show fists and shake while the count runs. */
function showCount(word) {
  $('#arena').classList.add('counting');
  $('#my-hand').textContent = ICONS.rock;
  $('#ai-hand').textContent = ICONS.rock;
  $('#banner').textContent = word;
  $('#banner').className = 'banner';
}

function showResult({ move, ai, result }) {
  $('#arena').classList.remove('counting');
  $('#my-hand').textContent = ICONS[move];
  $('#ai-hand').textContent = ICONS[ai];
  $('#banner').textContent = RESULT_TEXT[result];
  $('#banner').className = `banner ${result}`;
}

function resetArena() {
  $('#arena').classList.remove('counting');
  $('#my-hand').textContent = '❔';
  $('#ai-hand').textContent = '❔';
  $('#banner').textContent = 'Choose your move';
  $('#banner').className = 'banner';
}

/** Screen readers hear one complete sentence per round. */
function announce(message) {
  $('#announcer').textContent = message;
}

function describeRound(round, number) {
  const item = document.createElement('li');
  item.className = round.result;
  const label = { win: 'Win', loss: 'Loss', draw: 'Draw' }[round.result];
  item.textContent =
    `${number}. You: ${ICONS[round.move]} ${capitalise(round.move)} · ` +
    `Computer: ${ICONS[round.ai]} ${capitalise(round.ai)} · ${label}`;

  if (round.difficulty === 'hard') {
    const why = document.createElement('small');
    why.textContent = `${round.reason} I played ${round.ai}.`;
    item.append(why);
  }
  return item;
}

function renderLog(match) {
  const items = match.rounds.map((round, i) => describeRound(round, i + 1));
  $('#log').replaceChildren(...items.reverse());
}

function showMatchEnd(match, winner, name) {
  const { me, ai, draws } = match.score;
  $('#end-title').textContent =
    winner === 'me' ? `${name || 'You'} won the match! 🏆` : 'The computer won the match';
  $('#end-tally').textContent =
    `${me} – ${ai} after ${match.rounds.length} rounds (draws: ${draws})`;
  $('#end-rounds').replaceChildren(
    ...match.rounds.map((round, i) => describeRound(round, i + 1)),
  );
  $('#play-screen').hidden = true;
  $('#end-screen').hidden = false;
  $('#play-again').focus();
}

function showPlayScreen() {
  $('#end-screen').hidden = true;
  $('#play-screen').hidden = false;
}
