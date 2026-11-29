/* =========================================================
 * DUNIA 4 — KERAJAAN TEORI DASAR ARITMATIKA
 * ========================================================= */
(function (root) {
  'use strict';
  const PA = root.PA;

  PA.content.worlds.push({
    id: 4,
    name: 'Kerajaan Teori Dasar Aritmatika',
    short: 'Kerajaan Aritmatika',
    icon: '🏰',
    color: '#d4a017',
    desc: 'Pahami Teorema Dasar Aritmatika dan pecahkan kode rahasia kerajaan.',
    missions: [
      {
        id: 'w4-m1', kind: 'lesson', icon: '📖', title: 'Materi: Teorema Dasar Aritmatika',
        slides: [
          {
            title: 'Selamat datang di Kerajaan!',
            primo: 'Di kerajaan ini, semua bilangan dibangun dari batu bata ajaib bernama bilangan prima.',
            html: `<p><b>Teori dasar aritmatika</b> mempelajari sifat-sifat <b>bilangan bulat positif</b> (1, 2, 3, …) dan operasinya: penjumlahan, pengurangan, perkalian, pembagian.</p>
              <p>Setiap bilangan bulat positif termasuk salah satu dari:</p>
              <ul class="nice-list"><li><b>1</b> — bilangan satuan (istimewa)</li><li><b>Prima</b> — tepat dua faktor</li><li><b>Komposit</b> — lebih dari dua faktor</li></ul>`,
          },
          {
            title: 'Prima: batu bata bilangan',
            primo: 'Seperti rumah dibangun dari batu bata, setiap bilangan komposit dibangun dari perkalian bilangan prima.',
            html: `<div class="brick-demo"><div class="brick-row"><span class="brick">2</span><span class="brick">2</span><span class="brick">3</span><span class="brick">5</span></div>
              <div class="brick-eq">2 × 2 × 3 × 5 = <b>60</b> 🏠</div></div>
              <p>Faktor dan kelipatan: 2, 3, 5 adalah <b>faktor prima</b> dari 60, dan 60 adalah <b>kelipatan</b> dari masing-masing faktor itu.</p>`,
          },
          {
            title: 'Teorema Dasar Aritmatika',
            primo: 'Ini hukum terpenting kerajaan: setiap bilangan bulat lebih dari satu punya faktorisasi prima yang tunggal!',
            html: `<div class="def-box gold big"><b>Teorema Dasar Aritmatika</b><br>
              Setiap bilangan bulat yang lebih besar dari 1 dapat dinyatakan sebagai <b>hasil perkalian bilangan-bilangan prima</b>, dan faktorisasi tersebut <b>tunggal</b> (hanya ada satu cara) jika urutan faktor diabaikan.</div>
              <p class="muted center">Dalam bahasa Inggris: <i>Fundamental Theorem of Arithmetic</i>.</p>`,
          },
          {
            title: 'Dua janji teorema',
            primo: 'Teorema ini menjanjikan dua hal: faktorisasinya pasti ada, dan hanya ada satu.',
            html: `<div class="two-col"><div class="card-mini"><h4>1️⃣ Pasti ada</h4><p>Setiap bilangan &gt; 1 bisa diuraikan sampai semuanya prima. Bilangan prima sendiri sudah merupakan "faktorisasi" dirinya.</p></div>
              <div class="card-mini"><h4>2️⃣ Tunggal</h4><p>60 = 6 × 10 = (2 × 3) × (2 × 5)<br>60 = 4 × 15 = (2 × 2) × (3 × 5)<br>Keduanya → <b>2<sup>2</sup> × 3 × 5</b></p></div></div>
              <p class="center">Urutan boleh berbeda (3 × 2 × 5 × 2), tetapi faktornya tetap sama.</p>`,
          },
          {
            title: 'Mengapa 1 bukan prima?',
            primo: 'Kalau satu dianggap prima, faktorisasi tidak lagi tunggal. Itulah alasannya!',
            html: `<p>Seandainya 1 dianggap prima, maka:</p>
              <div class="example-box">6 = 2 × 3 = 1 × 2 × 3 = 1 × 1 × 2 × 3 = …</div>
              <p>Faktorisasi 6 menjadi tak terhingga banyaknya — tidak tunggal lagi! Karena itu <b>1 bukan bilangan prima</b>.</p>`,
          },
          {
            title: 'Sidik jari bilangan',
            primo: 'Faktorisasi prima seperti sidik jari: setiap bilangan punya satu yang unik. Ayo pecahkan kode kerajaan!',
            html: `<p>Karena tunggal, faktorisasi prima seperti <b>sidik jari</b> setiap bilangan:</p>
              <table class="mini-table"><tr><td>72</td><td>2<sup>3</sup> × 3<sup>2</sup></td></tr><tr><td>90</td><td>2 × 3<sup>2</sup> × 5</td></tr><tr><td>200</td><td>2<sup>3</sup> × 5<sup>2</sup></td></tr></table>
              <p>Sifat ini dipakai dalam <b>kriptografi</b> (ilmu kode rahasia) untuk mengamankan data di internet. 🔐</p>`,
          },
        ],
      },
      {
        id: 'w4-m2', icon: '🚪', title: 'Gerbang Faktor',
        tasks: [
          { type: 'selectSet', difficulty: 'mudah', q: 'Pilih <b>semua faktor</b> dari 36.', range: [1, 36], correct: { factorsOf: 36 }, cols: 9, explainNumber: false, explain: 'Faktor 36: 1, 2, 3, 4, 6, 9, 12, 18, 36.' },
          { type: 'selectSet', difficulty: 'sedang', q: 'Ini faktor-faktor dari 84. Pilih semua <b>faktor prima</b>-nya.', numbers: [1, 2, 3, 4, 6, 7, 12, 14, 21, 28, 42, 84], correct: { primeFactorsOf: 84 }, cols: 6, explain: '84 = 2² × 3 × 7, jadi faktor primanya 2, 3, dan 7.' },
          { type: 'mcq', difficulty: 'sedang', q: 'Faktorisasi prima dari 30 adalah…', options: ['2 × 3 × 5', '2 × 15', '3 × 10', '1 × 2 × 3 × 5'], answer: 0, explain: '30 = 2 × 3 × 5, dan 2, 3, 5 semuanya prima.', why: { 1: '15 bukan prima (15 = 3 × 5).', 2: '10 bukan prima (10 = 2 × 5).', 3: '1 bukan prima, jadi tidak ditulis dalam faktorisasi prima.' } },
        ],
      },
      {
        id: 'w4-m3', icon: '🧱', title: 'Bengkel Pangkat Kerajaan',
        tasks: [
          { type: 'exponentBuilder', difficulty: 'sedang', n: 72, q: 'Atur pangkat bilangan prima agar hasilnya <b>72</b>.', explain: '72 = 2³ × 3² = 8 × 9.' },
          { type: 'exponentBuilder', difficulty: 'sedang', n: 90, q: 'Atur pangkat bilangan prima agar hasilnya <b>90</b>.', explain: '90 = 2 × 3² × 5.' },
          { type: 'exponentBuilder', difficulty: 'sulit', n: 200, q: 'Atur pangkat bilangan prima agar hasilnya <b>200</b>.', explain: '200 = 2³ × 5² = 8 × 25.' },
          { type: 'input', difficulty: 'sulit', factorOf: 144, power: true, prefix: '144 =', q: 'Tuliskan faktorisasi prima dari <b>144</b> dalam bentuk pangkat.', explain: '144 = 12 × 12 = 2⁴ × 3².' },
        ],
      },
      {
        id: 'w4-m4', icon: '🔐', title: 'Kode Rahasia Kerajaan',
        tasks: [
          { type: 'secretCode', difficulty: 'sedang', answer: 72, treasure: '🗝️', q: '🏰 <b>Gerbang Pertama.</b> Kodenya adalah bilangan yang faktorisasi primanya <b>2³ × 3²</b>.', explain: '2³ × 3² = 8 × 9 = 72.' },
          { type: 'secretCode', difficulty: 'sedang', answer: 17, treasure: '📜', q: '🏰 <b>Gerbang Kedua.</b> Kodenya adalah jumlah semua faktor prima <b>berbeda</b> dari 210.', clues: ['Faktorkan 210 terlebih dahulu.', 'Jumlahkan faktor-faktor prima yang berbeda.'], explain: '210 = 2 × 3 × 5 × 7, jadi kodenya 2 + 3 + 5 + 7 = 17.' },
          { type: 'secretCode', difficulty: 'sulit', answer: 42, treasure: '💍', q: '🏰 <b>Ruang Harta.</b> Kodenya adalah bilangan <b>terkecil</b> yang faktor primanya tepat 2, 3, dan 7.', explain: 'Bilangan terkecil diperoleh jika setiap faktor prima muncul sekali: 2 × 3 × 7 = 42.' },
          { type: 'secretCode', difficulty: 'sulit', answer: 6, treasure: '👑', q: '🏰 <b>Singgasana.</b> Kodenya adalah <b>jumlah semua pangkat</b> pada faktorisasi prima 360.', clues: ['360 = 2^? × 3^? × 5^?'], explain: '360 = 2³ × 3² × 5¹, jumlah pangkatnya 3 + 2 + 1 = 6.' },
        ],
      },
      {
        id: 'w4-m5', icon: '📜', title: 'Teka-teki Sang Raja',
        tasks: [
          { type: 'tf', difficulty: 'mudah', q: 'Setiap bilangan bulat yang lebih besar dari 1 dapat ditulis sebagai hasil kali bilangan prima.', answer: true, explain: 'Benar, inilah bagian pertama Teorema Dasar Aritmatika.' },
          { type: 'mcq', difficulty: 'sedang', q: 'Andi menulis 24 = 2 × 2 × 2 × 3. Budi menulis 24 = 3 × 2 × 2 × 2. Siapa yang benar?', options: ['Keduanya benar, hanya urutannya berbeda', 'Hanya Andi', 'Hanya Budi', 'Keduanya salah'], answer: 0, explain: 'Faktorisasi prima tunggal jika urutan faktor diabaikan. Keduanya sama: 2³ × 3.' },
          { type: 'mcq', difficulty: 'sedang', q: 'Rina menulis 36 = 4 × 9. Apakah itu faktorisasi prima?', options: ['Belum, karena 4 dan 9 bukan bilangan prima', 'Ya, karena 4 × 9 = 36', 'Ya, karena 9 bilangan ganjil', 'Belum, karena seharusnya 6 × 6'], answer: 0, explain: '4 = 2 × 2 dan 9 = 3 × 3. Faktorisasi primanya 36 = 2² × 3².', why: { 3: '6 × 6 juga bukan faktorisasi prima karena 6 bukan prima.' } },
          { type: 'tf', difficulty: 'sedang', q: 'Bilangan 1 dianggap bilangan prima agar faktorisasi prima tetap tunggal.', answer: false, explain: 'Justru sebaliknya: jika 1 prima, faktorisasi tidak tunggal (6 = 2 × 3 = 1 × 2 × 3 = …).' },
          { type: 'mcq', difficulty: 'sedang', q: 'Jika n = 2³ × 5, berapakah n?', options: ['40', '30', '16', '80'], answer: 0, explain: '2³ × 5 = 8 × 5 = 40.', why: { 1: '2³ = 8, bukan 6.' } },
          { type: 'input', difficulty: 'sulit', q: 'p dan q adalah bilangan prima dan p × q = 91. Berapakah p + q?', answer: 20, explain: '91 = 7 × 13 (satu-satunya faktorisasi prima 91), jadi p + q = 20.' },
        ],
      },
      {
        id: 'w4-s1', side: true, icon: '💰', title: 'Misi Tambahan: Brankas Raja',
        tasks: [
          { type: 'secretCode', difficulty: 'sulit', answer: 30, treasure: '💰', q: 'Kode brankas adalah <b>hasil kali</b> semua faktor prima berbeda dari 360.', explain: '360 = 2³ × 3² × 5. Faktor prima berbeda: 2, 3, 5 → 2 × 3 × 5 = 30.' },
          { type: 'input', difficulty: 'sulit', factorOf: 1001, prefix: '1001 =', q: 'Tuliskan faktorisasi prima dari <b>1001</b>.', explain: '1001 = 7 × 11 × 13.' },
        ],
      },
    ],
  });
})(window);
