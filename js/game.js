// Pure game rules: no DOM, no storage, so they can be tested in Node.
const MOVES = ['rock', 'paper', 'scissors'];

// key beats value
const BEATS = { rock: 'scissors', paper: 'rock', scissors: 'paper' };

// key loses to value (so COUNTER[x] is the move that beats x)
const COUNTER = { rock: 'paper', paper: 'scissors', scissors: 'rock' };

/** Result from the player's point of view. */
function outcome(me, ai) {
  if (me === ai) return 'draw';
  return BEATS[me] === ai ? 'win' : 'loss';
}

/** A draw is replayed, so a best-of-N match ends when someone reaches this. */
function winsNeeded(bestOf) {
  return Math.floor(bestOf / 2) + 1;
}

function createMatch(bestOf) {
  return { bestOf, score: { me: 0, ai: 0, draws: 0 }, rounds: [] };
}

function addRound(match, round) {
  match.rounds.push(round);
  if (round.result === 'win') match.score.me += 1;
  else if (round.result === 'loss') match.score.ai += 1;
  else match.score.draws += 1;
}

function matchWinner(match) {
  const target = winsNeeded(match.bestOf);
  if (match.score.me >= target) return 'me';
  if (match.score.ai >= target) return 'ai';
  return null;
}
