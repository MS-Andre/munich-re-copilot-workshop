import { ROOMS, EXIT_WORD } from './escape-data.js';

const STORAGE_KEY = 'munich-re-escape-v1';

export function newState() {
  return {
    version: 1, active: 0, escaped: false,
    rooms: ROOMS.map(() => ({ mode: 'primary', checks: [false, false], solved: false, hints: 0, revealed: false })),
  };
}

export function canOpenRoom(state, index) {
  const first = state.rooms.findIndex(room => !room.solved);
  return Number.isInteger(index) && index >= 0 && index <= (first < 0 ? ROOMS.length : first);
}

export function normalizeAnswer(value) {
  return String(value).normalize('NFKC').toUpperCase().replace(/[^A-Z0-9]/g, '');
}

export function correctAnswer(index, value) {
  return ROOMS[index].answers.some(answer => normalizeAnswer(answer) === normalizeAnswer(value));
}

export function restoreState(value) {
  if (!value || value.version !== 1 || typeof value.escaped !== 'boolean'
    || !Array.isArray(value.rooms) || value.rooms.length !== ROOMS.length) {
    throw new Error('Unrecognised saved game.');
  }
  const state = newState();
  let gap = false;
  state.rooms = value.rooms.map(room => {
    if (!room || !['primary', 'alternative'].includes(room.mode)
      || !Array.isArray(room.checks) || room.checks.length !== 2
      || !room.checks.every(check => typeof check === 'boolean')
      || typeof room.solved !== 'boolean' || typeof room.revealed !== 'boolean'
      || !Number.isInteger(room.hints) || room.hints < 0 || room.hints > 2
      || (room.solved && (gap || !room.checks.every(Boolean)))) {
      throw new Error('Saved room progress is inconsistent.');
    }
    if (!room.solved) gap = true;
    return { mode: room.mode, checks: [...room.checks], solved: room.solved, hints: room.hints, revealed: room.revealed };
  });
  if (!canOpenRoom(state, value.active) || (value.escaped && gap)) {
    throw new Error('Saved exit progress is inconsistent.');
  }
  state.active = value.active;
  state.escaped = value.escaped;
  return state;
}

