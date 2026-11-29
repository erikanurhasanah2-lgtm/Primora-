/* =========================================================
 * DUNIA 2 — GUA SARINGAN ERATOSTHENES
 * ========================================================= */
(function (root) {
  'use strict';
  const PA = root.PA;

  PA.content.worlds.push({
    id: 2,
    name: 'Gua Saringan Eratosthenes',
    short: 'Gua Saringan',
    icon: '🕳️',
    color: '#6c5ce7',
    desc: 'Saring bilangan komposit dan temukan semua bilangan prima secara sistematis.',
    missions: [
      {
        id: 'w2-m1', kind: 'lesson', icon: '📖', title: 'Materi: Saringan Eratosthenes',
        slides: [
          {
            title: 'Tantangan di dalam gua',
            primo: 'Bagaimana cara menemukan semua bilangan prima sampai seratus dengan cepat? Kita pakai saringan!',
            html: `<p>Memeriksa bilangan satu per satu itu melelahkan. Ada cara cerdas yang sudah dipakai lebih dari 2.000 tahun: <b>Saringan Eratosthenes</b>.</p>
              <div class="def-box"><b>Saringan Eratosthenes</b> adalah metode menemukan semua bilangan prima sampai batas tertentu dengan cara <b>mencoret kelipatan</b> setiap bilangan prima secara berurutan.</div>
              <p>Seperti mengayak pasir: bilangan komposit "tersaring", yang tersisa adalah bilangan prima. ✨</p>`,
          },
          {
            title: 'Sejarah singkat',
            primo: 'Eratosthenes adalah matematikawan Yunani kuno. Ia juga terkenal karena mengukur keliling Bumi!',
            html: `<div class="history-card"><div class="history-icon">📜</div><div>
              <p><b>Eratosthenes dari Kirene</b> (sekitar 276–194 SM) adalah ilmuwan Yunani kuno dan kepala <b>Perpustakaan Alexandria</b> di Mesir.</p>
              <ul class="nice-list"><li>Menciptakan metode "saringan" untuk mencari bilangan prima.</li>
              <li>Memperkirakan keliling Bumi dengan bayangan matahari — hasilnya cukup dekat dengan nilai sebenarnya!</li></ul></div></div>`,
          },
          {
            title: 'Langkah-langkah menyaring',
            primo: 'Perhatikan langkah-langkahnya. Kuncinya: pilih bilangan terkecil yang belum dicoret, lalu coret kelipatannya.',
            html: `<ol class="step-list">
              <li>Tulis bilangan 1 sampai batas (misalnya 100).</li>
              <li>Beri tanda khusus pada <b>1</b> (bukan prima).</li>
              <li><b>2</b> adalah prima pertama. Coret semua kelipatan 2 yang lebih besar dari 2.</li>
              <li>Pilih bilangan berikutnya yang <b>belum dicoret</b> (yaitu 3) → prima. Coret kelipatannya.</li>
              <li>Ulangi untuk 5, 7, …</li>
              <li>Bilangan yang tidak dicoret (selain 1) adalah <b>bilangan prima</b>.</li></ol>`,
          },
          {
            title: 'Simulasi: lihat cara kerjanya',
            primo: 'Tekan tombol mulai dan lihat bilangan komposit tersaring satu per satu!',
            html: '',
            widget: { name: 'sieveSim', opts: { n: 30, sizes: [30, 50, 100] } },
          },
          {
            title: 'Kapan berhenti menyaring?',
            primo: 'Kita boleh berhenti saat kuadrat bilangan prima berikutnya lebih besar dari batas!',
            html: `<p>Saat menyaring sampai <b>n</b>, cukup coret kelipatan bilangan prima <b>p</b> dengan <b>p × p ≤ n</b>.</p>
              <div class="example-box">Sampai 100: 2² = 4, 3² = 9, 5² = 25, 7² = 49 ≤ 100 ✔<br>11² = 121 &gt; 100 ✘ → berhenti setelah 7!</div>
              <p>Mengapa? Kelipatan 11 yang ≤ 100 (22, 33, 44, …, 99) pasti sudah dicoret oleh 2, 3, 5, atau 7.</p>
              <p>Kelipatan pertama yang benar-benar baru dicoret oleh p adalah <b>p²</b> (contoh: untuk 3 → 9, karena 6 sudah dicoret oleh 2).</p>`,
          },
          {
            title: 'Hasil: 25 bilangan prima sampai 100',
            primo: 'Ada dua puluh lima bilangan prima dari satu sampai seratus. Sekarang giliranmu menyaring!',
            html: `<div class="prime-wall">${PA.math.primesUpTo(100).map(p => `<span class="mini-chip gold">${p}</span>`).join(' ')}</div>
              <p class="center">Bilangan prima sampai 30: <b>10</b> buah · sampai 50: <b>15</b> buah · sampai 100: <b>25</b> buah.</p>`,
          },
        ],
      },
      {
        id: 'w2-m2', icon: '🎬', title: 'Simulasi Saringan 1–100',
        tasks: [
          { type: 'sieveSim', difficulty: 'mudah', n: 100, q: 'Jalankan simulasi Saringan Eratosthenes sampai selesai. Gunakan tombol <b>Mulai, Jeda, Sebelumnya, Berikutnya, Ulangi,</b> dan <b>Tampilkan Hasil</b>.', explain: 'Bilangan prima sampai 100 ada 25 buah, dan cukup disaring dengan 2, 3, 5, dan 7.' },
        ],
      },
      {
        id: 'w2-m3', icon: '🔦', title: 'Saring Bilangan 1–30',
        tasks: [
          { type: 'sieveGame', difficulty: 'mudah', n: 30, q: 'Saringlah bilangan prima dari <b>1 sampai 30</b>!', explain: 'Ada 10 bilangan prima sampai 30. Cukup disaring dengan 2, 3, dan 5 karena 7² = 49 > 30.' },
        ],
      },
      {
        id: 'w2-m4', icon: '⛏️', title: 'Saring Bilangan 1–50',
        tasks: [
          { type: 'sieveGame', difficulty: 'sedang', n: 50, q: 'Saringlah bilangan prima dari <b>1 sampai 50</b>!', explain: 'Ada 15 bilangan prima sampai 50. Disaring dengan 2, 3, 5, 7 karena 7² = 49 ≤ 50 tetapi 11² = 121 > 50.' },
        ],
      },
      {
        id: 'w2-m5', icon: '💎', title: 'Saring Bilangan 1–100',
        tasks: [
          { type: 'sieveGame', difficulty: 'sulit', n: 100, q: 'Tantangan besar: saring bilangan prima dari <b>1 sampai 100</b>!', explain: 'Ada 25 bilangan prima sampai 100. Disaring dengan 2, 3, 5, 7.' },
        ],
      },
      {
        id: 'w2-m6', icon: '❓', title: 'Kuis Penjaga Gua',
        tasks: [
          { type: 'mcq', difficulty: 'mudah', q: 'Siapa matematikawan yang menemukan metode saringan untuk mencari bilangan prima?', options: ['Eratosthenes', 'Pythagoras', 'Euclid', 'Al-Khwarizmi'], answer: 0, explain: 'Eratosthenes dari Kirene, ilmuwan Yunani kuno (sekitar 276–194 SM).' },
          { type: 'tf', difficulty: 'mudah', q: 'Pada saringan, angka 1 dicoret karena 1 adalah bilangan komposit.', answer: false, explain: 'Salah. 1 diberi tanda khusus karena 1 bukan prima dan bukan komposit.' },
          { type: 'mcq', difficulty: 'sedang', q: 'Setelah 2 dan kelipatannya dicoret, bilangan berikutnya yang dipilih sebagai prima adalah…', options: ['3', '4', '5', '9'], answer: 0, explain: '3 adalah bilangan terkecil berikutnya yang belum dicoret.', why: { 1: '4 sudah dicoret karena kelipatan 2.', 2: '5 belum dicoret, tetapi 3 lebih kecil dan juga belum dicoret.', 3: '9 bukan bilangan terkecil yang belum dicoret.' } },
          { type: 'mcq', difficulty: 'sedang', q: 'Saat giliran bilangan 3, kelipatan 3 pertama yang <b>baru</b> dicoret (belum dicoret sebelumnya) adalah…', options: ['9', '6', '3', '12'], answer: 0, explain: '6 dan 12 sudah dicoret sebagai kelipatan 2. Kelipatan 3 pertama yang baru dicoret adalah 3 × 3 = 9.', why: { 1: '6 sudah dicoret sebagai kelipatan 2.', 2: '3 sendiri prima, tidak dicoret.', 3: '12 sudah dicoret sebagai kelipatan 2.' } },
          { type: 'mcq', difficulty: 'sulit', q: 'Untuk menyaring 1–100, kita cukup mencoret kelipatan bilangan prima sampai…', options: ['7', '10', '11', '50'], answer: 0, explain: '7 × 7 = 49 ≤ 100, sedangkan 11 × 11 = 121 > 100. Jadi cukup sampai 7.' },
          { type: 'input', difficulty: 'sedang', q: 'Berapa banyak bilangan prima dari 1 sampai 100?', answer: 25, explain: 'Ada 25 bilangan prima dari 1 sampai 100.' },
          { type: 'input', difficulty: 'sulit', q: 'Saat menyaring 1–50, bilangan prima <b>terbesar</b> yang kelipatannya perlu dicoret adalah…', answer: 7, explain: '7² = 49 ≤ 50, sedangkan 11² = 121 > 50. Jadi bilangan prima terbesar yang perlu disaring adalah 7.' },
        ],
      },
      {
        id: 'w2-s1', side: true, icon: '⚡', title: 'Misi Tambahan: Kilat Gua',
        tasks: [
          { type: 'input', difficulty: 'sedang', q: 'Berapa banyak bilangan prima dari 1 sampai 50?', answer: 15, explain: '2, 3, 5, 7, 11, 13, 17, 19, 23, 29, 31, 37, 41, 43, 47 → 15 bilangan.' },
          { type: 'selectSet', difficulty: 'sulit', q: 'Pilih semua bilangan prima dari 81 sampai 100.', range: [81, 100], correct: 'primes', explain: 'Prima dari 81–100: 83, 89, 97. Ingat 91 = 7 × 13!' },
          { type: 'input', difficulty: 'sedang', q: 'Bilangan prima terbesar yang kurang dari 100 adalah…', answer: 97, explain: '99 = 9 × 11 dan 98 genap, sedangkan 97 prima.' },
        ],
      },
    ],
  });
})(window);
