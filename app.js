'use strict';
{
// ---------- helpers ----------
const $ = s => document.querySelector(s);
const app = $('#app');
const esc = s => String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const rnd = n => Math.floor(Math.random() * n);
const pick = a => a[rnd(a.length)];
const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = rnd(i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const today = () => { const d = new Date(); return d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate(); };
const uid = () => Math.random().toString(36).slice(2, 9);
function seeded(seed) { let h = 1779033703 ^ seed.length; for (let i = 0; i < seed.length; i++) { h = Math.imul(h ^ seed.charCodeAt(i), 3432918353); h = h << 13 | h >>> 19; }
  return () => { h = Math.imul(h ^ h >>> 16, 2246822507); h = Math.imul(h ^ h >>> 13, 3266489909); h ^= h >>> 16; return (h >>> 0) / 4294967296; }; }
function shade(hex, amt) { let n = parseInt(hex.slice(1), 16); let r = n >> 16, g = n >> 8 & 255, b = n & 255;
  const f = v => clamp(Math.round(amt > 0 ? v + (255 - v) * amt : v * (1 + amt)), 0, 255);
  return '#' + [f(r), f(g), f(b)].map(v => v.toString(16).padStart(2, '0')).join(''); }
const BYID = Object.fromEntries(BREEDS.map(b => [b.id, b]));
const REAL = BREEDS.filter(b => b.group !== 'All');
const GROUPNAMES = Object.keys(GROUPS);

// ---------- storage ----------
const KEY = 'waggle-ridge-v1';
let S;
function load() { try { S = JSON.parse(localStorage.getItem(KEY)); } catch (e) { S = null; }
  if (!S || !Array.isArray(S.players)) S = { players: [], cur: null, sound: true, speak: true }; }
function save() { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} }
const P = () => S.players.find(p => p.id === S.cur);
function newPlayer(name, avatar) {
  return { id: uid(), name, avatar, biscuits: 30, xp: 0, book: [], badges: [], kennel: [], homes: [], cap: 3, qs: {},
    waiting: { day: '', dogs: [] },
    stats: { right: 0, wrong: 0, streak: 0, best: 0, byCat: {}, games: {}, rescued: 0, homes: 0, tricks: 0, walks: 0, perfectSnack: false, perfectSort: false, bestTF: 0 },
    created: Date.now() };
}

// ---------- sound & speech ----------
let actx;
function beep(kind) {
  if (!S.sound) return;
  try { actx = actx || new (window.AudioContext || window.webkitAudioContext)();
    const notes = { good: [660, 880], bad: [300, 220], click: [1500], coin: [988, 1319], fan: [523, 659, 784, 1047] }[kind] || [600];
    notes.forEach((f, i) => { const o = actx.createOscillator(), g = actx.createGain(); o.type = kind === 'click' ? 'square' : 'triangle';
      o.frequency.value = f; const t = actx.currentTime + i * .09; g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(.18, t + .01);
      g.gain.exponentialRampToValueAtTime(.0001, t + (kind === 'click' ? .05 : .18)); o.connect(g).connect(actx.destination); o.start(t); o.stop(t + .2); });
  } catch (e) {}
}
function say(text) { try { speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(text); u.rate = .98; speechSynthesis.speak(u); } catch (e) {} }

// ---------- icons ----------
const IC = {
  paw: c => `<svg viewBox="0 0 40 40"><g fill="${c}"><ellipse cx="20" cy="27" rx="9" ry="7.5"/><ellipse cx="9" cy="17" rx="4" ry="5"/><ellipse cx="31" cy="17" rx="4" ry="5"/><ellipse cx="15" cy="9" rx="4" ry="5"/><ellipse cx="25" cy="9" rx="4" ry="5"/></g></svg>`,
  bone: c => `<svg viewBox="0 0 40 40"><path fill="${c}" d="M9 13a4.5 4.5 0 1 1 6-5l10 10a4.5 4.5 0 1 1 5 6 4.5 4.5 0 1 1-6 5L14 19a4.5 4.5 0 1 1-5-6z"/></svg>`,
  house: c => `<svg viewBox="0 0 40 40"><path fill="${c}" d="M4 19 20 6l16 13v15H4z"/><path fill="#fff" d="M15 34V24a5 5 0 0 1 10 0v10z"/></svg>`,
  q: c => `<svg viewBox="0 0 40 40"><circle cx="20" cy="20" r="16" fill="${c}"/><text x="20" y="28" text-anchor="middle" font-size="22" font-weight="800" fill="#fff" font-family="Nunito">?</text></svg>`,
  eye: c => `<svg viewBox="0 0 40 40"><path fill="${c}" d="M2 20s7-11 18-11 18 11 18 11-7 11-18 11S2 20 2 20z"/><circle cx="20" cy="20" r="6" fill="#fff"/><circle cx="20" cy="20" r="3" fill="#18233a"/></svg>`,
  click: c => `<svg viewBox="0 0 40 40"><rect x="7" y="9" width="26" height="22" rx="9" fill="${c}"/><circle cx="20" cy="20" r="6" fill="#fff"/></svg>`,
  sort: c => `<svg viewBox="0 0 40 40"><g fill="${c}"><rect x="4" y="6" width="14" height="12" rx="3"/><rect x="22" y="6" width="14" height="12" rx="3"/><rect x="4" y="22" width="14" height="12" rx="3"/><rect x="22" y="22" width="14" height="12" rx="3"/></g></svg>`,
  apple: c => `<svg viewBox="0 0 40 40"><path fill="${c}" d="M20 12c-4-4-14-3-14 8 0 9 6 16 10 16 2 0 3-1 4-1s2 1 4 1c4 0 10-7 10-16 0-11-10-12-14-8z"/><path fill="#3f8a3f" d="M20 12c0-5 3-8 7-8-1 4-3 7-7 8z"/></svg>`,
  bolt: c => `<svg viewBox="0 0 40 40"><path fill="${c}" d="M23 3 7 23h11l-3 14 18-21H22z"/></svg>`,
  book: c => `<svg viewBox="0 0 40 40"><path fill="${c}" d="M6 7h11a4 4 0 0 1 3 2 4 4 0 0 1 3-2h11v25H23a3 3 0 0 0-3 2 3 3 0 0 0-3-2H6z"/></svg>`,
  medal: c => `<svg viewBox="0 0 40 40"><path fill="#5aa9e6" d="M12 2h6l3 10h-6zM28 2h-6l-3 10h6z"/><circle cx="20" cy="25" r="12" fill="${c}"/><path fill="#fff" d="m20 17 2.4 5 5.4.6-4 3.7 1.1 5.3L20 29l-4.9 2.6 1.1-5.3-4-3.7 5.4-.6z"/></svg>`,
  heart: c => `<svg viewBox="0 0 40 40"><path fill="${c}" d="M20 35S4 25 4 14a8 8 0 0 1 16-3 8 8 0 0 1 16 3c0 11-16 21-16 21z"/></svg>`,
  biscuit: `<svg viewBox="0 0 40 40"><path fill="#e3a23d" stroke="#a8691b" stroke-width="2" d="M9 14a5 5 0 1 1 7-6l8 8a5 5 0 1 1 6 7 5 5 0 1 1-7 6l-8-8a5 5 0 1 1-6-7z"/></svg>`,
  speaker: `<svg viewBox="0 0 24 24"><path fill="currentColor" d="M3 9v6h4l5 4V5L7 9zm13 3a4 4 0 0 0-2-3.5v7A4 4 0 0 0 16 12zm-2-8v2a7 7 0 0 1 0 12v2a9 9 0 0 0 0-16z"/></svg>`
};

// ---------- dog drawing ----------
function dogSVG(look, o = {}) {
  const L = Object.assign({ ears: 'flop', c1: '#c98a43', c2: '#ffffff', pat: 'solid', snout: 'med', tail: 'up' }, look);
  const c1 = L.c1, c2 = L.c2, dk = shade(c1, -.28), ink = '#231c1a';
  const muz = L.pat === 'mask' ? c2 : shade(c1, .45);
  const tail = { up: 'M80 88 Q98 80 100 58', curl: 'M80 84 Q104 80 96 64 Q90 56 86 66', down: 'M80 92 Q96 96 100 108' }[L.tail];
  let pat = '', face = '';
  if (L.pat === 'saddle') pat = `<ellipse cx="60" cy="80" rx="21" ry="11" fill="${c2}"/>`;
  if (L.pat === 'mask') pat = `<ellipse cx="60" cy="90" rx="12" ry="14" fill="${c2}"/>`, face = `<path d="M55 30 Q60 26 65 30 L64 46 L56 46Z" fill="${c2}"/>`;
  if (L.pat === 'patch') pat = `<ellipse cx="70" cy="80" rx="11" ry="9" fill="${c2}"/>`, face = `<circle cx="49" cy="40" r="9" fill="${c2}"/>`;
  if (L.pat === 'spots') { const r = seeded(c1 + c2 + L.ears); for (let i = 0; i < 14; i++) pat += `<circle cx="${40 + r() * 40}" cy="${70 + r() * 28}" r="${1.6 + r() * 2.6}" fill="${c2}"/>`;
    for (let i = 0; i < 5; i++) face += `<circle cx="${42 + r() * 36}" cy="${26 + r() * 16}" r="${1.2 + r() * 2}" fill="${c2}"/>`; }
  const paws = L.pat === 'socks' ? c2 : c1;
  const fluff = L.fluff ? [[40, 30], [80, 30], [37, 46], [83, 46], [46, 22], [74, 22]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="7" fill="${c1}"/>`).join('') : '';
  const bodyFluff = L.fluff ? `<circle cx="42" cy="78" r="8" fill="${c1}"/><circle cx="78" cy="78" r="8" fill="${c1}"/>` : '';
  const sn = { short: [12, 7, 49], med: [10, 8, 50], long: [9, 10, 52] }[L.snout];
  let backEars = '', frontEars = '';
  if (L.ears === 'point') backEars = `<path d="M38 34 L42 6 L58 24Z" fill="${c1}"/><path d="M82 34 L78 6 L62 24Z" fill="${c1}"/><path d="M42 28 L44 13 L52 24Z" fill="#f2a7a7"/><path d="M78 28 L76 13 L68 24Z" fill="#f2a7a7"/>`;
  if (L.ears === 'round') backEars = `<ellipse cx="41" cy="18" rx="9" ry="14" transform="rotate(-22 41 18)" fill="${c1}"/><ellipse cx="79" cy="18" rx="9" ry="14" transform="rotate(22 79 18)" fill="${c1}"/><ellipse cx="41" cy="19" rx="5" ry="9" transform="rotate(-22 41 19)" fill="#f2a7a7"/><ellipse cx="79" cy="19" rx="5" ry="9" transform="rotate(22 79 19)" fill="#f2a7a7"/>`;
  if (L.ears === 'flop') frontEars = `<ellipse cx="38" cy="45" rx="8.5" ry="16" transform="rotate(14 38 45)" fill="${dk}"/><ellipse cx="82" cy="45" rx="8.5" ry="16" transform="rotate(-14 82 45)" fill="${dk}"/>`;
  if (L.ears === 'fold') frontEars = `<path d="M38 30 Q44 16 56 22 Q48 30 44 40Z" fill="${dk}"/><path d="M82 30 Q76 16 64 22 Q72 30 76 40Z" fill="${dk}"/>`;
  const cls = ['dog', o.pose ? 'p-' + o.pose : ''].join(' ');
  return `<svg class="dogpic ${o.sm ? 'sm' : ''} ${o.sil ? 'sil' : ''}" viewBox="0 0 120 118" role="img" aria-label="${esc(o.label || 'A cartoon dog')}"><g class="${cls}">
  <ellipse cx="60" cy="112" rx="34" ry="5" fill="rgba(0,0,0,.12)"/>
  <g class="all">
   <g class="tail"><path d="${tail}" stroke="${c1}" stroke-width="8" fill="none" stroke-linecap="round"/></g>
   ${bodyFluff}<ellipse cx="60" cy="86" rx="25" ry="21" fill="${c1}"/>${pat}
   <ellipse class="pawL" cx="49" cy="105" rx="8.5" ry="5.5" fill="${paws}"/>
   <ellipse class="pawR" cx="71" cy="105" rx="8.5" ry="5.5" fill="${paws}"/>
   <rect x="45" y="62" width="30" height="6" rx="3" fill="#e8452c"/><circle cx="60" cy="70" r="3.4" fill="#f0a72e"/>
   <g class="head">${backEars}${fluff}
    <circle cx="60" cy="40" r="23" fill="${c1}"/>${face}
    <ellipse cx="60" cy="${sn[2]}" rx="${sn[0]}" ry="${sn[1]}" fill="${muz}"/>
    <ellipse cx="60" cy="${sn[2] - sn[1] + 3}" rx="5.2" ry="3.6" fill="${ink}"/>
    <path class="mc" d="M54 ${sn[2] + 3} Q60 ${sn[2] + 8} 66 ${sn[2] + 3}" stroke="${ink}" stroke-width="2" fill="none" stroke-linecap="round"/>
    <g class="mo"><ellipse cx="60" cy="${sn[2] + 5}" rx="5" ry="4.5" fill="#7a1f2b"/><ellipse cx="60" cy="${sn[2] + 7.5}" rx="3.5" ry="2.4" fill="#f27c8c"/></g>
    <circle cx="50" cy="37" r="3.8" fill="${ink}"/><circle cx="70" cy="37" r="3.8" fill="${ink}"/>
    <circle cx="51.3" cy="35.7" r="1.2" fill="#fff"/><circle cx="71.3" cy="35.7" r="1.2" fill="#fff"/>
    ${frontEars}
   </g>
  </g></g></svg>`;
}
const MIXCOLORS = [['#9b6a43', '#f1e6d6'], ['#2b2523', '#ffffff'], ['#d9a066', '#fff4e3'], ['#6e6a66', '#f5f2ee'], ['#b4532a', '#3a2a22'], ['#e8cfa3', '#9c7a52'], ['#5a3a29', '#c88d5a']];
function mixLook(r) { const [c1, c2] = MIXCOLORS[Math.floor(r() * MIXCOLORS.length)];
  const k = a => a[Math.floor(r() * a.length)];
  return { ears: k(['flop', 'fold', 'point', 'flop']), c1, c2, pat: k(['solid', 'patch', 'mask', 'socks', 'spots']), fluff: r() < .3 ? 1 : 0, snout: k(['med', 'long', 'short', 'med']), tail: k(['up', 'curl', 'down']) }; }

// ---------- progress ----------
const level = p => 1 + Math.floor(Math.sqrt(p.xp / 30));
const lvlStart = l => 30 * (l - 1) * (l - 1);
const tier = p => Math.min(3, 1 + Math.floor((level(p) - 1) / 2));
function addB(n) { const p = P(); p.biscuits = Math.max(0, p.biscuits + n); }
function addXP(n) { const p = P(); const before = level(p); p.xp += n; if (level(p) > before) { toast('Level up! You are now level ' + level(p) + '.'); beep('fan'); } }
function unlock(id) { const p = P(); if (id && BYID[id] && !p.book.includes(id)) { p.book.push(id); toast('New breed card: ' + BYID[id].name); return true; } return false; }
function checkBadges() { const p = P(); BADGES.forEach(b => { if (!p.badges.includes(b.id) && b.test(p)) { p.badges.push(b.id); toast('Badge earned: ' + b.name); beep('fan'); } }); }
function game(id) { const st = P().stats; st.games[id] = (st.games[id] || 0) + 1; }
function toast(msg) { const t = document.createElement('div'); t.className = 'toast'; t.textContent = msg; $('#toasts').appendChild(t); setTimeout(() => t.remove(), 3200); }

// ---------- dogs in care ----------
const AGES = ['a puppy, about 4 months old', 'a puppy, about 7 months old', 'about 1 year old', 'about 2 years old', 'about 3 years old', 'about 5 years old', 'about 8 years old, a gentle senior'];
function genDog(r, taken) {
  const mutt = r() < .22;
  const breed = mutt ? BYID.mutt : REAL[Math.floor(r() * REAL.length)];
  let name; let tries = 0; do { name = DOG_NAMES[Math.floor(r() * DOG_NAMES.length)]; } while (taken.includes(name) && tries++ < 30);
  taken.push(name);
  return { id: uid(), name, breed: breed.id, look: mutt ? mixLook(r) : breed.look, trait: TRAITS[Math.floor(r() * TRAITS.length)],
    found: FOUND[Math.floor(r() * FOUND.length)], age: AGES[Math.floor(r() * AGES.length)], food: 55, fun: 50, clean: 45, tricks: [], vet: false, t: Date.now(), walkAt: 0, playAt: 0 };
}
function takenNames(p) { return p.kennel.map(d => d.name).concat(p.waiting.dogs.map(d => d.name)); }
function ensureWaiting(p) {
  const d = today();
  if (p.waiting.day !== d) { const r = seeded(p.id + d); const taken = takenNames(p); while (p.waiting.dogs.length < 3) p.waiting.dogs.push(genDog(r, taken)); p.waiting.day = d; save(); }
}
function decay(dog) { const h = (Date.now() - dog.t) / 36e5; if (h <= 0) return;
  dog.food = Math.max(20, dog.food - 6 * h); dog.fun = Math.max(20, dog.fun - 5 * h); dog.clean = Math.max(20, dog.clean - 2.5 * h); dog.t = Date.now(); }
const happy = d => Math.round((d.food + d.fun + d.clean) / 3);
const ready = d => d.vet && d.tricks.length >= 3 && happy(d) >= 75;
const breedName = d => d.breed === 'mutt' ? 'Mixed breed' : BYID[d.breed].name;

// ---------- navigation ----------
let timers = [], G = {}, screen = 'home';
function clearTimers() { timers.forEach(clearTimeout); timers.forEach(clearInterval); timers = []; }
function go(name, arg) { clearTimers(); try { speechSynthesis.cancel(); } catch (e) {} screen = name; closeModal(); SCREENS[name](arg); save(); window.scrollTo(0, 0); }
function hdr(title) { const p = P(); const l = level(p), a = lvlStart(l), b = lvlStart(l + 1);
  return `<div class="top"><button class="back" data-act="go" data-arg="home">← Ridge</button><h2>${esc(title)}</h2>
  <span class="chip" title="Biscuits">${IC.biscuit}<span id="bis">${p.biscuits}</span></span>
  <div class="lvl"><b>Level ${l}</b><div class="bar"><i style="width:${Math.round(100 * (p.xp - a) / (b - a))}%"></i></div></div></div>`; }
function refreshTop() { const el = $('#bis'); if (el) el.textContent = P().biscuits; }
function openModal(html) { $('#modalBody').innerHTML = html; $('#modal').hidden = false; }
function closeModal() { const m = $('#modal'); if (m) m.hidden = true; }

// ---------- screens ----------
const SCREENS = {};

SCREENS.players = () => {
  app.innerHTML = `<section class="scene">${landSVG([])}<div class="title"><h1>Waggle Ridge Rescue</h1><p>Rescue dogs, train them, and find them forever homes.</p></div></section>
  <h2 style="margin-top:22px">Who's playing?</h2>
  <div class="players">${S.players.map(p => `<button class="pl" data-act="choose" data-arg="${p.id}">${dogSVG(BYID[p.avatar].look, { sm: 1, label: p.name + "'s pup" })}<b>${esc(p.name)}</b><span>Level ${level(p)} · ${p.homes.length} homes found</span></button>`).join('')}
  <button class="pl" data-act="go" data-arg="newPlayer">${dogSVG({ c1: '#cfd8e3', c2: '#fff', ears: 'flop' }, { sm: 1, label: 'New player' })}<b>New player</b><span>Start a new rescue</span></button></div>
  <p style="margin-top:26px"><button class="btn" data-act="go" data-arg="grownups">Grown-ups</button></p>`;
};

const AVATARS = ['lab', 'border', 'husky', 'corgi', 'dalmatian', 'beagle', 'golden', 'shiba'];
SCREENS.newPlayer = () => {
  G = { avatar: 'lab' };
  app.innerHTML = `<div class="top"><button class="back" data-act="go" data-arg="players">← Back</button><h2>New rescuer</h2></div>
  <div class="card" style="max-width:640px;margin:0 auto"><form id="np"><label for="nm">Your name</label><input id="nm" type="text" maxlength="16" autocomplete="off" required>
  <label>Pick your own pup</label><div class="pick">${AVATARS.map(a => `<button type="button" class="${a === 'lab' ? 'on' : ''}" data-act="avatar" data-arg="${a}" aria-label="${BYID[a].name}">${dogSVG(BYID[a].look, { sm: 1, label: BYID[a].name })}</button>`).join('')}</div>
  <p class="muted small">You start with 30 biscuits. Earn more by playing games, then use them to rescue and care for dogs.</p>
  <button class="btn go" style="width:100%;margin-top:8px">Open my rescue</button></form></div>`;
  $('#np').addEventListener('submit', e => { e.preventDefault(); const n = $('#nm').value.trim(); if (!n) return;
    const p = newPlayer(n.slice(0, 16), G.avatar); S.players.push(p); S.cur = p.id; save(); go('home'); toast('Welcome to Waggle Ridge, ' + n + '!'); });
  $('#nm').focus();
};

function landSVG(dogs) {
  const spots = [[150, 250], [300, 268], [470, 258], [610, 272], [720, 252], [80, 290]];
  return `<svg class="land" viewBox="0 0 800 360" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
   <circle class="sun" cx="690" cy="70" r="38"/>
   <g fill="#fff" opacity=".85"><ellipse cx="160" cy="80" rx="46" ry="16"/><ellipse cx="190" cy="70" rx="30" ry="16"/><ellipse cx="520" cy="56" rx="38" ry="12"/></g>
   <path class="h1" d="M0 210 Q140 140 300 190 T620 170 T800 180 V360 H0z"/>
   <path class="h2" d="M0 250 Q200 200 420 236 T800 226 V360 H0z"/>
   <g><rect x="530" y="150" width="120" height="80" fill="#e8452c"/><path d="M520 154 L590 104 L660 154Z" fill="#c4331d"/><rect x="574" y="186" width="32" height="44" rx="14" fill="#5a2a1d"/>
   <rect x="546" y="118" width="88" height="24" rx="6" fill="#18233a"/><text class="sign" x="590" y="137" text-anchor="middle">RESCUE</text>
   <rect x="546" y="168" width="20" height="16" fill="#ffe7a8"/><rect x="614" y="168" width="20" height="16" fill="#ffe7a8"/></g>
   <g fill="#7a4a2a"><rect x="96" y="160" width="10" height="50"/><rect x="740" y="150" width="10" height="56"/></g>
   <circle cx="101" cy="146" r="30" class="h3"/><circle cx="745" cy="136" r="28" class="h3"/>
   <path class="pa" d="M590 232 Q520 268 430 284 T200 340 L260 360 Q430 320 520 290 T612 232z"/>
   <path class="h3" d="M0 300 Q220 270 440 310 T800 300 V360 H0z" opacity=".9"/>
   <g stroke="#fff" stroke-width="5" opacity=".9"><path d="M0 318 H800"/><path d="M20 300 V336 M80 300 V336 M140 300 V336 M200 300 V336 M260 300 V336 M320 300 V336 M380 300 V336 M440 300 V336 M500 300 V336 M560 300 V336 M620 300 V336 M680 300 V336 M740 300 V336 M800 300 V336"/></g>
   ${dogs.slice(0, 6).map((d, i) => { const [x, y] = spots[i]; return `<g transform="translate(${x - 45} ${y - 88})"><svg width="90" height="88" viewBox="0 0 120 118">${dogSVG(d.look, { pose: ready(d) ? 'happy' : '' }).replace(/^<svg[^>]*>/, '').replace(/<\/svg>$/, '')}</svg>
     <rect x="${45 - d.name.length * 4.5 - 8}" y="88" width="${d.name.length * 9 + 16}" height="22" rx="11" fill="#fff" opacity=".92"/><text class="tag" x="45" y="104" text-anchor="middle">${esc(d.name)}</text></g>`; }).join('')}
  </svg>`;
}

const TILES = [
  ['kennel', 'Kennel', 'house', '#e8452c', p => `${p.kennel.length} of ${p.cap} dogs in your care`],
  ['rescue', 'Rescue center', 'heart', '#d6457a', p => { ensureWaiting(p); return `${p.waiting.dogs.length} dogs waiting for you`; }],
  ['train', 'Clicker class', 'click', '#f08a24', () => 'Teach your dogs tricks'],
  ['quiz', 'Quiz trail', 'q', '#3c7dd9', () => 'Science, care, training, history and words'],
  ['who', 'Who am I?', 'paw', '#7b5cd6', () => 'Guess the breed from clues'],
  ['body', 'Read the dog', 'eye', '#1f8a8a', () => 'What is this dog feeling?'],
  ['sort', 'Group sort', 'sort', '#4a9b55', () => 'Match breeds to their groups'],
  ['snacks', 'Safe snacks', 'apple', '#c4331d', () => 'Safe for dogs, or not?'],
  ['tf', 'Lightning round', 'bolt', '#e0a400', p => p.stats.bestTF ? 'Best score: ' + p.stats.bestTF : '60 seconds of true or false'],
  ['book', 'Breed book', 'book', '#2d6cb5', p => `${p.book.length} of ${BREEDS.length} cards`],
  ['badges', 'Badges', 'medal', '#f0a72e', p => `${p.badges.length} of ${BADGES.length} earned`],
  ['tails', 'Happy tails', 'heart', '#e8452c', p => `${p.homes.length} dogs in forever homes`]
];
SCREENS.home = () => {
  const p = P(); if (!p) return go('players');
  p.kennel.forEach(decay); ensureWaiting(p);
  const l = level(p), a = lvlStart(l), b = lvlStart(l + 1);
  const hint = !p.kennel.length && !p.homes.length ? (p.biscuits >= 20 ? 'Dogs are waiting at the Rescue center. You have enough biscuits to rescue one!' : 'Play a game to earn biscuits, then rescue your first dog.')
    : p.kennel.some(ready) ? 'A dog is ready for a forever home. Visit the Kennel!' : p.kennel.some(d => happy(d) < 50) ? 'Someone in the kennel is missing you.' : 'Every dog needs a vet check, three tricks and a happy heart before going home.';
  app.innerHTML = `<section class="scene">${landSVG(p.kennel)}<div class="title"><h1>Waggle Ridge Rescue</h1><p>${esc(hint)}</p></div>
   <div class="who"><span class="chip">${IC.biscuit}${p.biscuits}</span><span class="chip">Level ${l}</span><button class="chip" style="border:0" data-act="go" data-arg="players">${esc(p.name)} ▾</button></div></section>
  <div class="bar" style="margin-top:12px" title="Progress to next level"><i style="width:${Math.round(100 * (p.xp - a) / (b - a))}%"></i></div>
  <h3 class="sec">Take care of dogs</h3><div class="tiles">${TILES.slice(0, 3).map(tile).join('')}</div>
  <h3 class="sec">Earn biscuits</h3><div class="tiles">${TILES.slice(3, 9).map(tile).join('')}</div>
  <h3 class="sec">Your collection</h3><div class="tiles">${TILES.slice(9).map(tile).join('')}</div>
  <p style="margin-top:28px" class="row"><button class="btn" data-act="go" data-arg="grownups">Grown-ups</button><button class="btn" data-act="sound">Sound: ${S.sound ? 'on' : 'off'}</button></p>`;
  function tile([id, name, ic, col, sub]) { return `<button class="tile" data-act="go" data-arg="${id}"><span class="ic" style="background:${col}22">${IC[ic](col)}</span><span><b>${name}</b><span>${esc(sub(p))}</span></span></button>`; }
};

// Kennel
SCREENS.kennel = () => {
  const p = P(); p.kennel.forEach(decay);
  const body = p.kennel.length ? `<div class="grid">${p.kennel.map(dogCard).join('')}</div>`
    : `<div class="card empty">${dogSVG(BYID.mutt.look, { sm: 1, pose: 'look' })}<h3>Your kennel is empty</h3><p class="muted">Dogs are waiting at the Rescue center.</p><button class="btn go" data-act="go" data-arg="rescue">Go to the Rescue center</button></div>`;
  app.innerHTML = hdr('Kennel') + body + `<p class="muted small" style="margin-top:16px">Needs go down slowly over time, but the dogs are always safe. They just miss you.</p>`;
};
function dogCard(d) {
  const nb = (lbl, v) => `<div class="need"><span>${lbl}</span><div class="bar"><i class="${v < 50 ? 'lo' : 'ok'}" style="width:${Math.round(v)}%"></i></div><span>${Math.round(v)}</span></div>`;
  const now = Date.now(), wl = Math.ceil((d.walkAt - now) / 60000), pl = Math.ceil((d.playAt - now) / 60000);
  return `<article class="card">${dogSVG(d.look, { sm: 1, pose: happy(d) < 50 ? 'tuck' : '', label: d.name })}
  <h3 style="text-align:center">${esc(d.name)}</h3><p class="muted small" style="text-align:center">${esc(breedName(d))}, ${esc(d.age)}. ${esc(d.name)} ${esc(d.trait)}.</p>
  ${nb('Food', d.food)}${nb('Fun', d.fun)}${nb('Clean', d.clean)}
  <p style="margin:8px 0 4px;font-weight:800">Tricks</p><div class="tricks">${d.tricks.length ? d.tricks.map(t => `<span>${esc(TRICKS.find(x => x.id === t).name)}</span>`).join('') : '<span class="muted">None yet</span>'}</div>
  <ul class="check"><li class="${d.vet ? 'y' : 'n'}">${d.vet ? '✓' : '○'} Vet check</li><li class="${d.tricks.length >= 3 ? 'y' : 'n'}">${d.tricks.length >= 3 ? '✓' : '○'} Knows 3 tricks (${d.tricks.length})</li><li class="${happy(d) >= 75 ? 'y' : 'n'}">${happy(d) >= 75 ? '✓' : '○'} Happiness 75 or more (${happy(d)})</li></ul>
  <div class="acts">
   <button class="btn" data-act="feed" data-arg="${d.id}">Feed · 2 biscuits</button>
   <button class="btn" data-act="walk" data-arg="${d.id}" ${wl > 0 ? 'disabled' : ''}>${wl > 0 ? 'Walk in ' + wl + ' min' : 'Go for a walk'}</button>
   <button class="btn" data-act="brush" data-arg="${d.id}">Brush</button>
   <button class="btn" data-act="play" data-arg="${d.id}" ${pl > 0 ? 'disabled' : ''}>${pl > 0 ? 'Play in ' + pl + ' min' : 'Play fetch'}</button>
   <button class="btn" data-act="vet" data-arg="${d.id}" ${d.vet ? 'disabled' : ''}>${d.vet ? 'Vet check done' : 'Vet check · 10'}</button>
   <button class="btn" data-act="trainDog" data-arg="${d.id}" ${d.tricks.length >= TRICKS.length ? 'disabled' : ''}>Train a trick</button>
  </div>
  ${ready(d) ? `<button class="btn go" style="width:100%;margin-top:10px" data-act="adopt" data-arg="${d.id}">Find ${esc(d.name)} a forever home</button>` : ''}
  </article>`;
}
const WALK_FACTS = ['Sniffing is like reading the news for a dog. A slow "sniff walk" tires a dog out as much as a run.', 'Most dogs need some exercise every day. Busy herding breeds need lots.', 'On hot days, walk early or late, and check the pavement with the back of your hand.', 'Picking up after your dog keeps parks and sidewalks clean for everyone.', 'Letting a dog sniff where other dogs have been tells it who has walked by.', 'Always use a leash where the rules say so. It keeps dogs safe from cars.'];
const BRUSH_FACTS = ['Brushing spreads natural oils that keep a coat shiny.', 'Double-coated dogs like huskies "blow" their undercoat about twice a year.', 'Brushing is a good time to check for ticks, bumps and burrs.', 'Long nails can hurt. Dogs need regular nail trims too.'];
const FEED_FACTS = ['Dogs do best with meals at regular times.', 'Treats should only be a small part of what a dog eats each day.', 'Puppies usually eat more often than grown-up dogs.', 'Fresh water matters just as much as food.'];
function getDog(id) { return P().kennel.find(d => d.id === id); }

// Rescue center
SCREENS.rescue = () => {
  const p = P(); ensureWaiting(p);
  const full = p.kennel.length >= p.cap;
  app.innerHTML = hdr('Rescue center') + `<p class="muted">Rescuing a dog costs 20 biscuits for food, a bed and a collar. New dogs arrive every day.</p>
  ${full ? `<div class="card" style="margin:12px 0"><b>Your kennel is full.</b> Find a dog a forever home, or build another kennel run.</div>` : ''}
  <div class="grid">${p.waiting.dogs.map(d => `<article class="card">${dogSVG(d.look, { sm: 1, pose: 'look', label: d.name })}
   <h3 style="text-align:center">${esc(d.name)}</h3><p class="muted small" style="text-align:center">${esc(breedName(d))}, ${esc(d.age)}</p>
   <p>${esc(d.name)} ${esc(d.found)}, and ${esc(d.trait)}.</p>
   <button class="btn go" style="width:100%" data-act="rescueDog" data-arg="${d.id}" ${full || p.biscuits < 20 ? 'disabled' : ''}>Rescue ${esc(d.name)} · 20 biscuits</button></article>`).join('') || '<div class="card empty"><h3>Everyone has been rescued</h3><p class="muted">New dogs arrive tomorrow, or when one of yours finds a home.</p></div>'}</div>
  ${p.cap < 6 ? `<div class="card row" style="margin-top:16px;justify-content:space-between"><span><b>Build another kennel run</b><br><span class="muted small">Room for ${p.cap + 1} dogs</span></span><button class="btn gold" data-act="upgrade" ${p.biscuits < 60 ? 'disabled' : ''}>Build · 60 biscuits</button></div>` : ''}`;
};

// Happy tails
SCREENS.tails = () => {
  const p = P();
  app.innerHTML = hdr('Happy tails') + (p.homes.length ? `<div class="grid">${p.homes.slice().reverse().map(h => `<article class="card">${dogSVG(h.look, { sm: 1, pose: 'happy', label: h.name })}
   <h3 style="text-align:center">${esc(h.name)}</h3><p class="muted small" style="text-align:center">${esc(h.breedName)} · knows ${h.tricks} tricks</p><p>Now lives with ${esc(h.family)}.</p><p class="muted small">${esc(h.date)}</p></article>`).join('')}</div>`
    : `<div class="card empty"><h3>No forever homes yet</h3><p class="muted">When a dog has a vet check, knows three tricks and is happy, you can find it a family.</p></div>`);
};

// Clicker class
SCREENS.train = (dogId) => {
  const p = P();
  if (!dogId) {
    app.innerHTML = hdr('Clicker class') + `<div class="card"><p><b>How clicker training works:</b> trainers click the instant a dog does the right thing, then give a treat. The click says "Yes, that!" Good timing is everything.</p>
    <p>Watch your dog. Tap <b>Click!</b> (or press the space bar) right when it does the trick. Clicking at the wrong moment teaches the wrong thing. Get 4 good clicks in a lesson and your dog learns the trick.</p></div>
    <h3 class="sec">Who is training today?</h3>
    ${p.kennel.length ? `<div class="grid">${p.kennel.map(d => `<button class="tile" data-act="trainDog" data-arg="${d.id}" ${d.tricks.length >= TRICKS.length ? 'disabled' : ''}><span class="ic">${dogSVG(d.look, { sm: 1 })}</span><span><b>${esc(d.name)}</b><span>${d.tricks.length} of ${TRICKS.length} tricks</span></span></button>`).join('')}</div>`
      : `<div class="card empty"><p>You need a dog to train. Rescue one first, or practice with Pip, the rescue's helper dog.</p><button class="btn go" data-act="trainDog" data-arg="pip">Practice with Pip</button></div>`}`;
    return;
  }
  const dog = dogId === 'pip' ? { id: 'pip', name: 'Pip', look: BYID.jrt.look, tricks: [] } : getDog(dogId);
  if (!dog) return go('train');
  app.innerHTML = hdr('Clicker class') + `<h3 class="sec">Pick a trick for ${esc(dog.name)}</h3><div class="tiles">${TRICKS.map((t, i) => {
    const has = dog.tricks.includes(t.id); const lock = !has && i > dog.tricks.length + 1;
    return `<button class="tile" data-act="lesson" data-arg="${dog.id}|${t.id}" ${has || lock ? 'disabled' : ''}><span class="ic" style="background:#f08a2422">${IC.click('#f08a24')}</span><span><b>${t.name}</b><span>${has ? 'Learned' : lock ? 'Learn easier tricks first' : 'Click when ' + esc(dog.name) + ' ' + t.say}</span></span></button>`; }).join('')}</div>`;
};
function lesson(dogId, trickId) {
  const dog = dogId === 'pip' ? { id: 'pip', name: 'Pip', look: BYID.jrt.look, tricks: [] } : getDog(dogId);
  const tr = TRICKS.find(t => t.id === trickId);
  const n = TRICKS.indexOf(tr);
  G = { dog, tr, i: 0, good: 0, total: 10, cur: null, marked: false, res: [], win: Math.max(750, 1500 - n * 110) };
  // build a sequence with at least 5 targets
  const seq = shuffle(Array(5).fill('T').concat(Array(5).fill('D')));
  G.seq = seq;
  app.innerHTML = hdr('Clicker class') + `<div class="qwrap"><div class="qmeta"><span>Teaching ${esc(dog.name)}: ${tr.name}</span><span id="gscore">Good clicks: 0 of 4</span></div>
  <div class="stage"><div id="stageDog">${dogSVG(dog.look, { label: dog.name })}</div><div class="cap" id="cap">Get ready…</div></div>
  <div class="dots" id="dots" style="margin-top:10px">${seq.map(() => '<i></i>').join('')}</div>
  <div style="text-align:center"><button class="clickbtn" data-act="click">Click!</button></div>
  <p class="muted small" style="text-align:center">Click only when ${esc(dog.name)} ${tr.say}.</p></div>`;
  timers.push(setTimeout(nextBeat, 1200));
}
function nextBeat() {
  if (screen !== 'train') return;
  if (G.i >= G.total) return endLesson();
  const t = G.seq[G.i] === 'T';
  const act = t ? { pose: G.tr.pose, say: G.tr.say, t: true } : Object.assign({ t: false }, pick(DISTRACT.concat(TRICKS.filter(x => x.id !== G.tr.id).slice(0, 2).map(x => ({ pose: x.pose, say: x.say })))));
  G.cur = act; G.marked = false; G.i++;
  $('#stageDog').innerHTML = dogSVG(G.dog.look, { pose: act.pose, label: G.dog.name });
  $('#cap').textContent = G.dog.name + ' ' + act.say + (act.pose === 'speak' ? '. Woof!' : '');
  timers.push(setTimeout(() => { if (screen !== 'train') return;
    $('#stageDog').innerHTML = dogSVG(G.dog.look, { label: G.dog.name });
    if (G.cur.t && !G.marked) { G.res[G.i - 1] = 'm'; paintDots(); $('#cap').textContent = 'Too slow! Catch the moment next time.'; } else if (!G.marked) $('#cap').textContent = '…';
    G.cur = null; timers.push(setTimeout(nextBeat, 700 + rnd(500))); }, G.win));
}
function paintDots() { $('#dots').innerHTML = G.seq.map((_, i) => `<i class="${G.res[i] === 'g' ? 'g' : G.res[i] === 'b' ? 'b' : G.res[i] === 'm' ? 'm' : ''}"></i>`).join(''); $('#gscore').textContent = `Good clicks: ${G.good} of 4`; }
function doClick() {
  if (!G.cur || G.marked) return; G.marked = true; beep('click');
  const st = $('.stage');
  if (G.cur.t) { G.good++; G.res[G.i - 1] = 'g'; $('#cap').textContent = 'Click! Treat for ' + G.dog.name + '!'; const t = document.createElement('div'); t.className = 'treat'; t.textContent = '+ treat'; st.appendChild(t); setTimeout(() => t.remove(), 900); }
  else { G.good = Math.max(0, G.good - 1); G.res[G.i - 1] = 'b'; beep('bad'); $('#cap').textContent = 'Oops! That clicked "' + G.cur.say + '".'; }
  paintDots();
}
function endLesson() {
  const p = P(), win = G.good >= 4, real = G.dog.id !== 'pip';
  if (win) { addB(real ? 8 : 4); addXP(12); beep('fan'); if (real && !G.dog.tricks.includes(G.tr.id)) { G.dog.tricks.push(G.tr.id); p.stats.tricks++; } }
  else addB(1);
  checkBadges(); save();
  $('.qwrap').innerHTML = `<div class="card empty">${dogSVG(G.dog.look, { pose: win ? G.tr.pose : 'look', sm: 1 })}<h2>${win ? G.dog.name + ' learned ' + G.tr.name + '!' : 'Almost!'}</h2>
  <p>${win ? 'You earned ' + (real ? 8 : 4) + ' biscuits.' + (real ? '' : ' Rescue a dog to keep the tricks you teach.') : 'You got ' + G.good + ' good clicks. You needed 4. Watch closely and click the moment it happens.'}</p>
  <div class="row" style="justify-content:center"><button class="btn go" data-act="lesson" data-arg="${G.dog.id}|${G.tr.id}" ${win ? 'hidden' : ''}>Try again</button><button class="btn" data-act="trainDog" data-arg="${G.dog.id}">Pick another trick</button><button class="btn" data-act="go" data-arg="kennel">Kennel</button></div></div>`;
}

// Quiz
const CATS = [['All', 'A mix of everything'], ['Science', 'Noses, ears, teeth and more'], ['Care', 'Keeping dogs safe and healthy'], ['Training', 'Tricks and body language'], ['History', 'Famous dogs and big moments'], ['Words', 'Dog vocabulary'], ['Breeds', 'Jobs, groups and homelands']];
function breedQ() {
  const b = pick(REAL), others = shuffle(REAL.filter(x => x.id !== b.id));
  const k = rnd(4);
  if (k === 0) return { c: 'Breeds', breed: b.id, q: `Which group is the ${b.name} in?`, a: [b.group].concat(shuffle(GROUPNAMES.filter(g => g !== b.group)).slice(0, 3)), why: `The ${b.name} is in the ${b.group} Group. ${GROUPS[b.group]}` };
  if (k === 1) { const os = []; for (const o of others) { if (!os.includes(o.origin) && o.origin !== b.origin) os.push(o.origin); if (os.length === 3) break; }
    return { c: 'Breeds', breed: b.id, q: `Where does the ${b.name} come from?`, a: [b.origin].concat(os), why: `The ${b.name}'s homeland: ${b.origin}.` }; }
  if (k === 2) return { c: 'Breeds', breed: b.id, q: `Which breed was first bred for ${b.job}?`, a: [b.name].concat(others.slice(0, 3).map(o => o.name)), why: `That was the ${b.name}'s first job.` };
  return { c: 'Breeds', breed: b.id, q: `Which breed would say: "${b.fact}"`, a: [b.name].concat(others.slice(0, 3).map(o => o.name)), why: `That's the ${b.name}.` };
}
SCREENS.quiz = () => {
  app.innerHTML = hdr('Quiz trail') + `<p class="muted">Ten questions. Each right answer earns 3 biscuits, and every 5 in a row earns a bonus.</p>
  <div class="topics">${CATS.map(([c, d]) => `<button class="tile" data-act="startQuiz" data-arg="${c}"><span><b>${c}</b><span>${d}</span></span></button>`).join('')}</div>`;
};
function startQuiz(cat) {
  const p = P(), t = tier(p);
  let pool = QUIZ.filter(q => (cat === 'All' || q.c === cat) && q.lvl <= t + 1);
  pool = shuffle(pool).sort((a, b) => (p.qs[a.q] || 0) - (p.qs[b.q] || 0));
  let qs = cat === 'Breeds' ? [] : pool.slice(0, cat === 'All' ? 7 : 10);
  while (qs.length < 10) qs.push(breedQ());
  qs = shuffle(qs).map(q => ({ ...q, opts: shuffle(q.a) }));
  G = { qs, i: 0, right: 0, earned: 0, cat };
  showQ();
}
function showQ() {
  const q = G.qs[G.i];
  app.innerHTML = hdr('Quiz trail') + `<div class="qwrap card"><div class="qmeta"><span>${esc(q.c)} · question ${G.i + 1} of ${G.qs.length}</span><span>Streak: ${P().stats.streak}</span></div>
  <div class="row" style="justify-content:space-between;align-items:flex-start"><p class="q">${esc(q.q)}</p></div>
  <button class="read" data-act="read">${IC.speaker} Read aloud</button>
  <div class="opts" style="margin-top:12px">${q.opts.map((o, i) => `<button class="opt" data-act="answer" data-arg="${i}">${esc(o)}</button>`).join('')}</div><div id="fb"></div></div>`;
}
function answer(i) {
  const q = G.qs[G.i]; if (q.done) return; q.done = true;
  const p = P(), st = p.stats, ok = q.opts[i] === q.a[0];
  document.querySelectorAll('.opt').forEach((b, j) => { b.disabled = true; if (q.opts[j] === q.a[0]) b.classList.add('right'); else if (j === +i) b.classList.add('wrong'); });
  st.byCat[q.c] = st.byCat[q.c] || [0, 0]; st.byCat[q.c][1]++;
  let bonus = 0;
  if (ok) { G.right++; st.right++; st.streak++; st.best = Math.max(st.best, st.streak); st.byCat[q.c][0]++; p.qs[q.q] = (p.qs[q.q] || 0) + 1;
    bonus = st.streak % 5 === 0 ? 5 : 0; addB(3 + bonus); G.earned += 3 + bonus; addXP(5); beep('good'); if (q.breed) unlock(q.breed); }
  else { st.wrong++; st.streak = 0; beep('bad'); }
  checkBadges(); save(); refreshTop();
  $('#fb').innerHTML = `<div class="why ${ok ? 'good' : 'bad'}"><b>${ok ? (bonus ? 'Right! Streak bonus +5!' : 'Right!') : 'Not quite.'}</b><br>${ok ? '' : 'The answer is: ' + esc(q.a[0]) + '. '}${esc(q.why)}</div>
  <button class="btn go" style="width:100%;margin-top:12px" data-act="nextQ">${G.i + 1 < G.qs.length ? 'Next question' : 'See my score'}</button>`;
  $('#fb .btn').focus();
}
function nextQ() {
  G.i++;
  if (G.i < G.qs.length) return showQ();
  game('quiz'); checkBadges(); save();
  app.innerHTML = hdr('Quiz trail') + `<div class="qwrap card empty"><p class="big">${G.right} / ${G.qs.length}</p><h2>${G.right >= 9 ? 'Top dog!' : G.right >= 6 ? 'Great sniffing!' : 'Good practice!'}</h2>
  <p>You earned ${G.earned} biscuits.</p><div class="row" style="justify-content:center"><button class="btn go" data-act="startQuiz" data-arg="${G.cat}">Play again</button><button class="btn" data-act="go" data-arg="quiz">Pick a topic</button><button class="btn" data-act="go" data-arg="home">Ridge</button></div></div>`;
}

// Who am I?
SCREENS.who = () => { G = { round: 0, score: 0, earned: 0 }; whoRound(); };
function whoRound() {
  const b = pick(REAL.filter(x => x.id !== G.last)); G.last = b.id;
  const mask = s => s.replace(new RegExp(b.name, 'gi'), 'this breed');
  G.b = b; G.shown = 1; G.done = false;
  G.clues = [`I am in the ${b.group} Group, and my size is: ${b.size.toLowerCase()}.`, `My breed comes from ${b.origin}.`, `My first job was ${b.job}.`, mask(b.fact)];
  const others = shuffle(REAL.filter(x => x.id !== b.id && (x.group === b.group || Math.random() < .3))).slice(0, 5);
  G.opts = shuffle([b].concat(others));
  whoPaint();
}
function whoPaint(msg) {
  const pts = [10, 8, 6, 4][G.shown - 1] || 2;
  app.innerHTML = hdr('Who am I?') + `<div class="qwrap card"><div class="qmeta"><span>Breed ${G.round + 1} of 5</span><span>${G.done ? '' : 'Worth ' + pts + ' biscuits'}</span></div>
  <div class="row" style="gap:16px;align-items:center;flex-wrap:nowrap"><div style="flex:0 0 110px">${dogSVG(G.b.look, { sm: 1, sil: !G.done, label: G.done ? G.b.name : 'Mystery dog' })}</div><h3 style="flex:1">${G.done ? esc(G.b.name) : 'Who am I?'}</h3></div>
  <ol class="clues" style="margin-top:12px">${G.clues.map((c, i) => `<li class="${i < G.shown || G.done ? '' : 'hid'}">${i < G.shown || G.done ? esc(c) : 'Clue ' + (i + 1) + ' is hidden'}</li>`).join('')}</ol>
  <div class="row"><button class="read" data-act="readClues">${IC.speaker} Read clues</button>${!G.done && G.shown < 4 ? '<button class="btn" data-act="moreClue">Show another clue</button>' : ''}</div>
  <div class="opts" style="margin-top:12px">${G.opts.map(o => `<button class="opt ${G.done && o.id === G.b.id ? 'right' : ''} ${(G.wrong || []).includes(o.id) ? 'wrong' : ''}" data-act="whoGuess" data-arg="${o.id}" ${G.done || (G.wrong || []).includes(o.id) ? 'disabled' : ''}>${esc(o.name)}</button>`).join('')}</div>
  <div id="fb">${msg || ''}</div></div>`;
}
function whoGuess(id) {
  if (G.done) return;
  if (id === G.b.id) { const pts = [10, 8, 6, 4][G.shown - 1] || 2; G.done = true; addB(pts); G.earned += pts; addXP(6); game('who'); unlock(G.b.id); beep('good'); checkBadges(); save();
    G.wrong = [];
    whoPaint(`<div class="why good"><b>You got it! +${pts} biscuits</b><br>${esc(GROUPS[G.b.group])}</div><button class="btn go" style="width:100%;margin-top:12px" data-act="whoNext">${G.round < 4 ? 'Next mystery dog' : 'Finish'}</button>`);
  } else { G.wrong = (G.wrong || []).concat(id); beep('bad'); if (G.shown < 4) G.shown++; else G.shown = 5; whoPaint(`<div class="why bad"><b>Not that one.</b> ${G.shown <= 4 ? 'Here is another clue.' : 'Keep trying!'}</div>`); }
}
function whoNext() { G.round++; G.wrong = []; if (G.round < 5) return whoRound();
  app.innerHTML = hdr('Who am I?') + `<div class="qwrap card empty"><p class="big">+${G.earned}</p><h2>Biscuits earned</h2><p>Every breed you guess goes into your Breed book.</p>
  <div class="row" style="justify-content:center"><button class="btn go" data-act="go" data-arg="who">Play again</button><button class="btn" data-act="go" data-arg="book">Breed book</button></div></div>`; }

// Read the dog
SCREENS.body = () => { G = { qs: shuffle(BODY).slice(0, 8), i: 0, right: 0 }; bodyPaint(); };
function bodyPaint(fb) {
  const q = G.qs[G.i];
  app.innerHTML = hdr('Read the dog') + `<div class="qwrap card"><div class="qmeta"><span>Dog ${G.i + 1} of ${G.qs.length}</span><span>${G.right} read right</span></div>
  <p class="muted" style="margin:0">You see a dog that is doing this:</p><p class="q">${esc(q.cues)}</p><button class="read" data-act="readBody">${IC.speaker} Read aloud</button>
  <p style="font-weight:800;margin-top:14px">What is this dog feeling?</p>
  <div class="opts">${FEELINGS.map(f => `<button class="opt ${fb && f === q.a ? 'right' : ''} ${fb && fb.pick === f && f !== q.a ? 'wrong' : ''}" data-act="bodyPick" data-arg="${esc(f)}" ${fb ? 'disabled' : ''}>${esc(f)}</button>`).join('')}</div>
  <div id="fb">${fb ? `<div class="why ${fb.ok ? 'good' : 'bad'}"><b>${fb.ok ? 'You read it right!' : 'This dog is: ' + esc(q.a)}</b><br>${esc(q.tip)}</div><button class="btn go" style="width:100%;margin-top:12px" data-act="bodyNext">${G.i + 1 < G.qs.length ? 'Next dog' : 'Finish'}</button>` : ''}</div></div>`;
}
function bodyPick(f) { const q = G.qs[G.i], ok = f === q.a; if (ok) { G.right++; P().stats.games.body = (P().stats.games.body || 0) + 1; addB(3); addXP(4); beep('good'); } else beep('bad'); checkBadges(); save(); bodyPaint({ ok, pick: f }); }
function bodyNext() { G.i++; if (G.i < G.qs.length) return bodyPaint();
  app.innerHTML = hdr('Read the dog') + `<div class="qwrap card empty"><p class="big">${G.right} / ${G.qs.length}</p><h2>${G.right >= 7 ? 'Dog whisperer!' : 'Nice reading!'}</h2><p>Reading a dog's whole body keeps you and the dog safe. When in doubt, give a dog space.</p>
  <div class="row" style="justify-content:center"><button class="btn go" data-act="go" data-arg="body">Play again</button><button class="btn" data-act="go" data-arg="home">Ridge</button></div></div>`; }

// Group sort
SCREENS.sort = () => { G = { bs: shuffle(REAL).slice(0, 7), sel: null, placed: {}, miss: 0, earned: 0 }; sortPaint(); };
function sortPaint(msg) {
  const left = G.bs.filter(b => !G.placed[b.id]);
  app.innerHTML = hdr('Group sort') + `<p class="muted">Tap a breed, then tap the group it belongs to.</p>
  <div class="chips">${G.bs.map(b => `<button class="bchip ${G.sel === b.id ? 'sel' : ''} ${G.placed[b.id] ? 'done' : ''}" data-act="sortSel" data-arg="${b.id}" ${G.placed[b.id] ? 'disabled' : ''}>${esc(b.name)}</button>`).join('')}</div>
  <div id="fb" style="min-height:30px;font-weight:800">${msg || ''}</div>
  <div class="buckets">${GROUPNAMES.map(g => `<button class="bucket" data-act="sortDrop" data-arg="${g}"><b>${g}</b><span class="small muted">${esc(GROUPS[g])}</span>${G.bs.filter(b => G.placed[b.id] === g).map(b => `<em>✓ ${esc(b.name)}</em>`).join('')}</button>`).join('')}</div>
  ${left.length ? '' : `<div class="card empty" style="margin-top:16px"><h2>${G.miss ? 'All sorted!' : 'Perfect sort!'}</h2><p>You earned ${G.earned} biscuits.</p><button class="btn go" data-act="go" data-arg="sort">Play again</button></div>`}`;
}
function sortDrop(g) {
  if (!G.sel) return sortPaint('Pick a breed first.');
  const b = BYID[G.sel];
  if (b.group === g) { G.placed[b.id] = g; G.sel = null; addB(2); G.earned += 2; addXP(3); beep('good'); unlock(b.id);
    if (G.bs.every(x => G.placed[x.id])) { game('sort'); if (!G.miss) { addB(10); G.earned += 10; P().stats.perfectSort = true; } checkBadges(); }
    save(); sortPaint(`Yes! The ${b.name} is a ${g} dog.`); }
  else { G.miss++; beep('bad'); sortPaint(`Not ${g}. Think about the ${b.name}'s first job: ${b.job}.`); }
}

// Safe snacks
SCREENS.snacks = () => { G = { qs: shuffle(SNACKS).slice(0, 10), i: 0, right: 0 }; snackPaint(); };
function snackPaint(fb) {
  const s = G.qs[G.i];
  app.innerHTML = hdr('Safe snacks') + `<div class="qwrap card snack"><div class="qmeta"><span>Snack ${G.i + 1} of ${G.qs.length}</span><span>${G.right} right</span></div>
  <p class="muted" style="margin:0">Could a dog eat this?</p><p class="food">${esc(s.f)}</p>
  ${fb ? `<div class="why ${fb.ok ? 'good' : 'bad'}" style="text-align:left"><b>${s.ok ? 'Safe' : 'Not safe'}${fb.ok ? '. You got it!' : ''}</b><br>${esc(s.why)}</div><button class="btn go" style="width:100%;margin-top:12px" data-act="snackNext">${G.i + 1 < G.qs.length ? 'Next snack' : 'Finish'}</button>`
    : `<div class="yn"><button class="btn" style="background:var(--good);color:#fff" data-act="snackPick" data-arg="1">Safe</button><button class="btn go" data-act="snackPick" data-arg="0">Not safe</button></div>`}
  </div><p class="muted small" style="text-align:center;margin-top:12px">Even safe foods should be small treats. If a dog eats something toxic, a grown-up should call a vet right away.</p>`;
}
function snackPick(v) { const s = G.qs[G.i], ok = (v === '1') === s.ok; if (ok) { G.right++; addB(2); addXP(3); beep('good'); } else beep('bad'); save(); snackPaint({ ok }); }
function snackNext() { G.i++; if (G.i < G.qs.length) return snackPaint();
  const perfect = G.right === G.qs.length; game('snacks'); if (perfect) { addB(10); P().stats.perfectSnack = true; } checkBadges(); save();
  app.innerHTML = hdr('Safe snacks') + `<div class="qwrap card empty"><p class="big">${G.right} / ${G.qs.length}</p><h2>${perfect ? 'Perfect! +10 bonus biscuits' : 'Good job!'}</h2>
  <div class="row" style="justify-content:center"><button class="btn go" data-act="go" data-arg="snacks">Play again</button><button class="btn" data-act="go" data-arg="home">Ridge</button></div></div>`; }

// Lightning round
SCREENS.tf = () => {
  app.innerHTML = hdr('Lightning round') + `<div class="qwrap card empty"><p class="big">60</p><h2>Seconds of true or false</h2><p>Answer as many as you can. Each right answer earns a biscuit. A wrong answer costs 2 seconds.</p><button class="btn go" data-act="tfStart">Start</button></div>`;
};
function tfStart() { G = { qs: shuffle(TF), i: 0, score: 0, end: Date.now() + 60000, last: '' }; tfPaint();
  timers.push(setInterval(() => { const s = Math.max(0, Math.ceil((G.end - Date.now()) / 1000)); const el = $('#tfT'); if (el) el.textContent = s; if (s <= 0) tfEnd(); }, 200)); }
function tfPaint() { const q = G.qs[G.i % G.qs.length];
  app.innerHTML = hdr('Lightning round') + `<div class="qwrap card snack"><div class="qmeta"><span>Score: ${G.score}</span><span><span id="tfT">${Math.ceil((G.end - Date.now()) / 1000)}</span> seconds</span></div>
  <p class="food">${esc(q[0])}</p><div class="yn"><button class="btn" style="background:var(--good);color:#fff" data-act="tfPick" data-arg="1">True</button><button class="btn go" data-act="tfPick" data-arg="0">False</button></div>
  <p class="muted small" style="min-height:24px;margin-top:12px">${esc(G.last)}</p></div>`; }
function tfPick(v) { if (Date.now() > G.end) return; const q = G.qs[G.i % G.qs.length], ok = (v === '1') === q[1];
  if (ok) { G.score++; beep('good'); G.last = 'Right! ' + q[2]; } else { G.end -= 2000; beep('bad'); G.last = (q[1] ? 'True: ' : 'False: ') + q[2]; }
  G.i++; tfPaint(); }
function tfEnd() { clearTimers(); const p = P(); addB(G.score); addXP(G.score * 2); p.stats.bestTF = Math.max(p.stats.bestTF || 0, G.score); game('tf'); checkBadges(); save();
  app.innerHTML = hdr('Lightning round') + `<div class="qwrap card empty"><p class="big">${G.score}</p><h2>${G.score >= 15 ? 'Lightning paws!' : 'Time!'}</h2><p>You earned ${G.score} biscuits. Your best is ${p.stats.bestTF}.</p>
  <div class="row" style="justify-content:center"><button class="btn go" data-act="tfStart">Play again</button><button class="btn" data-act="go" data-arg="home">Ridge</button></div></div>`; }

// Breed book
SCREENS.book = (f) => {
  const p = P(); f = f || 'All';
  const list = BREEDS.filter(b => f === 'All' || b.group === f);
  app.innerHTML = hdr('Breed book') + `<p class="muted">${p.book.length} of ${BREEDS.length} cards collected. Find cards by rescuing dogs, guessing breeds in Who Am I?, sorting groups and answering breed questions.</p>
  <div class="filters">${['All'].concat(GROUPNAMES).map(g => `<button class="${g === f ? 'on' : ''}" data-act="bookFilter" data-arg="${g}">${g}</button>`).join('')}</div>
  <div class="book">${list.map(b => { const has = p.book.includes(b.id); return `<button class="bcard" data-act="card" data-arg="${b.id}">${dogSVG(b.look, { sm: 1, sil: !has, label: has ? b.name : 'Locked card' })}<b>${has ? esc(b.name) : '???'}</b><span>${b.group === 'All' ? 'Every group' : b.group}</span></button>`; }).join('')}</div>`;
};
function showCard(id) { const b = BYID[id], has = P().book.includes(id);
  openModal(has ? `${dogSVG(b.look, { label: b.name })}<h2>${esc(b.name)}</h2><dl class="facts"><dt>Group</dt><dd>${b.group === 'All' ? 'Any group: mixes can be part of many breeds' : esc(b.group) + '. ' + esc(GROUPS[b.group])}</dd><dt>Homeland</dt><dd>${esc(b.origin)}</dd><dt>Size</dt><dd>${esc(b.size)}</dd><dt>First job</dt><dd>${esc(b.job)}</dd></dl><p class="why">"${esc(b.fact)}"</p>`
    : `${dogSVG(b.look, { sil: 1 })}<h2>Locked card</h2><p>This card is in the ${b.group === 'All' ? 'mixed' : esc(b.group)} part of the book. Rescue this breed, guess it in Who Am I?, sort it in Group sort, or answer a breed question about it to unlock it.</p>`); }

// Badges
SCREENS.badges = () => { const p = P();
  app.innerHTML = hdr('Badges') + `<div class="grid">${BADGES.map(b => { const on = p.badges.includes(b.id); return `<div class="card badge ${on ? '' : 'off'}"><span class="medal">${IC.medal(on ? '#f0a72e' : '#9aa7b8')}</span><span><b>${esc(b.name)}</b><br><span class="muted small">${esc(b.how)}</span></span></div>`; }).join('')}</div>`; };

// Grown-ups
SCREENS.grownups = () => {
  app.innerHTML = `<div class="top"><button class="back" data-act="go" data-arg="${P() ? 'home' : 'players'}">← Back</button><h2>Grown-ups</h2></div>
  <div class="card" style="max-width:560px;margin:0 auto;text-align:center"><p>Press and hold the button for 2 seconds to open the grown-ups area.</p><button class="btn go hold" id="hold"><i></i><span style="position:relative">Hold to open</span></button></div>`;
  const h = $('#hold'); let t = null;
  const start = e => { e.preventDefault(); if (t) return; h.classList.add('on'); t = setTimeout(() => go('adult'), 2000); };
  const stop = () => { h.classList.remove('on'); clearTimeout(t); t = null; };
  h.addEventListener('pointerdown', start); ['pointerup', 'pointerleave', 'pointercancel'].forEach(ev => h.addEventListener(ev, stop));
  h.addEventListener('contextmenu', e => e.preventDefault());
  h.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') start(e); }); h.addEventListener('keyup', stop);
};
SCREENS.adult = () => {
  const cats = ['Science', 'Care', 'Training', 'History', 'Words', 'Breeds'];
  app.innerHTML = `<div class="top"><button class="back" data-act="go" data-arg="${P() ? 'home' : 'players'}">← Back</button><h2>Grown-ups</h2></div>
  <div class="grid">${S.players.map(p => { const st = p.stats, tot = st.right + st.wrong;
    return `<article class="card"><h3>${esc(p.name)}</h3><p class="muted small">Level ${level(p)} · ${p.biscuits} biscuits · ${p.homes.length} dogs homed · ${st.tricks} tricks taught · ${p.book.length} breed cards</p>
    <p><b>Quiz answers:</b> ${tot} total, ${tot ? Math.round(100 * st.right / tot) : 0}% right · best streak ${st.best}</p>
    ${cats.map(c => { const v = st.byCat[c] || [0, 0]; const pc = v[1] ? Math.round(100 * v[0] / v[1]) : 0; return `<div class="statrow"><span>${c}</span><div class="bar"><i style="width:${pc}%"></i></div><span>${v[1] ? pc + '%' : '–'}</span></div>`; }).join('')}
    <div class="row" style="margin-top:10px"><button class="btn" data-act="resetP" data-arg="${p.id}">Start this player over</button><button class="btn" data-act="delP" data-arg="${p.id}">Remove player</button></div></article>`; }).join('') || '<div class="card">No players yet.</div>'}</div>
  <div class="card" style="margin-top:16px"><h3>Move to another device</h3><p class="muted small">Progress is saved only on this device. To move it, copy the backup code, open the game on the other device, and paste it here.</p>
  <div class="row"><button class="btn gold" data-act="copyBackup">Copy backup code</button></div><label for="rest">Paste a backup code</label><textarea id="rest" spellcheck="false"></textarea><div class="row" style="margin-top:8px"><button class="btn" data-act="restore">Restore from code</button><span id="restMsg" class="small"></span></div></div>
  <div class="card" style="margin-top:16px"><h3>About this game</h3><p class="small">Waggle Ridge Rescue has no accounts, ads or tracking. Names and progress stay in this browser. Dog facts were checked against sources like the American Kennel Club, the ASPCA, PBS NOVA and the National Park Service. The care and snack games are for learning, not a replacement for advice from a vet.</p>
  <p class="row"><button class="btn" data-act="sound">Sound: ${S.sound ? 'on' : 'off'}</button></p></div>`;
};

// ---------- actions ----------
const ACT = {
  go: a => go(a),
  choose: id => { S.cur = id; go('home'); },
  avatar: (a, el) => { G.avatar = a; document.querySelectorAll('.pick button').forEach(b => b.classList.toggle('on', b === el)); },
  sound: () => { S.sound = !S.sound; save(); go(screen); },
  closeModal,
  feed: id => { const d = getDog(id); if (P().biscuits < 2) return toast('You need 2 biscuits. Play a game to earn more.'); addB(-2); d.food = 100; d.fun = Math.min(100, d.fun + 5); beep('coin'); toast(d.name + ' gobbled it up. ' + pick(FEED_FACTS)); go('kennel'); },
  walk: id => { const d = getDog(id); d.fun = Math.min(100, d.fun + 35); d.food = Math.max(20, d.food - 5); d.clean = Math.max(20, d.clean - 5); d.walkAt = Date.now() + 20 * 60000; P().stats.walks++; addXP(4); addB(1); beep('good');
    openModal(`${dogSVG(d.look, { pose: 'sniff' })}<h2>Walk with ${esc(d.name)}</h2><p>${esc(pick(WALK_FACTS))}</p><p class="muted small">Fun went up. ${esc(d.name)} can walk again in 20 minutes.</p><button class="btn go" data-act="closeModal">Back to the kennel</button>`); checkBadges(); save(); SCREENS.kennel(); },
  brush: id => { const d = getDog(id); d.clean = 100; d.fun = Math.min(100, d.fun + 5); addXP(2); beep('good'); toast(pick(BRUSH_FACTS)); go('kennel'); },
  play: id => { const d = getDog(id); d.fun = Math.min(100, d.fun + 25); d.food = Math.max(20, d.food - 5); d.playAt = Date.now() + 10 * 60000; addXP(3); beep('good'); toast(d.name + ' brought the ball back. Again! Again!'); go('kennel'); },
  vet: id => { const d = getDog(id); if (P().biscuits < 10) return toast('A vet check costs 10 biscuits.'); addB(-10); d.vet = true; addXP(5); beep('coin');
    openModal(`${dogSVG(d.look, { pose: 'happy' })}<h2>${esc(d.name)} saw the vet</h2><ul class="check"><li class="y">✓ Vaccines, including rabies</li><li class="y">✓ Microchip with an ID number</li><li class="y">✓ Teeth, ears and eyes checked</li><li class="y">✓ Weight and heart checked</li></ul><p class="small">Rescues give every dog a health check and vaccines before it goes home, so families know their new dog is healthy.</p><button class="btn go" data-act="closeModal">Done</button>`); save(); SCREENS.kennel(); },
  trainDog: id => go('train', id),
  lesson: a => { const [d, t] = a.split('|'); lesson(d, t); },
  click: () => doClick(),
  rescueDog: id => { const p = P(); const i = p.waiting.dogs.findIndex(d => d.id === id); if (i < 0 || p.biscuits < 20 || p.kennel.length >= p.cap) return;
    const d = p.waiting.dogs.splice(i, 1)[0]; d.t = Date.now(); p.kennel.push(d); addB(-20); addXP(10); p.stats.rescued++; if (d.breed !== 'mutt') unlock(d.breed); else unlock('mutt');
    beep('fan'); checkBadges(); save(); toast(d.name + ' is safe at Waggle Ridge!'); go('kennel'); },
  upgrade: () => { const p = P(); if (p.biscuits < 60 || p.cap >= 6) return; addB(-60); p.cap++; beep('coin'); toast('New kennel run built!'); go('rescue'); },
  adopt: id => { const p = P(); const i = p.kennel.findIndex(d => d.id === id); const d = p.kennel[i]; if (!d || !ready(d)) return;
    const fam = pick(FAMILIES); p.kennel.splice(i, 1);
    p.homes.push({ name: d.name, look: d.look, breedName: breedName(d), family: fam, tricks: d.tricks.length, date: new Date().toLocaleDateString() });
    p.stats.homes++; addB(40); addXP(40);
    const r = seeded(p.id + Date.now()); p.waiting.dogs.push(genDog(r, takenNames(p)));
    beep('fan'); checkBadges(); save();
    go('kennel'); openModal(`${dogSVG(d.look, { pose: 'happy', label: d.name })}<h2>${esc(d.name)} found a forever home!</h2><p>${esc(d.name)} is going to live with ${esc(fam)}.</p><p>You earned 40 biscuits. A new dog just arrived at the Rescue center.</p><button class="btn go" data-act="closeModal">Hooray!</button>`); },
  startQuiz: c => startQuiz(c),
  answer: i => answer(i),
  nextQ: () => nextQ(),
  read: () => { const q = G.qs[G.i]; say(q.q + '. ' + q.opts.join('. ')); },
  readClues: () => say(G.clues.slice(0, G.done ? 4 : G.shown).join(' ')),
  readBody: () => { const q = G.qs[G.i]; say(q.cues + ' What is this dog feeling?'); },
  moreClue: () => { if (G.shown < 4) { G.shown++; whoPaint(); } },
  whoGuess: id => whoGuess(id),
  whoNext: () => whoNext(),
  bodyPick: f => bodyPick(f),
  bodyNext: () => bodyNext(),
  sortSel: id => { G.sel = id; sortPaint(); },
  sortDrop: g => sortDrop(g),
  snackPick: v => snackPick(v),
  snackNext: () => snackNext(),
  tfStart: () => tfStart(),
  tfPick: v => tfPick(v),
  bookFilter: g => SCREENS.book(g),
  card: id => showCard(id),
  copyBackup: async () => { const code = btoa(unescape(encodeURIComponent(JSON.stringify(S)))); $('#rest').value = code;
    try { await navigator.clipboard.writeText(code); $('#restMsg').textContent = 'Copied. Paste it on the other device.'; } catch (e) { $('#restMsg').textContent = 'The code is in the box. Select it and copy it.'; } },
  restore: () => { try { const d = JSON.parse(decodeURIComponent(escape(atob($('#rest').value.trim())))); if (!Array.isArray(d.players)) throw 0;
      const btn = document.querySelector('[data-act=restore]'); if (!btn.dataset.sure) { btn.dataset.sure = 1; btn.textContent = 'Tap again to replace everything on this device'; return; }
      S = d; save(); toast('Progress restored.'); go('players'); } catch (e) { $('#restMsg').textContent = 'That code did not work. Check that you copied all of it.'; } },
  resetP: (id, el) => { if (!el.dataset.sure) { el.dataset.sure = 1; el.textContent = 'Tap again to confirm'; return; }
    const i = S.players.findIndex(p => p.id === id); const old = S.players[i]; S.players[i] = Object.assign(newPlayer(old.name, old.avatar), { id: old.id }); save(); toast(old.name + ' starts fresh.'); go('adult'); },
  delP: (id, el) => { if (!el.dataset.sure) { el.dataset.sure = 1; el.textContent = 'Tap again to remove'; return; }
    S.players = S.players.filter(p => p.id !== id); if (S.cur === id) S.cur = null; save(); go('adult'); }
};
document.addEventListener('click', e => { const b = e.target.closest('[data-act]'); if (!b || b.disabled) return; const f = ACT[b.dataset.act]; if (f) { e.preventDefault(); f(b.dataset.arg, b); } });
document.addEventListener('keydown', e => { if (screen === 'train' && G.seq && (e.code === 'Space') && e.target.tagName !== 'INPUT') { e.preventDefault(); doClick(); } if (e.key === 'Escape') closeModal(); });
$('#modal').addEventListener('click', e => { if (e.target.id === 'modal') closeModal(); });

// ---------- start ----------
load();
go(P() ? 'home' : 'players');
try { if ('serviceWorker' in navigator && location.protocol === 'https:' && window.top === window.self) navigator.serviceWorker.register('sw.js').catch(() => {}); } catch (e) {}
}
