/* =========================================================
 * PRIME ADVENTURE — Maskot PRIMO
 * Karakter angka yang lucu & cerdas, digambar dengan SVG.
 * mood: 'happy' | 'wow' | 'think' | 'cheer' | 'sad'
 * ========================================================= */
(function (root) {
  'use strict';
  const PA = root.PA;
  let uid = 0;

  function primoSVG(mood) {
    const id = 'pr' + (++uid);
    mood = mood || 'happy';
    const mouths = {
      happy: '<path d="M48 82 Q60 94 72 82" stroke="#0b2a5b" stroke-width="4" fill="none" stroke-linecap="round"/>',
      cheer: '<path d="M46 80 Q60 100 74 80 Z" fill="#0b2a5b"/><path d="M52 88 Q60 94 68 88" fill="#ff8a8a"/>',
      wow: '<ellipse cx="60" cy="86" rx="7" ry="9" fill="#0b2a5b"/>',
      think: '<path d="M50 86 Q58 82 70 86" stroke="#0b2a5b" stroke-width="4" fill="none" stroke-linecap="round"/>',
      sad: '<path d="M50 88 Q60 80 70 88" stroke="#0b2a5b" stroke-width="4" fill="none" stroke-linecap="round"/>',
    };
    const arms = mood === 'cheer'
      ? '<path class="primo-arm-l" d="M22 70 Q8 52 12 38" stroke="#1565c0" stroke-width="8" fill="none" stroke-linecap="round"/><path class="primo-arm-r" d="M98 70 Q112 52 108 38" stroke="#1565c0" stroke-width="8" fill="none" stroke-linecap="round"/>'
      : mood === 'think'
        ? '<path class="primo-arm-l" d="M22 74 Q10 86 16 98" stroke="#1565c0" stroke-width="8" fill="none" stroke-linecap="round"/><path class="primo-arm-r" d="M98 74 Q92 92 76 90" stroke="#1565c0" stroke-width="8" fill="none" stroke-linecap="round"/>'
        : '<path class="primo-arm-l" d="M22 74 Q8 82 12 96" stroke="#1565c0" stroke-width="8" fill="none" stroke-linecap="round"/><path class="primo-arm-r primo-wave" d="M98 72 Q114 62 112 46" stroke="#1565c0" stroke-width="8" fill="none" stroke-linecap="round"/>';
    return `
<svg class="primo-svg mood-${mood}" viewBox="0 0 120 135" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Primo">
  <defs>
    <radialGradient id="${id}b" cx="40%" cy="35%" r="70%">
      <stop offset="0" stop-color="#8fdcff"/><stop offset=".55" stop-color="#3fa9f5"/><stop offset="1" stop-color="#1565c0"/>
    </radialGradient>
    <linearGradient id="${id}h" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#ffe082"/><stop offset="1" stop-color="#f4a700"/>
    </linearGradient>
  </defs>
  <ellipse cx="60" cy="128" rx="30" ry="5" fill="rgba(0,0,0,.18)" class="primo-shadow"/>
  <g class="primo-body">
    <rect x="40" y="108" width="12" height="16" rx="6" fill="#0d47a1"/>
    <rect x="68" y="108" width="12" height="16" rx="6" fill="#0d47a1"/>
    ${arms}
    <path d="M60 22 C92 22 102 46 102 72 C102 98 84 114 60 114 C36 114 18 98 18 72 C18 46 28 22 60 22 Z" fill="url(#${id}b)" stroke="#0b2a5b" stroke-width="3"/>
    <ellipse cx="44" cy="44" rx="10" ry="6" fill="rgba(255,255,255,.45)" transform="rotate(-25 44 44)"/>
    <g class="primo-eyes">
      <ellipse cx="46" cy="62" rx="10" ry="12" fill="#fff" stroke="#0b2a5b" stroke-width="2"/>
      <ellipse cx="74" cy="62" rx="10" ry="12" fill="#fff" stroke="#0b2a5b" stroke-width="2"/>
      <circle class="primo-pupil" cx="${mood === 'think' ? 50 : 48}" cy="${mood === 'think' ? 58 : 64}" r="5" fill="#0b2a5b"/>
      <circle class="primo-pupil" cx="${mood === 'think' ? 78 : 76}" cy="${mood === 'think' ? 58 : 64}" r="5" fill="#0b2a5b"/>
      <circle cx="${mood === 'think' ? 52 : 50}" cy="${mood === 'think' ? 56 : 62}" r="1.8" fill="#fff"/>
      <circle cx="${mood === 'think' ? 80 : 78}" cy="${mood === 'think' ? 56 : 62}" r="1.8" fill="#fff"/>
      <rect class="primo-lid" x="34" y="49" width="52" height="26" fill="#3fa9f5"/>
    </g>
    <ellipse cx="34" cy="80" rx="6" ry="4" fill="#ff8fab" opacity=".7"/>
    <ellipse cx="86" cy="80" rx="6" ry="4" fill="#ff8fab" opacity=".7"/>
    ${mouths[mood] || mouths.happy}
    <g class="primo-badge">
      <circle cx="60" cy="102" r="9" fill="url(#${id}h)" stroke="#b8860b" stroke-width="1.5"/>
      <text x="60" y="106.5" font-size="12" font-weight="800" text-anchor="middle" fill="#0b2a5b" font-family="Arial">2</text>
    </g>
    <g class="primo-hat">
      <ellipse cx="60" cy="27" rx="40" ry="8" fill="url(#${id}h)" stroke="#8d6200" stroke-width="2.5"/>
      <path d="M36 27 C36 6 84 6 84 27 Z" fill="url(#${id}h)" stroke="#8d6200" stroke-width="2.5"/>
      <path d="M37 22 C50 25 70 25 83 22" stroke="#0b2a5b" stroke-width="4" fill="none"/>
      <text x="60" y="18" font-size="10" font-weight="800" text-anchor="middle" fill="#0b2a5b" font-family="Arial">P</text>
    </g>
  </g>
</svg>`;
  }

  /** Elemen Primo + balon ucapan. opts: { mood, text, size, speak } */
  function primo(opts) {
    opts = opts || {};
    const wrap = PA.ui.h('div.primo' + (opts.size ? '.primo-' + opts.size : '') + (opts.bubbleLeft ? '.bubble-left' : ''));
    const fig = PA.ui.h('div.primo-figure', { html: primoSVG(opts.mood) });
    wrap.appendChild(fig);
    let bubble = null;
    if (opts.text !== undefined) {
      bubble = PA.ui.h('div.primo-bubble', { html: opts.text });
      wrap.appendChild(bubble);
    }
    if (opts.speak && opts.text) PA.audio.speak(opts.text);
    fig.addEventListener('click', () => {
      fig.classList.remove('primo-jump'); void fig.offsetWidth; fig.classList.add('primo-jump');
      PA.audio.play('pop');
      if (bubble) PA.audio.speak(bubble.textContent);
    });
    wrap.say = function (text, mood, speak) {
      if (mood) fig.innerHTML = primoSVG(mood);
      if (!bubble) { bubble = PA.ui.h('div.primo-bubble'); wrap.appendChild(bubble); }
      bubble.innerHTML = text;
      bubble.classList.remove('pop-in'); void bubble.offsetWidth; bubble.classList.add('pop-in');
      if (speak !== false) PA.audio.speak(text);
    };
    wrap.setMood = m => { fig.innerHTML = primoSVG(m); };
    return wrap;
  }

  /** Kalimat penyemangat acak. */
  const CHEERS = ['Hebat sekali!', 'Mantap, tepat!', 'Kamu luar biasa!', 'Keren! Lanjutkan!', 'Jawaban jitu!', 'Wah, kamu cepat belajar!'];
  const ENCOURAGE = ['Belum tepat, tapi tidak apa-apa. Yuk, pelajari penjelasannya!', 'Hampir! Coba perhatikan petunjuk dari Primo.', 'Kesalahan itu bagian dari belajar. Ayo coba lagi!', 'Jangan menyerah, penjelajah hebat selalu mencoba lagi!'];
  const pick = arr => arr[Math.floor(Math.random() * arr.length)];

  PA.ui.primoSVG = primoSVG;
  PA.ui.primo = primo;
  PA.ui.cheer = () => pick(CHEERS);
  PA.ui.encourage = () => pick(ENCOURAGE);
})(window);
