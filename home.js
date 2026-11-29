/* =========================================================
 * PRIME ADVENTURE — Dashboard Utama
 * ========================================================= */
(function (root) {
  'use strict';
  const PA = root.PA;
  const { h, btn, clear } = PA.ui;

  function greeting() {
    const hr = new Date().getHours();
    return hr < 11 ? 'Selamat pagi' : hr < 15 ? 'Selamat siang' : hr < 18 ? 'Selamat sore' : 'Selamat malam';
  }

  PA.pages.home = {
    render(view) {
      const G = PA.game, p = G.p, user = G.session.user;
      const rank = G.rankFor(p.xp);
      const next = G.nextMission(p);
      const stars = G.totalStars(p), maxStars = G.maxStars();
      const progress = G.overallProgress(p);
      const firstName = user.name.split(' ')[0];

      let primoText;
      if (!Object.keys(p.missions).length) primoText = `${greeting()}, <b>${firstName}</b>! Aku Primo, pemandu petualanganmu. Ayo mulai menjelajahi dunia bilangan!`;
      else if (next) primoText = `${greeting()}, <b>${firstName}</b>! Misi berikutnya: <b>${next.mission.title}</b> di ${next.world.name}.`;
      else if (!p.evaluation.passed) primoText = `Hebat, <b>${firstName}</b>! Semua dunia sudah kamu taklukkan. Saatnya Evaluasi Akhir!`;
      else primoText = `Selamat, <b>${firstName}</b>! Kamu sudah menamatkan petualangan. Coba kejar bintang sempurna di semua misi!`;

      const startBtn = next
        ? btn(Object.keys(p.missions).length ? '▶ Lanjutkan Petualangan' : '▶ Mulai Petualangan', () => { location.hash = '#/mission/' + next.mission.id; }, 'gold big')
        : btn('🎓 Evaluasi Akhir', () => { location.hash = '#/eval'; }, 'gold big');

      const statCard = (icon, label, value, extra, cls) => h('div.stat-card' + (cls ? '.' + cls : ''), h('div.stat-icon', icon), h('div.stat-info', h('div.stat-label', label), h('div.stat-value', { html: value }), extra || null));

      const worldCards = G.worlds().map(w => {
        const unlocked = G.isWorldUnlocked(w.id, p), done = G.isWorldDone(w, p);
        const mains = G.mainMissions(w), doneCount = mains.filter(m => G.isMissionDone(m.id, p)).length;
        return h('a.world-mini' + (unlocked ? '' : '.locked') + (done ? '.done' : ''), { href: unlocked ? '#/world/' + w.id : '#/map', style: { '--wc': w.color } },
          h('div.wm-icon', unlocked ? w.icon : '🔒'),
          h('div.wm-info', h('div.wm-name', w.name), h('div.wm-bar', h('div.wm-fill', { style: { width: (doneCount / mains.length * 100) + '%' } })),
            h('div.wm-meta', `${doneCount}/${mains.length} misi · ${G.worldStars(w, p)}★`)),
          done ? h('div.wm-check', '✔') : null);
      });

      const earned = G.BADGES.filter(b => p.badges[b.id]);
      const dailyDone = G.dailyDone();

      clear(view).appendChild(h('div.page.home-page',
        h('section.hero-card',
          h('div.hero-primo', PA.ui.primo({ mood: 'happy', text: primoText, size: 'lg' })),
          h('div.hero-side',
            h('div.hero-name', user.name),
            h('div.hero-rank', `${rank.icon} Level ${rank.level} · ${rank.title}`),
            h('div.xp-bar', h('div.xp-fill', { style: { width: rank.pct + '%' } })),
            h('div.xp-caption', rank.next ? `${p.xp} XP · ${rank.next.min - p.xp} XP lagi menuju ${rank.next.title}` : `${p.xp} XP · Level tertinggi!`),
            startBtn)),

        h('section.stat-grid',
          statCard(rank.icon, 'Level Pemain', `${rank.level} <small>${rank.title}</small>`),
          statCard('⚡', 'Total XP', String(p.xp)),
          statCard('⭐', 'Bintang', `${stars} <small>/ ${maxStars}</small>`),
          statCard('🧭', 'Progres Petualangan', progress + '%', h('div.mini-bar', h('div', { style: { width: progress + '%' } })))),

        h('div.home-grid',
          h('section.panel',
            h('div.panel-head', h('h3', '🗺️ Dunia Petualangan'), h('a.link', { href: '#/map' }, 'Buka Peta →')),
            h('div.world-mini-list', worldCards,
              h('a.world-mini.eval' + (G.evaluationUnlocked(p) ? '' : '.locked') + (p.evaluation.passed ? '.done' : ''), { href: '#/eval', style: { '--wc': '#ffc93c' } },
                h('div.wm-icon', G.evaluationUnlocked(p) ? '🎓' : '🔒'),
                h('div.wm-info', h('div.wm-name', 'Evaluasi Akhir Petualangan'), h('div.wm-meta', p.evaluation.best !== null ? `Nilai terbaik: ${p.evaluation.best}` : 'Terbuka setelah 5 dunia selesai')),
                p.evaluation.passed ? h('div.wm-check', '✔') : null))),

          h('div.home-side',
            h('section.panel.daily-card' + (dailyDone ? '.done' : ''),
              h('div.panel-head', h('h3', '📅 Tantangan Harian')),
              h('p', dailyDone ? 'Tantangan hari ini sudah selesai! Kembali besok untuk soal baru.' : '5 soal campuran yang berganti setiap hari. Dapatkan hingga +50 XP!'),
              h('div.daily-meta', `🔥 Beruntun: ${p.daily.streak} hari · Total: ${p.daily.count}`),
              btn(dailyDone ? 'Latihan Lagi (tanpa XP)' : 'Mulai Tantangan ⚡', () => { location.hash = '#/daily'; }, dailyDone ? 'ghost' : 'primary')),

            h('section.panel',
              h('div.panel-head', h('h3', '🏅 Lencana'), h('a.link', { href: '#/profile' }, 'Semua →')),
              earned.length
                ? h('div.badge-row', earned.slice(-6).reverse().map(b => h('div.badge-pill', { title: b.desc }, h('span', b.icon), b.name)))
                : h('p.muted', 'Belum ada lencana. Selesaikan misi pertamamu untuk mendapat lencana "Langkah Pertama"!'),
              h('div.badge-count', `${earned.length} / ${G.BADGES.length} lencana`))))));
    },
  };
})(window);