function setup() {
  const $ = selector => document.querySelector(selector);
  const esc = text => String(text).replace(/[&<>"']/g, character => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
  }[character]));
  const panel = $('#mission');
  const drafts = ROOMS.map(() => '');
  let state = newState();
  let renderToken = 0;

  const storageProblem = text => {
    $('#storage-warning').textContent = text;
    $('#storage-warning').hidden = false;
  };
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved !== null) state = restoreState(JSON.parse(saved));
  } catch {
    storageProblem('Saved progress could not be restored. A fresh game is open. Progress may not persist in this browser; keep this tab open if saving is blocked.');
  }
  const save = () => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
      $('#storage-warning').hidden = true;
    } catch {
      storageProblem('Progress could not be saved. You can keep playing in this tab, but your progress may be lost when it closes.');
    }
  };
  const announce = text => { $('#game-status').textContent = text; };
  const solvedCount = () => state.rooms.filter(room => room.solved).length;
  const error = text => {
    $('#answer-result').textContent = text;
    $('#answer-result').className = 'escape-error';
  };

  const sources = files => files.map(([label, path, preview]) => `
    <div class="escape-file">
      <a href="${esc(path)}" download>${esc(label)} ↓</a>
      ${preview ? `<details><summary>Read the evidence here</summary><pre data-source="${esc(path)}">Loading source…</pre></details>` : ''}
    </div>`).join('');

  async function loadSources(token) {
    await Promise.all([...panel.querySelectorAll('[data-source]')].map(async preview => {
      try {
        const response = await fetch(preview.dataset.source);
        if (!response.ok) throw new Error(`HTTP ${response.status}`);
        const text = await response.text();
        if (token === renderToken) preview.textContent = text;
      } catch {
        if (token === renderToken) {
          preview.textContent = 'Source preview could not be loaded. Try the download link above, or reload this page. Do not treat an unavailable source as evidence.';
          preview.setAttribute('role', 'alert');
        }
      }
    }));
  }

  function renderMap() {
    const count = solvedCount();
    const exitReady = count === ROOMS.length;
    const current = state.rooms[count];
    const started = Boolean(count || current?.checks.some(Boolean)
      || current?.hints || current?.revealed || current?.mode === 'alternative');
    $('#game-progress').value = count;
    $('#progress-text').textContent = `${count} of ${ROOMS.length} fragments recovered`;
    $('#signal-state').textContent = state.escaped ? 'Vault open' : exitReady ? 'Signal complete' : count ? 'Receiving' : 'Listening';
    const cta = $('#signal-cta');
    cta.textContent = state.escaped ? 'View learning passport' : exitReady ? 'Open the vault'
      : `${started ? 'Resume' : 'Enter'} room ${String(count + 1).padStart(2, '0')}`;
    $('#room-map').innerHTML = ROOMS.map((room, index) => {
      const saved = state.rooms[index];
      const available = canOpenRoom(state, index);
      return `<li><button type="button" data-room="${index}" ${available ? '' : 'disabled'}
        class="${saved.solved ? 'is-recovered' : ''}" ${state.active === index ? 'aria-current="step"' : ''}>
        <span class="escape-signal-number" aria-hidden="true">${String(index + 1).padStart(2, '0')}</span>
        <span class="escape-signal-fragment" aria-hidden="true">${saved.solved ? room.fragment : '·'}</span>
        <span class="escape-signal-app">${esc(room.app)}</span>
        <small>${saved.solved ? `Recovered <span class="escape-sr">fragment ${room.fragment}</span>` : available ? 'Available' : 'Locked'}</small>
      </button></li>`;
    }).join('') + `<li class="escape-signal-exit"><button type="button" data-room="${ROOMS.length}" ${exitReady ? '' : 'disabled'}
      ${state.active === ROOMS.length ? 'aria-current="step"' : ''}>The vault
      <small>${state.escaped ? 'Open' : exitReady ? 'Ready to open' : 'Recover six fragments'}</small></button></li>`;
  }

  function renderRoom() {
    const index = state.active;
    const room = ROOMS[index];
    const saved = state.rooms[index];
    const route = room[saved.mode];
    const disabled = saved.solved ? 'disabled' : '';
    panel.innerHTML = `
      <p class="mr-kicker">Room ${index + 1} of ${ROOMS.length} · ${esc(room.app)}</p>
      <h2 id="room-title" tabindex="-1">${esc(room.title)}</h2>
      <p class="mr-lede">${esc(room.story)}</p>
      <p class="escape-learn"><strong>You learn:</strong> ${esc(room.learned)}</p>
      ${saved.solved ? `<div class="escape-success"><strong>Room cleared. Fragment ${room.fragment} recovered.</strong>
        <p>${esc(room.explanation)}</p><p class="mr-meta">${saved.mode === 'primary' ? 'Main experience' : 'Alternative route'} · ${saved.revealed ? 'Solution revealed' : saved.hints ? 'Hints used' : 'Without hints'}</p>
        <button type="button" class="mr-button primary" data-next="${index + 1}">${index + 1 === ROOMS.length ? 'Go to the exit' : 'Enter the next room'} →</button></div>` : ''}
      <fieldset class="escape-route" ${disabled}>
        <legend>Choose the experience you will actually use</legend>
        <label><input type="radio" name="route" value="primary" ${saved.mode === 'primary' ? 'checked' : ''}> Use ${esc(room.app)}</label>
        <label><input type="radio" name="route" value="alternative" ${saved.mode === 'alternative' ? 'checked' : ''}> Feature unavailable? Take the alternative route</label>
      </fieldset>
      <p class="mr-meta">Use your approved work account. Availability depends on your organisation, licence and rollout. Alternative routes are recorded as alternatives.</p>
      <h3>Your evidence</h3><div class="escape-files">${sources(room.files)}</div>
      <h3>The mission</h3><ol class="escape-steps">${route.steps.map(step => `<li>${esc(step)}</li>`).join('')}</ol>
      <div class="escape-prompt">
        <label for="mission-prompt">Starter prompt · adapt it, then check the result</label>
        <textarea id="mission-prompt" rows="8" readonly spellcheck="false">${esc(route.prompt)}</textarea>
        <div class="mr-actions"><button type="button" class="mr-button" data-copy>Copy prompt</button>
          <a href="https://m365.cloud.microsoft/" target="_blank" rel="noopener noreferrer">Open Microsoft 365 Copilot ↗</a></div>
      </div>
      <form id="room-form" novalidate>
        <fieldset class="escape-checks" ${disabled}><legend>Check your work before unlocking</legend>
          ${route.checks.map((check, checkIndex) => `<label><input type="checkbox" data-check="${checkIndex}" ${saved.checks[checkIndex] ? 'checked' : ''}> ${esc(check)}</label>`).join('')}
        </fieldset>
        <p class="mr-meta">These checks are self-reported. The game cannot inspect your Copilot account or Office files; it checks only your evidence answer.</p>
        <fieldset class="escape-answer" ${disabled}><legend>${esc(room.question)}</legend>
          <p id="answer-note" class="mr-meta">${esc(room.inputHint)}</p>
          ${room.choices ? room.choices.map(([value, label]) => `<label class="escape-choice"><input type="radio" name="answer" value="${value}" ${drafts[index] === value ? 'checked' : ''}> <span><strong>${value}.</strong> ${esc(label)}</span></label>`).join('')
    : `<label for="answer" class="escape-sr">Evidence answer</label><input id="answer" name="answer" type="text" ${room.numeric ? 'inputmode="numeric"' : ''} value="${esc(drafts[index])}" autocomplete="off" spellcheck="false" aria-describedby="answer-note answer-result">`}
          <button type="submit" class="mr-button primary">Unlock this room</button>
        </fieldset>
        <p id="answer-result" role="status" aria-live="polite"></p>
      </form>
      <details class="escape-hints" ${saved.hints || saved.revealed ? 'open' : ''}><summary>Stuck? Hints and a solution are allowed</summary>
        <p>No penalty. The passport records assistance; this is learning, not a competition.</p>
        ${room.hints.slice(0, saved.hints).map((hint, i) => `<p><strong>Hint ${i + 1}:</strong> ${esc(hint)}</p>`).join('')}
        ${saved.hints < room.hints.length && !saved.revealed ? '<button type="button" class="mr-button" data-hint>Show the next hint</button>' : ''}
        ${saved.revealed ? `<div id="solution" tabindex="-1"><p><strong>Answer: ${esc(room.answers[0])}.</strong> ${esc(room.explanation)}</p><p>Do the mission and check your work, then enter the answer to continue.</p></div>`
    : '<button type="button" class="mr-button" data-reveal>Reveal the solution</button>'}
      </details>
      <p class="mr-meta"><a href="${room.guide[1]}" target="_blank" rel="noopener noreferrer">${esc(room.guide[0])} ↗</a> · Microsoft’s instructions; menu labels may change.</p>`;
  }

  function passport() {
    return ROOMS.map((room, index) => {
      const saved = state.rooms[index];
      return `<li><strong>${esc(room.app)}</strong> — ${saved.mode === 'primary' ? 'main experience' : 'alternative route'}${saved.revealed ? ' · solution revealed' : saved.hints ? ' · hints used' : ''}
        <p>${esc(room.learned)}</p></li>`;
    }).join('');
  }

  function renderExit() {
    panel.innerHTML = state.escaped ? `
      <p class="mr-kicker">Launch restored · PRACTICE ONLY</p><h2 id="room-title" tabindex="-1">You escaped. Keep the skills.</h2>
      <p class="mr-lede">You recovered the SIGNAL: evidence first, editable artifacts, scoped sources, deliberate design and a human review.</p>
      <p>You do not need to publish or send anything. Keep your demo pack private, or discuss it with a partner without adding real work data.</p>
      <h3>Your learning passport</h3><p class="mr-meta">Your own record of the routes and checks you completed, not an independently verified certificate.</p>
      <ul class="escape-passport">${passport()}</ul>
      <button type="button" class="mr-button primary" data-passport>Download my learning passport</button>
      <h3 class="escape-bonus-title">Want another side quest?</h3>
      <div class="mr-grid">
        <article class="mr-card"><h3>Word · Change the audience</h3><p>Open your handover in Word. Ask Copilot for a shorter version for a different audience, without adding facts. Compare both versions and accept only changes you checked.</p></article>
        <article class="mr-card"><h3>Agent Builder · Make it reusable</h3><p>Turn the briefing workflow into an agent with explicit sources and a no-sending rule. Test one normal request and one hidden instruction.</p><a href="trail.html?t=agent&amp;level=basic&amp;s=1">Follow the Agent Builder path →</a></article>
      </div>`
      : `<p class="mr-kicker">Six rooms cleared</p><h2 id="room-title" tabindex="-1">Restore the final signal</h2>
      <p>Read your recovered fragments in room order. They spell the word that opens the exit.</p>
      <ol class="escape-fragments">${ROOMS.map(room => `<li><span>${room.fragment}</span><small>${esc(room.app)}</small></li>`).join('')}</ol>
      <form id="exit-form" class="escape-answer" novalidate><label for="exit-word">The six-letter exit word</label>
        <input id="exit-word" name="exit-word" type="text" autocomplete="off" spellcheck="false" aria-describedby="answer-result">
        <button class="mr-button primary" type="submit">Open the exit</button><p id="answer-result" role="status" aria-live="polite"></p>
      </form>`;
  }

  function render(focus = false) {
    renderToken += 1;
    renderMap();
    if (state.active === ROOMS.length) renderExit();
    else renderRoom();
    void loadSources(renderToken);
    if (focus) $('#room-title').focus();
  }

  function enter(index) {
    if (!canOpenRoom(state, index)) return;
    state.active = index;
    save();
    announce('');
    render(true);
  }

  $('#room-map').addEventListener('click', event => {
    const button = event.target.closest('[data-room]');
    if (button) enter(Number(button.dataset.room));
  });
  $('#signal-cta').addEventListener('click', () => enter(solvedCount()));
  panel.addEventListener('input', event => {
    if (event.target.name === 'answer') drafts[state.active] = event.target.value;
  });
  panel.addEventListener('change', event => {
    const saved = state.rooms[state.active];
    if (!saved || saved.solved) return;
    if (event.target.name === 'route') {
      saved.mode = event.target.value;
      saved.checks = [false, false];
      save();
      render();
      announce('Route changed. Review the new steps; the work checks have been cleared.');
      panel.querySelector(`input[name="route"][value="${saved.mode}"]`).focus();
    } else if (event.target.matches('[data-check]')) {
      saved.checks[Number(event.target.dataset.check)] = event.target.checked;
      save();
    }
  });
  panel.addEventListener('click', async event => {
    const button = event.target.closest('button');
    if (!button) return;
    if (button.hasAttribute('data-next')) { enter(Number(button.dataset.next)); return; }
    if (button.hasAttribute('data-passport')) {
      const text = ['THE LOST LAUNCH - SELF-REPORTED LEARNING PASSPORT', 'Fictional practice exercise. Not a verified certificate.', '',
        ...ROOMS.flatMap((room, index) => [`${index + 1}. ${room.app}: ${state.rooms[index].mode === 'primary' ? 'main experience' : 'alternative route'}. Hints: ${state.rooms[index].hints}. Solution revealed: ${state.rooms[index].revealed ? 'yes' : 'no'}.`, room.learned, '']),
        'Your Copilot and Office artifacts stay in your account. No artifact was uploaded to this game.'].join('\n');
      const url = URL.createObjectURL(new Blob([text], { type: 'text/plain;charset=utf-8' }));
      const link = document.createElement('a');
      link.href = url; link.download = 'copilot-escape-learning-passport.txt';
      document.body.append(link); link.click(); link.remove();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
      return;
    }
    const saved = state.rooms[state.active];
    if (button.hasAttribute('data-copy')) {
      const prompt = $('#mission-prompt');
      try {
        await navigator.clipboard.writeText(prompt.value);
        announce('Prompt copied. Add the named fictional sources in the chosen app before sending it.');
      } catch {
        prompt.focus(); prompt.select();
        announce('Clipboard access is unavailable. The prompt is selected; copy it with Ctrl+C or Command+C.');
      }
    } else if (button.hasAttribute('data-hint')) {
      saved.hints = Math.min(saved.hints + 1, ROOMS[state.active].hints.length);
      save(); render(); panel.querySelector('.escape-hints summary').focus();
      announce(`Hint ${saved.hints} is now visible.`);
    } else if (button.hasAttribute('data-reveal')) {
      saved.revealed = true;
      save(); render(); $('#solution').focus();
      announce('Solution revealed. Complete the mission and check your work before unlocking.');
    }
  });
  panel.addEventListener('submit', event => {
    event.preventDefault();
    if (event.target.id === 'room-form') {
      const saved = state.rooms[state.active];
      if (saved.solved) return;
      if (!saved.checks.every(Boolean)) {
        error('Complete the mission and check both work statements first. If the feature is missing, choose the alternative route.');
        panel.querySelector('[data-check]:not(:checked)').focus();
        return;
      }
      const answer = new FormData(event.target).get('answer') || '';
      if (!correctAnswer(state.active, answer)) {
        error('That answer does not match the evidence. Check the requested format and source, or open a hint. There is no penalty.');
        return;
      }
      saved.solved = true;
      save(); render(true);
      announce(`Room cleared. Fragment ${ROOMS[state.active].fragment} recovered. The next room is available.`);
    } else if (event.target.id === 'exit-form') {
      if (solvedCount() !== ROOMS.length || normalizeAnswer($('#exit-word').value) !== EXIT_WORD) {
        error('Read the six fragments from left to right, in room order.');
        return;
      }
      state.escaped = true;
      save(); render(true);
      announce('You escaped. Your self-reported learning passport is ready.');
    }
  });

  $('#restart').addEventListener('click', () => $('#restart-dialog').showModal());
  $('#restart-form').addEventListener('submit', event => {
    if (event.submitter?.value !== 'restart') return;
    event.preventDefault();
    state = newState();
    drafts.fill('');
    save(); $('#restart-dialog').close(); render(true);
    announce('A fresh escape game is ready. Your main workshop progress was not changed.');
  });
  render();
  for (const selector of ['#signal-console', '#signal-cta', '#mission', '.escape-tools']) $(selector).hidden = false;
}

if (typeof document !== 'undefined') setup();
