// Landing page: reads the progress this browser already saved and offers a "Continue" shortcut.
(() => {
  const read = (key) => { try { return JSON.parse(localStorage.getItem(key) || 'null'); } catch { return null; } };

  const STAGES = [
    ['learn', 'Learn the basics'], ['try', 'Try Microsoft agents'], ['starter', 'Build your first agent'],
    ['starter-testing', 'Test your agent'], ['starter-saving', 'Create, update and share'], ['knowledge', 'Add knowledge'],
    ['skills', 'Add skills'], ['use-cases', 'Build the practice agents'], ['one-chat', 'Switch agents in one chat'],
  ];
  const APPS = { xls: 'Excel', ppt: 'PowerPoint' };
  const links = [];

  const saved = read('munich-re-agent-stages-v1');
  const finished = new Set(Array.isArray(saved) ? saved : []);
  const agentDone = STAGES.filter(([id]) => finished.has(id)).length;
  const next = STAGES.find(([id]) => !finished.has(id));
  const agentCard = document.querySelector('#agents');
  if (agentDone && agentCard) {
    agentCard.classList.add('is-active');
    const bar = agentCard.querySelector('.home-bar');
    const label = agentCard.querySelector('.home-barlabel');
    bar.firstElementChild.style.width = `${Math.round((agentDone / STAGES.length) * 100)}%`;
    bar.hidden = false;
    label.textContent = `${agentDone} of ${STAGES.length} steps done`;
    label.hidden = false;
    const cta = agentCard.querySelector('.mr-button.primary');
    cta.textContent = next ? `Continue: ${next[1]}` : 'Review the agent path';
    cta.href = next ? `agents.html#${next[0]}` : 'agents.html';
    links.push({ href: cta.href, text: `Agent Builder · ${label.textContent}`, cta: next ? 'Continue' : 'Review' });
  }

  const basic = read('munich-re-basic-v1');
  const doneKeys = Object.keys(basic && typeof basic.done === 'object' && basic.done ? basic.done : {});
  Object.keys(APPS).forEach((trail) => {
    const count = doneKeys.filter((key) => key.startsWith(`${trail}-`)).length;
    const badge = document.querySelector(`[data-prog="${trail}"]`);
    if (count && badge) badge.textContent = `✓ ${count} done`;
  });
  const trail = basic && basic.trail;
  if (APPS[trail] && doneKeys.some((key) => key.startsWith(`${trail}-`))) {
    const level = basic.level === 'advanced' ? 'advanced' : 'basic';
    const count = doneKeys.filter((key) => key.startsWith(`${trail}-`)).length;
    links.push({ href: `trail.html?t=${trail}&level=${level}`, text: `${APPS[trail]} · ${count} ${count === 1 ? 'step' : 'steps'} done`, cta: 'Resume' });
  }

  const strip = document.querySelector('#resume');
  if (!strip || !links.length) return;
  const holder = strip.querySelector('.home-resume-links');
  links.forEach(({ href, text, cta }) => {
    const a = document.createElement('a');
    a.className = 'mr-button';
    a.href = href;
    a.textContent = `${cta}: ${text}`;
    holder.append(a);
  });
  strip.hidden = false;
})();
