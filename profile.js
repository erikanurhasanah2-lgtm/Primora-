/* =========================================================
 * PRIME ADVENTURE — Profil Pemain & Pengaturan Audio
 * ========================================================= */
(function (root) {
  'use strict';
  const PA = root.PA;
  const { h, btn, clear, fmtDate } = PA.ui;

  PA.pages.profile = {
    render(view) {
      const G = PA.game, p = G.p, u = G.session.user;
      const rank = G.rankFor(p.xp);
      const worldsDone = G.worlds().filter(w => G.isWorldDone(w, p));
      const e = p.evaluation;

      const stat = (label, value) => h('div.pstat', h('b', { html: value }), h('span', label));

      clear(view).appendChild(h('div.page.profile-page',
        h('section.profile-head',
          h('div.profile-avatar', { html: PA.ui.primoSVG('cheer') }),
          h('div.profile-id',
            h('h1', u.name), h('div.muted', '@' + u.username + ' · bergabung ' + fmtDate(u.createdAt)),
            h('div.hero-rank', `${rank.icon} Level ${rank.level} · ${rank.title}`),
            h('div.xp-bar', h('div.xp-fill', { style: { width: rank.pct + '%' } })),
            h('div.xp-caption', rank.next ? `${p.xp} / ${rank.next.min} XP menuju ${rank.next.title}` : `${p.xp} XP — level tertinggi!`)),
          h('div.profile-actions',
            btn('⚙️ Pengaturan', () => openSettings(), 'ghost'),
            btn('🚪 Keluar', () => PA.app.logout(), 'primary'))),

        h('section.pstat-grid',
          stat('Total XP', String(p.xp)),
          stat('Bintang', `${G.totalStars(p)}<small>/${G.maxStars()}</small>`),
          stat('Dunia selesai', `${worldsDone.length}<small>/5</small>`),
          stat('Lencana', `${Object.keys(p.badges).length}<small>/${G.BADGES.length}</small>`),
          stat('Nilai evaluasi', e.best === null ? '–' : `${e.best}${e.passed ? ' ✔' : ''}`),
          stat('Jawaban benar', String(p.stats.correct))),

        h('div.profile-grid',
          h('section.panel',
            h('h3', '🌍 Dunia Petualangan'),
            h('div.world-status-list', G.worlds().map(w => {
              const done = G.isWorldDone(w, p), unlocked = G.isWorldUnlocked(w.id, p);
              return h('div.world-status' + (done ? '.done' : unlocked ? '' : '.locked'), { style: { '--wc': w.color } },
                h('span.ws-icon', unlocked ? w.icon : '🔒'), h('span.ws-name', w.name),
                h('span.ws-stars', `${G.worldStars(w, p)}/${w.missions.length * 3} ★`),
                h('span.ws-state', done ? '✔ Selesai ' + fmtDate(p.worldsDone[w.id]).split(',')[0] : unlocked ? 'Sedang dijelajahi' : 'Terkunci'));
            }),
            h('div.world-status' + (e.passed ? '.done' : ''), { style: { '--wc': '#ffc93c' } },
              h('span.ws-icon', '🎓'), h('span.ws-name', 'Evaluasi Akhir'),
              h('span.ws-stars', e.best === null ? '–' : `Terbaik ${e.best}`),
              h('span.ws-state', e.passed ? '✔ Lulus' : `${e.attempts} percobaan`))),
            e.passed ? btn('📜 Lihat Sertifikat', () => PA.showCertificate(), 'gold') : null),

          h('section.panel',
            h('h3', '🏅 Lencana Pencapaian'),
            h('div.badge-grid', G.BADGES.map(b => h('div.badge' + (p.badges[b.id] ? '.earned' : '.locked-badge'), { title: b.desc },
              h('div.badge-icon', p.badges[b.id] ? b.icon : '🔒'), h('div.badge-name', b.name), h('div.badge-desc', b.desc)))))),

        h('section.panel',
          h('h3', '📜 Riwayat Permainan'),
          p.history.length
            ? h('ul.history-list', p.history.slice(0, 30).map(it => h('li', h('span.hist-date', fmtDate(it.at)), h('span.hist-text', it.text), it.xp ? h('span.hist-xp', '+' + it.xp + ' XP') : null)))
            : h('p.muted', 'Belum ada riwayat. Ayo mulai petualangan!')),

        h('section.panel.danger-zone',
          h('h3', '⚠️ Zona Bahaya'),
          h('p.muted', 'Reset progres akan menghapus XP, bintang, lencana, riwayat, dan nilai evaluasi. Akun tetap ada.'),
          btn('🗑️ Reset Progres', async () => {
            const ok = await PA.ui.confirmDialog('Yakin ingin <b>menghapus seluruh progres</b>? Tindakan ini <b>tidak dapat dibatalkan</b>.', 'Ya, reset progres', true);
            if (!ok) return;
            G.resetProgress();
            PA.ui.toast('Progres telah direset. Petualangan dimulai dari awal!', 'info');
            PA.app.refreshTopbar();
            PA.app.route();
          }, 'danger'))));
    },
  };

  /* ---------------- Pengaturan audio ---------------- */
  function openSettings() {
    const G = PA.game;
    const s = Object.assign({}, G.session.settings);
    const apply = () => G.saveSettings(s);

    const toggle = (key, label, icon) => {
      const input = h('input', { type: 'checkbox', role: 'switch' });
      input.checked = !!s[key];
      input.addEventListener('change', () => {
        s[key] = input.checked;
        PA.audio.unlock();
        apply();
        if (key === 'sfx' && s.sfx) PA.audio.play('correct');
        if (key === 'voice' && s.voice) PA.audio.speak('Halo, aku Primo!');
        PA.app.refreshTopbar();
      });
      return h('label.setting-row', h('span.setting-label', icon + ' ' + label), h('span.switch', input, h('span.slider')));
    };
    const slider = (key, label, onPreview) => {
      const out = h('span.vol-out', Math.round(s[key] * 100) + '%');
      const input = h('input.vol', { type: 'range', min: 0, max: 100, value: Math.round(s[key] * 100), 'aria-label': label });
      input.addEventListener('input', () => { s[key] = Number(input.value) / 100; out.textContent = input.value + '%'; apply(); });
      input.addEventListener('change', () => onPreview && onPreview());
      return h('div.setting-row', h('span.setting-label', label), input, out);
    };

    const body = h('div.settings',
      toggle('music', 'Musik latar', '🎵'),
      slider('musicVolume', 'Volume musik'),
      toggle('sfx', 'Efek suara', '🔔'),
      slider('sfxVolume', 'Volume efek suara', () => PA.audio.play('star')),
      toggle('voice', 'Suara Primo', '🗣️'),
      slider('voiceVolume', 'Volume suara Primo', () => PA.audio.speak('Volume suaraku segini.')),
      PA.audio.voiceAvailable() ? null : h('p.muted.small', 'Peramban ini tidak mendukung suara Primo (Web Speech API).'),
      h('div.row-center', btn('🔊 Tes Semua Suara', () => { PA.audio.unlock(); PA.audio.play('levelup'); setTimeout(() => PA.audio.speak('Semangat belajar, penjelajah!'), 900); }, 'ghost')));
    PA.ui.modal(body, { title: '⚙️ Pengaturan Audio', buttons: [{ label: 'Selesai', value: true, cls: 'primary' }] });
  }

  PA.openSettings = openSettings;
})(window);
