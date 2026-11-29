/* =========================================================
 * PRIME ADVENTURE — Halaman Masuk & Daftar
 * ========================================================= */
(function (root) {
  'use strict';
  const PA = root.PA;
  const { h, btn, clear } = PA.ui;

  function field(label, input, id) {
    const err = h('div.field-error', { id: id + '-err' });
    return { wrap: h('div.field', h('label', { for: id }, label), input, err), err };
  }

  function passwordInput(id, placeholder, autocomplete) {
    const input = h('input', { id, type: 'password', placeholder, autocomplete, required: true });
    const toggle = h('button.pw-toggle', {
      type: 'button', 'aria-label': 'Tampilkan password', title: 'Tampilkan/sembunyikan password',
      onclick: () => {
        const show = input.type === 'password';
        input.type = show ? 'text' : 'password';
        toggle.textContent = show ? '🙈' : '👁';
        toggle.setAttribute('aria-label', show ? 'Sembunyikan password' : 'Tampilkan password');
      },
    }, '👁');
    const wrap = h('div.pw-wrap', input, toggle);
    wrap.input = input;
    return wrap;
  }

  PA.pages.auth = {
    render(view, params) {
      const mode = params.mode === 'register' ? 'register' : 'login';
      const primo = PA.ui.primo({
        mood: mode === 'login' ? 'happy' : 'cheer',
        text: mode === 'login' ? 'Halo, penjelajah! Masuk dulu yuk, petualangan bilangan sudah menunggu!' : 'Wah, penjelajah baru! Daftar dulu supaya progresmu tersimpan.',
      });
      const card = h('div.auth-card');
      clear(view).appendChild(h('div.auth-page',
        h('div.auth-hero',
          h('div.logo-big', h('span.logo-p', 'PRIME'), h('span.logo-a', 'ADVENTURE')),
          h('p.auth-tag', 'Misi Penjelajah Bilangan'),
          primo,
          h('div.auth-worlds', PA.content.worlds.map(w => h('span.auth-world', { title: w.name }, w.icon)))),
        card));

      const tabs = h('div.auth-tabs',
        h('a.auth-tab' + (mode === 'login' ? '.active' : ''), { href: '#/login' }, 'Masuk'),
        h('a.auth-tab' + (mode === 'register' ? '.active' : ''), { href: '#/register' }, 'Daftar'));
      card.appendChild(tabs);

      if (mode === 'login') {
        const idIn = h('input', { id: 'login-id', type: 'text', placeholder: 'username atau email', autocomplete: 'username', required: true });
        const pw = passwordInput('login-pw', 'password', 'current-password');
        const f1 = field('Username atau Email', idIn, 'login-id');
        const f2 = field('Password', pw, 'login-pw');
        const formErr = h('div.form-error');
        const submit = btn('Masuk 🚀', null, 'primary block', { type: 'submit' });
        const form = h('form.auth-form', { novalidate: true }, f1.wrap, f2.wrap, formErr, submit,
          h('p.auth-switch', 'Belum punya akun? ', h('a', { href: '#/register' }, 'Daftar sekarang')));
        form.addEventListener('submit', async e => {
          e.preventDefault();
          PA.audio.unlock();
          formErr.textContent = ''; f1.err.textContent = ''; f2.err.textContent = '';
          if (!idIn.value.trim()) { f1.err.textContent = 'Isi username atau email.'; return; }
          if (!pw.input.value) { f2.err.textContent = 'Isi password.'; return; }
          submit.disabled = true;
          const r = await PA.auth.login(idIn.value, pw.input.value);
          submit.disabled = false;
          if (!r.ok) { formErr.textContent = r.error; PA.audio.play('wrong'); primo.say(r.error, 'sad', false); return; }
          PA.app.onLogin(r.user, false);
        });
        card.appendChild(form);
        setTimeout(() => idIn.focus(), 50);
      } else {
        const inputs = {
          name: h('input', { id: 'reg-name', type: 'text', placeholder: 'contoh: Siti Aminah', autocomplete: 'name' }),
          username: h('input', { id: 'reg-username', type: 'text', placeholder: 'contoh: siti_07', autocomplete: 'username' }),
          email: h('input', { id: 'reg-email', type: 'email', placeholder: 'contoh: siti@email.com', autocomplete: 'email' }),
        };
        const pw = passwordInput('reg-pw', 'minimal 6 karakter (huruf & angka)', 'new-password');
        const pw2 = passwordInput('reg-confirm', 'ulangi password', 'new-password');
        const fields = {
          name: field('Nama Lengkap', inputs.name, 'reg-name'),
          username: field('Username', inputs.username, 'reg-username'),
          email: field('Email', inputs.email, 'reg-email'),
          password: field('Password', pw, 'reg-pw'),
          confirm: field('Konfirmasi Password', pw2, 'reg-confirm'),
        };
        const formErr = h('div.form-error');
        const submit = btn('Daftar & Mulai Petualangan ✨', null, 'gold block', { type: 'submit' });
        const form = h('form.auth-form', { novalidate: true }, Object.values(fields).map(f => f.wrap), formErr, submit,
          h('p.auth-switch', 'Sudah punya akun? ', h('a', { href: '#/login' }, 'Masuk')),
          h('p.privacy-note', '🔒 Prototipe: akun disimpan di perangkat ini saja (LocalStorage). Gunakan password khusus untuk aplikasi ini.'));
        form.addEventListener('submit', async e => {
          e.preventDefault();
          PA.audio.unlock();
          Object.values(fields).forEach(f => { f.err.textContent = ''; });
          formErr.textContent = '';
          submit.disabled = true;
          const r = await PA.auth.register({
            name: inputs.name.value, username: inputs.username.value, email: inputs.email.value,
            password: pw.input.value, confirm: pw2.input.value,
          });
          submit.disabled = false;
          if (!r.ok) {
            Object.entries(r.errors).forEach(([k, msg]) => { if (fields[k]) fields[k].err.textContent = msg; });
            formErr.textContent = 'Periksa kembali isian yang ditandai merah.';
            PA.audio.play('wrong');
            return;
          }
          PA.app.onLogin(r.user, true);
        });
        card.appendChild(form);
        setTimeout(() => inputs.name.focus(), 50);
      }
    },
  };
})(window);
