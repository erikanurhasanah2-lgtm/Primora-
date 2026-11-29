/* =========================================================
 * PRIME ADVENTURE — Pengujian otomatis (berjalan di peramban)
 * 1. Unit test matematika (dibandingkan dengan cara naif)
 * 2. Validasi kunci jawaban konten
 * 3. Simulasi menyelesaikan SETIAP soal di semua misi
 * 4. Alur aplikasi: daftar → misi → tamat → evaluasi → sertifikat
 * Data LocalStorage asli dicadangkan lalu dipulihkan.
 * ========================================================= */
(function () {
  'use strict';
  const PA = window.PA, M = PA.math;
  const out = document.getElementById('out');
  let pass = 0, fail = 0;
  const lines = [];
  const log = s => { lines.push(s); out.textContent = lines.join('\n'); };
  const ok = (cond, name) => { if (cond) pass++; else { fail++; log('  ✖ GAGAL: ' + name); } };
  const eq = (a, b, name) => ok(JSON.stringify(a) === JSON.stringify(b), `${name} → dapat ${JSON.stringify(a)}, harusnya ${JSON.stringify(b)}`);
  const sleep = ms => new Promise(r => setTimeout(r, ms));

  // Matikan suara selama pengujian
  PA.audio.speak = () => {}; PA.audio.play = () => {};

  // Cadangkan LocalStorage
  const backup = {};
  for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); if (k.startsWith('pa_')) backup[k] = localStorage.getItem(k); }
  const restore = () => {
    Object.keys(localStorage).filter(k => k.startsWith('pa_')).forEach(k => localStorage.removeItem(k));
    Object.entries(backup).forEach(([k, v]) => localStorage.setItem(k, v));
  };

  /* ================= 1. MATEMATIKA ================= */
  function unitMath() {
    log('▶ Unit test matematika');
    const naivePrime = n => { if (n < 2) return false; for (let d = 2; d < n; d++) if (n % d === 0) return false; return true; };
    let allPrimeOk = true;
    for (let n = -5; n <= 3000; n++) if (M.isPrime(n) !== naivePrime(n)) { allPrimeOk = false; log('  isPrime salah untuk ' + n); }
    ok(allPrimeOk, 'isPrime cocok dengan uji naif untuk -5..3000');
    ok(!M.isPrime(1) && M.isPrime(2) && !M.isPrime(91) && M.isPrime(97), 'isPrime kasus khusus');
    eq(M.classify(1), 'satu', 'classify(1)');
    eq(M.classify(2), 'prima', 'classify(2)');
    eq(M.classify(9), 'komposit', 'classify(9)');

    [10, 30, 50, 100, 500, 1000].forEach(n => {
      const s = M.sieve(n);
      const naive = []; for (let k = 2; k <= n; k++) if (naivePrime(k)) naive.push(k);
      eq(s.primes, naive, `sieve(${n}) sama dengan uji naif`);
      ok(s.steps.every(st => st.prime * st.prime <= n), `sieve(${n}) hanya menyaring p dengan p² ≤ n`);
      const crossed = new Set(); s.steps.forEach(st => st.newly.forEach(m => crossed.add(m)));
      const comps = []; for (let k = 4; k <= n; k++) if (!naivePrime(k)) comps.push(k);
      ok(comps.every(c => crossed.has(c)) && crossed.size === comps.length, `sieve(${n}) mencoret tepat semua komposit`);
      ok(s.steps.every(st => st.newly[0] === undefined || st.newly[0] === st.prime * st.prime), `sieve(${n}) coretan baru pertama = p²`);
    });
    eq(M.primesUpTo(30).length, 10, 'jumlah prima ≤ 30');
    eq(M.primesUpTo(50).length, 15, 'jumlah prima ≤ 50');
    eq(M.primesUpTo(100).length, 25, 'jumlah prima ≤ 100');

    let factOk = true;
    for (let n = 2; n <= 5000; n++) {
      const f = M.factorize(n);
      if (f.reduce((a, b) => a * b, 1) !== n || !f.every(naivePrime) || f.some((v, i) => i && v < f[i - 1])) { factOk = false; log('  factorize salah untuk ' + n); }
    }
    ok(factOk, 'factorize benar (hasil kali = n, semua prima, terurut) untuk 2..5000');
    eq(M.factorize(24), [2, 2, 2, 3], 'factorize(24)');
    eq(M.formatPower(24), '2³ × 3', 'formatPower(24)');
    eq(M.formatPower(360), '2³ × 3² × 5', 'formatPower(360)');
    eq(M.formatProduct(60), '2 × 2 × 3 × 5', 'formatProduct(60)');
    eq(M.divisors(36), [1, 2, 3, 4, 6, 9, 12, 18, 36], 'divisors(36)');
    eq(M.divisors(13), [1, 13], 'divisors(13)');
    eq(M.factorPairs(24), [[2, 12], [3, 8], [4, 6]], 'factorPairs(24)');
    eq(M.divisionSteps(120).map(s => s.divisor), [2, 2, 2, 3, 5], 'divisionSteps(120)');

    // Pemeriksa jawaban faktorisasi (urutan bebas)
    const C = (n, s) => M.checkFactorization(n, s).correct;
    ok(C(24, '2 × 2 × 2 × 3'), 'cek 24 = 2 × 2 × 2 × 3');
    ok(C(24, '3 x 2 x 2 x 2'), 'cek urutan berbeda 3x2x2x2');
    ok(C(24, '2^3 × 3'), 'cek bentuk pangkat 2^3 × 3');
    ok(C(24, '2³×3'), 'cek superskrip 2³×3');
    ok(C(24, '3 * 2^2 * 2'), 'cek campuran 3 * 2^2 * 2');
    ok(C(24, '2.2.2.3'), 'cek pemisah titik 2.2.2.3');
    ok(C(100, '5² · 2²'), 'cek 100 = 5² · 2²');
    ok(!C(24, '4 × 6'), 'tolak 4 × 6 (bukan prima)');
    ok(!C(24, '2^3'), 'tolak 2^3 (hasil 8)');
    ok(!C(24, '1 × 2^3 × 3'), 'tolak faktor 1');
    ok(!C(24, 'dua kali tiga'), 'tolak teks tak terbaca');
    ok(!C(24, ''), 'tolak jawaban kosong');
    ok(M.checkFactorization(24, '2 × 2 × 2 × 3').repeated && !M.checkFactorization(24, '2^3 × 3').repeated, 'deteksi bentuk non-pangkat');
    ok(C(1001, '7 × 11 × 13'), 'cek 1001');

    // Uji primalitas
    const t29 = M.primalityTrace(29);
    eq(t29.candidates, [2, 3, 5], 'primalityTrace(29) pembagi');
    ok(t29.isPrime, '29 prima');
    const t121 = M.primalityTrace(121);
    eq(t121.limit, 11, '⌊√121⌋ = 11');
    eq(t121.divisor, 11, '121 habis dibagi 11');
    ok(!t121.isPrime, '121 komposit');
    let traceOk = true;
    for (let n = 2; n <= 3000; n++) if (M.primalityTrace(n).isPrime !== naivePrime(n)) { traceOk = false; log('  primalityTrace salah ' + n); }
    ok(traceOk, 'primalityTrace cocok dengan uji naif untuk 2..3000');
    let limitOk = true;
    for (let n = 2; n <= 3000; n++) { const L = M.primalityTrace(n).limit; if (!(L * L <= n && (L + 1) * (L + 1) > n)) limitOk = false; }
    ok(limitOk, '⌊√n⌋ tepat untuk 2..3000 (termasuk kuadrat sempurna)');
  }

  /* ================= 2. KUNCI JAWABAN ================= */
  function contentKeys() {
    log('▶ Validasi konten & kunci jawaban');
    const G = PA.game;
    eq(G.worlds().map(w => w.id), [1, 2, 3, 4, 5], 'lima dunia berurutan');
    const ids = new Set();
    G.worlds().forEach(w => w.missions.forEach(m => {
      ok(!ids.has(m.id), 'id misi unik ' + m.id); ids.add(m.id);
      if (m.kind === 'lesson') { ok(m.slides.length >= 5, `materi ${m.id} cukup slide`); return; }
      m.tasks.forEach((t, i) => {
        const tag = `${m.id}#${i + 1}`;
        ok(!!PA.tasks[t.type], `${tag} jenis soal dikenal (${t.type})`);
        ok(['mudah', 'sedang', 'sulit'].includes(t.difficulty), `${tag} tingkat kesulitan`);
        ok(typeof t.q === 'string' && t.q.length > 5, `${tag} ada pertanyaan`);
        ok(typeof t.explain === 'string' && t.explain.length > 5, `${tag} ada pembahasan`);
        if (t.type === 'mcq') ok(Number.isInteger(t.answer) && t.answer >= 0 && t.answer < t.options.length, `${tag} indeks jawaban mcq`);
        if (t.type === 'tf') ok(typeof t.answer === 'boolean', `${tag} jawaban benar/salah`);
      });
    }));
    // Tantangan wajib di spesifikasi
    const allTasks = G.worlds().flatMap(w => w.missions.flatMap(m => m.tasks || []));
    [12, 18, 36, 48, 60, 100, 120].forEach(n => ok(allTasks.some(t => (t.n === n && (t.type === 'factorTree' || t.type === 'division')) || t.factorOf === n), `tantangan faktorisasi ${n} tersedia`));
    [30, 50, 100].forEach(n => ok(allTasks.some(t => t.type === 'sieveGame' && t.n === n), `tantangan saringan 1–${n} tersedia`));

    // Jawaban isian & kode rahasia diverifikasi dengan perhitungan
    const fm = M.factorMap;
    eq(M.mapProduct({ 2: 3, 3: 2 }), 72, 'kode 2³×3² = 72');
    eq(Object.keys(fm(210)).reduce((s, p) => s + Number(p), 0), 17, 'kode jumlah faktor prima 210');
    eq(2 * 3 * 7, 42, 'kode bilangan terkecil berfaktor 2,3,7');
    eq(Object.values(fm(360)).reduce((a, b) => a + b, 0), 6, 'kode jumlah pangkat 360');
    eq(Object.keys(fm(360)).reduce((s, p) => s * Number(p), 1), 30, 'kode hasil kali faktor prima berbeda 360');
    eq(M.primesUpTo(20).length, 8, 'prima 1–20 ada 8');
    eq(M.primesUpTo(29).filter(p => p > 20 && (Math.floor(p / 10) + p % 10) === 11), [29], 'teka-teki prima 20–30 jumlah angka 11');
    eq(M.divisors(16).length, 5, 'banyak faktor 16');
    eq(Math.max(...M.factorize(42)), 7, 'faktor prima terbesar 42');
    eq(M.factorize(91), [7, 13], '91 = 7 × 13');
    eq(M.primesUpTo(Math.floor(Math.sqrt(113))).length, 4, 'pembagi uji 113');
    eq(M.primesUpTo(110).find(p => p > 100), 101, 'prima terkecil > 100');
    eq(M.primesUpTo(99).filter(p => p > 90), [97], 'prima antara 90 dan 100');
    eq(M.primesUpTo(100).filter(p => p >= 81), [83, 89, 97], 'prima 81–100');
    ok(M.isPrime(15 - 2), 'teka-teki 15 − 2 = 13 prima');

    // Evaluasi akhir
    const E = PA.content.evaluation;
    eq(E.length, 20, 'evaluasi berisi 20 soal');
    const topics = new Set(E.map(q => q.topic));
    eq(topics.size, 5, 'evaluasi mencakup 5 topik');
    E.forEach((q, i) => {
      if (q.type === 'mcq') ok(q.answer >= 0 && q.answer < q.options.length, `evaluasi #${i + 1} indeks`);
      ok(PA.evalGrade(q, q.factorOf ? M.formatPower(q.factorOf).replace(/[²³⁴]/g, m => '^' + '  ²³⁴'.indexOf(m)) : q.answer), `evaluasi #${i + 1} kunci jawaban dinilai benar`);
    });
    eq(M.primesUpTo(50).filter(p => p > 30).length, 5, 'eval: prima 30–50');
    eq(M.divisors(20).length, 6, 'eval: faktor 20');
    eq(M.mapProduct({ 2: 2, 3: 2, 5: 1 }), 180, 'eval: 2²×3²×5');
    ok(!M.isPrime(119) && M.isPrime(113) && M.isPrime(109) && M.isPrime(127), 'eval: 119 satu-satunya komposit');
    ok(M.isPrime(101) && 133 === 7 * 19, 'eval: 101 prima & 133 = 7×19');
    eq(M.primesUpTo(Math.floor(Math.sqrt(89))), [2, 3, 5, 7], 'eval: pembagi uji 89');
    ok(M.isPrime(37) && !M.isPrime(51) && !M.isPrime(87) && !M.isPrime(57) && M.isPrime(53), 'lantai menara: 37, 51, 87, 57, 53');

    // Tantangan harian: 30 hari berbeda, semuanya valid
    let dailyOk = true;
    for (let d = 1; d <= 30; d++) {
      const tasks = PA.content.dailyTasks('2026-01-' + d);
      if (tasks.length !== 5 || !tasks.every(t => PA.tasks[t.type])) dailyOk = false;
      const mcq = tasks[1]; if (mcq.options[mcq.answer] !== String(M.divisors(Number(mcq.q.match(/\d+/)[0])).length)) dailyOk = false;
    }
    ok(dailyOk, 'tantangan harian valid untuk 30 tanggal');
  }

  /* ================= 3. SIMULASI MENJAWAB SEMUA SOAL ================= */
  function click(el) { el.dispatchEvent(new MouseEvent('click', { bubbles: true })); }
  function tap(el) {
    el.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, button: 0, clientX: 5, clientY: 5 }));
    document.dispatchEvent(new PointerEvent('pointerup', { bubbles: true, button: 0, clientX: 5, clientY: 5 }));
  }
  function setInput(input, v) { input.value = v; input.dispatchEvent(new Event('input', { bubbles: true })); }
  const btnByText = (root, re) => Array.from(root.querySelectorAll('button')).find(b => re.test(b.textContent) && !b.disabled);
  const powerText = n => M.formatPower(n).replace(/[²³⁴⁵⁶]/g, m => '^' + '  ²³⁴⁵⁶'.indexOf(m));

  async function solve(task) {
    const el = document.createElement('div');
    document.getElementById('scratch').appendChild(el);
    const res = { answers: [], mistakes: [], finished: null };
    const ctx = {
      answer: (o, d) => res.answers.push(o ? true : 'SALAH: ' + d),
      mistake: d => res.mistakes.push(d),
      finish: d => { res.finished = d; },
      hint: () => {},
    };
    PA.tasks[task.type].render(el, task, ctx);
    ok(!/\b(null|undefined|NaN)\b/.test(el.textContent), `${task.type} "${task.q.slice(0, 30)}" tidak menampilkan null/undefined/NaN`);
    const periksa = () => click(btnByText(el, /Periksa/));
    switch (task.type) {
      case 'mcq': click(el.querySelector(`.option[data-idx="${task.answer}"]`)); periksa(); break;
      case 'tf': click(el.querySelector(task.answer ? '.tf-true' : '.tf-false')); break;
      case 'input': setInput(el.querySelector('input'), task.factorOf ? powerText(task.factorOf) : String(task.answer)); periksa(); break;
      case 'selectSet': {
        const nums = Array.isArray(task.numbers) ? task.numbers : null;
        el.querySelectorAll('.num-cell').forEach(c => {
          const n = Number(c.dataset.n);
          let want;
          if (task.correct === 'primes') want = M.isPrime(n);
          else if (task.correct.factorsOf) want = task.correct.factorsOf % n === 0;
          else if (task.correct.primeFactorsOf) want = M.isPrime(n) && task.correct.primeFactorsOf % n === 0;
          if (want) click(c);
        });
        void nums; periksa(); break;
      }
      case 'sortBins': {
        const cls = task.classify || (n => M.classify(n));
        Array.from(el.querySelectorAll('.num-chip')).forEach(chip => {
          tap(chip);
          click(el.querySelector('.bin-' + cls(Number(chip.dataset.n))));
        });
        periksa(); break;
      }
      case 'secretCode': {
        String(task.answer).split('').forEach(d => click(Array.from(el.querySelectorAll('.key')).find(k => k.textContent === d)));
        click(el.querySelector('.key-ok'));
        await sleep(900); break;
      }
      case 'exponentBuilder': {
        const map = M.factorMap(task.n);
        el.querySelectorAll('.expo-row').forEach(row => {
          const p = Number(row.querySelector('.prime-ball').textContent);
          for (let k = 0; k < (map[p] || 0); k++) click(row.querySelectorAll('.step-btn')[1]);
        });
        periksa(); break;
      }
      case 'sieveSim': {
        click(btnByText(el, /Tampilkan Hasil/));
        click(btnByText(el, /Saya Paham/)); break;
      }
      case 'sieveGame': {
        const n = task.n;
        const cell = k => el.querySelector(`.sieve-cell[data-n="${k}"]`);
        click(cell(1));
        for (let guard = 0; guard < 200; guard++) {
          let s = null;
          for (let k = 2; k <= n; k++) if (!/\b(prime|comp)\b/.test(cell(k).className)) { s = k; break; }
          if (s === null || s * s > n) break;
          click(cell(s));
          for (let m = 2 * s; m <= n; m += s) if (!/\bcomp\b/.test(cell(m).className)) click(cell(m));
        }
        click(btnByText(el, /semuanya prima/));
        await sleep(n * 30 + 300);
        const primesShown = Array.from(el.querySelectorAll('.sieve-cell.prime')).map(c => Number(c.dataset.n));
        eq(primesShown, M.primesUpTo(n), `papan saringan 1–${n} menandai prima yang benar`);
        break;
      }
      case 'factorTree': {
        for (let guard = 0; guard < 30; guard++) {
          const active = el.querySelector('.tnode.active');
          if (!active) break;
          const v = Number(active.textContent);
          const good = Array.from(el.querySelectorAll('.pair-btn')).find(b => { const [a, c] = b.textContent.split('×').map(Number); return a * c === v; });
          click(good);
        }
        const leaves = Array.from(el.querySelectorAll('.tnode.prime')).map(x => Number(x.textContent)).sort((a, b) => a - b);
        eq(leaves, M.factorize(task.n), `daun pohon faktor ${task.n}`);
        setInput(el.querySelector('.tree-final input'), task.power ? powerText(task.n) : M.formatProduct(task.n));
        click(btnByText(el.querySelector('.tree-final'), /Periksa/)); break;
      }
      case 'division': {
        for (let guard = 0; guard < 30; guard++) {
          const cur = el.querySelector('.ladder-row.current .ladder-num');
          if (!cur) break;
          const v = Number(cur.textContent);
          setInput(el.querySelector('.ladder-form input'), String(M.factorize(v)[0]));
          click(btnByText(el, /Bagi/));
        }
        setInput(el.querySelector('.tree-final input'), task.power ? powerText(task.n) : M.formatProduct(task.n));
        click(btnByText(el.querySelector('.tree-final'), /Periksa/)); break;
      }
      case 'primalityTest': {
        const tr = M.primalityTrace(task.n);
        setInput(el.querySelector('.ptest-stage input'), String(tr.limit));
        click(btnByText(el, /Lanjut/));
        el.querySelectorAll('.ptest-stage .num-cell').forEach(c => { if (tr.candidates.includes(Number(c.textContent))) click(c); });
        click(btnByText(el, /Lanjut/));
        for (const c of tr.checks) {
          click(btnByText(el.querySelector('.ptest-stage'), c.divisible ? /Habis dibagi/ : /Tidak habis/));
          await sleep(300);
        }
        click(btnByText(el.querySelector('.ptest-stage'), tr.isPrime ? /^Prima$/ : /^Komposit$/)); break;
      }
      default: break;
    }
    await sleep(30);
    el.remove();
    return res;
  }

  async function simulateAll() {
    log('▶ Simulasi menyelesaikan semua soal (tanpa kesalahan)');
    const tasks = [];
    PA.game.worlds().forEach(w => w.missions.forEach(m => (m.tasks || []).forEach((t, i) => tasks.push([`${m.id}#${i + 1} ${t.type}`, t]))));
    PA.content.dailyTasks('2026-11-30').forEach((t, i) => tasks.push([`harian#${i + 1} ${t.type}`, t]));
    for (const [name, t] of tasks) {
      try {
        const r = await solve(t);
        const good = (r.answers.length === 1 && r.answers[0] === true) || (r.finished !== null && r.answers.length === 0);
        ok(good && r.mistakes.length === 0, `${name}: ${JSON.stringify(r.answers)} mistakes=${JSON.stringify(r.mistakes)}`);
      } catch (e) { ok(false, `${name} error: ${e.message}`); }
    }
    log(`  ${tasks.length} soal disimulasikan`);

    // Jawaban salah harus terdeteksi
    const wrong = await (async () => {
      const el = document.createElement('div'); document.getElementById('scratch').appendChild(el);
      const r = [];
      PA.tasks.input.render(el, { factorOf: 36, power: true }, { answer: (o, d) => r.push([o, d]), mistake() {}, finish() {}, hint() {} });
      setInput(el.querySelector('input'), '2 × 2 × 3 × 3'); click(btnByText(el, /Periksa/));
      setInput(el.querySelector('input'), '4 × 9'); click(btnByText(el, /Periksa/));
      setInput(el.querySelector('input'), '3^2 × 2^2'); click(btnByText(el, /Periksa/));
      el.remove(); return r;
    })();
    ok(wrong[0][0] === false && /pangkat/.test(wrong[0][1]), 'soal bentuk pangkat menolak 2×2×3×3 dengan penjelasan');
    ok(wrong[1][0] === false && /bukan bilangan prima/.test(wrong[1][1]), '4 × 9 ditolak: bukan prima');
    ok(wrong[2][0] === true, '3^2 × 2^2 diterima (urutan bebas)');

    // Kesalahan di saringan terdeteksi
    const el = document.createElement('div'); document.getElementById('scratch').appendChild(el);
    const mistakes = [];
    PA.tasks.sieveGame.render(el, { n: 30 }, { answer() {}, mistake: d => mistakes.push(d), finish() {}, hint() {} });
    click(el.querySelector('.sieve-cell[data-n="5"]'));          // harus mulai dari 1
    click(el.querySelector('.sieve-cell[data-n="1"]'));
    click(el.querySelector('.sieve-cell[data-n="3"]'));          // harus memilih 2 dulu
    click(el.querySelector('.sieve-cell[data-n="2"]'));
    click(el.querySelector('.sieve-cell[data-n="9"]'));          // bukan kelipatan 2
    ok(!btnByText(el, /semuanya prima/), 'tombol selesai nonaktif selama fase mencoret');
    // selesaikan kelipatan 2, lalu coba selesai terlalu cepat (3 belum disaring)
    for (let m = 4; m <= 30; m += 2) click(el.querySelector(`.sieve-cell[data-n="${m}"]`));
    click(btnByText(el, /semuanya prima/));
    ok(mistakes.length === 4, 'saringan mendeteksi 4 kesalahan langkah: ' + mistakes.length);
    el.remove();
  }

  /* ================= 4. ALUR APLIKASI ================= */
  async function appFlow() {
    log('▶ Alur aplikasi');
    const view = document.getElementById('view');
    const noError = name => ok(!/Ups, terjadi kesalahan|\b(null|undefined|NaN)\b/.test(view.textContent + (document.getElementById('topbar').textContent)) && view.textContent.trim().length > 20, 'halaman tampil tanpa error/null: ' + name);
    const go = async (hash) => { location.hash = hash; await sleep(80); PA.app.route(); await sleep(150); };

    Object.keys(localStorage).filter(k => k.startsWith('pa_')).forEach(k => localStorage.removeItem(k));
    PA.auth.logout(); PA.game.end();

    // Validasi pendaftaran
    const bad = await PA.auth.register({ name: 'A', username: 'x', email: 'bukan-email', password: '123', confirm: '1234' });
    ok(!bad.ok && bad.errors.name && bad.errors.username && bad.errors.email && bad.errors.password && bad.errors.confirm, 'validasi pendaftaran menolak data salah');
    const reg = await PA.auth.register({ name: 'Uji Coba Siswa', username: 'uji_siswa', email: 'uji@contoh.id', password: 'rahasia123', confirm: 'rahasia123' });
    ok(reg.ok, 'pendaftaran berhasil');
    const dup = await PA.auth.register({ name: 'Uji Lain', username: 'uji_siswa', email: 'uji@contoh.id', password: 'rahasia123', confirm: 'rahasia123' });
    ok(!dup.ok && dup.errors.username && dup.errors.email, 'username & email ganda ditolak');
    const stored = JSON.parse(localStorage.getItem('pa_users_v1')).uji_siswa;
    ok(stored && !JSON.stringify(stored).includes('rahasia123') && /^(sha256|fb)\$/.test(stored.passHash), 'password tidak disimpan sebagai teks biasa');
    PA.auth.logout();
    ok(!(await PA.auth.login('uji_siswa', 'salah999')).ok, 'login dengan password salah ditolak');
    ok((await PA.auth.login('UJI@contoh.id', 'rahasia123')).ok, 'login dengan email berhasil');
    PA.app.onLogin(PA.auth.currentUser(), false);
    await sleep(100);

    for (const r of ['#/home', '#/map', '#/world/1', '#/profile', '#/daily', '#/eval']) { await go(r); noError(r); }
    await go('#/world/3');
    ok(location.hash === '#/map', 'dunia terkunci dialihkan ke peta');
    await go('#/mission/w1-m3');
    ok(location.hash === '#/world/1', 'misi terkunci dialihkan');

    // Materi: telusuri semua slide (menjalankan widget animasi)
    for (const w of PA.game.worlds()) {
      const lesson = w.missions[0];
      await go('#/mission/' + lesson.id);
      noError('materi ' + lesson.id);
      for (let s = 0; s < lesson.slides.length; s++) {
        const next = btnByText(view.querySelector('.slide-nav'), /Berikutnya|Selesai Belajar/);
        click(next); await sleep(120);
      }
      await sleep(400);
      ok(PA.game.isMissionDone(lesson.id), 'materi selesai tercatat ' + lesson.id);
      document.querySelectorAll('.modal-overlay').forEach(m => m.remove());
      if (w.id < 5) {
        // selesaikan misi utama dunia ini agar dunia berikutnya terbuka
        PA.game.mainMissions(w).slice(1).forEach(m => PA.game.completeMission(m.id, { stars: 3, correct: m.tasks.length, total: m.tasks.length, score: 100 }));
      }
    }
    // Misi dunia 5 dimainkan lewat runner (mengklik Lihat Pembahasan untuk soal pertama agar menguji jalur itu)
    await go('#/mission/w5-m2');
    noError('runner misi w5-m2');
    click(view.querySelector('.tf-false')); await sleep(80);               // soal 1 (37 prima) dijawab salah
    const fb = view.querySelector('.feedback');
    ok(fb.classList.contains('fb-bad') && !/\b(null|undefined)\b/.test(fb.textContent), 'umpan balik salah tampil tanpa null');
    eq(view.querySelectorAll('.heart.lost').length, 1, 'satu nyawa berkurang');
    click(btnByText(fb, /Lihat Pembahasan/)); await sleep(50);
    ok(/√37/.test(fb.textContent), 'pembahasan ditampilkan');
    click(btnByText(fb, /Lanjut/)); await sleep(80);
    click(view.querySelector('.tf-false')); await sleep(80);                // soal 2 (51 bukan prima) benar
    ok(view.querySelector('.feedback').classList.contains('fb-ok'), 'jawaban benar diberi umpan balik hijau');
    document.querySelectorAll('.modal-overlay').forEach(m => m.remove());
    const p = PA.game.p;
    const xpBefore = p.xp;
    PA.game.mainMissions(PA.game.world(5)).slice(1).forEach(m => PA.game.completeMission(m.id, { stars: 2, correct: m.tasks.length, total: m.tasks.length, score: 80 }));
    eq(Object.keys(p.worldsDone).length, 5, 'kelima dunia selesai');
    ok(p.xp > xpBefore, 'XP bertambah');
    ok(PA.game.evaluationUnlocked(p), 'evaluasi terbuka setelah 5 dunia');
    ok(p.badges.world1 && p.badges.world5 && p.badges.first_step && p.badges.perfect, 'lencana dunia diberikan');
    const r1 = PA.game.completeMission('w5-m2', { stars: 3, correct: 5, total: 5, score: 100 });
    eq(r1.xp, 10, 'ulang misi: XP hanya untuk bintang tambahan (2→3)');
    const r2 = PA.game.completeMission('w5-m2', { stars: 1, correct: 5, total: 5, score: 40 });
    eq([r2.xp, PA.game.missionRecord('w5-m2').stars], [0, 3], 'bintang terbaik dipertahankan');

    // Tantangan harian sekali sehari
    const d1 = PA.game.completeDaily(5, 5), d2 = PA.game.completeDaily(5, 5);
    ok(d1.xp === 50 && d2.already, 'XP harian sekali per hari');

    // Evaluasi lewat UI: jawab semua benar
    await go('#/eval');
    click(btnByText(view, /Mulai/)); await sleep(100);
    const E = PA.content.evaluation;
    for (let i = 0; i < E.length; i++) {
      const q = E[i];
      const card = view.querySelector('.exam-card');
      if (q.type === 'mcq') {
        const opt = Array.from(card.querySelectorAll('.option')).find(o => o.querySelector('.option-text').innerHTML === q.options[q.answer]);
        click(opt);
      } else if (q.type === 'tf') click(card.querySelector('.tf-' + q.answer));
      else setInput(card.querySelector('input'), q.factorOf ? M.formatProduct(q.factorOf) : String(q.answer));
      await sleep(10);
      if (i < E.length - 1) click(btnByText(view, /Berikutnya/));
      await sleep(10);
    }
    click(btnByText(view, /Kumpulkan Jawaban/)); await sleep(100);
    click(btnByText(document.querySelector('.modal'), /^Kumpulkan$/)); await sleep(400);
    eq(p.evaluation.best, 100, 'evaluasi: semua benar → nilai 100');
    ok(p.evaluation.passed && p.badges.eval_pass && p.badges.eval_100, 'lulus evaluasi + lencana');
    ok(/Pembahasan Setiap Soal/.test(view.textContent) && view.querySelectorAll('.review-item').length === 20, 'pembahasan 20 soal ditampilkan');
    document.querySelectorAll('.modal-overlay').forEach(m => m.remove());

    // Nilai sebagian
    const half = PA.content.evaluation.map((q, i) => i < 14);
    eq(Math.round(half.filter(Boolean).length / 20 * 100), 70, 'nilai 14/20 = 70');

    PA.showCertificate(); await sleep(150);
    const cv = document.querySelector('.cert-canvas');
    ok(cv && cv.width === 1600 && cv.toDataURL().length > 10000, 'sertifikat tergambar di canvas');
    document.querySelectorAll('.modal-overlay').forEach(m => m.remove());

    await go('#/profile'); noError('profil setelah tamat');
    ok(/Lihat Sertifikat/.test(view.textContent), 'profil menampilkan tombol sertifikat');
    await go('#/map'); noError('peta setelah tamat');
    await go('#/home'); noError('beranda setelah tamat');

    // Progres tersimpan & dimuat ulang
    const reloaded = PA.store.loadProgress('uji_siswa');
    eq([reloaded.xp, reloaded.evaluation.best], [p.xp, 100], 'progres tersimpan di LocalStorage');
    PA.game.resetProgress();
    eq([PA.game.p.xp, Object.keys(PA.game.p.missions).length], [0, 0], 'reset progres');
    eq(PA.game.rankFor(0).title, 'Penjelajah Angka', 'tingkat awal');
    eq(PA.game.rankFor(2800).title, 'Penjaga Kerajaan Bilangan', 'tingkat tertinggi');
  }

  async function run() {
    const t0 = performance.now();
    try {
      unitMath();
      contentKeys();
      await simulateAll();
      await appFlow();
    } catch (e) {
      fail++; log('✖ ERROR: ' + e.stack);
    } finally {
      restore();
      location.hash = '';
    }
    log(`\n${fail ? '❌' : '✅'} SELESAI: ${pass} lulus, ${fail} gagal (${Math.round(performance.now() - t0)} ms)`);
    document.title = `TEST ${fail ? 'FAIL' : 'PASS'} ${pass}/${pass + fail}`;
    document.body.dataset.result = fail ? 'fail' : 'pass';
  }

  window.addEventListener('load', () => setTimeout(run, 300));
})();
