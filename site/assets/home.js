// Landing page: reads the progress this browser already saved and offers a "Continue" shortcut.
(() => {
  const read = (key) => { try { return JSON.parse(localStorage.getItem(key) || 'null'); } catch { return null; } };

  const APPS = { xls: 'Excel', ppt: 'PowerPoint' };
  const AGENT_STEPS = 7;
  const AGENT_KEYS = ['munich-re-agent-stages-v1', 'munich-re-ready-agents-v1', 'munich-re-agent-builder-v1', 'munich-re-agent-checks-v1', 'munich-re-agent-modes-v1', 'munich-re-agent-opened-v1'];
  const links = [];
  const BASIC_KEY = 'munich-re-basic-v1';

  // Remove one trail's progress from the shared state; the other trail keeps its own.
  const pruneTrail = (prefixes) => {
    const s = read(BASIC_KEY); if (!s) return;
    const mine = (k) => prefixes.some((p) => k.startsWith(p));
    ['done', 'seen', 'polls', 'quizzes', 'badges'].forEach((f) => {
      if (s[f] && typeof s[f] === 'object') Object.keys(s[f]).forEach((k) => { if (mine(k)) delete s[f][k]; });
    });
    if (prefixes.includes('agent-')) {
      delete s.firstCase;
      delete s.modes;
    }
    if (s.trail && prefixes.some((p) => p === `${s.trail}-`)) delete s.trail;
    try { localStorage.setItem(BASIC_KEY, JSON.stringify(s)); } catch { /* storage blocked */ }
  };

  const basic = read(BASIC_KEY);
  const doneKeys = Object.keys(basic && typeof basic.done === 'object' && basic.done ? basic.done : {});
  const agentDoneKeys = doneKeys.filter((key) => key.startsWith('agent-'));
  const agentDone = agentDoneKeys.length;
  const agentCard = document.querySelector('#agents');
  if (agentDone && agentCard) {
    const nextStep = Array.from({ length: AGENT_STEPS }, (_, i) => i + 1).find((n) => !basic.done[`agent-${n}`]);
    const chooseCase = basic.firstCase || !nextStep || nextStep >= 3;
    agentCard.classList.add('is-active');
    const bar = agentCard.querySelector('.home-bar');
    const label = agentCard.querySelector('.home-barlabel');
    bar.firstElementChild.style.width = `${Math.round((agentDone / AGENT_STEPS) * 100)}%`;
    bar.hidden = false;
    label.textContent = `${agentDone} of ${AGENT_STEPS} steps done`;
    label.hidden = false;
    const cta = agentCard.querySelector('.home-start');
    cta.querySelector('span').textContent = !nextStep ? 'Review the agent path' : chooseCase ? 'Continue: choose an agent' : `Continue: step ${nextStep}`;
    cta.href = `trail.html?t=agent&level=basic&s=${chooseCase ? 'agents' : nextStep}`;
    links.push({ href: cta.href, text: `Agent Builder · ${label.textContent}`, cta: nextStep ? 'Continue' : 'Review', name: 'Agent Builder', keys: AGENT_KEYS, onReset: () => pruneTrail(['agent-']) });
  }

  Object.keys(APPS).forEach((trail) => {
    const count = doneKeys.filter((key) => key.startsWith(`${trail}-`)).length;
    const badge = document.querySelector(`[data-prog="${trail}"]`);
    if (count && badge) badge.textContent = `✓ ${count} done`;
  });
  const basicCount = doneKeys.filter((key) => /^(xls|ppt)-/.test(key)).length;
  const trail = basic && basic.trail;
  if (basicCount) {
    const t = APPS[trail] ? trail : (doneKeys.find((key) => /^(xls|ppt)-/.test(key)) || '').slice(0, 3);
    const level = basic.level === 'advanced' ? 'advanced' : 'basic';
    links.push({ href: `trail.html?t=${t}&level=${level}`, text: `${APPS[t]} · ${basicCount} ${basicCount === 1 ? 'step' : 'steps'} done`, cta: 'Resume', name: 'Copilot Skills', keys: [], onReset: () => pruneTrail(['xls-', 'ppt-']) });
  }
  const strip = document.querySelector('#resume');
  if (!strip || !links.length) return;
  const holder = strip.querySelector('.home-resume-links');
  links.forEach(({ href, text, cta, name, keys, onReset }) => {
    const item = document.createElement('div');
    item.className = 'home-resume-item';
    const a = document.createElement('a');
    a.className = 'mr-button';
    a.href = href;
    a.textContent = `${cta}: ${text}`;
    const reset = document.createElement('button');
    reset.type = 'button';
    reset.className = 'home-reset';
    reset.textContent = 'Reset';
    reset.setAttribute('aria-label', `Reset progress: ${name}`);
    const ask = document.createElement('span');
    ask.className = 'home-reset-ask';
    ask.hidden = true;
    ask.setAttribute('role', 'group');
    ask.setAttribute('aria-label', `Confirm reset: ${name}`);
    ask.append(`Delete ${name} progress? `);
    const yes = document.createElement('button');
    yes.type = 'button';
    yes.className = 'home-reset is-danger';
    yes.textContent = 'Yes, reset';
    const no = document.createElement('button');
    no.type = 'button';
    no.className = 'home-reset';
    no.textContent = 'Cancel';
    ask.append(yes, no);
    reset.addEventListener('click', () => { reset.hidden = true; ask.hidden = false; yes.focus(); });
    no.addEventListener('click', () => { ask.hidden = true; reset.hidden = false; reset.focus(); });
    yes.addEventListener('click', () => {
      if (onReset) onReset();
      keys.forEach((key) => { try { localStorage.removeItem(key); } catch { /* storage blocked */ } });
      location.reload();
    });
    item.append(a, reset, ask);
    holder.append(item);
  });
  strip.hidden = false;
})();
