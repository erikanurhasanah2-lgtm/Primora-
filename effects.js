/* =========================================================
 * PRIME ADVENTURE — Efek Visual
 * Toast, modal, konfeti, animasi XP/bintang, naik level, lencana.
 * ========================================================= */
(function (root) {
  'use strict';
  const PA = root.PA;
  const { h, wait } = PA.ui;

  /* ---------------- Toast ---------------- */
  function toast(msg, type, ms) {
    let box = document.getElementById('toasts');
    if (!box) { box = h('div#toasts'); document.body.appendChild(box); }
    const t = h('div.toast.toast-' + (type || 'info'), { html: msg });
    box.appendChild(t);
    setTimeout(() => t.classList.add('out'), ms || 2600);
    setTimeout(() => t.remove(), (ms || 2600) + 400);
  }

  /* ---------------- Modal ---------------- */
  function modal(content, opts) {
    opts = opts || {};
    return new Promise(resolve => {
      const overlay = h('div.modal-overlay');
      const box = h('div.modal' + (opts.cls ? '.' + opts.cls : ''), { role: 'dialog', 'aria-modal': 'true' });
      const close = val => {
        overlay.classList.add('closing');
        document.removeEventListener('keydown', onKey);
        setTimeout(() => overlay.remove(), 220);
        resolve(val);
      };
      const onKey = e => { if (e.key === 'Escape' && opts.dismissible !== false) close(null); };
      if (opts.title) box.appendChild(h('h2.modal-title', { html: opts.title }));
      box.appendChild(content instanceof Node ? content : h('div', { html: content }));
      const actions = h('div.modal-actions');
      (opts.buttons || [{ label: 'Tutup', value: true, cls: 'primary' }]).forEach(b => {
        actions.appendChild(PA.ui.btn(b.label, () => close(b.value), b.cls));
      });
      box.appendChild(actions);
      overlay.appendChild(box);
      overlay.addEventListener('click', e => { if (e.target === overlay && opts.dismissible !== false) close(null); });
      document.addEventListener('keydown', onKey);
      document.body.appendChild(overlay);
      const first = actions.querySelector('button');
      if (first) first.focus();
      box.closeModal = close;
      if (opts.onOpen) opts.onOpen(box, close);
    });
  }

  function confirmDialog(message, okLabel, danger) {
    return modal(h('p', { html: message }), {
      title: 'Konfirmasi',
      buttons: [{ label: 'Batal', value: false, cls: 'ghost' }, { label: okLabel || 'Ya', value: true, cls: danger ? 'danger' : 'primary' }],
    });
  }

  /* ---------------- Konfeti ---------------- */
  function confetti(amount) {
    const canvas = h('canvas.confetti-canvas');
    document.body.appendChild(canvas);
    const ctx = canvas.getContext('2d');
    const W = canvas.width = root.innerWidth, H = canvas.height = root.innerHeight;
    const colors = ['#ffc93c', '#4fc3f7', '#2ecc71', '#ff7b7b', '#ffffff', '#1e88e5', '#ffd166'];
    const parts = Array.from({ length: amount || 140 }, () => ({
      x: W / 2 + (Math.random() - .5) * W * .3, y: H * .35,
      vx: (Math.random() - .5) * 14, vy: -Math.random() * 14 - 4,
      s: 5 + Math.random() * 7, r: Math.random() * 6, vr: (Math.random() - .5) * .3,
      c: colors[Math.floor(Math.random() * colors.length)], shape: Math.random() < .3 ? 'star' : 'rect',
    }));
    const start = performance.now();
    function star(x, y, r) {
      ctx.beginPath();
      for (let i = 0; i < 10; i++) {
        const a = Math.PI / 5 * i - Math.PI / 2, rr = i % 2 ? r / 2.2 : r;
        ctx.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr);
      }
      ctx.closePath(); ctx.fill();
    }
    (function frame(now) {
      const t = now - start;
      ctx.clearRect(0, 0, W, H);
      parts.forEach(p => {
        p.vy += 0.32; p.vx *= 0.99; p.x += p.vx; p.y += p.vy; p.r += p.vr;
        ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.r); ctx.fillStyle = p.c;
        ctx.globalAlpha = Math.max(0, 1 - t / 3200);
        if (p.shape === 'star') star(0, 0, p.s); else ctx.fillRect(-p.s / 2, -p.s / 4, p.s, p.s / 2);
        ctx.restore();
      });
      if (t < 3200) requestAnimationFrame(frame); else canvas.remove();
    })(start);
  }

  /* ---------------- XP melayang ---------------- */
  function floatXP(text, anchor) {
    const r = anchor ? anchor.getBoundingClientRect() : { left: root.innerWidth / 2, top: root.innerHeight / 2, width: 0 };
    const el = h('div.float-xp', text);
    el.style.left = (r.left + r.width / 2) + 'px';
    el.style.top = r.top + 'px';
    document.body.appendChild(el);
    setTimeout(() => el.remove(), 1300);
  }

  /* ---------------- Bintang ---------------- */
  async function animateStars(container, stars) {
    const row = h('div.star-row');
    container.appendChild(row);
    const els = [1, 2, 3].map(i => { const s = h('span.big-star', '★'); row.appendChild(s); return s; });
    for (let i = 0; i < 3; i++) {
      await wait(380);
      if (i < stars) { els[i].classList.add('earned'); PA.audio.play('star'); }
      else els[i].classList.add('empty');
    }
  }

  /* ---------------- Naik level ---------------- */
  function levelUp(rank) {
    PA.audio.play('levelup');
    confetti(180);
    const body = h('div.levelup',
      h('div.levelup-burst', rank.icon),
      h('div.levelup-level', 'LEVEL ' + rank.level),
      h('div.levelup-title', rank.title),
      PA.ui.primo({ mood: 'cheer', text: `Selamat! Kamu naik level menjadi <b>${rank.title}</b>!`, size: 'sm' }));
    PA.audio.speak(`Selamat! Kamu naik level menjadi ${rank.title}!`);
    return modal(body, { cls: 'modal-celebrate', buttons: [{ label: 'Lanjutkan Petualangan!', value: true, cls: 'gold' }] });
  }

  function badgeAward(badges) {
    if (!badges.length) return Promise.resolve();
    PA.audio.play('star');
    const body = h('div.badge-award',
      h('p.center', badges.length > 1 ? 'Kamu mendapatkan lencana baru!' : 'Kamu mendapatkan lencana baru!'),
      h('div.badge-grid', badges.map(b => h('div.badge.earned.shine', h('div.badge-icon', b.icon), h('div.badge-name', b.name), h('div.badge-desc', b.desc)))));
    return modal(body, { title: '🏅 Lencana Baru!', cls: 'modal-celebrate', buttons: [{ label: 'Keren!', value: true, cls: 'gold' }] });
  }

  async function worldComplete(world) {
    PA.audio.play('complete');
    confetti(220);
    const body = h('div.world-complete',
      h('div.world-complete-icon', world.icon),
      h('h3', world.name + ' ditaklukkan!'),
      h('p', `Bonus +${PA.game.XP.WORLD_BONUS} XP! ${world.id < 5 ? 'Pintu dunia berikutnya kini terbuka.' : 'Evaluasi Akhir Petualangan kini terbuka!'}`),
      PA.ui.primo({ mood: 'cheer', size: 'sm', text: world.id < 5 ? 'Ayo kita lanjutkan ke dunia berikutnya!' : 'Kamu siap untuk ujian terakhir!' }));
    PA.audio.speak(`${world.name} berhasil ditaklukkan! Hebat!`);
    await modal(body, { cls: 'modal-celebrate', buttons: [{ label: 'Hore!', value: true, cls: 'gold' }] });
  }

  /** Menampilkan rangkaian hadiah setelah misi/hal lain. */
  async function celebrateResult(res) {
    if (res.worldCompleted) await worldComplete(res.worldCompleted);
    if (res.levelUp) await levelUp(res.levelUp);
    if (res.newBadges && res.newBadges.length) await badgeAward(res.newBadges);
  }

  Object.assign(PA.ui, { toast, modal, confirmDialog, confetti, floatXP, animateStars, levelUp, badgeAward, worldComplete, celebrateResult });
})(window);
