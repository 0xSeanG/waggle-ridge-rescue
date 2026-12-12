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
  if (!S || !Array.isArray(S.players)) S = { players: [], cur: null, sound: true, speak: true }; S.players.forEach(fixPlayer); }
function save() { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} }
const P = () => S.players.find(p => p.id === S.cur);
function newPlayer(name, avatar) {
  return fixPlayer({ id: uid(), name, avatar, biscuits: 30, xp: 0, book: [], badges: [], kennel: [], homes: [], cap: 3, qs: {},
    waiting: { day: '', dogs: [] },
    stats: { right: 0, wrong: 0, streak: 0, best: 0, byCat: {}, games: {}, rescued: 0, homes: 0, tricks: 0, walks: 0, perfectSnack: false, perfectSort: false, bestTF: 0 },
    created: Date.now() });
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
  return fixDog({ id: uid(), name, breed: breed.id, look: mutt ? mixLook(r) : breed.look, trait: TRAITS[Math.floor(r() * TRAITS.length)],
    found: FOUND[Math.floor(r() * FOUND.length)], age: AGES[Math.floor(r() * AGES.length)], food: 55, fun: 50, clean: 45, tricks: [], vet: false, t: Date.now(), walkAt: 0, playAt: 0 });
}
function takenNames(p) { return p.kennel.map(d => d.name).concat(p.waiting.dogs.map(d => d.name)); }
function ensureWaiting(p) {
  const d = today();
  if (p.waiting.day !== d) { const r = seeded(p.id + d); const taken = takenNames(p); while (p.waiting.dogs.length < 3) p.waiting.dogs.push(genDog(r, taken)); p.waiting.day = d; save(); }
}
function decay(dog) { const h = (Date.now() - dog.t) / 36e5 * (has('beds') ? .8 : 1); if (h <= 0) return;
  dog.food = Math.max(20, dog.food - 6 * h); dog.fun = Math.max(20, dog.fun - 5 * h); dog.clean = Math.max(20, dog.clean - 2.5 * h); dog.t = Date.now(); }
const happy = d => Math.round((d.food + d.fun + d.clean) / 3);
const ready = d => d.vet && d.tricks.length >= 3 && happy(d) >= 75 && storyDone(d);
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

function landSVG(dogs, build) {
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
   ${(build || []).map(buildArt).join('')}
   ${dogs.slice(0, 6).map((d, i) => { const [x, y] = spots[i]; return `<g transform="translate(${x - 45} ${y - 88})"><svg width="90" height="88" viewBox="0 0 120 118">${dogSVG(d.look, { pose: ready(d) ? 'happy' : '' }).replace(/^<svg[^>]*>/, '').replace(/<\/svg>$/, '')}</svg>
     <rect x="${45 - d.name.length * 4.5 - 8}" y="88" width="${d.name.length * 9 + 16}" height="22" rx="11" fill="#fff" opacity=".92"/><text class="tag" x="45" y="104" text-anchor="middle">${esc(d.name)}</text></g>`; }).join('')}
  </svg>`;
}

const TILES = [
  ['kennel', 'Kennel', 'house', '#e8452c', p => `${p.kennel.length} of ${p.cap} dogs in your care`],
  ['rescue', 'Rescue center', 'heart', '#d6457a', p => { ensureWaiting(p); return `${p.waiting.dogs.length} dogs waiting for you`; }],
  ['train', 'Clicker class', 'click', '#f08a24', () => 'Teach your dogs tricks'],
  ['walkday', 'Daily walk', 'trail', '#2f9e6b', p => p.daily.day === today() ? 'Done today · streak ' + p.daily.streak : 'A new trail and a new fact today'],
  ['build', 'Build the ridge', 'hammer', '#8a5a33', p => `${p.build.length} of ${BUILD.length} built`],
  ['quiz', 'Quiz trail', 'q', '#3c7dd9', () => 'Science, care, training, history and words'],
  ['who', 'Who am I?', 'paw', '#7b5cd6', () => 'Guess the breed from clues'],
  ['body', 'Read the dog', 'eye', '#1f8a8a', () => 'What is this dog feeling?'],
  ['sort', 'Group sort', 'sort', '#4a9b55', () => 'Match breeds to their groups'],
  ['snacks', 'Safe snacks', 'apple', '#c4331d', () => 'Safe for dogs, or not?'],
  ['tf', 'Lightning round', 'bolt', '#e0a400', p => p.stats.bestTF ? 'Best score: ' + p.stats.bestTF : '60 seconds of true or false'],
  ['show', 'Dog show', 'ribbon', '#2d6cb5', p => p.ribbons.length ? p.ribbons.length + ' ribbons won' : 'Obedience and agility rounds'],
  ['race', 'Two-player race', 'duo', '#d6457a', () => 'Race a friend on one screen'],
  ['missions', 'Missions', 'flag', '#e8452c', p => `${missionsDone(p)} of ${MISSIONS.length} done in the real world`],
  ['book', 'Breed book', 'book', '#2d6cb5', p => `${p.book.length} of ${BREEDS.length} cards`],
  ['badges', 'Badges', 'medal', '#f0a72e', p => `${p.badges.length} of ${BADGES.length} earned`],
  ['tails', 'Happy tails', 'heart', '#e8452c', p => `${p.homes.length} dogs in forever homes`]
];
SCREENS.home = () => {
  const p = P(); if (!p) return go('players');
  p.kennel.forEach(decay); ensureWaiting(p);
  const l = level(p), a = lvlStart(l), b = lvlStart(l + 1);
  const hint = !p.kennel.length && !p.homes.length ? (p.biscuits >= 20 ? 'Dogs are waiting at the Rescue center. You have enough biscuits to rescue one!' : 'Play a game to earn biscuits, then rescue your first dog.')
    : p.kennel.some(ready) ? 'A dog is ready for a forever home. Visit the Kennel!' : p.daily.day !== today() ? "Today's trail is open. Take the Daily walk for a new dog fact and bonus biscuits!" : p.kennel.some(d => happy(d) < 50) ? 'Someone in the kennel is missing you.' : 'Every dog needs a vet check, three tricks, a solved problem and a happy heart before going home.';
  app.innerHTML = `<section class="scene">${landSVG(p.kennel, p.build)}<div class="title"><h1>Waggle Ridge Rescue</h1><p>${esc(hint)}</p></div>
   <div class="who"><span class="chip">${IC.biscuit}${p.biscuits}</span><span class="chip">Level ${l}</span><button class="chip" style="border:0" data-act="go" data-arg="players">${esc(p.name)} ▾</button></div></section>
  <div class="bar" style="margin-top:12px" title="Progress to next level"><i style="width:${Math.round(100 * (p.xp - a) / (b - a))}%"></i></div>
  <h3 class="sec">Take care of dogs</h3><div class="tiles">${TILES.slice(0, 5).map(tile).join('')}</div>
  <h3 class="sec">Earn biscuits</h3><div class="tiles">${TILES.slice(5, 13).map(tile).join('')}</div>
  <h3 class="sec">Out in the real world</h3><div class="tiles">${TILES.slice(13, 14).map(tile).join('')}</div>
  <h3 class="sec">Your collection</h3><div class="tiles">${TILES.slice(14).map(tile).join('')}</div>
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
  ${storyBox(d)}
  ${nb('Food', d.food)}${nb('Fun', d.fun)}${nb('Clean', d.clean)}
  <p style="margin:8px 0 4px;font-weight:800">Tricks</p><div class="tricks">${d.tricks.length ? d.tricks.map(t => `<span>${esc(TRICKS.find(x => x.id === t).name)}</span>`).join('') : '<span class="muted">None yet</span>'}</div>
  <ul class="check"><li class="${d.vet ? 'y' : 'n'}">${d.vet ? '✓' : '○'} Vet check</li><li class="${d.tricks.length >= 3 ? 'y' : 'n'}">${d.tricks.length >= 3 ? '✓' : '○'} Knows 3 tricks (${d.tricks.length})</li><li class="${storyDone(d) ? 'y' : 'n'}">${storyDone(d) ? '✓' : '○'} Solved: ${esc(probOf(d).name.toLowerCase())} (${Math.min(3, d.story.step)} of 3)</li><li class="${happy(d) >= 75 ? 'y' : 'n'}">${happy(d) >= 75 ? '✓' : '○'} Happiness 75 or more (${happy(d)})</li></ul>
  <div class="acts">
   <button class="btn" data-act="feed" data-arg="${d.id}">Feed · 2 biscuits</button>
   <button class="btn" data-act="walk" data-arg="${d.id}" ${wl > 0 ? 'disabled' : ''}>${wl > 0 ? 'Walk in ' + wl + ' min' : 'Go for a walk'}</button>
   <button class="btn" data-act="brush" data-arg="${d.id}">Brush</button>
   <button class="btn" data-act="play" data-arg="${d.id}" ${pl > 0 ? 'disabled' : ''}>${pl > 0 ? 'Play in ' + pl + ' min' : 'Play fetch'}</button>
   <button class="btn" data-act="vet" data-arg="${d.id}" ${d.vet ? 'disabled' : ''}>${d.vet ? 'Vet check done' : 'Vet check · ' + (has('clinic') ? 5 : 10)}</button>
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
   <p>${esc(d.name)} ${esc(d.found)}, and ${esc(d.trait)}.</p><p class="small"><b>${esc(probOf(d).name)}:</b> ${esc(fillN(probOf(d).back, d))}</p>
   <button class="btn go" style="width:100%" data-act="rescueDog" data-arg="${d.id}" ${full || p.biscuits < 20 ? 'disabled' : ''}>Rescue ${esc(d.name)} · 20 biscuits</button></article>`).join('') || '<div class="card empty"><h3>Everyone has been rescued</h3><p class="muted">New dogs arrive tomorrow, or when one of yours finds a home.</p></div>'}</div>
  ${p.cap < 6 ? `<div class="card row" style="margin-top:16px;justify-content:space-between"><span><b>Build another kennel run</b><br><span class="muted small">Room for ${p.cap + 1} dogs</span></span><button class="btn gold" data-act="upgrade" ${p.biscuits < 60 ? 'disabled' : ''}>Build · 60 biscuits</button></div>` : ''}`;
};

