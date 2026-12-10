'use strict';
/* Icone cartoon di Zona Morta: contorno scuro spesso, colori pieni. Sostituiscono le emoji in tutta l'interfaccia. */
window.ZICO = (() => {
  const O = '#2a1a0e';
  const I = {
    watch: `<rect x="11" y="2" width="10" height="28" rx="3" fill="#3a3a44"/><circle cx="16" cy="16" r="8.5" fill="#6ad0ff"/><path d="M16 11v5l3.5 2" fill="none"/>`,
    scroll: `<path d="M7 7h16a3 3 0 0 1 0 6v12a3 3 0 0 1-3 3H8a3 3 0 0 1 0-6V7z" fill="#f2deb0"/><path d="M7 7a3 3 0 0 0 0 6h3M11 15h8M11 19h8" fill="none"/>`,
    heart: `<path d="M16 27S4 19.5 4 11.5C4 7.5 7 5 10.3 5c2.6 0 4.4 1.5 5.7 3.5C17.3 6.5 19.1 5 21.7 5 25 5 28 7.5 28 11.5 28 19.5 16 27 16 27z" fill="#ff5a6a"/><path d="M9 10c.6-1.5 1.8-2 3-2" fill="none" stroke="#fff" stroke-width="2"/>`,
    zombie: `<path d="M6 14c0-6 4.5-10 10-10s10 4 10 10v5c0 5-4 9-10 9S6 24 6 19z" fill="#8fc46a"/><circle cx="11.5" cy="15" r="3" fill="#fff"/><circle cx="20.5" cy="15" r="3.6" fill="#fff"/><circle cx="12" cy="15.5" r="1.1" fill="${O}"/><circle cx="20" cy="15" r="1.3" fill="${O}"/><path d="M11 23h10M13 21.5v3M16 21.5v3M19 21.5v3" fill="none"/><path d="M8 8l4 2" fill="none"/>`,
    hammer: `<rect x="14" y="12" width="4.5" height="17" rx="1.5" fill="#c8894a" transform="rotate(-35 16 20)"/><path d="M5 9l9-6 5 3-2 4-4-1-4 6z" fill="#9aa4b0"/>`,
    lock: `<path d="M10 14v-4a6 6 0 0 1 12 0v4" fill="none" stroke-width="3.2"/><path d="M10 14v-4a6 6 0 0 1 12 0v4" fill="none" stroke="#c9ced6" stroke-width="1.4"/><rect x="6" y="14" width="20" height="14" rx="3" fill="#f0b030"/><circle cx="16" cy="20" r="2" fill="${O}"/><path d="M16 21v3"/>`,
    talk: `<path d="M5 6h22a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H14l-6 5v-5H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2z" fill="#fff6e0"/><circle cx="10" cy="14" r="1.6" fill="${O}"/><circle cx="16" cy="14" r="1.6" fill="${O}"/><circle cx="22" cy="14" r="1.6" fill="${O}"/>`,
    hand: `<path d="M9 17V9a2 2 0 0 1 4 0v5V6a2 2 0 0 1 4 0v8V7.5a2 2 0 0 1 4 0V15v-4a2 2 0 0 1 4 0v8c0 6-4 10-9 10-4 0-6-2-8-5l-4-6a2 2 0 0 1 3-2.5z" fill="#f2c79a"/>`,
    book: `<path d="M6 5h17a3 3 0 0 1 3 3v19H9a3 3 0 0 1-3-3z" fill="#4a8ad0"/><path d="M6 24a3 3 0 0 1 3-3h17v6H9a3 3 0 0 1-3-3z" fill="#fff6e0"/><path d="M11 10h10M11 14h7" fill="none" stroke="#fff6e0"/>`,
    bookred: `<path d="M6 5h17a3 3 0 0 1 3 3v19H9a3 3 0 0 1-3-3z" fill="#d04a3a"/><path d="M6 24a3 3 0 0 1 3-3h17v6H9a3 3 0 0 1-3-3z" fill="#fff6e0"/><path d="M12 9v8l3-2 3 2V9" fill="#ffd36a"/>`,
    steps: `<ellipse cx="11" cy="20" rx="4" ry="6" fill="#d8c8a8"/><ellipse cx="21" cy="11" rx="4" ry="6" fill="#d8c8a8"/><circle cx="11" cy="28.5" r="1.8" fill="#d8c8a8"/><circle cx="21" cy="19.5" r="1.8" fill="#d8c8a8"/>`,
    check: `<circle cx="16" cy="16" r="12.5" fill="#6ac24a"/><path d="M10 16.5l4 4 8-9" fill="none" stroke="#fff" stroke-width="3.4"/>`,
    pin: `<path d="M16 29s-9-9.5-9-16a9 9 0 0 1 18 0c0 6.5-9 16-9 16z" fill="#ff5a4a"/><circle cx="16" cy="13" r="3.5" fill="#fff"/>`,
    pack: `<path d="M9 11a7 7 0 0 1 14 0v15a2 2 0 0 1-2 2H11a2 2 0 0 1-2-2z" fill="#c07a3a"/><path d="M12 11V7a4 4 0 0 1 8 0v4" fill="none"/><rect x="11" y="17" width="10" height="7" rx="2" fill="#e09a52"/><path d="M14 20h4" fill="none"/>`,
    sprout: `<path d="M16 29V16" fill="none" stroke-width="3"/><path d="M16 17c0-5-4-9-10-9 0 6 4 9 10 9zM16 15c0-5 4-9 10-9 0 6-4 9-10 9z" fill="#7ac84a"/><path d="M9 28h14" fill="none" stroke-width="3" stroke="#8a5a2a"/>`,
    bandage: `<rect x="3" y="11" width="26" height="10" rx="5" fill="#f2d2a8" transform="rotate(-35 16 16)"/><rect x="11" y="11.5" width="10" height="9" rx="1.5" fill="#fff" transform="rotate(-35 16 16)"/><path d="M14 14l4 4M18 14l-4 4" fill="none" stroke="#e04a4a" stroke-width="2"/>`,
    group: `<circle cx="11" cy="11" r="5" fill="#f2c79a"/><circle cx="21.5" cy="12" r="4.5" fill="#f2c79a"/><path d="M3 28c0-6 3.5-10 8-10s8 4 8 10z" fill="#5a9ad8"/><path d="M15 28c0-5 3-9 6.5-9S28 23 28 28z" fill="#7ac84a"/>`,
    battery: `<rect x="5" y="9" width="20" height="14" rx="2.5" fill="#3a3a44"/><rect x="25" y="13" width="3" height="6" rx="1" fill="#3a3a44"/><path d="M15 11l-4 6h4l-2 5 6-7h-4l2-4z" fill="#ffd36a"/>`,
    skull: `<path d="M5 14a11 11 0 0 1 22 0c0 4-2 6-4 7v4h-3v-2h-2v2h-4v-2h-2v2H9v-4c-2-1-4-3-4-7z" fill="#f2ead6"/><circle cx="11.5" cy="15" r="3" fill="${O}"/><circle cx="20.5" cy="15" r="3" fill="${O}"/><path d="M16 18l-1.5 3h3z" fill="${O}"/>`,
    sun: `<circle cx="16" cy="16" r="6.5" fill="#ffd36a"/><path d="M16 3v4M16 25v4M3 16h4M25 16h4M6.8 6.8l2.8 2.8M22.4 22.4l2.8 2.8M6.8 25.2l2.8-2.8M22.4 9.6l2.8-2.8" fill="none" stroke="#f0a020" stroke-width="2.6"/>`,
    swords: `<path d="M5 5l15 15-2 2L3 7zM27 5L12 20l2 2L29 7z" fill="#c9ced6"/><path d="M16 22l6 6M10 22l-6 6M17 25l5-5M15 25l-5-5" fill="none" stroke-width="3"/><path d="M17 25l5-5M15 25l-5-5" fill="none" stroke="#c8894a" stroke-width="1.6"/>`,
    axe: `<rect x="15" y="5" width="4" height="25" rx="1.5" fill="#c8894a" transform="rotate(20 17 17)"/><path d="M13 4c-6 0-9 4-9 9l10-1 2-5z" fill="#c9ced6"/>`,
    door: `<rect x="7" y="3" width="18" height="26" rx="2" fill="#a86a3a"/><rect x="10" y="6" width="12" height="8" rx="1" fill="#c8884a"/><rect x="10" y="16" width="12" height="9" rx="1" fill="#c8884a"/><circle cx="21" cy="17" r="1.4" fill="#ffd36a"/>`,
    car: `<path d="M3 21v-4l3-1 3-6h12l4 6 4 1v4z" fill="#e04a3a"/><path d="M11 11h4v5h-6zM17 11h3l3 5h-6z" fill="#9fd0ff"/><circle cx="9" cy="22" r="3.4" fill="#3a3a44"/><circle cx="23" cy="22" r="3.4" fill="#3a3a44"/>`,
    drop: `<path d="M16 3s-9 10-9 16a9 9 0 0 0 18 0C25 13 16 3 16 3z" fill="#5fb0ef"/><path d="M11 19a5 5 0 0 0 3 4.5" fill="none" stroke="#fff" stroke-width="2"/>`,
    bed: `<rect x="3" y="15" width="26" height="8" rx="2" fill="#5a8ad0"/><rect x="5" y="11" width="8" height="5" rx="2" fill="#fff6e0"/><path d="M3 9v19M29 15v13" fill="none" stroke-width="3"/>`,
    wrench: `<path d="M20 3a7 7 0 0 0-6.5 9.5L4 22a3 3 0 0 0 4 4l9.5-9.5A7 7 0 0 0 28 10l-4 4-4-2-2-4 4-4z" fill="#c9ced6"/>`,
    house: `<path d="M4 16L16 5l12 11" fill="none" stroke-width="3"/><path d="M7 14v14h18V14L16 6z" fill="#f2d2a8"/><path d="M3 16L16 4l13 12-2.5 2L16 8.5 5.5 18z" fill="#d04a3a"/><rect x="13" y="19" width="6" height="9" fill="#a86a3a"/>`,
    paw: `<ellipse cx="16" cy="21" rx="6.5" ry="5.5" fill="#c8894a"/><circle cx="8" cy="14" r="2.8" fill="#c8894a"/><circle cx="13" cy="9" r="2.8" fill="#c8894a"/><circle cx="19" cy="9" r="2.8" fill="#c8894a"/><circle cx="24" cy="14" r="2.8" fill="#c8894a"/>`,
    warn: `<path d="M16 3L2 28h28z" fill="#ffd36a"/><path d="M16 11v8" fill="none" stroke-width="3.4"/><circle cx="16" cy="23.5" r="1.8" fill="${O}"/>`,
    swap: `<path d="M5 11h18l-4-4M27 21H9l4 4" fill="none" stroke-width="5"/><path d="M5 11h18l-4-4M27 21H9l4 4" fill="none" stroke="#6ad0ff" stroke-width="2.4"/>`,
    tire: `<circle cx="16" cy="16" r="12.5" fill="#3a3a44"/><circle cx="16" cy="16" r="6" fill="#c9ced6"/><circle cx="16" cy="16" r="2" fill="${O}"/>`,
    key: `<circle cx="10" cy="16" r="6" fill="#ffd36a"/><circle cx="10" cy="16" r="2" fill="#fff6e0"/><path d="M16 14h13v4h-3v4h-3v-4h-7z" fill="#ffd36a"/>`,
    trash: `<path d="M8 10h16l-1.5 18h-13z" fill="#9aa4b0"/><rect x="6" y="6" width="20" height="4" rx="1.5" fill="#c9ced6"/><path d="M13 5h6M13 14v10M19 14v10" fill="none"/>`,
    cloud: `<path d="M9 24a6 6 0 0 1-.5-12A8 8 0 0 1 24 11a6.5 6.5 0 0 1 0 13z" fill="#e8eef2"/>`,
    rain: `<path d="M9 19a6 6 0 0 1-.5-12A8 8 0 0 1 24 6a6.5 6.5 0 0 1 0 13z" fill="#c4ccd4"/><path d="M10 23l-2 5M16 23l-2 5M22 23l-2 5" fill="none" stroke="#5fb0ef" stroke-width="2.6"/>`,
    storm: `<path d="M9 18a6 6 0 0 1-.5-12A8 8 0 0 1 24 5a6.5 6.5 0 0 1 0 13z" fill="#8a94a0"/><path d="M17 16l-5 8h4l-2 6 7-9h-4l2-5z" fill="#ffd36a"/>`,
    fog: `<path d="M4 10h18M8 16h20M4 22h16M10 28h14" fill="none" stroke-width="5"/><path d="M4 10h18M8 16h20M4 22h16M10 28h14" fill="none" stroke="#e0e6ea" stroke-width="2.6"/>`,
    moon: `<path d="M21 4a12 12 0 1 0 7 17A10 10 0 0 1 21 4z" fill="#ffe7a0"/><circle cx="13" cy="20" r="1.6" fill="#e8c870"/>`,
    vest: `<path d="M10 4l6 4 6-4 5 4-2 6v14H7V14L5 8z" fill="#f08a2a"/><path d="M7 17h18M7 22h18" fill="none" stroke="#fff6a0" stroke-width="2.4"/><path d="M16 8v20" fill="none"/>`,
    pot: `<path d="M5 14h22v6a8 8 0 0 1-8 8h-6a8 8 0 0 1-8-8z" fill="#9aa4b0"/><rect x="3" y="12" width="26" height="4" rx="2" fill="#c9ced6"/><path d="M12 9c0-2 2-2 2-4M18 9c0-2 2-2 2-4" fill="none" stroke="#c9ced6"/>`,
    nut: `<path d="M16 3l11 6.5v13L16 29 5 22.5v-13z" fill="#c9ced6"/><circle cx="16" cy="16" r="4.5" fill="#6a6a74"/>`,
    fire: `<path d="M16 29c-6 0-9-4-9-8.5 0-5 4-7 5-12 2 2 3 4 3 6 1-3 3-6 2-11 5 3 8 9 8 15 0 6-4 10.5-9 10.5z" fill="#ff7a2a"/><path d="M16 28c-2.5 0-4-1.8-4-4 0-2.5 2-3.5 2.5-6 1.5 1.5 2.5 3 2 5 1-1 1.8-2 2-3 1.5 1.5 1.5 3 1.5 4 0 2.4-1.6 4-4 4z" fill="#ffd36a"/>`,
    log: `<rect x="3" y="10" width="22" height="12" rx="6" fill="#b07a45"/><ellipse cx="25" cy="16" rx="4.5" ry="6" fill="#e8c088"/><ellipse cx="25" cy="16" rx="2" ry="2.8" fill="none"/>`,
    rod: `<path d="M5 28L26 4" fill="none" stroke-width="3.2"/><path d="M5 28L26 4" fill="none" stroke="#c8894a" stroke-width="1.4"/><path d="M26 4v15" fill="none" stroke-width="1.2"/><path d="M26 19c0 3-3 3-3 1" fill="none" stroke-width="1.6"/><circle cx="9" cy="23" r="2.5" fill="#c9ced6"/>`,
    meat: `<path d="M12 21c-6-2-8-9-3-14s12-3 14 3c1.5 4-1 7-3 8z" fill="#c8583a"/><path d="M13 9c2-1 5 0 6 2" fill="none" stroke="#f2a080" stroke-width="2"/><path d="M14 19l8 8" fill="none" stroke-width="5"/><path d="M14 19l8 8" fill="none" stroke="#fff6e0" stroke-width="2.4"/><circle cx="24" cy="27" r="2.2" fill="#fff6e0"/><circle cx="26" cy="25" r="2.2" fill="#fff6e0"/>`,
    ladder: `<path d="M10 3v26M22 3v26" fill="none" stroke-width="5"/><path d="M10 3v26M22 3v26" fill="none" stroke="#c8894a" stroke-width="2.4"/><path d="M10 8h12M10 14h12M10 20h12M10 26h12" fill="none" stroke-width="2.4"/>`,
    pickaxe: `<rect x="14.5" y="8" width="4" height="22" rx="1.5" fill="#c8894a" transform="rotate(-30 16 18)"/><path d="M3 12C9 4 20 3 29 7c-7 0-13 2-17 6z" fill="#9aa4b0"/>`,
    berries: `<path d="M16 9c0-3 2-5 5-6" fill="none" stroke="#5a8a3a" stroke-width="2.4"/><path d="M15 9c-3-3-8-2-9 1 3 1 7 1 9-1z" fill="#7ac84a"/><circle cx="11" cy="19" r="5" fill="#d04a6a"/><circle cx="21" cy="17" r="5" fill="#d04a6a"/><circle cx="16" cy="25" r="5" fill="#d04a6a"/><circle cx="19.5" cy="15.5" r="1.2" fill="#fff" stroke="none"/>`,
    search: `<circle cx="13" cy="13" r="8.5" fill="#bfe6ff"/><path d="M19.5 19.5L28 28" fill="none" stroke-width="5.5"/><path d="M19.5 19.5L28 28" fill="none" stroke="#c8894a" stroke-width="2.6"/><path d="M9 11a4.5 4.5 0 0 1 4-3.5" fill="none" stroke="#fff" stroke-width="2"/>`,
    box: `<path d="M4 10l12-5 12 5v13l-12 5-12-5z" fill="#c8894a"/><path d="M4 10l12 5 12-5M16 15v13" fill="none"/><path d="M10 7.5l12 5v4" fill="none" stroke="#f2d2a8" stroke-width="2"/>`,
    wind: `<path d="M3 12h17a4 4 0 1 0-4-4M3 18h22a4 4 0 1 1-4 4M3 24h9" fill="none" stroke-width="5"/><path d="M3 12h17a4 4 0 1 0-4-4M3 18h22a4 4 0 1 1-4 4M3 24h9" fill="none" stroke="#e8eef2" stroke-width="2.4"/>`,
    question: `<circle cx="16" cy="16" r="12.5" fill="#ffd36a"/><path d="M12 12.5a4 4 0 1 1 5.5 3.7c-1 .5-1.5 1.3-1.5 2.3v1" fill="none" stroke-width="3"/><circle cx="16" cy="23.5" r="1.8" fill="${O}"/>`,
    tent: `<path d="M2 27L16 5l14 22z" fill="#7aa83e"/><path d="M16 5v22M12 27l4-9 4 9z" fill="#3a5a22"/>`,
    apple: `<path d="M16 9c-3-2-9-2-10 4-1 6 3 15 7 15 1.5 0 2-1 3-1s1.5 1 3 1c4 0 8-9 7-15-1-6-7-6-10-4z" fill="#e04a3a"/><path d="M16 9c0-3 1-5 3-6" fill="none"/><path d="M17 7c2-2 5-2 6 0-2 2-5 1-6 0z" fill="#7ac84a"/>`,
    wheat: `<path d="M16 29V6" fill="none" stroke-width="2.4"/><path d="M16 8c-3-1-4-4-3-6 2 1 3 3 3 6zm0 0c3-1 4-4 3-6-2 1-3 3-3 6zm0 6c-3-1-5-3-4-6 2 1 4 3 4 6zm0 0c3-1 5-3 4-6-2 1-4 3-4 6zm0 6c-3-1-5-3-4-6 2 1 4 3 4 6zm0 0c3-1 5-3 4-6-2 1-4 3-4 6z" fill="#f0c050"/>`,
    cross: `<path d="M13 3h6v7h7v6h-7v13h-6V16H6v-6h7z" fill="#f2ead6"/>`,
    anchor: `<circle cx="16" cy="7" r="3" fill="none" stroke-width="2.6"/><path d="M16 10v18M10 15h12M5 19c1 6 6 9 11 9s10-3 11-9" fill="none" stroke-width="2.8"/>`,
    eye: `<path d="M2 16s5-9 14-9 14 9 14 9-5 9-14 9S2 16 2 16z" fill="#fff6e0"/><circle cx="16" cy="16" r="5.5" fill="#5a9ad8"/><circle cx="16" cy="16" r="2.4" fill="${O}"/>`,
    bread: `<path d="M5 14c-2-5 3-8 11-8s13 3 11 8c-.5 1-1.5 1-1.5 2v9H6.5v-9c0-1-1-1-1.5-2z" fill="#e0a050"/><path d="M11 11l2 3M16 10l1.5 3.5M21 11l1 3" fill="none" stroke="#f8d8a0" stroke-width="2"/>`,
    money: `<path d="M12 9l-3-5h14l-3 5c6 3 9 8 9 12 0 5-4 8-13 8S3 26 3 21c0-4 3-9 9-12z" fill="#c8a050"/><path d="M12 9h8" fill="none"/><path d="M18.5 15.5c-1-1-4.5-1.5-4.5.8 0 2.4 5 1.2 5 3.7 0 2.3-3.5 2-5 .8M16.5 13.5v10" fill="none" stroke="#fff6a0" stroke-width="2"/>`,
    bell: `<path d="M16 4a2 2 0 0 1 2 2c4 1 6 5 6 9v6l3 3H5l3-3v-6c0-4 2-8 6-9a2 2 0 0 1 2-2z" fill="#ffd36a"/><circle cx="16" cy="27" r="2.6" fill="#c8894a"/>`,
    fuel: `<rect x="5" y="5" width="14" height="23" rx="2" fill="#e04a3a"/><rect x="8" y="8" width="8" height="6" rx="1" fill="#fff6e0"/><path d="M19 10h3l3 4v10a2 2 0 0 1-4 0v-6h-2" fill="none" stroke-width="2.4"/>`,
    barrel: `<rect x="7" y="4" width="18" height="24" rx="4" fill="#3a7aa0"/><path d="M7 11h18M7 21h18" fill="none" stroke-width="2.6"/>`,
    toolbox: `<rect x="3" y="12" width="26" height="15" rx="2" fill="#e04a3a"/><path d="M11 12V8h10v4" fill="none" stroke-width="2.6"/><path d="M3 17h26" fill="none"/><rect x="13" y="15" width="6" height="5" rx="1" fill="#c9ced6"/>`,
    moto: `<circle cx="7" cy="22" r="4.5" fill="#3a3a44"/><circle cx="25" cy="22" r="4.5" fill="#3a3a44"/><path d="M7 22l5-8h8l5 8M12 14l-2-4h-3M20 14l3-5h3" fill="none" stroke-width="2.6"/><path d="M12 14h9l-2 5h-6z" fill="#e04a3a"/>`,
    gun: `<path d="M3 9h24v6H14l-1 2h-3l-2 9H3l2-11H3z" fill="#4a4a54"/><path d="M14 15l-1 4h-3" fill="none"/><rect x="24" y="6" width="3" height="3" fill="#4a4a54"/>`,
    scream: `<circle cx="16" cy="16" r="12.5" fill="#ffd36a"/><circle cx="11" cy="12" r="2.4" fill="#fff"/><circle cx="21" cy="12" r="2.4" fill="#fff"/><circle cx="11" cy="12.3" r=".9" fill="${O}"/><circle cx="21" cy="12.3" r=".9" fill="${O}"/><ellipse cx="16" cy="21.5" rx="3.6" ry="4.6" fill="#7a2a1a"/>`,
    boom: `<path d="M16 2l3 8 8-4-3 8 7 3-7 3 4 8-8-3-4 8-3-8-8 3 3-8-6-4 7-2-3-8 8 4z" fill="#ff8a2a"/><path d="M16 9l2 5 5-1-3 4 3 4-5-1-2 4-2-4-5 1 3-4-3-4 5 1z" fill="#ffd36a"/>`,
    siren: `<path d="M8 26v-9a8 8 0 0 1 16 0v9z" fill="#ff4a3a"/><rect x="5" y="25" width="22" height="4" rx="1.5" fill="#4a4a54"/><path d="M12 17a4 4 0 0 1 4-4" fill="none" stroke="#fff" stroke-width="2"/><path d="M3 8l3 2M29 8l-3 2M16 2v3" fill="none" stroke-width="2.6"/>`,
    dog: `<path d="M7 12c0-5 4-8 9-8s9 3 9 8v6c0 6-4 10-9 10s-9-4-9-10z" fill="#c8894a"/><path d="M7 9c-3 0-5 4-4 9 2 1 4-1 4-3zM25 9c3 0 5 4 4 9-2 1-4-1-4-3z" fill="#8a5a2a"/><circle cx="12" cy="15" r="1.6" fill="${O}"/><circle cx="20" cy="15" r="1.6" fill="${O}"/><ellipse cx="16" cy="21" rx="3" ry="2.2" fill="${O}"/>`,
    tree: `<path d="M16 2L6 15h5l-6 8h22l-6-8h5z" fill="#4a9a3a"/><rect x="14" y="23" width="4" height="7" fill="#8a5a2a"/>`,
    fist: `<path d="M7 13a3 3 0 0 1 3-3h13a3 3 0 0 1 3 3v8c0 5-3 8-8 8h-4c-4 0-7-3-7-7z" fill="#f2c79a"/><path d="M11 10v5M16 10v5M21 10v5M7 18c3 0 6 0 8 2" fill="none"/>`,
    plane: `<path d="M29 4l-9 8 2 14-3 3-5-10-6 5v4l-2 2-2-5-5-2 2-2h4l5-6L0 10l3-3 14 2 8-9c2-1 5 2 4 4z" fill="#e8eef2" transform="translate(1 1) scale(.95)"/>`,
    star: `<path d="M16 3l3.9 8.3 9.1 1.1-6.7 6.2 1.8 9L16 23.2l-8.1 4.4 1.8-9L3 12.4l9.1-1.1z" fill="#ffd36a"/>`,
    cart: `<path d="M3 6h4l3 14h14l3-10H9" fill="none" stroke-width="2.8"/><path d="M9.5 10h16.5l-2.4 8H11z" fill="#ff8a5a"/><circle cx="12" cy="25" r="2.6" fill="#4a4a54"/><circle cx="22" cy="25" r="2.6" fill="#4a4a54"/>`,
    pharm: `<circle cx="16" cy="16" r="12.5" fill="#fff"/><path d="M13 7h6v6h6v6h-6v6h-6v-6H7v-6h6z" fill="#3ec46a"/>`,
    helmet: `<path d="M4 20a12 12 0 0 1 24 0v2H4z" fill="#6a7a3a"/><path d="M2 21h28v4H2z" fill="#4a5a2a"/><path d="M10 12c2-2 5-3 7-3" fill="none" stroke="#9aaa5a" stroke-width="2"/>`,
    bunker: `<path d="M3 24a13 11 0 0 1 26 0z" fill="#8a8a7a"/><rect x="11" y="16" width="10" height="8" rx="1" fill="#3a3a36"/><path d="M11 20h10" fill="none" stroke="#ffd36a" stroke-width="2"/><path d="M1 25h30" fill="none" stroke-width="2.6"/>`,
    tower: `<path d="M11 29l2-18h6l2 18" fill="#c8a070"/><path d="M8 11h16l-2-6H10z" fill="#d04a3a"/><path d="M12 20h8M12.5 15h7" fill="none"/>`,
    antenna: `<path d="M16 12l-6 17M16 12l6 17M12 24h8M13.5 19h5" fill="none" stroke-width="2.4"/><circle cx="16" cy="9" r="3" fill="#ff5a4a"/><path d="M9 4a9 9 0 0 0 0 10M23 4a9 9 0 0 1 0 10" fill="none" stroke-width="2"/>`,
    gift: `<rect x="4" y="12" width="24" height="16" rx="2" fill="#e04a3a"/><rect x="3" y="9" width="26" height="5" rx="1.5" fill="#ff6a5a"/><path d="M16 9v19" fill="none" stroke="#ffd36a" stroke-width="3.6"/><path d="M16 9c-2-5-8-5-7-1s7 1 7 1zm0 0c2-5 8-5 7-1s-7 1-7 1z" fill="#ffd36a"/>`
  };
  const EM = { '⌚': 'watch', '📜': 'scroll', '❤': 'heart', '🧟': 'zombie', '🔨': 'hammer', '🔒': 'lock', '💬': 'talk', '✋': 'hand', '👋': 'hand', '📖': 'book', '📕': 'bookred', '👣': 'steps', '✔': 'check', '📍': 'pin', '🎒': 'pack', '🌱': 'sprout', '🩹': 'bandage', '🤝': 'group', '🔋': 'battery', '☠': 'skull', '💀': 'skull', '☀': 'sun', '⚔': 'swords', '🪓': 'axe', '🚪': 'door', '🚗': 'car', '💧': 'drop', '🛏': 'bed', '🔧': 'wrench', '🏠': 'house', '🐾': 'paw', '⚠': 'warn', '🔁': 'swap', '🛞': 'tire', '🔑': 'key', '🗑': 'trash', '🌧': 'rain', '⛈': 'storm', '🌫': 'fog', '☁': 'cloud', '🌙': 'moon', '🦺': 'vest', '🍲': 'pot', '🔩': 'nut', '🔥': 'fire', '🪵': 'log', '🎣': 'rod', '🍖': 'meat', '🪜': 'ladder', '⛏': 'pickaxe', '🫐': 'berries', '🔍': 'search', '📦': 'box', '💨': 'wind', '❔': 'question', '⛺': 'tent', '🍎': 'apple', '🌾': 'wheat', '✝': 'cross', '⚓': 'anchor', '👁': 'eye', '🍞': 'bread', '💰': 'money', '🔔': 'bell', '⛽': 'fuel', '🛢': 'barrel', '🧰': 'toolbox', '🏍': 'moto', '🔫': 'gun', '😱': 'scream', '💥': 'boom', '🚨': 'siren', '🐕': 'dog', '🌲': 'tree', '👊': 'fist', '✈': 'plane', '★': 'star', '🎁': 'gift', '🛒': 'cart', '➕': 'pharm', '🪖': 'helmet', '🗼': 'tower', '📡': 'antenna', '🚧': 'bunker' };
  const wrap = (body, cls) => `<svg class="${cls || 'ci'}" viewBox="0 0 32 32" aria-hidden="true"><g stroke="${O}" stroke-width="2" stroke-linejoin="round" stroke-linecap="round">${body}</g></svg>`;
  const svg = (name, cls) => I[name] ? wrap(I[name], cls) : '';
  const keys = Object.keys(EM).sort((a, b) => b.length - a.length).map(k => k.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));
  const RX = new RegExp('(' + keys.join('|') + ')\\uFE0F?', 'gu');
  const ESC = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
  // testo semplice → HTML con le icone al posto delle emoji (il resto viene protetto)
  const html = (s, cls) => ESC(s).replace(RX, (m, e) => svg(EM[e], cls));
  // per HTML già pronto (non protegge il testo)
  const inHtml = (s, cls) => String(s).replace(RX, (m, e) => svg(EM[e], cls));
  const lead = s => { const m = String(s).match(new RegExp('^\\s*(' + keys.join('|') + ')\\uFE0F?\\s*', 'u')); return m ? [EM[m[1]], String(s).slice(m[0].length)] : [null, String(s)]; };
  const strip = s => String(s).replace(RX, '').replace(/\s{2,}/g, ' ').trim();
  // immagini per il canvas (minimappa)
  const IMG = {};
  const img = name => { if (!I[name]) return null; if (!IMG[name]) { const im = new Image(); im.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32"><g stroke="${O}" stroke-width="2" stroke-linejoin="round" stroke-linecap="round">${I[name]}</g></svg>`); IMG[name] = im; } return IMG[name].complete ? IMG[name] : null; };
  const has = s => RX.test(s) && !(RX.lastIndex = 0);
  // sostituisce automaticamente le emoji in qualunque testo che compare nella pagina
  const SKIP = new Set(['SCRIPT', 'STYLE', 'TEXTAREA', 'INPUT', 'svg', 'g', 'TITLE']);
  const fixText = t => { if (!t.nodeValue || !has(t.nodeValue)) return; const p = t.parentNode; if (!p || SKIP.has(p.nodeName)) return; const tp = document.createElement('template'); tp.innerHTML = html(t.nodeValue); p.replaceChild(tp.content, t); };
  const walk = n => { if (n.nodeType === 3) return fixText(n); if (n.nodeType !== 1 || SKIP.has(n.nodeName)) return; if (!has(n.textContent)) return; for (const c of Array.from(n.childNodes)) walk(c); };
  const watch = root => { walk(root); new MutationObserver(ms => { for (const m of ms) { if (m.type === 'characterData') fixText(m.target); else for (const a of m.addedNodes) walk(a); } }).observe(root, { childList: true, subtree: true, characterData: true }); };
  // anche sui canvas (minimappa, cartelli): un'emoji da sola diventa l'icona disegnata
  const FT = CanvasRenderingContext2D.prototype.fillText;
  CanvasRenderingContext2D.prototype.fillText = function (t, x, y, mw) {
    const k = typeof t === 'string' && t.length <= 3 && EM[t.replace('\uFE0F', '').trim()];
    if (k) { const im = img(k); if (im) { const px = +((/(\d+(?:\.\d+)?)px/.exec(this.font) || [])[1] || 12) * 1.2, al = this.textAlign, bl = this.textBaseline, ox = al === 'center' ? -px / 2 : al === 'right' || al === 'end' ? -px : 0, oy = bl === 'middle' ? -px / 2 : bl === 'top' ? 0 : -px * .85; this.drawImage(im, x + ox, y + oy, px, px); return; } }
    return FT.call(this, t, x, y, mw);
  };
  for (const k in I) img(k); // precarica
  return { svg, html, inHtml, lead, strip, img, has, watch, EM, I };
})();
