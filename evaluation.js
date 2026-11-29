/* =========================================================
 * EVALUASI AKHIR (20 soal) & GENERATOR TANTANGAN HARIAN
 * ========================================================= */
(function (root) {
  'use strict';
  const PA = root.PA;
  const M = PA.math;

  PA.content.evaluation = [
    // Bilangan prima & komposit
    { topic: 'Prima & Komposit', type: 'mcq', q: 'Bilangan prima adalah bilangan asli lebih dari 1 yang…', options: ['tepat memiliki dua faktor positif', 'hanya habis dibagi 2', 'memiliki tepat tiga faktor', 'merupakan bilangan ganjil'], answer: 0, explain: 'Definisi: bilangan prima tepat memiliki dua faktor positif, yaitu 1 dan dirinya sendiri.' },
    { topic: 'Prima & Komposit', type: 'tf', q: 'Bilangan 1 bukan bilangan prima dan bukan bilangan komposit.', answer: true, explain: '1 hanya memiliki satu faktor.' },
    { topic: 'Prima & Komposit', type: 'mcq', q: 'Manakah kelompok yang <b>semuanya</b> bilangan prima?', options: ['2, 3, 5, 7', '1, 3, 5, 7', '3, 5, 7, 9', '2, 4, 6, 8'], answer: 0, explain: '1 bukan prima, 9 = 3 × 3, dan 4, 6, 8 genap selain 2 (komposit).' },
    { topic: 'Prima & Komposit', type: 'input', q: 'Berapa banyak bilangan prima di antara 30 dan 50?', answer: 5, explain: '31, 37, 41, 43, 47 → 5 bilangan.' },
    // Saringan Eratosthenes
    { topic: 'Saringan Eratosthenes', type: 'mcq', q: 'Pada Saringan Eratosthenes, setelah memilih bilangan prima p, langkah berikutnya adalah…', options: ['mencoret semua kelipatan p yang lebih besar dari p', 'mencoret semua faktor p', 'mencoret semua bilangan ganjil', 'mencoret p'], answer: 0, explain: 'Kelipatan p (2p, 3p, …) adalah komposit sehingga dicoret.' },
    { topic: 'Saringan Eratosthenes', type: 'mcq', q: 'Untuk menyaring bilangan prima sampai 120, bilangan prima terbesar yang kelipatannya perlu dicoret adalah…', options: ['7', '11', '10', '13'], answer: 0, explain: '7² = 49 ≤ 120 tetapi 11² = 121 > 120, jadi cukup sampai 7.' },
    { topic: 'Saringan Eratosthenes', type: 'tf', q: 'Bilangan yang tidak dicoret pada akhir Saringan Eratosthenes (selain 1) adalah bilangan prima.', answer: true, explain: 'Semua komposit telah tercoret sebagai kelipatan suatu bilangan prima.' },
    { topic: 'Saringan Eratosthenes', type: 'input', q: 'Berapa banyak bilangan prima dari 1 sampai 100?', answer: 25, explain: 'Ada 25 bilangan prima dari 1 sampai 100.' },
    // Faktor & faktorisasi prima
    { topic: 'Faktorisasi Prima', type: 'input', q: 'Berapa banyak faktor positif dari 20?', answer: 6, explain: 'Faktor 20: 1, 2, 4, 5, 10, 20 → 6 faktor.' },
    { topic: 'Faktorisasi Prima', type: 'mcq', q: 'Faktorisasi prima dari 60 adalah…', options: ['2² × 3 × 5', '2 × 3 × 10', '4 × 15', '2 × 30'], answer: 0, explain: '60 = 2 × 2 × 3 × 5 = 2² × 3 × 5.' },
    { topic: 'Faktorisasi Prima', type: 'input', factorOf: 84, prefix: '84 =', q: 'Tuliskan faktorisasi prima dari 84.', explain: '84 = 2 × 2 × 3 × 7 = 2² × 3 × 7.' },
    { topic: 'Faktorisasi Prima', type: 'mcq', q: 'Faktor prima dari 45 adalah…', options: ['3 dan 5', '5 dan 9', '1, 3, 5', '3, 5, 9, 15'], answer: 0, explain: '45 = 3² × 5, faktor primanya 3 dan 5.' },
    { topic: 'Faktorisasi Prima', type: 'input', factorOf: 120, prefix: '120 =', q: 'Tuliskan faktorisasi prima dari 120.', explain: '120 = 2³ × 3 × 5.' },
    // Teorema Dasar Aritmatika
    { topic: 'Teorema Dasar Aritmatika', type: 'mcq', q: 'Teorema Dasar Aritmatika menyatakan bahwa setiap bilangan bulat lebih dari 1…', options: ['dapat dinyatakan sebagai perkalian bilangan prima secara tunggal (urutan diabaikan)', 'adalah bilangan prima', 'habis dibagi 2', 'memiliki tepat dua faktor'], answer: 0, explain: 'Faktorisasi prima selalu ada dan tunggal jika urutan diabaikan.' },
    { topic: 'Teorema Dasar Aritmatika', type: 'tf', q: '2 × 3 × 2 × 5 dan 5 × 2 × 2 × 3 adalah dua faktorisasi prima yang berbeda untuk 60.', answer: false, explain: 'Keduanya sama, hanya urutannya berbeda: 2² × 3 × 5.' },
    { topic: 'Teorema Dasar Aritmatika', type: 'input', q: 'Bilangan n memiliki faktorisasi prima 2² × 3² × 5. Berapakah n?', answer: 180, explain: '4 × 9 × 5 = 180.' },
    // Uji primalitas
    { topic: 'Uji Primalitas', type: 'mcq', q: 'Untuk menguji apakah 89 prima, pembagi prima yang perlu dicoba adalah…', options: ['2, 3, 5, 7', '2, 3, 5, 7, 11', '2 sampai 88', '3, 5, 7, 9'], answer: 0, explain: '√89 ≈ 9,43, sehingga cukup uji bilangan prima ≤ 9: 2, 3, 5, 7.' },
    { topic: 'Uji Primalitas', type: 'mcq', q: 'Hasil uji: 133 ÷ 7 = 19 tanpa sisa. Kesimpulannya…', options: ['133 komposit', '133 prima', 'Belum bisa disimpulkan', '133 bukan bilangan asli'], answer: 0, explain: '133 = 7 × 19, punya faktor selain 1 dan 133 → komposit.' },
    { topic: 'Uji Primalitas', type: 'tf', q: '101 adalah bilangan prima.', answer: true, explain: '√101 ≈ 10,05; 101 tidak habis dibagi 2, 3, 5, maupun 7.' },
    { topic: 'Uji Primalitas', type: 'mcq', q: 'Manakah bilangan berikut yang <b>komposit</b>?', options: ['119', '113', '109', '127'], answer: 0, explain: '119 = 7 × 17. Bilangan 109, 113, dan 127 prima.' },
  ];

  /* -------- Generator tantangan harian (soal berbeda setiap hari) -------- */
  PA.content.dailyTasks = function (dateKey) {
    const rnd = M.seededRandom('primo-' + dateKey);
    const tasks = [];

    // 1. Prima atau bukan?
    const n1 = M.randInt(21, 99, rnd) | 1;
    tasks.push({ type: 'tf', difficulty: 'mudah', q: `${n1} adalah bilangan prima.`, answer: M.isPrime(n1), explain: M.explainNumber(n1) });

    // 2. Banyak faktor
    const pool2 = [12, 16, 18, 20, 24, 28, 30, 32, 36, 40, 42, 45, 48];
    const n2 = pool2[Math.floor(rnd() * pool2.length)];
    const d2 = M.divisors(n2).length;
    const opts2 = M.shuffle([d2, d2 + 1, d2 - 1, d2 + 2].filter((v, i, a) => v > 0 && a.indexOf(v) === i), rnd);
    tasks.push({ type: 'mcq', difficulty: 'sedang', q: `Berapa banyak faktor positif dari ${n2}?`, options: opts2.map(String), answer: opts2.indexOf(d2), noShuffle: true, explain: `Faktor ${n2}: ${M.divisors(n2).join(', ')} → ${d2} faktor.` });

    // 3. Pilih bilangan prima pada rentang acak
    const start = 10 * M.randInt(2, 8, rnd) + 1;
    tasks.push({ type: 'selectSet', difficulty: 'sedang', q: `Pilih semua bilangan prima dari ${start} sampai ${start + 14}.`, range: [start, start + 14], cols: 5, correct: 'primes', explain: `Prima: ${M.primesUpTo(start + 14).filter(p => p >= start).join(', ') || 'tidak ada'}.` });

    // 4. Faktorisasi prima
    const pool4 = [54, 56, 63, 72, 75, 80, 84, 88, 90, 96, 98, 108, 126, 150];
    const n4 = pool4[Math.floor(rnd() * pool4.length)];
    tasks.push({ type: 'input', difficulty: 'sedang', factorOf: n4, prefix: `${n4} =`, q: `Tuliskan faktorisasi prima dari ${n4}.`, explain: `${n4} = ${M.formatProduct(n4)} = ${M.formatPower(n4)}.` });

    // 5. Uji primalitas
    const pool5 = [53, 59, 61, 67, 71, 73, 77, 79, 83, 85, 87, 89, 91, 119, 133, 143, 161, 169];
    const n5 = pool5[Math.floor(rnd() * pool5.length)];
    tasks.push({ type: 'primalityTest', difficulty: 'sulit', n: n5, q: `Ujilah apakah ${n5} bilangan prima.`, explain: M.explainNumber(n5) });

    return tasks;
  };
})(window);
