/* =========================================================
 * DUNIA 3 — LEMBAH FAKTORISASI
 * ========================================================= */
(function (root) {
  'use strict';
  const PA = root.PA;
  const chips = (arr, cls) => arr.map(n => `<span class="mini-chip ${cls || ''}">${n}</span>`).join(' ');

  PA.content.worlds.push({
    id: 3,
    name: 'Lembah Faktorisasi',
    short: 'Lembah Faktor',
    icon: '⛰️',
    color: '#e17055',
    desc: 'Uraikan bilangan menjadi faktor-faktor prima dengan pohon faktor dan pembagian berulang.',
    missions: [
      {
        id: 'w3-m1', kind: 'lesson', icon: '📖', title: 'Materi: Faktorisasi Prima',
        slides: [
          {
            title: 'Faktor dan Kelipatan',
            primo: 'Faktor dan kelipatan itu bersahabat. Jika a faktor dari b, maka b adalah kelipatan a.',
            html: `<p><b>Faktor</b> dari 12: ${chips([1, 2, 3, 4, 6, 12], 'blue')}</p>
              <p><b>Kelipatan</b> dari 3: ${chips([3, 6, 9, 12, 15, 18, '…'])}</p>
              <div class="def-box">Jika <b>a</b> membagi habis <b>b</b>, maka <b>a faktor dari b</b> dan <b>b kelipatan dari a</b>.<br>Contoh: 3 faktor dari 12, dan 12 kelipatan dari 3.</div>`,
          },
          {
            title: 'Faktor Prima',
            primo: 'Faktor prima adalah faktor yang juga bilangan prima.',
            html: `<p>Dari faktor-faktor 12 (${chips([1, 2, 3, 4, 6, 12])}), yang merupakan bilangan prima hanyalah:</p>
              <p class="center">${chips([2, 3], 'gold')}</p>
              <div class="def-box"><b>Faktor prima</b> suatu bilangan adalah faktor dari bilangan itu yang merupakan bilangan prima.</div>`,
          },
          {
            title: 'Faktorisasi Prima',
            primo: 'Faktorisasi prima artinya menulis bilangan sebagai perkalian bilangan-bilangan prima.',
            html: `<div class="def-box"><b>Faktorisasi prima</b> adalah cara menyatakan suatu bilangan sebagai <b>hasil kali faktor-faktor prima</b>.</div>
              <div class="example-box big-math">12 = 2 × 2 × 3<br>30 = 2 × 3 × 5<br>24 = 2 × 2 × 2 × 3</div>
              <p>⚠️ 12 = 3 × 4 <b>belum</b> faktorisasi prima, karena 4 bukan prima.</p>`,
          },
          {
            title: 'Metode 1: Pohon Faktor',
            primo: 'Lihat pohon faktor tumbuh! Uraikan terus sampai semua ujung cabangnya bilangan prima.',
            html: '<p>Uraikan bilangan menjadi dua faktor, lalu uraikan lagi faktor yang belum prima. <b>Daun</b> (ujung cabang) yang berwarna emas adalah bilangan prima.</p>',
            widget: { name: 'treeDemo', opts: { n: 24 } },
          },
          {
            title: 'Bentuk Pangkat',
            primo: 'Faktor yang sama boleh dikumpulkan menjadi pangkat agar lebih ringkas.',
            html: `<p>Perkalian bilangan yang sama ditulis dengan <b>pangkat</b>:</p>
              <div class="example-box big-math">2 × 2 × 2 = 2<sup>3</sup><br>24 = 2 × 2 × 2 × 3 = <b>2<sup>3</sup> × 3</b><br>36 = 2 × 2 × 3 × 3 = <b>2<sup>2</sup> × 3<sup>2</sup></b></div>
              <p class="muted">Di aplikasi ini, pangkat diketik dengan tanda ^ (contoh: 2^3 × 3).</p>`,
          },
          {
            title: 'Metode 2: Pembagian Berulang',
            primo: 'Bagi terus dengan bilangan prima terkecil sampai hasilnya satu. Pembaginya adalah faktor prima!',
            html: '<p>Bagi bilangan dengan <b>bilangan prima terkecil</b> yang membaginya habis. Ulangi pada hasil baginya sampai mendapat <b>1</b>.</p>',
            widget: { name: 'divisionDemo', opts: { n: 60 } },
          },
          {
            title: 'Pohon berbeda, hasil sama!',
            primo: 'Mau mulai dari pasangan faktor mana pun, hasil faktorisasi primanya tetap sama.',
            html: `<table class="mini-table"><tr><th>Mulai dari</th><th>Diuraikan</th><th>Hasil</th></tr>
              <tr><td>24 = 2 × 12</td><td>2 × (2 × 2 × 3)</td><td>2<sup>3</sup> × 3</td></tr>
              <tr><td>24 = 3 × 8</td><td>3 × (2 × 2 × 2)</td><td>2<sup>3</sup> × 3</td></tr>
              <tr><td>24 = 4 × 6</td><td>(2 × 2) × (2 × 3)</td><td>2<sup>3</sup> × 3</td></tr></table>
              <p class="center">Inilah petunjuk menuju <b>Teorema Dasar Aritmatika</b> di dunia berikutnya! 🏰</p>`,
          },
        ],
      },
      {
        id: 'w3-m2', icon: '🔢', title: 'Faktor & Kelipatan',
        tasks: [
          { type: 'selectSet', difficulty: 'mudah', q: 'Pilih <b>semua faktor</b> dari 24.', range: [1, 24], correct: { factorsOf: 24 }, cols: 6, explainNumber: false, explain: 'Faktor 24: 1, 2, 3, 4, 6, 8, 12, 24 (pasangan: 1×24, 2×12, 3×8, 4×6).' },
          { type: 'mcq', difficulty: 'mudah', q: 'Manakah yang merupakan <b>kelipatan</b> 6?', options: ['42', '32', '26', '15'], answer: 0, explain: '42 = 6 × 7, jadi 42 kelipatan 6.', why: { 1: '32 ÷ 6 = 5 sisa 2.', 2: '26 ÷ 6 = 4 sisa 2.', 3: '15 ÷ 6 = 2 sisa 3.' } },
          { type: 'tf', difficulty: 'mudah', q: '5 adalah faktor dari 35.', answer: true, explain: 'Benar, 35 = 5 × 7.' },
          { type: 'selectSet', difficulty: 'sedang', q: 'Ini semua faktor dari 30. Pilih yang merupakan <b>faktor prima</b>!', numbers: [1, 2, 3, 5, 6, 10, 15, 30], correct: { primeFactorsOf: 30 }, cols: 8, explain: 'Faktor prima 30 adalah 2, 3, dan 5 (30 = 2 × 3 × 5).' },
          { type: 'input', difficulty: 'sedang', q: 'Berapakah faktor prima <b>terbesar</b> dari 42?', answer: 7, explain: '42 = 2 × 3 × 7, faktor prima terbesarnya 7.' },
        ],
      },
      {
        id: 'w3-m3', icon: '🌳', title: 'Menumbuhkan Pohon Faktor',
        tasks: [
          { type: 'factorTree', difficulty: 'mudah', n: 12, q: 'Susun pohon faktor dari <b>12</b>, lalu tuliskan faktorisasi primanya.', explain: '12 = 2 × 2 × 3 = 2² × 3.' },
          { type: 'factorTree', difficulty: 'sedang', n: 18, q: 'Susun pohon faktor dari <b>18</b>.', explain: '18 = 2 × 3 × 3 = 2 × 3².' },
          { type: 'factorTree', difficulty: 'sedang', n: 36, power: true, q: 'Susun pohon faktor dari <b>36</b> dan tulis dalam <b>bentuk pangkat</b>.', explain: '36 = 2 × 2 × 3 × 3 = 2² × 3².' },
        ],
      },
      {
        id: 'w3-m4', icon: '➗', title: 'Tangga Pembagian Berulang',
        tasks: [
          { type: 'division', difficulty: 'sedang', n: 48, power: true, q: 'Faktorkan <b>48</b> dengan metode pembagian berulang.', explain: '48 = 2 × 2 × 2 × 2 × 3 = 2⁴ × 3.' },
          { type: 'division', difficulty: 'sedang', n: 60, power: true, q: 'Faktorkan <b>60</b> dengan metode pembagian berulang.', explain: '60 = 2 × 2 × 3 × 5 = 2² × 3 × 5.' },
        ],
      },
      {
        id: 'w3-m5', icon: '🏔️', title: 'Tantangan Puncak Lembah',
        tasks: [
          { type: 'factorTree', difficulty: 'sulit', n: 100, power: true, q: 'Faktorisasi prima dari <b>100</b> dengan pohon faktor (bentuk pangkat).', explain: '100 = 2 × 2 × 5 × 5 = 2² × 5².' },
          { type: 'division', difficulty: 'sulit', n: 120, power: true, q: 'Faktorisasi prima dari <b>120</b> dengan pembagian berulang (bentuk pangkat).', explain: '120 = 2 × 2 × 2 × 3 × 5 = 2³ × 3 × 5.' },
          { type: 'input', difficulty: 'sulit', factorOf: 48, prefix: '48 =', q: 'Tanpa bantuan: tuliskan faktorisasi prima dari <b>48</b>. (Urutan faktor bebas.)', explain: '48 = 2⁴ × 3 = 2 × 2 × 2 × 2 × 3.' },
        ],
      },
      {
        id: 'w3-s1', side: true, icon: '🌲', title: 'Misi Tambahan: Pohon Raksasa',
        tasks: [
          { type: 'factorTree', difficulty: 'sulit', n: 360, power: true, q: 'Pohon raksasa! Faktorkan <b>360</b> (bentuk pangkat).', explain: '360 = 2³ × 3² × 5.' },
          { type: 'input', difficulty: 'sulit', factorOf: 252, power: true, prefix: '252 =', q: 'Tuliskan faktorisasi prima dari <b>252</b> dalam bentuk pangkat.', explain: '252 = 2 × 2 × 3 × 3 × 7 = 2² × 3² × 7.' },
        ],
      },
    ],
  });
})(window);
