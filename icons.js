'use strict';
/* Icone degli oggetti (SVG 48x48). */
window.ICON = (() => {
  const s = b => `<svg viewBox="0 0 48 48" aria-hidden="true">${b}</svg>`;
  const log = (y, l) => `<rect x="${6 + l}" y="${y}" width="${32 - l}" height="10" rx="5" fill="#7a4e2a"/><rect x="${6 + l}" y="${y + 2}" width="${30 - l}" height="2" fill="#5e3a1e"/><ellipse cx="38" cy="${y + 5}" rx="4" ry="5" fill="#d9a86a"/><circle cx="38" cy="${y + 5}" r="1.6" fill="#a8743e"/>`;
  const bat = (c, nails) => `<path d="M10 40 L33 9 Q37 5 40 8 Q43 11 39 15 L14 42 Z" fill="${c}"/><path d="M10 40 L14 42 L12 45 L7 43 Z" fill="#3a2a1a"/>${nails ? '<g stroke="#c9c9c0" stroke-width="2"><path d="M30 10l-4-4M35 13l4-4M27 16l-5-2M33 19l5 1M24 21l-4-3"/></g>' : ''}`;
  const axe = (blade) => `<path d="M12 42 L34 10" stroke="#7a4e2a" stroke-width="4" stroke-linecap="round"/><path d="M29 6 Q42 6 42 20 L34 18 L30 12 Z" fill="${blade}"/><path d="M29 6 L30 12 L34 18" stroke="#00000033" stroke-width="1.5" fill="none"/>`;
  const pack = (big) => `<rect x="${big ? 9 : 12}" y="${big ? 10 : 13}" width="${big ? 30 : 24}" height="${big ? 32 : 28}" rx="7" fill="${big ? '#4f5a34' : '#6b5226'}"/><rect x="${big ? 13 : 16}" y="${big ? 24 : 26}" width="${big ? 22 : 16}" height="${big ? 13 : 11}" rx="3" fill="${big ? '#3c4628' : '#54401c'}"/><path d="M18 ${big ? 10 : 13} Q24 ${big ? 3 : 6} 30 ${big ? 10 : 13}" stroke="#2a2010" stroke-width="3" fill="none"/>${big ? '<rect x="9" y="17" width="30" height="3" fill="#2f361e"/>' : ''}`;
  return {
    legno: s(log(26, 0) + log(13, 6)),
    pietra: s('<path d="M6 36 L12 22 L22 18 L30 24 L28 38 Z" fill="#8a8a82"/><path d="M24 38 L30 20 L40 18 L44 30 L40 40 Z" fill="#6f6f68"/><path d="M12 22 L22 18 L20 26 Z" fill="#a8a8a0"/>'),
    metallo: s('<path d="M8 30 L20 12 L36 14 L42 32 L26 40 Z" fill="#7d8088"/><path d="M20 12 L36 14 L30 24 Z" fill="#9ea2aa"/><circle cx="16" cy="30" r="2.4" fill="#4a4c52"/><circle cx="34" cy="31" r="2.4" fill="#4a4c52"/><path d="M26 40 L42 32 L40 36 Z" fill="#a0603a"/>'),
    stoffa: s('<path d="M8 16 L40 12 L40 34 L8 38 Z" fill="#b9a27a"/><path d="M8 22 L40 18 M8 28 L40 24 M8 34 L40 30" stroke="#8a7452" stroke-width="2"/><path d="M40 12 L44 16 L44 36 L40 34 Z" fill="#8a7452"/>'),
    chiodi: s('<g stroke="#9a9a92" stroke-width="3" stroke-linecap="round"><path d="M12 10 L14 40"/><path d="M24 8 L24 40"/><path d="M36 10 L34 40"/></g><g fill="#6a6a64"><rect x="8" y="7" width="9" height="4" rx="1"/><rect x="19" y="5" width="10" height="4" rx="1"/><rect x="31" y="7" width="9" height="4" rx="1"/></g>'),
    bacche: s('<path d="M24 14 Q30 4 40 6 Q36 14 26 16" fill="#4a7a32"/><circle cx="16" cy="28" r="7" fill="#c8323a"/><circle cx="28" cy="32" r="7" fill="#a82830"/><circle cx="22" cy="20" r="6" fill="#d8404a"/><circle cx="14" cy="26" r="2" fill="#ffffff88"/>'),
    cibo: s('<rect x="10" y="12" width="28" height="28" rx="4" fill="#a8acb4"/><ellipse cx="24" cy="12" rx="14" ry="4" fill="#c8ccd4"/><rect x="10" y="20" width="28" height="13" fill="#c8402a"/><path d="M16 26 h16" stroke="#f0d070" stroke-width="3"/>'),
    acqua: s('<rect x="18" y="4" width="12" height="6" rx="2" fill="#2a6fa6"/><path d="M17 10 h14 l3 6 v24 q0 4 -4 4 h-12 q-4 0 -4 -4 v-24 z" fill="#8cc8e8" opacity=".9"/><rect x="14" y="22" width="20" height="10" fill="#2a8fd0"/><path d="M19 18 v18" stroke="#ffffff99" stroke-width="2"/>'),
    bende: s('<ellipse cx="18" cy="24" rx="10" ry="14" fill="#efe9dc"/><ellipse cx="18" cy="24" rx="4" ry="6" fill="#c8c0b0"/><path d="M18 10 L40 14 L40 34 L18 38" fill="#e2dbcc"/><path d="M26 12 v24 M33 13 v22" stroke="#c8c0b0" stroke-width="1.5"/>'),
    medkit: s('<rect x="6" y="14" width="36" height="26" rx="4" fill="#efe9dc"/><path d="M18 14 v-4 h12 v4" stroke="#8a8478" stroke-width="3" fill="none"/><path d="M24 19 v16 M16 27 h16" stroke="#d23a3a" stroke-width="6"/>'),
    ascia: s(axe('#8a8a82')),
    asciaf: s(axe('#c8ccd2')),
    piccone: s('<path d="M14 42 L30 12" stroke="#7a4e2a" stroke-width="4" stroke-linecap="round"/><path d="M8 14 Q28 0 44 16 Q30 8 8 14 Z" fill="#8a8a82"/>'),
    lancia: s('<path d="M8 44 L36 12" stroke="#7a4e2a" stroke-width="3.5" stroke-linecap="round"/><path d="M33 9 L44 4 L39 15 Z" fill="#a8a8a0"/><path d="M31 15 l4 4" stroke="#c9b48a" stroke-width="4"/>'),
    mazza: s(bat('#c9a46a', 0)),
    chiodata: s(bat('#8a6232', 1)),
    cappello: s('<path d="M10 30 Q10 12 24 12 Q38 12 38 30 Z" fill="#4a5a6a"/><path d="M6 30 h36 q0 4 -4 4 h-28 q-4 0 -4 -4z" fill="#3a4856"/><rect x="10" y="24" width="28" height="4" fill="#2a3440"/>'),
    elmetto: s('<path d="M8 32 Q8 10 24 10 Q40 10 40 32 Z" fill="#4f5a34"/><path d="M4 32 h40 v4 h-40 z" fill="#3c4628"/><path d="M14 18 Q24 12 34 18" stroke="#6a764a" stroke-width="2" fill="none"/>'),
    giacca: s('<path d="M14 8 L20 6 L24 12 L28 6 L34 8 L42 18 L38 22 L34 18 L34 42 L14 42 L14 18 L10 22 L6 18 Z" fill="#6b5a3a"/><path d="M24 12 v30" stroke="#4a3e28" stroke-width="2"/><rect x="16" y="26" width="6" height="4" fill="#4a3e28"/><rect x="26" y="26" width="6" height="4" fill="#4a3e28"/>'),
    giubbotto: s('<path d="M14 8 L20 6 L24 12 L28 6 L34 8 L36 42 L12 42 Z" fill="#2f3438"/><rect x="15" y="18" width="18" height="8" rx="2" fill="#3e454a"/><rect x="15" y="30" width="18" height="8" rx="2" fill="#3e454a"/><path d="M18 22 h12" stroke="#e8e0c8" stroke-width="2"/>'),
    jeans: s('<path d="M12 6 h24 l2 36 h-10 l-4 -26 l-4 26 h-10 z" fill="#3a5a8a"/><path d="M12 10 h24" stroke="#2a4468" stroke-width="3"/><path d="M24 10 v6" stroke="#c9a040" stroke-width="2"/>'),
    scarponi: s('<path d="M12 8 h12 v20 l14 4 q4 2 4 6 v4 h-30 z" fill="#5a3e26"/><path d="M12 38 h30 v4 h-30z" fill="#2a1e14"/><path d="M14 14 h8 M14 19 h8 M14 24 h8" stroke="#c9b48a" stroke-width="1.6"/>'),
    zaino: s(pack(0)),
    zainog: s(pack(1)),
    falo: s('<path d="M8 40 L40 34 M8 34 L40 40" stroke="#5a3a1e" stroke-width="5" stroke-linecap="round"/><path d="M24 36 Q12 26 20 16 Q20 24 26 22 Q22 12 30 6 Q30 16 36 22 Q38 32 24 36 Z" fill="#e2662b"/><path d="M24 34 Q18 28 23 22 Q24 28 28 27 Q31 31 24 34 Z" fill="#ffd36a"/>'),
    banco: s('<rect x="4" y="18" width="40" height="6" fill="#8a6232"/><rect x="7" y="24" width="4" height="18" fill="#6b4a26"/><rect x="37" y="24" width="4" height="18" fill="#6b4a26"/><rect x="7" y="34" width="34" height="3" fill="#6b4a26"/><path d="M14 18 L22 6 L30 10 L24 18" fill="#c8ccd2"/><path d="M22 6 l-3 -2" stroke="#7a4e2a" stroke-width="3"/><rect x="30" y="12" width="10" height="6" fill="#9a9a92"/>'),
    muro: s('<g fill="#7d5a30"><path d="M6 44 V12 L9 6 L12 12 V44 Z"/><path d="M15 44 V10 L18 4 L21 10 V44 Z"/><path d="M24 44 V12 L27 6 L30 12 V44 Z"/><path d="M33 44 V10 L36 4 L39 10 V44 Z"/></g><rect x="4" y="20" width="38" height="4" fill="#4a321a"/><rect x="4" y="32" width="38" height="4" fill="#4a321a"/>'),
    porta: s('<rect x="10" y="4" width="28" height="40" fill="#5a3d22"/><rect x="13" y="7" width="22" height="37" fill="#8a6232"/><path d="M13 16 h22 M13 34 h22" stroke="#77776e" stroke-width="3"/><circle cx="31" cy="26" r="2" fill="#c9b48a"/>'),
    pavimento: s('<path d="M4 18 L24 8 L44 18 L24 28 Z" fill="#8a6232"/><path d="M4 18 L24 28 V34 L4 24 Z" fill="#6b4a26"/><path d="M44 18 L24 28 V34 L44 24 Z" fill="#5a3d1c"/><path d="M11 14.5 L31 24.5 M17 11.5 L37 21.5" stroke="#6b4a26" stroke-width="1.5"/>'),
    cassa: s('<rect x="6" y="16" width="36" height="24" rx="2" fill="#8a6232"/><path d="M6 16 Q24 4 42 16 Z" fill="#a07440"/><rect x="6" y="22" width="36" height="3" fill="#5a3d1c"/><rect x="21" y="20" width="6" height="8" rx="1" fill="#c9b48a"/>'),
    letto: s('<rect x="4" y="24" width="40" height="10" fill="#6b4a26"/><rect x="4" y="14" width="6" height="26" fill="#5a3d22"/><rect x="10" y="20" width="34" height="6" fill="#efe9dc"/><rect x="11" y="16" width="9" height="5" rx="2" fill="#fff"/><rect x="22" y="19" width="22" height="7" fill="#5a6e8a"/><rect x="40" y="26" width="4" height="14" fill="#5a3d22"/>')
  };
})();
