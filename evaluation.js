/* =========================================================
 * PRIME ADVENTURE — Evaluasi Akhir Petualangan & Sertifikat
 * 20 soal, dinilai setelah dikumpulkan; nilai 0–100, KKM 70.
 * ========================================================= */
(function (root) {
  'use strict';
  const PA = root.PA;
  const M = PA.math;
  const { h, btn, clear, esc } = PA.ui;

  function grade(q, ans) {
    if (ans === undefined || ans === null || ans === '') return false;
    if (q.type === 'mcq') return ans === q.answer;
    if (q.type === 'tf') return ans === q.answer;
    if (q.type === 'input') {
      if (q.factorOf) return M.checkFactorization(q.factorOf, String(ans)).correct;
      return Number(String(ans).replace(',', '.').trim()) === q.answer;
    }
    return false;
  }

  function answerText(q, ans, order) {
    if (ans === undefined || ans === null || ans === '') return '<i>tidak dijawab</i>';
    if (q.type === 'mcq') return `${String.fromCharCode(65 + order.indexOf(ans))}. ${q.options[ans]}`;
    if (q.type === 'tf') return ans ? 'Benar' : 'Salah';
    return esc(ans);
  }
  function correctText(q, order) {
    if (q.type === 'mcq') return `${String.fromCharCode(65 + order.indexOf(q.answer))}. ${q.options[q.answer]}`;
    if (q.type === 'tf') return q.answer ? 'Benar' : 'Salah';
    if (q.factorOf) return M.formatPower(q.factorOf) + ' (= ' + M.formatProduct(q.factorOf) + ')';
    return String(q.answer);
  }

  PA.pages.evaluation = {
    render(view) {
      const G = PA.game, p = G.p;
      if (!G.evaluationUnlocked(p)) {
        const left = G.worlds().filter(w => !G.isWorldDone(w, p));
        clear(view).appendChild(h('div.page.center-page', h('div.panel.eval-intro',
          h('div.big-emoji', '🔒'), h('h1', 'Evaluasi Akhir Terkunci'),
          PA.ui.primo({ mood: 'think', size: 'sm', text: 'Taklukkan kelima dunia dulu, lalu gerbang evaluasi akan terbuka!' }),
          h('ul.nice-list', left.map(w => h('li', `${w.icon} ${w.name} — ${G.mainMissions(w).filter(m => G.isMissionDone(m.id, p)).length}/${G.mainMissions(w).length} misi`))),
          btn('🗺️ Ke Peta', () => { location.hash = '#/map'; }, 'primary'))));
        return;
      }
      const e = p.evaluation;
      clear(view).appendChild(h('div.page.center-page', h('div.panel.eval-intro',
        h('div.big-emoji', '🎓'), h('h1', 'Evaluasi Akhir Petualangan'),
        PA.ui.primo({ mood: 'cheer', size: 'sm', speak: true, text: 'Ini ujian terakhir, penjelajah! Kerjakan dengan teliti. Aku percaya kamu bisa!' }),
        h('ul.nice-list',
          h('li', '📝 20 soal: prima & komposit, Saringan Eratosthenes, faktorisasi prima, Teorema Dasar Aritmatika, dan uji primalitas.'),
          h('li', `🎯 Nilai lulus (KKM): ${G.EVAL_PASS_SCORE}. Lulus = mendapat sertifikat digital & +${G.XP.EVAL_PASS} XP.`),
          h('li', '🔁 Kamu boleh berpindah soal sebelum mengumpulkan. Pembahasan muncul setelah dikumpulkan.')),
        e.attempts ? h('p.muted', `Percobaan: ${e.attempts} · Nilai terakhir: ${e.last} · Nilai terbaik: ${e.best}${e.passed ? ' · ✔ Lulus' : ''}`) : null,
        h('div.row-center',
          e.passed ? btn('📜 Lihat Sertifikat', () => showCertificate(), 'gold') : null,
          btn(e.attempts ? 'Mulai Lagi ▶' : 'Mulai Evaluasi ▶', () => runExam(view), 'primary')))));
    },
  };

  function runExam(view) {
    const qs = PA.content.evaluation;
    const answers = new Array(qs.length).fill(undefined);
    const orders = qs.map(q => (q.type === 'mcq' ? M.shuffle(q.options.map((_, i) => i)) : null));
    let i = 0;
    const nav = h('div.exam-nav');
    const card = h('div.task-card.exam-card');
    const counter = h('div.exam-counter');

    clear(view).appendChild(h('div.page.exam-page',
      h('div.page-head', h('h1', '🎓 Evaluasi Akhir'), counter),
      h('div.exam-layout', h('div', card, h('div.slide-nav',
        btn('← Sebelumnya', () => go(i - 1), 'ghost'),
        btn('Berikutnya →', () => go(i + 1), 'primary'))),
      h('aside.panel', h('h3', 'Nomor Soal'), nav, btn('📨 Kumpulkan Jawaban', () => submit(), 'gold block')))));

    const drawNav = () => {
      clear(nav);
      qs.forEach((_, k) => nav.appendChild(h('button.nav-num' + (k === i ? '.current' : '') + (answers[k] !== undefined && answers[k] !== '' ? '.answered' : ''), { type: 'button', onclick: () => go(k) }, String(k + 1))));
      const answered = answers.filter(a => a !== undefined && a !== '').length;
      counter.textContent = `${answered}/${qs.length} terjawab`;
    };

    const go = k => {
      if (k < 0 || k >= qs.length) return;
      i = k;
      const q = qs[i];
      clear(card);
      card.append(h('div.task-top', h('span.task-num', `Soal ${i + 1} dari ${qs.length}`), h('span.chip', q.topic)), h('div.task-q', { html: q.q }));
      const body = h('div.task-body');
      if (q.type === 'mcq') {
        const opts = h('div.options');
        orders[i].forEach((oi, pos) => {
          opts.appendChild(h('button.option' + (answers[i] === oi ? '.selected' : ''), {
            type: 'button', onclick: () => { answers[i] = oi; PA.audio.play('click'); go(i); },
          }, h('span.option-key', String.fromCharCode(65 + pos)), h('span.option-text', { html: q.options[oi] })));
        });
        body.appendChild(opts);
      } else if (q.type === 'tf') {
        body.appendChild(h('div.tf-row',
          [true, false].map(v => h('button.tf-btn.tf-' + v + (answers[i] === v ? '.selected' : ''), { type: 'button', onclick: () => { answers[i] = v; PA.audio.play('click'); go(i); } }, v ? '✔ Benar' : '✖ Salah'))));
      } else {
        const input = h('input.answer-input', { type: 'text', value: answers[i] || '', placeholder: q.factorOf ? 'contoh: 2^2 × 3' : 'Ketik jawabanmu', autocomplete: 'off' });
        input.addEventListener('input', () => { answers[i] = input.value.trim(); drawNav(); });
        input.addEventListener('keydown', ev => { if (ev.key === 'Enter') go(i + 1); });
        body.appendChild(h('div.input-wrap', q.prefix ? h('span.input-prefix', q.prefix) : null, input));
        if (q.factorOf) body.appendChild(h('div.input-helper', ['×', '^2', '^3'].map(s => h('button.mini-key', { type: 'button', onclick: () => { input.value += s === '×' ? ' × ' : s; answers[i] = input.value.trim(); input.focus(); drawNav(); } }, s))));
        setTimeout(() => input.focus({ preventScroll: true }), 30);
      }
      card.appendChild(body);
      card.classList.remove('slide-in'); void card.offsetWidth; card.classList.add('slide-in');
      drawNav();
    };

    const submit = async () => {
      const empty = answers.filter(a => a === undefined || a === '').length;
      const ok = await PA.ui.confirmDialog(empty ? `Masih ada <b>${empty}</b> soal yang belum dijawab. Tetap kumpulkan?` : 'Kumpulkan semua jawaban sekarang?', 'Kumpulkan');
      if (!ok) return;
      const correctness = qs.map((q, k) => grade(q, answers[k]));
      const correct = correctness.filter(Boolean).length;
      const score = Math.round(correct / qs.length * 100);
      const res = PA.game.recordEvaluation(score, correct, qs.length);
      showExamResult(view, { qs, answers, orders, correctness, correct, score, res });
    };

    go(0);
  }

  async function showExamResult(view, d) {
    const G = PA.game;
    const passed = d.score >= G.EVAL_PASS_SCORE;
    PA.audio.play(passed ? 'complete' : 'xp');
    if (passed) PA.ui.confetti(220);
    const review = h('div.review-list', d.qs.map((q, k) => h('div.review-item' + (d.correctness[k] ? '.ok' : '.bad'),
      h('div.review-head', h('span.review-num', String(k + 1)), h('span.chip', q.topic), h('span.review-mark', d.correctness[k] ? '✔ Benar' : '✖ Salah')),
      h('div.review-q', { html: q.q }),
      h('div.review-ans', { html: `Jawabanmu: <b>${answerText(q, d.answers[k], d.orders[k] || [])}</b>` }),
      d.correctness[k] ? null : h('div.review-ans', { html: `Jawaban benar: <b>${correctText(q, d.orders[k] || [])}</b>` }),
      h('div.review-exp', { html: '📘 ' + q.explain }))));

    clear(view).appendChild(h('div.page.exam-result',
      h('div.result-card.wide',
        h('div.result-badge', passed ? '🏆' : '📚'),
        h('h2', passed ? 'Selamat, Kamu LULUS!' : 'Belum Lulus — Ayo Coba Lagi!'),
        h('div.score-ring' + (passed ? '.pass' : ''), { style: { '--pct': d.score } }, h('span', String(d.score))),
        h('div.result-grid',
          h('div.rstat', h('b', String(d.correct)), h('span', 'jawaban benar')),
          h('div.rstat', h('b', String(d.qs.length - d.correct)), h('span', 'jawaban salah')),
          h('div.rstat', h('b', String(d.score)), h('span', 'nilai akhir (0–100)'))),
        h('p.status-line', { html: `Status petualangan: <b>${passed || G.p.evaluation.passed ? '✔ TAMAT — Penjelajah Bilangan Sejati' : 'Belum tamat (KKM ' + G.EVAL_PASS_SCORE + ')'}</b>` }),
        PA.ui.primo({ mood: passed ? 'cheer' : 'happy', size: 'sm', speak: true, text: passed ? 'Kamu berhasil! Sertifikatmu sudah siap!' : 'Tidak apa-apa! Pelajari pembahasannya, lalu coba lagi. Kamu pasti bisa!' }),
        h('div.result-actions',
          G.p.evaluation.passed ? btn('📜 Lihat Sertifikat', () => showCertificate(), 'gold') : null,
          btn('↺ Ulangi Evaluasi', () => runExam(view), 'ghost'),
          btn('🏠 Beranda', () => { location.hash = '#/home'; }, 'primary'))),
      h('section.panel', h('h3', '📘 Pembahasan Setiap Soal'), review)));
    PA.app.refreshTopbar();
    await PA.ui.wait(600);
    await PA.ui.celebrateResult(d.res);
  }

  /* ---------------- Sertifikat digital (Canvas) ---------------- */
  function drawCertificate(canvas, data) {
    const W = canvas.width = 1600, H = canvas.height = 1130;
    const c = canvas.getContext('2d');
    const g = c.createLinearGradient(0, 0, W, H);
    g.addColorStop(0, '#fffdf3'); g.addColorStop(1, '#eef7ff');
    c.fillStyle = g; c.fillRect(0, 0, W, H);
    c.strokeStyle = '#0b2a5b'; c.lineWidth = 18; c.strokeRect(30, 30, W - 60, H - 60);
    c.strokeStyle = '#ffc93c'; c.lineWidth = 6; c.strokeRect(62, 62, W - 124, H - 124);
    // pola bilangan prima di sudut
    c.font = 'bold 30px Arial'; c.fillStyle = 'rgba(30,136,229,.13)';
    M.primesUpTo(60).forEach((pr, k) => { c.fillText(String(pr), 90 + (k % 6) * 52, 130 + Math.floor(k / 6) * 44); c.fillText(String(pr), W - 390 + (k % 6) * 52, H - 230 + Math.floor(k / 6) * 44); });
    c.textAlign = 'center';
    c.fillStyle = '#0b2a5b'; c.font = '900 40px "Baloo 2", Arial'; c.fillText('PRIME ADVENTURE: Misi Penjelajah Bilangan', W / 2, 170);
    c.fillStyle = '#d49b00'; c.font = '900 92px "Baloo 2", Georgia'; c.fillText('SERTIFIKAT', W / 2, 290);
    c.fillStyle = '#0b2a5b'; c.font = '600 34px Arial'; c.fillText('diberikan dengan bangga kepada', W / 2, 370);
    c.fillStyle = '#1565c0'; c.font = '900 76px "Baloo 2", Georgia';
    const name = data.name.length > 32 ? data.name.slice(0, 31) + '…' : data.name;
    c.fillText(name, W / 2, 475);
    c.strokeStyle = '#ffc93c'; c.lineWidth = 4; c.beginPath(); c.moveTo(W / 2 - 420, 505); c.lineTo(W / 2 + 420, 505); c.stroke();
    c.fillStyle = '#0b2a5b'; c.font = '600 32px Arial';
    c.fillText('atas keberhasilan menamatkan petualangan teori bilangan:', W / 2, 575);
    c.font = '500 28px Arial';
    c.fillText('Bilangan Prima & Komposit · Saringan Eratosthenes · Faktorisasi Prima', W / 2, 625);
    c.fillText('Teorema Dasar Aritmatika · Uji Primalitas', W / 2, 665);
    c.font = '800 40px Arial'; c.fillStyle = '#2e9d5b';
    c.fillText(`Nilai Evaluasi Akhir: ${data.score}`, W / 2, 755);
    c.font = '600 28px Arial'; c.fillStyle = '#0b2a5b';
    c.fillText(`Gelar: ${data.rank}  ·  ${data.xp} XP  ·  ${data.stars} ★`, W / 2, 805);
    c.fillText(`Diterbitkan: ${data.date}`, W / 2, 850);
    // medali
    c.save(); c.translate(W / 2, 960);
    c.fillStyle = '#ffc93c'; c.beginPath(); c.arc(0, 0, 70, 0, Math.PI * 2); c.fill();
    c.strokeStyle = '#b8860b'; c.lineWidth = 6; c.stroke();
    c.fillStyle = '#0b2a5b'; c.font = '900 64px Arial'; c.textBaseline = 'middle'; c.fillText('P', 0, 4);
    c.restore();
    c.textAlign = 'left'; c.font = 'italic 24px Arial'; c.fillStyle = '#5b6b84';
    c.fillText('Primo — Pemandu Petualangan', 150, 990);
    c.textAlign = 'right'; c.fillText(`ID: PA-${M.hashString(data.username + data.date).toString(36).toUpperCase()}`, W - 150, 990);
  }

  function showCertificate() {
    const G = PA.game, p = G.p, u = G.session.user;
    const canvas = h('canvas.cert-canvas');
    drawCertificate(canvas, {
      name: u.name, username: u.username, score: p.evaluation.passedScore || p.evaluation.best,
      rank: G.rankFor(p.xp).title, xp: p.xp, stars: G.totalStars(p),
      date: new Date(p.evaluation.passedAt || Date.now()).toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' }),
    });
    const download = () => {
      const a = h('a', { href: canvas.toDataURL('image/png'), download: `sertifikat-prime-adventure-${u.username}.png` });
      document.body.appendChild(a); a.click(); a.remove();
      PA.ui.toast('Sertifikat diunduh!', 'ok');
    };
    const print = () => {
      const w = root.open('', '_blank');
      if (!w) { PA.ui.toast('Pop-up diblokir. Gunakan tombol Unduh.', 'warn'); return; }
      w.document.write(`<title>Sertifikat</title><style>@page{size:landscape;margin:0}body{margin:0}img{width:100%}</style><img src="${canvas.toDataURL('image/png')}" onload="print()">`);
      w.document.close();
    };
    PA.ui.modal(h('div.cert-wrap', canvas), {
      title: '📜 Sertifikat Digital', cls: 'modal-wide',
      buttons: [{ label: 'Tutup', value: 'close', cls: 'ghost' }, { label: '🖨️ Cetak', value: 'print', cls: 'primary' }, { label: '⬇ Unduh PNG', value: 'dl', cls: 'gold' }],
    }).then(v => { if (v === 'dl') download(); if (v === 'print') print(); });
  }

  PA.showCertificate = showCertificate;
  PA.evalGrade = grade;
})(window);
