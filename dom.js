/* =========================================================
 * PRIME ADVENTURE — Utilitas DOM
 * ========================================================= */
(function (root) {
  'use strict';
  const PA = root.PA;

  /** Membuat elemen: h('div.kelas#id', {attr}, anak...) */
  function h(sel, attrs, ...children) {
    const m = /^([a-z0-9]+)?((?:[.#][\w-]+)*)$/i.exec(sel) || [];
    const el = document.createElement(m[1] || 'div');
    (m[2] || '').replace(/([.#])([\w-]+)/g, (_, t, v) => { if (t === '.') el.classList.add(v); else el.id = v; });
    if (attrs && (typeof attrs !== 'object' || attrs instanceof Node || Array.isArray(attrs))) { children.unshift(attrs); attrs = null; }
    if (attrs) {
      for (const [k, v] of Object.entries(attrs)) {
        if (v === null || v === undefined || v === false) continue;
        if (k.startsWith('on') && typeof v === 'function') el.addEventListener(k.slice(2).toLowerCase(), v);
        else if (k === 'html') el.innerHTML = v;
        else if (k === 'class') el.className += ' ' + v;
        else if (k === 'style' && typeof v === 'object') Object.assign(el.style, v);
        else if (k === 'dataset') Object.assign(el.dataset, v);
        else el.setAttribute(k, v === true ? '' : v);
      }
    }
    appendAll(el, children);
    return el;
  }
  function appendAll(el, children) {
    children.flat(Infinity).forEach(c => {
      if (c === null || c === undefined || c === false) return;
      el.appendChild(c instanceof Node ? c : document.createTextNode(String(c)));
    });
  }
  const $ = (s, ctx) => (ctx || document).querySelector(s);
  const $$ = (s, ctx) => Array.from((ctx || document).querySelectorAll(s));
  function clear(el) { while (el.firstChild) el.removeChild(el.firstChild); return el; }
  function esc(s) { return String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c])); }
  const wait = ms => new Promise(r => setTimeout(r, ms));
  function fmtDate(iso) {
    try { return new Date(iso).toLocaleString('id-ID', { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' }); }
    catch (e) { return iso; }
  }

  /** Tombol dengan suara klik. */
  function btn(label, onClick, cls, attrs) {
    return h('button.btn' + (cls ? '.' + cls.split(' ').join('.') : ''), Object.assign({ type: 'button', onclick: e => { PA.audio.play('click'); onClick && onClick(e); } }, attrs || {}), label);
  }

  function difficultyChip(d) {
    const map = { mudah: ['Mudah', 'easy'], sedang: ['Sedang', 'medium'], sulit: ['Sulit', 'hard'] };
    const [t, c] = map[d] || map.mudah;
    return h('span.chip.diff-' + c, t);
  }

  /** Seperti el.append(), tetapi melewati null/false (append asli menulis "null"). */
  function add(el, ...children) { appendAll(el, children); return el; }

  PA.ui = Object.assign(PA.ui || {}, { h, add, $, $$, clear, esc, wait, fmtDate, btn, difficultyChip });
  PA.pages = PA.pages || {};
  PA.content = PA.content || { worlds: [] };
})(window);
