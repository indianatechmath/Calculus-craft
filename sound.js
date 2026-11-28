/*
 * PIXEL QUARRY — sound
 * ---------------------------------------------------------------
 * Short 8-bit jingles made live with the Web Audio API (no audio files),
 * plus the characters' cheers spoken with the browser's built-in voice
 * (speechSynthesis, which uses the device's own voices and works offline).
 * Browsers only allow sound after the student clicks or presses a key,
 * which is always true here because sounds follow an answer.
 */
(function (root) {
  'use strict';
  const KEY = 'pixelQuarry.sound';
  let muted = false;
  try { muted = root.localStorage.getItem(KEY) === 'off'; } catch (e) { /* storage blocked */ }

  /* ---------- Web Audio ---------- */
  let ctx = null, out = null;
  function ac() {
    if (!ctx) {
      const AC = root.AudioContext || root.webkitAudioContext;
      if (!AC) return null;
      try { ctx = new AC(); } catch (e) { return null; }
      out = ctx.createGain();
      out.gain.value = 0.55;
      out.connect(ctx.destination);
    }
    if (ctx.state === 'suspended') ctx.resume().catch(() => {});
    return ctx;
  }
  // create/unlock the audio context on the first gesture
  ['pointerdown', 'keydown', 'touchstart'].forEach(ev => root.addEventListener(ev, ac, { once: true, passive: true }));

  const hz = midi => 440 * Math.pow(2, (midi - 69) / 12);
  function tone(freq, t, dur, type, vol, slideTo) {
    const o = ctx.createOscillator(), g = ctx.createGain();
    o.type = type || 'square';
    o.frequency.setValueAtTime(freq, t);
    if (slideTo) o.frequency.exponentialRampToValueAtTime(slideTo, t + dur);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(vol || 0.12, t + 0.012);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g); g.connect(out);
    o.start(t); o.stop(t + dur + 0.03);
  }
  // play a list of [midi note | null, length in steps]; returns the length in seconds
  function tune(notes, step, type, vol, bass) {
    const c = ac();
    if (!c || muted) return 0;
    const t0 = c.currentTime + 0.03;
    let t = t0;
    notes.forEach(([m, len]) => {
      if (m != null) {
        tone(hz(m), t, step * len * 0.95, type || 'square', vol || 0.1);
        if (bass) tone(hz(m - 12), t, step * len * 0.95, 'triangle', 0.14);
      }
      t += step * len;
    });
    return t - t0;
  }

  /* ---------- spoken voice ---------- */
  const synth = root.speechSynthesis;
  let voice = null, sayTimer = 0;
  function pickVoice() {
    if (!synth) return;
    const vs = synth.getVoices() || [];
    voice = vs.find(v => /^en[-_]US/i.test(v.lang) && /zira|aria|jenny|samantha|female|google us/i.test(v.name)) ||
            vs.find(v => /^en[-_]US/i.test(v.lang)) || vs.find(v => /^en/i.test(v.lang)) || null;
  }
  if (synth) {
    pickVoice();
    if (synth.addEventListener) synth.addEventListener('voiceschanged', pickVoice);
    else synth.onvoiceschanged = pickVoice;
  }
  // each character gets its own pitch and speed
  const VOICE = { pix: { pitch: 1.55, rate: 1.05 }, moss: { pitch: 0.85, rate: 0.95 }, ember: { pitch: 1.9, rate: 1.1 } };
  function say(text, who, delaySec) {
    if (muted || !synth || typeof root.SpeechSynthesisUtterance === 'undefined' || !text) return;
    clearTimeout(sayTimer);
    synth.cancel();
    sayTimer = setTimeout(() => {
      const u = new root.SpeechSynthesisUtterance(text);
      const v = VOICE[who] || VOICE.pix;
      u.pitch = v.pitch; u.rate = v.rate; u.volume = 1;
      if (voice) { u.voice = voice; u.lang = voice.lang; } else u.lang = 'en-US';
      synth.speak(u);
    }, Math.max(0, (delaySec || 0) * 1000));
  }

  /* ---------- the sounds the quiz uses ---------- */
  const JINGLE = [
    null,
    [[72, 1], [76, 1], [79, 1], [84, 3]], // correct on try 1
    [[76, 1], [79, 1], [84, 3]],          // try 2
    [[72, 1], [79, 3]],                   // try 3
  ];
  const FANFARE = [
    [[72, 1], [76, 1], [79, 1], [84, 2], [79, 1], [84, 4]], // top rank
    [[72, 1], [76, 1], [79, 1], [84, 4]],
    [[72, 1], [76, 1], [79, 3]],
    [[67, 1], [72, 1], [76, 3]],
    [[64, 1], [67, 1], [72, 3]],
  ];

  root.Sfx = {
    isMuted: () => muted,
    setMuted(m) {
      muted = !!m;
      try { root.localStorage.setItem(KEY, muted ? 'off' : 'on'); } catch (e) { /* ignore */ }
      if (muted && synth) { clearTimeout(sayTimer); synth.cancel(); }
    },
    correct(tryNo, words, who) {
      const len = tune(JINGLE[tryNo] || JINGLE[1], 0.075, 'square', 0.1, true);
      say(words, who, len * 0.85);
    },
    wrong() {
      const c = ac();
      if (!c || muted) return;
      const t = c.currentTime + 0.02;
      tone(240, t, 0.16, 'triangle', 0.22, 120);
      tone(120, t + 0.05, 0.18, 'square', 0.05, 80);
    },
    out() { tune([[67, 1], [64, 1], [60, 3]], 0.11, 'triangle', 0.18); },
    victory(rankIdx, words, who) {
      const len = tune(FANFARE[rankIdx] || FANFARE[4], 0.1, 'square', 0.1, true);
      say(words, who, len * 0.9);
    },
    hello(words, who) {
      const len = tune([[79, 1], [84, 2]], 0.06, 'square', 0.08);
      say(words, who, len);
    },
    blip() { tune([[84, 1]], 0.06, 'square', 0.08); },
  };
})(window);
