// Entry point for pages/stats.html

const percent = (part, whole) => (whole ? `${Math.round((part / whole) * 100)}%` : '—');

function card(label, value) {
  const wrapper = document.createElement('div');
  wrapper.className = 'card';
  const term = document.createElement('dt');
  term.textContent = label;
  const detail = document.createElement('dd');
  detail.textContent = value;
  wrapper.append(term, detail);
  return wrapper;
}

function bar(move, count, total) {
  const item = document.createElement('li');
  const label = document.createElement('span');
  label.textContent = `${ICONS[move]} ${capitalise(move)}: ${count} (${percent(count, total)})`;
  const meter = document.createElement('progress');
  meter.max = total || 1;
  meter.value = count;
  meter.setAttribute('aria-label', `${move} share`);
  item.append(label, meter);
  return item;
}

function render() {
  const s = loadStats();
  // Work out the favourite from all-time totals, not only the recent history.
  const favourite = mostFrequent(MOVES.flatMap((m) => Array(s.moves[m]).fill(m)));

  document.querySelector('#summary').replaceChildren(
    card('Rounds played', s.games),
    card('Wins', s.wins),
    card('Losses', s.losses),
    card('Draws', s.draws),
    card('Win % (incl. draws)', percent(s.wins, s.games)),
    card('Longest win streak', s.best),
    card('Favourite move', favourite ? capitalise(favourite) : '—'),
    card('Hard AI accuracy', percent(s.correct, s.predictions)),
  );
  document.querySelector('#accuracy-note').textContent = s.predictions
    ? `The hard AI guessed your move correctly ${s.correct} of ${s.predictions} times. Pure chance is about 33%.`
    : 'Play some rounds on Hard to measure how well the AI reads you.';
  document.querySelector('#distribution').replaceChildren(
    ...MOVES.map((m) => bar(m, s.moves[m], s.games)),
  );
}

document.querySelector('#reset').addEventListener('click', () => {
  if (window.confirm('Delete all statistics and the AI memory?')) {
    resetStats();
    render();
  }
});

render();
