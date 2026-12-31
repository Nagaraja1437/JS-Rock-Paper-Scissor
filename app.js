// Entry point: holds the state and connects events to logic and UI.

const COUNT_WORDS = ['Rock…', 'Paper…', 'Scissors!'];
const COUNT_DELAY = 450;

const player = loadPlayer();
let match = createMatch(player.bestOf);
let selected = null;
let busy = false;

const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

function sound(name) {
  if (player.sound) playSound(name);
}

function select(move) {
  selected = move;
  markSelected(move);
}

function newMatch() {
  match = createMatch(player.bestOf);
  select(null);
  showPlayScreen();
  resetArena();
  renderScore(match, player.name);
  renderLog(match);
  announce('');
}

async function playRound(move) {
  if (busy || matchWinner(match)) return;
  busy = true;
  select(move);
  setBusy(true);
  announce('');

  // 1. Decide everything first. The AI sees only earlier moves.
  const { difficulty } = player;
  const choice = chooseAiMove(difficulty, loadStats().lastSequence);
  const result = outcome(move, choice.move);
  const round = {
    move, ai: choice.move, result, difficulty, reason: choice.reason,
  };
  recordRound({ move, result, difficulty, predicted: choice.predicted });

  // 2. Then animate what was already decided.
  for (const word of COUNT_WORDS) {
    showCount(word);
    sound('count');
    await wait(COUNT_DELAY);
  }

  addRound(match, round);
  showResult(round);
  renderScore(match, player.name);
  renderLog(match);
  sound(result);
  announce(
    `You played ${move}, computer played ${choice.move}. ` +
    `${$('#banner').textContent}. Score ${match.score.me} to ${match.score.ai}.`,
  );

  const winner = matchWinner(match);
  if (winner) {
    await wait(1200); // let the player see the final hands
    showMatchEnd(match, winner, player.name);
    announce(winner === 'me' ? 'You won the match.' : 'The computer won the match.');
  }
  setBusy(false);
  busy = false;
}

function bindEvents() {
  document.querySelectorAll('.choice').forEach((button) => {
    button.addEventListener('click', () => playRound(button.dataset.move));
  });

  $('#name').addEventListener('input', (event) => {
    player.name = event.target.value.trim();
    savePlayer(player);
    renderScore(match, player.name);
  });

  $('#difficulty').addEventListener('change', (event) => {
    player.difficulty = event.target.value;
    savePlayer(player);
    newMatch();
  });

  $('#best-of').addEventListener('change', (event) => {
    player.bestOf = Number(event.target.value);
    savePlayer(player);
    newMatch();
  });

  $('#sound').addEventListener('change', (event) => {
    player.sound = event.target.checked;
    savePlayer(player);
  });

  $('#play-again').addEventListener('click', newMatch);

  document.addEventListener('keydown', (event) => {
    if (event.ctrlKey || event.metaKey || event.altKey) return;
    if (busy || $('#play-screen').hidden) return;
    if (event.target.matches('input[type="text"], select')) return;

    const move = MOVES.find((m) => m[0] === event.key.toLowerCase());
    if (move) {
      select(move);
      announce(`${move} selected. Press Enter to play.`);
    } else if (event.key === 'Enter' && selected && !event.target.closest('a, button, input')) {
      event.preventDefault();
      playRound(selected);
    }
  });
}

function init() {
  $('#name').value = player.name;
  $('#difficulty').value = player.difficulty;
  $('#best-of').value = String(player.bestOf);
  $('#sound').checked = player.sound;
  bindEvents();
  newMatch();
}

init();
