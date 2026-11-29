/* =========================================================
 * PRIME ADVENTURE — Inti Matematika (Teori Bilangan)
 * Semua perhitungan matematika aplikasi berasal dari modul ini
 * agar mudah diuji (lihat tests/test.html).
 * ========================================================= */
(function (root) {
  'use strict';

  const SUP = { 0: '⁰', 1: '¹', 2: '²', 3: '³', 4: '⁴', 5: '⁵', 6: '⁶', 7: '⁷', 8: '⁸', 9: '⁹' };
  const SUP_REV = Object.fromEntries(Object.entries(SUP).map(([k, v]) => [v, k]));

  /** Apakah n bilangan prima? (uji pembagian sampai √n) */
  function isPrime(n) {
    if (!Number.isInteger(n) || n < 2) return false;
    if (n < 4) return true;
    if (n % 2 === 0) return false;
    for (let d = 3; d * d <= n; d += 2) if (n % d === 0) return false;
    return true;
  }

  /** 'satu' | 'prima' | 'komposit' | 'bukan' (untuk 0 / negatif) */
  function classify(n) {
    if (n === 1) return 'satu';
    if (!Number.isInteger(n) || n < 1) return 'bukan';
    return isPrime(n) ? 'prima' : 'komposit';
  }

  /** Semua faktor positif n, terurut naik. */
  function divisors(n) {
    if (!Number.isInteger(n) || n < 1) return [];
    const small = [], large = [];
    for (let d = 1; d * d <= n; d++) {
      if (n % d === 0) {
        small.push(d);
        if (d !== n / d) large.push(n / d);
      }
    }
    return small.concat(large.reverse());
  }

  /** Pasangan faktor a × b = n dengan a ≤ b. */
  function factorPairs(n, includeTrivial) {
    const out = [];
    for (let a = 1; a * a <= n; a++) {
      if (n % a === 0) {
        if (a === 1 && !includeTrivial) continue;
        out.push([a, n / a]);
      }
    }
    return out;
  }

  /**
   * Saringan Eratosthenes sampai n.
   * steps: untuk setiap prima p dengan p² ≤ n, berisi
   *   multiples  = semua kelipatan p yang lebih besar dari p (2p, 3p, …)
   *   newly      = kelipatan yang baru dicoret pada langkah ini
   */
  function sieve(n) {
    const composite = new Array(n + 1).fill(false);
    const primes = [];
    const steps = [];
    for (let p = 2; p <= n; p++) {
      if (composite[p]) continue;
      primes.push(p);
      if (p * p <= n) {
        const multiples = [], newly = [];
        for (let m = 2 * p; m <= n; m += p) {
          multiples.push(m);
          if (!composite[m]) { composite[m] = true; newly.push(m); }
        }
        steps.push({ prime: p, multiples, newly });
      }
    }
    return { n, primes, steps, composite };
  }

  function primesUpTo(n) { return n < 2 ? [] : sieve(n).primes; }

  /** Faktorisasi prima: daftar faktor prima terurut naik (dengan pengulangan). */
  function factorize(n) {
    if (!Number.isInteger(n) || n < 2) return [];
    const out = [];
    let m = n;
    while (m % 2 === 0) { out.push(2); m /= 2; }
    for (let d = 3; d * d <= m; d += 2) {
      while (m % d === 0) { out.push(d); m /= d; }
    }
    if (m > 1) out.push(m);
    return out;
  }

  /** {prima: pangkat} */
  function factorMap(n) {
    const map = {};
    factorize(n).forEach(p => { map[p] = (map[p] || 0) + 1; });
    return map;
  }

  function toSup(k) { return String(k).split('').map(c => SUP[c]).join(''); }

  /** "2 × 2 × 2 × 3" */
  function formatProduct(n) { return factorize(n).join(' × '); }

  /** "2³ × 3" */
  function formatPower(n) {
    const map = factorMap(n);
    return Object.keys(map).map(Number).sort((a, b) => a - b)
      .map(p => map[p] > 1 ? p + toSup(map[p]) : String(p)).join(' × ');
  }

  /** Versi HTML: 2<sup>3</sup> × 3 */
  function formatPowerHTML(mapOrN) {
    const map = typeof mapOrN === 'number' ? factorMap(mapOrN) : mapOrN;
    return Object.keys(map).map(Number).sort((a, b) => a - b)
      .filter(p => map[p] > 0)
      .map(p => map[p] > 1 ? `${p}<sup>${map[p]}</sup>` : String(p)).join(' × ');
  }

  /**
   * Membaca jawaban faktorisasi yang ditulis siswa.
   * Menerima pemisah ×, x, X, *, ·, . dan pangkat ^k atau superskrip (2³).
   * Mengembalikan { ok, map, error }.
   */
  function parseFactorization(str) {
    if (typeof str !== 'string' || !str.trim()) return { ok: false, error: 'Jawaban masih kosong.' };
    let s = str.trim().replace(/\s+/g, '');
    // superskrip -> ^angka
    s = s.replace(/[⁰¹²³⁴⁵⁶⁷⁸⁹]+/g, m => '^' + m.split('').map(c => SUP_REV[c]).join(''));
    const parts = s.split(/[×xX*·.]/);
    const map = {};
    let repeated = false, usedPower = false;
    for (const part of parts) {
      if (/\^/.test(part)) usedPower = true;
      const m = /^(\d+)(?:\^(\d+))?$/.exec(part);
      if (!m) return { ok: false, error: `Bagian "${part || '(kosong)'}" tidak bisa dibaca. Contoh penulisan: 2 × 2 × 3 atau 2^2 × 3.` };
      const base = parseInt(m[1], 10);
      const exp = m[2] === undefined ? 1 : parseInt(m[2], 10);
      if (exp < 1) return { ok: false, error: 'Pangkat harus bilangan bulat positif.' };
      if (map[base]) repeated = true;
      map[base] = (map[base] || 0) + exp;
    }
    return { ok: true, map, repeated, usedPower };
  }

  function mapProduct(map) {
    return Object.keys(map).reduce((acc, p) => acc * Math.pow(Number(p), map[p]), 1);
  }

  function sameMap(a, b) {
    const ka = Object.keys(a).filter(k => a[k] > 0), kb = Object.keys(b).filter(k => b[k] > 0);
    if (ka.length !== kb.length) return false;
    return ka.every(k => a[k] === b[k]);
  }

  /**
   * Memeriksa jawaban faktorisasi prima siswa untuk n.
   * Benar bila semua faktor prima & hasil kalinya n (urutan tidak penting).
   */
  function checkFactorization(n, str) {
    const parsed = parseFactorization(str);
    if (!parsed.ok) return { correct: false, reason: parsed.error };
    const bad = Object.keys(parsed.map).map(Number).filter(p => !isPrime(p));
    if (bad.length) return { correct: false, reason: `${bad.join(', ')} bukan bilangan prima, jadi masih bisa diuraikan lagi.` };
    const prod = mapProduct(parsed.map);
    if (prod !== n) return { correct: false, reason: `Hasil perkalian jawabanmu adalah ${prod}, bukan ${n}.` };
    return { correct: sameMap(parsed.map, factorMap(n)), reason: '', repeated: parsed.repeated, usedPower: parsed.usedPower };
  }

  /** Uji primalitas langkah demi langkah dengan pembagi prima ≤ √n. */
  function primalityTrace(n) {
    const root = Math.sqrt(n);
    const limit = Math.floor(root + 1e-9);
    const candidates = primesUpTo(limit);
    const checks = [];
    let divisor = null;
    for (const p of candidates) {
      const divisible = n % p === 0;
      checks.push({ p, divisible, quotient: Math.floor(n / p), remainder: n % p });
      if (divisible) { divisor = p; break; }
    }
    return {
      n, sqrt: root, limit, candidates, checks, divisor,
      isPrime: n >= 2 && divisor === null,
    };
  }

  /** Langkah metode pembagian berulang (pembagi prima terkecil). */
  function divisionSteps(n) {
    const steps = [];
    let m = n;
    while (m > 1) {
      const p = factorize(m)[0];
      steps.push({ dividend: m, divisor: p, quotient: m / p });
      m = m / p;
    }
    return steps;
  }

  function gcd(a, b) { while (b) { [a, b] = [b, a % b]; } return Math.abs(a); }
  function lcm(a, b) { return a / gcd(a, b) * b; }

  /* ---------- Bilangan acak berbenih (untuk tantangan harian) ---------- */
  function hashString(str) {
    let h = 2166136261;
    for (let i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619); }
    return h >>> 0;
  }
  function seededRandom(seed) {
    let a = typeof seed === 'string' ? hashString(seed) : seed >>> 0;
    return function () {
      a |= 0; a = (a + 0x6D2B79F5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  function shuffle(arr, rnd) {
    const a = arr.slice(), r = rnd || Math.random;
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(r() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }
  function randInt(min, max, rnd) { return min + Math.floor((rnd || Math.random)() * (max - min + 1)); }

  /** Penjelasan singkat mengapa n prima/komposit (dipakai di banyak umpan balik). */
  function explainNumber(n) {
    if (n === 1) return '1 hanya memiliki satu faktor (yaitu 1), jadi bukan prima dan bukan komposit.';
    if (n < 1) return `${n} bukan bilangan asli.`;
    const d = divisors(n);
    if (isPrime(n)) return `${n} hanya memiliki dua faktor: 1 dan ${n}. Jadi ${n} bilangan <b>prima</b>.`;
    const p = factorize(n)[0];
    return `${n} = ${p} × ${n / p}, faktornya: ${d.join(', ')} (${d.length} faktor). Jadi ${n} bilangan <b>komposit</b>.`;
  }

  const api = {
    isPrime, classify, divisors, factorPairs, sieve, primesUpTo, factorize, factorMap,
    formatProduct, formatPower, formatPowerHTML, toSup, parseFactorization, mapProduct,
    sameMap, checkFactorization, primalityTrace, divisionSteps, gcd, lcm,
    hashString, seededRandom, shuffle, randInt, explainNumber,
  };

  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  root.PA = root.PA || {};
  root.PA.math = api;
})(typeof window !== 'undefined' ? window : globalThis);
