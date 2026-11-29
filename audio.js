/* =========================================================
 * PRIME ADVENTURE — Mesin Audio
 * - Musik latar dibuat langsung dengan Web Audio API (tanpa file),
 *   diputar berulang dengan penjadwal "lookahead".
 * - Efek suara disintesis (klik, benar, salah, XP, bintang, dst.).
 * - Suara Primo memakai Web Speech API (bahasa Indonesia, id-ID).
 * Semua dapat dinyalakan/dimatikan dan diatur volumenya.
 * ========================================================= */
(function (root) {
  'use strict';

  const NOTE_INDEX = { C: 0, 'C#': 1, D: 2, 'D#': 3, E: 4, F: 5, 'F#': 6, G: 7, 'G#': 8, A: 9, 'A#': 10, B: 11 };
  function freq(name) {
    if (name === null) return null;
    const m = /^([A-G]#?)(\d)$/.exec(name);
    const midi = (parseInt(m[2], 10) + 1) * 12 + NOTE_INDEX[m[1]];
    return 440 * Math.pow(2, (midi - 69) / 12);
  }

  /* ---------- Lagu petualangan (8 birama, 4/4) ---------- */
  const TEMPO = 112;
  const MELODY = [
    ['E5', .5], ['G5', .5], ['C6', .5], ['G5', .5], ['E5', 1], ['D5', .5], ['E5', .5],
    ['D5', .5], ['G5', .5], ['B5', .5], ['G5', .5], ['D5', 1], [null, .5], ['B4', .5],
    ['C5', .5], ['E5', .5], ['A5', .5], ['E5', .5], ['C5', 1], ['B4', .5], ['C5', .5],
    ['A4', .5], ['C5', .5], ['F5', .5], ['A5', .5], ['G5', 2],
    ['E5', 1], ['G5', .5], ['E5', .5], ['C6', 1], ['B5', .5], ['A5', .5],
    ['G5', 1], ['D5', .5], ['G5', .5], ['B5', 1], ['A5', .5], ['G5', .5],
    ['A5', .5], ['G5', .5], ['F5', .5], ['E5', .5], ['D5', 1], ['F5', 1],
    ['E5', .5], ['D5', .5], ['C5', .5], ['D5', .5], ['C5', 2],
  ];
  const BASS_ROOTS = [['C3', 'G3'], ['G2', 'D3'], ['A2', 'E3'], ['F2', 'C3'], ['C3', 'G3'], ['G2', 'D3'], ['F2', 'C3'], ['G2', 'D3']];
  const CHORDS = [['C4', 'E4', 'G4'], ['B3', 'D4', 'G4'], ['A3', 'C4', 'E4'], ['A3', 'C4', 'F4'],
    ['C4', 'E4', 'G4'], ['B3', 'D4', 'G4'], ['A3', 'C4', 'F4'], ['B3', 'D4', 'G4']];

  const audio = {
    ctx: null,
    master: null, musicGain: null, sfxGain: null,
    settings: { music: true, sfx: true, voice: true, musicVolume: 0.35, sfxVolume: 0.7, voiceVolume: 1 },
    musicPlaying: false,
    _timer: null, _nextTime: 0, _step: 0, _events: null,
    _activeSfx: [],
    _voices: [],

    /** Harus dipanggil dari interaksi pengguna (klik) karena kebijakan autoplay. */
    unlock() {
      if (!this.ctx) {
        const AC = root.AudioContext || root.webkitAudioContext;
        if (!AC) return false;
        this.ctx = new AC();
        this.master = this.ctx.createGain();
        this.master.connect(this.ctx.destination);
        this.musicGain = this.ctx.createGain();
        this.sfxGain = this.ctx.createGain();
        this.musicGain.connect(this.master);
        this.sfxGain.connect(this.master);
        this.applyVolumes();
      }
      if (this.ctx.state === 'suspended') this.ctx.resume();
      if (this.settings.music && !this.musicPlaying) this.startMusic();
      return true;
    },

    configure(settings) {
      this.settings = Object.assign({}, this.settings, settings);
      this.applyVolumes();
      if (!this.ctx) return;
      if (this.settings.music && !this.musicPlaying) this.startMusic();
      if (!this.settings.music && this.musicPlaying) this.stopMusic();
      if (!this.settings.voice) this.stopVoice();
    },

    applyVolumes() {
      if (!this.ctx) return;
      const t = this.ctx.currentTime;
      this.musicGain.gain.setTargetAtTime(this.settings.music ? this.settings.musicVolume * 0.5 : 0, t, 0.05);
      this.sfxGain.gain.setTargetAtTime(this.settings.sfx ? this.settings.sfxVolume : 0, t, 0.02);
    },

    /* ------------------- Musik ------------------- */
    _buildEvents() {
      const ev = [];
      let beat = 0;
      MELODY.forEach(([n, d]) => { if (n) ev.push({ beat, type: 'lead', f: freq(n), dur: d }); beat += d; });
      BASS_ROOTS.forEach((pair, bar) => {
        for (let q = 0; q < 4; q++) ev.push({ beat: bar * 4 + q, type: 'bass', f: freq(pair[q % 2]), dur: 0.9 });
        CHORDS[bar].forEach(n => ev.push({ beat: bar * 4, type: 'pad', f: freq(n), dur: 3.8 }));
        for (let e = 0; e < 8; e++) ev.push({ beat: bar * 4 + e * 0.5, type: e % 2 ? 'hat' : (e % 4 === 0 ? 'kick' : 'hat'), dur: 0.1 });
      });
      ev.sort((a, b) => a.beat - b.beat);
      this._events = ev;
      this._loopBeats = 32;
    },

    startMusic() {
      if (!this.ctx || this.musicPlaying) return;
      if (!this._events) this._buildEvents();
      this.musicPlaying = true;
      this._loopStart = this.ctx.currentTime + 0.1;
      this._idx = 0;
      this._loop = 0;
      clearInterval(this._timer);
      this._timer = setInterval(() => this._schedule(), 30);
    },

    stopMusic() {
      this.musicPlaying = false;
      clearInterval(this._timer);
      this._timer = null;
    },

    _schedule() {
      if (!this.musicPlaying) return;
      const spb = 60 / TEMPO;
      const horizon = this.ctx.currentTime + 0.15;
      while (true) {
        const e = this._events[this._idx];
        const t = this._loopStart + (this._loop * this._loopBeats + e.beat) * spb;
        if (t > horizon) break;
        if (t >= this.ctx.currentTime - 0.05) this._playMusicEvent(e, t, spb);
        this._idx++;
        if (this._idx >= this._events.length) { this._idx = 0; this._loop++; }
      }
    },

    _playMusicEvent(e, t, spb) {
      const c = this.ctx, out = this.musicGain;
      if (e.type === 'hat' || e.type === 'kick') {
        if (e.type === 'kick') {
          const o = c.createOscillator(), g = c.createGain();
          o.frequency.setValueAtTime(140, t); o.frequency.exponentialRampToValueAtTime(45, t + 0.12);
          g.gain.setValueAtTime(0.5, t); g.gain.exponentialRampToValueAtTime(0.001, t + 0.15);
          o.connect(g); g.connect(out); o.start(t); o.stop(t + 0.16);
        } else {
          const src = c.createBufferSource(); src.buffer = this._noise();
          const f = c.createBiquadFilter(); f.type = 'highpass'; f.frequency.value = 7000;
          const g = c.createGain(); g.gain.setValueAtTime(0.06, t); g.gain.exponentialRampToValueAtTime(0.001, t + 0.05);
          src.connect(f); f.connect(g); g.connect(out); src.start(t); src.stop(t + 0.06);
        }
        return;
      }
      const o = c.createOscillator(), g = c.createGain();
      const dur = e.dur * spb;
      let vol = 0.18;
      if (e.type === 'lead') { o.type = 'triangle'; vol = 0.22; }
      if (e.type === 'bass') { o.type = 'sine'; vol = 0.32; }
      if (e.type === 'pad') { o.type = 'sine'; vol = 0.05; }
      o.frequency.setValueAtTime(e.f, t);
      g.gain.setValueAtTime(0.0001, t);
      g.gain.linearRampToValueAtTime(vol, t + 0.02);
      g.gain.exponentialRampToValueAtTime(0.0008, t + Math.max(0.08, dur * 0.95));
      o.connect(g); g.connect(out);
      o.start(t); o.stop(t + dur + 0.05);
    },

    _noise() {
      if (this._noiseBuf) return this._noiseBuf;
      const len = this.ctx.sampleRate * 0.2;
      const buf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
      const d = buf.getChannelData(0);
      for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
      return (this._noiseBuf = buf);
    },

    /* ------------------- Efek suara ------------------- */
    _tone(f, start, dur, type, vol, endF) {
      const c = this.ctx, o = c.createOscillator(), g = c.createGain();
      o.type = type || 'sine';
      o.frequency.setValueAtTime(f, start);
      if (endF) o.frequency.exponentialRampToValueAtTime(endF, start + dur);
      g.gain.setValueAtTime(0.0001, start);
      g.gain.linearRampToValueAtTime(vol || 0.3, start + 0.012);
      g.gain.exponentialRampToValueAtTime(0.0005, start + dur);
      o.connect(g); g.connect(this.sfxGain);
      o.start(start); o.stop(start + dur + 0.02);
      return o;
    },

    /** Memainkan efek suara. Efek "besar" menghentikan efek sebelumnya agar tidak bertumpuk. */
    play(name) {
      if (!this.ctx || !this.settings.sfx) return;
      const big = name !== 'click' && name !== 'tick' && name !== 'pop';
      if (big) { this._activeSfx.forEach(o => { try { o.stop(); } catch (e) { /* sudah berhenti */ } }); this._activeSfx = []; }
      const t = this.ctx.currentTime + 0.01;
      const N = freq, nodes = [];
      const seq = (notes, step, type, vol, len) => notes.forEach((n, i) => nodes.push(this._tone(N(n), t + i * step, len || step * 1.6, type, vol)));
      switch (name) {
        case 'click': nodes.push(this._tone(880, t, 0.06, 'square', 0.06, 660)); break;
        case 'pop': nodes.push(this._tone(520, t, 0.08, 'sine', 0.2, 900)); break;
        case 'tick': nodes.push(this._tone(1200, t, 0.05, 'triangle', 0.12, 700)); break;
        case 'correct': seq(['C5', 'E5', 'G5', 'C6'], 0.07, 'triangle', 0.25); break;
        case 'wrong': nodes.push(this._tone(N('G4'), t, 0.18, 'triangle', 0.22)); nodes.push(this._tone(N('D#4'), t + 0.16, 0.3, 'triangle', 0.2)); break;
        case 'xp': seq(['A5', 'C#6', 'E6'], 0.05, 'sine', 0.18); break;
        case 'star': seq(['E6', 'B6'], 0.08, 'sine', 0.25, 0.5); nodes.push(this._tone(N('E7'), t + 0.16, 0.4, 'sine', 0.08)); break;
        case 'unlock': nodes.push(this._tone(300, t, 0.35, 'sawtooth', 0.06, 1200)); seq(['C5', 'G5', 'C6'], 0.12, 'triangle', 0.2, 0.5); break;
        case 'complete': seq(['G4', 'C5', 'E5', 'G5', 'E5', 'G5', 'C6'], 0.11, 'square', 0.1, 0.25); seq(['C4'], 0.1, 'triangle', 0.2, 0.9); break;
        case 'levelup': seq(['C5', 'E5', 'G5', 'C6', 'E6', 'G6'], 0.09, 'triangle', 0.22, 0.4); nodes.push(this._tone(N('C6'), t + 0.6, 0.8, 'sine', 0.2)); break;
        case 'door': nodes.push(this._tone(90, t, 0.6, 'sawtooth', 0.08, 60)); seq(['C5', 'F5', 'A5', 'C6'], 0.1, 'sine', 0.2, 0.5); break;
        default: break;
      }
      this._activeSfx = big ? nodes : this._activeSfx;
    },

    /* ------------------- Suara Primo (Web Speech) ------------------- */
    loadVoices() {
      if (!root.speechSynthesis) return;
      const pick = () => { this._voices = root.speechSynthesis.getVoices(); };
      pick();
      if (root.speechSynthesis.onvoiceschanged !== undefined) root.speechSynthesis.onvoiceschanged = pick;
    },

    voiceAvailable() { return !!root.speechSynthesis; },

    speak(text) {
      if (!this.settings.voice || !root.speechSynthesis || !text) return;
      const clean = String(text).replace(/<[^>]+>/g, '').replace(/×/g, ' kali ').replace(/√/g, 'akar ')
        .replace(/[⁰¹²³⁴⁵⁶⁷⁸⁹]/g, m => ' pangkat ' + '⁰¹²³⁴⁵⁶⁷⁸⁹'.indexOf(m) + ' ')
        .replace(/[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}]/gu, '');
      this.stopVoice(); // jangan bertumpuk
      const u = new SpeechSynthesisUtterance(clean);
      u.lang = 'id-ID';
      const v = this._voices.find(x => /^id/i.test(x.lang)) || this._voices.find(x => /indonesia/i.test(x.name));
      if (v) u.voice = v;
      u.rate = 1.02; u.pitch = 1.35; u.volume = this.settings.voiceVolume;
      // kecilkan musik saat Primo berbicara
      if (this.ctx && this.settings.music) this.musicGain.gain.setTargetAtTime(this.settings.musicVolume * 0.18, this.ctx.currentTime, 0.1);
      u.onend = u.onerror = () => this.applyVolumes();
      root.speechSynthesis.speak(u);
    },

    stopVoice() {
      if (root.speechSynthesis) root.speechSynthesis.cancel();
      this.applyVolumes();
    },
  };

  audio.loadVoices();
  root.PA = root.PA || {};
  root.PA.audio = audio;
})(window);
