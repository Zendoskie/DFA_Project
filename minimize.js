// DFA Minimization using partition refinement (Hopcroft-style)

function minimizeDFA(dfa) {
  // Remove unreachable states first
  const reachable = computeReachableStates(dfa);
  const states = dfa.states.filter(s => reachable.has(s));

  if (states.length === 0) {
    // Edge case: nothing reachable from start
    const empty = new DFA({ states: [dfa.start], alphabet: dfa.alphabet, start: dfa.start, accept: [], transitions: {} });
    // Fill dead transitions to self
    empty.transitions[dfa.start] = {};
    for (const sym of dfa.alphabet) empty.transitions[dfa.start][sym] = dfa.start;
    return empty;
  }

  const accept = new Set(Array.from(dfa.accept).filter(s => reachable.has(s)));
  const nonAccept = new Set(states.filter(s => !accept.has(s)));

  // Initial partition P
  let P = [];
  if (accept.size > 0) P.push(accept);
  if (nonAccept.size > 0) P.push(nonAccept);

  // Worklist W initialized with the smaller of the two
  let W = [];
  if (P.length === 2) {
    W.push(accept.size <= nonAccept.size ? new Set(accept) : new Set(nonAccept));
  } else if (P.length === 1) {
    W.push(new Set(P[0]));
  }

  const alphabet = dfa.alphabet;

  while (W.length > 0) {
    const A = W.pop();
    for (const c of alphabet) {
      // Pre(c, A): states with transitions on c into A
      const preImage = new Set();
      for (const s of states) {
        const t = dfa.transitions[s][c];
        if (A.has(t)) preImage.add(s);
      }

      const newP = [];
      for (const Y of P) {
        const intersection = new Set([...Y].filter(x => preImage.has(x)));
        const difference = new Set([...Y].filter(x => !preImage.has(x)));
        if (intersection.size > 0 && difference.size > 0) {
          newP.push(intersection, difference);
          // Update W
          const yInW = setInArray(Y, W);
          if (yInW !== -1) {
            // Replace Y in W with both parts
            W.splice(yInW, 1, intersection, difference);
          } else {
            // Add the smaller to W
            if (intersection.size <= difference.size) W.push(intersection); else W.push(difference);
          }
        } else {
          newP.push(Y);
        }
      }
      P = newP;
    }
  }

  // Build quotient DFA
  // Map each state to its block representative id
  const blocks = P.map(block => new Set(block));
  const stateToBlock = new Map();
  blocks.forEach((block, idx) => { for (const s of block) stateToBlock.set(s, idx); });

  const qStates = blocks.map((_, i) => `Q${i}`);
  const qStart = `Q${stateToBlock.get(dfa.start)}`;
  const qAccept = blocks
    .map((block, i) => ({ i, block }))
    .filter(({ block }) => Array.from(block).some(s => dfa.accept.has(s)))
    .map(({ i }) => `Q${i}`);

  const qTransitions = {};
  for (let i = 0; i < blocks.length; i++) {
    const rep = blocks[i].values().next().value; // representative
    qTransitions[`Q${i}`] = {};
    for (const c of alphabet) {
      const t = dfa.transitions[rep][c];
      const j = stateToBlock.get(t);
      qTransitions[`Q${i}`][c] = `Q${j}`;
    }
  }

  return new DFA({
    states: qStates,
    alphabet: alphabet,
    start: qStart,
    accept: qAccept,
    transitions: qTransitions,
  });
}

function computeReachableStates(dfa) {
  const visited = new Set();
  const stack = [dfa.start];
  while (stack.length) {
    const s = stack.pop();
    if (visited.has(s)) continue;
    visited.add(s);
    for (const c of dfa.alphabet) {
      const t = dfa.transitions[s]?.[c];
      if (typeof t === 'string' && !visited.has(t)) stack.push(t);
    }
  }
  return visited;
}

function setInArray(targetSet, arrayOfSets) {
  for (let i = 0; i < arrayOfSets.length; i++) {
    if (sameSet(targetSet, arrayOfSets[i])) return i;
  }
  return -1;
}

function sameSet(a, b) {
  if (a.size !== b.size) return false;
  for (const x of a) if (!b.has(x)) return false;
  return true;
}

window.minimizeDFA = minimizeDFA;


