// UI wiring and visualization

(function () {
  const inputEl = document.getElementById('input-json');
  const btnLoad = document.getElementById('btn-load-sample');
  const btnValidate = document.getElementById('btn-validate');
  const btnMin = document.getElementById('btn-minimize');
  const btnShowTable = document.getElementById('btn-show-table');
  const btnExplain = document.getElementById('btn-explain');
  const btnDownload = document.getElementById('btn-download');
  const svgOriginal = document.getElementById('svg-original');
  const svgMinimized = document.getElementById('svg-minimized');
  const tablesWrap = document.getElementById('tables');
  const tblOrig = document.getElementById('table-original');
  const tblMin = document.getElementById('table-minimized');
  const explainWrap = document.getElementById('explanation');
  const explainContent = document.getElementById('explanation-content');
  const tabForm = document.getElementById('tab-form');
  const tabJson = document.getElementById('tab-json');
  const formWrap = document.getElementById('form-wrap');
  const jsonWrap = document.getElementById('json-wrap');
  const formStates = document.getElementById('form-states');
  const formAlphabet = document.getElementById('form-alphabet');
  const formStart = document.getElementById('form-start');
  const formAccept = document.getElementById('form-accept');
  const formTransitions = document.getElementById('form-transitions');
  const btnFormBuild = document.getElementById('btn-form-build');
  const btnFormReset = document.getElementById('btn-form-reset');
  const btnJsonToForm = document.getElementById('btn-json-to-form');

  const sample = {
    states: ["A","B","C","D","E","F"],
    alphabet: ["0","1"],
    start: "A",
    accept: ["C","E"],
    transitions: {
      "A": { "0": "B", "1": "C" },
      "B": { "0": "A", "1": "D" },
      "C": { "0": "E", "1": "F" },
      "D": { "0": "E", "1": "F" },
      "E": { "0": "E", "1": "F" },
      "F": { "0": "F", "1": "F" }
    }
  };

  function setInput(obj) { inputEl.value = JSON.stringify(obj, null, 2); }
  function parseInput() { return DFA.fromJSON(inputEl.value); }

  function renderBoth(dfa, minimized) {
    renderDFA(svgOriginal, dfa);
    renderDFA(svgMinimized, minimized);
    if (!tablesWrap.hidden) renderTables(dfa, minimized);
    if (!explainWrap.hidden) explainMinimization(dfa, minimized);
  }

  btnLoad.addEventListener('click', () => {
    setInput(sample);
    try {
      const dfa = parseInput();
      const min = window.minimizeDFA(dfa);
      renderBoth(dfa, min);
      populateFormFromDFA(dfa);
    } catch (e) {
      alert(e.message);
    }
  });

  btnMin.addEventListener('click', () => {
    try {
      const dfa = parseInput();
      const min = window.minimizeDFA(dfa);
      renderBoth(dfa, min);
    } catch (e) {
      alert(e.message);
    }
  });

  btnValidate.addEventListener('click', () => {
    try {
      const dfa = parseInput();
      alert('DFA looks valid. States: ' + dfa.states.length + ', Alphabet: ' + dfa.alphabet.join(', '));
    } catch (e) {
      alert('Validation error: ' + e.message);
    }
  });

  btnShowTable.addEventListener('click', () => {
    try {
      const dfa = parseInput();
      const min = window.minimizeDFA(dfa);
      renderTables(dfa, min);
      tablesWrap.hidden = false;
    } catch (e) {
      alert(e.message);
    }
  });

  btnExplain.addEventListener('click', () => {
    try {
      const dfa = parseInput();
      const min = window.minimizeDFA(dfa);
      explainMinimization(dfa, min);
      explainWrap.hidden = false;
    } catch (e) {
      alert(e.message);
    }
  });

  btnDownload.addEventListener('click', () => {
    try {
      const dfa = parseInput();
      const min = window.minimizeDFA(dfa);
      const blob = new Blob([JSON.stringify(min.toJSON(), null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'minimized_dfa.json';
      a.click();
      URL.revokeObjectURL(url);
    } catch (e) {
      alert(e.message);
    }
  });

  // Initial content
  setInput(sample);
  const initDFA = parseInput();
  renderBoth(initDFA, window.minimizeDFA(initDFA));
  populateFormFromDFA(initDFA);

  // --- Tabs ---
  tabForm.addEventListener('click', () => {
    tabForm.classList.add('active');
    tabJson.classList.remove('active');
    formWrap.hidden = false;
    jsonWrap.hidden = true;
  });
  tabJson.addEventListener('click', () => {
    tabJson.classList.add('active');
    tabForm.classList.remove('active');
    formWrap.hidden = true;
    jsonWrap.hidden = false;
  });

  // --- Form behaviors ---
  function normalizeCSV(value) {
    return value.split(',').map(s => s.trim()).filter(Boolean);
  }

  function refreshSelectors() {
    const states = normalizeCSV(formStates.value);
    const alphabet = normalizeCSV(formAlphabet.value);
    // Start
    formStart.innerHTML = '';
    states.forEach(s => { const opt = document.createElement('option'); opt.value = s; opt.textContent = s; formStart.appendChild(opt); });
    if (states.length && !states.includes(formStart.value)) formStart.value = states[0];
    // Accept
    formAccept.innerHTML = '';
    states.forEach(s => { const opt = document.createElement('option'); opt.value = s; opt.textContent = s; formAccept.appendChild(opt); });
    // Transitions grid
    buildTransitionsGrid(states, alphabet);
  }

  function buildTransitionsGrid(states, alphabet) {
    const table = document.createElement('table');
    const thead = document.createElement('thead');
    const trh = document.createElement('tr');
    const thS = document.createElement('th'); thS.textContent = 'State'; trh.appendChild(thS);
    alphabet.forEach(a => { const th = document.createElement('th'); th.textContent = `on '${a}'`; trh.appendChild(th); });
    thead.appendChild(trh);
    table.appendChild(thead);
    const tbody = document.createElement('tbody');
    states.forEach(s => {
      const tr = document.createElement('tr');
      const tdS = document.createElement('td'); tdS.textContent = s; tr.appendChild(tdS);
      alphabet.forEach(a => {
        const td = document.createElement('td');
        const sel = document.createElement('select');
        states.forEach(t => { const opt = document.createElement('option'); opt.value = t; opt.textContent = t; sel.appendChild(opt); });
        sel.dataset.state = s; sel.dataset.symbol = a;
        td.appendChild(sel); tr.appendChild(td);
      });
      tbody.appendChild(tr);
    });
    table.appendChild(tbody);
    formTransitions.innerHTML = '';
    formTransitions.appendChild(table);
  }

  formStates.addEventListener('input', refreshSelectors);
  formAlphabet.addEventListener('input', refreshSelectors);

  btnFormBuild.addEventListener('click', () => {
    try {
      const states = normalizeCSV(formStates.value);
      const alphabet = normalizeCSV(formAlphabet.value);
      if (!states.length) throw new Error('Please enter at least one state.');
      if (!alphabet.length) throw new Error('Please enter at least one alphabet symbol.');
      const start = formStart.value || states[0];
      const accept = Array.from(formAccept.selectedOptions).map(o => o.value);
      const transitions = {};
      states.forEach(s => {
        transitions[s] = {};
        alphabet.forEach(a => {
          const sel = formTransitions.querySelector(`select[data-state="${s}"][data-symbol="${a}"]`);
          transitions[s][a] = sel?.value || states[0];
        });
      });
      const obj = { states, alphabet, start, accept, transitions };
      setInput(obj);
      const dfa = parseInput();
      const min = window.minimizeDFA(dfa);
      renderBoth(dfa, min);
    } catch (e) {
      alert(e.message);
    }
  });

  btnFormReset.addEventListener('click', () => {
    formStates.value = '';
    formAlphabet.value = '';
    formStart.innerHTML = '';
    formAccept.innerHTML = '';
    formTransitions.innerHTML = '';
  });

  btnJsonToForm.addEventListener('click', () => {
    try {
      const dfa = parseInput();
      populateFormFromDFA(dfa);
    } catch (e) { alert(e.message); }
  });

  function populateFormFromDFA(dfa) {
    formStates.value = dfa.states.join(',');
    formAlphabet.value = dfa.alphabet.join(',');
    refreshSelectors();
    formStart.value = dfa.start;
    Array.from(formAccept.options).forEach(opt => { opt.selected = dfa.accept.has(opt.value); });
    // Fill transitions
    dfa.states.forEach(s => {
      dfa.alphabet.forEach(a => {
        const sel = formTransitions.querySelector(`select[data-state="${s}"][data-symbol="${a}"]`);
        if (sel) sel.value = dfa.transitions[s][a];
      });
    });
  }

  // --- Visualization ---
  function renderDFA(svg, dfa) {
    while (svg.firstChild) svg.removeChild(svg.firstChild);

    const viewW = 800, viewH = 400;
    const margin = 40;
    const radius = Math.min(viewW, viewH) / 2 - margin;
    const layout = circleLayout(dfa.states, viewW, viewH, Math.max(radius, 80));

    // Draw edges first
    for (const s of dfa.states) {
      for (const c of dfa.alphabet) {
        const t = dfa.transitions[s][c];
        drawEdge(svg, layout[s], layout[t], c);
      }
    }

    // Draw start arrow
    drawStartArrow(svg, { x: 40, y: 200 }, layout[dfa.start]);

    // Draw nodes
    for (const s of dfa.states) {
      drawState(svg, layout[s].x, layout[s].y, s, dfa.accept.has(s));
    }
  }

  // --- Tables ---
  function renderTables(dfa, min) {
    buildTable(tblOrig, dfa);
    buildTable(tblMin, min);
  }

  function buildTable(tableEl, dfa) {
    while (tableEl.firstChild) tableEl.removeChild(tableEl.firstChild);
    const thead = document.createElement('thead');
    const trh = document.createElement('tr');
    const thState = document.createElement('th'); thState.textContent = 'State'; trh.appendChild(thState);
    for (const c of dfa.alphabet) { const th = document.createElement('th'); th.textContent = `on '${c}'`; trh.appendChild(th); }
    const thAccept = document.createElement('th'); thAccept.textContent = 'Accepting'; trh.appendChild(thAccept);
    thead.appendChild(trh);
    tableEl.appendChild(thead);

    const tbody = document.createElement('tbody');
    for (const s of dfa.states) {
      const tr = document.createElement('tr');
      const tdS = document.createElement('td'); tdS.textContent = s === dfa.start ? `${s} (start)` : s; tr.appendChild(tdS);
      for (const c of dfa.alphabet) { const td = document.createElement('td'); td.textContent = dfa.transitions[s][c]; tr.appendChild(td); }
      const tdA = document.createElement('td'); tdA.textContent = dfa.accept.has(s) ? 'Yes' : 'No'; tr.appendChild(tdA);
      tbody.appendChild(tr);
    }
    tableEl.appendChild(tbody);
  }

  // --- Explanation ---
  function explainMinimization(orig, min) {
    const mapping = computeBlockMapping(orig, min);
    const lines = [];
    lines.push('Blocks (minimized states) and the original states they represent:');
    for (const [minState, members] of Object.entries(mapping)) {
      lines.push(` - ${minState}: { ${members.join(', ')} }`);
    }
    lines.push('\nWhat happened:');
    lines.push('- Start from two groups: accepting vs non-accepting.');
    lines.push('- Refine groups by distinguishing transitions that lead into different groups.');
    lines.push('- Repeat until no group can be split further.');
    explainContent.textContent = lines.join('\n');
  }

  function computeBlockMapping(orig, min) {
    // Use transition structural equivalence by tracing one original representative per minimized state
    // We leverage the construction in minimize.js: Q<i> corresponds to a block of original states.
    const result = {};
    for (const q of min.states) result[q] = [];

    // Heuristic mapping: From each original state, simulate transitions labels to identify its block by following start alignment with minimized
    // Better: rebuild partitions similarly to minimization end mapping
    const partitions = partitionLikeMinimization(orig);
    partitions.forEach((block, idx) => {
      const label = `Q${idx}`;
      if (!(label in result)) result[label] = [];
      result[label].push(...Array.from(block));
    });
    // Sort members for readability
    for (const k of Object.keys(result)) result[k].sort();
    return result;
  }

  function partitionLikeMinimization(dfa) {
    // Reproduce final partition only for explanation
    const reachable = new Set(dfa.states); // assume already reachable due to earlier pruning used by renderer
    const states = dfa.states.filter(s => reachable.has(s));
    const accept = new Set(Array.from(dfa.accept).filter(s => reachable.has(s)));
    const nonAccept = new Set(states.filter(s => !accept.has(s)));
    let P = [];
    if (accept.size > 0) P.push(accept);
    if (nonAccept.size > 0) P.push(nonAccept);
    let W = [];
    if (P.length === 2) W.push(accept.size <= nonAccept.size ? new Set(accept) : new Set(nonAccept));
    else if (P.length === 1) W.push(new Set(P[0]));

    while (W.length) {
      const A = W.pop();
      for (const c of dfa.alphabet) {
        const pre = new Set();
        for (const s of states) { if (A.has(dfa.transitions[s][c])) pre.add(s); }
        const newP = [];
        for (const Y of P) {
          const inter = new Set([...Y].filter(x => pre.has(x)));
          const diff = new Set([...Y].filter(x => !pre.has(x)));
          if (inter.size && diff.size) {
            newP.push(inter, diff);
            const idx = setInArray(Y, W);
            if (idx !== -1) W.splice(idx, 1, inter, diff);
            else W.push(inter.size <= diff.size ? inter : diff);
          } else newP.push(Y);
        }
        P = newP;
      }
    }
    return P;
  }
  function circleLayout(nodes, width, height, radius) {
    const center = { x: width / 2, y: height / 2 };
    const layout = {};
    const n = nodes.length;
    for (let i = 0; i < n; i++) {
      const angle = (2 * Math.PI * i) / n - Math.PI / 2;
      layout[nodes[i]] = {
        x: center.x + radius * Math.cos(angle),
        y: center.y + radius * Math.sin(angle),
      };
    }
    return layout;
  }

  function drawEdge(svg, a, b, label) {
    const path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
    path.setAttribute('class', 'edge');
    const dx = b.x - a.x, dy = b.y - a.y;
    const mx = (a.x + b.x) / 2, my = (a.y + b.y) / 2;
    // Slight curve for readability
    const nx = -dy, ny = dx;
    const k = 0.08; // curvature
    const c1x = a.x + dx * 0.3 + nx * k;
    const c1y = a.y + dy * 0.3 + ny * k;
    const c2x = a.x + dx * 0.7 + nx * k;
    const c2y = a.y + dy * 0.7 + ny * k;
    const d = `M ${a.x} ${a.y} C ${c1x} ${c1y}, ${c2x} ${c2y}, ${b.x} ${b.y}`;
    path.setAttribute('d', d);
    svg.appendChild(path);

    // Arrowhead
    const ah = document.createElementNS('http://www.w3.org/2000/svg', 'polygon');
    const ahSize = 6;
    const len = Math.hypot(dx, dy) || 1;
    const ux = dx / len, uy = dy / len;
    const px = b.x - ux * 12, py = b.y - uy * 12;
    const p1 = `${px} ${py}`;
    const p2 = `${px - uy * ahSize} ${py + ux * ahSize}`;
    const p3 = `${px + uy * ahSize} ${py - ux * ahSize}`;
    ah.setAttribute('points', `${p1} ${p2} ${p3}`);
    ah.setAttribute('fill', '#334155');
    svg.appendChild(ah);

    // Label
    const text = document.createElementNS('http://www.w3.org/2000/svg', 'text');
    text.setAttribute('class', 'edge-label');
    text.setAttribute('x', mx + (ny * 0.12));
    text.setAttribute('y', my - (nx * 0.12));
    text.textContent = label;
    svg.appendChild(text);
  }

  function drawState(svg, x, y, label, isAccept) {
    const g = document.createElementNS('http://www.w3.org/2000/svg', 'g');
    const r = 18;
    const circle = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
    circle.setAttribute('cx', x);
    circle.setAttribute('cy', y);
    circle.setAttribute('r', r);
    circle.setAttribute('class', 'state' + (isAccept ? ' accept' : ''));
    g.appendChild(circle);

    if (isAccept) {
      const inner = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
      inner.setAttribute('cx', x);
      inner.setAttribute('cy', y);
      inner.setAttribute('r', r - 4);
      inner.setAttribute('class', 'state accept');
      g.appendChild(inner);
    }

    const text = document.createElementNS('http://www.w3.org/2000/svg', 'text');
    text.setAttribute('class', 'state-label');
    text.setAttribute('x', x);
    text.setAttribute('y', y + 4);
    text.setAttribute('text-anchor', 'middle');
    text.textContent = label;
    g.appendChild(text);

    svg.appendChild(g);
  }

  function drawStartArrow(svg, from, to) {
    const path = document.createElementNS('http://www.w3.org/2000/svg', 'line');
    path.setAttribute('x1', from.x);
    path.setAttribute('y1', from.y);
    path.setAttribute('x2', to.x - 22);
    path.setAttribute('y2', to.y);
    path.setAttribute('class', 'start-arrow');
    svg.appendChild(path);

    const dx = (to.x - 22) - from.x, dy = to.y - from.y;
    const len = Math.hypot(dx, dy) || 1;
    const ux = dx / len, uy = dy / len;
    const px = to.x - 22, py = to.y;
    const ah = document.createElementNS('http://www.w3.org/2000/svg', 'polygon');
    const s = 6;
    const p1 = `${px} ${py}`;
    const p2 = `${px - uy * s} ${py + ux * s}`;
    const p3 = `${px + uy * s} ${py - ux * s}`;
    ah.setAttribute('points', `${p1} ${p2} ${p3}`);
    ah.setAttribute('fill', '#334155');
    svg.appendChild(ah);
  }
})();


