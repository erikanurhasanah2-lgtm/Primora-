/* =========================================================
 * DUNIA 5 — MENARA UJI PRIMALITAS
 * ========================================================= */
(function (root) {
  'use strict';
  const PA = root.PA;

  PA.content.worlds.push({
    id: 5,
    name: 'Menara Uji Primalitas',
    short: 'Menara Primalitas',
    icon: '🗼',
    color: '#0984e3',
    desc: 'Uji apakah suatu bilangan prima dengan pembagi prima sampai √n.',
    missions: [
      {
        id: 'w5-m1', kind: 'lesson', icon: '📖', title: 'Materi: Uji Primalitas',
        slides: [
          {
            title: 'Apa itu uji primalitas?',
            primo: 'Uji primalitas adalah cara memeriksa apakah sebuah bilangan prima atau komposit.',
            html: `<div class="def-box"><b>Uji primalitas</b> adalah prosedur untuk menentukan apakah suatu bilangan <b>prima</b> atau <b>komposit</b>.</div>
              <p>Ide dasarnya: jika kita menemukan pembagi selain 1 dan bilangan itu sendiri, bilangan itu <b>komposit</b>. Jika tidak ada sama sekali, bilangan itu <b>prima</b>.</p>`,
          },
          {
            title: 'Cara sederhana (tapi lama)',
            primo: 'Mencoba semua pembagi itu benar, tapi sangat lama. Ada cara yang lebih cerdas!',
            html: `<p>Cara paling sederhana: bagi <b>n</b> dengan 2, 3, 4, 5, …, sampai n − 1.</p>
              <div class="example-box">Uji 97 → coba 2, 3, 4, …, 96 → <b>95 kali</b> pembagian! 😵</div>
              <p>Bisakah lebih cepat? Bisa! Kita cukup memeriksa sampai <b>√n</b>.</p>`,
          },
          {
            title: 'Faktor selalu berpasangan',
            primo: 'Faktor selalu berpasangan. Salah satu dari pasangan itu pasti tidak lebih dari akar kuadrat n.',
            html: `<p>Faktor-faktor 36 berpasangan (a × b = 36):</p>
              <table class="mini-table"><tr><th>a</th><td>1</td><td>2</td><td>3</td><td>4</td><td class="hl">6</td></tr>
              <tr><th>b</th><td>36</td><td>18</td><td>12</td><td>9</td><td class="hl">6</td></tr></table>
              <p>√36 = 6. Perhatikan: di setiap pasangan, <b>faktor kecil ≤ 6</b>. Jika n punya faktor besar, pasangannya pasti kecil (≤ √n) — dan sudah kita temukan duluan!</p>`,
          },
          {
            title: 'Aturan emas uji primalitas',
            primo: 'Cukup periksa pembagi prima yang tidak lebih dari akar n. Jika tidak ada yang membagi habis, n prima!',
            html: `<div class="def-box gold big">Untuk menguji apakah <b>n</b> prima, cukup periksa apakah n habis dibagi <b>bilangan prima p dengan p ≤ √n</b>.<br>Jika <b>tidak ada</b> yang membagi habis → n <b>prima</b>.</div>
              <p>Mengapa hanya pembagi <b>prima</b>? Jika n habis dibagi 4, pasti n juga habis dibagi 2. Jadi cukup periksa 2 saja.</p>`,
          },
          {
            title: 'Contoh: Apakah 29 prima?',
            primo: 'Akar dua puluh sembilan kira-kira lima koma empat. Jadi kita uji dua, tiga, dan lima.',
            html: `<ol class="step-list"><li>√29 ≈ 5,39 → pembagi prima ≤ 5: <b>2, 3, 5</b></li>
              <li>29 ÷ 2 = 14 sisa 1 ✖ · 29 ÷ 3 = 9 sisa 2 ✖ · 29 ÷ 5 = 5 sisa 4 ✖</li>
              <li>Tidak ada yang membagi habis → <b>29 prima</b> ✔</li></ol>`,
          },
          {
            title: 'Coba alat penguji!',
            primo: 'Masukkan bilangan apa pun dan lihat proses pengujiannya. Coba sembilan puluh satu, sering dikira prima!',
            html: '<p>Ketik bilangan lalu tekan <b>Uji!</b>. Perhatikan √n dan pembagi yang dicoba.</p>',
            widget: { name: 'primalityDemo', opts: { n: 91 } },
          },
        ],
      },
      {
        id: 'w5-m2', icon: '1️⃣', title: 'Lantai 1: Prima atau Komposit?',
        tasks: [
          { type: 'tf', difficulty: 'mudah', q: '37 adalah bilangan prima.', answer: true, explain: '√37 ≈ 6,1. 37 tidak habis dibagi 2, 3, atau 5, jadi 37 prima.' },
          { type: 'tf', difficulty: 'mudah', q: '51 adalah bilangan prima.', answer: false, explain: '51 = 3 × 17 (5 + 1 = 6 habis dibagi 3), jadi 51 komposit.' },
          { type: 'mcq', difficulty: 'sedang', q: 'Untuk menguji apakah 29 prima, pembagi prima yang perlu dicoba adalah…', options: ['2, 3, dan 5', '2, 3, 5, dan 7', 'Semua bilangan 2 sampai 28', 'Hanya 2'], answer: 0, explain: '√29 ≈ 5,39, jadi cukup uji bilangan prima ≤ 5: 2, 3, 5.', why: { 1: '7 > √29 ≈ 5,39, jadi 7 tidak perlu diuji.', 2: 'Itu benar tapi tidak efisien; cukup sampai √29.' } },
          { type: 'mcq', difficulty: 'sedang', q: '√97 terletak di antara…', options: ['9 dan 10', '8 dan 9', '10 dan 11', '48 dan 49'], answer: 0, explain: '9² = 81 dan 10² = 100. Karena 81 < 97 < 100, maka 9 < √97 < 10.' },
          { type: 'tf', difficulty: 'sedang', q: 'Untuk menguji 50, cukup mencoba pembagi prima 2, 3, 5, dan 7.', answer: true, explain: '√50 ≈ 7,07, jadi pembagi prima ≤ 7 sudah cukup (2, 3, 5, 7).' },
        ],
      },
      {
        id: 'w5-m3', icon: '2️⃣', title: 'Lantai 2: Uji Pembagi',
        tasks: [
          { type: 'primalityTest', difficulty: 'sedang', n: 29, q: 'Ujilah apakah <b>29</b> bilangan prima.', explain: '√29 ≈ 5,39, uji 2, 3, 5 — tidak ada yang membagi habis. 29 prima.' },
          { type: 'primalityTest', difficulty: 'sedang', n: 91, q: 'Ujilah apakah <b>91</b> bilangan prima.', explain: '91 = 7 × 13, jadi komposit.' },
          { type: 'primalityTest', difficulty: 'sulit', n: 97, q: 'Ujilah apakah <b>97</b> bilangan prima.', explain: '√97 ≈ 9,85, uji 2, 3, 5, 7 — tidak ada yang membagi habis. 97 prima.' },
        ],
      },
      {
        id: 'w5-m4', icon: '3️⃣', title: 'Lantai 3: Temukan Kesalahan',
        tasks: [
          {
            type: 'mcq', difficulty: 'sedang',
            q: 'Doni menguji 87:<div class="flawed"><ol><li>√87 ≈ 9,3</li><li>87 tidak habis dibagi 2</li><li>87 tidak habis dibagi 5</li><li>87 tidak habis dibagi 7</li><li>Jadi 87 prima.</li></ol></div>Di mana kesalahannya?',
            options: ['Doni lupa menguji pembagi 3, padahal 87 = 3 × 29', 'Seharusnya √87 = 8', 'Doni harus menguji sampai 87', 'Tidak ada kesalahan, 87 prima'],
            answer: 0, explain: 'Pembagi prima ≤ 9 adalah 2, 3, 5, 7. Doni melewatkan 3, padahal 87 ÷ 3 = 29. Jadi 87 komposit.',
          },
          {
            type: 'mcq', difficulty: 'sedang',
            q: 'Sari menguji 121:<div class="flawed"><ol><li>Aku coba 2, 3, 5, 7.</li><li>Tidak ada yang membagi habis.</li><li>Jadi 121 prima.</li></ol></div>Apa kesalahannya?',
            options: ['Ia harus menguji 11 juga karena √121 = 11, dan 121 = 11 × 11', 'Ia harus menguji sampai 60', '121 habis dibagi 3', 'Tidak ada kesalahan'],
            answer: 0, explain: 'Batasnya adalah p ≤ √121 = 11, jadi 11 harus diuji. 121 = 11 × 11, komposit.',
          },
          {
            type: 'mcq', difficulty: 'sulit',
            q: 'Raka berkata:<div class="flawed">"57 habis dibagi 3 karena 57 = 3 × 19. Tetapi 19 bilangan prima, jadi 57 juga prima."</div>Apa yang salah?',
            options: ['Jika 57 habis dibagi 3, maka 57 punya faktor selain 1 dan 57, sehingga komposit', '19 bukan bilangan prima', '57 tidak habis dibagi 3', 'Tidak ada yang salah'],
            answer: 0, explain: 'Satu pembagi saja (selain 1 dan dirinya) sudah cukup untuk menyimpulkan komposit. 57 = 3 × 19 adalah komposit.',
          },
          {
            type: 'mcq', difficulty: 'sulit',
            q: 'Lia menguji 53: "√53 ≈ 7,3. Aku uji 2, 3, 4, 5, 6, 7. Tidak ada yang membagi habis, jadi 53 prima." Kesimpulannya benar, tetapi bagian mana yang <b>tidak perlu</b>?',
            options: ['Menguji 4 dan 6, karena cukup menguji bilangan prima', 'Menguji 7', 'Menghitung √53', 'Menguji 2'],
            answer: 0, explain: 'Jika 53 tidak habis dibagi 2, pasti juga tidak habis dibagi 4 atau 6. Cukup uji bilangan prima 2, 3, 5, 7.',
          },
        ],
      },
      {
        id: 'w5-m5', icon: '🏁', title: 'Puncak Menara',
        tasks: [
          { type: 'primalityTest', difficulty: 'sulit', n: 143, q: 'Ujilah apakah <b>143</b> bilangan prima.', explain: '143 = 11 × 13, komposit.' },
          { type: 'primalityTest', difficulty: 'sulit', n: 211, q: 'Ujilah apakah <b>211</b> bilangan prima.', explain: '√211 ≈ 14,5; uji 2, 3, 5, 7, 11, 13 — tidak ada yang membagi habis. 211 prima.' },
          { type: 'mcq', difficulty: 'sulit', q: 'Berapa banyak pembagi prima yang perlu diuji untuk memastikan 113 prima?', options: ['4', '5', '10', '56'], answer: 0, explain: '√113 ≈ 10,6 → pembagi prima ≤ 10: 2, 3, 5, 7 (4 bilangan).' },
          { type: 'input', difficulty: 'sedang', q: 'Bilangan prima terkecil yang lebih besar dari 100 adalah…', answer: 101, explain: '√101 ≈ 10,05; 101 tidak habis dibagi 2, 3, 5, 7. Jadi 101 prima.' },
        ],
      },
      {
        id: 'w5-s1', side: true, icon: '🗝️', title: 'Misi Tambahan: Lantai Rahasia',
        tasks: [
          { type: 'primalityTest', difficulty: 'sulit', n: 221, q: 'Ujilah apakah <b>221</b> bilangan prima. (Hati-hati, ini jebakan!)', explain: '221 = 13 × 17, komposit.' },
          { type: 'input', difficulty: 'sedang', q: 'Ada satu bilangan prima di antara 90 dan 100. Berapakah itu?', answer: 97, explain: '91 = 7 × 13, 93 = 3 × 31, 95 = 5 × 19, 99 = 9 × 11. Hanya 97 yang prima.' },
        ],
      },
    ],
  });
})(window);
