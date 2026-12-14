/** Восьмиконечный крест (контур) */
export const cross = (cls = '') =>
  `<svg class="${cls}" viewBox="0 0 40 56" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-hidden="true"><path d="M20 3v50M13 12h14M6 24h28M13 46l14-8"/></svg>`;

const dome = (cx, y, w) => {
  const h = w * 2;
  return `<path d="M${cx - w} ${y}C${cx - w} ${y - w * 1.1} ${cx - w * 0.25} ${y - h * 0.62} ${cx} ${y - h}C${cx + w * 0.25} ${y - h * 0.62} ${cx + w} ${y - w * 1.1} ${cx + w} ${y}Z" class="a-dome"/>
  <path d="M${cx} ${y - h} v-16 M${cx - 4} ${y - h - 11}h8 M${cx - 6} ${y - h - 5}h12" class="a-cross"/>`;
};

/** Иллюстрация собора с куполами на фоне бухты */
export const churchArt = () => `<svg class="church-art" viewBox="0 0 420 340" role="img" aria-label="Храм с золотыми куполами">
  <circle cx="320" cy="84" r="46" class="a-sun"/>
  <path d="M0 292c35-8 70 8 105 0s70-8 105 0 70 8 105 0 70-8 105 0v48H0z" class="a-sea"/>
  <path d="M0 312c35-8 70 8 105 0s70-8 105 0 70 8 105 0 70-8 105 0v28H0z" class="a-sea2"/>
  <g class="a-body">
    <rect x="150" y="150" width="120" height="142"/>
    <rect x="86" y="206" width="64" height="86"/><rect x="270" y="206" width="64" height="86"/>
    <rect x="195" y="124" width="30" height="30"/>
  </g>
  ${dome(210, 124, 20)}${dome(118, 206, 17)}${dome(302, 206, 17)}
  <g class="a-win"><path d="M198 292v-44a12 12 0 0 1 24 0v44z"/><path d="M168 230v-24a8 8 0 0 1 16 0v24z"/><path d="M236 230v-24a8 8 0 0 1 16 0v24z"/>
  <path d="M104 262v-18a7 7 0 0 1 14 0v18zM304 262v-18a7 7 0 0 1 14 0v18z"/></g>
</svg>`;

/* --- Линейные иконки 24×24 ------------------------------------------------ */

const paths = {
  search: '<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/>',
  menu: '<path d="M3 6h18M3 12h18M3 18h18"/>',
  close: '<path d="M5 5l14 14M19 5L5 19"/>',
  chevron: '<path d="m6 9 6 6 6-6"/>',
  arrow: '<path d="M4 12h16M14 6l6 6-6 6"/>',
  up: '<path d="M12 20V4M6 10l6-6 6 6"/>',
  phone: '<path d="M6.5 3.5h3l1.5 4-2 1.5a12 12 0 0 0 6 6l1.5-2 4 1.5v3a2 2 0 0 1-2.2 2A17 17 0 0 1 4.5 5.7 2 2 0 0 1 6.5 3.5Z"/>',
  mail: '<rect x="3" y="5" width="18" height="14" rx="1.5"/><path d="m3 7 9 6 9-6"/>',
  pin: '<path d="M12 21s7-6.2 7-11a7 7 0 1 0-14 0c0 4.8 7 11 7 11Z"/><circle cx="12" cy="10" r="2.5"/>',
  calendar: '<rect x="3.5" y="5" width="17" height="15.5" rx="1.5"/><path d="M8 3v4M16 3v4M3.5 10h17"/>',
  heart: '<path d="M12 20.5s-7.5-4.7-7.5-10A4.5 4.5 0 0 1 12 7a4.5 4.5 0 0 1 7.5 3.5c0 5.3-7.5 10-7.5 10Z"/>',
  book: '<path d="M4 4.5h6a3 3 0 0 1 3 3V20a3 3 0 0 0-3-3H4Z"/><path d="M20 4.5h-6a3 3 0 0 0-3 3V20a3 3 0 0 1 3-3h6Z"/>',
  candle: '<path d="M12 3c1.8 2 2.4 3.2 2.4 4.4A2.4 2.4 0 0 1 12 9.8a2.4 2.4 0 0 1-2.4-2.4C9.6 6.2 10.2 5 12 3Z"/><rect x="7.5" y="10" width="9" height="11" rx="1"/><path d="M12 10v11M7.5 21h9"/>',
  shop: '<path d="M4 9h16l-1.2 11H5.2Z"/><path d="M8 9V7a4 4 0 0 1 8 0v2"/>',
  building: '<path d="M4 21V5l8-2 8 2v16"/><path d="M9 21v-5h6v5M8 8h.01M12 8h.01M16 8h.01M8 12h.01M12 12h.01M16 12h.01"/>',
  play: '<path d="M9 6.5v11l9-5.5-9-5.5Z"/>',
  compass: '<circle cx="12" cy="12" r="9"/><path d="m15.5 8.5-2 5-5 2 2-5 5-2Z"/>',
  copy: '<rect x="8" y="8" width="12" height="13" rx="1.5"/><path d="M16 8V5.5A1.5 1.5 0 0 0 14.5 4H5.5A1.5 1.5 0 0 0 4 5.5v10A1.5 1.5 0 0 0 5.5 17H8"/>',
  vk: '<path d="M4.5 8.5c.4 4 2.8 6.7 6.6 7h1.4v-2.6c1.2 0 2 .8 2.9 1.6l1.6 1h2.5l-2.6-3.1a6 6 0 0 0 1.7-2.9h-2.4c-.3 1.2-1 2-1.9 2.6h-1.8V8.5h-2v4.2c-1.7-.5-3-2.2-3.2-4.2Z"/>',
  check: '<path d="m5 12.5 4.5 4.5L19 7"/>',
  external: '<path d="M14 4h6v6M20 4l-8.5 8.5"/><path d="M19 14v5.5A1.5 1.5 0 0 1 17.5 21h-12A1.5 1.5 0 0 1 4 19.5v-12A1.5 1.5 0 0 1 5.5 6H11"/>',
  quote: '<path d="M9 7H5a2 2 0 0 0-2 2v3a2 2 0 0 0 2 2h2v1a3 3 0 0 1-3 3M20 7h-4a2 2 0 0 0-2 2v3a2 2 0 0 0 2 2h2v1a3 3 0 0 1-3 3"/>',
};

export const icon = (name, cls = '') =>
  `<svg class="${cls}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${paths[name] || ''}</svg>`;
