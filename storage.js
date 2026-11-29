/* =========================================================
 * PRIME ADVENTURE — Lapisan Penyimpanan & Autentikasi
 *
 * PROTOTIPE: semua data disimpan di LocalStorage peramban.
 * Seluruh fungsi dibuat ASYNC (mengembalikan Promise) dan diakses
 * hanya melalui PA.auth dan PA.store. Untuk pindah ke server
 * (mis. Firebase/Supabase/REST API), cukup ganti isi "adapter"
 * di bawah tanpa mengubah halaman-halaman aplikasi.
 *
 * Catatan keamanan: LocalStorage BUKAN tempat aman untuk kata sandi.
 * Di sini kata sandi hanya disimpan dalam bentuk hash SHA-256 + salt,
 * tetapi untuk produksi autentikasi wajib dilakukan di server.
 * ========================================================= */
(function (root) {
  'use strict';

  const KEY_USERS = 'pa_users_v1';
  const KEY_SESSION = 'pa_session_v1';
  const KEY_PROGRESS = 'pa_progress_v1_';
  const KEY_SETTINGS = 'pa_settings_v1_';

  /* ---------------- Adapter LocalStorage ---------------- */
  const memoryFallback = {};
  const local = {
    get(key, def) {
      try {
        const raw = root.localStorage.getItem(key);
        return raw ? JSON.parse(raw) : def;
      } catch (e) { return key in memoryFallback ? memoryFallback[key] : def; }
    },
    set(key, val) {
      try { root.localStorage.setItem(key, JSON.stringify(val)); }
      catch (e) { memoryFallback[key] = val; }
    },
    remove(key) {
      try { root.localStorage.removeItem(key); } catch (e) { delete memoryFallback[key]; }
    },
  };

  /* ---------------- Hash kata sandi ---------------- */
  function randomSalt() {
    const arr = new Uint8Array(16);
    (root.crypto || {}).getRandomValues ? root.crypto.getRandomValues(arr) : arr.forEach((_, i) => { arr[i] = Math.random() * 256; });
    return Array.from(arr, b => b.toString(16).padStart(2, '0')).join('');
  }

  async function hashPassword(password, salt) {
    const text = salt + ':' + password;
    if (root.crypto && root.crypto.subtle && root.TextEncoder) {
      const buf = await root.crypto.subtle.digest('SHA-256', new TextEncoder().encode(text));
      return 'sha256$' + Array.from(new Uint8Array(buf), b => b.toString(16).padStart(2, '0')).join('');
    }
    // Cadangan bila Web Crypto tidak tersedia (mis. konteks tidak aman).
    let h1 = 0xdeadbeef, h2 = 0x41c6ce57;
    for (let r = 0; r < 1000; r++) {
      for (let i = 0; i < text.length; i++) {
        const ch = text.charCodeAt(i);
        h1 = Math.imul(h1 ^ ch, 2654435761); h2 = Math.imul(h2 ^ ch, 1597334677);
      }
      h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^ Math.imul(h2 ^ (h2 >>> 13), 3266489909);
      h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^ Math.imul(h1 ^ (h1 >>> 13), 3266489909);
    }
    return 'fb$' + (h2 >>> 0).toString(16) + (h1 >>> 0).toString(16);
  }

  /* ---------------- Validasi ---------------- */
  const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
  const USERNAME_RE = /^[a-zA-Z0-9_]{3,20}$/;

  function validateRegistration(d) {
    const errors = {};
    if (!d.name || d.name.trim().length < 3) errors.name = 'Nama lengkap minimal 3 huruf.';
    if (!USERNAME_RE.test(d.username || '')) errors.username = 'Username 3–20 karakter: huruf, angka, atau _.';
    if (!EMAIL_RE.test(d.email || '')) errors.email = 'Format email belum benar.';
    if (!d.password || d.password.length < 6) errors.password = 'Password minimal 6 karakter.';
    else if (!/[A-Za-z]/.test(d.password) || !/\d/.test(d.password)) errors.password = 'Gunakan gabungan huruf dan angka.';
    if (d.password !== d.confirm) errors.confirm = 'Konfirmasi password tidak sama.';
    return errors;
  }

  /* ---------------- Layanan Autentikasi ---------------- */
  const auth = {
    async register(data) {
      const errors = validateRegistration(data);
      const users = local.get(KEY_USERS, {});
      const uname = (data.username || '').toLowerCase();
      const email = (data.email || '').toLowerCase().trim();
      if (!errors.username && users[uname]) errors.username = 'Username sudah dipakai.';
      if (!errors.email && Object.values(users).some(u => u.email === email)) errors.email = 'Email sudah terdaftar.';
      if (Object.keys(errors).length) return { ok: false, errors };

      const salt = randomSalt();
      users[uname] = {
        name: data.name.trim(),
        username: uname,
        email,
        salt,
        passHash: await hashPassword(data.password, salt),
        createdAt: new Date().toISOString(),
      };
      local.set(KEY_USERS, users);
      local.set(KEY_SESSION, { username: uname, at: Date.now() });
      return { ok: true, user: publicUser(users[uname]) };
    },

    async login(identifier, password) {
      const users = local.get(KEY_USERS, {});
      const id = (identifier || '').toLowerCase().trim();
      const user = users[id] || Object.values(users).find(u => u.email === id);
      if (!user) return { ok: false, error: 'Akun tidak ditemukan. Periksa username/email atau daftar dulu.' };
      const hash = await hashPassword(password || '', user.salt);
      if (hash !== user.passHash) return { ok: false, error: 'Password salah. Coba lagi ya!' };
      local.set(KEY_SESSION, { username: user.username, at: Date.now() });
      return { ok: true, user: publicUser(user) };
    },

    logout() { local.remove(KEY_SESSION); },

    currentUser() {
      const s = local.get(KEY_SESSION, null);
      if (!s) return null;
      const u = local.get(KEY_USERS, {})[s.username];
      return u ? publicUser(u) : null;
    },
  };

  function publicUser(u) { return { name: u.name, username: u.username, email: u.email, createdAt: u.createdAt }; }

  /* ---------------- Penyimpanan Progres ---------------- */
  function defaultProgress() {
    return {
      version: 1,
      xp: 0,
      missions: {},       // { "w1-m2": { stars, best, completedAt, plays } }
      worldsDone: {},     // { 1: tanggal }
      badges: {},         // { id: tanggal }
      history: [],        // [{ at, text, xp }]
      daily: { lastDate: null, count: 0, streak: 0 },
      evaluation: { best: null, last: null, passed: false, attempts: 0, passedAt: null },
      seen: { unlockedWorlds: [1], mapPos: 1 },
      stats: { correct: 0, wrong: 0 },
    };
  }

  function defaultSettings() {
    return { music: true, sfx: true, voice: true, musicVolume: 0.35, sfxVolume: 0.7, voiceVolume: 1 };
  }

  const store = {
    loadProgress(username) {
      const p = local.get(KEY_PROGRESS + username, null);
      return Object.assign(defaultProgress(), p || {});
    },
    saveProgress(username, progress) { local.set(KEY_PROGRESS + username, progress); },
    resetProgress(username) { local.set(KEY_PROGRESS + username, defaultProgress()); },
    loadSettings(username) { return Object.assign(defaultSettings(), local.get(KEY_SETTINGS + (username || 'guest'), {})); },
    saveSettings(username, s) { local.set(KEY_SETTINGS + (username || 'guest'), s); },
    defaultProgress,
  };

  root.PA = root.PA || {};
  root.PA.auth = auth;
  root.PA.store = store;
  root.PA._validateRegistration = validateRegistration;
})(window);
