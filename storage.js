// All localStorage access lives here.

const STATS_KEY = 'rps:stats';
const PLAYER_KEY = 'rps:player';
const HISTORY_LIMIT = 200; // enough to find patterns, small enough to stay fast

function defaultStats() {
  return {
    games: 0, // rounds played
    wins: 0,
    losses: 0,
    draws: 0,
    streak: 0, // current win streak
    best: 0, // longest win streak
    moves: { rock: 0, paper: 0, scissors: 0 },
    lastSequence: [], // the player's recent moves (the hard AI's memory)
    predictions: 0, // times hard mode made a prediction
    correct: 0, // times that prediction was right
  };
}

function defaultPlayer() {
  return { name: '', difficulty: 'easy', bestOf: 3, sound: true };
}

// Storage can be blocked or hold bad data, so never let it crash the game.
function read(key) {
  try {
    const value = JSON.parse(localStorage.getItem(key));
    return value && typeof value === 'object' ? value : {};
  } catch {
    return {};
  }
}

function write(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Private mode or full storage: keep playing without saving.
  }
}

function loadStats() {
  const saved = read(STATS_KEY);
  const stats = { ...defaultStats(), ...saved };
  stats.moves = { ...defaultStats().moves, ...saved.moves };
  stats.lastSequence = Array.isArray(saved.lastSequence)
    ? saved.lastSequence.filter((m) => MOVES.includes(m))
    : [];
  return stats;
}

function resetStats() {
  write(STATS_KEY, defaultStats());
}

function recordRound({ move, result, difficulty, predicted }) {
  const stats = loadStats();
  stats.games += 1;
  if (result === 'win') stats.wins += 1;
  else if (result === 'loss') stats.losses += 1;
  else stats.draws += 1;

  stats.streak = result === 'win' ? stats.streak + 1 : 0;
  stats.best = Math.max(stats.best, stats.streak);
  stats.moves[move] += 1;
  stats.lastSequence = [...stats.lastSequence, move].slice(-HISTORY_LIMIT);

  if (difficulty === 'hard' && predicted) {
    stats.predictions += 1;
    if (predicted === move) stats.correct += 1;
  }
  write(STATS_KEY, stats);
}

function loadPlayer() {
  return { ...defaultPlayer(), ...read(PLAYER_KEY) };
}

function savePlayer(player) {
  write(PLAYER_KEY, player);
}
