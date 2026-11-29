/* =========================================================
 * PRIME ADVENTURE — Faktorisasi Prima
 *  - tasks.factorTree : menyusun pohon faktor (memilih pasangan faktor)
 *  - tasks.division   : metode pembagian berulang
 *  - widgets.treeDemo / divisionDemo / arrayDemo : animasi materi
 * ========================================================= */
(function (root) {
  'use strict';
  const PA = root.PA;
  const M = PA.math;
  const { h, btn, wait } = PA.ui;
  const T = (PA.tasks = PA.tasks || {});
  PA.widgets = PA.widgets || {};

  /* ---------- Gambar pohon ---------- */
  function treeEl(node, active) {
    const li = h('li');
    const cls = node.kids ? 'comp' : (M.isPrime(node.v) ? 'prime' : 'leaf');
    const tn = h('span.tnode.' + cls + (node === active ? '.active' : '') + (node.fresh ? '.grow' : ''), String(node.v));
    node.fresh = false;
    li.appendChild(tn);
    if (node.kids) li.appendChild(h('ul', node.kids.map(k => treeEl(k, active))));
    return li;
  }
  function drawTree(container, rootNode, active) {
    PA.ui.clear(container).appendChild(h('div.ftree', h('ul', treeEl(rootNode, active))));
  }
  function leaves(node, out) {
    out = out || [];
    if (!node.kids) out.push(node); else node.kids.forEach(k => leaves(k, out));
    return out;
  }
  function firstCompositeLeaf(node) {
    return leaves(node).find(l => !M.isPrime(l.v)) || null;
  }
  /** Pasangan faktor "tengah" (paling dekat √n), mis. 24 → 4 × 6 */
  function middlePair(v) {
    const pairs = M.factorPairs(v);
    return pairs[pairs.length - 1];
  }

  /* ---------- Soal: pohon faktor ---------- */
  T.factorTree = {
    render(el, task, ctx) {
      const n = task.n;
      const rootNode = { v: n };
      const treeBox = h('div.tree-box');
      const choiceBox = h('div.pair-choices');
      const prompt = h('div.tree-prompt');
      const finalBox = h('div.tree-final');

      const makeChoices = v => {
        const correct = M.shuffle(M.factorPairs(v)).slice(0, 3);
        const bad = [];
        const seen = new Set(correct.map(p => p.join('x')));
        const candidates = [];
        correct.forEach(([a, b]) => { candidates.push([a, b + 1], [a + 1, b], [a, b - 1], [a + 1, b - 1], [a - 1, b + 1]); });
        M.shuffle(candidates).forEach(([a, b]) => {
          if (a < 2 || b < 2 || a * b === v) return;
          const key = [Math.min(a, b), Math.max(a, b)].join('x');
          if (seen.has(key) || bad.length >= 2) return;
          seen.add(key); bad.push([Math.min(a, b), Math.max(a, b)]);
        });
        return M.shuffle(correct.concat(bad));
      };

      const step = () => {
        const active = firstCompositeLeaf(rootNode);
        drawTree(treeBox, rootNode, active);
        PA.ui.clear(choiceBox);
        if (active) {
          prompt.innerHTML = `Uraikan <b>${active.v}</b>: pilih dua bilangan yang hasil kalinya ${active.v}.`;
          makeChoices(active.v).forEach(([a, b]) => {
            choiceBox.appendChild(h('button.pair-btn', {
              type: 'button',
              onclick: () => {
                if (a * b !== active.v) {
                  ctx.mistake(`${a} × ${b} = ${a * b}, bukan ${active.v}. Cari dua bilangan yang hasil kalinya tepat ${active.v}.`);
                  return;
                }
                PA.audio.play('pop');
                active.kids = [{ v: a, fresh: true }, { v: b, fresh: true }];
                if (M.isPrime(a) || M.isPrime(b)) setTimeout(() => PA.audio.play('tick'), 250);
                step();
              },
            }, `${a} × ${b}`));
          });
          ctx.hint(`Uraikan ${active.v} menjadi dua faktor. Bilangan prima (lingkaran emas) tidak perlu diuraikan lagi.`, 'think', false);
        } else {
          prompt.innerHTML = '🌟 Semua ujung cabang sudah bilangan prima!';
          showFinal();
        }
      };

      const showFinal = () => {
        const primes = leaves(rootNode).map(l => l.v);
        const input = h('input.answer-input', { type: 'text', placeholder: task.power ? 'contoh: 2^3 × 3' : 'contoh: 2 × 2 × 3', autocomplete: 'off' });
        const check = () => {
          const r = M.checkFactorization(n, input.value);
          if (!input.value.trim()) { PA.ui.toast('Tuliskan faktorisasinya dulu ya!', 'warn'); return; }
          if (!r.correct) { ctx.mistake(r.reason || 'Faktorisasinya belum tepat. Kumpulkan semua bilangan prima di ujung cabang.'); return; }
          if (task.power && r.repeated) { ctx.mistake('Faktornya sudah benar, tetapi tuliskan dalam <b>bentuk pangkat</b> (contoh: 2 × 2 × 2 = 2^3).'); return; }
          ctx.finish(`Daun pohon: ${primes.sort((a, b) => a - b).join(', ')}.<br><b>${n} = ${M.formatProduct(n)} = ${M.formatPowerHTML(n)}</b>`);
        };
        input.addEventListener('keydown', e => { if (e.key === 'Enter') check(); });
        PA.ui.clear(finalBox).append(
          h('p', { html: `Kumpulkan semua daun (bilangan prima) lalu tuliskan faktorisasi prima dari <b>${n}</b>${task.power ? ' dalam <b>bentuk pangkat</b>' : ''}:` }),
          h('div.input-wrap', h('span.input-prefix', `${n} =`), input),
          h('div.input-helper', ['×', '^2', '^3', '^4'].map(s => h('button.mini-key', { type: 'button', onclick: () => { input.value += s === '×' ? ' × ' : s; input.focus(); } }, s))),
          h('div.task-actions', btn('Periksa ✔', check, 'primary check-btn')));
        finalBox.classList.add('show');
        ctx.hint('Hebat! Sekarang tuliskan hasil faktorisasinya. Urutan faktor boleh bebas!', 'happy', false);
        setTimeout(() => input.focus({ preventScroll: true }), 80);
      };

      el.append(prompt, treeBox, choiceBox, finalBox);
      step();
      return {};
    },
  };

  /* ---------- Soal: pembagian berulang ---------- */
  T.division = {
    render(el, task, ctx) {
      const n = task.n;
      let current = n;
      const ladder = h('div.ladder');
      const finalBox = h('div.tree-final');
      const addRow = (dividend, divisor, fresh) => {
        ladder.appendChild(h('div.ladder-row' + (fresh ? '.grow' : ''), h('div.ladder-div', divisor === null ? '' : String(divisor)), h('div.ladder-num', String(dividend))));
      };
      const input = h('input.answer-input.small', { type: 'number', inputmode: 'numeric', min: 2, placeholder: 'pembagi' });
      const form = h('div.ladder-form', h('span', 'Bagi dengan bilangan prima: '), input, btn('Bagi ➗', () => divide(), 'primary'));
      const render = () => {
        PA.ui.clear(ladder);
        const steps = rows.slice();
        steps.forEach((r, i) => addRow(r.dividend, r.divisor, i === steps.length - 1 && r.fresh));
        if (current > 1) ladder.appendChild(h('div.ladder-row.current', h('div.ladder-div', '?'), h('div.ladder-num', String(current))));
        else ladder.appendChild(h('div.ladder-row.end', h('div.ladder-div', ''), h('div.ladder-num', '1')));
      };
      const rows = [];
      const divide = () => {
        const d = Number(input.value);
        if (!input.value || !Number.isInteger(d)) { PA.ui.toast('Masukkan pembagi berupa bilangan bulat.', 'warn'); return; }
        if (!M.isPrime(d)) { ctx.mistake(`${d} bukan bilangan prima. Pada metode ini kita hanya membagi dengan <b>bilangan prima</b> (2, 3, 5, 7, …).`); input.select(); return; }
        if (current % d !== 0) { ctx.mistake(`${current} ÷ ${d} = ${Math.floor(current / d)} sisa ${current % d}. ${current} tidak habis dibagi ${d}. Coba bilangan prima lain!`); input.select(); return; }
        PA.audio.play('pop');
        rows.forEach(r => { r.fresh = false; });
        rows.push({ dividend: current, divisor: d, fresh: true });
        current = current / d;
        input.value = '';
        render();
        if (current === 1) { form.remove(); showFinal(); }
        else { ctx.hint(`${rows[rows.length - 1].dividend} ÷ ${d} = ${current}. Lanjutkan membagi ${current}!`, 'happy', false); input.focus(); }
      };
      input.addEventListener('keydown', e => { if (e.key === 'Enter') divide(); });

      const showFinal = () => {
        const answer = h('input.answer-input', { type: 'text', placeholder: 'contoh: 2^4 × 3', autocomplete: 'off' });
        const check = () => {
          if (!answer.value.trim()) { PA.ui.toast('Tuliskan faktorisasinya dulu!', 'warn'); return; }
          const r = M.checkFactorization(n, answer.value);
          if (!r.correct) { ctx.mistake(r.reason || 'Belum tepat. Lihat bilangan-bilangan di kolom kiri (pembagi).'); return; }
          if (task.power && r.repeated) { ctx.mistake('Faktornya benar! Tuliskan dalam <b>bentuk pangkat</b>, contoh 2 × 2 × 2 = 2^3.'); return; }
          ctx.finish(`Pembagi-pembaginya: ${rows.map(r => r.divisor).join(', ')}.<br><b>${n} = ${M.formatProduct(n)} = ${M.formatPowerHTML(n)}</b>`);
        };
        answer.addEventListener('keydown', e => { if (e.key === 'Enter') check(); });
        finalBox.append(h('p', { html: `Sampai 1! Faktor primanya adalah semua bilangan di kolom kiri. Tuliskan faktorisasi prima ${n}${task.power ? ' dalam <b>bentuk pangkat</b>' : ''}:` }),
          h('div.input-wrap', h('span.input-prefix', `${n} =`), answer),
          h('div.input-helper', ['×', '^2', '^3', '^4'].map(s => h('button.mini-key', { type: 'button', onclick: () => { answer.value += s === '×' ? ' × ' : s; answer.focus(); } }, s))),
          h('div.task-actions', btn('Periksa ✔', check, 'primary check-btn')));
        finalBox.classList.add('show');
        ctx.hint('Sudah sampai 1! Tulis hasil faktorisasinya.', 'cheer', false);
      };

      ctx.hint(`Bagi ${n} dengan bilangan prima terkecil yang membaginya habis.`, 'think', false);
      el.append(h('div.ladder-wrap', ladder, form), finalBox);
      render();
      setTimeout(() => input.focus({ preventScroll: true }), 80);
      return {};
    },
  };

  /* ================= Widget animasi materi ================= */

  /** Pohon faktor yang tumbuh bertahap. */
  PA.widgets.treeDemo = function (el, opts) {
    let n = (opts && opts.n) || 24;
    let token = 0;
    const box = h('div.tree-box');
    const result = h('div.demo-result');
    const input = h('input.answer-input.small', { type: 'number', min: 4, max: 999, value: n, 'aria-label': 'Bilangan' });
    const run = async () => {
      const v = Number(input.value);
      if (!Number.isInteger(v) || v < 4 || v > 999) { PA.ui.toast('Masukkan bilangan 4–999.', 'warn'); return; }
      if (M.isPrime(v)) { PA.ui.toast(`${v} bilangan prima, pohonnya hanya ${v} itu sendiri!`, 'info'); }
      n = v; const my = ++token;
      const rootNode = { v: n };
      result.innerHTML = '';
      drawTree(box, rootNode, null);
      let frontier = [rootNode];
      while (frontier.length) {
        await wait(800);
        if (my !== token || !el.isConnected) return;
        const next = [];
        frontier.forEach(nd => {
          if (!M.isPrime(nd.v)) {
            const [a, b] = middlePair(nd.v);
            nd.kids = [{ v: a, fresh: true }, { v: b, fresh: true }];
            next.push(...nd.kids);
          }
        });
        if (!next.length) break;
        PA.audio.play('pop');
        drawTree(box, rootNode, null);
        frontier = next;
      }
      if (my !== token) return;
      const primes = M.factorize(n);
      result.innerHTML = '';
      const line1 = h('div.result-line', `${n} = `);
      result.appendChild(line1);
      for (let i = 0; i < primes.length; i++) {
        await wait(350);
        if (my !== token) return;
        line1.appendChild(h('span.prime-pop', (i ? ' × ' : '') + primes[i]));
        PA.audio.play('tick');
      }
      await wait(500);
      if (my !== token) return;
      result.appendChild(h('div.result-line.power', { html: `${n} = ${M.formatPowerHTML(n)}` }));
    };
    el.appendChild(h('div.demo', h('div.demo-controls', h('label', 'Bilangan: '), input, btn('🌱 Tumbuhkan Pohon', run, 'primary')), box, result));
    run();
  };

  /** Pembagian berulang yang muncul baris demi baris. */
  PA.widgets.divisionDemo = function (el, opts) {
    let token = 0;
    const input = h('input.answer-input.small', { type: 'number', min: 2, max: 9999, value: (opts && opts.n) || 60, 'aria-label': 'Bilangan' });
    const ladder = h('div.ladder');
    const result = h('div.demo-result');
    const run = async () => {
      const n = Number(input.value);
      if (!Number.isInteger(n) || n < 2 || n > 9999) { PA.ui.toast('Masukkan bilangan 2–9999.', 'warn'); return; }
      const my = ++token;
      PA.ui.clear(ladder); result.innerHTML = '';
      const steps = M.divisionSteps(n);
      for (const s of steps) {
        ladder.appendChild(h('div.ladder-row.grow', h('div.ladder-div', String(s.divisor)), h('div.ladder-num', String(s.dividend))));
        PA.audio.play('tick');
        await wait(650);
        if (my !== token || !el.isConnected) return;
      }
      ladder.appendChild(h('div.ladder-row.end.grow', h('div.ladder-div', ''), h('div.ladder-num', '1')));
      result.innerHTML = `<div class="result-line">${n} = ${M.formatProduct(n)}</div><div class="result-line power">${n} = ${M.formatPowerHTML(n)}</div>`;
    };
    el.appendChild(h('div.demo', h('div.demo-controls', h('label', 'Bilangan: '), input, btn('➗ Mulai Membagi', run, 'primary')), h('div.ladder-wrap', ladder), result));
    run();
  };

  /** Susunan titik: setiap pasangan faktor = satu persegi panjang. */
  PA.widgets.arrayDemo = function (el, opts) {
    const input = h('input.answer-input.small', { type: 'number', min: 1, max: 36, value: (opts && opts.n) || 12, 'aria-label': 'Bilangan' });
    const out = h('div.array-out');
    const verdict = h('div.demo-result');
    const run = () => {
      const n = Number(input.value);
      if (!Number.isInteger(n) || n < 1 || n > 36) { PA.ui.toast('Masukkan bilangan 1–36.', 'warn'); return; }
      PA.ui.clear(out);
      M.factorPairs(n, true).forEach(([a, b]) => {
        const g = h('div.dot-grid', { style: { '--c': b } });
        for (let i = 0; i < n; i++) g.appendChild(h('span.dot', { style: { animationDelay: (i * 12) + 'ms' } }));
        out.appendChild(h('div.array-item', g, h('div.array-label', `${a} × ${b}`)));
      });
      const d = M.divisors(n);
      const cls = M.classify(n);
      verdict.innerHTML = `Faktor ${n}: <b>${d.join(', ')}</b> (${d.length} faktor) → ` +
        (cls === 'prima' ? '<span class="txt-prime">PRIMA</span> (hanya bisa disusun 1 baris!)' : cls === 'komposit' ? '<span class="txt-comp">KOMPOSIT</span>' : '<span class="txt-one">bukan prima & bukan komposit</span>');
      PA.audio.play('pop');
    };
    input.addEventListener('change', run);
    el.appendChild(h('div.demo', h('div.demo-controls', h('label', 'Bilangan (1–36): '), input, btn('🔷 Susun', run, 'primary')), out, verdict));
    run();
  };
})(window);
