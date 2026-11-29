/* =========================================================
 * PRIME ADVENTURE — Saringan Eratosthenes
 *  - PA.widgets.sieveSim : simulasi animasi dengan tombol kontrol
 *  - tasks.sieveSim      : simulasi sebagai misi
 *  - tasks.sieveGame     : siswa menyaring sendiri papan bilangan
 * ========================================================= */
(function (root) {
  'use strict';
  const PA = root.PA;
  const M = PA.math;
  const { h, btn } = PA.ui;
  const T = (PA.tasks = PA.tasks || {});
  PA.widgets = PA.widgets || {};

  function makeBoard(n) {
    const board = h('div.sieve-board', { style: { '--cols': 10 } });
    const cells = [null];
    for (let i = 1; i <= n; i++) {
      const c = h('button.sieve-cell', { type: 'button', dataset: { n: i } }, h('span', String(i)));
      cells.push(c); board.appendChild(c);
    }
    return { board, cells };
  }

  /* ================= SIMULASI ================= */
  function buildFrames(n) {
    const s = M.sieve(n);
    const frames = [{ type: 'start' }, { type: 'one' }];
    s.steps.forEach(st => {
      frames.push({ type: 'prime', p: st.prime });
      const fresh = new Set(st.newly);
      st.multiples.forEach(m => frames.push({ type: 'cross', p: st.prime, m, already: !fresh.has(m) }));
    });
    frames.push({ type: 'stop', p: s.primes.find(p => p * p > n) });
    frames.push({ type: 'rest', primes: s.primes });
    return frames;
  }

  function caption(f, n) {
    switch (f.type) {
      case 'start': return `Papan bilangan 1–${n} siap. Tekan <b>Mulai</b> untuk animasi otomatis atau <b>Berikutnya</b> untuk langkah demi langkah.`;
      case 'one': return '<b>1</b> diberi tanda khusus: 1 hanya punya satu faktor, jadi <b>bukan prima dan bukan komposit</b>.';
      case 'prime': return `<b>${f.p}</b> belum dicoret, jadi ${f.p} adalah <b>bilangan prima</b>! Sekarang coret semua kelipatan ${f.p} yang lebih besar dari ${f.p}.`;
      case 'cross': return f.already
        ? `${f.m} = ${f.p} × ${f.m / f.p} sudah dicoret sebelumnya (kelipatan bilangan prima yang lebih kecil).`
        : `${f.m} = ${f.p} × ${f.m / f.p} → dicoret, karena ${f.m} habis dibagi ${f.p} (<b>komposit</b>).`;
      case 'stop': return f.p
        ? `Bilangan berikutnya yang belum dicoret adalah <b>${f.p}</b>. Karena ${f.p} × ${f.p} = ${f.p * f.p} > ${n}, semua kelipatan yang perlu dicoret sudah tersaring. Penyaringan selesai!`
        : 'Penyaringan selesai!';
      case 'rest': return `Semua bilangan yang tidak dicoret (selain 1) adalah <b>bilangan prima</b>. Ada <b>${f.primes.length}</b> bilangan prima dari 1 sampai ${n}: ${f.primes.join(', ')}.`;
      default: return '';
    }
  }

  PA.widgets.sieveSim = function (el, opts) {
    opts = opts || {};
    let n = opts.n || 100;
    let frames, idx, timer = null, speed = opts.speed || 260;
    const cap = h('div.sieve-caption');
    const boardWrap = h('div.sieve-board-wrap');
    const legend = h('div.sieve-legend',
      h('span.lg.lg-one', '1 (khusus)'), h('span.lg.lg-prime', 'Prima'), h('span.lg.lg-comp', 'Komposit (dicoret)'), h('span.lg.lg-cur', 'Sedang diproses'));
    const counter = h('div.sieve-counter');
    let cells = [];

    const setup = () => {
      stop();
      frames = buildFrames(n); idx = 0;
      const b = makeBoard(n); cells = b.cells;
      PA.ui.clear(boardWrap).appendChild(b.board);
      render(false);
    };

    const render = (animate) => {
      const marks = {}; let cur = null, last = null;
      for (let i = 0; i <= idx; i++) {
        const f = frames[i];
        if (f.type === 'one') marks[1] = 'one';
        if (f.type === 'prime') { marks[f.p] = 'prime'; cur = f.p; }
        if (f.type === 'cross') { if (!f.already) marks[f.m] = 'comp'; last = f; }
        if (f.type === 'stop') { cur = null; last = null; }
        if (f.type === 'rest') for (let k = 2; k <= n; k++) if (!marks[k]) marks[k] = 'prime';
      }
      const f = frames[idx];
      for (let k = 1; k <= n; k++) {
        const c = cells[k];
        c.className = 'sieve-cell' + (marks[k] ? ' ' + marks[k] : '') + (k === cur ? ' current' : '');
      }
      if (f.type === 'cross' && last && f === last) {
        const c = cells[f.m];
        c.classList.add(f.already ? 'already' : 'flash');
        if (cur) c.dataset.by = '×' + cur;
        if (animate && !f.already) PA.audio.play('tick');
      }
      if (animate && f.type === 'prime') PA.audio.play('pop');
      if (animate && f.type === 'rest') { PA.audio.play('complete'); }
      if (f.type === 'stop' && f.p) cells[f.p].classList.add('stop-mark');
      cap.innerHTML = caption(f, n);
      const primes = Object.values(marks).filter(v => v === 'prime').length;
      const comps = Object.values(marks).filter(v => v === 'comp').length;
      counter.innerHTML = `Langkah ${idx}/${frames.length - 1} · <b class="txt-prime">${primes}</b> prima · <b class="txt-comp">${comps}</b> dicoret`;
      playBtn.textContent = timer ? '⏸ Jeda' : (idx === 0 ? '▶ Mulai' : '▶ Lanjut');
      prevBtn.disabled = idx === 0;
      nextBtn.disabled = idx >= frames.length - 1;
      if (idx >= frames.length - 1) { stop(); if (opts.onEnd) opts.onEnd(); }
    };

    const step = d => { idx = Math.max(0, Math.min(frames.length - 1, idx + d)); render(d > 0); };
    const stop = () => { clearInterval(timer); timer = null; if (frames) playBtn.textContent = idx === 0 ? '▶ Mulai' : '▶ Lanjut'; };
    const play = () => {
      if (timer) { stop(); render(false); return; }
      if (idx >= frames.length - 1) idx = 0;
      timer = setInterval(() => {
        if (!el.isConnected) { stop(); return; }
        const f = frames[idx + 1];
        step(1);
        if (f && f.type === 'cross' && f.already && speed > 120) { /* lewati cepat */ }
      }, speed);
      render(false);
    };

    const playBtn = btn('▶ Mulai', play, 'primary');
    const prevBtn = btn('⏮ Sebelumnya', () => { stop(); step(-1); }, 'ghost');
    const nextBtn = btn('Berikutnya ⏭', () => { stop(); step(1); }, 'ghost');
    const resetBtn = btn('↺ Ulangi', () => { setup(); }, 'ghost');
    const resultBtn = btn('✨ Tampilkan Hasil', () => { stop(); idx = frames.length - 1; render(true); }, 'gold');
    const speedSel = h('select.speed-select', { 'aria-label': 'Kecepatan', onchange: e => { speed = Number(e.target.value); if (timer) { stop(); play(); } } },
      h('option', { value: 600 }, 'Lambat'), h('option', { value: 260, selected: true }, 'Sedang'), h('option', { value: 90 }, 'Cepat'));
    const sizeSel = opts.sizes ? h('div.seg', opts.sizes.map(s => h('button.seg-btn' + (s === n ? '.active' : ''), {
      type: 'button', onclick: e => { n = s; e.currentTarget.parentElement.querySelectorAll('.seg-btn').forEach(x => x.classList.remove('active')); e.currentTarget.classList.add('active'); setup(); },
    }, '1–' + s))) : null;

    el.append(h('div.sieve-sim',
      h('div.sieve-top', sizeSel, counter),
      cap, boardWrap, legend,
      h('div.sieve-controls', playBtn, prevBtn, nextBtn, resetBtn, resultBtn, h('label.speed-label', 'Kecepatan ', speedSel))));
    setup();
    return { stop };
  };

  T.sieveSim = {
    render(el, task, ctx) {
      let doneBtn;
      PA.widgets.sieveSim(el, {
        n: task.n || 100, sizes: task.sizes,
        onEnd: () => { if (doneBtn) doneBtn.disabled = false; },
      });
      doneBtn = btn('Saya Paham! ✔', () => ctx.finish(`Saringan Eratosthenes menemukan semua bilangan prima dengan mencoret kelipatan setiap bilangan prima.`), 'success check-btn', { disabled: true });
      el.appendChild(h('div.task-actions', h('span.muted', 'Selesaikan simulasi sampai akhir (atau tekan "Tampilkan Hasil").'), doneBtn));
      return {};
    },
  };

  /* ================= PERMAINAN MENYARING ================= */
  T.sieveGame = {
    render(el, task, ctx) {
      const n = task.n;
      const truth = M.sieve(n);
      const { board, cells } = makeBoard(n);
      const marks = {}; // n -> 'one' | 'prime' | 'comp'
      let phase = 'one', cur = null, crossedThisRound = 0;
      const instr = h('div.sieve-instruction');
      const stats = h('div.sieve-counter');
      const autoBtn = btn('⚡ Coret sisa kelipatan otomatis', () => autoCross(), 'ghost', { disabled: true });
      const finishBtn = btn('🏁 Sisa bilangan semuanya prima!', () => tryFinish(), 'gold');

      const say = (txt, mood, speak) => { instr.innerHTML = txt; ctx.hint(txt, mood, speak); };
      const remainingMultiples = p => { const out = []; for (let m = 2 * p; m <= n; m += p) if (marks[m] !== 'comp') out.push(m); return out; };
      const smallestUnmarked = () => { for (let k = 2; k <= n; k++) if (!marks[k]) return k; return null; };
      const updStats = () => {
        const pr = Object.values(marks).filter(v => v === 'prime').length;
        const co = Object.values(marks).filter(v => v === 'comp').length;
        stats.innerHTML = `<b class="txt-prime">${pr}</b> prima ditemukan · <b class="txt-comp">${co}</b> dicoret · target: ${truth.primes.length} prima`;
        autoBtn.disabled = !(phase === 'cross' && crossedThisRound >= 3);
        finishBtn.disabled = phase !== 'pick';
      };
      const paint = k => {
        const c = cells[k];
        c.className = 'sieve-cell' + (marks[k] ? ' ' + marks[k] : '') + (k === cur ? ' current' : '');
      };

      const startPick = () => {
        phase = 'pick'; cur && paint((() => { const c = cur; cur = null; return c; })());
        say('Klik bilangan <b>terkecil</b> yang belum dicoret dan belum ditandai. Bilangan itu pasti prima! Atau, jika sudah tidak ada lagi yang perlu disaring, tekan tombol 🏁.', 'think', false);
        updStats();
      };

      const cross = (m, silent) => {
        marks[m] = 'comp'; paint(m);
        cells[m].classList.add('flash'); cells[m].dataset.by = '×' + cur;
        if (!silent) PA.audio.play('tick');
      };

      const afterCross = () => {
        if (!remainingMultiples(cur).length) {
          PA.audio.play('correct');
          PA.ui.toast(`Semua kelipatan ${cur} sudah tersaring!`, 'ok');
          startPick();
        } else updStats();
      };

      const autoCross = async () => {
        const list = remainingMultiples(cur);
        autoBtn.disabled = true; phase = 'auto';
        for (const m of list) { cross(m); await PA.ui.wait(n > 50 ? 45 : 90); }
        phase = 'cross'; afterCross();
      };

      const tryFinish = async () => {
        const next = smallestUnmarked();
        if (next !== null && next * next <= n) {
          ctx.mistake(`Belum selesai! <b>${next}</b> belum dicoret dan ${next} × ${next} = ${next * next} ≤ ${n}, jadi kelipatan ${next} masih harus disaring.`);
          return;
        }
        phase = 'done'; updStats();
        for (let k = 2; k <= n; k++) if (!marks[k]) { marks[k] = 'prime'; paint(k); cells[k].classList.add('pop'); await PA.ui.wait(25); }
        const reason = next ? `Bilangan terkecil yang tersisa adalah ${next}, dan ${next} × ${next} = ${next * next} > ${n}. Artinya semua bilangan komposit ≤ ${n} sudah tercoret.` : '';
        ctx.finish(`${reason}<br>Bilangan prima dari 1 sampai ${n} (${truth.primes.length} bilangan): <b>${truth.primes.join(', ')}</b>.`);
      };

      board.addEventListener('click', e => {
        const c = e.target.closest('.sieve-cell');
        if (!c) return;
        const k = Number(c.dataset.n);
        if (phase === 'one') {
          if (k === 1) { marks[1] = 'one'; paint(1); PA.audio.play('pop'); startPick(); }
          else ctx.mistake('Mulai dari angka <b>1</b> dulu: beri tanda khusus pada 1 karena 1 bukan prima dan bukan komposit.');
          return;
        }
        if (phase === 'pick') {
          if (marks[k]) { PA.ui.toast(`${k} sudah ditandai.`, 'info', 1400); return; }
          const s = smallestUnmarked();
          if (k !== s) { ctx.mistake(`Pilih bilangan <b>terkecil</b> yang belum ditandai. Bilangan itu adalah ${s}, bukan ${k}.`); return; }
          marks[k] = 'prime'; cur = k; paint(k); PA.audio.play('pop');
          crossedThisRound = 0;
          if (k * k > n) {
            say(`${k} prima. Tapi ${k} × ${k} = ${k * k} > ${n}, jadi tidak ada kelipatan ${k} yang tersisa untuk dicoret. Ini tanda penyaringan sudah selesai — tekan 🏁!`, 'wow', true);
            phase = 'pick'; updStats();
            return;
          }
          phase = 'cross';
          say(`<b>${k}</b> adalah bilangan prima! Sekarang klik semua <b>kelipatan ${k}</b> yang belum dicoret (${2 * k}, ${3 * k}, …).`, 'happy', false);
          updStats();
          return;
        }
        if (phase === 'cross') {
          if (marks[k] === 'comp') { PA.ui.toast(`${k} sudah dicoret sebelumnya.`, 'info', 1300); return; }
          if (k === cur) { PA.ui.toast(`${k} sendiri adalah prima, tidak dicoret.`, 'info', 1500); return; }
          if (k % cur !== 0 || marks[k] === 'prime' || k === 1) {
            ctx.mistake(`${k} bukan kelipatan ${cur} (${k} ÷ ${cur} bersisa ${k % cur}). Coret hanya kelipatan ${cur}.`);
            return;
          }
          cross(k); crossedThisRound++;
          afterCross();
        }
      });

      say('Langkah pertama: klik angka <b>1</b> untuk memberinya tanda khusus.', 'happy', false);
      el.append(h('div.sieve-game', instr, stats, h('div.sieve-board-wrap', board),
        h('div.sieve-legend', h('span.lg.lg-one', '1 (khusus)'), h('span.lg.lg-prime', 'Prima'), h('span.lg.lg-comp', 'Dicoret'), h('span.lg.lg-cur', 'Prima yang sedang disaring')),
        h('div.task-actions', autoBtn, finishBtn)));
      updStats();
      return {};
    },
  };
})(window);
