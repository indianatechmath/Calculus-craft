/*
 * PIXEL QUARRY — pixel art
 * ---------------------------------------------------------------
 * Characters, a small pixel font, block textures and the background
 * landscape. Everything is drawn as inline SVG from little text grids,
 * so the site needs no image files and works offline.
 * All characters and artwork here are original.
 */
(function (root) {
  'use strict';
  let uid = 0;

  /* ---------- seeded random: the same art on every load ---------- */
  function rng(seed) {
    return function () {
      seed = (seed + 0x6D2B79F5) | 0;
      let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  /* ---------- grids -> SVG rects (horizontal runs merged) ---------- */
  function charRects(rows, pal, eyeChars) {
    let body = '', eyes = '';
    rows.forEach((row, y) => {
      for (let x = 0; x < row.length;) {
        const c = row[x];
        if (!pal[c]) { x++; continue; }
        let w = 1;
        while (row[x + w] === c) w++;
        const r = `<rect x="${x}" y="${y}" width="${w}" height="1" fill="${pal[c]}"/>`;
        if (eyeChars && eyeChars.indexOf(c) >= 0) eyes += r; else body += r;
        x += w;
      }
    });
    return body + (eyes ? `<g class="eyes">${eyes}</g>` : '');
  }
  function matRects(m, ox, oy) {
    let s = '';
    m.forEach((row, y) => {
      for (let x = 0; x < row.length;) {
        const c = row[x];
        let w = 1;
        while (row[x + w] === c) w++;
        if (c) s += `<rect x="${ox + x}" y="${oy + y}" width="${w}" height="1" fill="${c}"/>`;
        x += w;
      }
    });
    return s;
  }
  function sprite(rows, pal, cls, eyeChars) {
    const w = rows[0].length, h = rows.length;
    return `<svg class="${cls}" viewBox="0 0 ${w} ${h}" style="width:calc(${w} * var(--px));height:calc(${h} * var(--px))" shape-rendering="crispEdges" aria-hidden="true" focusable="false">${charRects(rows, pal, eyeChars)}</svg>`;
  }

  /* ================= Characters ================= */
  const CHARS = {
    // Pix: a young miner with a hard hat, green overalls and a pickaxe
    pix: {
      eyes: 'WE',
      pal: { K: '#2b1d14', Y: '#f4c430', y: '#c9971c', L: '#fff6b0', H: '#6b3f1f', S: '#f0bf94', s: '#d39a70', W: '#ffffff', E: '#2b1d14', P: '#f39a8a', M: '#9a3b2a', R: '#e0552c', G: '#3f9a3a', g: '#2b6e27', B: '#f4c430', N: '#5a3a22' },
      rows: [
        '....KKKKKKKK....',
        '...KYYYLLYYYK...',
        '..KYYYYLLYYYYK..',
        '..KYYYYYYYYYYK..',
        '.KyyyyyyyyyyyyK.',
        '..KHHHHHHHHHHK..',
        '..KHSSSSSSSSHK..',
        '..KSSWESSWESSK..',
        '..KSSWESSWESSK..',
        '..KSPSSSSSSPSK..',
        '..KSSSMMMMSSSK..',
        '...KSSSSSSSSK...',
        '..KKKKKKKKKKKK..',
        '.KRRRGRRRRGRRRK.',
        'KRRRRGRRRRGRRRRK',
        'KSSKRGGGGGGRKSSK',
        'KSSKGGBGGBGGKSSK',
        '.KK.GGGGGGGG.KK.',
        '....GGGgGGGG....',
        '....GGG..GGG....',
        '...KNNN..NNNK...',
        '...KKKK..KKKK...',
      ],
      tool: {
        pal: { I: '#c3ccd6', i: '#8794a2', T: '#8a5a2b' },
        rows: [
          '..IIIII..',
          '.IIiiiII.',
          'II..T..II',
          'I...T...I',
          '....T....',
          '....T....',
          '....T....',
          '....T....',
          '....T....',
          '....T....',
        ],
      },
    },
    // Moss: a friendly stone cube with leaves and a flower on top
    moss: {
      eyes: 'EC',
      pal: { K: '#2a2f2a', L: '#5fb33e', l: '#3f8a2b', F: '#ff7ab0', S: '#a3aaaf', s: '#858c92', d: '#666d73', E: '#1d3326', C: '#c8ff8a', P: '#e9a3a3', M: '#3a3f3a' },
      rows: [
        '......lFl.......',
        '...lLLLlLLLl....',
        '..LLLlLLLLLlLL..',
        '.KKKKKKKKKKKKKK.',
        '.KLSLSSLSSSLSSK.',
        '.KSSSSSSSSSSsSK.',
        '.KSdSSSSSSSSSSK.',
        '.KSSEESSSSEESSK.',
        '.KSSECSSSSECSSK.',
        'KKSPSSSSSSSSPSKK',
        'SKSSSSMMMMSSSSKS',
        'SKSsSSSMMSSSdSKS',
        'KKSSSSSSSSSSSSKK',
        '.KKKKKKKKKKKKKK.',
        '..KssK....KssK..',
        '..KKKK....KKKK..',
      ],
    },
    // Ember: a little fox in a blue scarf
    ember: {
      eyes: 'EQ',
      pal: { K: '#2b1d14', O: '#f08a2c', o: '#c4621a', P: '#f7a8a8', W: '#fff6ea', E: '#2b1d14', Q: '#ffffff', B: '#3d7be0', b: '#2a5bb0' },
      rows: [
        '.KK..........KK.',
        '.KOK........KOK.',
        '.KPOK......KOPK.',
        '.KPOOKKKKKKOOPK.',
        '.KOOOOOOOOOOOOK.',
        'KOOOOOOOOOOOOOOK',
        'KOOEEOOOOOOEEOOK',
        'KOOEQOOOOOOEQOOK',
        'KWWOOOOKKOOOOWWK',
        '.KWWWWWKKWWWWWK.',
        '..KWWWWWWWWWWK..',
        '..KBBBBBBBBBBK..',
        '.KOBBOOOOOOOOK..',
        '.KOObOWWWWOOOKKK',
        '.KOOOWWWWWOOKOOK',
        '..KKKKKKKKKKKKK.',
      ],
    },
  };

  function char(name, extra) {
    const C = CHARS[name];
    if (!C) return '';
    const tool = C.tool ? sprite(C.tool.rows, C.tool.pal, 'tool') : '';
    return `<span class="char char-${name}${extra ? ' ' + extra : ''}" aria-hidden="true"><span class="char-body">${sprite(C.rows, C.pal, 'sprite', C.eyes)}${tool}</span><span class="sparks"><i></i><i></i><i></i><i></i><i></i></span></span>`;
  }

  /* ================= Small icons ================= */
  const ICONS = {
    heart: { pal: { R: '#e8413a', W: '#ffd0cc', K: '#3a0d0b' }, rows: ['.KK.KK.', 'KRWKRRK', 'KWRRRRK', 'KRRRRRK', '.KRRRK.', '..KRK..', '...K...'] },
    gem: { pal: { C: '#5ff0e0', W: '#e6fffb', c: '#1fa596', K: '#0d3b36' }, rows: ['..KKK..', '.KWCCK.', 'KWCCCcK', 'KCCCCcK', '.KCCcK.', '..KcK..', '...K...'] },
    gemOff: { pal: { C: 'rgba(255,255,255,.16)', K: 'rgba(0,0,0,.35)' }, rows: ['..KKK..', '.KCCCK.', 'KCCCCCK', 'KCCCCCK', '.KCCCK.', '..KCK..', '...K...'] },
  };
  function icon(name) {
    const I = ICONS[name];
    const w = I.rows[0].length, h = I.rows.length;
    return `<svg class="icon icon-${name}" viewBox="0 0 ${w} ${h}" shape-rendering="crispEdges" aria-hidden="true" focusable="false">${charRects(I.rows, I.pal)}</svg>`;
  }

  /* ================= Block textures (8×8) ================= */
  function noise(seed, shades, wts) {
    const r = rng(seed), m = [];
    for (let y = 0; y < 8; y++) {
      const row = [];
      for (let x = 0; x < 8; x++) {
        let v = r(), i = 0, acc = wts[0];
        while (v > acc && i < wts.length - 1) { i++; acc += wts[i]; }
        row.push(shades[i]);
      }
      m.push(row);
    }
    return m;
  }
  const W4 = [0.45, 0.25, 0.18, 0.12];
  const STONE = ['#8b9096', '#7c8187', '#9aa0a6', '#6d7278'];
  const DIRT = ['#8b5a2b', '#7a4d23', '#9c6b39', '#68411c'];
  const TEX = {};
  TEX.stone = noise(11, STONE, W4);
  TEX.dirt = noise(23, DIRT, W4);
  TEX.grass = (function () {
    const m = noise(37, DIRT, W4), g = noise(41, ['#5cb83c', '#4ca22f', '#6fcb4a', '#3f8f27'], W4), r = rng(5);
    for (let x = 0; x < 8; x++) { const depth = 2 + (r() < 0.5 ? 1 : 0); for (let y = 0; y < depth; y++) m[y][x] = g[y][x]; }
    return m;
  })();
  TEX.leaf = noise(53, ['#3f9a2b', '#2f8020', '#52b23a', '#1f5e16'], [0.4, 0.28, 0.17, 0.15]);
  TEX.log = (function () {
    const r = rng(61), m = [];
    for (let y = 0; y < 8; y++) { const row = []; for (let x = 0; x < 8; x++) row.push(x % 3 === 0 ? '#5a381c' : (r() < 0.3 ? '#7d5230' : '#6b4423')); m.push(row); }
    return m;
  })();
  TEX.plank = (function () {
    const r = rng(67), m = [];
    for (let y = 0; y < 8; y++) {
      const row = [];
      for (let x = 0; x < 8; x++) {
        const seam = y % 4 === 3 || x === (y < 4 ? 2 : 6);
        row.push(seam ? '#6b4520' : (r() < 0.3 ? '#9a6c36' : '#a8793f'));
      }
      m.push(row);
    }
    return m;
  })();
  TEX.slate = noise(71, ['#3a3d43', '#36393f', '#3f4248', '#323539'], W4);
  function ore(seed, cols) {
    const m = TEX.stone.map(r => r.slice()), r = rng(seed);
    for (let k = 0; k < 3; k++) {
      const x = 1 + Math.floor(r() * 5), y = 1 + Math.floor(r() * 5);
      m[y][x] = cols[0]; m[y][x + 1] = cols[0]; m[y + 1][x] = cols[1]; m[y + 1][x + 1] = cols[1];
    }
    return m;
  }
  TEX.gold = ore(81, ['#ffd84a', '#c9951a']);
  TEX.gem = ore(91, ['#6ff3e4', '#22a596']);
  TEX.ruby = ore(97, ['#ff5a4e', '#a8261f']);
  TEX.coal = ore(103, ['#2a2a2e', '#45454b']);

  function texSvg(name) {
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 8 8" width="8" height="8" shape-rendering="crispEdges">${matRects(TEX[name], 0, 0)}</svg>`;
  }
  // a small block with a bevel, used as a level icon
  function block(name) {
    return `<svg class="block-icon" viewBox="0 0 8 8" shape-rendering="crispEdges" aria-hidden="true" focusable="false">${matRects(TEX[name], 0, 0)}<rect x="0" y="0" width="8" height="1" fill="#fff" opacity=".28"/><rect x="0" y="1" width="1" height="7" fill="#fff" opacity=".18"/><rect x="0" y="7" width="8" height="1" fill="#000" opacity=".35"/><rect x="7" y="0" width="1" height="7" fill="#000" opacity=".25"/></svg>`;
  }

  // expose textures to CSS as --tex-<name>
  (function () {
    const st = document.documentElement.style;
    Object.keys(TEX).forEach(n => st.setProperty('--tex-' + n, `url("data:image/svg+xml,${encodeURIComponent(texSvg(n))}")`));
  })();

  /* ================= Pixel font (5×7) ================= */
  const FONT = {
    A: '.###.|#...#|#...#|#####|#...#|#...#|#...#', B: '####.|#...#|#...#|####.|#...#|#...#|####.',
    C: '.###.|#...#|#....|#....|#....|#...#|.###.', D: '####.|#...#|#...#|#...#|#...#|#...#|####.',
    E: '#####|#....|#....|####.|#....|#....|#####', F: '#####|#....|#....|####.|#....|#....|#....',
    G: '.###.|#...#|#....|#.###|#...#|#...#|.####', H: '#...#|#...#|#...#|#####|#...#|#...#|#...#',
    I: '.###.|..#..|..#..|..#..|..#..|..#..|.###.', J: '..###|...#.|...#.|...#.|...#.|#..#.|.##..',
    K: '#...#|#..#.|#.#..|##...|#.#..|#..#.|#...#', L: '#....|#....|#....|#....|#....|#....|#####',
    M: '#...#|##.##|#.#.#|#.#.#|#...#|#...#|#...#', N: '#...#|#...#|##..#|#.#.#|#..##|#...#|#...#',
    O: '.###.|#...#|#...#|#...#|#...#|#...#|.###.', P: '####.|#...#|#...#|####.|#....|#....|#....',
    Q: '.###.|#...#|#...#|#...#|#.#.#|#..#.|.##.#', R: '####.|#...#|#...#|####.|#.#..|#..#.|#...#',
    S: '.####|#....|#....|.###.|....#|....#|####.', T: '#####|..#..|..#..|..#..|..#..|..#..|..#..',
    U: '#...#|#...#|#...#|#...#|#...#|#...#|.###.', V: '#...#|#...#|#...#|#...#|#...#|.#.#.|..#..',
    W: '#...#|#...#|#...#|#.#.#|#.#.#|#.#.#|.#.#.', X: '#...#|#...#|.#.#.|..#..|.#.#.|#...#|#...#',
    Y: '#...#|#...#|.#.#.|..#..|..#..|..#..|..#..', Z: '#####|....#|...#.|..#..|.#...|#....|#####',
    '!': '..#..|..#..|..#..|..#..|..#..|.....|..#..',
  };
  const PSTYLE = {
    logo: { fill: ['#fff1a8', '#ffd23f', '#f29a1d'], shadow: '#3b240f' },
    title: { fill: ['#ffffff', '#ffffff', '#d9dee5'], shadow: '#1b1b1f' },
    gem: { fill: ['#c9fff8', '#5ff0e0', '#1fa596'], shadow: '#0d3b36' },
    gold: { fill: ['#fff1a8', '#ffd23f', '#d08a12'], shadow: '#3b240f' },
    iron: { fill: ['#ffffff', '#dfe4ea', '#a9b2bc'], shadow: '#2a2f36' },
    stone: { fill: ['#d0d4d9', '#a3a9af', '#7a8086'], shadow: '#1f2226' },
    dirt: { fill: ['#d6a56b', '#a8743f', '#7a4d23'], shadow: '#2a1a0b' },
  };
  function ptext(str, styleName) {
    const st = PSTYLE[styleName] || PSTYLE.title;
    const rows = ['', '', '', '', '', '', ''];
    let first = true;
    for (const ch of String(str).toUpperCase()) {
      const g = FONT[ch];
      const glyph = g ? g.split('|') : ['...', '...', '...', '...', '...', '...', '...'];
      for (let y = 0; y < 7; y++) rows[y] += (first ? '' : '.') + glyph[y];
      first = false;
    }
    const w = rows[0].length + 1;
    const shadowPal = { '#': st.shadow };
    let shadow = '', face = '';
    rows.forEach((row, y) => {
      for (let x = 0; x < row.length;) {
        if (row[x] !== '#') { x++; continue; }
        let n = 1;
        while (row[x + n] === '#') n++;
        const col = st.fill[y < 3 ? 0 : y < 5 ? 1 : 2];
        shadow += `<rect x="${x + 1}" y="${y + 1}" width="${n}" height="1" fill="${shadowPal['#']}"/>`;
        face += `<rect x="${x}" y="${y}" width="${n}" height="1" fill="${col}"/>`;
        x += n;
      }
    });
    return `<svg class="ptext" viewBox="0 0 ${w} 8" style="height:1em;width:${(w / 8).toFixed(3)}em" shape-rendering="crispEdges" aria-hidden="true" focusable="false">${shadow}${face}</svg>`;
  }
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  function setText(el, str, styleName) {
    el.innerHTML = ptext(str, styleName) + `<span class="sr">${esc(str)}</span>`;
  }

  /* ================= Background landscape ================= */
  function buildScene(el) {
    const COLS = 48, ROWS = 18, S = 8;
    const r = rng(2024);
    let defs = '', blocks = '', deco = '';
    ['grass', 'dirt', 'stone', 'gold', 'gem', 'ruby', 'coal', 'leaf', 'log'].forEach(n => {
      defs += `<pattern id="pq-${n}" width="8" height="8" patternUnits="userSpaceOnUse">${matRects(TEX[n], 0, 0)}</pattern>`;
    });
    const tops = [];
    for (let c = 0; c < COLS; c++) {
      const h = Math.max(3, Math.round(6 + 2.4 * Math.sin(c * 0.33) + 1.4 * Math.sin(c * 0.87 + 1.3)));
      tops.push(ROWS - h);
    }
    const put = (x, y, t) => { blocks += `<rect x="${x * S}" y="${y * S}" width="${S}" height="${S}" fill="url(#pq-${t})"/>`; };
    tops.forEach((top, c) => {
      for (let y = top; y < ROWS; y++) {
        const d = y - top;
        let t = d === 0 ? 'grass' : d < 3 ? 'dirt' : 'stone';
        if (t === 'stone') {
          const v = r();
          if (v < 0.05) t = 'gold'; else if (v < 0.08) t = 'gem'; else if (v < 0.11) t = 'ruby'; else if (v < 0.19) t = 'coal';
        }
        put(c, y, t);
        if (d > 0) blocks += `<rect x="${c * S}" y="${y * S}" width="${S}" height="${S}" fill="#000" opacity="${Math.min(0.55, d * 0.07).toFixed(2)}"/>`;
      }
    });
    // trees
    [4, 15, 29, 40].forEach(c => {
      const top = tops[c];
      for (let k = 1; k <= 3; k++) put(c, top - k, 'log');
      for (let y = top - 6; y <= top - 4; y++) for (let x = c - 2; x <= c + 2; x++) {
        const corner = (x === c - 2 || x === c + 2) && (y === top - 6);
        if (!corner) put(x, y, 'leaf');
      }
      put(c - 1, top - 7, 'leaf'); put(c, top - 7, 'leaf'); put(c + 1, top - 7, 'leaf');
    });
    // flowers
    [8, 11, 20, 24, 34, 37, 45].forEach((c, i) => {
      const x = c * S + 3, y = tops[c] * S;
      deco += `<rect x="${x}" y="${y - 3}" width="1" height="3" fill="#2f7e20"/><rect x="${x - 1}" y="${y - 5}" width="3" height="2" fill="${i % 2 ? '#ffd23f' : '#ff5a6e'}"/>`;
    });
    el.innerHTML =
      '<div class="sky"></div><div class="sun"></div>' +
      '<div class="clouds"><i class="cloud c1"></i><i class="cloud c2"></i><i class="cloud c3"></i><i class="cloud c4"></i></div>' +
      `<svg class="terrain" viewBox="0 0 ${COLS * S} ${ROWS * S}" preserveAspectRatio="xMidYMax slice" shape-rendering="crispEdges" aria-hidden="true" focusable="false"><defs>${defs}</defs>${blocks}${deco}</svg>` +
      '<div class="shade"></div>';
  }

  /* ================= Fill in the page ================= */
  function hydrate(scope) {
    scope = scope || document;
    scope.querySelectorAll('[data-scene]').forEach(el => buildScene(el));
    scope.querySelectorAll('[data-char]').forEach(el => {
      if (el.dataset.drawn) return;
      el.insertAdjacentHTML('afterbegin', char(el.dataset.char));
      el.dataset.drawn = '1';
    });
    scope.querySelectorAll('[data-ptext]').forEach(el => setText(el, el.dataset.ptext, el.dataset.pstyle));
    scope.querySelectorAll('[data-icon]').forEach(el => { el.innerHTML = icon(el.dataset.icon); });
  }

  root.Pixels = { char, icon, block, ptext, setText, hydrate, names: Object.keys(CHARS), _grids: { CHARS, ICONS } };
  hydrate();
})(window);
