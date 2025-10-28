Automata State Minimization (DFA Minimization) Web App
=====================================================

A small browser-based tool to input a DFA, minimize it (partition refinement), and visualize before/after.

Quick start
-----------

- Open `index.html` in any modern browser. No build step needed.

Features
--------

- JSON-based DFA input: states, alphabet, start, accept states, and transitions.
- Partition refinement minimization producing an equivalent minimal DFA.
- SVG visualization before and after minimization.
- Load sample DFAs, minimize, and download results as JSON.

Project structure
-----------------

- `index.html` – App shell and layout
- `styles.css` – Minimal styling
- `app.js` – UI wiring and visualization
- `dfa.js` – DFA model and parser/serializer
- `minimize.js` – DFA minimization (Hopcroft-style partition refinement)

DFA JSON format
----------------

Example input expected by the textarea:

```
{
  "states": ["A","B","C","D","E","F"],
  "alphabet": ["0","1"],
  "start": "A",
  "accept": ["C","E"],
  "transitions": {
    "A": { "0": "B", "1": "C" },
    "B": { "0": "A", "1": "D" },
    "C": { "0": "E", "1": "F" },
    "D": { "0": "E", "1": "F" },
    "E": { "0": "E", "1": "F" },
    "F": { "0": "F", "1": "F" }
  }
}
```

Notes:
- `transitions[state][symbol] -> nextState` must be defined for every `state` and every `symbol` (total DFA).
- States in `accept` must be present in `states`.
- The alphabet symbols are strings (e.g., "0", "1").

How it works
------------

- Removes unreachable states.
- Uses partition refinement to split accepting/non-accepting, then refines by incoming transitions per symbol until stable.
- Builds the quotient DFA where each block becomes a single minimized state.

License
-------

MIT

