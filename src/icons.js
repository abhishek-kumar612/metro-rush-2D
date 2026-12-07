const glyphs = {
  train:
    '<rect x="5" y="2.5" width="14" height="16" rx="4"/><path d="M6 11h12M12 5v6M8 19l-3 3m11-3 3 3M7 21h10"/><path d="M8.5 15h1m5 0h1"/>',
  sound:
    '<path d="M3 9h4l5-4v14l-5-4H3zM16 8a6 6 0 0 1 0 8m3-11a10 10 0 0 1 0 14"/>',
  mute: '<path d="M3 9h4l5-4v14l-5-4H3zM16 9l6 6m0-6-6 6"/>',
  expand: '<path d="M4 9V4h5m6 0h5v5M4 15v5h5m6 0h5v-5"/>',
  settings:
    '<path d="m9 3 1-1h4l1 3 3 1 2 1 1 4-2 2-1 3v3l-4 2-2-2-3-1-3 1-2-4 2-2V9L4 7l3-3z"/><circle cx="12" cy="11.7" r="3"/>',
  cup: '<path d="M7 3h10v5c0 5-2 7-5 7s-5-2-5-7zM7 5H3c0 5 1.5 7 5.5 7M17 5h4c0 5-1.5 7-5.5 7M12 15v4m-5 2h10m-8-2h6"/>',
  coin: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="6.4"/><path d="m13 7-4 6h3l-1 4 5-7h-3z" fill="currentColor" stroke="none"/>',
  play: '<path d="M6 3.6c0-.7.8-1.1 1.4-.7l13.3 8.3a1 1 0 0 1 0 1.6L7.4 21.1c-.6.4-1.4 0-1.4-.7z" fill="currentColor" stroke="none"/>',
  arrow: '<path d="m9 5 7 7-7 7"/>',
  close: '<path d="m6 6 12 12M18 6 6 18"/>',
  pause: '<path d="M8 4v16M16 4v16" stroke-width="5"/>',
  pin: '<path d="M19 10c0 5-7 11-7 11S5 15 5 10a7 7 0 1 1 14 0z"/><circle cx="12" cy="9" r="2"/>',
  keyboard:
    '<rect x="2" y="5" width="20" height="14" rx="2"/><path d="M6 9h1m3 0h1m3 0h1m3 0h.1M6 12h1m3 0h1m3 0h1m3 0h.1M8 15h8"/>',
  bolt: '<path d="m14 2-10 12h7l-2 8 12-14h-8z" fill="currentColor" stroke="none"/>',
  flag: '<path d="M5 22V3c5-3 9 4 15 0v11c-6 4-10-3-15 0"/>',
  shield:
    '<path d="m12 2 9 4v5c0 5-5 9-9 11-4-2-9-6-9-11V6z"/><path d="m8 12 3 3 6-7"/>',
  magnet: '<path d="M4 4v9a8 8 0 0 0 16 0V4h-5v9a3 3 0 0 1-6 0V4z"/>',
  board: '<path d="m3 14 15-9q6 0 3 5L6 19q-6 0-3-5z"/>',
  shoe: '<path d="M3 7h7l2 5 8 2q3 1 1 5H3z"/>',
  double:
    '<text x="1" y="17" fill="currentColor" stroke="none" font-size="16" font-weight="bold">2×</text>',
  check: '<path d="m4 12 5 5L20 6"/>',
  lock: '<rect x="5" y="10" width="14" height="11" rx="2"/><path d="M8 10V7a4 4 0 0 1 8 0v3"/>',
};
export const icon = (name, size = 22) =>
  '<svg aria-hidden="true" width="' +
  size +
  '" height="' +
  size +
  '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">' +
  (glyphs[name] || "") +
  "</svg>";
export const artPaths = {
  Crew: '<path fill="#3b254f" d="M12 56q4-11 16-15l21-1q12 0 17 15l-3 3H12z"/><path fill="#ff8b91" d="m29 42 7-4 12 3-8 10z"/><path fill="#e4a070" d="M22 23q0-17 19-16 18 2 17 18l-4 14-11 7-13-3-6-10-5-3q-3-7 3-7z"/><path fill="#483149" d="m21 23 5-10 23-4 8 8-7 6-2-5-9 6-1-4-8 6-4 8-4-3z"/><path fill="#ff6e83" d="M17 21Q16 5 33 3q20-3 25 13l-25 5-10 5-13 1q-4-3 7-6z"/><path d="m33 21 24-5-9 8-16 2z" fill="#bb4167"/><path d="M43 30h1m8-3h1m-10 9q5 3 9-3" fill="none"/>',
  Shop: '<path fill="#a0d8ff" d="m17 28 21-11 21 7-1 24-21 9-20-10z"/><path fill="#5285da" d="m37 36 22-12-1 24-21 9z"/><path fill="#ffc86d" d="m18 27 23-9 8 3-23 11v8l-7-3z"/><path fill="#c8f3ff" d="m13 25 22-13 11 4-23 13z"/><path fill="#9cddff" d="m38 17 7-8 19 7-6 9z"/><path fill="#e4f8ff" d="m38 35 8 7 19-12-6-7z"/><path fill="#78adf3" d="m38 35-7 7-19-9 5-8z"/>',
  Missions:
    '<g transform="rotate(9 38 30)"><rect x="20" y="9" width="36" height="47" rx="4" fill="#497e71"/><rect x="24" y="13" width="28" height="38" rx="2" fill="#e9ffce"/><rect x="29" y="6" width="18" height="10" rx="3" fill="#7be5aa"/><path d="m27 26 3 3 5-7m-8 15 3 3 5-7m4-8h8m-8 11h8m-20 9h16" fill="none" stroke="#386e62"/></g>',
  Awards:
    '<path fill="#de8353" d="M18 13H8q-2 19 18 22l1-6Q16 28 15 19h6zm35 0h12q1 19-19 22l-1-6q12-1 13-10h-8z"/><path fill="#ffca56" d="m19 9 35 1-4 17q-4 11-12 13v7l10 2v6H23v-6l10-2v-7q-9-3-12-14z"/><path d="m36 16 3 5 6 1-5 4 1 5-5-3-5 3 1-6-4-4 6-1z" fill="#fff6b4"/><path d="M25 52h22" fill="none"/>',
  Stats:
    '<path fill="#624781" d="m10 48 49-25 7 6-1 17-48 13-7-4z"/><path fill="#c8a0fb" d="m15 38 10-3v15l-10 3z"/><path fill="#c596ff" d="m30 27 11-3v22l-11 3z"/><path fill="#e1baff" d="m46 15 11-3v30l-11 3z"/><path d="m14 30 13-13 8 3L50 6m-8 0h9v8" stroke="#f0d9ff" fill="none"/>',
};
export const art = (name) =>
  '<svg class="tile-art" aria-hidden="true" viewBox="0 0 76 64"><g stroke="#222637" stroke-width="2.7" stroke-linecap="round" stroke-linejoin="round">' +
  artPaths[name] +
  "</g></svg>";
