/* =========================================================
 * PRIME ADVENTURE — Halaman Misi & Tantangan Harian
 * ========================================================= */
(function (root) {
  'use strict';
  const PA = root.PA;
  const { h, btn, clear } = PA.ui;

  PA.pages.mission = {
    render(view, params) {
      const G = PA.game, p = G.p;
      const found = G.findMission(params.id);
      if (!found) { location.hash = '#/map'; return; }
      const { world, mission, index } = found;
      if (!G.isMissionUnlocked(world, index, p)) {
        PA.ui.toast('🔒 Misi ini masih terkunci. Selesaikan misi sebelumnya dulu.', 'warn');
        location.hash = G.isWorldUnlocked(world.id, p) ? '#/world/' + world.id : '#/map';
        return;
      }
      const firstTime = !G.isMissionDone(mission.id, p);

      const nextHref = () => {
        const idx = world.missions.findIndex((m, i) => i > index && !m.side && !G.isMissionDone(m.id) && G.isMissionUnlocked(world, i));
        if (idx >= 0) return { label: 'Misi Berikutnya', href: '#/mission/' + world.missions[idx].id };
        if (G.isWorldDone(world)) return world.id < 5 ? { label: 'Ke Peta (dunia baru!)', href: '#/map' } : { label: 'Evaluasi Akhir', href: '#/eval' };
        return null;
      };

      const cfg = {
        title: mission.title, icon: mission.icon, color: world.color,
        backHref: '#/world/' + world.id, backLabel: world.short,
        xpPreview: firstTime,
        nextHref,
        onDone: async summary => G.completeMission(mission.id, summary),
      };

      if (mission.kind === 'lesson') {
        PA.runner.runLesson(view, Object.assign(cfg, { slides: mission.slides }));
      } else {
        PA.runner.runTasks(view, Object.assign(cfg, {
          tasks: mission.tasks,
          intro: `Misi <b>${mission.title}</b> — ${mission.tasks.length} soal. ${firstTime ? 'Kumpulkan XP dan bintang!' : 'Ayo kejar bintang lebih banyak!'}`,
        }));
      }
    },
  };

  PA.pages.daily = {
    render(view) {
      const G = PA.game;
      const today = G.todayKey();
      const already = G.dailyDone();
      const start = () => {
        PA.runner.runTasks(view, {
          title: 'Tantangan Harian', icon: '📅', color: '#ff9f43',
          backHref: '#/home', backLabel: 'Beranda',
          xpPreview: false,
          tasks: PA.content.dailyTasks(today),
          intro: 'Tantangan harian! Lima soal campuran untuk melatih ingatanmu.',
          nextHref: () => ({ label: 'Ke Beranda', href: '#/home' }),
          retry: false,
          onDone: async s => {
            if (already) return { xp: 0, note: 'Latihan tambahan — XP harian sudah diambil hari ini.' };
            const r = G.completeDaily(s.correct, s.total);
            return Object.assign(r, { note: `🔥 Beruntun ${r.streak} hari!` });
          },
        });
      };
      clear(view).appendChild(h('div.page.center-page',
        h('div.panel.daily-intro',
          h('div.big-emoji', '📅'),
          h('h1', 'Tantangan Harian'),
          h('p', `Soal untuk tanggal ${new Date().toLocaleDateString('id-ID', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}`),
          PA.ui.primo({ mood: 'happy', size: 'sm', text: already ? 'Kamu sudah menyelesaikan tantangan hari ini. Mau latihan lagi? (tanpa XP)' : 'Ada 5 soal: prima, faktor, saringan, faktorisasi, dan uji primalitas. Siap?' }),
          h('div.row-center', btn('← Beranda', () => { location.hash = '#/home'; }, 'ghost'), btn(already ? 'Latihan Lagi' : 'Mulai! ⚡', start, 'primary')))));
    },
  };
})(window);
