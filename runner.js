/* =========================================================
 * PRIME ADVENTURE — Pelaksana Misi
 *  - runTasks  : menjalankan rangkaian soal (misi & tantangan harian)
 *  - runLesson : menampilkan materi berbentuk slide bersama Primo
 * Sistem nyawa: 3 hati. Jika habis, Primo mengisi ulang (tidak gagal),
 * hanya bintang maksimal menjadi 2.
 * ========================================================= */
(function (root) {
  'use strict';
  const PA = root.PA;
  const { h, btn, clear, wait } = PA.ui;

  const MAX_HEARTS = 3;

  function starsFor(score, revived) {
    let s = score >= 0.85 ? 3 : score >= 0.5 ? 2 : 1;
    if (revived) s = Math.min(2, s);
    return s;
  }

  /**
   * cfg = { title, icon, color, tasks, backHref, backLabel, intro, onDone(summary) → Promise<result>, nextHref() }
   */
  function runTasks(view, cfg) {
    const state = { i: 0, hearts: MAX_HEARTS, revived: false, results: [], mistakesTotal: 0, xpShown: 0 };
    const total = cfg.tasks.length;

    const heartsEl = h('div.hearts', { 'aria-label': 'Nyawa' });
    const xpEl = h('div.xp-pill', '+0 XP');
    const dots = h('div.progress-dots', cfg.tasks.map(() => h('span.pdot')));
    const primo = PA.ui.primo({ mood: 'happy', text: cfg.intro || `Misi: <b>${cfg.title}</b>. Ayo mulai!`, size: 'sm', speak: true });
    const card = h('div.task-card');
    const feedback = h('div.feedback', { 'aria-live': 'polite' });

    const header = h('div.mission-header',
      h('a.back-link', { href: cfg.backHref }, '← ' + (cfg.backLabel || 'Kembali')),
      h('div.mission-title', h('span.mission-icon', cfg.icon || '🎯'), h('span', cfg.title)),
      h('div.mission-stats', dots, heartsEl, xpEl));

    clear(view).appendChild(h('div.mission-page', { style: { '--wc': cfg.color || '#1e88e5' } },
      header, h('div.mission-body', h('aside.mission-guide', primo), h('section.mission-main', card, feedback))));

    const drawHearts = (broken) => {
      clear(heartsEl);
      for (let k = 0; k < MAX_HEARTS; k++) {
        heartsEl.appendChild(h('span.heart' + (k < state.hearts ? '' : '.lost') + (broken && k === state.hearts ? '.breaking' : ''), '❤'));
      }
    };
    drawHearts();

    const updDots = () => {
      Array.from(dots.children).forEach((d, k) => {
        d.className = 'pdot' + (k === state.i ? ' current' : '') + (state.results[k] ? (state.results[k].value >= 1 ? ' ok' : state.results[k].correct ? ' half' : ' bad') : '');
      });
    };

    let taskState, handle;

    const loseHeart = async () => {
      state.hearts = Math.max(0, state.hearts - 1);
      drawHearts(true);
      if (state.hearts === 0) {
        await wait(400);
        state.revived = true;
        await PA.ui.modal(h('div.center',
          PA.ui.primo({ mood: 'happy', size: 'sm', text: 'Nyawamu habis, tapi jangan khawatir! Primo isi ulang nyawamu. Belajar itu butuh latihan! 💪', speak: true }),
          h('p.muted.small', 'Kamu tetap bisa menyelesaikan misi ini. Bintang maksimal untuk percobaan ini menjadi 2 ★★.')),
        { title: '❤ Nyawa Diisi Ulang!', buttons: [{ label: 'Lanjut Belajar', value: true, cls: 'primary' }] });
        state.hearts = MAX_HEARTS;
        drawHearts();
      }
    };

    const showFeedback = (kind, title, bodyHTML, buttons) => {
      clear(feedback);
      feedback.className = 'feedback show fb-' + kind;
      PA.ui.add(feedback, h('div.fb-title', { html: title }), bodyHTML ? h('div.fb-body', { html: bodyHTML }) : null,
        buttons && buttons.length ? h('div.fb-actions', buttons) : null);
      if (kind !== 'warn') feedback.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    };
    const hideFeedback = () => { feedback.className = 'feedback'; clear(feedback); };

    const record = (value, correct) => {
      state.results[state.i] = { value, correct };
      if (correct && cfg.xpPreview !== false) {
        state.xpShown += PA.game.XP.CORRECT;
        xpEl.textContent = `+${state.xpShown} XP`;
        xpEl.classList.remove('bump'); void xpEl.offsetWidth; xpEl.classList.add('bump');
        PA.ui.floatXP(`+${PA.game.XP.CORRECT} XP`, xpEl);
        setTimeout(() => PA.audio.play('xp'), 350);
      }
      updDots();
    };

    const nextBtn = () => btn(state.i + 1 < total ? 'Lanjut ➜' : 'Lihat Hasil 🏁', () => { state.i++; showTask(); }, 'primary');

    const ctx = {
      answer(ok, detail) {
        if (taskState.locked) return;
        const task = cfg.tasks[state.i];
        if (ok) {
          taskState.locked = true;
          card.classList.add('locked');
          record(taskState.mistakes === 0 ? 1 : 0.5, true);
          PA.audio.play('correct');
          const cheer = PA.ui.cheer();
          primo.say(cheer, 'cheer');
          showFeedback('ok', '✔ ' + cheer, [detail, task.explain].filter(Boolean).join('<br>'), [nextBtn()]);
        } else {
          taskState.mistakes++; state.mistakesTotal++;
          PA.audio.play('wrong');
          card.classList.remove('shake'); void card.offsetWidth; card.classList.add('shake');
          const enc = PA.ui.encourage();
          primo.say(enc, 'sad');
          showFeedback('bad', '✖ Belum tepat', [detail, task.hint ? '💡 <b>Petunjuk:</b> ' + task.hint : ''].filter(Boolean).join('<br>'), [
            btn('↺ Coba Lagi', () => { hideFeedback(); card.classList.remove('locked'); if (handle && handle.retry) handle.retry(); else renderTask(); }, 'primary'),
            btn('📘 Lihat Pembahasan', () => reveal(), 'ghost'),
          ]);
          card.classList.add('locked');
          loseHeart();
        }
      },
      mistake(detail) {
        if (taskState.locked) return;
        taskState.mistakes++; state.mistakesTotal++;
        PA.audio.play('wrong');
        primo.setMood('sad');
        const task = cfg.tasks[state.i];
        const extra = taskState.mistakes >= 3 ? [btn('📘 Lihat Pembahasan & Lewati', () => reveal(), 'ghost small')] : [];
        showFeedback('warn', '✖ Ups, belum tepat', detail + (task.hint ? '<br>💡 ' + task.hint : ''), extra);
        loseHeart();
      },
      finish(detail) {
        if (taskState.locked) return;
        taskState.locked = true;
        card.classList.add('locked');
        const m = taskState.mistakes;
        record(m === 0 ? 1 : m <= 2 ? 0.6 : 0.3, true);
        PA.audio.play('correct');
        const cheer = m === 0 ? 'Sempurna, tanpa kesalahan! 🌟' : PA.ui.cheer();
        primo.say(cheer, 'cheer');
        showFeedback('ok', '✔ ' + cheer, [detail, cfg.tasks[state.i].explain].filter(Boolean).join('<br>'), [nextBtn()]);
      },
      hint(text, mood, speak) { primo.say(text, mood || 'think', speak === true); },
    };

    const reveal = () => {
      taskState.locked = true;
      card.classList.add('locked');
      record(0, false);
      if (handle && handle.reveal) handle.reveal();
      primo.say('Tidak apa-apa! Pelajari pembahasannya, ya.', 'happy');
      showFeedback('info', '📘 Pembahasan', cfg.tasks[state.i].explain || '', [nextBtn()]);
    };

    const renderTask = () => {
      const task = cfg.tasks[state.i];
      taskState = { mistakes: taskState ? taskState.mistakes : 0, locked: false };
      card.classList.remove('locked');
      clear(card);
      const body = h('div.task-body');
      card.append(
        h('div.task-top', h('span.task-num', `Soal ${state.i + 1} dari ${total}`), PA.ui.difficultyChip(task.difficulty)),
        h('div.task-q', { html: task.q }),
        body);
      const impl = PA.tasks[task.type];
      if (!impl) { body.textContent = 'Jenis soal tidak dikenal: ' + task.type; return; }
      handle = impl.render(body, task, ctx) || {};
    };

    const showTask = () => {
      hideFeedback();
      if (state.i >= total) { finishAll(); return; }
      taskState = null;
      updDots();
      renderTask();
      card.classList.remove('slide-in'); void card.offsetWidth; card.classList.add('slide-in');
      if (state.i > 0) primo.say(['Soal berikutnya!', 'Ayo lanjut!', 'Kamu pasti bisa!', 'Fokus, penjelajah!'][state.i % 4], 'happy', false);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    const finishAll = async () => {
      const values = state.results.map(r => (r ? r.value : 0));
      const score = values.reduce((a, b) => a + b, 0) / total;
      const stars = starsFor(score, state.revived);
      const correct = state.results.filter(r => r && r.correct).length;
      const summary = { stars, score: Math.round(score * 100), correct, total, wrong: state.mistakesTotal, revived: state.revived };
      const result = cfg.onDone ? await cfg.onDone(summary) : { xp: 0 };
      showResults(view, cfg, summary, result);
    };

    showTask();
  }

  async function showResults(view, cfg, s, res) {
    PA.audio.play('complete');
    PA.ui.confetti(s.stars === 3 ? 180 : 90);
    const starsBox = h('div.result-stars');
    const xpBig = h('div.result-xp', '+0 XP');
    const primo = PA.ui.primo({
      mood: 'cheer', size: 'sm', speak: true,
      text: s.stars === 3 ? 'Luar biasa! Tiga bintang untukmu!' : s.stars === 2 ? 'Bagus sekali! Ulangi misi ini untuk mengejar tiga bintang!' : 'Misi selesai! Terus berlatih, kamu makin hebat!',
    });
    const actions = h('div.result-actions');
    if (cfg.retry !== false) actions.appendChild(btn(cfg.isLesson ? '↺ Baca Lagi' : '↺ Ulangi Misi', () => PA.app.route(), 'ghost'));
    actions.appendChild(btn(cfg.backLabel ? '← ' + cfg.backLabel : '← Kembali', () => { location.hash = cfg.backHref; }, 'ghost'));
    const next = cfg.nextHref && cfg.nextHref();
    if (next) actions.appendChild(btn(next.label + ' ➜', () => { location.hash = next.href; }, 'primary'));

    clear(view).appendChild(h('div.result-page', { style: { '--wc': cfg.color || '#1e88e5' } },
      h('div.result-card',
        h('div.result-badge', cfg.icon || '🎯'),
        h('h2', cfg.doneTitle || 'Misi Selesai!'),
        h('p.muted', cfg.title),
        starsBox, xpBig,
        cfg.isLesson
          ? h('div.result-grid', h('div.rstat', h('b', String(s.total)), h('span', 'slide dipelajari')))
          : h('div.result-grid',
            h('div.rstat', h('b', `${s.correct}/${s.total}`), h('span', 'soal berhasil')),
            h('div.rstat', h('b', String(s.wrong)), h('span', 'kesalahan')),
            h('div.rstat', h('b', s.score + '%'), h('span', 'ketepatan'))),
        res && res.note ? h('p.result-note', { html: res.note }) : null,
        primo, actions)));

    await PA.ui.animateStars(starsBox, s.stars);
    // Hitung XP naik
    const target = (res && res.xp) || 0;
    for (let v = 0; v <= target; v += Math.max(1, Math.ceil(target / 25))) { xpBig.textContent = `+${v} XP`; await wait(30); }
    xpBig.textContent = `+${target} XP`;
    if (target) PA.audio.play('xp');
    PA.app.refreshTopbar();
    await wait(400);
    if (res) await PA.ui.celebrateResult(res);
  }

  /* ================= Materi (slide) ================= */
  function runLesson(view, cfg) {
    const slides = cfg.slides;
    let i = 0;
    const primo = PA.ui.primo({ mood: 'happy', text: '', size: 'sm' });
    const content = h('div.slide-content');
    const bar = h('div.lesson-bar', h('div.lesson-bar-fill'));
    const counter = h('span.slide-counter');
    const prev = btn('← Sebelumnya', () => go(i - 1), 'ghost');
    const next = btn('Berikutnya →', () => go(i + 1), 'primary');
    const replay = h('button.icon-btn', { type: 'button', title: 'Dengarkan Primo lagi', 'aria-label': 'Dengarkan lagi', onclick: () => PA.audio.speak(slides[i].primo) }, '🔊');

    clear(view).appendChild(h('div.mission-page.lesson-page', { style: { '--wc': cfg.color } },
      h('div.mission-header',
        h('a.back-link', { href: cfg.backHref }, '← ' + cfg.backLabel),
        h('div.mission-title', h('span.mission-icon', '📖'), h('span', cfg.title)),
        h('div.mission-stats', counter, replay)),
      bar,
      h('div.mission-body', h('aside.mission-guide', primo), h('section.mission-main', h('div.task-card.slide-card', content), h('div.slide-nav', prev, next))),
    ));

    const go = k => {
      if (k < 0) return;
      if (k >= slides.length) { finish(); return; }
      i = k;
      const s = slides[i];
      clear(content);
      content.append(h('h2.slide-title', s.title), h('div.slide-html', { html: s.html }));
      if (s.widget && PA.widgets[s.widget.name]) {
        const holder = h('div.slide-widget');
        content.appendChild(holder);
        PA.widgets[s.widget.name](holder, s.widget.opts || {});
      }
      content.classList.remove('slide-in'); void content.offsetWidth; content.classList.add('slide-in');
      primo.say(s.primo, i === slides.length - 1 ? 'cheer' : (i % 3 === 1 ? 'think' : 'happy'), true);
      bar.firstChild.style.width = ((i + 1) / slides.length * 100) + '%';
      counter.textContent = `${i + 1} / ${slides.length}`;
      prev.disabled = i === 0;
      next.textContent = i === slides.length - 1 ? 'Selesai Belajar ✔' : 'Berikutnya →';
      next.classList.toggle('success', i === slides.length - 1);
      PA.audio.play('pop');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    const finish = async () => {
      PA.audio.stopVoice();
      const result = await cfg.onDone({ stars: 3, score: 100, correct: 0, total: 0, wrong: 0, isLesson: true });
      showResults(view, Object.assign({}, cfg, { doneTitle: 'Materi Selesai!', icon: '📖', isLesson: true }), { stars: 3, score: 100, correct: slides.length, total: slides.length, wrong: 0 }, result);
    };

    go(0);
  }

  PA.runner = { runTasks, runLesson, starsFor };
})(window);
