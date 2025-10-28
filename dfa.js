// DFA model and JSON parsing/serialization

class DFA {
  constructor({ states, alphabet, start, accept, transitions }) {
    this.states = Array.from(new Set(states));
    this.alphabet = Array.from(new Set(alphabet));
    this.start = start;
    this.accept = new Set(accept);
    // transitions: { [state]: { [symbol]: nextState } }
    this.transitions = {};
    for (const state of this.states) {
      this.transitions[state] = { ...transitions[state] };
    }
    this._validate();
  }

  _validate() {
    if (!this.states.includes(this.start)) {
      throw new Error(`Start state '${this.start}' not in states`);
    }
    for (const a of this.accept) {
      if (!this.states.includes(a)) throw new Error(`Accept state '${a}' not in states`);
    }
    for (const s of this.states) {
      const row = this.transitions[s] || {};
      for (const sym of this.alphabet) {
        const t = row[sym];
        if (typeof t !== 'string') throw new Error(`Missing transition: δ(${s}, ${sym})`);
        if (!this.states.includes(t)) throw new Error(`Transition to unknown state: ${t}`);
      }
    }
  }

  static fromJSON(jsonString) {
    const obj = typeof jsonString === 'string' ? JSON.parse(jsonString) : jsonString;
    return new DFA({
      states: obj.states,
      alphabet: obj.alphabet,
      start: obj.start,
      accept: obj.accept,
      transitions: obj.transitions,
    });
  }

  toJSON() {
    return {
      states: this.states,
      alphabet: this.alphabet,
      start: this.start,
      accept: Array.from(this.accept),
      transitions: this.transitions,
    };
  }
}

// Export to window for browser
window.DFA = DFA;


