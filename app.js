/* =========================================================
 * PRIME ADVENTURE — Aplikasi Utama & Router (hash-based)
 * Rute:
 *   #/login  #/register  #/home  #/map  #/world/:id
 *   #/mission/:id  #/daily  #/eval  #/profile
 * ========================================================= */
(function (root) {
  'use strict';
  const PA = root.PA;
  const { h, clear } = PA.ui;

  const ROUTES = [
    { re: /^\/login$/, page: 'auth', params: () => ({ mode: 'login' }), public: true },
    { re: /^\/register$/, page: 'auth', params: () => ({ mode: 'register' }), public: true },
    { re: /^\/home$/, page: 'home', nav: 'home' },
    { re: /^\/map$/, page: 'map', nav: 'map' },
    { re: /^\/world\/(\d+)$/, page: 'world', params: m => ({ id: Number(m[1]) }), nav: 'map' },
    { re: /^\/mission\/([\w-]+)$/, page: 'mission', params: m => ({ id: m[1] }), nav: 'map' },
    { re: /^\/daily$/, page: 'daily', nav: 'home' },
    { re: /^\/eval$/, page: 'evaluation', nav: 'eval' },
    { re: /^\/profile$/, page: 'profile', nav: 'profile' },
  ];

  const NAV = [
    { id: 'home', href: '#/home', icon: '🏠', label: 'Beranda' },
    { id: 'map', href: '#/map', icon: '🗺️', label: 'Peta' },
    { id: 'eval', href: '#/eval', icon: '🎓', label: 'Evaluasi' },
    { id: 'profile', href: '#/profile', icon: '👤', label: 'Profil' },
  ];

  const app = {
    view: null, topbar: null, bottomnav: null,

    init() {
      this.view = document.getElementById('view');
      this.topbar = document.getElementById('topbar');
      this.bottomnav = document.getElementById('bottomnav');
      const user = PA.auth.currentUser();
      if (user) PA.game.start(user);
      else PA.audio.configure(PA.store.loadSettings('guest'));

      // Kebijakan autoplay: audio dinyalakan setelah interaksi pertama.
      const unlock = () => { PA.audio.unlock(); };
      document.addEventListener('pointerdown', unlock, { once: true });
      document.addEventListener('keydown', unlock, { once: true });

      root.addEventListener('hashchange', () => this.route());
      let lastW = root.innerWidth;
      root.addEventListener('resize', () => {
        // Peta menggunakan tata letak berbeda untuk layar sempit
        if (location.hash === '#/map' && (lastW < 720) !== (root.innerWidth < 720)) this.route();
        lastW = root.innerWidth;
      });
      this.route();
      document.getElementById('boot').remove();
    },

    route() {
      PA.audio.stopVoice();
      const path = (location.hash || '').replace(/^#/, '') || '/home';
      const r = ROUTES.find(x => x.re.test(path));
      const logged = !!(PA.game.session);
      if (!r) { location.hash = logged ? '#/home' : '#/login'; return; }
      if (!r.public && !logged) { location.hash = '#/login'; return; }
      if (r.public && logged) { location.hash = '#/home'; return; }
      const m = path.match(r.re);
      document.body.classList.toggle('is-auth', !!r.public);
      this.renderChrome(r.nav);
      this.view.classList.remove('page-enter'); void this.view.offsetWidth; this.view.classList.add('page-enter');
      try {
        PA.pages[r.page].render(this.view, r.params ? r.params(m) : {});
      } catch (err) {
        console.error(err);
        clear(this.view).appendChild(h('div.page.center-page', h('div.panel', h('h2', 'Ups, terjadi kesalahan'), h('p', String(err.message)), h('a.btn.primary', { href: '#/home' }, 'Kembali ke Beranda'))));
      }
      root.scrollTo(0, 0);
    },

    renderChrome(active) {
      if (!PA.game.session) { clear(this.topbar); clear(this.bottomnav); return; }
      this.activeNav = active;
      this.refreshTopbar();
      clear(this.bottomnav).append(...NAV.map(n => h('a.bn-item' + (n.id === active ? '.active' : ''), { href: n.href }, h('span.bn-icon', n.icon), h('span', n.label))));
    },

    refreshTopbar() {
      if (!PA.game.session) return;
      const G = PA.game, p = G.p, rank = G.rankFor(p.xp), s = G.session.settings;
      clear(this.topbar).append(
        h('a.brand', { href: '#/home', 'aria-label': 'Beranda Prime Adventure' },
          h('span.brand-logo', { html: PA.ui.primoSVG('happy') }),
          h('span.brand-text', h('b', 'PRIME'), ' ADVENTURE')),
        h('nav.top-nav', NAV.map(n => h('a.tn-item' + (n.id === this.activeNav ? '.active' : ''), { href: n.href }, n.icon + ' ' + n.label))),
        h('div.top-stats',
          h('span.ts-pill', { title: rank.title }, `${rank.icon} Lv ${rank.level}`),
          h('span.ts-pill.xp', `⚡ ${p.xp}`),
          h('span.ts-pill.star', `⭐ ${G.totalStars(p)}`),
          h('button.icon-btn', {
            type: 'button', title: s.music ? 'Matikan musik' : 'Nyalakan musik', 'aria-label': 'Musik',
            onclick: () => { PA.audio.unlock(); G.saveSettings({ music: !s.music }); this.refreshTopbar(); },
          }, s.music ? '🎵' : '🔇'),
          h('button.icon-btn', { type: 'button', title: 'Pengaturan', 'aria-label': 'Pengaturan', onclick: () => { PA.audio.play('click'); PA.openSettings(); } }, '⚙️')));
    },

    onLogin(user, isNew) {
      PA.game.start(user);
      PA.audio.unlock();
      PA.audio.play('unlock');
      PA.ui.toast(isNew ? `🎉 Selamat datang, ${PA.ui.esc(user.name)}! Akunmu berhasil dibuat.` : `👋 Selamat datang kembali, ${PA.ui.esc(user.name)}!`, 'ok');
      location.hash = '#/home';
    },

    async logout() {
      const ok = await PA.ui.confirmDialog('Keluar dari akun? Progresmu sudah tersimpan otomatis.', 'Keluar');
      if (!ok) return;
      PA.audio.stopVoice();
      PA.auth.logout();
      PA.game.end();
      PA.ui.toast('Sampai jumpa lagi, penjelajah! 👋', 'info');
      location.hash = '#/login';
    },
  };

  PA.app = app;
  document.addEventListener('DOMContentLoaded', () => app.init());
})(window);
