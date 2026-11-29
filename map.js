/* =========================================================
 * PRIME ADVENTURE — Peta Petualangan & Halaman Dunia
 * Primo berjalan di peta menuju dunia aktif; pintu dunia baru
 * terbuka dengan animasi saat pertama kali tersedia.
 * ========================================================= */
(function (root) {
  'use strict';
  const PA = root.PA;
  const { h, btn, clear, wait } = PA.ui;

  // Posisi node (persen) untuk layar lebar & sempit
  const POS_WIDE = { 1: [10, 74], 2: [28, 36], 3: [47, 70], 4: [64, 30], 5: [80, 66], 6: [92, 22] };
  const POS_NARROW = { 1: [26, 86], 2: [72, 73], 3: [28, 58], 4: [72, 43], 5: [28, 28], 6: [70, 13] };

  /** Kurva halus melewati semua titik (Catmull-Rom → Bézier). */
  function smoothPath(pts) {
    let d = `M ${pts[0][0]} ${pts[0][1]}`;
    for (let i = 0; i < pts.length - 1; i++) {
      const p0 = pts[i - 1] || pts[i], p1 = pts[i], p2 = pts[i + 1], p3 = pts[i + 2] || p2;
      const c1 = [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6];
      const c2 = [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6];
      d += ` C ${c1[0]} ${c1[1]}, ${c2[0]} ${c2[1]}, ${p2[0]} ${p2[1]}`;
    }
    return d;
  }

  PA.pages.map = {
    render(view) {
      const G = PA.game, p = G.p;
      const narrow = root.innerWidth < 720;
      const POS = narrow ? POS_NARROW : POS_WIDE;
      const current = G.currentWorldId(p);
      const ids = [1, 2, 3, 4, 5, 6];
      const pts = ids.map(i => POS[i]);
      const doneUpTo = Math.max(1, current);

      const svg = `<svg class="map-path" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
        <path d="${smoothPath(pts)}" class="path-bg"/>
        <path d="${smoothPath(pts.slice(0, doneUpTo))}" class="path-done"/>
      </svg>`;

      const map = h('div.adventure-map' + (narrow ? '.narrow' : ''), { html: svg });
      // dekorasi
      const deco = narrow
        ? [['☁️', 8, 4], ['🌲', 6, 74], ['🌲', 88, 88], ['🪨', 50, 52], ['🌳', 90, 60], ['⛰️', 8, 44], ['☁️', 84, 30], ['🌸', 50, 86]]
        : [['☁️', 20, 8], ['☁️', 70, 6], ['🌲', 4, 52], ['🌲', 18, 90], ['🌳', 38, 88], ['🪨', 36, 56], ['⛰️', 56, 44], ['🌸', 72, 84], ['🌲', 94, 86], ['🦜', 48, 14]];
      deco.forEach(([e, x, y], k) => map.appendChild(h('span.map-deco', { style: { left: x + '%', top: y + '%', animationDelay: (k * 0.4) + 's' } }, e)));

      const seen = p.seen.unlockedWorlds || [1];
      const newlyUnlocked = [];

      G.worlds().forEach(w => {
        const unlocked = G.isWorldUnlocked(w.id, p), done = G.isWorldDone(w, p);
        if (unlocked && !seen.includes(w.id)) newlyUnlocked.push(w.id);
        const [x, y] = POS[w.id];
        const node = h('a.map-node' + (unlocked ? '' : '.locked') + (done ? '.done' : '') + (w.id === current ? '.current' : ''), {
          href: unlocked ? '#/world/' + w.id : null, style: { left: x + '%', top: y + '%', '--wc': w.color }, dataset: { world: w.id },
          'aria-label': w.name + (unlocked ? '' : ' (terkunci)'),
          onclick: e => { if (!unlocked) { e.preventDefault(); PA.audio.play('wrong'); PA.ui.toast(`🔒 Selesaikan ${G.world(w.id - 1).name} dulu untuk membuka dunia ini.`, 'warn'); } else PA.audio.play('click'); },
        },
          h('div.node-door', h('div.door-l'), h('div.door-r'), h('div.node-icon', w.icon)),
          h('div.node-label', h('b', `Dunia ${w.id}`), h('span', w.name), unlocked ? h('span.node-stars', `${G.worldStars(w, p)} / ${w.missions.length * 3} ★`) : h('span.node-stars', '🔒 Terkunci')));
        if (unlocked && !newlyUnlocked.includes(w.id)) node.classList.add('open');
        map.appendChild(node);
      });

      // Evaluasi akhir
      const evalOpen = G.evaluationUnlocked(p);
      const [ex, ey] = POS[6];
      map.appendChild(h('a.map-node.final' + (evalOpen ? '.open' : '.locked') + (p.evaluation.passed ? '.done' : ''), {
        href: '#/eval', style: { left: ex + '%', top: ey + '%', '--wc': '#ffc93c' },
      }, h('div.node-door', h('div.door-l'), h('div.door-r'), h('div.node-icon', '🎓')),
      h('div.node-label', h('b', 'Final'), h('span', 'Evaluasi Akhir'), h('span.node-stars', p.evaluation.passed ? `Lulus · ${p.evaluation.best}` : evalOpen ? 'Terbuka!' : '🔒 Terkunci'))));

      // Primo berjalan
      const fromId = Math.min(6, p.seen.mapPos || 1);
      const toId = Math.min(6, current);
      const token = h('div.map-primo', { html: PA.ui.primoSVG('happy') });
      const place = id => { token.style.left = POS[id][0] + '%'; token.style.top = POS[id][1] + '%'; };
      place(fromId);
      map.appendChild(token);

      const totalDone = G.worlds().filter(w => G.isWorldDone(w, p)).length;
      const legend = h('div.map-legend', `🌍 ${totalDone}/5 dunia ditaklukkan · ⭐ ${G.totalStars(p)}/${G.maxStars()} bintang`);
      const guide = PA.ui.primo({ mood: 'happy', size: 'sm', text: current <= 5 ? `Kita sekarang menuju <b>${G.world(current).name}</b>. Ketuk dunianya untuk masuk!` : 'Semua dunia sudah ditaklukkan! Gerbang Evaluasi Akhir terbuka!' });

      clear(view).appendChild(h('div.page.map-page', h('div.page-head', h('h1', '🗺️ Peta Petualangan'), legend), map, h('div.map-guide', guide)));

      // Animasi
      (async () => {
        if (fromId !== toId) {
          await wait(500);
          token.classList.add('walking');
          // berjalan melewati setiap node di antaranya
          const step = toId > fromId ? 1 : -1;
          for (let id = fromId + step; step > 0 ? id <= toId : id >= toId; id += step) {
            place(id);
            await wait(900);
          }
          token.classList.remove('walking');
        }
        for (const id of newlyUnlocked) {
          const node = map.querySelector(`.map-node[data-world="${id}"]`);
          if (!node) continue;
          await wait(300);
          node.classList.add('open', 'unlocking');
          PA.audio.play('door');
          PA.ui.toast(`🚪 ${G.world(id).name} terbuka!`, 'ok');
          seen.push(id);
        }
        p.seen.unlockedWorlds = seen;
        p.seen.mapPos = toId;
        G.save();
      })();
    },
  };

  /* ================= Halaman Dunia ================= */
  PA.pages.world = {
    render(view, params) {
      const G = PA.game, p = G.p;
      const w = G.world(params.id);
      if (!w) { location.hash = '#/map'; return; }
      if (!G.isWorldUnlocked(w.id, p)) { PA.ui.toast('🔒 Dunia ini masih terkunci.', 'warn'); location.hash = '#/map'; return; }
      const done = G.isWorldDone(w, p);
      const mains = G.mainMissions(w);
      const doneCount = mains.filter(m => G.isMissionDone(m.id, p)).length;
      const next = w.missions.find((m, i) => !m.side && !G.isMissionDone(m.id, p) && G.isMissionUnlocked(w, i, p));

      const list = h('div.mission-trail');
      w.missions.forEach((m, i) => {
        const unlocked = G.isMissionUnlocked(w, i, p);
        const rec = G.missionRecord(m.id, p);
        const starsTxt = rec ? '★'.repeat(rec.stars) + '☆'.repeat(3 - rec.stars) : '☆☆☆';
        const types = m.kind === 'lesson' ? 'Materi' : [...new Set(m.tasks.map(t => TYPE_NAMES[t.type] || t.type))].join(' · ');
        list.appendChild(h('a.mission-node' + (unlocked ? '' : '.locked') + (rec ? '.done' : '') + (m === next ? '.next' : '') + (m.side ? '.side' : ''), {
          href: unlocked ? '#/mission/' + m.id : null,
          onclick: e => { if (!unlocked) { e.preventDefault(); PA.audio.play('wrong'); PA.ui.toast(m.side ? 'Misi tambahan terbuka setelah kamu membaca materi.' : '🔒 Selesaikan misi sebelumnya dulu.', 'warn'); } },
          style: { animationDelay: (i * 70) + 'ms' },
        },
          h('div.mn-circle', unlocked ? m.icon : '🔒'),
          h('div.mn-info',
            h('div.mn-title', m.side ? h('span.side-tag', 'Misi Tambahan') : null, m.title.replace(/^Misi Tambahan: /, '')),
            h('div.mn-meta', m.kind === 'lesson' ? '📖 ' + m.slides.length + ' slide' : `🎯 ${m.tasks.length} soal · ${types}`)),
          h('div.mn-stars' + (rec ? '.got' : ''), starsTxt),
          m === next ? h('div.mn-go', 'MAIN ▶') : null));
      });

      clear(view).appendChild(h('div.page.world-page', { style: { '--wc': w.color } },
        h('section.world-banner',
          h('div.wb-icon', w.icon),
          h('div.wb-info', h('div.wb-kicker', `Dunia ${w.id}`), h('h1', w.name), h('p', w.desc),
            h('div.wb-progress', h('div.wb-bar', h('div', { style: { width: (doneCount / mains.length * 100) + '%' } })), h('span', `${doneCount}/${mains.length} misi utama · ${G.worldStars(w, p)}/${w.missions.length * 3} ★`))),
          done ? h('div.wb-done', '🏆 Ditaklukkan!') : null),
        h('div.world-layout',
          h('div', list),
          h('aside.world-side',
            PA.ui.primo({ mood: done ? 'cheer' : 'happy', size: 'sm', text: done ? `Dunia ini sudah kamu taklukkan! Coba kejar 3 bintang di setiap misi atau mainkan misi tambahan.` : next ? `Misi berikutnya: <b>${next.title}</b>. Ayo!` : 'Pilih misi untuk dimainkan.' }),
            next ? btn('▶ Mainkan Misi Berikutnya', () => { location.hash = '#/mission/' + next.id; }, 'gold block') : null,
            btn('🗺️ Kembali ke Peta', () => { location.hash = '#/map'; }, 'ghost block')))));
    },
  };

  const TYPE_NAMES = {
    mcq: 'Pilihan ganda', tf: 'Benar/Salah', input: 'Isian', selectSet: 'Pilih bilangan', sortBins: 'Drag & drop',
    sieveGame: 'Menyaring', sieveSim: 'Simulasi', factorTree: 'Pohon faktor', division: 'Pembagian berulang',
    exponentBuilder: 'Susun pangkat', secretCode: 'Kode rahasia', primalityTest: 'Uji primalitas',
  };
  PA.TYPE_NAMES = TYPE_NAMES;
})(window);
