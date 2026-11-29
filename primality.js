/* =========================================================
 * PRIME ADVENTURE — Uji Primalitas
 *  - tasks.primalityTest : uji bertahap (√n → pilih pembagi → bagi → simpulkan)
 *  - widgets.primalityDemo : animasi proses pengujian
 * ========================================================= */
(function (root) {
  'use strict';
  const PA = root.PA;
  const M = PA.math;
  const { h, btn, wait } = PA.ui;
  const T = (PA.tasks = PA.tasks || {});
  PA.widgets = PA.widgets || {};

  function squaresHint(n) {
    const k = Math.floor(Math.sqrt(n));
    const list = [];
    for (let i = Math.max(2, k - 2); i <= k + 1; i++) list.push(`${i}² = ${i * i}`);
    return list.join(' · ');
  }

  T.primalityTest = {
    render(el, task, ctx) {
      const n = task.n;
      const tr = M.primalityTrace(n);
      const stage = h('div.ptest-stage');
      const log = h('div.ptest-log');
      const head = h('div.ptest-head', h('div.ptest-n', String(n)), h('div.ptest-q', 'Prima atau komposit?'));
      el.append(head, log, stage);

      const addLog = html => { log.appendChild(h('div.ptest-line.grow', { html })); };

      // Tahap 1: batas akar kuadrat
      const stage1 = () => {
        ctx.hint(`Langkah 1: cari batas pengujian. Bilangan bulat terbesar yang kuadratnya tidak lebih dari ${n}.`, 'think', false);
        const input = h('input.answer-input.small', { type: 'number', inputmode: 'numeric', placeholder: '?' });
        const go = () => {
          const k = Number(input.value);
          if (!input.value) return;
          if (k !== tr.limit) {
            const why = k * k > n ? `${k}² = ${k * k} lebih dari ${n}.` : `${k + 1}² = ${(k + 1) * (k + 1)} masih ≤ ${n}, jadi batasnya bisa lebih besar.`;
            ctx.mistake(`Belum tepat. ${why}`);
            return;
          }
          PA.audio.play('correct');
          addLog(`① √${n} ≈ ${tr.sqrt.toFixed(2)} → batas pengujian: <b>${tr.limit}</b> (karena ${tr.limit}² = ${tr.limit * tr.limit} ≤ ${n} < ${(tr.limit + 1) ** 2})`);
          stage2();
        };
        input.addEventListener('keydown', e => { if (e.key === 'Enter') go(); });
        PA.ui.clear(stage).append(
          h('p', { html: `<b>Langkah 1.</b> √${n} terletak di antara dua bilangan bulat. Berapa <b>bilangan bulat terbesar ≤ √${n}</b>?` }),
          h('p.muted.small', 'Petunjuk: ' + squaresHint(n)),
          h('div.input-wrap', h('span.input-prefix', `⌊√${n}⌋ =`), input, btn('Lanjut ➜', go, 'primary')));
        setTimeout(() => input.focus({ preventScroll: true }), 60);
      };

      // Tahap 2: memilih pembagi prima yang perlu diuji
      const stage2 = () => {
        ctx.hint(`Langkah 2: pilih semua bilangan prima yang tidak lebih dari ${tr.limit}.`, 'think', false);
        const pool = M.primesUpTo(Math.max(19, tr.limit + 8));
        const chosen = new Set();
        const grid = h('div.num-grid', { style: { '--cols': Math.min(8, pool.length) } });
        pool.forEach(p => {
          const c = h('button.num-cell', { type: 'button', onclick: () => { PA.audio.play('pop'); chosen.has(p) ? chosen.delete(p) : chosen.add(p); c.classList.toggle('selected'); } }, String(p));
          grid.appendChild(c);
        });
        const go = () => {
          const want = new Set(tr.candidates);
          const extra = [...chosen].filter(p => !want.has(p));
          const miss = [...want].filter(p => !chosen.has(p));
          if (extra.length) { ctx.mistake(`${extra.join(', ')} lebih besar dari ${tr.limit}, jadi tidak perlu diuji. Jika ${n} punya faktor sebesar itu, pasangannya pasti lebih kecil dari √${n} dan sudah teruji.`); return; }
          if (miss.length) { ctx.mistake(`Masih ada bilangan prima ≤ ${tr.limit} yang belum dipilih.`); return; }
          if (!want.size) { ctx.mistake('Pilih minimal satu pembagi.'); return; }
          PA.audio.play('correct');
          addLog(`② Pembagi prima yang diuji: <b>${tr.candidates.join(', ')}</b>`);
          stage3(0);
        };
        PA.ui.clear(stage).append(h('p', { html: `<b>Langkah 2.</b> Pilih semua <b>bilangan prima ≤ ${tr.limit}</b> yang harus diuji sebagai pembagi.` }), grid,
          h('div.task-actions', btn('Lanjut ➜', go, 'primary check-btn')));
      };

      // Tahap 3: menguji setiap pembagi
      const stage3 = (i) => {
        const c = tr.checks[i];
        if (!c) { stage4(); return; }
        ctx.hint(`Langkah 3: apakah ${n} habis dibagi ${c.p}?`, 'think', false);
        const answer = async yes => {
          if (yes !== c.divisible) {
            ctx.mistake(`Coba hitung lagi: ${n} ÷ ${c.p} = ${c.quotient} ${c.remainder ? 'sisa ' + c.remainder : 'tanpa sisa'}.`);
            return;
          }
          PA.audio.play(c.divisible ? 'wrong' : 'tick');
          addLog(`③ ${n} ÷ ${c.p} = ${c.quotient}${c.remainder ? ` sisa ${c.remainder} → <span class="txt-prime">tidak habis</span>` : ` → <span class="txt-comp">HABIS DIBAGI!</span>`}`);
          await wait(250);
          if (c.divisible) stage4(); else stage3(i + 1);
        };
        PA.ui.clear(stage).append(
          h('div.division-card', h('span.big', `${n} ÷ ${c.p}`), h('span.muted', ' = ?')),
          h('p', { html: `Apakah <b>${n}</b> habis dibagi <b>${c.p}</b>?` }),
          h('div.tf-row', btn('✔ Habis dibagi', () => answer(true), 'tf-btn tf-true'), btn('✖ Tidak habis (ada sisa)', () => answer(false), 'tf-btn tf-false')));
      };

      // Tahap 4: kesimpulan
      const stage4 = () => {
        ctx.hint('Langkah 4: buat kesimpulan!', 'wow', false);
        const decide = isPrime => {
          if (isPrime !== tr.isPrime) {
            ctx.mistake(tr.isPrime
              ? `Tidak ada pembagi prima ≤ ${tr.limit} yang membagi ${n} habis. Jadi ${n} tidak punya faktor selain 1 dan dirinya sendiri.`
              : `${n} habis dibagi ${tr.divisor}, artinya ${n} punya faktor selain 1 dan ${n}.`);
            return;
          }
          addLog(`④ Kesimpulan: <b>${n} adalah bilangan ${tr.isPrime ? 'PRIMA' : 'KOMPOSIT'}</b>`);
          PA.ui.clear(stage);
          ctx.finish(tr.isPrime
            ? `Tidak ada bilangan prima ≤ √${n} (yaitu ${tr.candidates.join(', ')}) yang membagi ${n} habis, sehingga <b>${n} prima</b>.`
            : `${n} = ${tr.divisor} × ${n / tr.divisor}, sehingga <b>${n} komposit</b>. Kita bisa berhenti begitu menemukan satu pembagi.`);
        };
        PA.ui.clear(stage).append(h('p', { html: `<b>Langkah 4.</b> Jadi, ${n} adalah bilangan…` }),
          h('div.tf-row', btn('Prima', () => decide(true), 'tf-btn tf-true'), btn('Komposit', () => decide(false), 'tf-btn tf-false')));
      };

      stage1();
      return {};
    },
  };

  /* ---------- Animasi uji primalitas ---------- */
  PA.widgets.primalityDemo = function (el, opts) {
    let token = 0;
    const input = h('input.answer-input.small', { type: 'number', min: 2, max: 99999, value: (opts && opts.n) || 29, 'aria-label': 'Bilangan' });
    const out = h('div.ptest-log');
    const verdict = h('div.demo-result');
    const run = async () => {
      const n = Number(input.value);
      if (!Number.isInteger(n) || n < 2 || n > 99999) { PA.ui.toast('Masukkan bilangan 2–99999.', 'warn'); return; }
      const my = ++token;
      PA.ui.clear(out); verdict.innerHTML = '';
      const tr = M.primalityTrace(n);
      const line = html => out.appendChild(h('div.ptest-line.grow', { html }));
      line(`√${n} ≈ <b>${tr.sqrt.toFixed(2)}</b> → cukup uji pembagi prima ≤ <b>${tr.limit}</b>${tr.candidates.length ? ': ' + tr.candidates.join(', ') : ' (tidak ada)'}`);
      for (const c of tr.checks) {
        await wait(750);
        if (my !== token || !el.isConnected) return;
        line(`${n} ÷ ${c.p} = ${c.quotient}${c.remainder ? ` sisa ${c.remainder} <span class="txt-prime">✖ tidak habis</span>` : ` <span class="txt-comp">✔ habis dibagi!</span>`}`);
        PA.audio.play(c.divisible ? 'wrong' : 'tick');
      }
      await wait(600);
      if (my !== token) return;
      verdict.innerHTML = tr.isPrime
        ? `<span class="txt-prime">✔ ${n} adalah bilangan PRIMA</span> — tidak ada pembagi prima ≤ ${tr.limit}.`
        : `<span class="txt-comp">${n} adalah bilangan KOMPOSIT</span> — ${n} = ${tr.divisor} × ${n / tr.divisor}.`;
      PA.audio.play(tr.isPrime ? 'correct' : 'pop');
    };
    el.appendChild(h('div.demo', h('div.demo-controls', h('label', 'Uji bilangan: '), input, btn('🔍 Uji!', run, 'primary')), out, verdict));
    run();
  };
})(window);
