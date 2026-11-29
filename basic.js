/* =========================================================
 * PRIME ADVENTURE — Jenis Soal Dasar
 * Setiap jenis soal: render(el, task, ctx) → { retry?() }
 *   ctx.answer(benar, detailHTML)  → hasil soal sekali periksa
 *   ctx.mistake(detailHTML)        → kesalahan di tengah soal bertahap
 *   ctx.finish(detailHTML)         → soal bertahap selesai
 *   ctx.hint(teks, mood)           → Primo memberi petunjuk
 * ========================================================= */
(function (root) {
  'use strict';
  const PA = root.PA;
  const M = PA.math;
  const { h, $$, btn } = PA.ui;
  const T = (PA.tasks = PA.tasks || {});

  function rangeOf(task) {
    if (Array.isArray(task.numbers)) return task.numbers;
    const [a, b] = task.range;
    return Array.from({ length: b - a + 1 }, (_, i) => a + i);
  }

  /* ---------------- Pilihan ganda ---------------- */
  T.mcq = {
    render(el, task, ctx) {
      const idxs = task.options.map((_, i) => i);
      const order = task.noShuffle ? idxs : M.shuffle(idxs);
      let sel = null;
      const opts = h('div.options' + (task.grid ? '.grid' : ''));
      const check = btn('Periksa ✔', () => {
        const ok = sel === task.answer;
        $$('.option', opts).forEach(x => {
          if (Number(x.dataset.idx) === sel) x.classList.add(ok ? 'correct' : 'wrong');
        });
        const detail = !ok && task.why && task.why[sel] ? task.why[sel] : '';
        ctx.answer(ok, detail);
      }, 'primary check-btn', { disabled: true });
      order.forEach((i, k) => {
        const b = h('button.option', {
          type: 'button', dataset: { idx: i },
          onclick: () => {
            PA.audio.play('click'); sel = i;
            $$('.option', opts).forEach(x => x.classList.remove('selected'));
            b.classList.add('selected'); check.disabled = false;
          },
        }, h('span.option-key', String.fromCharCode(65 + k)), h('span.option-text', { html: task.options[i] }));
        opts.appendChild(b);
      });
      el.append(opts, h('div.task-actions', check));
      return { retry() { $$('.option', opts).forEach(x => x.classList.remove('wrong', 'selected')); sel = null; check.disabled = true; } };
    },
  };

  /* ---------------- Benar atau Salah ---------------- */
  T.tf = {
    render(el, task, ctx) {
      const row = h('div.tf-row');
      const mk = (val, label, icon) => h('button.tf-btn.tf-' + (val ? 'true' : 'false'), {
        type: 'button',
        onclick: e => {
          PA.audio.play('click');
          const ok = val === task.answer;
          e.currentTarget.classList.add(ok ? 'correct' : 'wrong');
          ctx.answer(ok, '');
        },
      }, h('span.tf-icon', icon), label);
      row.append(mk(true, 'Benar', '✔'), mk(false, 'Salah', '✖'));
      el.appendChild(row);
      return { retry() { $$('.tf-btn', row).forEach(b => b.classList.remove('wrong', 'correct')); } };
    },
  };

  /* ---------------- Isian ---------------- */
  T.input = {
    render(el, task, ctx) {
      const isFactor = !!task.factorOf;
      const input = h('input.answer-input', {
        type: 'text', inputmode: isFactor ? 'text' : 'numeric', autocomplete: 'off',
        placeholder: task.placeholder || (isFactor ? 'contoh: 2 × 2 × 3 atau 2^2 × 3' : 'Ketik jawabanmu'),
        'aria-label': 'Jawaban',
      });
      const check = () => {
        const val = input.value.trim();
        if (!val) { PA.ui.toast('Isi jawabanmu dulu ya!', 'warn'); input.focus(); return; }
        if (isFactor) {
          const r = M.checkFactorization(task.factorOf, val);
          if (r.correct && task.power && r.repeated) {
            ctx.answer(false, 'Faktornya sudah benar! Tapi soal meminta <b>bentuk pangkat</b>: faktor yang sama dikumpulkan, misalnya 2 × 2 × 2 ditulis 2³ (ketik 2^3).');
            return;
          }
          ctx.answer(r.correct, r.reason);
          return;
        }
        const accepted = [].concat(task.answer, task.accept || []).map(a => String(a).toLowerCase().replace(/\s+/g, ''));
        const norm = val.toLowerCase().replace(/\s+/g, '').replace(',', '.');
        let ok = accepted.includes(norm);
        if (!ok && typeof task.answer === 'number') ok = Number(norm) === task.answer;
        ctx.answer(ok, ok ? '' : (task.wrong ? task.wrong(val) : `Jawabanmu: <b>${PA.ui.esc(val)}</b>.`));
      };
      input.addEventListener('keydown', e => { if (e.key === 'Enter') check(); });
      const helper = isFactor ? h('div.input-helper',
        ['×', '^2', '^3', '^4'].map(s => h('button.mini-key', { type: 'button', onclick: () => { input.value += s === '×' ? ' × ' : s; input.focus(); } }, s)),
      ) : null;
      PA.ui.add(el, h('div.input-wrap', task.prefix ? h('span.input-prefix', { html: task.prefix }) : null, input, task.suffix ? h('span.input-suffix', task.suffix) : null), helper,
        h('div.task-actions', btn('Periksa ✔', check, 'primary check-btn')));
      setTimeout(() => input.focus({ preventScroll: true }), 50);
      return { retry() { input.select(); } };
    },
  };

  /* ---------------- Memilih himpunan bilangan ---------------- */
  T.selectSet = {
    render(el, task, ctx) {
      const nums = rangeOf(task);
      let correct;
      if (task.correct === 'primes') correct = nums.filter(M.isPrime);
      else if (task.correct === 'composites') correct = nums.filter(n => M.classify(n) === 'komposit');
      else if (task.correct && task.correct.factorsOf) correct = M.divisors(task.correct.factorsOf).filter(d => nums.includes(d));
      else if (task.correct && task.correct.primeFactorsOf) correct = Object.keys(M.factorMap(task.correct.primeFactorsOf)).map(Number);
      else correct = task.correct;
      const target = new Set(correct);
      const chosen = new Set();
      const grid = h('div.num-grid', { style: { '--cols': task.cols || Math.min(10, nums.length) } });
      const counter = h('span.select-counter', '0 dipilih');
      nums.forEach(n => {
        const cell = h('button.num-cell', {
          type: 'button', dataset: { n },
          onclick: () => {
            PA.audio.play('pop');
            if (chosen.has(n)) { chosen.delete(n); cell.classList.remove('selected'); }
            else { chosen.add(n); cell.classList.add('selected'); }
            counter.textContent = chosen.size + ' dipilih';
          },
        }, String(n));
        grid.appendChild(cell);
      });
      const check = () => {
        const missed = [...target].filter(n => !chosen.has(n));
        const extra = [...chosen].filter(n => !target.has(n));
        $$('.num-cell', grid).forEach(c => {
          const n = Number(c.dataset.n);
          if (chosen.has(n) && target.has(n)) c.classList.add('correct');
          if (extra.includes(n)) c.classList.add('wrong');
        });
        if (!missed.length && !extra.length) { ctx.answer(true, `Semua ${target.size} bilangan berhasil ditemukan!`); return; }
        const parts = [];
        if (extra.length) {
          parts.push(`Yang tidak seharusnya dipilih: <b>${extra.sort((a, b) => a - b).join(', ')}</b>.`);
          if (task.explainNumber !== false) parts.push(extra.slice(0, 2).map(n => '• ' + M.explainNumber(n)).join('<br>'));
        }
        if (missed.length) parts.push(`Masih ada <b>${missed.length}</b> bilangan yang terlewat.`);
        ctx.answer(false, parts.join('<br>'));
      };
      el.append(grid, h('div.task-actions', counter, btn('Periksa ✔', check, 'primary check-btn')));
      return {
        retry() { $$('.num-cell.wrong', grid).forEach(c => { c.classList.remove('wrong', 'selected'); chosen.delete(Number(c.dataset.n)); }); $$('.num-cell.correct', grid).forEach(c => c.classList.remove('correct')); counter.textContent = chosen.size + ' dipilih'; },
        reveal() { $$('.num-cell', grid).forEach(c => { if (target.has(Number(c.dataset.n))) c.classList.add('reveal'); }); },
      };
    },
  };

  /* ---------------- Drag & drop ke kelompok ---------------- */
  T.sortBins = {
    render(el, task, ctx) {
      const nums = task.shuffle === false ? rangeOf(task) : M.shuffle(rangeOf(task));
      const classify = task.classify || (n => M.classify(n));
      const pool = h('div.chip-pool', { dataset: { bin: '' } });
      const bins = h('div.bins');
      const binEls = {};
      task.bins.forEach(b => {
        const zone = h('div.bin-zone', { dataset: { bin: b.id } });
        const box = h('div.bin.bin-' + b.id, h('div.bin-label', { html: b.label }), zone);
        box.addEventListener('click', () => { if (selected) moveTo(selected, zone); });
        binEls[b.id] = zone; bins.appendChild(box);
      });
      let selected = null;
      const select = chip => {
        if (selected) selected.classList.remove('picked');
        selected = selected === chip ? null : chip;
        if (selected) selected.classList.add('picked');
      };
      const moveTo = (chip, zone) => {
        chip.classList.remove('picked', 'wrong'); selected = null;
        zone.appendChild(chip);
        chip.classList.remove('drop-in'); void chip.offsetWidth; chip.classList.add('drop-in');
        PA.audio.play('pop');
      };
      pool.addEventListener('click', e => { if (selected && e.target === pool) moveTo(selected, pool); });

      nums.forEach(n => {
        const chip = h('div.num-chip', { dataset: { n }, tabindex: 0, role: 'button', 'aria-label': 'Bilangan ' + n }, String(n));
        enablePointerDrag(chip, () => [pool, ...Object.values(binEls)], (zone) => moveTo(chip, zone), () => select(chip));
        chip.addEventListener('click', e => e.stopPropagation());
        chip.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); select(chip); } });
        pool.appendChild(chip);
      });

      const check = () => {
        if (pool.children.length) { PA.ui.toast('Masih ada bilangan yang belum dikelompokkan!', 'warn'); return; }
        const wrong = [];
        Object.entries(binEls).forEach(([id, zone]) => {
          Array.from(zone.children).forEach(chip => {
            const n = Number(chip.dataset.n);
            if (classify(n) === id) chip.classList.add('correct'); else { chip.classList.add('wrong'); wrong.push(n); }
          });
        });
        if (!wrong.length) { ctx.answer(true, ''); return; }
        ctx.answer(false, `Yang masih salah tempat: <b>${wrong.join(', ')}</b><br>` + wrong.slice(0, 2).map(n => '• ' + M.explainNumber(n)).join('<br>'));
      };
      el.append(h('p.task-tip', '💡 Seret bilangan ke kotak yang tepat — atau ketuk bilangan lalu ketuk kotaknya.'), pool, bins,
        h('div.task-actions', btn('Periksa ✔', check, 'primary check-btn')));
      return { retry() { $$('.num-chip.wrong', bins).forEach(c => { c.classList.remove('wrong'); pool.appendChild(c); }); $$('.num-chip.correct', bins).forEach(c => c.classList.remove('correct')); } };
    },
  };

  /** Drag berbasis pointer: berfungsi untuk mouse dan layar sentuh. */
  function enablePointerDrag(el, getZones, onDrop, onTap) {
    el.addEventListener('pointerdown', e => {
      if (e.button !== 0) return;
      e.preventDefault();
      const sx = e.clientX, sy = e.clientY;
      let ghost = null, moved = false, hover = null;
      const move = ev => {
        const dx = ev.clientX - sx, dy = ev.clientY - sy;
        if (!moved && Math.hypot(dx, dy) > 6) {
          moved = true;
          ghost = el.cloneNode(true); ghost.classList.add('drag-ghost');
          document.body.appendChild(ghost); el.classList.add('dragging');
        }
        if (moved) {
          ghost.style.left = ev.clientX + 'px'; ghost.style.top = ev.clientY + 'px';
          const under = document.elementFromPoint(ev.clientX, ev.clientY);
          const zone = under && getZones().find(z => z === under || z.contains(under) || (z.parentElement && z.parentElement.contains(under) && z.parentElement.classList.contains('bin')));
          if (hover !== zone) { if (hover) hover.classList.remove('hover'); hover = zone; if (hover) hover.classList.add('hover'); }
        }
      };
      const up = () => {
        document.removeEventListener('pointermove', move);
        document.removeEventListener('pointerup', up);
        document.removeEventListener('pointercancel', up);
        if (!moved) { onTap(); return; }
        ghost.remove(); el.classList.remove('dragging');
        if (hover) { hover.classList.remove('hover'); onDrop(hover); }
      };
      document.addEventListener('pointermove', move);
      document.addEventListener('pointerup', up);
      document.addEventListener('pointercancel', up);
    });
  }
  PA.ui.enablePointerDrag = enablePointerDrag;

  /* ---------------- Kode rahasia kerajaan ---------------- */
  T.secretCode = {
    render(el, task, ctx) {
      const display = h('div.vault-display', '_ _ _');
      let value = '';
      const maxLen = String(task.answer).length + 2;
      const upd = () => { display.textContent = value ? value.split('').join(' ') : '_ _ _'; };
      const door = h('div.vault',
        h('div.vault-door.left'), h('div.vault-door.right'),
        h('div.vault-inside', h('div.vault-treasure', task.treasure || '👑'), h('div.vault-msg', 'Kode benar!')));
      const pad = h('div.keypad');
      ['1', '2', '3', '4', '5', '6', '7', '8', '9', '⌫', '0', '✔'].forEach(k => {
        pad.appendChild(h('button.key' + (k === '✔' ? '.key-ok' : '') + (k === '⌫' ? '.key-del' : ''), {
          type: 'button',
          onclick: () => {
            if (k === '⌫') { value = value.slice(0, -1); PA.audio.play('click'); }
            else if (k === '✔') { submit(); return; }
            else if (value.length < maxLen) { value += k; PA.audio.play('tick'); }
            upd();
          },
        }, k));
      });
      const submit = async () => {
        if (!value) { PA.ui.toast('Masukkan kode dulu!', 'warn'); return; }
        const ok = Number(value) === task.answer;
        if (ok) {
          door.classList.add('open'); PA.audio.play('door');
          display.classList.add('ok');
          await PA.ui.wait(700);
        } else {
          display.classList.remove('shake'); void display.offsetWidth; display.classList.add('shake');
        }
        ctx.answer(ok, ok ? '' : `Kode <b>${value}</b> belum membuka gerbang.`);
      };
      const onKey = e => {
        if (!el.isConnected) { document.removeEventListener('keydown', onKey); return; }
        if (/^\d$/.test(e.key) && value.length < maxLen) { value += e.key; upd(); }
        if (e.key === 'Backspace') { value = value.slice(0, -1); upd(); }
        if (e.key === 'Enter') submit();
      };
      document.addEventListener('keydown', onKey);
      PA.ui.add(el, task.clues ? h('ol.clue-list', task.clues.map(c => h('li', { html: c }))) : null,
        h('div.vault-wrap', door, h('div.vault-panel', display, pad)));
      return { retry() { value = ''; upd(); display.classList.remove('shake'); } };
    },
  };

  /* ---------------- Penyusun bentuk pangkat ---------------- */
  T.exponentBuilder = {
    render(el, task, ctx) {
      const primes = task.primes || [2, 3, 5, 7];
      const exps = Object.fromEntries(primes.map(p => [p, 0]));
      const expr = h('div.expo-expr');
      const value = h('div.expo-value');
      const update = () => {
        const used = primes.filter(p => exps[p] > 0);
        const prod = M.mapProduct(exps);
        expr.innerHTML = used.length ? M.formatPowerHTML(exps) : '<span class="muted">Tambahkan faktor prima…</span>';
        value.innerHTML = `= <b>${used.length ? prod : 1}</b> ${prod === task.n ? '🎯' : prod > task.n ? '<span class="muted">(terlalu besar)</span>' : ''}`;
        value.classList.toggle('hit', prod === task.n);
      };
      const rows = h('div.expo-rows');
      primes.forEach(p => {
        const cnt = h('span.expo-count', '0');
        const set = d => { exps[p] = Math.max(0, Math.min(9, exps[p] + d)); cnt.textContent = exps[p]; PA.audio.play('tick'); update(); };
        rows.appendChild(h('div.expo-row', h('div.prime-ball', String(p)), h('span.expo-label', 'pangkat'),
          h('button.step-btn', { type: 'button', 'aria-label': 'kurangi', onclick: () => set(-1) }, '−'), cnt,
          h('button.step-btn', { type: 'button', 'aria-label': 'tambah', onclick: () => set(1) }, '+')));
      });
      update();
      const check = () => {
        const prod = M.mapProduct(exps);
        if (prod === task.n) ctx.answer(true, `${task.n} = ${M.formatPowerHTML(exps)}`);
        else ctx.answer(false, `Susunanmu menghasilkan <b>${prod}</b>, bukan ${task.n}. ${prod > task.n ? 'Kurangi' : 'Tambah'} pangkatnya.`);
      };
      el.append(h('div.expo-box', h('div.expo-target', 'Target: ', h('b', String(task.n))), rows, h('div.expo-result', expr, value)),
        h('div.task-actions', btn('Periksa ✔', check, 'primary check-btn')));
      return {};
    },
  };
})(window);
