(() => {
  const status = document.querySelector('#agent-status');
  document.querySelectorAll('[data-slot]').forEach((slot) => {
    const template = document.getElementById(`tpl-${slot.dataset.slot}`);
    if (template) slot.append(template.content.cloneNode(true));
  });
  document.querySelectorAll('[data-demo-start]').forEach((video) => {
    const play = document.createElement('button');
    play.type = 'button';
    play.className = 'mr-button';
    play.textContent = 'Load video (YouTube)';
    play.addEventListener('click', () => {
      const player = document.createElement('iframe');
      const source = new URL('https://www.youtube-nocookie.com/embed/dlS2meHJWAk');
      source.searchParams.set('start', video.dataset.demoStart);
      player.src = source.href;
      player.title = `Microsoft Mechanics: ${video.dataset.demoTitle}`;
      player.referrerPolicy = 'strict-origin-when-cross-origin';
      player.allow = 'encrypted-media; picture-in-picture; fullscreen';
      video.replaceChildren(player);
      player.focus();
    });
    video.append(play);
  });

  document.querySelectorAll('.mr-prompt').forEach((prompt) => {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'mr-button';
    button.textContent = 'Copy';
    button.setAttribute('aria-label', `Copy: ${prompt.dataset.label}`);
    button.addEventListener('click', async () => {
      try {
        await navigator.clipboard.writeText(prompt.textContent.trim());
        status.textContent = `Copied: ${prompt.dataset.label}`;
        button.textContent = 'Copied';
      } catch {
        const range = document.createRange();
        range.selectNodeContents(prompt);
        const selection = window.getSelection();
        selection.removeAllRanges();
        selection.addRange(range);
        status.textContent = 'Automatic copying is unavailable. Copy the selected text manually.';
        button.textContent = 'Text selected. Copy manually.';
      }
    });
    prompt.after(button);
  });

  const checklist = (type, storageKey, render) => {
    const checks = [...document.querySelectorAll(`[data-${type}]`)];
    try {
      const saved = JSON.parse(localStorage.getItem(storageKey) || '[]');
      if (!Array.isArray(saved)) throw new TypeError('Expected a list of completed tasks');
      checks.forEach((check) => { check.checked = saved.includes(check.dataset[type]); });
    } catch {
      status.textContent = 'Saved progress could not be loaded.';
    }

    const update = () => {
      const completed = checks.filter((check) => check.checked);
      render(checks, completed.length);
      return completed.map((check) => check.dataset[type]);
    };
    update();
    checks.forEach((check) => {
      check.addEventListener('change', () => {
        const completed = update();
        try {
          localStorage.setItem(storageKey, JSON.stringify(completed));
        } catch {
          status.textContent = 'Progress will be lost when you leave this page.';
        }
      });
    });
  };

  const hub = document.querySelector('#agent-hub');
  const casePanels = [...document.querySelectorAll('[data-case-panel]')];
  const modesKey = 'munich-re-agent-modes-v1';
  const openedKey = 'munich-re-agent-opened-v1';
  const load = (key, fallback) => {
    try {
      const value = JSON.parse(localStorage.getItem(key));
      return value ?? fallback;
    } catch {
      return fallback;
    }
  };
  const save = (key, value) => {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch {
      status.textContent = 'Progress will be lost when you leave this page.';
    }
  };
  let opened = load(openedKey, []);
  if (!Array.isArray(opened)) opened = [];
  let modes = load(modesKey, {});
  if (typeof modes !== 'object' || Array.isArray(modes)) modes = {};

  const modeFor = (key) => {
    if (modes[key] === 'guided' || modes[key] === 'compact') return modes[key];
    return opened.length === 0 || opened[0] === key ? 'guided' : 'compact';
  };

  function applyMode(panel) {
    const key = panel.id;
    const mode = modeFor(key);
    panel.dataset.mode = mode;
    panel.querySelectorAll(`input[name="mode-${key}"]`).forEach((radio) => { radio.checked = radio.value === mode; });
    const hint = panel.querySelector('[data-mode-hint]');
    if (modes[key]) hint.textContent = mode === 'guided' ? 'Guided shows every click with screenshots. Switch to Compact for the case and prompts only.' : 'Compact shows the case and the prompts. Switch to Guided for every click with screenshots.';
    else if (opened[0] === key) hint.textContent = 'This is your first agent, so Guided is selected. Switch any time.';
    else hint.textContent = 'You have built an agent before, so Compact is selected. Switch to Guided for every click with screenshots.';
  }

  function renderHub() {
    casePanels.forEach((panel) => {
      const key = panel.id;
      const tile = document.querySelector(`[data-tile="${key}"]`);
      const finished = panel.querySelector('[data-case]').checked;
      const state = finished ? 'Done' : opened.includes(key) ? 'In progress' : 'Not started';
      const chip = tile.querySelector('[data-chip-status]');
      chip.textContent = state;
      chip.classList.toggle('is-done', finished);
      chip.classList.toggle('is-progress', state === 'In progress');
      tile.querySelector('[data-chip-mode]').textContent = modeFor(key) === 'guided' ? 'Guided' : 'Compact';
    });
  }

  function setMode(panel, mode) {
    modes[panel.id] = mode;
    save(modesKey, modes);
    applyMode(panel);
    renderHub();
  }

  casePanels.forEach((panel) => {
    panel.querySelectorAll('input[type="radio"]').forEach((radio) => radio.addEventListener('change', () => setMode(panel, radio.value)));
    panel.querySelectorAll('[data-set-mode]').forEach((button) => button.addEventListener('click', () => setMode(panel, button.dataset.setMode)));
    applyMode(panel);
  });

  const guides = [...document.querySelectorAll('[data-ready-guide]')];
  checklist('ready', 'munich-re-ready-agents-v1', (checks, completed) => {
    document.querySelector('#ready-count').textContent = `${completed} of ${checks.length} ready-made agent tasks completed`;
    const next = checks.findIndex((check) => !check.checked);
    if (next !== -1) guides[next].open = true;
    checks.forEach((check, i) => { check.disabled = next !== -1 && i > next && !check.checked; });
  });

  let allCasesDone = false;
  checklist('case', 'munich-re-agent-builder-v1', (checks, completed) => {
    allCasesDone = completed === checks.length;
    document.querySelector('#case-count').textContent = `${completed} of ${checks.length} use cases completed`;
    document.querySelector('#case-locked').hidden = allCasesDone;
    document.querySelectorAll('[data-all-cases]').forEach((item) => { item.hidden = !allCasesDone; });
  });

  checklist('check', 'munich-re-agent-checks-v1', () => {});
  renderHub();
  document.querySelectorAll('[data-case]').forEach((check) => check.addEventListener('change', renderHub));

  const stages = [...document.querySelectorAll('[data-stage]')];
  const links = [...document.querySelectorAll('.mr-agent-rail a')];
  const progress = document.querySelector('#agent-progress');
  const bonus = document.querySelector('#bonus');
  const bonusDone = document.querySelector('#agent-bonus-done');
  const storageKey = 'munich-re-agent-stages-v1';
  const done = new Set();
  try {
    const stored = localStorage.getItem(storageKey);
    const saved = JSON.parse(stored ?? '[]');
    if (!Array.isArray(saved)) throw new TypeError('Expected a list of completed steps');
    saved.filter((id) => id === 'bonus' || stages.some((stage) => stage.id === id)).forEach((id) => done.add(id));
    if (stored === null) {
      if (!document.querySelector('[data-ready]:not(:checked)')) done.add('try');
    }
    if (allCasesDone) done.add('use-cases');
    else done.delete('use-cases');
  } catch {
    status.textContent = 'Saved progress could not be loaded.';
  }

  const controls = stages.map((stage) => {
    const next = stage.querySelector('[data-next]');
    const gated = next?.hasAttribute('data-all-cases');
    const label = next?.textContent;
    const nextStep = next ? stages.findIndex(({ id }) => next.hash === `#${id}`) + 1 : 0;
    const completion = document.createElement('div');
    completion.className = 'mr-agent-completion';
    const row = document.createElement('div');
    row.className = 'done-row';
    completion.append(row);

    const toggle = document.createElement('button');
    toggle.type = 'button';
    toggle.className = next ? 'linkish done-btn' : 'mr-button primary';
    toggle.addEventListener('click', () => setDone(stage.id, !done.has(stage.id)));

    if (next) {
      if (!gated) {
        const skip = document.createElement('a');
        skip.href = next.getAttribute('href');
        skip.textContent = 'Skip ahead without marking it done';
        const note = document.createElement('p');
        note.className = 'small muted';
        note.append('Not finished? ', skip, '.');
        completion.append(note);
      }
      next.addEventListener('click', () => setDone(stage.id, true));
    }
    if (!gated) row.append(toggle);
    if (next) row.append(next);
    (stage.querySelector('[data-completion-host]') || stage).append(completion);
    return { stage, next, nextStep, label, toggle };
  });

  let current;
  function showStage(moveFocus) {
    let id = location.hash.slice(1);
    try { id = decodeURIComponent(id); } catch { /* Leave malformed anchors unmatched. */ }
    const target = document.getElementById(id);
    current = target?.closest('[data-stage], #bonus') || stages[0];
    const locked = !allCasesDone && (current.id === 'one-chat' || current === bonus);
    if (locked) current = document.querySelector('#use-cases');
    [...stages, bonus].forEach((stage) => { stage.hidden = stage !== current; });
    const casePanel = current.id === 'use-cases' && !locked ? target?.closest('[data-case-panel]') : null;
    hub.hidden = Boolean(casePanel);
    casePanels.forEach((panel) => { panel.hidden = panel !== casePanel; });
    if (casePanel && !opened.includes(casePanel.id)) {
      opened.push(casePanel.id);
      save(openedKey, opened);
      casePanels.forEach(applyMode);
      renderHub();
    }
    renderProgress();
    if (!moveFocus || id === 'main') return;
    const heading = [...current.querySelectorAll('h2')].find((item) => !item.closest('[hidden]'));
    heading.tabIndex = -1;
    heading.focus({ preventScroll: true });
    const destination = !locked && target && target !== current && current.contains(target) ? target : current;
    destination.scrollIntoView({ block: 'start' });
  }

  function renderProgress() {
    controls.forEach(({ stage, next, nextStep, label, toggle }, index) => {
      const completed = done.has(stage.id);
      const link = links[index];
      link.parentElement.classList.toggle('done', completed);
      link.parentElement.classList.toggle('on', current === stage);
      link.textContent = completed ? '✓' : String(index + 1);
      link.setAttribute('aria-label', `Step ${index + 1}: ${link.title}${completed ? ' (done)' : ''}`);
      if (current === stage) link.setAttribute('aria-current', 'step');
      else link.removeAttribute('aria-current');
      toggle.textContent = completed ? 'Undo done' : next ? 'Mark as done and stay here' : 'Mark as done';
      toggle.setAttribute('aria-pressed', String(completed));
      if (next) next.textContent = `${completed ? '✓ Done' : 'Done'} · Step ${nextStep}: ${label} →`;
    });
    progress.textContent = `${stages.filter(({ id }) => done.has(id)).length} of ${stages.length} steps done`;
    bonusDone.textContent = done.has('bonus') ? 'Undo bonus completion' : 'Mark bonus as done';
    bonusDone.setAttribute('aria-pressed', String(done.has('bonus')));
  }

  function setDone(id, completed) {
    if (completed) done.add(id);
    else done.delete(id);
    renderProgress();
    try {
      localStorage.setItem(storageKey, JSON.stringify([...done]));
    } catch {
      status.textContent = 'Progress will be lost when you leave this page.';
    }
  }

  stages.forEach((stage) => {
    const checks = [...stage.querySelectorAll('[data-check], [data-ready], [data-case]')];
    checks.forEach((check) => check.addEventListener('change', () => {
      if (check.hasAttribute('data-case')) {
        setDone(stage.id, allCasesDone);
      } else if (check.checked && checks.every((item) => item.checked)) {
        setDone(stage.id, true);
      }
    }));
  });
  bonusDone.addEventListener('click', () => setDone('bonus', !done.has('bonus')));
  document.addEventListener('click', (event) => {
    const shot = event.target.closest && event.target.closest('.mr-shot img');
    if (shot) window.open(shot.currentSrc || shot.src, '_blank', 'noopener');
  });
  window.addEventListener('hashchange', () => showStage(true));
  showStage(Boolean(location.hash));
})();
