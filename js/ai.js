// The computer's move. It only ever sees moves made BEFORE the current round.

function randomMove(random = Math.random) {
  return MOVES[Math.floor(random() * MOVES.length)];
}

/** The player's most used move, or null if there is no history. */
function mostFrequent(history) {
  let best = null;
  let bestCount = 0;
  for (const move of MOVES) {
    const count = history.filter((m) => m === move).length;
    if (count > bestCount) {
      best = move;
      bestCount = count;
    }
  }
  return best;
}

/**
 * Markov-style lookup: find every earlier time the last `order` moves appeared
 * and return the move that most often came next (null if never seen).
 * Ties go to the follow-up seen most recently.
 */
function predictNext(history, order) {
  if (history.length <= order) return null;
  const recent = history.slice(-order);
  const counts = {};
  let best = null;

  for (let i = 0; i + order < history.length; i += 1) {
    const matches = recent.every((move, j) => history[i + j] === move);
    if (!matches) continue;
    const next = history[i + order];
    counts[next] = (counts[next] || 0) + 1;
    if (best === null || counts[next] >= counts[best]) best = next;
  }
  return best;
}

/**
 * Returns { move, predicted, reason }.
 * `predicted` is the player move the AI expected (null when it guessed).
 */
function chooseAiMove(difficulty, history, random = Math.random) {
  const guess = (reason) => ({ move: randomMove(random), predicted: null, reason });

  if (difficulty === 'medium') {
    const favourite = mostFrequent(history);
    if (favourite && random() < 0.3) {
      return {
        move: COUNTER[favourite],
        predicted: favourite,
        reason: `You play ${favourite} most often.`,
      };
    }
    return guess('Random pick.');
  }

  if (difficulty === 'hard') {
    // Try the longer (more specific) pattern first, then the shorter one.
    for (const order of [3, 2]) {
      const predicted = predictNext(history, order);
      if (predicted) {
        const pattern = history.slice(-order).join(', ');
        return {
          move: COUNTER[predicted],
          predicted,
          reason: `After ${pattern} you usually play ${predicted}.`,
        };
      }
    }
    return guess('Not enough pattern data yet, so I guessed.');
  }

  return guess('Random pick.');
}
