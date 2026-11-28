/* PIXEL QUARRY — app logic (no dependencies, works from file://) */
(function () {
  'use strict';

  const BANK = window.QuarryBank;
  const PX = window.Pixels;
  const SFX = window.Sfx;
  const $ = s => document.querySelector(s);
  const STORE_KEY = 'pixelQuarry.v1';
  const MAX_TRIES = 3;
  const POINTS = [0, 3, 2, 1]; // points for a correct answer on try 1, 2, 3
  const ACCENTS = ['#7dff5a', '#d0d4d9', '#ffd23f', '#5ff0e0'];
  const LEVEL_BLOCK = ['grass', 'stone', 'gold', 'gem'];
  const MODE_NAME = { deriv: 'Derivatives', anti: 'Antiderivatives' };
  const COACH = { deriv: 'pix', anti: 'moss' };
  const CHAR_NAME = { pix: 'Pix', moss: 'Moss', ember: 'Ember' };

  /* ---------- what the characters say ---------- */
  const CHEERS = [null,
    ['Excellent!', 'Amazing!', 'Perfect!', 'Brilliant!'], // first try
    ['Good job!', 'Nice work!', 'Well done!'],            // second try
    ['You got it!', 'Good job!', 'Way to go!'],           // third try
  ];
  const IDLE = ['You can do this!', 'Take your time.', 'Dig in!', 'Think it through.', 'Check every choice.'];
  const HMM = ['Hmm, try again!', 'Not quite. Try again!', 'Close! Try again!'];
  const RANKS = [ // [min %, name, pixel-text style, spoken line]
    [90, 'Gem Master', 'gem', "Incredible! You're a Gem Master!"],
    [75, 'Gold', 'gold', 'Excellent work! You reached Gold!'],
    [55, 'Iron', 'iron', 'Good job! Iron rank. Keep digging!'],
    [35, 'Stone', 'stone', 'Nice effort! Keep practicing!'],
    [0, 'Dirt', 'dirt', "Every miner starts somewhere. Let's go again!"],
  ];
  const pick = a => a[Math.floor(Math.random() * a.length)];

  /* ---------- persistent progress (safe if storage is blocked) ---------- */
  function load() {
    try { return JSON.parse(localStorage.getItem(STORE_KEY)) || {}; } catch (e) { return {}; }
  }
  function save(data) {
    try { localStorage.setItem(STORE_KEY, JSON.stringify(data)); } catch (e) { /* storage unavailable — ignore */ }
  }
  let saved = load();
  saved.best = saved.best || {};
  saved.totals = saved.totals || { answered: 0, correct: 0 };
  saved.len = saved.len || 10;

  /* ---------- state ---------- */
  const S = { mode: 'deriv', level: 1, len: saved.len, queue: [], idx: 0, tries: 0, done: false, opts: [], tally: [0, 0, 0, 0], points: 0 };

  const shuffle = arr => {
    const a = arr.slice();
    for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
    return a;
  };

  function show(id) {
    document.querySelectorAll('.screen').forEach(s => { s.hidden = s.id !== 'screen-' + id; });
    document.body.dataset.screen = id;
    window.scrollTo(0, 0);
  }

  // play a reaction animation on a character element
  function react(charEl, cls) {
    if (!charEl) return;
    charEl.classList.remove('jump', 'shake', 'sad');
    void charEl.offsetWidth; // restart the animation
    if (cls) charEl.classList.add(cls);
  }
  const coachChar = () => $('#coach .char');

  /* ---------- level select ---------- */
  function openLevels(mode) {
    S.mode = mode;
    PX.setText($('#level-title'), MODE_NAME[mode], 'title');
    $('#guide-say').innerHTML = `Pick a level! Coach <b>${CHAR_NAME[COACH[mode]]}</b> will cheer you on.`;
    const box = $('#levels');
    box.innerHTML = '';
    BANK.LEVELS[mode].forEach((L, i) => {
      const best = saved.best[`${mode}-${L.level}`];
      let gems = '';
      for (let k = 1; k <= 4; k++) gems += PX.icon(k <= L.level ? 'gem' : 'gemOff');
      const b = document.createElement('button');
      b.className = 'level-card';
      b.style.setProperty('--accent', ACCENTS[i]);
      b.innerHTML = `${PX.block(LEVEL_BLOCK[i])}
        <div class="lv-num">Level ${L.level}<span class="lv-gems" aria-label="Difficulty ${L.level} of 4">${gems}</span></div>
        <div class="lv-name">${L.name}</div>
        <div class="lv-topics">${L.topics}</div>
        <div class="lv-best">${best ? `Best round: <b>${best.pct}%</b> · ${best.rank}` : '100 questions · not played yet'}</div>`;
      b.addEventListener('click', () => startRound(L.level));
      box.appendChild(b);
    });
    syncChips();
    show('level');
  }
  function syncChips() {
    document.querySelectorAll('.chip').forEach(c => c.setAttribute('aria-checked', String(Number(c.dataset.len) === S.len)));
  }

  /* ---------- quiz ---------- */
  function startRound(level) {
    S.level = level;
    S.queue = shuffle(BANK.problems[S.mode][level]).slice(0, S.len);
    S.idx = 0; S.tally = [0, 0, 0, 0]; S.points = 0;
    $('#hud-mode').textContent = `${MODE_NAME[S.mode]} · L${level}`;
    const coach = COACH[S.mode];
    $('#coach').innerHTML = PX.char(coach);
    $('#coach-name').textContent = 'Coach ' + CHAR_NAME[coach];
    show('quiz');
    renderQuestion();
  }

  function renderQuestion() {
    const p = S.queue[S.idx];
    S.tries = 0; S.done = false;
    $('#hud-count').textContent = `Question ${S.idx + 1} of ${S.queue.length}`;
    $('#hud-score').textContent = `${S.points} pts`;
    $('#bar').style.width = `${(S.idx / S.queue.length) * 100}%`;
    $('#q-topic').textContent = p.topic;
    $('#q-prompt').innerHTML = p.prompt;
    $('#q-expr').innerHTML = p.expr;
    updateTries();

    S.opts = shuffle([{ html: p.answer, ok: true }, ...p.wrongs.map(h => ({ html: h, ok: false }))]);
    const box = $('#options');
    box.innerHTML = '';
    S.opts.forEach((o, i) => {
      const b = document.createElement('button');
      b.className = 'opt';
      b.innerHTML = `<span class="key">${i + 1}</span>${o.html}`;
      b.setAttribute('aria-label', `Choice ${i + 1}`);
      b.addEventListener('click', () => choose(i));
      box.appendChild(b);
      o.el = b;
    });
    const fb = $('#feedback');
    fb.className = 'bubble feedback idle';
    fb.innerHTML = `${pick(IDLE)}<small>Pick one of the 5 choices.</small>`;
    react(coachChar(), null);
    $('#solution').hidden = true;
    $('#next').hidden = true;
  }

  function updateTries() {
    document.querySelectorAll('#tries i').forEach((dot, i) => dot.classList.toggle('used', i < S.tries));
    $('#tries').setAttribute('aria-label', `${MAX_TRIES - S.tries} tries left`);
  }

  function choose(i) {
    if (S.done) return;
    const o = S.opts[i];
    if (!o || o.el.disabled) return;
    const fb = $('#feedback');
    const coach = COACH[S.mode];
    S.solved = o.ok;
    if (o.ok) {
      S.tries++;
      S.tally[S.tries - 1]++;
      S.points += POINTS[S.tries];
      const cheer = pick(CHEERS[S.tries]);
      fb.className = 'bubble feedback good';
      fb.innerHTML = `${cheer}<small>Correct on try ${S.tries} · +${POINTS[S.tries]} pts</small>`;
      react(coachChar(), 'jump');
      SFX.correct(S.tries, cheer, coach);
      finish();
    } else {
      S.tries++;
      o.el.classList.add('wrong');
      o.el.disabled = true;
      updateTries();
      if (S.tries >= MAX_TRIES) {
        S.tally[3]++;
        fb.className = 'bubble feedback over';
        fb.innerHTML = "Let's look at the solution together.<small>Out of tries. Here is the correct answer and how to get it.</small>";
        react(coachChar(), 'sad');
        SFX.out();
        finish();
      } else {
        const left = MAX_TRIES - S.tries;
        fb.className = 'bubble feedback';
        void fb.offsetWidth;
        fb.className = 'bubble feedback bad';
        fb.innerHTML = `${pick(HMM)}<small>${left} ${left === 1 ? 'try' : 'tries'} left</small>`;
        react(coachChar(), 'shake');
        SFX.wrong();
      }
    }
  }

  function finish() {
    S.done = true;
    updateTries();
    S.opts.forEach(o => {
      o.el.disabled = true;
      if (o.ok) o.el.classList.add('correct');
      else if (!o.el.classList.contains('wrong')) o.el.classList.add('dim');
    });
    const p = S.queue[S.idx];
    $('#steps').innerHTML = p.steps.map(s => `<li>${s}</li>`).join('');
    $('#solution').hidden = false;
    $('#hud-score').textContent = `${S.points} pts`;
    const next = $('#next');
    next.textContent = S.idx + 1 < S.queue.length ? 'Next →' : 'See results →';
    next.hidden = false;
    next.focus({ preventScroll: true });
    requestAnimationFrame(() => $('#solution').scrollIntoView({ behavior: 'smooth', block: 'nearest' }));
    saved.totals.answered++;
    if (S.solved) saved.totals.correct++;
    save(saved);
  }

  function next() {
    if (!S.done) return;
    if (S.idx + 1 < S.queue.length) { S.idx++; renderQuestion(); window.scrollTo({ top: 0, behavior: 'smooth' }); }
    else summary();
  }

  /* ---------- summary ---------- */
  const rankIndex = pct => RANKS.findIndex(r => pct >= r[0]);
  function summary() {
    const n = S.queue.length;
    const pct = Math.round((S.points / (3 * n)) * 100);
    const correct = S.tally[0] + S.tally[1] + S.tally[2];
    const ri = rankIndex(pct);
    const [, rank, rankStyle, line] = RANKS[ri];
    PX.setText($('#rank'), rank, rankStyle);
    $('#party').className = 'party ' + (ri <= 1 ? 'cheer' : ri <= 2 ? 'happy' : 'calm');
    const coach = COACH[S.mode];
    $('#sum-say').innerHTML = `<b>${CHAR_NAME[coach]}:</b> ${line}`;
    $('#sum-score').innerHTML = `<b>${S.points}</b> / ${3 * n} pts &nbsp;·&nbsp; ${correct} of ${n} solved &nbsp;·&nbsp; ${pct}%`;
    $('#stats').innerHTML = [
      ['s1', S.tally[0], '1st try'], ['s2', S.tally[1], '2nd try'], ['s3', S.tally[2], '3rd try'], ['s0', S.tally[3], 'Missed'],
    ].map(([c, v, l]) => `<div class="stat ${c}"><b>${v}</b><span>${l}</span></div>`).join('');
    const key = `${S.mode}-${S.level}`;
    const prev = saved.best[key];
    let bestMsg;
    if (!prev || pct > prev.pct) {
      saved.best[key] = { pct, rank, date: new Date().toISOString().slice(0, 10) };
      bestMsg = prev ? `New personal best for ${MODE_NAME[S.mode]} L${S.level}! (was ${prev.pct}%)` : `First round on ${MODE_NAME[S.mode]} L${S.level} saved.`;
    } else {
      bestMsg = `Personal best for ${MODE_NAME[S.mode]} L${S.level}: ${prev.pct}% (${prev.rank})`;
    }
    $('#sum-best').textContent = bestMsg;
    save(saved);
    $('#bar').style.width = '100%';
    show('summary');
    SFX.victory(ri, line, coach);
  }

  /* ---------- sound toggle ---------- */
  const soundBtn = $('#sound-toggle');
  function syncSound() {
    const on = !SFX.isMuted();
    soundBtn.textContent = on ? '🔊' : '🔇';
    soundBtn.setAttribute('aria-pressed', String(on));
    soundBtn.title = on ? 'Sound is on (click to mute)' : 'Sound is off (click to turn on)';
  }
  soundBtn.addEventListener('click', () => { SFX.setMuted(!SFX.isMuted()); syncSound(); SFX.blip(); });
  syncSound();

  /* ---------- characters say hi when tapped ---------- */
  document.querySelectorAll('[data-hello]').forEach(el => el.addEventListener('click', () => {
    react(el.querySelector('.char'), 'jump');
    SFX.hello(el.dataset.hello, el.dataset.char);
  }));

  // the offline copy has no zip next to it, so hide the download button there
  if (location.protocol === 'file:') $('#download-row').hidden = true;

  /* ---------- wiring ---------- */
  document.querySelectorAll('#tries i').forEach(i => { i.innerHTML = PX.icon('heart'); });
  document.querySelectorAll('.mode-card').forEach(b => b.addEventListener('click', () => openLevels(b.dataset.mode)));
  document.querySelectorAll('[data-go]').forEach(b => b.addEventListener('click', () => {
    if (b.dataset.go === 'level') openLevels(S.mode); else show(b.dataset.go);
  }));
  document.querySelectorAll('.chip').forEach(c => c.addEventListener('click', () => {
    S.len = Number(c.dataset.len); saved.len = S.len; save(saved); syncChips();
  }));
  $('#next').addEventListener('click', next);
  $('#again').addEventListener('click', () => startRound(S.level));
  $('#quit').addEventListener('click', () => openLevels(S.mode));

  document.addEventListener('keydown', e => {
    if ($('#screen-quiz').hidden || e.altKey || e.ctrlKey || e.metaKey) return;
    if (/^[1-5]$/.test(e.key)) { e.preventDefault(); choose(Number(e.key) - 1); }
    else if ((e.key === 'Enter' || e.key === 'ArrowRight') && S.done && document.activeElement !== $('#quit') && document.activeElement !== soundBtn) { e.preventDefault(); next(); }
  });

  show('home');
})();