// Happy tails
SCREENS.tails = () => {
  const p = P();
  app.innerHTML = hdr('Happy tails') + (p.homes.length ? `<div class="grid">${p.homes.slice().reverse().map(h => `<article class="card">${dogSVG(h.look, { sm: 1, pose: 'happy', label: h.name })}
   <h3 style="text-align:center">${esc(h.name)}</h3><p class="muted small" style="text-align:center">${esc(h.breedName)} · knows ${h.tricks} tricks</p>${h.ribbons && h.ribbons.length ? `<div class="ribbons mini">${h.ribbons.map(k => ribbonSVG(k, 1)).join('')}</div>` : ''}${h.story ? `<p class="small">${esc(h.story)}</p>` : ''}<p>Now lives with ${esc(h.family)}.</p><p class="muted small">${esc(h.date)}</p></article>`).join('')}</div>`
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
    ${missionAdult(p)}
    <div class="row" style="margin-top:10px"><button class="btn" data-act="resetP" data-arg="${p.id}">Start this player over</button><button class="btn" data-act="delP" data-arg="${p.id}">Remove player</button></div></article>`; }).join('') || '<div class="card">No players yet.</div>'}</div>
  <div class="card" style="margin-top:16px"><h3>Move to another device</h3><p class="muted small">Progress is saved only on this device. To move it, copy the backup code, open the game on the other device, and paste it here.</p>
  <div class="row"><button class="btn gold" data-act="copyBackup">Copy backup code</button></div><label for="rest">Paste a backup code</label><textarea id="rest" spellcheck="false"></textarea><div class="row" style="margin-top:8px"><button class="btn" data-act="restore">Restore from code</button><span id="restMsg" class="small"></span></div></div>
  <div class="card" style="margin-top:16px"><h3>About this game</h3><p class="small">Waggle Ridge Rescue has no accounts, ads or tracking. Names and progress stay in this browser. Dog facts were checked against sources like the American Kennel Club, the ASPCA, PBS NOVA and the National Park Service. The care and snack games are for learning, not a replacement for advice from a vet.</p>
  <p class="row"><button class="btn" data-act="sound">Sound: ${S.sound ? 'on' : 'off'}</button></p></div>`;
};

// ===================== Version 2: walks, stories, show, race, build, missions =====================
function has(id) { const p = P(); return !!(p && p.build && p.build.includes(id)); }
function dayStr(off) { const d = new Date(); d.setDate(d.getDate() + (off || 0)); return d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate(); }
function fixDog(d) { if (!d.story) { const r = seeded(d.id + 'story'); d.story = { p: PROBLEMS[Math.floor(r() * PROBLEMS.length)].id, step: 0, at: 0 }; } if (!d.ribbons) d.ribbons = []; return d; }
function fixPlayer(p) {
  p.build = p.build || []; p.missions = p.missions || {}; p.ribbons = p.ribbons || []; p.seen = p.seen || [];
  p.daily = p.daily || { day: '', streak: 0, stops: [], route: '' }; p.show = p.show || { day: '', n: 0 };
  p.stats = p.stats || {}; ['daily', 'bestDayStreak', 'stories', 'blue', 'raceWins', 'shows'].forEach(k => { p.stats[k] = p.stats[k] || 0; });
  (p.kennel || []).forEach(fixDog); ((p.waiting && p.waiting.dogs) || []).forEach(fixDog); return p;
}
function probOf(d) { return PROBLEMS.find(x => x.id === (d.story && d.story.p)) || PROBLEMS[0]; }
function fillN(s, d) { return String(s).replace(/\{n\}/g, d.name); }
function storyDone(d) { return !!(d.story && d.story.step >= 3); }
function capFirst(s) { return s.charAt(0).toUpperCase() + s.slice(1); }
function checkBadgesFor(p) { if (!p) return; BADGES.forEach(b => { if (!p.badges.includes(b.id) && b.test(p)) { p.badges.push(b.id); toast((p.id === S.cur ? '' : p.name + ': ') + 'Badge earned: ' + b.name); beep('fan'); } }); }
function holdOn(h, fn) {
  let t = null;
  const start = e => { e.preventDefault(); if (t) return; h.classList.add('on'); t = setTimeout(() => { t = null; h.classList.remove('on'); fn(); }, 2000); };
  const stop = () => { h.classList.remove('on'); clearTimeout(t); t = null; };
  h.addEventListener('pointerdown', start); ['pointerup', 'pointerleave', 'pointercancel'].forEach(ev => h.addEventListener(ev, stop));
  h.addEventListener('contextmenu', e => e.preventDefault());
  h.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') start(e); }); h.addEventListener('keyup', stop);
}
function inner(svg) { return svg.replace(/^<svg[^>]*>/, '').replace(/<\/svg>$/, ''); }

// ---------- Rescue stories ----------
function storyHead(d) {
  const pr = probOf(d), st = d.story;
  return hdr(d.name + "'s story") + `<div class="card storyhead">${dogSVG(d.look, { sm: 1, pose: storyDone(d) ? 'happy' : 'tuck', label: d.name })}<div>
   <h3>${esc(pr.name)}</h3><p>${esc(fillN(pr.back, d))}</p><p class="muted small">Your goal: ${esc(fillN(pr.goal, d))}.</p>
   <div class="dots" style="justify-content:flex-start">${[0, 1, 2].map(i => `<i class="${i < st.step ? 'g' : ''}"></i>`).join('')}</div></div></div>`;
}
SCREENS.story = id => {
  const d = getDog(id); if (!d) return go('kennel');
  const pr = probOf(d), st = d.story;
  if (storyDone(d)) { app.innerHTML = storyHead(d) + `<div class="card empty"><h2>Problem solved!</h2><p>${esc(fillN(pr.done, d))}</p><button class="btn go" data-act="go" data-arg="kennel">Back to the kennel</button></div>`; return; }
  const wait = Math.ceil((st.at + 10 * 60000 - Date.now()) / 60000);
  if (st.step > 0 && wait > 0) { app.innerHTML = storyHead(d) + `<div class="card empty"><h3>Great session!</h3><p>Short, happy training sessions work best. ${esc(d.name)} can try the next step in ${wait} minute${wait === 1 ? '' : 's'}.</p><button class="btn go" data-act="go" data-arg="kennel">Back to the kennel</button></div>`; return; }
  const s = pr.steps[st.step];
  G = { d, s, opts: shuffle(s.a), wrong: [], solved: false };
  storyPaint();
};
function storyPaint(fb) {
  const { d, s } = G;
  app.innerHTML = storyHead(d) + `<div class="qwrap card"><div class="qmeta"><span>Step ${Math.min(3, d.story.step + (G.solved ? 0 : 1))} of 3</span></div><p class="q">${esc(fillN(s.q, d))}</p><button class="read" data-act="readStory">${IC.speaker} Read aloud</button>
  <div class="opts" style="margin-top:12px">${G.opts.map((o, i) => `<button class="opt ${G.solved && o === s.a[0] ? 'right' : ''} ${G.wrong.includes(i) ? 'wrong' : ''}" data-act="storyPick" data-arg="${i}" ${G.solved || G.wrong.includes(i) ? 'disabled' : ''}>${esc(fillN(o, d))}</button>`).join('')}</div>
  <div id="fb">${fb || ''}</div></div>`;
}
function storyPick(i) {
  const { d, s } = G; const o = G.opts[+i]; if (!o || G.solved) return;
  if (o === s.a[0]) {
    G.solved = true; d.story.step++; d.story.at = Date.now(); d.fun = Math.min(100, d.fun + 10); addB(5); addXP(8); beep('good');
    let extra = '';
    if (storyDone(d)) { P().stats.stories++; beep('fan'); extra = `<div class="why good" style="margin-top:10px"><b>Problem solved!</b><br>${esc(fillN(probOf(d).done, d))}</div>`; }
    checkBadges(); save();
    storyPaint(`<div class="why good"><b>That's it! +5 biscuits</b><br>${esc(fillN(s.why, d))}</div>${extra}<button class="btn go" style="width:100%;margin-top:12px" data-act="go" data-arg="kennel">Back to the kennel</button>`);
  } else { G.wrong.push(+i); beep('bad'); storyPaint(`<div class="why bad"><b>Not quite. Try another idea.</b><br>${esc(fillN(s.why, d))}</div>`); }
}

// ---------- Daily walk ----------
function routeToday(p) {
  const r = seeded(p.id + dayStr(0) + 'walk'); const k = Math.floor(r() * WALK_ROUTES.length);
  const stops = WALK_STOPS.map((_, i) => ({ i, k: (p.seen.includes(i) ? 1 : 0) + r() })).sort((a, b) => a.k - b.k).slice(0, 4).map(x => x.i);
  return { name: WALK_ROUTES[k], scene: WALK_SCENES[k], stops, qi: Math.floor(r() * 4) };
}
function trailSVG(scene, i, dog) {
  const xs = [60, 210, 360, 510, 660, 750], x = i < 0 ? xs[0] : i >= 4 ? xs[5] : xs[i + 1];
  const sky = { creek: '#cfe9ff', meadow: '#d8f0ff', pines: '#d2e6f5', orchard: '#e3f2ff', bluff: '#bfe1ff', flowers: '#fff3cf', mill: '#ffe9d6' }[scene] || '#d8f0ff';
  let deco = '';
  if (scene === 'creek') deco = '<path d="M0 150 Q200 130 400 152 T800 140 V168 Q600 176 400 166 T0 172Z" fill="#5aa9e6" opacity=".8"/>';
  if (scene === 'meadow') { for (let k = 0; k < 18; k++) deco += `<circle cx="${30 + k * 44}" cy="${170 + (k % 3) * 8}" r="4" fill="${['#f0a72e', '#e8452c', '#fff'][k % 3]}"/>`; }
  if (scene === 'pines') { for (let k = 0; k < 9; k++) deco += `<path d="M${40 + k * 92} 120 l22 -60 l22 60z" fill="#2f6b3a"/><rect x="${59 + k * 92}" y="120" width="6" height="12" fill="#6b4226"/>`; }
  if (scene === 'orchard') { for (let k = 0; k < 7; k++) deco += `<rect x="${78 + k * 110}" y="92" width="8" height="34" fill="#6b4226"/><circle cx="${82 + k * 110}" cy="84" r="24" fill="#4a9b55"/><circle cx="${74 + k * 110}" cy="80" r="4" fill="#e8452c"/><circle cx="${92 + k * 110}" cy="90" r="4" fill="#e8452c"/>`; }
  if (scene === 'bluff') deco = '<rect x="0" y="40" width="800" height="40" fill="#5aa9e6" opacity=".6"/><rect x="690" y="20" width="22" height="70" fill="#fff"/><rect x="690" y="34" width="22" height="10" fill="#e8452c"/><rect x="690" y="58" width="22" height="10" fill="#e8452c"/><path d="M686 20 h30 l-15 -14z" fill="#18233a"/>';
  if (scene === 'flowers') { for (let k = 0; k < 12; k++) deco += `<rect x="${30 + k * 66}" y="80" width="4" height="46" fill="#3f8a3f"/><circle cx="${32 + k * 66}" cy="78" r="11" fill="#f0c419"/><circle cx="${32 + k * 66}" cy="78" r="5" fill="#6b4226"/>`; }
  if (scene === 'mill') deco = '<rect x="620" y="50" width="70" height="76" fill="#b4532a"/><path d="M612 52 L655 20 L698 52Z" fill="#7a2f17"/><g transform="translate(620 88)"><circle r="30" fill="none" stroke="#6b4226" stroke-width="6"/><path d="M-30 0 H30 M0 -30 V30 M-21 -21 L21 21 M21 -21 L-21 21" stroke="#6b4226" stroke-width="4"/></g><path d="M0 160 Q300 150 590 120 V134 Q300 170 0 176Z" fill="#5aa9e6" opacity=".7"/>';
  const stops = [210, 360, 510, 660].map((sx, k) => `<g><circle cx="${sx}" cy="150" r="13" fill="${k < i ? '#4a9b55' : k === i ? '#f0a72e' : '#fff'}" stroke="#18233a" stroke-width="3"/><text x="${sx}" y="155" text-anchor="middle" font-size="13" font-weight="800" fill="#18233a" font-family="Nunito">${k + 1}</text></g>`).join('');
  const dg = dog ? `<g transform="translate(${x - 40} 72)"><svg width="80" height="78" viewBox="0 0 120 118">${inner(dogSVG(dog.look, { pose: i >= 4 ? 'happy' : i >= 0 ? 'sniff' : 'look' }))}</svg></g>` : '';
  return `<svg class="trail" viewBox="0 0 800 200" aria-hidden="true"><rect width="800" height="200" fill="${sky}"/><path d="M0 110 Q200 80 400 104 T800 96 V200 H0z" fill="#8fcf7a"/>${deco}
   <path d="M20 160 Q140 140 210 150 T360 150 T510 150 T660 150 T780 150" stroke="#e9d3a8" stroke-width="16" fill="none" stroke-linecap="round"/>${stops}
   <g transform="translate(762 118)"><rect x="-3" y="0" width="6" height="40" fill="#6b4226"/><path d="M3 2 h26 l-6 8 l6 8 h-26z" fill="#e8452c"/></g>${dg}</svg>`;
}
function buddyTile(id, look, name, sub, act) { return `<button class="tile" data-act="${act}" data-arg="${id}"><span class="ic">${dogSVG(look, { sm: 1 })}</span><span><b>${esc(name)}</b><span>${esc(sub)}</span></span></button>`; }
SCREENS.walkday = () => {
  const p = P();
  if (p.daily.day === dayStr(0)) {
    app.innerHTML = hdr('Daily walk') + `<div class="card empty">${trailSVG(WALK_SCENES[WALK_ROUTES.indexOf(p.daily.route)] || 'meadow', 4, { look: BYID[p.avatar].look })}<h2>You walked the ${esc(p.daily.route)} today</h2>
    <p>Walk streak: <b>${p.daily.streak} day${p.daily.streak === 1 ? '' : 's'}</b>. A new trail opens tomorrow.</p></div>
    <h3 class="sec">What you learned today</h3><div class="card"><ul class="factlist">${(p.daily.stops || []).map(i => `<li>${esc(WALK_STOPS[i].f)}</li>`).join('')}</ul></div>`;
    return;
  }
  const rt = routeToday(p);
  app.innerHTML = hdr('Daily walk') + `<div class="card"><h3>Today's trail: ${esc(rt.name)}</h3>${trailSVG(rt.scene, -1, null)}
  <p>Walk to four stops and learn a new dog fact at each one. At the end there is one question about what you learned. A new trail opens every day.</p>
  <p class="muted small">Finishing earns 8 biscuits. A right answer earns 4 more. Walk 3 days in a row or more for a 5-biscuit bonus.${p.daily.streak && p.daily.day === dayStr(-1) ? ' Your streak is ' + p.daily.streak + ' so far. Keep it going!' : ''}</p></div>
  <h3 class="sec">Who is coming on the walk?</h3><div class="grid">${p.kennel.map(d => buddyTile(d.id, d.look, d.name, breedName(d), 'dailyStart')).join('')}${buddyTile('pip', BYID.jrt.look, 'Pip', "The rescue's helper dog", 'dailyStart')}</div>`;
};
function dailyStart(id) {
  const p = P(); if (p.daily.day === dayStr(0)) return go('walkday');
  const dog = id === 'pip' ? { id: 'pip', name: 'Pip', look: BYID.jrt.look } : getDog(id); if (!dog) return go('walkday');
  G = { rt: routeToday(p), dog, i: -1, opts: null, done: false }; walkPaint();
}
function walkPaint(fb) {
  const { rt, dog } = G, i = G.i; let body;
  if (i < 0) body = `<p class="cap" style="text-align:center">${esc(dog.name)} has the leash in their mouth. Let's go!</p><button class="btn go" style="width:100%" data-act="walkNext">Walk to stop 1</button>`;
  else if (i < 4) { const s = WALK_STOPS[rt.stops[i]]; body = `<div class="why good" style="text-align:left"><b>Stop ${i + 1}: ${esc(dog.name)} stops to sniff.</b><br>${esc(s.f)}</div>
    <button class="read" data-act="readStop">${IC.speaker} Read aloud</button><button class="btn go" style="width:100%;margin-top:12px" data-act="walkNext">${i < 3 ? 'Walk to stop ' + (i + 2) : 'Head to the finish'}</button>`; }
  else { const s = WALK_STOPS[rt.stops[rt.qi]]; if (!G.opts) G.opts = shuffle(s.a);
    body = `<p class="q">${esc(s.q)}</p><button class="read" data-act="readWalkQ">${IC.speaker} Read aloud</button><div class="opts" style="margin-top:12px">${G.opts.map((o, k) => `<button class="opt ${fb && o === s.a[0] ? 'right' : ''} ${fb && fb.pick === k && o !== s.a[0] ? 'wrong' : ''}" data-act="walkAnswer" data-arg="${k}" ${fb ? 'disabled' : ''}>${esc(o)}</button>`).join('')}</div><div id="fb">${fb ? fb.html : ''}</div>`; }
  app.innerHTML = hdr('Daily walk') + `<div class="qwrap card"><div class="qmeta"><span>${esc(rt.name)}</span><span>${i < 0 ? 'Start' : i < 4 ? 'Stop ' + (i + 1) + ' of 4' : 'Finish'}</span></div>${trailSVG(rt.scene, i, dog)}<div style="margin-top:12px">${body}</div></div>`;
}
function walkAnswer(k) {
  if (G.done) return; G.done = true;
  const p = P(), { rt, dog } = G, s = WALK_STOPS[rt.stops[rt.qi]], ok = G.opts[+k] === s.a[0];
  const streak = p.daily.day === dayStr(-1) ? (p.daily.streak || 0) + 1 : 1;
  const bonus = streak >= 3 ? 5 : 0, earn = 8 + (ok ? 4 : 0) + bonus;
  p.daily = { day: dayStr(0), streak, stops: rt.stops.slice(), route: rt.name };
  rt.stops.forEach(i => { if (!p.seen.includes(i)) p.seen.push(i); }); if (p.seen.length >= WALK_STOPS.length) p.seen = [];
  p.stats.daily++; p.stats.bestDayStreak = Math.max(p.stats.bestDayStreak || 0, streak);
  if (dog.id !== 'pip') { const d = getDog(dog.id); if (d) { d.fun = Math.min(100, d.fun + 20); } }
  addB(earn); addXP(10); beep(ok ? 'good' : 'bad'); checkBadges(); save();
  walkPaint({ pick: +k, html: `<div class="why ${ok ? 'good' : 'bad'}"><b>${ok ? 'Right!' : 'The answer is: ' + esc(s.a[0])}</b><br>${esc(s.f)}</div>
   <div class="card empty" style="margin-top:12px"><h2>Walk complete! +${earn} biscuits</h2><p>${ok ? '4 biscuits for the right answer. ' : ''}${bonus ? 'Streak bonus: 5 biscuits for walking ' + streak + ' days in a row! ' : 'Walk streak: ' + streak + ' day' + (streak === 1 ? '' : 's') + '. '}${dog.id !== 'pip' ? esc(dog.name) + ' had a great time.' : ''}</p>
   <button class="btn go" data-act="go" data-arg="home">Back to the ridge</button></div>` });
}

// ---------- Dog show ----------
const RIBBON = [['Blue ribbon', '#2d6cb5', '1st place'], ['Red ribbon', '#d33a2c', '2nd place'], ['Yellow ribbon', '#e8b823', '3rd place'], ['White ribbon', '#f4f6f9', '4th place']];
function ribbonSVG(k, sm) { const c = RIBBON[k][1];
  return `<svg class="ribbon ${sm ? 'sm' : ''}" viewBox="0 0 60 80" role="img" aria-label="${RIBBON[k][0]}"><path d="M18 40 L10 78 L22 70 L28 78 L30 44Z" fill="${c}" stroke="#18233a55"/><path d="M42 40 L50 78 L38 70 L32 78 L30 44Z" fill="${c}" stroke="#18233a55"/><circle cx="30" cy="30" r="24" fill="${c}" stroke="#18233a55" stroke-width="2"/><circle cx="30" cy="30" r="15" fill="#fff" stroke="#18233a33"/><text x="30" y="36" text-anchor="middle" font-size="16" font-weight="800" fill="#18233a" font-family="Nunito">${k + 1}</text></svg>`; }
const PRIZES = [30, 20, 12, 6];
SCREENS.show = () => {
  const p = P(), ok = p.kennel.filter(d => d.tricks.length >= 2), later = p.show.day === dayStr(0) && p.show.n >= 1;
  app.innerHTML = hdr('Dog show') + `<div class="card"><p><b>Two rounds, four dogs, one blue ribbon.</b> In the <b>obedience ring</b>, the judge asks five training and care questions. Every right answer, your dog shows off a trick. Then comes the <b>agility course</b>: six obstacles, one question each, against the clock.</p>
  <p class="muted small">Prizes: 1st ${PRIZES[0]}, 2nd ${PRIZES[1]}, 3rd ${PRIZES[2]}, 4th ${PRIZES[3]} biscuits.${later ? ' You already showed today, so prizes are half until tomorrow.' : ' Your first show each day earns the full prize.'} Dogs who know more tricks earn style points.${has('agility') ? ' Your agility course gives 5 bonus points.' : ''}</p></div>
  <h3 class="sec">Pick a dog to enter</h3>${ok.length ? `<div class="grid">${ok.map(d => buddyTile(d.id, d.look, d.name, d.tricks.length + ' tricks · ' + (d.ribbons.length ? d.ribbons.length + ' ribbons' : 'no ribbons yet'), 'showStart')).join('')}</div>` : ''}
  ${p.kennel.length > ok.length ? `<p class="muted small" style="margin-top:10px">${ok.length ? 'Other dogs' : 'Your dogs'} need to know at least 2 tricks to enter. Teach tricks in Clicker class.</p>` : ''}
  ${!p.kennel.length ? `<div class="card empty"><p>You need a dog to enter. Rescue one, then teach it 2 tricks.</p><button class="btn go" data-act="go" data-arg="rescue">Rescue center</button></div>` : ''}
  ${p.ribbons.length ? `<h3 class="sec">Your ribbons</h3><div class="card ribbons">${p.ribbons.slice(-24).map(r => `<span title="${esc(r.dog)}, ${esc(r.date)}">${ribbonSVG(r.k, 1)}<small>${esc(r.dog)}</small></span>`).join('')}</div>` : ''}`;
};
function showStart(id) {
  const p = P(), d = getDog(id); if (!d || d.tricks.length < 2) return go('show');
  const t = tier(p), gen = { name: 'the dog' };
  const ob = shuffle(QUIZ.filter(q => (q.c === 'Training' || q.c === 'Care') && q.lvl <= t + 1).map(q => ({ q: q.q, a: q.a, why: q.why }))
    .concat(shuffle(PROBLEMS.flatMap(pr => pr.steps.map(s => ({ q: capFirst(fillN(s.q, gen)), a: s.a.map(x => capFirst(fillN(x, gen))), why: capFirst(fillN(s.why, gen)) })))).slice(0, 4))).slice(0, 5);
  const ag = shuffle(AGILITY.concat(QUIZ.filter(q => (q.c === 'Science' || q.c === 'History') && q.lvl <= t + 1).map(q => ({ q: q.q, a: q.a, why: q.why })).slice(0, 8))).slice(0, 6)
    .map(q => ({ ...q, opts: shuffle(q.a) }));
  const rivals = shuffle(RIVALS).slice(0, 3).map(([name, c1, c2, ears]) => ({ name, look: { c1, c2, ears, pat: 'solid', tail: 'up' }, score: 55 + rnd(46) }));
  G = { d, phase: 'ob', i: 0, ob: ob.map(q => ({ ...q, opts: shuffle(q.a) })), ag, obs: shuffle(OBSTACLES).slice(0, 6), pts: { ob: 0, style: Math.min(10, d.tricks.length * 2), ag: 0, time: 0, bonus: has('agility') ? 5 : 0 }, right: 0, rivals, pose: '', cap: 'The judge smiles and picks up her clipboard.' };
  showPaint();
}
function showPaint(fb) {
  const { d } = G;
  if (G.phase === 'mid') {
    app.innerHTML = hdr('Dog show') + `<div class="qwrap card empty">${dogSVG(d.look, { pose: 'bow', label: d.name })}<h2>Obedience round done!</h2>
    <p>Obedience: <b>${G.pts.ob}</b> points. Style points for knowing ${d.tricks.length} tricks: <b>${G.pts.style}</b>.</p><p>Next up: the agility course. Each obstacle has a question, and you have 15 seconds. Faster answers earn time points!</p>
    <button class="btn go" data-act="showAgility">Start agility</button></div>`; return;
  }
  const ob = G.phase === 'ob', q = ob ? G.ob[G.i] : G.ag[G.i];
  const title = ob ? `Obedience ring · question ${G.i + 1} of 5` : `Agility · ${G.obs[G.i]} · ${G.i + 1} of 6`;
  app.innerHTML = hdr('Dog show') + `<div class="qwrap card"><div class="qmeta"><span>${esc(title)}</span><span>Score: ${G.pts.ob + G.pts.ag + G.pts.time + (ob ? 0 : G.pts.style + G.pts.bonus)}</span></div>
  ${ob ? '' : `<div class="bar timer"><i id="agT" style="width:${fb ? 0 : 100}%"></i></div>`}
  <div class="stage show"><div>${dogSVG(d.look, { pose: G.pose, label: d.name })}</div><div class="cap">${esc(G.cap)}</div></div>
  <p class="q">${ob ? 'The judge asks: ' : ''}${esc(q.q)}</p><button class="read" data-act="readShow">${IC.speaker} Read aloud</button>
  <div class="opts" style="margin-top:12px">${q.opts.map((o, k) => `<button class="opt ${fb && o === q.a[0] ? 'right' : ''} ${fb && fb.pick === k && o !== q.a[0] ? 'wrong' : ''}" data-act="showAnswer" data-arg="${k}" ${fb ? 'disabled' : ''}>${esc(o)}</button>`).join('')}</div>
  <div id="fb">${fb ? fb.html : ''}</div></div>`;
  if (!ob && !fb) {
    G.t0 = Date.now();
    timers.push(setInterval(() => { const left = 15000 - (Date.now() - G.t0); const el = $('#agT'); if (el) el.style.width = Math.max(0, left / 150) + '%'; if (left <= 0 && !G.ag[G.i].done) showAnswer(-1); }, 100));
  }
}
function showAnswer(k) {
  const ob = G.phase === 'ob', q = ob ? G.ob[G.i] : G.ag[G.i]; if (q.done) return; q.done = true; clearTimers();
  const ok = k >= 0 && q.opts[k] === q.a[0], d = G.d;
  let gain = 0;
  if (ok) { G.right++; beep('good');
    if (ob) { gain = 10; G.pts.ob += 10; const tid = pick(d.tricks), tr = TRICKS.find(x => x.id === tid) || TRICKS[0]; G.pose = tr.pose; G.cap = `Judge: "A lovely ${tr.name}!"`; }
    else { const left = 15000 - (Date.now() - G.t0), tp = left > 10000 ? 2 : left > 5000 ? 1 : 0; gain = 8 + tp; G.pts.ag += 8; G.pts.time += tp; G.pose = 'happy'; G.cap = `${d.name} clears the ${G.obs[G.i].toLowerCase()}!`; }
  } else { beep('bad'); G.pose = 'look'; G.cap = ob ? 'Judge: "Hmm. Let\'s keep going."' : k < 0 ? `Time! ${d.name} stops to sniff the ${G.obs[G.i].toLowerCase()}.` : `${d.name} misses the ${G.obs[G.i].toLowerCase()}. A fault!`; }
  const last = ob ? G.i === 4 : G.i === 5;
  showPaint({ pick: k, html: `<div class="why ${ok ? 'good' : 'bad'}"><b>${ok ? 'Right! +' + gain + ' points' : k < 0 ? 'Out of time. The answer is: ' + esc(q.a[0]) : 'Not quite. The answer is: ' + esc(q.a[0])}</b><br>${esc(q.why)}</div>
   <button class="btn go" style="width:100%;margin-top:12px" data-act="showNext">${last ? (ob ? 'On to agility' : 'See the results') : 'Next'}</button>` });
}
function showNext() {
  G.i++; G.pose = '';
  if (G.phase === 'ob') { if (G.i < 5) { G.cap = 'The judge makes a note.'; return showPaint(); } G.phase = 'mid'; return showPaint(); }
  if (G.i < 6) { G.cap = `Next obstacle: the ${G.obs[G.i].toLowerCase()}.`; return showPaint(); }
  showEnd();
}
function showEnd() {
  const p = P(), d = G.d, pt = G.pts, total = pt.ob + pt.style + pt.ag + pt.time + pt.bonus, perfect = G.right === 11;
  const place = perfect ? 1 : 1 + G.rivals.filter(r => r.score > total).length, k = place - 1;
  const half = p.show.day === dayStr(0) && p.show.n >= 1, prize = half ? Math.ceil(PRIZES[k] / 2) : PRIZES[k];
  p.show = { day: dayStr(0), n: (p.show.day === dayStr(0) ? p.show.n : 0) + 1 };
  p.stats.shows++; if (place === 1) p.stats.blue++; if (perfect) p.stats.bestInShow = true;
  d.ribbons.push(k); p.ribbons.push({ k, dog: d.name, date: new Date().toLocaleDateString() }); d.fun = Math.min(100, d.fun + 15);
  addB(prize); addXP(20); game('show'); beep(place === 1 ? 'fan' : 'good'); checkBadges(); save();
  const board = G.rivals.map(r => ({ name: r.name, look: r.look, score: r.score })).concat([{ name: d.name, look: d.look, score: total, me: 1 }]).sort((a, b) => (b.me && perfect ? 1 : 0) - (a.me && perfect ? 1 : 0) || b.score - a.score);
  app.innerHTML = hdr('Dog show') + `<div class="qwrap card empty">${ribbonSVG(k)}<h2>${perfect ? 'Best in show! ' : ''}${esc(d.name)} wins the ${RIBBON[k][0].toLowerCase()}!</h2>
  <p>${RIBBON[k][2]} with ${total} points. You earned ${prize} biscuits${half ? ' (half prize for a second show today)' : ''}.</p>
  <table class="board"><tbody>${board.map((r, i) => `<tr class="${r.me ? 'me' : ''}"><td>${i + 1}</td><td class="bd">${dogSVG(r.look, { sm: 1, label: r.name })}</td><td>${esc(r.name)}</td><td><b>${r.score}</b></td></tr>`).join('')}</tbody></table>
  <p class="muted small">Obedience ${pt.ob} · style ${pt.style} · agility ${pt.ag} · time ${pt.time}${pt.bonus ? ' · course bonus ' + pt.bonus : ''}</p>
  <div class="row" style="justify-content:center"><button class="btn go" data-act="go" data-arg="show">Enter again</button><button class="btn" data-act="go" data-arg="kennel">Kennel</button></div></div>`;
}

// ---------- Two-player race ----------
let RACE_SEL = null;
function raceName(k) { const id = (G.who || RACE_SEL)[k]; const p = S.players.find(x => x.id === id); return p ? p.name : 'Player ' + (k + 1); }
SCREENS.race = () => {
  if (!RACE_SEL || !RACE_SEL.every(id => id.startsWith('guest') || S.players.some(p => p.id === id))) RACE_SEL = [S.cur, 'guest2'];
  G = {};
  const col = k => `<div class="card"><h3>${k ? 'Right side' : 'Left side'}</h3><div class="pick2">${S.players.map(p => `<button class="${RACE_SEL[k] === p.id ? 'on' : ''}" data-act="raceSel" data-arg="${k}|${p.id}" ${RACE_SEL[1 - k] === p.id ? 'disabled' : ''}>${dogSVG(BYID[p.avatar].look, { sm: 1 })}<span>${esc(p.name)}</span></button>`).join('')}
    <button class="${RACE_SEL[k] === 'guest' + (k + 1) ? 'on' : ''}" data-act="raceSel" data-arg="${k}|guest${k + 1}">${dogSVG({ c1: '#cfd8e3', c2: '#fff' }, { sm: 1 })}<span>Guest</span></button></div></div>`;
  app.innerHTML = hdr('Two-player race') + `<div class="card"><p><b>Race a friend on one screen.</b> Sit side by side. The same dog fact appears for both of you. Tap <b>True</b> or <b>False</b> on your own side. The first right answer wins the point. Answer wrong and you are out for that one, so the other player gets a chance.</p>
  <p class="muted small">Ten statements. Players with a saved rescue earn a biscuit for every point, and the winner earns 5 more. On a keyboard, the left player uses A (true) and S (false), and the right player uses K (true) and L (false).</p></div>
  <div class="grid two">${col(0)}${col(1)}</div><p style="text-align:center;margin-top:14px"><button class="btn go" data-act="raceStart">Start the race</button></p>`;
};
function raceStart() { G = { qs: shuffle(RACE_Q).slice(0, 10), i: 0, s: [0, 0], lock: [0, 0], done: false, who: RACE_SEL.slice(), msg: 'Ready? Read it and race!', race: true }; racePaint(); }
function racePaint() {
  const q = G.qs[G.i];
  const side = k => `<div class="side s${k} ${G.lock[k] ? 'locked' : ''}"><div class="rn"><b>${esc(raceName(k))}</b><span class="big">${G.s[k]}</span></div>
   <button class="rbtn t" data-race="${k}|1" ${G.lock[k] || G.done ? 'disabled' : ''}>True</button><button class="rbtn f" data-race="${k}|0" ${G.lock[k] || G.done ? 'disabled' : ''}>False</button>
   <span class="small muted">${k ? 'Keys: K true, L false' : 'Keys: A true, S false'}</span></div>`;
  app.innerHTML = hdr('Two-player race') + `<div class="race">${side(0)}<div class="rq"><span class="muted small">Statement ${G.i + 1} of ${G.qs.length}</span><p class="food">${esc(q[0])}</p><p class="rmsg">${esc(G.msg)}</p></div>${side(1)}</div>`;
}
function raceAns(k, v) {
  if (screen !== 'race' || !G.race || G.done || G.lock[k] || G.i >= G.qs.length) return;
  const q = G.qs[G.i], ok = v === q[1];
  if (ok) { G.s[k]++; G.done = true; beep('good'); G.msg = `${raceName(k)} gets the point! ${q[1] ? 'True' : 'False'}: ${q[2]}`; racePaint(); timers.push(setTimeout(raceNext, 2600)); }
  else { G.lock[k] = 1; beep('bad');
    if (G.lock[0] && G.lock[1]) { G.done = true; G.msg = `Nobody gets this one. ${q[1] ? 'True' : 'False'}: ${q[2]}`; timers.push(setTimeout(raceNext, 3000)); }
    else G.msg = `${raceName(k)} is out for this one. ${raceName(1 - k)}, your turn!`;
    racePaint(); }
}
function raceNext() { if (screen !== 'race') return; G.i++; G.lock = [0, 0]; G.done = false; G.msg = 'Next one!'; if (G.i >= G.qs.length) return raceEnd(); racePaint(); }
function raceEnd() {
  const w = G.s[0] === G.s[1] ? -1 : G.s[0] > G.s[1] ? 0 : 1; const lines = [];
  [0, 1].forEach(k => { const pl = S.players.find(x => x.id === G.who[k]); if (!pl) return; fixPlayer(pl);
    const earn = G.s[k] + (w === k ? 5 : 0); pl.biscuits += earn; pl.xp += G.s[k] * 2; if (w === k) pl.stats.raceWins++; pl.stats.games.race = (pl.stats.games.race || 0) + 1; checkBadgesFor(pl);
    lines.push(`${esc(pl.name)} earned ${earn} biscuits.`); });
  G.race = false; save(); beep('fan');
  app.innerHTML = hdr('Two-player race') + `<div class="qwrap card empty"><p class="big">${G.s[0]} – ${G.s[1]}</p><h2>${w < 0 ? "It's a tie!" : esc(raceName(w)) + ' wins!'}</h2><p>${lines.join(' ') || 'Play with saved rescues to earn biscuits.'}</p>
  <div class="row" style="justify-content:center"><button class="btn go" data-act="raceStart">Rematch</button><button class="btn" data-act="go" data-arg="race">Change players</button><button class="btn" data-act="go" data-arg="home">Ridge</button></div></div>`;
}

// ---------- Build the ridge ----------
function buildArt(b) {
  const A = {
    shade: '<rect x="324" y="168" width="12" height="44" fill="#6b4226"/><circle cx="330" cy="150" r="34" fill="#3f8a3f"/><circle cx="308" cy="166" r="20" fill="#3f8a3f"/><circle cx="352" cy="166" r="20" fill="#3f8a3f"/>',
    flowers: '<rect x="544" y="184" width="24" height="7" fill="#7a4a2a"/><rect x="612" y="184" width="24" height="7" fill="#7a4a2a"/><g fill="#f0c419"><circle cx="549" cy="182" r="3.5"/><circle cx="556" cy="180" r="3.5"/><circle cx="563" cy="182" r="3.5"/><circle cx="617" cy="182" r="3.5"/><circle cx="624" cy="180" r="3.5"/><circle cx="631" cy="182" r="3.5"/></g>',
    sniff: '<ellipse cx="44" cy="252" rx="40" ry="12" fill="#6b4a2a"/><g fill="#3f8a3f"><circle cx="20" cy="244" r="7"/><circle cx="36" cy="240" r="8"/><circle cx="54" cy="242" r="7"/><circle cx="70" cy="246" r="6"/></g><g fill="#9b6fd6"><circle cx="22" cy="238" r="2.5"/><circle cx="38" cy="233" r="2.5"/><circle cx="56" cy="236" r="2.5"/><circle cx="70" cy="240" r="2.5"/></g>',
    dig: '<ellipse cx="400" cy="276" rx="30" ry="9" fill="#8a5a33"/><path d="M380 274 q20 -18 40 0z" fill="#a8713f"/><rect x="418" y="250" width="4" height="22" fill="#7a4a2a" transform="rotate(20 420 260)"/>',
    pool: '<ellipse cx="248" cy="286" rx="46" ry="13" fill="#ffffff"/><ellipse cx="248" cy="286" rx="40" ry="10" fill="#5aa9e6"/><path d="M226 285 q6 -4 12 0 q6 4 12 0 q6 -4 12 0" stroke="#fff" stroke-width="2" fill="none"/>',
    agility: '<g><rect x="186" y="196" width="4" height="26" fill="#fff"/><rect x="226" y="196" width="4" height="26" fill="#fff"/><rect x="186" y="204" width="44" height="5" fill="#e8452c"/><circle cx="262" cy="200" r="13" fill="none" stroke="#f0a72e" stroke-width="5"/><rect x="260" y="212" width="4" height="12" fill="#fff"/>' + [0, 1, 2, 3, 4, 5].map(i => `<rect x="${284 + i * 7}" y="200" width="3" height="22" fill="${i % 2 ? '#fff' : '#3c7dd9'}"/>`).join('') + '</g>',
    field: '<rect x="676" y="212" width="112" height="34" fill="#b9e3a0" opacity=".9"/><g stroke="#fff" stroke-width="3"><path d="M676 212 H788 M676 246 H788"/><path d="M676 206 V250 M704 206 V250 M732 206 V250 M760 206 V250 M788 206 V250"/></g>',
    beds: '<ellipse cx="496" cy="222" rx="16" ry="6" fill="#3c7dd9"/><ellipse cx="496" cy="219" rx="11" ry="3.5" fill="#cfe1ff"/><ellipse cx="672" cy="226" rx="16" ry="6" fill="#d6457a"/><ellipse cx="672" cy="223" rx="11" ry="3.5" fill="#ffd6e6"/>',
    clinic: '<rect x="430" y="172" width="54" height="40" fill="#fff" stroke="#c9d3df"/><path d="M426 174 L457 154 L488 174Z" fill="#5aa9e6"/><rect x="450" y="178" width="14" height="14" fill="#e8452c"/><rect x="455" y="180" width="4" height="10" fill="#fff"/><rect x="452" y="183" width="10" height="4" fill="#fff"/><rect x="450" y="198" width="14" height="14" fill="#5a2a1d"/>',
    balls: '<path d="M650 212 h22 l-3 18 h-16z" fill="#3c7dd9"/><circle cx="656" cy="210" r="4.5" fill="#d7e84a"/><circle cx="665" cy="209" r="4.5" fill="#d7e84a"/><circle cx="661" cy="204" r="4.5" fill="#d7e84a"/>',
    puzzle: '<rect x="508" y="232" width="18" height="12" rx="3" fill="#f08a24"/><circle cx="513" cy="238" r="2" fill="#fff"/><circle cx="521" cy="238" r="2" fill="#fff"/>',
    tug: '<rect x="702" y="176" width="5" height="40" fill="#7a4a2a"/><path d="M707 182 q16 6 10 24 q-2 6 4 10" stroke="#e8452c" stroke-width="5" fill="none" stroke-linecap="round"/><path d="M707 182 q16 6 10 24" stroke="#fff" stroke-width="2" fill="none" stroke-dasharray="3 3"/>',
    lights: '<path d="M520 154 L590 104 L660 154" stroke="#18233a" stroke-width="1.5" fill="none"/>' + [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12].map(i => { const t = i / 12, x = 520 + t * 140, y = t < .5 ? 154 - t * 100 : 104 + (t - .5) * 100; return `<circle cx="${x}" cy="${y + 2}" r="3" fill="${['#f0c419', '#e8452c', '#5aa9e6', '#4a9b55'][i % 4]}"/>`; }).join(''),
    flag: '<rect x="588" y="64" width="4" height="42" fill="#18233a"/><path d="M592 66 h28 l-7 8 l7 8 h-28z" fill="#f0a72e"/>'
  };
  return A[b] || '';
}
SCREENS.build = () => {
  const p = P(), cats = ['Yard', 'Comfort', 'Toys', 'Fun'];
  const card = b => { const own = p.build.includes(b.id);
    return `<article class="card shop ${own ? 'own' : ''}"><h3>${esc(b.name)}</h3><p class="small"><b>${b.perk === 'Decoration' ? 'Makes the ridge look great' : esc(b.perk)}</b></p>${own ? `<p class="small muted">${esc(b.fact)}</p><p class="small" style="color:var(--good);font-weight:800">✓ Built</p>` : `<button class="btn gold" data-act="buy" data-arg="${b.id}" ${p.biscuits < b.cost ? 'disabled' : ''}>Build · ${b.cost} biscuits</button>`}</article>`; };
  const run = p.cap < 6 ? `<article class="card shop"><h3>Kennel run</h3><p class="small"><b>Room for one more dog (${p.cap} now, up to 6)</b></p><button class="btn gold" data-act="upgrade" data-arg="build" ${p.biscuits < 60 ? 'disabled' : ''}>Build · 60 biscuits</button></article>` : `<article class="card shop own"><h3>Kennel runs</h3><p class="small" style="color:var(--good);font-weight:800">✓ All 6 built</p></article>`;
  app.innerHTML = hdr('Build the ridge') + `<section class="scene">${landSVG(p.kennel, p.build)}</section><p class="muted" style="margin-top:10px">Spend biscuits to build up Waggle Ridge. ${p.build.length} of ${BUILD.length} built. Some things help your dogs, and every one comes with a dog fact.</p>
  ${cats.map(c => `<h3 class="sec">${c}</h3><div class="grid">${BUILD.filter(b => b.cat === c).map(card).join('')}${c === 'Comfort' ? run : ''}</div>`).join('')}`;
};
function buy(id) {
  const p = P(), b = BUILD.find(x => x.id === id); if (!b || p.build.includes(id) || p.biscuits < b.cost) return;
  addB(-b.cost); p.build.push(id); addXP(6); beep('coin'); checkBadges(); save(); go('build');
  openModal(`<h2>You built: ${esc(b.name)}!</h2><p>${esc(b.fact)}</p>${b.perk !== 'Decoration' ? `<p class="small"><b>${esc(b.perk)}.</b></p>` : ''}<button class="btn go" data-act="closeModal">Nice!</button>`);
}

// ---------- Real-world missions ----------
const missionsDone = p => Object.values(p.missions || {}).filter(v => v === 'done').length;
SCREENS.missions = () => {
  const p = P();
  app.innerHTML = hdr('Missions') + `<div class="card"><p><b>Missions happen in the real world, away from the screen.</b> When you finish one, tap "I did it!" and ask a grown-up to check it. A grown-up approves it by holding the button for 2 seconds. Each mission earns 15 biscuits.</p><p class="small muted">${missionsDone(p)} of ${MISSIONS.length} done. Always have a grown-up with you around dogs you don't know.</p></div>
  <div class="grid" style="margin-top:12px">${MISSIONS.map(m => { const s = p.missions[m.id];
    return `<article class="card mission ${s === 'done' ? 'done' : ''}"><h3>${s === 'done' ? '✓ ' : ''}${esc(m.name)}</h3><p>${esc(m.how)}</p>${
      s === 'done' ? '<p class="small" style="color:var(--good);font-weight:800">Done! +15 biscuits</p>'
      : s === 'asked' ? `<p class="small"><b>Waiting for a grown-up to check.</b></p><div class="row"><button class="btn go hold" data-hold="${m.id}"><i></i><span style="position:relative">Grown-up: hold to approve</span></button><button class="btn" data-act="missionUndo" data-arg="${m.id}">Not yet</button></div>`
      : `<button class="btn go" data-act="missionDid" data-arg="${m.id}">I did it!</button>`}</article>`; }).join('')}</div>`;
  document.querySelectorAll('[data-hold]').forEach(el => holdOn(el, () => approveMission(P(), el.dataset.hold, true)));
};
function approveMission(p, id, here) {
  if (!p || p.missions[id] === 'done') return;
  const m = MISSIONS.find(x => x.id === id); if (!m) return;
  p.missions[id] = 'done'; p.biscuits += 15; p.xp += 10; beep('fan'); toast((p.id === S.cur ? '' : p.name + ': ') + 'Mission complete: ' + m.name + '. +15 biscuits'); checkBadgesFor(p); save();
  go(here ? 'missions' : 'adult');
}

function storyBox(d) {
  const pr = probOf(d), st = d.story;
  if (storyDone(d)) return `<div class="story ok"><b>✓ ${esc(pr.name)}</b><span class="small">${esc(fillN(pr.done, d))}</span></div>`;
  const wait = st.step > 0 ? Math.ceil((st.at + 10 * 60000 - Date.now()) / 60000) : 0;
  return `<div class="story"><b>${esc(pr.name)}</b><span class="small">${esc(fillN(pr.back, d))}</span>
   <button class="btn" data-act="story" data-arg="${d.id}" ${wait > 0 ? 'disabled' : ''}>${wait > 0 ? 'Next step in ' + wait + ' min' : st.step ? 'Keep helping (step ' + (st.step + 1) + ' of 3)' : 'Help ' + esc(d.name)}</button></div>`;
}
function missionAdult(p) {
  const asked = MISSIONS.filter(m => p.missions && p.missions[m.id] === 'asked');
  return `<p><b>Missions:</b> ${missionsDone(p)} of ${MISSIONS.length} done${asked.length ? ', ' + asked.length + ' waiting for you to check' : ''}.</p>${asked.map(m => `<div class="row" style="justify-content:space-between;margin:6px 0"><span class="small"><b>${esc(m.name)}:</b> ${esc(m.how)}</span><button class="btn go" data-act="approveM" data-arg="${p.id}|${m.id}">Approve</button></div>`).join('')}`;
}
IC.trail = c => `<svg viewBox="0 0 40 40"><path d="M6 34 Q14 24 20 24 T34 8" stroke="${c}" stroke-width="5" fill="none" stroke-linecap="round" stroke-dasharray="1 7"/><g fill="${c}"><ellipse cx="11" cy="12" rx="4" ry="3.2"/><circle cx="7" cy="7.5" r="1.7"/><circle cx="11" cy="6" r="1.7"/><circle cx="15" cy="7.5" r="1.7"/></g></svg>`;
IC.ribbon = c => `<svg viewBox="0 0 40 40"><path d="M14 22 L9 38 L15 34 L18 38 L20 24Z M26 22 L31 38 L25 34 L22 38 L20 24Z" fill="${c}"/><circle cx="20" cy="16" r="12" fill="${c}"/><circle cx="20" cy="16" r="7" fill="#fff"/></svg>`;
IC.duo = c => `<svg viewBox="0 0 40 40"><g fill="${c}"><circle cx="13" cy="12" r="6"/><path d="M3 34a10 10 0 0 1 20 0z"/><circle cx="28" cy="14" r="5" opacity=".7"/><path d="M19 34a9 9 0 0 1 18 0z" opacity=".7"/></g></svg>`;
IC.hammer = c => `<svg viewBox="0 0 40 40"><path d="M6 34 L22 18" stroke="${c}" stroke-width="6" stroke-linecap="round"/><path d="M17 9 L27 3 L37 13 L31 19 L27 15 L23 19 L17 13Z" fill="${c}"/></svg>`;
IC.flag = c => `<svg viewBox="0 0 40 40"><rect x="7" y="4" width="4" height="33" rx="2" fill="${c}"/><path d="M11 6 H33 L28 13 L33 20 H11Z" fill="${c}"/></svg>`;

// ---------- actions ----------
const ACT = {
  go: a => go(a),
  choose: id => { S.cur = id; go('home'); },
  avatar: (a, el) => { G.avatar = a; document.querySelectorAll('.pick button').forEach(b => b.classList.toggle('on', b === el)); },
  sound: () => { S.sound = !S.sound; save(); go(screen); },
  closeModal,
  feed: id => { const d = getDog(id); if (P().biscuits < 2) return toast('You need 2 biscuits. Play a game to earn more.'); addB(-2); d.food = 100; d.fun = Math.min(100, d.fun + 5 + (has('puzzle') ? 10 : 0)); beep('coin'); toast(d.name + ' gobbled it up. ' + pick(FEED_FACTS)); go('kennel'); },
  walk: id => { const d = getDog(id); d.fun = Math.min(100, d.fun + 35 + (has('sniff') ? 10 : 0)); d.food = Math.max(20, d.food - 5); d.clean = Math.max(20, d.clean - 5); d.walkAt = Date.now() + 20 * 60000; P().stats.walks++; addXP(4); addB(1); beep('good');
    openModal(`${dogSVG(d.look, { pose: 'sniff' })}<h2>Walk with ${esc(d.name)}</h2><p>${esc(pick(WALK_FACTS))}</p><p class="muted small">Fun went up. ${esc(d.name)} can walk again in 20 minutes.</p><button class="btn go" data-act="closeModal">Back to the kennel</button>`); checkBadges(); save(); SCREENS.kennel(); },
  brush: id => { const d = getDog(id); d.clean = 100; d.fun = Math.min(100, d.fun + 5 + (has('pool') ? 10 : 0)); addXP(2); beep('good'); toast(pick(BRUSH_FACTS)); go('kennel'); },
  play: id => { const d = getDog(id); d.fun = Math.min(100, d.fun + 25 + (has('balls') ? 5 : 0) + (has('dig') ? 5 : 0)); d.food = Math.max(20, d.food - 5); d.playAt = Date.now() + (has('field') ? 5 : 10) * 60000; addXP(3); beep('good'); toast(d.name + ' brought the ball back. Again! Again!'); go('kennel'); },
  vet: id => { const d = getDog(id), c = has('clinic') ? 5 : 10; if (P().biscuits < c) return toast('A vet check costs ' + c + ' biscuits.'); addB(-c); d.vet = true; addXP(5); beep('coin');
    openModal(`${dogSVG(d.look, { pose: 'happy' })}<h2>${esc(d.name)} saw the vet</h2><ul class="check"><li class="y">✓ Vaccines, including rabies</li><li class="y">✓ Microchip with an ID number</li><li class="y">✓ Teeth, ears and eyes checked</li><li class="y">✓ Weight and heart checked</li></ul><p class="small">Rescues give every dog a health check and vaccines before it goes home, so families know their new dog is healthy.</p><button class="btn go" data-act="closeModal">Done</button>`); save(); SCREENS.kennel(); },
  trainDog: id => go('train', id),
  lesson: a => { const [d, t] = a.split('|'); lesson(d, t); },
  click: () => doClick(),
  rescueDog: id => { const p = P(); const i = p.waiting.dogs.findIndex(d => d.id === id); if (i < 0 || p.biscuits < 20 || p.kennel.length >= p.cap) return;
    const d = p.waiting.dogs.splice(i, 1)[0]; d.t = Date.now(); p.kennel.push(d); addB(-20); addXP(10); p.stats.rescued++; if (d.breed !== 'mutt') unlock(d.breed); else unlock('mutt');
    beep('fan'); checkBadges(); save(); toast(d.name + ' is safe at Waggle Ridge!'); go('kennel'); },
  upgrade: a => { const p = P(); if (p.biscuits < 60 || p.cap >= 6) return; addB(-60); p.cap++; beep('coin'); toast('New kennel run built!'); go(a === 'build' ? 'build' : 'rescue'); },
  adopt: id => { const p = P(); const i = p.kennel.findIndex(d => d.id === id); const d = p.kennel[i]; if (!d || !ready(d)) return;
    const fam = pick(FAMILIES); p.kennel.splice(i, 1);
    p.homes.push({ name: d.name, look: d.look, breedName: breedName(d), family: fam, tricks: d.tricks.length, date: new Date().toLocaleDateString(), ribbons: (d.ribbons || []).slice(), story: fillN(probOf(d).done, d) });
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
  story: id => go('story', id),
  storyPick: i => storyPick(i),
  readStory: () => say(fillN(G.s.q, G.d) + ' ' + G.opts.map(o => fillN(o, G.d)).join('. ')),
  dailyStart: id => dailyStart(id),
  walkNext: () => { G.i++; walkPaint(); },
  walkAnswer: k => walkAnswer(k),
  readStop: () => say(WALK_STOPS[G.rt.stops[G.i]].f),
  readWalkQ: () => say(WALK_STOPS[G.rt.stops[G.rt.qi]].q + ' ' + G.opts.join('. ')),
  showStart: id => showStart(id),
  showAnswer: k => showAnswer(+k),
  showNext: () => showNext(),
  showAgility: () => { G.phase = 'ag'; G.i = 0; G.pose = ''; G.cap = `First obstacle: the ${G.obs[0].toLowerCase()}.`; showPaint(); },
  readShow: () => { const q = G.phase === 'ob' ? G.ob[G.i] : G.ag[G.i]; say(q.q + ' ' + q.opts.join('. ')); },
  raceSel: a => { const [k, id] = a.split('|'); RACE_SEL[+k] = id; go('race'); },
  raceStart: () => raceStart(),
  buy: id => buy(id),
  missionDid: id => { P().missions[id] = 'asked'; save(); beep('good'); go('missions'); toast('Great job! Now ask a grown-up to check it.'); },
  missionUndo: id => { delete P().missions[id]; save(); go('missions'); },
  approveM: a => { const [pid, mid] = a.split('|'); approveMission(S.players.find(x => x.id === pid), mid, false); },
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
document.addEventListener('pointerdown', e => { const b = e.target.closest('[data-race]'); if (!b || b.disabled) return; e.preventDefault(); const [k, v] = b.dataset.race.split('|'); raceAns(+k, v === '1'); });
document.addEventListener('keydown', e => { if (screen === 'race' && G.race && !e.repeat) { const m = { a: [0, true], s: [0, false], k: [1, true], l: [1, false] }[e.key.toLowerCase()]; if (m) { e.preventDefault(); raceAns(m[0], m[1]); return; } } });
document.addEventListener('keydown', e => { if (screen === 'train' && G.seq && (e.code === 'Space') && e.target.tagName !== 'INPUT') { e.preventDefault(); doClick(); } if (e.key === 'Escape') closeModal(); });
$('#modal').addEventListener('click', e => { if (e.target.id === 'modal') closeModal(); });

// ---------- start ----------
load();
go(P() ? 'home' : 'players');
try { if ('serviceWorker' in navigator && location.protocol === 'https:' && window.top === window.self) navigator.serviceWorker.register('sw.js').catch(() => {}); } catch (e) {}
}
