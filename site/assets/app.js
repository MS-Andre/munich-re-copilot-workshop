// Shared behaviour for the original exercises: state, top bar, skill drawer and copy buttons.
(function () {
  const ADV = window.ADV;
  const KEY = 'munich-re-basic-v1';
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  ADV.reduce = reduce;

  // ---------- state ----------
  const blank = () => ({ trail: null, quiz: [], clippy: false, done: {}, quests: {}, skills: {}, badges: {}, seen: {}, radio: {}, fill: {}, name: '', souvenir: '' });
  ADV.load = () => { try { return Object.assign(blank(), JSON.parse(localStorage.getItem(KEY) || '{}')); } catch { return blank(); } };
  ADV.save = (s) => { try { localStorage.setItem(KEY, JSON.stringify(s)); } catch { /* private mode: state lives for this page only */ } };
  ADV.state = ADV.load();
  ADV.update = (fn) => { fn(ADV.state); ADV.save(ADV.state); ADV.renderDrawer(); };
  ADV.reset = () => { ADV.state = blank(); ADV.save(ADV.state); location.href = 'index.html'; };

  const $ = (sel, root = document) => root.querySelector(sel);
  ADV.$ = $;
  ADV.esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  ADV.param = (k) => new URLSearchParams(location.search).get(k);

  // ---------- toast ----------
  let toastTimer;
  ADV.toast = (msg) => {
    let t = $('.toast');
    if (!t) { t = document.createElement('div'); t.className = 'toast'; t.setAttribute('role', 'status'); t.setAttribute('aria-live', 'polite'); document.body.appendChild(t); }
    t.textContent = msg; t.classList.add('show');
    clearTimeout(toastTimer); toastTimer = setTimeout(() => t.classList.remove('show'), 2600);
  };

  // ---------- copy ----------
  ADV.copy = async (text, btn) => {
    try { await navigator.clipboard.writeText(text); }
    catch {
      const ta = document.createElement('textarea'); ta.value = text; ta.setAttribute('readonly', ''); ta.style.position = 'fixed'; ta.style.opacity = '0';
      document.body.appendChild(ta); ta.select(); try { document.execCommand('copy'); } catch { /* ignore */ } ta.remove();
    }
    if (btn) { const old = btn.textContent; btn.textContent = 'Copied ✓'; btn.classList.add('copied'); setTimeout(() => { btn.textContent = old; btn.classList.remove('copied'); }, 1600); }
    ADV.toast('Copied. Paste it into Copilot.');
    document.dispatchEvent(new CustomEvent('adv:copied', { detail: text }));
  };
  document.addEventListener('click', (e) => {
    const b = e.target.closest('[data-copy]');
    if (b) ADV.copy(b.getAttribute('data-copy'), b);
  });
  // why: what the prompt makes Copilot do. A list of strings, or { steps: [...], exact: 'detailed prompt' }.
  let whyId = 0;
  ADV.promptBox = (tpl, why) => {
    const text = ADV.fill(tpl);
    const w = Array.isArray(why) ? { steps: why } : why;
    const id = w ? `why-${++whyId}` : '';
    const panel = w ? `<div class="why" id="${id}" hidden><p class="why-h">What Copilot does with this prompt</p><ol>${(w.steps || []).map((x) => `<li>${x}</li>`).join('')}</ol>${w.check ? `<p class="why-check">✓ ${w.check}</p>` : ''}${w.exact ? `<p class="v-label">Numbers don’t match? The detailed version</p>${ADV.promptBox(w.exact)}` : ''}</div>` : '';
    return `<div class="prompt${text.includes('\n') ? ' multi' : ''}"${ADV.isTpl(tpl) ? ` data-tpl="${ADV.esc(tpl)}"` : ''}><div class="p-body"><q>${ADV.esc(text)}</q>${w ? `<button type="button" class="why-btn" aria-expanded="false" aria-controls="${id}"><span aria-hidden="true">ⓘ</span> What it does</button>` : ''}</div><button type="button" class="copy-btn" data-copy="${ADV.esc(text)}" aria-label="Copy prompt: ${ADV.esc(text)}">Copy</button></div>${panel}`;
  };
  document.addEventListener('click', (e) => {
    const b = e.target.closest('.why-btn'); if (!b) return;
    const p = document.getElementById(b.getAttribute('aria-controls')); const open = b.getAttribute('aria-expanded') !== 'true';
    b.setAttribute('aria-expanded', String(open)); if (p) p.hidden = !open;
    b.lastChild.textContent = open ? ' Hide' : ' What it does';
  });

  ADV.clickSteps = (guide, inline = false) => {
    const body = `<div class="clip-body"><ol class="use-steps">${guide.steps.map(({ caption }) => `<li>${caption}</li>`).join('')}</ol>
      <p class="small muted">Menu labels and available features can vary by organisation.</p></div>`;
    return inline ? body : `<details class="clip"><summary>Show me where to click<span class="clip-meta">${ADV.esc(guide.title)} · ${guide.steps.length} steps</span></summary>${body}</details>`;
  };

  // ---------- fill-in prompts: {field} placeholders (ADV.fields), values kept in state.fill ----------
  ADV.fieldVal = (k) => { const v = String((ADV.state.fill || {})[k] || '').trim(); return v || ((ADV.fields || {})[k] || {}).default || ''; };
  ADV.fill = (text) => String(text).replace(/\{(\w+)\}/g, (m, k) => (ADV.fields && ADV.fields[k] ? ADV.fieldVal(k) : m));
  ADV.isTpl = (text) => [...String(text).matchAll(/\{(\w+)\}/g)].some(([, k]) => ADV.fields && ADV.fields[k]);
  ADV.fieldsBox = (ids) => `<div class="fill card">${ids.map((k) => {
    const f = ADV.fields[k], v = (ADV.state.fill || {})[k] || '', cur = ADV.fieldVal(k);
    return `<div class="fill-row"><label for="f-${k}">${f.label}</label><input id="f-${k}" type="text" data-field="${k}" value="${ADV.esc(v)}" placeholder="${ADV.esc(f.placeholder || f.default)}" autocomplete="off">
      ${f.options ? `<div class="ideas fill-opts">${f.options.map((o) => `<button type="button" class="idea fill-opt ${o === cur ? 'on' : ''}" data-field-set="${k}" data-value="${ADV.esc(o)}" aria-pressed="${o === cur}">${ADV.esc(o)}</button>`).join('')}</div>` : ''}</div>`;
  }).join('')}<p class="small muted" style="margin:4px 0 0">✏️ Type your own or pick one. The prompts on this page change as you go.</p></div>`;
  ADV.refreshPrompts = () => document.querySelectorAll('[data-tpl]').forEach((box) => {
    const b = box.querySelector('[data-copy]'), q = box.querySelector('q'), t = ADV.fill(box.dataset.tpl);
    q.textContent = t; b.setAttribute('data-copy', t); b.setAttribute('aria-label', 'Copy prompt: ' + t);
  });
  const setField = (k, v) => {
    ADV.state.fill = Object.assign({}, ADV.state.fill, { [k]: v }); ADV.save(ADV.state);
    document.querySelectorAll(`[data-field="${k}"]`).forEach((i) => { if (i.value !== v) i.value = v; });
    const cur = ADV.fieldVal(k);
    document.querySelectorAll(`[data-field-set="${k}"]`).forEach((b) => { const on = b.dataset.value === cur; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); });
    ADV.refreshPrompts();
  };
  document.addEventListener('input', (e) => { const i = e.target.closest('[data-field]'); if (i) setField(i.dataset.field, i.value); });
  document.addEventListener('click', (e) => { const b = e.target.closest('[data-field-set]'); if (b) setField(b.dataset.fieldSet, b.dataset.value); });

  // ---------- confetti ----------
  ADV.confetti = () => {
    if (reduce) return;
    const box = document.createElement('div'); box.className = 'confetti'; box.setAttribute('aria-hidden', 'true');
    const colours = ['#e0283c', '#3350b8', '#242424', '#1b88d8', '#0cafe1', '#3ecfa6', '#8b5cf6', '#f59e0b'];
    for (let i = 0; i < 90; i++) {
      const c = document.createElement('i');
      c.style.left = Math.random() * 100 + 'vw'; c.style.background = colours[i % colours.length];
      c.style.animationDuration = 1.8 + Math.random() * 1.8 + 's'; c.style.animationDelay = Math.random() * .4 + 's';
      c.style.transform = `rotate(${Math.random() * 360}deg)`; box.appendChild(c);
    }
    document.body.appendChild(box); setTimeout(() => box.remove(), 4200);
  };

  ADV.clippyImg = '<img src="assets/img/brands/clippy.png" alt="Clippy, the Office assistant" width="150" height="150">';

  // ---------- skills and progress ----------
  // Tasks someone actually does in a step: shared tasks plus one path (steps with a path toggle list both paths).
  ADV.taskCount = (st) => (st.toggle ? st.tasks.filter((x) => !x.path || x.path === st.toggle.options[0][0]).length : st.tasks.length);
  // "Before you start" cards and troubleshooting, tailored per trail (a trail can override a card by id, or drop it).
  ADV.basicsFor = (key) => {
    const T = ADV.trails[key] || {}, o = T.basics || {};
    return ADV.basics.filter(([, , , id]) => !(id === 'licence' && T.premium) && o[id] !== null).map((b) => (o[b[3]] ? [b[0], o[b[3]][0], o[b[3]][1], b[3]] : b));
  };
  ADV.troubleFor = (key) => {
    const T = ADV.trails[key] || {};
    return ADV.trouble.filter(([, , id, apps]) => !(id === 'licence' && T.premium) && (!apps || apps.includes(key))).concat(T.trouble || []);
  };
  // Skills a step adds: its own list plus any uploaded or downloadable skill in its tasks.
  ADV.stepSkills = (st) => [...new Set((st.skills || []).concat(...(st.tasks || [st]).map((x) => (x.upload ? (x.upload.skills || [x.upload.skill]) : []).concat(x.skillFiles || []))))];
  // opts.quiet: no toast (the caller shows the message itself, e.g. in the high five). Returns the toast text.
  ADV.collectSkills = (names, opts = {}) => {
    const fresh = names.filter((n) => !ADV.state.skills[n]);
    if (!fresh.length) return '';
    ADV.update((s) => fresh.forEach((n) => { s.skills[n] = true; }));
    const btn = $('.drawer-btn'); if (btn) { btn.classList.remove('bump'); void btn.offsetWidth; btn.classList.add('bump'); }
    if (ADV.fx && ADV.fx.flyGear) ADV.fx.flyGear(fresh, document.activeElement);
    const msg = `Gear added: ${fresh.map((n) => (ADV.gear && ADV.gear[n] ? ADV.gear[n][0] + ' ' : '') + ADV.skills[n].title).join(', ')}`;
    if (!opts.quiet) ADV.toast(msg);
    ADV.lastNew = fresh;
    return msg;
  };
  ADV.award = (badge) => {
    if (ADV.state.badges[badge]) return;
    ADV.update((s) => { s.badges[badge] = true; });
    ADV.toast(`Badge unlocked: ${ADV.badges[badge].icon} ${ADV.badges[badge].title}`);
  };
  ADV.checkQuests = (trailKey) => {
    const t = ADV.trails[trailKey];
    if (t && t.sideQuests && t.sideQuests.filter((q) => q.type !== 'link').every((q) => ADV.state.quests[q.id])) ADV.award('all-quests');
  };

  // ---------- top bar, drawer, footer ----------
  ADV.shell = ({ active } = {}) => {
    const header = document.createElement('header'); header.className = 'mr-bar topbar';
    header.innerHTML = `<a class="mr-skip" href="#main">Skip to content</a>
      <div class="mr-wrap">
        <a class="mr-brand" href="index.html"><img src="assets/img/munich-re-logo.png" alt="Munich Re" width="95" height="22"><span aria-hidden="true">×</span><img src="assets/img/microsoft-header-logo.png" alt="Microsoft" width="112" height="22"></a>
        <nav class="mr-nav" aria-label="Workshop">
          <a href="index.html#basic" ${['agent', 'studio'].includes(ADV.param('t')) ? '' : 'aria-current="true"'}>Copilot Skills</a><a href="trail.html?t=agent&level=basic" ${ADV.param('t') === 'agent' ? 'aria-current="true"' : ''}>Agent Builder</a><a href="trail.html?t=studio&level=advanced" ${ADV.param('t') === 'studio' ? 'aria-current="true"' : ''}>Cowork and Studio</a>
        </nav>
        <button class="mr-button drawer-btn" type="button" aria-haspopup="dialog" aria-controls="drawer"><span aria-hidden="true">🎒</span> Skills <span class="count">0</span></button>
      </div>`;
    document.body.prepend(header);

    const scrim = document.createElement('div'); scrim.className = 'scrim'; scrim.hidden = true;
    const drawer = document.createElement('aside'); drawer.className = 'drawer'; drawer.id = 'drawer';
    drawer.setAttribute('role', 'dialog'); drawer.setAttribute('aria-modal', 'true'); drawer.setAttribute('aria-label', 'Your skill collection');
    document.body.append(scrim, drawer);
    const open = () => { drawer.classList.add('open'); scrim.hidden = false; ADV.renderDrawer(); setTimeout(() => $('.drawer .close', drawer)?.focus(), 50); };
    const close = () => { drawer.classList.remove('open'); scrim.hidden = true; $('.drawer-btn').focus(); };
    $('.drawer-btn').addEventListener('click', open);
    scrim.addEventListener('click', close);
    drawer.addEventListener('click', (e) => { if (e.target.closest('.close')) close(); if (e.target.closest('[data-reset]') && confirm('Start again? This clears your progress on this device.')) ADV.reset(); });
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && drawer.classList.contains('open')) close(); });

    const foot = document.createElement('footer'); foot.className = 'site mr-footer';
    foot.innerHTML = `<div class="wrap"><span>Munich Re × Microsoft · Copilot Workshop</span><span>${ADV.label}.</span></div>`;
    document.body.appendChild(foot);
    ADV.renderDrawer();
    if (ADV.fx && ADV.fx.buddy && active !== 'home') ADV.fx.buddy.init();
  };

  ADV.renderDrawer = () => {
    const drawer = $('#drawer'); const count = $('.drawer-btn .count');
    const s = ADV.state; const owned = Object.keys(ADV.skills).filter((k) => s.skills[k]);
    const total = owned.length + Object.keys(s.badges).length;
    if (count) { count.textContent = total; count.hidden = total === 0; }
    if (!drawer) return;
    const trailSkills = (k) => { const t = ADV.trails[k]; return t ? [...new Set(t.steps.flatMap(ADV.stepSkills).concat(t.sideQuests.map((q) => q.skill).filter(Boolean)))] : []; };
    const order = [...new Set(trailSkills(s.trail).concat(Object.keys(ADV.skills)))];
    const skillText = window.SKILL_TEXT || {};
    const cards = order.map((k) => {
      const sk = ADV.skills[k]; const lit = !!s.skills[k]; const isNew = (ADV.lastNew || []).includes(k);
      return `<article class="skill-card ${lit ? 'lit' : 'locked'} ${isNew ? 'new' : ''}">
        <span class="pill">${sk.app}</span>${ADV.gear && ADV.gear[k] ? `<span class="pill" style="margin-left:6px">${ADV.gear[k][0]} ${ADV.gear[k][1]}</span>` : ''}<h4>${sk.title}</h4><p>${sk.what}</p>
        ${lit && skillText[k] ? `<details><summary>Read the SKILL.md</summary><pre class="code" style="margin-top:8px;font-size:11.5px">${ADV.esc(skillText[k])}</pre></details>` : `<p class="small" style="margin-top:8px">Trigger: ${sk.trigger}</p>`}
      </article>`;
    }).join('');
    const badges = Object.entries(ADV.badges).filter(([k]) => s.badges[k]).map(([k, b]) => `<article class="skill-card lit badge-card"><span class="ic" aria-hidden="true">${b.icon}</span><div><h4>${b.title}</h4><p>${b.what}</p>${b.download ? `<p style="margin-top:8px"><a class="btn small ghost" href="${b.download}" download>Download the skill</a></p>` : ''}</div></article>`).join('');
    ADV.lastNew = [];
    drawer.innerHTML = `<button class="btn small ghost close" type="button" style="float:right">Close</button>
      <p class="eyebrow">Your backpack</p><h2>${owned.length} of ${Object.keys(ADV.skills).length} skills and agents</h2>
      <p class="muted small">Each skill or agent is a piece of gear. It lights up when you finish the step that adds it.</p>
      ${badges ? `<h3 style="margin-top:24px">Badges</h3>${badges}` : ''}
      <h3 style="margin-top:24px">Skills</h3>${cards}
      <p style="margin-top:24px"><button class="linkish" type="button" data-reset>Start again on this device</button></p>`;
  };

  // ---------- presenter mode ----------
  // Countdown: off unless ADV.config.countdown is true, or the room laptop opens
  // ?presenter&countdown (session length from config) / &countdown=75 / &countdown=off. Remembered per tab.
  const countdownMinutes = () => {
    const p = ADV.param('countdown'), cfg = ADV.config;
    if (p !== null) sessionStorage.setItem('munich-re-presenter-countdown', /^(off|0|false|no)$/i.test(p) ? 'off' : String(parseInt(p, 10) || cfg.totalMinutes));
    const s = sessionStorage.getItem('munich-re-presenter-countdown');
    if (s) return s === 'off' ? 0 : Number(s);
    return cfg.countdown ? cfg.totalMinutes : 0;
  };
  ADV.presenter = () => {
    if (ADV.param('presenter') !== null) sessionStorage.setItem('munich-re-presenter', '1');
    if (ADV.param('presenter') === 'off') sessionStorage.removeItem('munich-re-presenter');
    if (!sessionStorage.getItem('munich-re-presenter')) return;
    const cfg = ADV.config;
    const minutes = countdownMinutes();
    // A longer or shorter session stretches the middle: the first chapter keeps its start, the rest keep their distance to the end.
    const shift = minutes ? minutes - cfg.totalMinutes : 0, edge = cfg.chapters[0].to;
    const chapters = cfg.chapters.map((c) => ({ ...c, from: c.from > edge ? c.from + shift : c.from, to: c.to > edge ? c.to + shift : c.to }));
    const btn = document.createElement('button'); btn.className = 'drawer-btn'; btn.type = 'button'; btn.textContent = 'Presenter';
    $('.topbar').appendChild(btn);
    const el = document.createElement('div'); el.className = 'presenter'; el.hidden = true; el.setAttribute('role', 'dialog'); el.setAttribute('aria-label', 'Presenter mode');
    el.innerHTML = `<div class="row" style="justify-content:space-between"><div class="chapters"></div><div class="row">${minutes ? '<button class="btn small ghost" data-act="start">Start</button><button class="btn small ghost" data-act="reset">Reset</button>' : ''}<button class="btn small ghost" data-act="close">Close</button></div></div>
      <div style="align-self:center"><p class="eyebrow">Now</p><div class="chapter"></div><p class="lede note" style="max-width:60ch"></p>${minutes ? '<div class="clock" aria-live="off"></div>' : ''}</div>
      <div class="row" style="justify-content:space-between"><button class="btn red" data-act="cue">Call the share-out</button>
      ${cfg.wallUrl ? `<span class="muted">Live wall: <a href="${cfg.wallUrl}" target="_blank" rel="noopener">${cfg.wallUrl}</a></span>` : ''}</div>
      <details class="p-notes"><summary>Rooms and open points</summary>
        <table class="p-rooms"><tr><th>Group</th><th>Room</th><th>Path</th></tr>${ADV.rooms.map((r) => `<tr><td>${r.group}</td><td>${r.room}</td><td>${r.path}</td></tr>`).join('')}</table>
        <p class="eyebrow" style="margin-top:16px">Open points (TODO)</p><ul>${(ADV.openPoints || []).map((p) => `<li>☐ ${p}</li>`).join('')}</ul></details>
      <div class="cue" hidden><div><p class="eyebrow" style="color:#fff">Ten minutes left</p><h2>Prepare your 2-minute share-out.</h2><p class="lede" style="color:#fff;margin:0 auto">Two people per group. Bring your best slide, chart or agent to the room monitor.</p><p style="margin-top:30px"><button class="btn" data-act="uncue">Hide</button></p></div></div>`;
    document.body.appendChild(el);
    const st = JSON.parse(sessionStorage.getItem('munich-re-presenter-clock') || '{"start":null,"paused":0}');
    const saveSt = () => sessionStorage.setItem('munich-re-presenter-clock', JSON.stringify(st));
    const elapsed = () => (st.start ? (Date.now() - st.start) / 1000 : st.paused);
    let manual = minutes ? null : (Number(sessionStorage.getItem('munich-re-presenter-chapter')) || 0);
    const chs = $('.chapters', el);
    chapters.forEach((c, i) => { const b = document.createElement('button'); b.type = 'button'; b.textContent = `${c.from}′ ${c.title}`; b.addEventListener('click', () => { manual = i; if (!minutes) sessionStorage.setItem('munich-re-presenter-chapter', String(i)); tick(); }); chs.appendChild(b); });
    const tick = () => {
      let i = manual ?? 0;
      if (minutes) {
        const e = elapsed(), left = Math.max(0, minutes * 60 - e);
        $('.clock', el).textContent = `${String(Math.floor(left / 60)).padStart(2, '0')}:${String(Math.floor(left % 60)).padStart(2, '0')}`;
        const auto = chapters.findIndex((c) => e / 60 >= c.from && e / 60 < c.to);
        i = manual ?? (auto < 0 ? chapters.length - 1 : auto);
        $('[data-act="start"]', el).textContent = st.start ? 'Pause' : 'Start';
      }
      $('.chapter', el).textContent = chapters[i].title; $('.note', el).textContent = chapters[i].note;
      [...chs.children].forEach((b, k) => { b.classList.toggle('on', k === i); b.setAttribute('aria-pressed', String(k === i)); });
    };
    el.addEventListener('click', (e) => {
      const a = e.target.closest('[data-act]')?.dataset.act; if (!a) return;
      if (a === 'start') { if (st.start) { st.paused = elapsed(); st.start = null; } else { st.start = Date.now() - st.paused * 1000; } manual = null; saveSt(); }
      if (a === 'reset') { st.start = null; st.paused = 0; manual = null; saveSt(); }
      if (a === 'close') { el.hidden = true; btn.focus(); }
      if (a === 'cue') $('.cue', el).hidden = false;
      if (a === 'uncue') $('.cue', el).hidden = true;
      tick();
    });
    btn.addEventListener('click', () => { el.hidden = false; tick(); ($('[data-act="start"]', el) || chs.children[0]).focus(); });
    if (minutes) setInterval(tick, 500);
    tick();
    if (ADV.param('presenter') !== null) { el.hidden = false; }
  };
})();
