/* =========================================================
 * DUNIA 1 — HUTAN BILANGAN PRIMA
 * ========================================================= */
(function (root) {
  'use strict';
  const PA = root.PA;
  const M = PA.math;
  PA.content = PA.content || { worlds: [] };

  const chips = (arr, cls) => arr.map(n => `<span class="mini-chip ${cls || ''}">${n}</span>`).join(' ');

  PA.content.worlds.push({
    id: 1,
    name: 'Hutan Bilangan Prima',
    short: 'Hutan Prima',
    icon: '🌲',
    color: '#2e9d5b',
    desc: 'Kenali bilangan prima, komposit, dan keistimewaan bilangan 1 dan 2.',
    missions: [
      {
        id: 'w1-m1', kind: 'lesson', icon: '📖', title: 'Materi: Mengenal Bilangan Prima',
        slides: [
          {
            title: 'Selamat datang di Hutan Bilangan!',
            primo: 'Halo penjelajah! Di hutan ini, setiap pohon dihuni oleh bilangan. Ayo kita kenali mereka!',
            html: `<p>Dalam petualangan ini kita bermain dengan <b>bilangan asli</b> (bilangan bulat positif):</p>
              <div class="chip-line">${chips([1, 2, 3, 4, 5, 6, 7, 8, 9, 10, '…'])}</div>
              <p><b>Teori bilangan</b> adalah cabang matematika yang mempelajari sifat-sifat bilangan bulat, misalnya: bilangan apa saja yang membagi habis suatu bilangan?</p>`,
          },
          {
            title: 'Apa itu faktor?',
            primo: 'Faktor adalah bilangan yang membagi habis suatu bilangan, tanpa sisa.',
            html: `<p><b>Faktor</b> suatu bilangan adalah bilangan asli yang <b>membagi habis</b> bilangan tersebut.</p>
              <div class="example-box">Faktor dari <b>6</b>: 6 ÷ 1 = 6, 6 ÷ 2 = 3, 6 ÷ 3 = 2, 6 ÷ 6 = 1<br>Jadi faktor 6 adalah ${chips([1, 2, 3, 6], 'blue')}</div>
              <p>4 <b>bukan</b> faktor 6 karena 6 ÷ 4 = 1 sisa 2.</p>`,
          },
          {
            title: 'Bilangan Prima',
            primo: 'Bilangan prima adalah bilangan asli lebih dari satu yang tepat memiliki dua faktor: satu dan dirinya sendiri.',
            html: `<div class="def-box"><b>Bilangan prima</b> adalah bilangan asli lebih dari 1 yang <b>tepat memiliki dua faktor positif</b>, yaitu 1 dan bilangan itu sendiri.</div>
              <table class="mini-table"><tr><th>Bilangan</th><th>Faktor</th><th>Banyak faktor</th></tr>
              <tr><td>2</td><td>1, 2</td><td>2 ✔</td></tr><tr><td>3</td><td>1, 3</td><td>2 ✔</td></tr>
              <tr><td>5</td><td>1, 5</td><td>2 ✔</td></tr><tr><td>7</td><td>1, 7</td><td>2 ✔</td></tr></table>
              <p>Contoh bilangan prima: ${chips([2, 3, 5, 7, 11, 13, 17, 19], 'gold')}</p>`,
          },
          {
            title: 'Bilangan Komposit',
            primo: 'Bilangan komposit punya lebih dari dua faktor. Ia bisa disusun dari perkalian bilangan yang lebih kecil.',
            html: `<div class="def-box"><b>Bilangan komposit</b> adalah bilangan asli lebih dari 1 yang memiliki <b>lebih dari dua faktor</b>.</div>
              <table class="mini-table"><tr><th>Bilangan</th><th>Faktor</th><th>Banyak faktor</th></tr>
              <tr><td>4</td><td>1, 2, 4</td><td>3</td></tr><tr><td>6</td><td>1, 2, 3, 6</td><td>4</td></tr>
              <tr><td>9</td><td>1, 3, 9</td><td>3</td></tr><tr><td>12</td><td>1, 2, 3, 4, 6, 12</td><td>6</td></tr></table>
              <p>Contoh bilangan komposit: ${chips([4, 6, 8, 9, 10, 12, 14, 15], 'red')}</p>`,
          },
          {
            title: 'Coba sendiri: Susunan titik',
            primo: 'Ketik sebuah bilangan! Bilangan prima hanya bisa disusun menjadi satu baris memanjang.',
            html: '<p>Setiap pasangan faktor membentuk persegi panjang titik. Bilangan <b>prima</b> hanya punya satu susunan: 1 × n.</p>',
            widget: { name: 'arrayDemo', opts: { n: 12 } },
          },
          {
            title: 'Bilangan 1 yang istimewa',
            primo: 'Ingat! Bilangan satu bukan prima dan juga bukan komposit, karena faktornya hanya satu.',
            html: `<div class="def-box warn">Bilangan <b>1</b> hanya memiliki <b>satu faktor</b>, yaitu 1 sendiri.</div>
              <ul class="nice-list"><li>Bukan prima, karena prima harus punya <b>tepat dua</b> faktor.</li>
              <li>Bukan komposit, karena komposit harus punya <b>lebih dari dua</b> faktor.</li></ul>
              <p>Jadi 1 adalah bilangan istimewa: <b>bukan prima dan bukan komposit</b>.</p>`,
          },
          {
            title: 'Angka 2: satu-satunya prima genap',
            primo: 'Dua adalah satu-satunya bilangan prima yang genap. Bilangan genap lainnya pasti habis dibagi dua.',
            html: `<p>2 memiliki faktor 1 dan 2 saja → <b>prima</b>.</p>
              <p>Bilangan genap lain seperti 4, 6, 8, 10, … selalu habis dibagi 2, sehingga punya faktor 1, 2, dan dirinya sendiri (minimal tiga faktor) → <b>komposit</b>.</p>
              <div class="def-box gold">⭐ <b>2 adalah satu-satunya bilangan prima genap</b> dan juga bilangan prima terkecil.</div>`,
          },
          {
            title: 'Ringkasan: Prima vs Komposit',
            primo: 'Ini ringkasannya. Setelah ini, ayo berburu bilangan prima di hutan!',
            html: `<table class="mini-table compare"><tr><th></th><th>Prima</th><th>Komposit</th></tr>
              <tr><td>Banyak faktor</td><td>Tepat 2</td><td>Lebih dari 2</td></tr>
              <tr><td>Contoh</td><td>2, 3, 5, 7, 11</td><td>4, 6, 8, 9, 10</td></tr>
              <tr><td>Bisa ditulis a × b (a, b &gt; 1)?</td><td>Tidak</td><td>Bisa</td></tr></table>
              <p class="center">Bilangan <b>1</b>: bukan keduanya. Bilangan <b>2</b>: satu-satunya prima genap.</p>`,
          },
        ],
      },
      {
        id: 'w1-m2', icon: '🌱', title: 'Pemanasan di Tepi Hutan',
        tasks: [
          { type: 'tf', difficulty: 'mudah', q: 'Bilangan prima adalah bilangan asli lebih dari 1 yang tepat memiliki dua faktor positif.', answer: true, explain: 'Benar. Dua faktor itu adalah 1 dan bilangan itu sendiri.' },
          { type: 'mcq', difficulty: 'mudah', q: 'Faktor-faktor dari 6 adalah…', options: ['1, 2, 3, 6', '1, 6', '2, 3', '1, 2, 3, 4, 6'], answer: 0, explain: '6 ÷ 1, 6 ÷ 2, 6 ÷ 3, dan 6 ÷ 6 semuanya habis. Jadi faktor 6 adalah 1, 2, 3, 6.', why: { 3: '6 ÷ 4 = 1 sisa 2, jadi 4 bukan faktor 6.', 1: 'Masih ada faktor lain: 2 dan 3 juga membagi habis 6.' } },
          { type: 'tf', difficulty: 'mudah', q: 'Bilangan 1 adalah bilangan prima.', answer: false, explain: '1 hanya punya satu faktor, jadi 1 bukan prima dan bukan komposit.' },
          { type: 'mcq', difficulty: 'mudah', q: 'Satu-satunya bilangan prima genap adalah…', options: ['2', '4', '0', '6'], answer: 0, explain: '2 hanya punya faktor 1 dan 2. Bilangan genap lain habis dibagi 2 sehingga komposit.' },
          { type: 'mcq', difficulty: 'sedang', q: 'Manakah yang merupakan bilangan <b>komposit</b>?', options: ['9', '7', '13', '2'], answer: 0, explain: '9 = 3 × 3, faktornya 1, 3, 9 (tiga faktor), jadi komposit.', why: { 1: '7 hanya punya faktor 1 dan 7.', 2: '13 hanya punya faktor 1 dan 13.', 3: '2 hanya punya faktor 1 dan 2.' } },
        ],
      },
      {
        id: 'w1-m3', icon: '🏹', title: 'Pemburu Bilangan Prima',
        tasks: [
          { type: 'selectSet', difficulty: 'mudah', q: 'Temukan <b>semua bilangan prima</b> dari 1 sampai 20!', range: [1, 20], correct: 'primes', explain: 'Bilangan prima dari 1–20: 2, 3, 5, 7, 11, 13, 17, 19 (ada 8 bilangan).', hint: 'Ingat: 1 bukan prima, dan bilangan genap selain 2 pasti komposit.' },
          { type: 'selectSet', difficulty: 'sedang', q: 'Temukan semua bilangan prima dari 21 sampai 40!', range: [21, 40], correct: 'primes', explain: 'Bilangan prima dari 21–40: 23, 29, 31, 37.', hint: 'Coret bilangan genap, kelipatan 3 (jumlah angkanya habis dibagi 3), dan kelipatan 5.' },
          { type: 'selectSet', difficulty: 'sulit', q: 'Temukan semua bilangan prima dari 41 sampai 60!', range: [41, 60], correct: 'primes', explain: 'Bilangan prima dari 41–60: 41, 43, 47, 53, 59. Hati-hati: 49 = 7 × 7, 51 = 3 × 17, 57 = 3 × 19.', hint: 'Jangan lupa periksa kelipatan 7, misalnya 49.' },
        ],
      },
      {
        id: 'w1-m4', icon: '🧺', title: 'Pisahkan Prima & Komposit',
        tasks: [
          {
            type: 'sortBins', difficulty: 'sedang', q: 'Seret setiap bilangan ke keranjang yang tepat!',
            numbers: [1, 2, 4, 9, 11, 15, 17, 21, 23, 25, 29, 31],
            bins: [{ id: 'prima', label: '🌟 Prima' }, { id: 'komposit', label: '🧱 Komposit' }, { id: 'satu', label: '🔹 Bukan keduanya' }],
            explain: 'Prima: 2, 11, 17, 23, 29, 31. Komposit: 4, 9, 15, 21, 25. Bukan keduanya: 1.',
            hint: 'Untuk tiap bilangan, cari apakah ada faktor selain 1 dan dirinya.',
          },
          {
            type: 'sortBins', difficulty: 'sulit', q: 'Ronde 2: bilangan yang lebih besar!',
            numbers: [27, 33, 37, 39, 41, 49, 51, 53, 57, 61],
            bins: [{ id: 'prima', label: '🌟 Prima' }, { id: 'komposit', label: '🧱 Komposit' }],
            explain: 'Prima: 37, 41, 53, 61. Komposit: 27 = 3 × 9, 33 = 3 × 11, 39 = 3 × 13, 49 = 7 × 7, 51 = 3 × 17, 57 = 3 × 19.',
            hint: 'Trik kelipatan 3: jika jumlah angka-angkanya habis dibagi 3, bilangan itu habis dibagi 3. Contoh 51 → 5 + 1 = 6.',
          },
        ],
      },
      {
        id: 'w1-m5', icon: '✌️', title: 'Misteri Tepat Dua Faktor',
        tasks: [
          { type: 'selectSet', difficulty: 'mudah', q: 'Pilih <b>semua faktor</b> dari 12.', range: [1, 12], correct: { factorsOf: 12 }, cols: 6, explainNumber: false, explain: 'Faktor 12: 1, 2, 3, 4, 6, 12 (enam faktor). Karena lebih dari dua, 12 komposit.' },
          { type: 'input', difficulty: 'mudah', q: 'Berapa banyak faktor positif dari 13?', answer: 2, explain: 'Faktor 13 hanya 1 dan 13 → 2 faktor, maka 13 prima.' },
          { type: 'mcq', difficulty: 'sedang', q: 'Bilangan manakah yang memiliki <b>tepat dua</b> faktor positif?', options: ['17', '15', '21', '1'], answer: 0, explain: '17 hanya habis dibagi 1 dan 17.', why: { 1: '15 = 3 × 5, faktornya 1, 3, 5, 15.', 2: '21 = 3 × 7, faktornya 1, 3, 7, 21.', 3: '1 hanya punya satu faktor.' } },
          { type: 'selectSet', difficulty: 'sedang', q: 'Pilih semua faktor dari 18.', range: [1, 18], correct: { factorsOf: 18 }, cols: 6, explainNumber: false, explain: 'Faktor 18: 1, 2, 3, 6, 9, 18.' },
          { type: 'mcq', difficulty: 'sulit', q: 'Berapa banyak faktor dari 16?', options: ['5', '4', '3', '2'], answer: 0, explain: 'Faktor 16: 1, 2, 4, 8, 16 → 5 faktor.', hint: 'Daftar pasangannya: 1 × 16, 2 × 8, 4 × 4 (4 hanya dihitung sekali).' },
        ],
      },
      {
        id: 'w1-m6', icon: '🧩', title: 'Teka-teki Penjaga Hutan',
        tasks: [
          { type: 'input', difficulty: 'mudah', q: '🦉 "Aku bilangan prima yang genap. Siapakah aku?"', answer: 2, explain: '2 adalah satu-satunya bilangan prima genap.' },
          { type: 'input', difficulty: 'mudah', q: '🦊 "Aku bilangan komposit yang paling kecil. Siapakah aku?"', answer: 4, explain: '4 = 2 × 2 dengan faktor 1, 2, 4. Bilangan 2 dan 3 prima, 1 bukan keduanya.' },
          { type: 'input', difficulty: 'sedang', q: '🐿️ "Aku bilangan prima antara 20 dan 30. Jumlah angka-angkaku 11." Siapakah aku?', answer: 29, explain: 'Prima antara 20 dan 30 adalah 23 dan 29. 2 + 9 = 11, jadi jawabannya 29.' },
          { type: 'input', difficulty: 'sedang', q: 'Ada berapa bilangan prima dari 1 sampai 20?', answer: 8, explain: '2, 3, 5, 7, 11, 13, 17, 19 → 8 bilangan prima.' },
          { type: 'input', difficulty: 'sulit', q: '🐻 "Jumlah dua bilangan prima adalah 15. Salah satunya 2." Berapa bilangan prima yang lain?', answer: 13, explain: '15 − 2 = 13, dan 13 memang bilangan prima.' },
        ],
      },
      {
        id: 'w1-s1', side: true, icon: '👯', title: 'Misi Tambahan: Prima Kembar',
        tasks: [
          { type: 'mcq', difficulty: 'sedang', q: '<b>Prima kembar</b> adalah dua bilangan prima yang selisihnya 2. Manakah pasangan prima kembar?', options: ['11 dan 13', '13 dan 15', '7 dan 9', '21 dan 23'], answer: 0, explain: '11 dan 13 keduanya prima dan selisihnya 2.', why: { 1: '15 = 3 × 5 bukan prima.', 2: '9 = 3 × 3 bukan prima.', 3: '21 = 3 × 7 bukan prima.' } },
          { type: 'selectSet', difficulty: 'sulit', q: 'Pilih semua bilangan prima antara 61 dan 80.', range: [61, 80], correct: 'primes', explain: 'Prima dari 61–80: 61, 67, 71, 73, 79.' },
          { type: 'input', difficulty: 'sulit', q: 'Berapa hasil kali bilangan prima <b>terkecil</b> dan <b>terbesar</b> yang kurang dari 20?', answer: 38, explain: 'Prima terkecil 2, terbesar di bawah 20 adalah 19. 2 × 19 = 38.' },
        ],
      },
    ],
  });

  void M;
})(window);
