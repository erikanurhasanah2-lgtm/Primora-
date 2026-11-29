/* =========================================================
 * PRIME ADVENTURE — Sistem Game
 * XP, tingkatan pemain, bintang, lencana, buka-kunci dunia,
 * tantangan harian, riwayat permainan, dan evaluasi.
 * ========================================================= */
(function (root) {
  'use strict';
  const PA = root.PA;

  const XP = {
    CORRECT: 10,          // per jawaban benar (pertama kali menyelesaikan misi)
    MISSION_BONUS: 20,    // bonus menyelesaikan misi
    PER_STAR: 10,         // per bintang
    LESSON: 30,           // menyelesaikan materi
    WORLD_BONUS: 100,     // bonus menyelesaikan satu dunia
    DAILY: 50,            // tantangan harian
    EVAL_PASS: 200,       // lulus evaluasi akhir
  };

  const RANKS = [
    { level: 1, title: 'Penjelajah Angka', min: 0, icon: '🧭' },
    { level: 2, title: 'Pemburu Bilangan Prima', min: 400, icon: '🏹' },
    { level: 3, title: 'Ahli Faktorisasi', min: 1000, icon: '🌳' },
    { level: 4, title: 'Master Saringan', min: 1800, icon: '🔮' },
    { level: 5, title: 'Penjaga Kerajaan Bilangan', min: 2800, icon: '👑' },
  ];

  const BADGES = [
    { id: 'first_step', icon: '👣', name: 'Langkah Pertama', desc: 'Menyelesaikan misi pertama.', check: p => Object.keys(p.missions).length >= 1 },
    { id: 'world1', icon: '🌲', name: 'Pemburu Prima', desc: 'Menaklukkan Hutan Bilangan Prima.', check: p => !!p.worldsDone[1] },
    { id: 'world2', icon: '🕳️', name: 'Penyaring Gua', desc: 'Menaklukkan Gua Saringan Eratosthenes.', check: p => !!p.worldsDone[2] },
    { id: 'world3', icon: '🌳', name: 'Arsitek Pohon Faktor', desc: 'Menaklukkan Lembah Faktorisasi.', check: p => !!p.worldsDone[3] },
    { id: 'world4', icon: '🏰', name: 'Pemecah Kode Kerajaan', desc: 'Menaklukkan Kerajaan Teori Dasar Aritmatika.', check: p => !!p.worldsDone[4] },
    { id: 'world5', icon: '🗼', name: 'Penguasa Menara', desc: 'Menaklukkan Menara Uji Primalitas.', check: p => !!p.worldsDone[5] },
    { id: 'perfect', icon: '🌟', name: 'Sempurna!', desc: 'Mendapat 3 bintang pada sebuah misi.', check: p => Object.values(p.missions).some(m => m.stars === 3) },
    { id: 'star30', icon: '✨', name: 'Pengumpul Bintang', desc: 'Mengumpulkan 30 bintang.', check: p => game.totalStars(p) >= 30 },
    { id: 'daily1', icon: '📅', name: 'Rajin Berlatih', desc: 'Menyelesaikan tantangan harian.', check: p => p.daily.count >= 1 },
    { id: 'daily3', icon: '🔥', name: 'Semangat Membara', desc: 'Tantangan harian 3 hari berturut-turut.', check: p => p.daily.streak >= 3 },
    { id: 'xp1000', icon: '💎', name: 'Kolektor XP', desc: 'Mengumpulkan 1000 XP.', check: p => p.xp >= 1000 },
    { id: 'eval_pass', icon: '🎓', name: 'Lulus Petualangan', desc: 'Lulus evaluasi akhir.', check: p => p.evaluation.passed },
    { id: 'eval_100', icon: '🏆', name: 'Nilai Sempurna', desc: 'Mendapat nilai 100 di evaluasi akhir.', check: p => p.evaluation.best === 100 },
  ];

  const EVAL_PASS_SCORE = 70;

  const game = {
    XP, RANKS, BADGES, EVAL_PASS_SCORE,
    session: null, // { user, progress, settings }

    start(user) {
      const progress = PA.store.loadProgress(user.username);
      const settings = PA.store.loadSettings(user.username);
      this.session = { user, progress, settings };
      PA.audio.configure(settings);
    },
    end() { this.session = null; },
    get p() { return this.session && this.session.progress; },
    save() { if (this.session) PA.store.saveProgress(this.session.user.username, this.session.progress); },
    saveSettings(s) {
      this.session.settings = Object.assign(this.session.settings, s);
      PA.store.saveSettings(this.session.user.username, this.session.settings);
      PA.audio.configure(this.session.settings);
    },

    /* --------------- Tingkatan --------------- */
    rankFor(xp) {
      let idx = 0;
      RANKS.forEach((r, i) => { if (xp >= r.min) idx = i; });
      const cur = RANKS[idx], next = RANKS[idx + 1] || null;
      const pct = next ? Math.min(100, ((xp - cur.min) / (next.min - cur.min)) * 100) : 100;
      return Object.assign({}, cur, { next, pct, index: idx });
    },

    /* --------------- Dunia & Misi --------------- */
    worlds() { return PA.content.worlds; },
    world(id) { return PA.content.worlds.find(w => w.id === Number(id)); },
    findMission(missionId) {
      for (const w of this.worlds()) {
        const idx = w.missions.findIndex(m => m.id === missionId);
        if (idx >= 0) return { world: w, mission: w.missions[idx], index: idx };
      }
      return null;
    },
    missionRecord(id, p) { return (p || this.p).missions[id] || null; },
    isMissionDone(id, p) { return !!this.missionRecord(id, p); },
    /** Misi utama wajib diselesaikan; misi tambahan (side) bersifat opsional. */
    mainMissions(world) { return world.missions.filter(m => !m.side); },
    isWorldDone(world, p) { return this.mainMissions(world).every(m => this.isMissionDone(m.id, p)); },
    isWorldUnlocked(worldId, p) {
      if (Number(worldId) === 1) return true;
      const prev = this.world(Number(worldId) - 1);
      return !!prev && this.isWorldDone(prev, p);
    },
    isMissionUnlocked(world, index, p) {
      if (!this.isWorldUnlocked(world.id, p)) return false;
      const m = world.missions[index];
      if (m.side) return this.isMissionDone(world.missions[0].id, p); // terbuka setelah materi dibaca
      const prevMain = world.missions.slice(0, index).filter(x => !x.side).pop();
      return !prevMain || this.isMissionDone(prevMain.id, p);
    },
    worldStars(world, p) { return world.missions.reduce((s, m) => s + ((this.missionRecord(m.id, p) || {}).stars || 0), 0); },
    totalStars(p) { return Object.values((p || this.p).missions).reduce((s, m) => s + (m.stars || 0), 0); },
    maxStars() { return this.worlds().reduce((s, w) => s + w.missions.length * 3, 0); },
    totalMissions() { return this.worlds().reduce((s, w) => s + this.mainMissions(w).length, 0); },
    allWorldsDone(p) { return this.worlds().every(w => this.isWorldDone(w, p)); },
    currentWorldId(p) {
      const w = this.worlds().find(x => !this.isWorldDone(x, p));
      return w ? w.id : 6; // 6 = evaluasi akhir
    },
    /** Persentase progres petualangan: misi utama + evaluasi akhir. */
    overallProgress(p) {
      p = p || this.p;
      const done = this.worlds().reduce((s, w) => s + this.mainMissions(w).filter(m => this.isMissionDone(m.id, p)).length, 0);
      const total = this.totalMissions() + 1; // +1 evaluasi
      return Math.round(((done + (p.evaluation.passed ? 1 : 0)) / total) * 100);
    },
    /** Misi utama berikutnya yang harus dikerjakan. */
    nextMission(p) {
      p = p || this.p;
      for (const w of this.worlds()) {
        const idx = w.missions.findIndex(m => !m.side && !this.isMissionDone(m.id, p));
        if (idx >= 0) return { world: w, mission: w.missions[idx], index: idx };
      }
      return null;
    },

    /* --------------- XP & Riwayat --------------- */
    addXP(amount, reason) {
      const p = this.p;
      const before = this.rankFor(p.xp);
      p.xp += amount;
      const after = this.rankFor(p.xp);
      if (reason) this.addHistory(reason, amount);
      return after.level > before.level ? after : null;
    },
    addHistory(text, xp) {
      this.p.history.unshift({ at: new Date().toISOString(), text, xp: xp || 0 });
      this.p.history = this.p.history.slice(0, 60);
    },

    /** Mengembalikan daftar lencana yang BARU diperoleh. */
    checkBadges() {
      const p = this.p, fresh = [];
      BADGES.forEach(b => {
        if (!p.badges[b.id] && b.check(p)) { p.badges[b.id] = new Date().toISOString(); fresh.push(b); }
      });
      return fresh;
    },

    /**
     * Mencatat misi selesai.
     * result = { stars (1–3), correct, total, isLesson }
     * XP penuh hanya diberikan saat pertama kali menyelesaikan misi.
     * Mengulang misi hanya menambah XP bila bintang bertambah.
     */
    completeMission(missionId, result) {
      const p = this.p;
      const found = this.findMission(missionId);
      const prev = p.missions[missionId];
      const stars = Math.max(1, Math.min(3, result.stars));
      let xp = 0;
      const wasWorldDone = this.isWorldDone(found.world, p);

      if (!prev) {
        xp = result.isLesson ? XP.LESSON : result.correct * XP.CORRECT + XP.MISSION_BONUS + stars * XP.PER_STAR;
        p.missions[missionId] = { stars, best: result.score || 0, completedAt: new Date().toISOString(), plays: 1 };
      } else {
        const gained = Math.max(0, stars - prev.stars);
        xp = gained * XP.PER_STAR;
        prev.stars = Math.max(prev.stars, stars);
        prev.best = Math.max(prev.best || 0, result.score || 0);
        prev.plays = (prev.plays || 1) + 1;
      }
      p.stats.correct += result.correct || 0;
      p.stats.wrong += result.wrong || 0;

      let levelUp = this.addXP(xp, `${found.world.short}: ${found.mission.title} (${'★'.repeat(stars)})`);
      let worldCompleted = null;
      if (!wasWorldDone && this.isWorldDone(found.world, p)) {
        p.worldsDone[found.world.id] = new Date().toISOString();
        const lu = this.addXP(XP.WORLD_BONUS, `Bonus menaklukkan ${found.world.name}`);
        levelUp = lu || levelUp;
        xp += XP.WORLD_BONUS;
        worldCompleted = found.world;
      }
      const newBadges = this.checkBadges();
      this.save();
      return { xp, stars, prevStars: prev ? prev.stars : 0, firstTime: !prev, levelUp, worldCompleted, newBadges };
    },

    /* --------------- Tantangan Harian --------------- */
    todayKey() {
      const d = new Date();
      return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
    },
    dailyDone() { return this.p.daily.lastDate === this.todayKey(); },
    completeDaily(correct, total) {
      const p = this.p, today = this.todayKey();
      if (p.daily.lastDate === today) return { xp: 0, already: true, newBadges: [] };
      const y = new Date(); y.setDate(y.getDate() - 1);
      const yKey = `${y.getFullYear()}-${String(y.getMonth() + 1).padStart(2, '0')}-${String(y.getDate()).padStart(2, '0')}`;
      p.daily.streak = p.daily.lastDate === yKey ? p.daily.streak + 1 : 1;
      p.daily.lastDate = today;
      p.daily.count += 1;
      const xp = Math.round(XP.DAILY * (0.5 + 0.5 * correct / total));
      const levelUp = this.addXP(xp, `Tantangan harian (${correct}/${total} benar)`);
      const newBadges = this.checkBadges();
      this.save();
      return { xp, levelUp, newBadges, streak: p.daily.streak };
    },

    /* --------------- Evaluasi Akhir --------------- */
    evaluationUnlocked(p) { return this.allWorldsDone(p); },
    recordEvaluation(score, correct, total) {
      const e = this.p.evaluation;
      const firstPass = !e.passed && score >= EVAL_PASS_SCORE;
      e.attempts += 1;
      e.last = score;
      e.best = e.best === null ? score : Math.max(e.best, score);
      let levelUp = null, xp = 0;
      if (firstPass) {
        e.passed = true; e.passedAt = new Date().toISOString(); e.passedScore = score;
        xp = XP.EVAL_PASS;
        levelUp = this.addXP(xp, `Lulus evaluasi akhir (nilai ${score})`);
      } else {
        this.addHistory(`Evaluasi akhir: nilai ${score} (${correct}/${total} benar)`, 0);
      }
      const newBadges = this.checkBadges();
      this.save();
      return { xp, levelUp, newBadges, passed: score >= EVAL_PASS_SCORE };
    },

    resetProgress() {
      PA.store.resetProgress(this.session.user.username);
      this.session.progress = PA.store.loadProgress(this.session.user.username);
    },
  };

  PA.game = game;
})(window);
