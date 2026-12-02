/* ===== NEXIWORLD STORE 3.0 — магазин + аккаунт (NX) ===== */
(function () {
'use strict';

var RENAME_COST = 50;
var COIN = 'NX'; // твоя валюта — меняется тут и подхватывается везде

function L(k, d) { try { return localStorage.getItem(k) || d; } catch (e) { return d; } }
function S(k, v) { try { localStorage.setItem(k, v); } catch (e) {} }
function J(k, d) { try { var v = JSON.parse(L(k, 'null')); return v === null ? d : v; } catch (e) { return d; } }
function esc(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); }

var coins = parseInt(L('nxs_coins', '30'), 10) || 30;
var owned = J('nxs_owned', []);
var st = { cat: 'bg', q: '', sort: 'rec', onlyNew: false };

function isOwned(id) { return owned.indexOf(id) >= 0; }
function addOwned(id) { if (owned.indexOf(id) < 0) { owned.push(id); S('nxs_owned', JSON.stringify(owned)); } }
function updCoins() {
var a = document.getElementById('nxs-coins'); if (a) a.textContent = coins;
var b = document.getElementById('nx-coins2'); if (b) b.textContent = coins + ' ' + COIN;
var c = document.getElementById('nx-acc-balance'); if (c) c.textContent = 'Баланс: ' + coins + ' ' + COIN;
}

/* ---------- ИМЯ ИГРОКА ---------- */
function readNick() {
var n = L('nx_nick', '');
if (n) return n;
var u = J('nexi_user', null) || J('nw_user', null) || J('user', null) || J('account', null);
if (u) {
if (typeof u === 'string') return u;
if (u.nick) return u.nick;
if (u.nickname) return u.nickname;
if (u.name) return u.name;
if (u.login) return u.login;
}
return '';
}
function applyNick() {
var n = readNick();
if (!n) return;
['kl-nick', 'kl-nick2', 'acc-name', 'nx-name-now'].forEach(function (id) {
var e = document.getElementById(id);
if (e) e.textContent = n;
});
var s = document.getElementById('acc-status');
if (s && s.textContent.indexOf('не выполнен') >= 0) s.textContent = 'вход выполнен';
applyNameColors();
}

/* ---------- СТИЛИ ---------- */
var CSS = [
'.kl-nick{font-weight:800!important;letter-spacing:.3px}',
'#acc-name{font-weight:800!important}',
'.nx-rename{max-width:640px;margin:20px auto 0;background:rgba(18,15,34,.92);border:1px solid rgba(160,120,255,.25);border-radius:16px;padding:18px;text-align:center;color:#e8e2ff}',
'.nx-rename .nx-title{font-size:12px;letter-spacing:2px;color:#a68ce0;margin-bottom:10px}',
'.nx-row{display:flex;gap:8px;justify-content:center;flex-wrap:wrap;align-items:center}',
'.nx-name{font-weight:800;font-size:18px;color:#fff}',
'.nx-input{flex:1;min-width:180px;max-width:260px;background:rgba(0,0,0,.35);border:1px solid #443f66;border-radius:10px;color:#fff;padding:9px 12px}',
'.nx-btn{background:linear-gradient(135deg,#7b5cff,#a68ce0);border:none;border-radius:10px;color:#fff;font-weight:700;padding:9px 16px;cursor:pointer}',
'.nx-btn:hover{filter:brightness(1.1)}',
'.nx-note{color:#8f86b8;font-size:12px;margin-top:8px}',
'.nx-cpick{width:36px;height:28px;padding:0;border:2px solid #fff;border-radius:8px;background:none;cursor:pointer}',
'.nxs-wrap{max-width:1200px;margin:0 auto;padding:26px 18px 60px;color:#e6e4f0}',
'.nxs-head{display:flex;align-items:center;justify-content:space-between;gap:16px;flex-wrap:wrap;margin-bottom:14px}',
'.nxs-title{font-size:40px;font-weight:800;margin:0}',
'.nxs-sub{color:#8f8aa8;margin:0 0 18px;font-size:14px}',
'.nxs-coin-pill{display:inline-flex;align-items:center;gap:8px;background:#1c1a26;border:1px solid #34304a;border-radius:24px;padding:8px 14px;font-weight:700}',
'.nxs-coin-badge{width:22px;height:22px;border-radius:50%;background:#7c3aed;color:#fff;font-size:10px;display:flex;align-items:center;justify-content:center;font-weight:800}',
'.nxs-top-btn{background:#7c3aed;border:none;color:#fff;font-weight:700;padding:10px 18px;border-radius:12px;cursor:pointer}',
'.nxs-cats{display:flex;gap:6px;overflow-x:auto;background:#16141f;border:1px solid #2a2740;border-radius:14px;padding:8px;margin-bottom:18px}',
'.nxs-cat{flex:0 0 auto;display:flex;flex-direction:column;align-items:center;gap:4px;background:transparent;border:none;color:#9d97b8;padding:10px 14px;border-radius:10px;cursor:pointer;min-width:100px}',
'.nxs-cat .ic{font-size:22px}',
'.nxs-cat .lb{font-size:12px;font-weight:700;white-space:nowrap}',
'.nxs-cat .cnt{font-size:10px;color:#6f6a8c}',
'.nxs-cat.active{background:#221f30;color:#fff;box-shadow:inset 0 -3px 0 #7c3aed}',
'.nxs-tools{display:flex;gap:14px;flex-wrap:wrap;align-items:center;margin-bottom:8px}',
'.nxs-search{flex:1;min-width:220px;background:#16141f;border:1px solid #2a2740;border-radius:10px;color:#fff;padding:10px 14px}',
'.nxs-sort{background:#16141f;border:1px solid #2a2740;border-radius:10px;color:#fff;padding:10px}',
'.nxs-count{color:#8f8aa8;font-size:13px;margin:6px 0 22px}',
'.nxs-h2{font-size:26px;font-weight:800;margin:0 0 4px}',
'.nxs-h2sub{color:#8f8aa8;margin:0 0 18px;font-size:14px}',
'.nxs-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(230px,1fr));gap:18px}',
'.nxs-card{background:#1a1826;border:1px solid #2c2942;border-radius:14px;overflow:hidden;cursor:pointer;transition:transform .15s,border-color .15s;display:flex;flex-direction:column}',
'.nxs-card:hover{transform:translateY(-4px);border-color:rgba(124,58,237,.45)}',
'.nxs-prev{height:150px;display:flex;align-items:center;justify-content:center;background:#121019;overflow:hidden}',
'.nxs-body{padding:12px 14px 14px;display:flex;flex-direction:column;flex:1}',
'.nxs-k{font-size:11px;color:#8f8aa8}',
'.nxs-name{font-weight:800;font-size:16px;margin:2px 0 8px}',
'.nxs-foot{margin-top:auto;display:flex;align-items:center;justify-content:space-between}',
'.nxs-price{display:inline-flex;align-items:center;gap:6px;font-weight:800}',
'.nxs-arr{width:30px;height:30px;border-radius:50%;background:#221f30;border:1px solid #34304a;display:flex;align-items:center;justify-content:center;color:#cfc9ea;font-size:14px}',
'.nxs-owned{color:#5ad07a;font-weight:800}',
'.nxs-dots{display:flex;gap:8px;justify-content:center;margin-top:12px}',
'.nxs-dot{width:18px;height:18px;border-radius:50%;border:2px solid rgba(255,255,255,.25)}',
'.nxs-mock{width:78%;background:rgba(255,255,255,.08);border:1px solid rgba(255,255,255,.22);border-radius:8px;padding:6px 8px;display:flex;gap:6px;align-items:center}',
'.nxs-mock .av{width:16px;height:16px;border-radius:4px;background:#7a5c3e;flex:none}',
'.nxs-mock .nm{font-size:9px;color:rgba(255,255,255,.85)}',
'.nxs-avimg{width:84px;height:84px;border-radius:16px;object-fit:cover}',
'.nxs-bpill{padding:8px 18px;border-radius:12px;font-weight:800;letter-spacing:1px;font-size:14px}',
'.nxs-emoji{font-size:52px}'
].join('\n');
var se = document.createElement('style');
se.textContent = CSS;
document.head.appendChild(se);

var seShim = document.createElement('style');
seShim.textContent = '@keyframes nx-name-shimmer{0%{background-position:0% 50%}50%{background-position:100% 50%}100%{background-position:0% 50%}}';
document.head.appendChild(seShim);

/* ---------- ЦВЕТ ИМЕНИ (градиент + переливание) ---------- */
function nameIds() { return ['kl-nick', 'kl-nick2', 'acc-name', 'nx-name-now']; }
function applyNameColors() {
var c1 = L('nx_name_c1', ''), c2 = L('nx_name_c2', ''), anim = L('nx_name_anim', '0') === '1';
nameIds().forEach(function (id) {
var e = document.getElementById(id);
if (!e) return;
if (c1) {
var shim = anim && c2 && c2.toLowerCase() !== c1.toLowerCase();
e.style.background = 'linear-gradient(90deg,' + c1 + ',' + (shim ? c2 : c1) + ')';
e.style.backgroundSize = shim ? '200% 100%' : '100% 100%';
e.style.webkitBackgroundClip = 'text';
e.style.backgroundClip = 'text';
e.style.webkitTextFillColor = 'transparent';
e.style.color = 'transparent';
e.style.animation = shim ? 'nx-name-shimmer 3s linear infinite' : '';
} else {
e.style.background = ''; e.style.backgroundSize = '';
e.style.webkitBackgroundClip = ''; e.style.backgroundClip = '';
e.style.webkitTextFillColor = ''; e.style.color = ''; e.style.animation = '';
}
});
}

/* ---------- ТОВАРЫ ---------- */
var DATA = {
bg: [
{ id: 'bg-cosmos', name: 'Космос', price: 30, css: 'linear-gradient(135deg,#0f0c29,#302b63,#24243e)' },
{ id: 'bg-void', name: 'Чёрная дыра', price: 60, css: 'radial-gradient(circle at 50% 50%,#1a1030,#000)' },
{ id: 'bg-nebula', name: 'Туманность', price: 45, css: 'linear-gradient(135deg,#3a1c71,#d76d77,#ffaf7b)' },
{ id: 'bg-fiolet', name: 'Фиолет NexiWorld', price: 25, css: 'linear-gradient(135deg,#2b1f5e,#7c3aed,#c026d3)' },
{ id: 'bg-night', name: 'Ночной город', price: 35, css: 'linear-gradient(135deg,#0f2027,#203a43,#2c5364)' },
{ id: 'bg-neon', name: 'Неон', price: 40, css: 'linear-gradient(135deg,#ff00c8,#00fff7)' },
{ id: 'bg-sunset', name: 'Закат', price: 20, css: 'linear-gradient(135deg,#f09819,#edde5d)' },
{ id: 'bg-dawn', name: 'Рассвет', price: 20, css: 'linear-gradient(135deg,#ee9ca7,#ffdde1)' },
{ id: 'bg-ocean', name: 'Океан', price: 20, css: 'linear-gradient(135deg,#00c6ff,#0072ff)' },
{ id: 'bg-abyss', name: 'Глубина', price: 35, css: 'linear-gradient(135deg,#000428,#004e92)' },
{ id: 'bg-fire', name: 'Огонь', price: 40, css: 'linear-gradient(135deg,#ff512f,#dd2476)' },
{ id: 'bg-lava', name: 'Лава', price: 45, css: 'linear-gradient(135deg,#3c1053,#ad5389,#f7971e)' },
{ id: 'bg-ice', name: 'Лёд', price: 20, css: 'linear-gradient(135deg,#8ae6ff,#ffffff)' },
{ id: 'bg-forest', name: 'Тёмный лес', price: 30, css: 'linear-gradient(135deg,#134e2a,#0b2e18)' },
{ id: 'bg-emerald', name: 'Изумруд', price: 35, css: 'linear-gradient(135deg,#0f9b8e,#134e5e)' },
{ id: 'bg-gold', name: 'Золото', price: 50, css: 'linear-gradient(135deg,#d4a017,#f1e5ac)' },
{ id: 'bg-rose', name: 'Пыльная роза', price: 25, css: 'linear-gradient(135deg,#dcb6c0,#b98f9d)' },
{ id: 'bg-mocha', name: 'Мокко', price: 25, css: 'linear-gradient(135deg,#3b2f28,#8a6a4f)' },
{ id: 'bg-cranbery', name: 'Клюквенный вечер', price: 25, css: 'linear-gradient(135deg,#5a1f2e,#c05a70)' },
{ id: 'bg-denim', name: 'Деним', price: 25, css: 'linear-gradient(135deg,#2a4d6e,#1a3348)' },
{ id: 'bg-cyber', name: 'Киберпанк', price: 40, css: 'linear-gradient(135deg,#ff00cc,#333366)' },
{ id: 'bg-galaxy', name: 'Галактика', price: 55, css: 'linear-gradient(135deg,#1b1b3a,#693668,#a26ea1)' },
{ id: 'bg-tundra', name: 'Тундра', price: 25, css: 'linear-gradient(135deg,#a0c4ff,#48426d)' },
{ id: 'bg-mist', name: 'Утренний туман', price: 20, css: 'linear-gradient(135deg,#cfd9df,#e2ebf0)' },
{ id: 'bg-sakura', name: 'Сакура', price: 30, css: 'linear-gradient(135deg,#ffdde1,#ee9ca7)' },
{ id: 'bg-lavender', name: 'Лаванда', price: 30, css: 'linear-gradient(135deg,#6a5acd,#2f2a52)' },
{ id: 'bg-mint', name: 'Мята', price: 20, css: 'linear-gradient(135deg,#43e97b,#38f9d7)' },
{ id: 'bg-steel', name: 'Сталь', price: 35, css: 'linear-gradient(135deg,#3d4752,#1d2329)' },
{ id: 'bg-coral', name: 'Коралл', price: 30, css: 'linear-gradient(135deg,#ff9a8b,#ff6a88)' },
{ id: 'bg-aurora', name: 'Северное сияние', price: 55, css: 'linear-gradient(135deg,#00c9ff,#92fe9d,#00c9ff)' },
{ id: 'bg-magma', name: 'Магма', price: 45, css: 'linear-gradient(135deg,#1a0000,#8b0000,#ff4500)' },
{ id: 'bg-toxic', name: 'Токсик', price: 40, css: 'linear-gradient(135deg,#0f0f0f,#7dff2e)' },
{ id: 'bg-amethyst', name: 'Аметист', price: 35, css: 'linear-gradient(135deg,#9d50bb,#6e48aa)' },
{ id: 'bg-taiga', name: 'Тайга', price: 30, css: 'linear-gradient(135deg,#0b3d2e,#04150f)' },
{ id: 'bg-desert', name: 'Пустыня', price: 25, css: 'linear-gradient(135deg,#e6b980,#eacda3)' },
{ id: 'bg-bamboo', name: 'Бамбук', price: 25, css: 'linear-gradient(135deg,#365938,#98c278)' },
{ id: 'bg-vinyl', name: 'Винил', price: 35, css: 'linear-gradient(135deg,#141414,#4b1eae)' },
{ id: 'bg-candy', name: 'Карамель', price: 25, css: 'linear-gradient(135deg,#fbc2eb,#a6c1ee)' },
{ id: 'bg-choco', name: 'Шоколад', price: 25, css: 'linear-gradient(135deg,#5b3a29,#2c1a12)' },
{ id: 'bg-coffee', name: 'Эспрессо', price: 25, css: 'linear-gradient(135deg,#2b1d14,#6f4e37)' },
{ id: 'bg-mercury', name: 'Ртуть', price: 45, css: 'linear-gradient(135deg,#636e72,#b2bec3)' },
{ id: 'bg-blood', name: 'Кровавая луна', price: 55, css: 'linear-gradient(135deg,#2c0b0b,#a93226,#511616)' },
{ id: 'bg-electro', name: 'Электро', price: 45, css: 'linear-gradient(135deg,#141e30,#f9d423)' },
{ id: 'bg-aqua', name: 'Аквамарин', price: 30, css: 'linear-gradient(135deg,#00b4db,#0083b0)' },
{ id: 'bg-grape', name: 'Виноград', price: 30, css: 'linear-gradient(135deg,#5f2c82,#49a09d)' },
{ id: 'bg-honey', name: 'Мёд', price: 25, css: 'linear-gradient(135deg,#f7971e,#ffd200)' },
{ id: 'bg-smoke', name: 'Дым', price: 25, css: 'linear-gradient(135deg,#485563,#29323c)' },
{ id: 'bg-midnight', name: 'Полночь', price: 40, css: 'linear-gradient(135deg,#232526,#414345)' },
{ id: 'bg-prism', name: 'Призма', price: 60, css: 'linear-gradient(135deg,#ff0080,#ff8c00,#40e0d0)' },
{ id: 'bg-glacier', name: 'Ледник', price: 40, css: 'linear-gradient(135deg,#4568dc,#b06ab3)' }
],
frames: [
{ id: 'fr-none', name: 'Без рамки', price: 0, border: 'none', glow: '' },
{ id: 'fr-phoenix', name: 'Феникс', price: 400, border: '5px solid #ff7a1a', glow: '0 0 18px #ff7a1a' },
{ id: 'fr-sky', name: 'Небесное сияние', price: 350, border: '5px solid #4da3ff', glow: '0 0 18px #4da3ff' },
{ id: 'fr-aura', name: 'Незримая аура', price: 300, border: '5px solid #9a96b5', glow: '0 0 14px #9a96b5' },
{ id: 'fr-crimson', name: 'Королевский багрянец', price: 275, border: '5px solid #c1123f', glow: '0 0 18px #c1123f' },
{ id: 'fr-toxic', name: 'Токсичный всплеск', price: 250, border: '5px solid #7dff2e', glow: '0 0 18px #7dff2e' },
{ id: 'fr-pearl', name: 'Жемчужное сияние', price: 225, border: '5px solid #ffd9f0', glow: '0 0 14px #ffd9f0' },
{ id: 'fr-violet', name: 'Фиолет NexiWorld', price: 150, border: '5px solid #7c3aed', glow: '0 0 16px #7c3aed' },
{ id: 'fr-lava', name: 'Поток лавы', price: 150, border: '5px solid #ff3d00', glow: '0 0 16px #ff3d00' },
{ id: 'fr-ice', name: 'Ледяная грань', price: 180, border: '5px solid #9be7ff', glow: '0 0 16px #9be7ff' },
{ id: 'fr-gold', name: 'Золото клана', price: 500, border: '5px solid #ffd700', glow: '0 0 20px #ffd700' },
{ id: 'fr-goldglow', name: 'Золотое сияние', price: 100, border: '5px solid #ffcc4d', glow: '0 0 14px #ffcc4d' },
{ id: 'fr-sakura', name: 'Сакура', price: 125, border: '5px solid #ff8fb1', glow: '0 0 14px #ff8fb1' },
{ id: 'fr-icecrystal', name: 'Ледяной кристалл', price: 125, border: '5px solid #7fe3ff', glow: '0 0 14px #7fe3ff' },
{ id: 'fr-lazuli', name: 'Лазуритовое течение', price: 100, border: '5px solid #2a6dff', glow: '0 0 14px #2a6dff' },
{ id: 'fr-night', name: 'Ночной контур', price: 150, border: '5px solid #3b3bff', glow: '0 0 14px #3b3bff' },
{ id: 'fr-rainbow', name: 'Радужный спектр', price: 50, border: '5px solid transparent', glow: '0 0 16px rgba(255,0,255,.6)', cssborder: 'linear-gradient(135deg,#ff0000,#ffa500,#ffff00,#00ff00,#00ffff,#0000ff,#ff00ff)' },
{ id: 'fr-amethyst', name: 'Аметистовый скол', price: 75, border: '5px solid #9b5de5', glow: '0 0 14px #9b5de5' },
{ id: 'fr-emerald', name: 'Изумрудный блеск', price: 40, border: '5px solid #2ee87a', glow: '0 0 14px #2ee87a' },
{ id: 'fr-redstone', name: 'Редстун', price: 50, border: '5px solid #ff2a2a', glow: '0 0 14px #ff2a2a' },
{ id: 'fr-copper', name: 'Медная патина', price: 60, border: '5px solid #c98f52', glow: '0 0 12px #c98f52' },
{ id: 'fr-steel', name: 'Стальной блеск', price: 30, border: '5px solid #d7dde3', glow: '0 0 10px #d7dde3' },
{ id: 'fr-chroma', name: 'Хром-программа', price: 225, border: '5px solid transparent', glow: '0 0 16px rgba(240,171,252,.6)', cssborder: 'linear-gradient(135deg,#f0abfc,#7dd3fc)' },
{ id: 'fr-void', name: 'Разлом пустоты', price: 200, border: '5px solid #6c2bd9', glow: '0 0 18px #6c2bd9' },
{ id: 'fr-cherry', name: 'Вишнёвая орбита', price: 180, border: '5px solid #ff2e63', glow: '0 0 16px #ff2e63' },
{ id: 'fr-cyberwave', name: 'CYBERWAVE', price: 220, border: '5px solid #00e5ff', glow: '0 0 18px #00e5ff' },
{ id: 'fr-signal', name: 'NO SIGNAL', price: 190, border: '5px solid #8a2be2', glow: '0 0 16px #8a2be2' },
{ id: 'fr-netrunner', name: 'NETRUNNER', price: 210, border: '5px solid #38d24a', glow: '0 0 16px #38d24a' },
{ id: 'fr-blood', name: 'Кровавая цепь', price: 200, border: '5px solid #b31212', glow: '0 0 18px #b31212' },
{ id: 'fr-mint', name: 'Мятный всплеск', price: 45, border: '5px solid #7dffb0', glow: '0 0 12px #7dffb0' }
],
themes: [
{ id: 'th-mocha', name: 'Мокко', price: 35, grad: 'linear-gradient(135deg,#3b2f28,#221a15)', colors: ['#5a4638', '#6b5545', '#efe6d8', '#f5efe3'] },
{ id: 'th-sage', name: 'Шалфей', price: 35, grad: 'linear-gradient(135deg,#cfd8c4,#aebaa0)', colors: ['#8fa07e', '#b9c6a8', '#4c5a3e', '#2f3a26'] },
{ id: 'th-denim', name: 'Деним', price: 40, grad: 'linear-gradient(135deg,#2a4d6e,#1a3348)', colors: ['#8fb6d9', '#a9c8e4', '#3c5a78', '#20364c'] },
{ id: 'th-rose', name: 'Пыльная роза', price: 40, grad: 'linear-gradient(135deg,#dcb6c0,#b98f9d)', colors: ['#e6c7ce', '#f2dfe4', '#7a4d5c', '#4f2e3a'] },
{ id: 'th-olive', name: 'Оливковый', price: 35, grad: 'linear-gradient(135deg,#5c6135,#33361d)', colors: ['#8a8f55', '#a5aa70', '#3f4326', '#262a15'] },
{ id: 'th-terra', name: 'Терракота', price: 35, grad: 'linear-gradient(135deg,#8a4a35,#5c2e21)', colors: ['#c47a5e', '#d99a7c', '#6e3826', '#43200f'] },
{ id: 'th-lemon', name: 'Лимонад', price: 40, grad: 'linear-gradient(135deg,#e8e86a,#c9d64a)', colors: ['#f2f28a', '#dce468', '#3f4a1e', '#2a3113'] },
{ id: 'th-cranbery', name: 'Клюквенный вечер', price: 40, grad: 'linear-gradient(135deg,#5a1f2e,#2e0f18)', colors: ['#a04058', '#c05a70', '#5a1f2e', '#33101c'] },
{ id: 'th-nexus', name: 'Nexus Violet', price: 60, grad: 'linear-gradient(135deg,#2b1f5e,#7c3aed,#c026d3)', colors: ['#7c3aed', '#a78bfa', '#f0abfc', '#2b1f5e'] },
{ id: 'th-midnight', name: 'Полночь', price: 50, grad: 'linear-gradient(135deg,#0f0c29,#302b63)', colors: ['#4b4b8f', '#2b2b6b', '#12123a', '#06061a'] },
{ id: 'th-steel', name: 'Сталь', price: 100, grad: 'linear-gradient(135deg,#3d4752,#1d2329)', colors: ['#9aa5b1', '#6b7784', '#3d4752', '#1d2329'] },
{ id: 'th-cosmos', name: 'Космос', price: 200, grad: 'linear-gradient(135deg,#1b1b3a,#693668)', colors: ['#a26ea1', '#693668', '#1b1b3a', '#0d0d1f'] },
{ id: 'th-golden', name: 'Золотой час', price: 250, grad: 'linear-gradient(135deg,#4a3520,#d4a017)', colors: ['#f1e5ac', '#d4a017', '#6e5220', '#3a2a10'] },
{ id: 'th-emerald', name: 'Изумруд', price: 230, grad: 'linear-gradient(135deg,#0f3d2e,#0b2e18)', colors: ['#2ee87a', '#134e2a', '#0b2e18', '#061509'] },
{ id: 'th-taiga', name: 'Тайга', price: 100, grad: 'linear-gradient(135deg,#0b3d2e,#04150f)', colors: ['#2f8f5b', '#1d6b41', '#0b3d2e', '#04150f'] },
{ id: 'th-coral', name: 'Коралл', price: 150, grad: 'linear-gradient(135deg,#5c1f2e,#c05a70)', colors: ['#ff9a8b', '#ff6a88', '#5c1f2e', '#331014'] },
{ id: 'th-ocean', name: 'Глубокий океан', price: 180, grad: 'linear-gradient(135deg,#021b35,#004e92)', colors: ['#7fd3ff', '#2a9df4', '#021b35', '#00101f'] },
{ id: 'th-desert', name: 'Закат в пустыне', price: 200, grad: 'linear-gradient(135deg,#3c1053,#ad5389)', colors: ['#eacda3', '#e6b980', '#8a5a44', '#4a2c1f'] },
{ id: 'th-lavender', name: 'Лаванда', price: 240, grad: 'linear-gradient(135deg,#2f2a52,#6a5acd)', colors: ['#c7b8ff', '#9a86e8', '#4b3f8f', '#221d3d'] },
{ id: 'th-paper', name: 'Бумага', price: 275, grad: 'linear-gradient(135deg,#f5f0e6,#e3d9c6)', colors: ['#efe6d8', '#d9cdb6', '#a5977c', '#6e6350'] },
{ id: 'th-jade', name: 'Нефрит', price: 350, grad: 'linear-gradient(135deg,#0f3d2e,#2ee87a)', colors: ['#c9f2df', '#7dd8ab', '#2a8f5f', '#0f3d2e'] },
{ id: 'th-glacier', name: 'Ледник', price: 400, grad: 'linear-gradient(135deg,#dfeefc,#9fc5e8)', colors: ['#eaf6ff', '#bfe3ff', '#6db3e8', '#2a6da8'] },
{ id: 'th-cyber', name: 'Кибер-волна', price: 300, grad: 'linear-gradient(135deg,#0d0221,#ff2e63)', colors: ['#00e5ff', '#ff2e63', '#3b1a5e', '#0d0221'] },
{ id: 'th-ruby', name: 'Рубин', price: 220, grad: 'linear-gradient(135deg,#3d0b14,#c1123f)', colors: ['#ff8fa3', '#c1123f', '#5e0f22', '#2c0810'] },
{ id: 'th-amber', name: 'Янтарный', price: 180, grad: 'linear-gradient(135deg,#4a2c04,#e8a53f)', colors: ['#ffd98a', '#e8a53f', '#8a5f1c', '#40290b'] },
{ id: 'th-forest', name: 'Тёмный лес', price: 120, grad: 'linear-gradient(135deg,#0b2e18,#134e2a)', colors: ['#4fae6d', '#2f8f4f', '#134e2a', '#061509'] },
{ id: 'th-plum', name: 'Сливовый', price: 160, grad: 'linear-gradient(135deg,#2e1030,#7b2ff7)', colors: ['#d0a8f0', '#a866e8', '#5b2a80', '#2a1038'] },
{ id: 'th-ash', name: 'Пепел', price: 140, grad: 'linear-gradient(135deg,#2b2b2b,#4d4d4d)', colors: ['#b3b3b3', '#808080', '#4d4d4d', '#2b2b2b'] },
{ id: 'th-mint', name: 'Мятный', price: 130, grad: 'linear-gradient(135deg,#d4f5e4,#43e97b)', colors: ['#d4f5e4', '#7dffb0', '#2f8f5b', '#134e2a'] },
{ id: 'th-cocoa', name: 'Какао', price: 150, grad: 'linear-gradient(135deg,#2c1a12,#5b3a29)', colors: ['#d9a878', '#a0714b', '#5b3a29', '#2c1a12'] }
],
badges: [
{ id: 'bd-cyber', name: 'CYBERWAVE', price: 25, bg: '#7b2ff7', color: '#f3e8ff' },
{ id: 'bd-tea', name: 'ЧАЙНЫЙ АФК', price: 15, bg: '#c98f2e', color: '#fff6df' },
{ id: 'bd-signal', name: 'NO SIGNAL', price: 45, bg: '#5b2ee0', color: '#eae4ff' },
{ id: 'bd-rain', name: 'ДОЖДЬ ВНУТРИ', price: 12, bg: '#2e6de0', color: '#e2eeff' },
{ id: 'bd-neon', name: 'НЕОН', price: 25, bg: '#00e5c7', color: '#04231f' },
{ id: 'bd-plaid', name: 'ПЛЕДОВЫЙ', price: 20, bg: '#a86b3c', color: '#fff2e2' },
{ id: 'bd-net', name: 'NETRUNNER', price: 30, bg: '#38d24a', color: '#06250b' },
{ id: 'bd-autumn', name: 'ЛИСТОПАД', price: 15, bg: '#e8a53f', color: '#3a2404' },
{ id: 'bd-nx', name: 'NEXIWORLD', price: 60, bg: '#7c3aed', color: '#ffffff' },
{ id: 'bd-fire', name: 'ОГНЕПЁР', price: 35, bg: '#ff5722', color: '#fff' },
{ id: 'bd-frost', name: 'МОРОЗНЫЙ', price: 35, bg: '#4fc3f7', color: '#04222f' },
{ id: 'bd-void', name: 'ПУСТОТА', price: 50, bg: '#111111', color: '#9a8fd0' }
],
showcase: [
{ id: 'sc-diamond', name: 'Алмаз', price: 15, icon: '💎' },
{ id: 'sc-crown', name: 'Корона', price: 20, icon: '👑' },
{ id: 'sc-sword', name: 'Меч', price: 18, icon: '⚔️' },
{ id: 'sc-shield', name: 'Щит', price: 12, icon: '🛡' },
{ id: 'sc-bow', name: 'Лук', price: 14, icon: '🏹' },
{ id: 'sc-dragon', name: 'Дракон', price: 40, icon: '🐉' },
{ id: 'sc-uni', name: 'Единорог', price: 35, icon: '🦄' },
{ id: 'sc-orb', name: 'Сфера', price: 16, icon: '🔮' },
{ id: 'sc-book', name: 'Книга', price: 10, icon: '📖' },
{ id: 'sc-key', name: 'Ключ', price: 12, icon: '🗝' },
{ id: 'sc-cup', name: 'Кубок', price: 30, icon: '🏆' },
{ id: 'sc-clover', name: 'Клевер', price: 8, icon: '🍀' },
{ id: 'sc-star', name: 'Звезда', price: 22, icon: '⭐' },
{ id: 'sc-moon', name: 'Луна', price: 28, icon: '🌙' }
],
heads: [
{ id: 'hd-crown', name: 'Корона', price: 30, icon: '👑' },
{ id: 'hd-cap', name: 'Кепка', price: 15, icon: '🧢' },
{ id: 'hd-helm', name: 'Шлем', price: 20, icon: '⛑' },
{ id: 'hd-wiz', name: 'Колпак', price: 18, icon: '🎩' },
{ id: 'hd-grad', name: 'Выпускной', price: 22, icon: '🎓' },
{ id: 'hd-santa', name: 'Дед Морoz', price: 25, icon: '🎅' },
{ id: 'hd-pirate', name: 'Пират', price: 28, icon: '🏴' },
{ id: 'hd-alien', name: 'Пришелец', price: 40, icon: '👽' }
]
};

/* ---------- ПЕРЕЛИВАЮЩИЕСЯ РАМКИ (+20) ---------- */
var ANIM_FRAMES = [
{ id: 'fr-a-rainbow', name: 'Радужный поток', price: 150, border: '5px solid #ff0000', anim: 'nxw-a1', colors: ['#ff0000', '#ffd700', '#7dff2e', '#00fff7', '#4da3ff', '#ff00ff'] },
{ id: 'fr-a-chrome', name: 'Хром-пульс', price: 120, border: '5px solid #f0abfc', anim: 'nxw-a2', colors: ['#f0abfc', '#7dd3fc', '#f0abfc'] },
{ id: 'fr-a-aurora', name: 'Аврора', price: 180, border: '5px solid #00e5c7', anim: 'nxw-a3', colors: ['#00e5c7', '#7dffb0', '#4da3ff', '#00e5c7'] },
{ id: 'fr-a-neon', name: 'Неоновая волна', price: 160, border: '5px solid #ff00c8', anim: 'nxw-a4', colors: ['#ff00c8', '#00fff7', '#ff00c8'] },
{ id: 'fr-a-cyber', name: 'Кибер-пульс', price: 200, border: '5px solid #00e5ff', anim: 'nxw-a5', colors: ['#00e5ff', '#ff2e63', '#00e5ff'] },
{ id: 'fr-a-cotton', name: 'Сахарная вата', price: 140, border: '5px solid #ff8fb1', anim: 'nxw-a6', colors: ['#ff8fb1', '#a6c1ee', '#fbc2eb', '#ff8fb1'] },
{ id: 'fr-a-lava', name: 'Лава-течение', price: 170, border: '5px solid #ff3d00', anim: 'nxw-a7', colors: ['#ff3d00', '#ffd200', '#ff3d00'] },
{ id: 'fr-a-icestorm', name: 'Ледяной шторм', price: 150, border: '5px solid #9be7ff', anim: 'nxw-a8', colors: ['#9be7ff', '#ffffff', '#8ae6ff', '#9be7ff'] },
{ id: 'fr-a-crimson', name: 'Багровый пульс', price: 190, border: '5px solid #c1123f', anim: 'nxw-a9', colors: ['#c1123f', '#ff5e7a', '#c1123f'] },
{ id: 'fr-a-emerald', name: 'Изумрудная рябь', price: 160, border: '5px solid #2ee87a', anim: 'nxw-a10', colors: ['#2ee87a', '#7dffb0', '#2ee87a'] },
{ id: 'fr-a-electro', name: 'Электро', price: 180, border: '5px solid #f9d423', anim: 'nxw-a11', colors: ['#f9d423', '#ff00c8', '#f9d423'] },
{ id: 'fr-a-galaxy', name: 'Галактика', price: 220, border: '5px solid #a26ea1', anim: 'nxw-a12', colors: ['#a26ea1', '#4da3ff', '#1b1b3a', '#a26ea1'] },
{ id: 'fr-a-plasma', name: 'Плазма', price: 250, border: '5px solid #00fff7', anim: 'nxw-a13', colors: ['#00fff7', '#7c3aed', '#ff00c8', '#00fff7'] },
{ id: 'fr-a-solar', name: 'Солнечный ритм', price: 170, border: '5px solid #ffd700', anim: 'nxw-a14', colors: ['#ffd700', '#ff7a1a', '#ffd700'] },
{ id: 'fr-a-violet', name: 'Фиолетовый дрейф', price: 200, border: '5px solid #7c3aed', anim: 'nxw-a15', colors: ['#7c3aed', '#c026d3', '#a78bfa', '#7c3aed'] },
{ id: 'fr-a-copper', name: 'Медный отблеск', price: 140, border: '5px solid #c98f52', anim: 'nxw-a16', colors: ['#c98f52', '#f1e5ac', '#c98f52'] },
{ id: 'fr-a-toxic', name: 'Токсичный дрейф', price: 180, border: '5px solid #7dff2e', anim: 'nxw-a17', colors: ['#7dff2e', '#38d24a', '#7dffb0', '#7dff2e'] },
{ id: 'fr-a-night', name: 'Ночной поток', price: 190, border: '5px solid #3b3bff', anim: 'nxw-a18', colors: ['#3b3bff', '#8a2be2', '#111111', '#3b3bff'] },
{ id: 'fr-a-goldpulse',name: 'Золотой пульс', price: 260, border: '5px solid #ffd700', anim: 'nxw-a19', colors: ['#ffd700', '#ffcc4d', '#d4a017', '#ffd700'] },
{ id: 'fr-a-snow', name: 'Снежная дымка', price: 150, border: '5px solid #eaf6ff', anim: 'nxw-a20', colors: ['#eaf6ff', '#bfe3ff', '#ffffff', '#eaf6ff'] }
];
DATA.frames = DATA.frames.concat(ANIM_FRAMES);

function animKeyframes(name, colors) {
var kf = '@keyframes ' + name + '{';
for (var i = 0; i < colors.length; i++) {
var pct = Math.round(i / (colors.length - 1) * 100);
kf += pct + '%{border-color:' + colors[i] + ';box-shadow:0 0 18px ' + colors[i] + ';}';
}
return kf + '}';
}
var animCSS = '';
ANIM_FRAMES.forEach(function (f) { animCSS += animKeyframes(f.anim, f.colors); });
var se2 = document.createElement('style');
se2.textContent = animCSS;
document.head.appendChild(se2);

м

/* ---------- РАЗМЕТКА МАГАЗИНА ---------- */
function ensureSection() {
var sec = document.getElementById('customization');
if (!sec) {
sec = document.createElement('section');
sec.id = 'customization';
sec.className = 'page';
var main = document.querySelector('main');
if (main) main.appendChild(sec); else document.body.appendChild(sec);
}
return sec;
}

function cardHTML(it, cat) {
var prev = '';
if (cat === 'frames') {
prev = '<img class="nxs-avimg" style="border:' + it.border + ';box-shadow:' + (it.glow || 'none') +
(it.anim ? ';animation:' + it.anim + ' 6s linear infinite' : '') +
'" src="https://minotar.net/helm/Steve/96.png" alt="">';
} else if (cat === 'themes') {
prev = '<div style="width:100%;height:100%;background:' + it.grad + ';display:flex;flex-direction:column;align-items:center;justify-content:center;gap:10px">' +
'<div class="nxs-mock"><span class="av"></span><span class="nm">' + esc(readNick() || 'Steve') + '</span></div>' +
'<div class="nxs-dots">' + it.colors.map(function (c) { return '<span class="nxs-dot" style="background:' + c + '"></span>'; }).join('') + '</div></div>';
} else if (cat === 'badges') {
prev = '<span class="nxs-bpill" style="background:' + it.bg + ';color:' + it.color + ';box-shadow:0 0 16px ' + it.bg + '88">' + esc(it.name) + '</span>';
} else if (cat === 'showcase' || cat === 'heads') {
prev = '<span class="nxs-emoji">' + it.icon + '</span>';
} else {
prev = '<div style="width:100%;height:100%;background:' + it.css + '"></div>';
}
var foot = isOwned(it.id)
? '<span class="nxs-owned">У вас есть</span>'
: '<span class="nxs-price"><span class="nxs-coin-badge">' + COIN + '</span>' + it.price + '</span>';
return '<div class="nxs-card" data-cat="' + cat + '" data-id="' + it.id + '">' +
'<div class="nxs-prev">' + prev + '</div>' +
'<div class="nxs-body"><span class="nxs-k">' + KIND[cat] + '</span>' +
'<span class="nxs-name">' + esc(it.name) + '</span>' +
'<div class="nxs-foot">' + foot + '<span class="nxs-arr">→</span></div></div></div>';
}

function filtered(cat) {
var arr = (DATA[cat] || []).slice();
var q = st.q.toLowerCase();
if (q) arr = arr.filter(function (x) { return x.name.toLowerCase().indexOf(q) >= 0; });
if (st.onlyNew) arr = arr.filter(function (x) { return !isOwned(x.id); });
if (st.sort === 'cheap') arr.sort(function (a, b) { return a.price - b.price; });
if (st.sort === 'exp') arr.sort(function (a, b) { return b.price - a.price; });
return arr;
}

function render() {
var sec = ensureSection();
var cat = st.cat;
var html = '<div class="nxs-wrap">';
html += '<div class="nxs-head"><div><h1 class="nxs-title">Магазин</h1>' +
'<p class="nxs-sub">Твой персонаж. Твой профиль. Твой стиль.</p></div>' +
'<div style="display:flex;gap:10px;align-items:center">' +
'<span class="nxs-coin-pill"><span class="nxs-coin-badge">' + COIN + '</span><span id="nxs-coins">' + coins + '</span></span>' +
'<button class="nxs-top-btn" id="nxs-topup">Пополнить</button></div></div>';

html += '<div class="nxs-cats">';
CATS.forEach(function (c) {
html += '<button class="nxs-cat' + (st.cat === c.id ? ' active' : '') + '" data-cat="' + c.id + '">' +
'<span class="ic">' + c.icon + '</span><span class="lb">' + c.label + '</span><span class="cnt">' + DATA[c.id].length + '</span></button>';
});
html += '</div>';

var label = '';
CATS.forEach(function (c) { if (c.id === cat) label = c.label; });
html += '<div class="nxs-tools">' +
'<div style="flex:1;min-width:220px"><div style="font-size:12px;color:#8f8aa8;margin-bottom:4px">Поиск по названию</div>' +
'<input class="nxs-search" id="nxs-q" placeholder="Название товара" value="' + esc(st.q) + '"></div>' +
'<div><div style="font-size:12px;color:#8f8aa8;margin-bottom:4px">Сортировка</div>' +
'<select class="nxs-sort" id="nxs-sort">' +
'<option value="rec"' + (st.sort === 'rec' ? ' selected' : '') + '>Рекомендуемые</option>' +
'<option value="cheap"' + (st.sort === 'cheap' ? ' selected' : '') + '>Сначала дешевле</option>' +
'<option value="exp"' + (st.sort === 'exp' ? ' selected' : '') + '>Сначала дороже</option>' +
'</select></div></div>';
html += '<div class="nxs-count"><label style="display:flex;gap:6px;align-items:center;cursor:pointer">' +
'<input type="checkbox" id="nxs-new"' + (st.onlyNew ? ' checked' : '') + '> Не куплено</label></div>';
html += '<h2 class="nxs-h2">' + label + '</h2><p class="nxs-h2sub">' + CAT_SUB[cat] + '</p>';
html += '<div class="nxs-grid">';
filtered(cat).forEach(function (it) { html += cardHTML(it, cat); });
html += '</div>';
html += '<div id="nxs-custom-slot"></div>';
html += LOTTERY_HTML();
html += '</div>';
sec.innerHTML = html;
bind();
updCoins();
if (window.NXCUSTOM && window.NXCUSTOM.mount) window.NXCUSTOM.mount();
}

/* ---------- ПРИМЕНЕНИЕ ПОКУПОК ---------- */
function applyFrame(it) {
['kl-avatar', 'acc-avatar'].forEach(function (id) {
var av = document.getElementById(id);
if (!av) return;
av.style.border = it.border;
av.style.boxShadow = it.glow || '';
av.style.animation = it.anim ? it.anim + ' 6s linear infinite' : '';
if (!it.glow) av.style.background = '#2a2550';
});
S('nxs2_frame', it.id);
}
function applyBgOrTheme(it, kind) {
if (kind === 'bg') {
var custom = L('nxw_custom_bg', '');
if (!custom) { var el = document.getElementById('profile-bg'); if (el) { el.style.backgroundImage = ''; el.style.background = it.css; } }
S('nxs2_bg', it.id);
} else {
S('nxs2_theme', it.id);
try { localStorage.removeItem('nxw_custom_theme'); } catch (e) {}
var el2 = document.getElementById('profile-bg');
if (el2) { el2.style.backgroundImage = ''; el2.style.background = it.grad; }
}
}
function applyBadge(it) {
var idRow = document.getElementById('kl-id');
if (!idRow) return;
var old = document.getElementById('nxs-badge-el');
if (old) old.remove();
if (!it) return;
var e = document.createElement('span');
e.id = 'nxs-badge-el';
e.style.cssText = 'display:inline-flex;align-items:center;background:' + it.bg + ';color:' + it.color +
';border-radius:20px;padding:2px 12px;font-size:12px;font-weight:800;margin-right:8px;vertical-align:middle;box-shadow:0 0 12px ' + it.bg + '88';
e.textContent = it.name;
idRow.parentNode.insertBefore(e, idRow);
S('nxs2_badge', it.id);
}
function applyHead(it) {
var hero = document.querySelector('.kl-hero');
if (!hero) return;
var old = document.getElementById('nxs-head-el');
if (old) old.remove();
if (!it) return;
hero.style.position = 'relative';
var e = document.createElement('div');
e.id = 'nxs-head-el';
e.textContent = it.icon;
e.style.cssText = 'position:absolute;top:-8px;right:24px;font-size:36px;transform:rotate(-12deg);filter:drop-shadow(0 2px 4px rgba(0,0,0,.5));z-index:2;';
hero.appendChild(e);
S('nxs2_head', it.id);
}
function renderShowcase() {
var host = document.querySelector('.kl-profile');
if (!host) return;
var old = document.getElementById('nxs-showcase-row');
if (old) old.remove();
var items = owned.filter(function (id) { return id.indexOf('sc-') === 0; })
.map(function (id) { return itemOf('showcase', id); })
.filter(function (x) { return x; }).slice(0, 8);
if (!items.length) return;
var w = document.createElement('div');
w.id = 'nxs-showcase-row';
w.className = 'nx-rename';
w.style.marginTop = '20px';
w.innerHTML = '<div class="nx-title">— ВИТРИНА —</div>' +
'<div style="display:flex;gap:10px;justify-content:center;flex-wrap:wrap">' +
items.map(function (x) {
return '<div title="' + esc(x.name) + '" style="width:56px;height:56px;border-radius:10px;background:#221f30;border:1px solid #34304a;display:flex;align-items:center;justify-content:center;font-size:28px">' + x.icon + '</div>';
}).join('') + '</div>';
var hero = host.querySelector('.kl-hero');
if (hero && hero.nextSibling) host.insertBefore(w, hero.nextSibling); else host.appendChild(w);
}

function equip(cat, it) {
if (cat === 'frames') applyFrame(it);
else if (cat === 'bg') applyBgOrTheme(it, 'bg');
else if (cat === 'themes') applyBgOrTheme(it, 'themes');
else if (cat === 'badges') applyBadge(it);
else if (cat === 'heads') applyHead(it);
else if (cat === 'showcase') renderShowcase();
render();
}

function handleCard(cat, id) {
var it = itemOf(cat, id);
if (!it) return;
if (isOwned(id)) { equip(cat, it); return; }
if (coins < it.price) { alert('Не хватает ' + COIN + ': нужно ' + it.price + ', у тебя ' + coins + '. Нажми «Пополнить».'); return; }
if (!confirm('Купить «' + it.name + '» за ' + it.price + ' ' + COIN + '?')) return;
coins -= it.price;
S('nxs_coins', String(coins));
addOwned(id);
equip(cat, it);
}

/* ---------- ПАНЕЛЬ АККАУНТ (имя + баланс + цвет имени) ---------- */
function buildRenamePanel() {
var prof = document.querySelector('#profile .kl-profile');
if (!prof) return;
if (prof.querySelector('#nx-rename-panel')) return;
var p = document.createElement('div');
p.className = 'nx-rename';
p.id = 'nx-rename-panel';
p.innerHTML = '<div class="nx-title">— АККАУНТ —</div>' +
'<div class="nx-row"><span class="nx-name" id="nx-name-now">' + esc(readNick() || 'Гость') + '</span>' +
'<input id="nx-new-nick" class="nx-input" placeholder="Новое имя (3–16, A-Z, 0-9, _)" maxlength="16">' +
'<button class="nx-btn" id="nx-rename-btn">Сменить имя (' + RENAME_COST + ' ' + COIN + ')</button></div>' +
'<div class="nx-note">Имя появится на профиле и в меню аккаунта — жирным шрифтом.</div>' +
'<div class="nx-note">Баланс: <b id="nx-coins2">' + coins + ' ' + COIN + '</b></div>' +
'<div class="nx-row" style="margin-top:10px">' +
'<span class="nx-note" style="margin:0">Цвет имени:</span>' +
'<input type="color" id="nx-c1" class="nx-cpick" value="' + L('nx_name_c1', '#ffffff') + '">' +
'<span class="nx-note" style="margin:0">Переливание:</span>' +
'<input type="color" id="nx-c2" class="nx-cpick" value="' + L('nx_name_c2', '#ff3d3d') + '">' +
'<label style="display:flex;gap:5px;align-items:center;cursor:pointer;font-size:12px;color:#8f86b8">' +
'<input type="checkbox" id="nx-anim"' + (L('nx_name_anim', '0') === '1' ? ' checked' : '') + '> вкл</label>' +
'<button class="nx-btn" id="nx-name-ok">Применить цвет</button>' +
'<button class="nx-btn" id="nx-name-reset" style="background:rgba(30,25,55,.8)">Сбросить</button></div>';
var hero = prof.querySelector('.kl-hero');
if (hero && hero.nextSibling) prof.insertBefore(p, hero.nextSibling); else prof.appendChild(p);
document.getElementById('nx-rename-btn').onclick = doRename;
document.getElementById('nx-name-ok').onclick = function () {
S('nx_name_c1', document.getElementById('nx-c1').value);
S('nx_name_c2', document.getElementById('nx-c2').value);
S('nx_name_anim', document.getElementById('nx-anim').checked ? '1' : '0');
applyNameColors();
};
document.getElementById('nx-name-reset').onclick = function () {
['nx_name_c1', 'nx_name_c2', 'nx_name_anim'].forEach(function (k) {
try { localStorage.removeItem(k); } catch (e) {}
});
applyNameColors();
};
applyNameColors();
}
function doRename() {
var inp = document.getElementById('nx-new-nick');
var v = (inp.value || '').trim();
if (!/^[A-Za-z0-9_]{3,16}$/.test(v)) { alert('Имя: 3–16 символов, латиница, цифры и _'); return; }
if (RENAME_COST > 0 && coins < RENAME_COST) { alert('Не хватает ' + COIN + ': нужно ' + RENAME_COST + ', у тебя ' + coins + '. Пополни баланс в магазине.'); return; }
if (RENAME_COST > 0 && !confirm('Сменить имя на «' + v + '» за ' + RENAME_COST + ' ' + COIN + '?')) return;
coins -= RENAME_COST;
S('nxs_coins', String(coins));
S('nx_nick', v);
applyNick();
buildRenamePanel();
updCoins();
render();
alert('Готово! Ты теперь ' + v);
}

/* ---------- СОБЫТИЯ МАГАЗИНА ---------- */
function bind() {
var sec = ensureSection();
sec.querySelectorAll('.nxs-cat').forEach(function (b) {
b.onclick = function () { st.cat = b.getAttribute('data-cat'); render(); };
});
var q = document.getElementById('nxs-q');
if (q) q.oninput = function () { st.q = q.value; render(); var nq = document.getElementById('nxs-q'); if (nq) nq.focus(); };
var so = document.getElementById('nxs-sort');
if (so) so.onchange = function () { st.sort = so.value; render(); };
var nw = document.getElementById('nxs-new');
if (nw) nw.onchange = function () { st.onlyNew = nw.checked; render(); };
var top = document.getElementById('nxs-topup');
if (top) top.onclick = function () {
coins += 500;
S('nxs_coins', String(coins));
updCoins();
buildRenamePanel();
alert('+500 ' + COIN + ' зачислено (демо-режим)');
};
var sb = document.getElementById('nxs-spin');
if (sb) sb.onclick = spinLottery;
sec.querySelectorAll('.nxs-card').forEach(function (c) {
c.onclick = function () { handleCard(c.getAttribute('data-cat'), c.getAttribute('data-id')); };
});
}

/* ---------- ВОССТАНОВЛЕНИЕ ПРИ ЗАГРУЗКЕ ---------- */
function restore() {
var fid = L('nxs2_frame', 'fr-none');
var f = itemOf('frames', fid);
if (f) applyFrame(f);
var bid = L('nxs2_badge', '');
if (bid && isOwned(bid)) { var b = itemOf('badges', bid); if (b) applyBadge(b); }
var hid = L('nxs2_head', '');
if (hid && isOwned(hid)) { var h = itemOf('heads', hid); if (h) applyHead(h); }
var tid = L('nxs2_theme', '');
if (tid && isOwned(tid)) { var t = itemOf('themes', tid); if (t) applyBgOrTheme(t, 'themes'); }
var bgid = L('nxs2_bg', '');
if (bgid && !tid && isOwned(bgid)) { var g = itemOf('bg', bgid); if (g) applyBgOrTheme(g, 'bg'); }
renderShowcase();
}

/* ---------- ЭКСПОРТ ДЛЯ ДОПОЛНЕНИЙ ---------- */
window.NXS = { DATA: DATA, render: render, itemOf: itemOf, CATS: CATS, coins: function (v) { if (v !== undefined) { coins = v; S('nxs_coins', String(coins)); } return coins; } };

/* ---------- СТАРТ ---------- */
function boot() {
document.querySelectorAll('.bg-panel').forEach(function (p) { p.remove(); });
/* старая панель аккаунта из index.html (asdsfs / 500 KL) — удаляем */
document.querySelectorAll('.kl-account-block').forEach(function (p) { p.remove(); });
applyNick();
buildRenamePanel();
restore();
render();
}

if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
else boot();
})();

/* ===== NEXIWORLD ADD-ON 4.1: бейджи, цены, свой фон/тема, аватарки, 3×100 эффектов, админ ===== */
(function () {
'use strict';

var L = function (k, d) { try { return localStorage.getItem(k) || d; } catch (e) { return d; } };
var S = function (k, v) { try { localStorage.setItem(k, v); } catch (e) {} };
var API = window.NXS;

/* ---------- 30 НОВЫХ БЕЙДЖЕЙ ---------- */
var EXTRA_BADGES = [
{ id: 'bd-x-gigachad', name: 'ГИГАЧАД', price: 50, bg: '#4ade80', color: '#052e13' },
{ id: 'bd-x-pon', name: 'ПОН', price: 50, bg: '#334155', color: '#e2e8f0' },
{ id: 'bd-x-pupupu', name: 'ПУПУПУ ···', price: 50, bg: '#475569', color: '#f1f5f9' },
{ id: 'bd-x-chill', name: 'ЧИЛЛГАЙ', price: 50, bg: '#22c55e', color: '#052e13' },
{ id: 'bd-x-paws', name: 'У МЕНЯ ЛАПКИ', price: 50, bg: '#f9a8d4', color: '#4a1030' },
{ id: 'bd-x-spent', name: 'ПОТРАЧЕНО', price: 50, bg: '#7f1d1d', color: '#fecaca' },
{ id: 'bd-x-fiasco', name: 'ЭТО ФИАСКО', price: 50, bg: '#991b1b', color: '#fde8e8' },
{ id: 'bd-x-lucky', name: 'ПОВЕЗЛО-ПОВЕЗЛО',price: 50, bg: '#fde68a', color: '#713f12' },
{ id: 'bd-x-aware', name: 'ДЕРЖУ В КУРСЕ', price: 50, bg: '#1d4ed8', color: '#dbeafe' },
{ id: 'bd-x-tasher', name: 'МАМКИН ТАЩЕР', price: 50, bg: '#65a30d', color: '#1a2e05' },
{ id: 'bd-x-burger', name: 'КИБЕРКОТЛЕТА', price: 50, bg: '#0ea5e9', color: '#082f49' },
{ id: 'bd-x-legend', name: 'ЛЕГЕНДА', price: 50, bg: '#d97706', color: '#fffbeb' },
{ id: 'bd-x-shadow', name: 'ТЕНЬ', price: 50, bg: '#0f172a', color: '#94a3b8' },
{ id: 'bd-x-flame', name: 'ПЛАМЯ', price: 50, bg: '#ea580c', color: '#fff7ed' },
{ id: 'bd-x-frost', name: 'ВЕЧНАЯ МЕРЗЛОТА',price: 50, bg: '#0284c7', color: '#e0f2fe' },
{ id: 'bd-x-void', name: 'БЕЗДНА', price: 50, bg: '#1e1b4b', color: '#c7d2fe' },
{ id: 'bd-x-crown', name: 'ВЕРШИНА', price: 50, bg: '#b45309', color: '#fef3c7' },
{ id: 'bd-x-ghost', name: 'ПРИЗРАК', price: 50, bg: '#64748b', color: '#f8fafc' },
{ id: 'bd-x-sigma', name: 'СИГМА', price: 50, bg: '#111827', color: '#f9fafb' },
{ id: 'bd-x-nyan', name: 'НЕКО-НЕКО', price: 50, bg: '#ec4899', color: '#500724' },
{ id: 'bd-x-glitch', name: 'ГЛИТЧ', price: 50, bg: '#14b8a6', color: '#042f2e' },
{ id: 'bd-x-dream', name: 'СОН', price: 50, bg: '#8b5cf6', color: '#f5f3ff' },
{ id: 'bd-x-titan', name: 'ТИТАН', price: 50, bg: '#334155', color: '#cbd5e1' },
{ id: 'bd-x-nova', name: 'НОВА', price: 50, bg: '#f43f5e', color: '#fff1f2' },
{ id: 'bd-x-zen', name: 'ДЗЕН', price: 50, bg: '#a3a380', color: '#1c1c17' },
{ id: 'bd-x-king', name: 'КОРОЛЬ', price: 50, bg: '#a16207', color: '#fffbeb' },
{ id: 'bd-x-rogue', name: 'ОДИНОЧКА', price: 50, bg: '#292524', color: '#d6d3d1' },
{ id: 'bd-x-magic', name: 'МАГ', price: 50, bg: '#7c3aed', color: '#ede9fe' },
{ id: 'bd-x-rush', name: 'НА СКОРОСТЯХ', price: 50, bg: '#dc2626', color: '#fee2e2' },
{ id: 'bd-x-happy', name: 'ДОБРЫЙ', price: 50, bg: '#f59e0b', color: '#451a03' }
];
if (API) EXTRA_BADGES.forEach(function (b) { if (!API.itemOf('badges', b.id)) API.DATA.badges.push(b); });

/* ---------- ВСЕ ЦЕНЫ = 50 (кроме бесплатных с ценой 0) ---------- */
if (API) {
Object.keys(API.DATA).forEach(function (cat) {
API.DATA[cat].forEach(function (it) {
if (it.price > 0 && it.price !== 50) it.price = 50;
});
});
}

/* ---------- СВОЙ ФОН (файл или ссылка) + СВОЯ ТЕМА (бесплатно для всех) ---------- */
var CUSTOM_CSS = [
'.nxs-custom{max-width:640px;margin:30px auto 0;background:rgba(18,15,34,.92);border:1px solid rgba(160,120,255,.25);border-radius:16px;padding:18px;text-align:center;color:#e8e2ff}',
'.nxs-custom-title{font-size:12px;letter-spacing:2px;color:#a68ce0}',
'.nxs-custom-sub{color:#8f8aa8;font-size:12px;margin:6px 0 12px}',
'.nxs-cfile{display:inline-block;background:#7c3aed;color:#fff;font-weight:700;padding:10px 18px;border-radius:12px;cursor:pointer;margin:4px}',
'.nxs-cfile:hover{filter:brightness(1.1)}',
'.nxs-curl{flex:1;min-width:200px;max-width:320px;background:rgba(0,0,0,.35);border:1px solid #443f66;border-radius:10px;color:#fff;padding:9px 12px}',
'.nxs-cpick{width:38px;height:32px;padding:0;border:2px solid #fff;border-radius:8px;background:none;cursor:pointer}',
'.nxs-cbtns{display:flex;gap:8px;justify-content:center;flex-wrap:wrap;align-items:center;margin-top:10px}'
].join('\n');
var st4 = document.createElement('style'); st4.textContent = CUSTOM_CSS; document.head.appendChild(st4);

function applyCustomBg() {
var src = L('nxw_custom_bg', '');
if (!src) return;
var el = document.getElementById('profile-bg');
if (el) el.style.background = 'url("' + src + '") center/cover no-repeat';
}
function applyCustomTheme() {
var raw = L('nxw_custom_theme', '');
if (!raw) return;
try {
var c = JSON.parse(raw);
var el = document.getElementById('profile-bg');
if (el) { el.style.backgroundImage = ''; el.style.background = 'linear-gradient(135deg,' + c.c1 + ',' + c.c2 + ')'; }
document.body.style.setProperty('--nxw-tbg1', c.c2);
document.body.style.setProperty('--nxw-tbg2', c.c1);
document.body.style.setProperty('--nxw-tacc1', c.c1);
document.body.style.setProperty('--nxw-tacc2', c.c2);
document.body.classList.add('nxw-theme');
document.querySelectorAll('.site-header,.site-footer,.btn-primary,#account-btn').forEach(function (e) { e.classList.add('nxw-theme'); });
} catch (e) {}
}
function clearCustomBg() {
try { localStorage.removeItem('nxw_custom_bg'); } catch (e) {}
var el = document.getElementById('profile-bg');
if (el) el.style.background = '';
if (API) API.render();
}
function clearCustomTheme() {
try { localStorage.removeItem('nxw_custom_theme'); } catch (e) {}
if (API) API.render();
location.reload();
}

function CUSTOM_HTML() {
return '<div class="nxs-custom">' +
'<div class="nxs-custom-title">— СВОЙ ФОН (бесплатно) —</div>' +
'<div class="nxs-custom-sub">Загрузи картинку из файла или вставь ссылку — она станет фоном профиля. Ещё быстрее: двойной клик по баннеру профиля.</div>' +
'<div class="nxs-cbtns">' +
'<label class="nxs-cfile">📁 Выбрать файл<input type="file" id="nxs-cfile-in" accept="image/*" style="display:none"></label>' +
'<input class="nxs-curl" id="nxs-curl-in" placeholder="Ссылка на картинку (https://...)">' +
'<button class="nx-btn" id="nxs-curl-ok">Применить ссылку</button>' +
'<button class="nx-btn" id="nxs-cbg-clear" style="background:rgba(30,25,55,.8)">Сбросить фон</button>' +
'</div>' +
'<div class="nxs-custom-title" style="margin-top:16px">— СВОЯ ТЕМА (бесплатно, для всех) —</div>' +
'<div class="nxs-custom-sub">Два цвета: первый и второй. Весь сайт перекрасится под них.</div>' +
'<div class="nxs-cbtns">' +
'<span style="font-size:12px;color:#a68ce0">Цвет 1</span>' +
'<input type="color" class="nxs-cpick" id="nxs-tc1" value="' + L('nxw_tc1', '#7c3aed') + '">' +
'<span style="font-size:12px;color:#a68ce0">Цвет 2</span>' +
'<input type="color" class="nxs-cpick" id="nxs-tc2" value="' + L('nxw_tc2', '#c026d3') + '">' +
'<button class="nx-btn" id="nxs-tok">Применить тему</button>' +
'<button class="nx-btn" id="nxs-tclear" style="background:rgba(30,25,55,.8)">Сбросить тему</button>' +
'</div>' +
'</div>';
}
function mountCustom() {
var slot = document.getElementById('nxs-custom-slot');
if (!slot || slot.dataset.mounted) return;
slot.dataset.mounted = '1';
slot.innerHTML = CUSTOM_HTML();
var fi = document.getElementById('nxs-cfile-in');
if (fi) fi.onchange = function () {
if (!fi.files || !fi.files[0]) return;
fileToDataUrl(fi.files[0], 1400, 0.82, function (url) {
S('nxw_custom_bg', url);
applyCustomBg();
alert('Фон установлен из файла!');
});
};
var uo = document.getElementById('nxs-curl-ok');
if (uo) uo.onclick = function () {
var v = document.getElementById('nxs-curl-in').value.trim();
if (!/^https?:\/\//i.test(v)) { alert('Вставь ссылку, начинающуюся с https:// или http://'); return; }
S('nxw_custom_bg', v);
applyCustomBg();
alert('Фон установлен по ссылке!');
};
var bc = document.getElementById('nxs-cbg-clear');
if (bc) bc.onclick = clearCustomBg;
var to = document.getElementById('nxs-tok');
if (to) to.onclick = function () {
var c1 = document.getElementById('nxs-tc1').value;
var c2 = document.getElementById('nxs-tc2').value;
S('nxw_tc1', c1); S('nxw_tc2', c2);
S('nxw_custom_theme', JSON.stringify({ c1: c1, c2: c2 }));
try { localStorage.removeItem('nxs2_theme'); } catch (e) {}
applyCustomTheme();
alert('Своя тема применена — сайт перекрашен!');
};
var tc = document.getElementById('nxs-tclear');
if (tc) tc.onclick = clearCustomTheme;
}
window.NXCUSTOM = { mount: mountCustom };
setInterval(function () {
mountCustom();
if (L('nxw_custom_bg', '')) applyCustomBg();
}, 1200);

/* ---------- ВЫБОР АВАТАРКИ И УГЛА ФОНА ---------- */
var PICK_CSS = [
'.nxw-pick-btn{position:absolute;bottom:10px;right:10px;width:40px;height:40px;border-radius:10px;border:1px solid rgba(160,120,255,.4);background:rgba(30,25,55,.85);color:#cfc9ea;font-size:18px;cursor:pointer;z-index:3;display:flex;align-items:center;justify-content:center}',
'.nxw-pick-btn:hover{filter:brightness(1.2)}',
'.nxw-modal{position:fixed;inset:0;background:rgba(5,4,12,.8);z-index:9999;display:flex;align-items:center;justify-content:center;backdrop-filter:blur(4px)}',
'.nxw-modal-box{width:520px;max-width:92vw;max-height:80vh;overflow:auto;background:rgba(18,15,34,.97);border:1px solid rgba(160,120,255,.35);border-radius:18px;padding:20px;color:#e8e2ff}',
'.nxw-modal-title{font-size:12px;letter-spacing:2px;color:#a68ce0;margin-bottom:12px;text-align:center}',
'.nxw-gal{display:grid;grid-template-columns:repeat(6,1fr);gap:10px}',
'.nxw-gal-it{aspect-ratio:1;border-radius:10px;background:#221f30;border:2px solid #34304a;display:flex;align-items:center;justify-content:center;font-size:30px;cursor:pointer;filter:grayscale(1);transition:.15s}',
'.nxw-gal-it:hover{filter:grayscale(0);border-color:#7c3aed;transform:scale(1.06)}',
'.nxw-gal-close{margin-top:14px;width:100%;padding:9px;border:none;border-radius:10px;background:rgba(30,25,55,.8);color:#cfc9ea;font-weight:700;cursor:pointer}',
'.nxw-corner{position:absolute;top:10px;right:10px;width:34px;height:34px;border-radius:10px;border:1px solid rgba(160,120,255,.4);background:rgba(30,25,55,.85);color:#cfc9ea;font-size:16px;cursor:pointer;z-index:3;display:flex;align-items:center;justify-content:center}'
].join('\n');
var st2 = document.createElement('style'); st2.textContent = PICK_CSS; document.head.appendChild(st2);

var AVATARS = ['🐱', '🐺', '🦊', '🐻', '🐼', '🐸', '🦁', '🐯', '🐨', '🐵', '🦉', '🦅', '🐉', '🦖', '🦈', '🐙', '👾', '🤖', '🥷', '🧙', '🧛', '🦇', '💀', '👻', '⚔️', '🛡', '💎', '🔥', '⚡', '🌟', '🌙', '☄️', '🎮', '👑', '🍀', '🎯'];
var CORNERS = ['⚔️', '🛡', '👑', '💎', '🔥', '⚡', '🌟', '🌙', '🍀', '🎮', '🐉', '🦄', '💀', '🏹', '🗝', '🔮'];

function applyAvatar(icon) {
['kl-avatar', 'acc-avatar'].forEach(function (id) {
var el = document.getElementById(id);
if (el) el.textContent = icon;
});
S('nxw_avatar', icon);
}
function applyCorner(icon) {
var hero = document.querySelector('.kl-hero');
if (!hero) return;
var old = document.getElementById('nxw-corner-el');
if (old) old.remove();
if (!icon) return;
var e = document.createElement('div');
e.id = 'nxw-corner-el';
e.textContent = icon;
e.style.cssText = 'position:absolute;bottom:12px;right:64px;font-size:34px;transform:rotate(10deg);z-index:2;filter:drop-shadow(0 2px 4px rgba(0,0,0,.5));';
hero.appendChild(e);
S('nxw_corner', icon);
}
function gallery(kind) {
var list = (kind === 'corner') ? CORNERS : AVATARS;
var m = document.createElement('div');
m.className = 'nxw-modal';
var html = '<div class="nxw-modal-box"><div class="nxw-modal-title">— ВЫБЕРИ ' + (kind === 'corner' ? 'УГОЛОК ФОНА' : 'АВАТАРКУ') + ' —</div><div class="nxw-gal">';
list.forEach(function (ic) {
html += '<div class="nxw-gal-it" data-ic="' + ic + '">' + ic + '</div>';
});
html += '</div><button class="nxw-gal-close">Закрыть</button></div>';
m.innerHTML = html;
document.body.appendChild(m);
m.querySelectorAll('.nxw-gal-it').forEach(function (it) {
it.onclick = function () {
var ic = it.getAttribute('data-ic');
if (kind === 'corner') applyCorner(ic); else applyAvatar(ic);
m.remove();
};
});
m.querySelector('.nxw-gal-close').onclick = function () { m.remove(); };
m.onclick = function (e) { if (e.target === m) m.remove(); };
}
setInterval(function () {
var hero = document.querySelector('.kl-hero');
if (!hero) return;
if (!document.getElementById('nxw-av-btn')) {
var b1 = document.createElement('button');
b1.className = 'nxw-pick-btn'; b1.id = 'nxw-av-btn'; b1.title = 'Выбрать аватарку';
b1.textContent = '🖼';
b1.onclick = function () { gallery('avatar'); };
hero.appendChild(b1);
}
if (!document.getElementById('nxw-corner-btn')) {
var b2 = document.createElement('button');
b2.className = 'nxw-corner'; b2.id = 'nxw-corner-btn'; b2.title = 'Выбрать угол фона';
b2.textContent = '✨';
b2.onclick = function () { gallery('corner'); };
hero.appendChild(b2);
}
}, 800);

/* ---------- ТЕМА: весь сайт перекрашивается ---------- */
var THEME_CSS = document.createElement('style');
THEME_CSS.textContent = [
'body.nxw-theme{background:linear-gradient(180deg,var(--nxw-tbg1),var(--nxw-tbg2))!important}',
'.site-header.nxw-theme{background:linear-gradient(90deg,var(--nxw-tacc1),var(--nxw-tacc2))!important}',
'.site-footer.nxw-theme{background:linear-gradient(180deg,var(--nxw-tacc2),var(--nxw-tbg1))!important}',
'.nxw-theme .btn-primary,.nxw-theme #account-btn{background:linear-gradient(135deg,var(--nxw-tacc1),var(--nxw-tacc2))!important}',
'.nxw-theme .grad{background:linear-gradient(135deg,var(--nxw-tacc1),var(--nxw-tacc2));-webkit-background-clip:text;background-clip:text;-webkit-text-fill-color:transparent}'
].join('\n');
document.head.appendChild(THEME_CSS);
function applyTheme() {
if (L('nxw_custom_theme', '')) return;
var id = L('nxs2_theme', '');
var t = null;
if (id && API) t = API.itemOf('themes', id);
document.body.classList.remove('nxw-theme');
['--nxw-tbg1', '--nxw-tbg2', '--nxw-tacc1', '--nxw-tacc2'].forEach(function (v) { document.body.style.removeProperty(v); });
document.querySelectorAll('.site-header,.site-footer').forEach(function (e) { e.classList.remove('nxw-theme'); });
if (t && t.colors) {
document.body.style.setProperty('--nxw-tbg1', t.colors[3] || t.colors[2]);
document.body.style.setProperty('--nxw-tbg2', t.colors[0]);
document.body.style.setProperty('--nxw-tacc1', t.colors[0]);
document.body.style.setProperty('--nxw-tacc2', t.colors[1] || t.colors[0]);
document.body.classList.add('nxw-theme');
document.querySelectorAll('.site-header,.site-footer,.btn-primary,#account-btn').forEach(function (e) { e.classList.add('nxw-theme'); });
}
}
setInterval(applyTheme, 2000);

/* ---------- АДМИН: 3×100 ЭФФЕКТОВ + СВОЯ АВАТАРКА И ФОН ФАЙЛОМ ---------- */
var ADMIN_PASS = 'k9m2p7n4q8r3t6v5w1x9y2z8a3b'; // ← пароль администрации
var ADMIN_CSS = [
'@keyframes nxw-hue{0%{filter:hue-rotate(0deg)}100%{filter:hue-rotate(360deg)}}',
'.nxw-admin-btn{position:fixed;bottom:18px;left:18px;width:48px;height:48px;border-radius:14px;border:1px solid rgba(160,120,255,.4);background:rgba(30,25,55,.9);color:#cfc9ea;font-size:22px;cursor:pointer;z-index:9998;filter:grayscale(1)}',
'.nxw-admin-btn:hover{filter:grayscale(0);border-color:#7c3aed}',
'.nxw-admin-tag{display:inline-flex;align-items:center;background:linear-gradient(135deg,#dc2626,#f59e0b);color:#fff;border-radius:20px;padding:2px 12px;font-size:11px;font-weight:800;margin-left:8px;box-shadow:0 0 12px rgba(220,38,38,.6)}',
'.nxw-admin-row{display:flex;gap:10px;align-items:center;flex-wrap:wrap;margin-top:8px}',
'.nxw-eff-tabs{display:flex;gap:8px;justify-content:center;margin-top:10px;flex-wrap:wrap}',
'.nxw-eff-tab{padding:9px 16px;border-radius:10px;border:1px solid rgba(160,120,255,.35);background:rgba(30,25,55,.7);color:#cfc6f5;font-size:12px;font-weight:800;cursor:pointer}',
'.nxw-eff-tab.active{background:linear-gradient(135deg,#7c3aed,#c026d3);color:#fff;border-color:transparent}',
'.nxw-eff-grid{display:grid;grid-template-columns:repeat(5,1fr);gap:8px;margin-top:10px;max-height:240px;overflow:auto;padding:2px}',
'.nxw-eff-it{border-radius:10px;padding:12px 4px;font-size:11px;font-weight:800;color:#fff;text-align:center;cursor:pointer;border:2px solid transparent;text-shadow:0 1px 3px rgba(0,0,0,.6)}',
'.nxw-eff-it:hover{transform:scale(1.08);border-color:#fff}',
'.nxw-eff-cat{padding:5px 12px;border-radius:8px;border:1px solid rgba(160,120,255,.35);background:rgba(30,25,55,.7);color:#cfc6f5;font-size:11px;font-weight:700;cursor:pointer}',
'.nxw-eff-cat.active{background:linear-gradient(135deg,#7c3aed,#c026d3);color:#fff;border-color:transparent}',
'.nxw-eff-my{margin-top:10px;padding:10px;border-radius:10px;background:rgba(10,8,22,.6);border:1px solid rgba(160,120,255,.2);font-weight:800;font-size:18px;text-align:center}'
].join('\n');
var st3 = document.createElement('style'); st3.textContent = ADMIN_CSS; document.head.appendChild(st3);

var isAdmin = L('nxw_admin', '0') === '1';
var admins = [];
try { admins = JSON.parse(L('nxw_admins', '[]')) || []; } catch (e) { admins = []; }

function hashStr(s) { var h = 0; for (var i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) | 0; return Math.abs(h); }

var CATS10 = [
['Радужные', ['#ff0000', '#ff7a00', '#ffd700', '#7dff2e', '#00fff7', '#4da3ff', '#7c3aed', '#ff00c8', '#ff2e63', '#00e5c7'], true],
['Огонь', ['#ff4500', '#ff6347', '#ff7a1a', '#ff8c00', '#ffa500', '#e0455e', '#ff3d00', '#d62929', '#ff512f', '#dd2476']],
['Лёд', ['#9be7ff', '#8ae6ff', '#7fe3ff', '#bfe3ff', '#eaf6ff', '#00d4ff', '#4da3ff', '#7dd3fc', '#a5d8ff', '#00b4db']],
['Золото', ['#ffd700', '#ffcc4d', '#d4a017', '#f1e5ac', '#e8a53f', '#ffb700', '#c98f52', '#ffdf80', '#f9d423', '#b8860b']],
['Неон', ['#ff00c8', '#00fff7', '#7dff2e', '#ff2e63', '#00e5ff', '#c026d3', '#39ff14', '#ff00ff', '#00ff9d', '#ff2079']],
['Космос', ['#a26ea1', '#693668', '#4b4b8f', '#8a2be2', '#7c3aed', '#2b1f5e', '#9d50bb', '#6e48aa', '#c026d3', '#1b1b3a']],
['Изумруд', ['#2ee87a', '#38f9d7', '#43e97b', '#7dffb0', '#00fa9a', '#0f9b8e', '#2f8f5b', '#50c878', '#98fb98', '#0b6e4f']],
['Кровь', ['#c1123f', '#ff2a2a', '#b31212', '#8b0000', '#dc143c', '#ff4d6d', '#a93226', '#ff1c47', '#7f1d1d', '#e0245e']],
['Лаванда', ['#c7b8ff', '#9a86e8', '#b39ddb', '#9575cd', '#7e57c2', '#d1c4e9', '#e6e6fa', '#8b5cf6', '#a78bfa', '#6a5acd']],
['Тень', ['#111111', '#2b2b2b', '#4d4d4d', '#696969', '#808080', '#a9a9a9', '#c0c0c0', '#1f1f1f', '#36454f', '#0f0f0f']]
];
var NAME_EFFS = [], FRAME_EFFS = [], BEAM_EFFS = [];
var genCSS = '';
CATS10.forEach(function (cat) {
cat[1].forEach(function (c, i) {
var n1 = 'nxw-n' + i + hashStr(c + 'n');
NAME_EFFS.push({ cat: cat[0], color: c, hue: !!cat[2], anim: n1 });
genCSS += '@keyframes ' + n1 + '{0%,100%{text-shadow:0 0 10px ' + c + ';color:' + c + '}50%{text-shadow:0 0 24px ' + c + ',0 0 40px ' + c + ';color:#fff}}';
var n2 = 'nxw-f' + i + hashStr(c + 'f');
FRAME_EFFS.push({ cat: cat[0], color: c, hue: !!cat[2], anim: n2 });
genCSS += '@keyframes ' + n2 + '{0%,100%{border-color:' + c + ';box-shadow:0 0 12px ' + c + '40,0 0 22px ' + c + '88}50%{border-color:#fff;box-shadow:0 0 24px ' + c + ',0 0 44px ' + c + '}}';
var n3 = 'nxw-b' + i + hashStr(c + 'b');
BEAM_EFFS.push({ cat: cat[0], color: c, hue: !!cat[2], anim: n3 });
genCSS += '@keyframes ' + n3 + '{0%,100%{box-shadow:0 0 6px ' + c + ',0 -8px 18px ' + c + 'aa,0 8px 18px ' + c + 'aa,-8px 0 18px ' + c + '88,8px 0 18px ' + c + '88}50%{box-shadow:0 0 14px #fff,-14px 0 26px ' + c + ',14px 0 26px ' + c + ',0 -14px 26px ' + c + ',0 14px 26px ' + c + '}}';
});
});
var genStyle = document.createElement('style');
genStyle.textContent = genCSS;
document.head.appendChild(genStyle);

function readNick2() {
return L('nx_nick', '') || (function () { try { return (JSON.parse(L('nexi_user', 'null')) || {}).nick || ''; } catch (e) { return ''; } })();
}
function coinsVal() { return parseInt(L('nxs_coins', '30'), 10) || 0; }
function setCoins(v) {
API.coins(v);
var a = document.getElementById('nxs-coins'); if (a) a.textContent = v;
var b = document.getElementById('nx-coins2'); if (b) b.textContent = v + ' NX';
var c = document.getElementById('nx-acc-balance'); if (c) c.textContent = 'Баланс: ' + v + ' NX';
}
function findByColor(list, color) {
if (!color) return null;
for (var i = 0; i < list.length; i++) if (list[i].color.toLowerCase() === color.toLowerCase()) return list[i];
return null;
}

/* ---------- ПРИМЕНЕНИЕ ЭФФЕКТОВ ---------- */
function applyNameVisual() {
var color = L('nxw_eff_name', ''), shim = L('nxw_eff_name_shim', '1') === '1';
var rainbow = L('nxw_eff_name_rainbow', '0') === '1';
var eff = findByColor(NAME_EFFS, color) || (color ? { color: color, anim: null, hue: false } : null);
['kl-nick', 'acc-name'].forEach(function (id) {
var el = document.getElementById(id);
if (!el) return;
if (!eff) { el.style.textShadow = ''; el.style.color = ''; el.style.animation = ''; el.style.filter = ''; return; }
if (rainbow) {
el.style.animation = 'nxw-hue 6s linear infinite';
el.style.color = eff.color;
el.style.textShadow = '0 0 14px ' + eff.color;
} else if (shim && eff.anim) {
el.style.animation = eff.anim + ' 3s ease infinite';
} else {
el.style.animation = '';
el.style.color = eff.color;
el.style.textShadow = '0 0 12px ' + eff.color;
}
});
}
function applyFrameVisual() {
var color = L('nxw_eff_frame', ''), shim = L('nxw_eff_frame_shim', '1') === '1';
var rainbow = L('nxw_eff_frame_rainbow', '0') === '1';
var eff = findByColor(FRAME_EFFS, color) || (color ? { color: color, anim: null, hue: false } : null);
['kl-avatar', 'acc-avatar'].forEach(function (id) {
var av = document.getElementById(id);
if (!av) return;
if (!eff) return;
if (rainbow) {
av.style.borderColor = eff.color;
av.style.boxShadow = '0 0 18px ' + eff.color;
av.style.animation = 'nxw-hue 6s linear infinite';
} else if (shim && eff.anim) {
av.style.borderColor = eff.color;
av.style.animation = eff.anim + ' 4s ease infinite';
} else {
av.style.animation = '';
av.style.borderColor = eff.color;
av.style.boxShadow = '0 0 14px ' + eff.color;
}
});
}
function applyBeamVisual() {
var color = L('nxw_eff_beam', ''), shim = L('nxw_eff_beam_shim', '1') === '1';
var rainbow = L('nxw_eff_beam_rainbow', '0') === '1';
var eff = findByColor(BEAM_EFFS, color) || (color ? { color: color, anim: null, hue: false } : null);
['kl-avatar', 'acc-avatar'].forEach(function (id) {
var av = document.getElementById(id);
if (!av) return;
av.dataset.beam = eff ? eff.color : '';
if (!eff) return;
if (rainbow) {
av.style.boxShadow = '0 0 12px ' + eff.color + ',0 -10px 22px ' + eff.color + 'aa,0 10px 22px ' + eff.color + 'aa';
av.style.animation = 'nxw-hue 5s linear infinite';
} else if (shim && eff.anim) {
av.style.animation = eff.anim + ' 5s ease infinite';
} else {
av.style.animation = '';
av.style.boxShadow = '0 0 8px ' + eff.color + ',0 -8px 20px ' + eff.color + 'aa,0 8px 20px ' + eff.color + 'aa';
}
});
}
function applyAll() { applyNameVisual(); applyFrameVisual(); applyBeamVisual(); }

/* ---------- СПИСОК АДМИНИСТРАЦИИ ---------- */
function renderAdminList() {
var prof = document.querySelector('.kl-profile');
if (prof && !document.getElementById('nxw-admin-list')) {
var d = document.createElement('div');
d.className = 'nx-rename'; d.id = 'nxw-admin-list';
prof.appendChild(d);
}
var dl = document.getElementById('nxw-admin-list');
if (dl) {
dl.innerHTML = '<div class="nx-title">— АДМИНИСТРАЦИЯ —</div>' +
(admins.length ? admins.map(function (a) {
return '<div class="nxw-admin-row"><span style="font-weight:800;color:' + (a.effectName || '#fff') + '">' + a.nick + '</span>' +
'<span class="nxw-admin-tag">АДМИН</span>' +
(a.effectName ? '<span style="display:inline-block;width:16px;height:16px;border-radius:50%;background:' + a.effectName + ';box-shadow:0 0 8px ' + a.effectName + '"></span>' : '') +
(a.effectName ? '<span style="color:#a68ce0;font-size:12px">имя ' + (a.shimName !== false ? 'перелив.' : 'свечение') + '</span>' : '') +
(a.effectFrame ? '<span style="color:#a68ce0;font-size:12px">рамка: ' + a.effectFrame + '</span>' : '') +
(a.effectBeam ? '<span style="color:#a68ce0;font-size:12px">лучи: ' + a.effectBeam + '</span>' : '') + '</div>';
}).join('') : '<div style="color:#8f86b8">Список пока пуст</div>');
}
}
function renderAdminVisual() {
var me = readNick2();
['kl-nick', 'acc-name'].forEach(function (id) {
var el = document.getElementById(id);
if (!el || !el.parentNode) return;
var tag = el.parentNode.querySelector('.nxw-admin-tag');
if (isAdmin && !tag) {
var t = document.createElement('span');
t.className = 'nxw-admin-tag'; t.textContent = 'АДМИН';
el.parentNode.appendChild(t);
} else if (!isAdmin && tag) tag.remove();
});
applyAll();
renderAdminList();
}

/* ---------- ПАНЕЛЬ ЭФФЕКТОВ: 3 РАЗДЕЛА × 100 ---------- */
function effectPanel() {
if (!isAdmin) return;
var m = document.createElement('div');
m.className = 'nxw-modal';
m.innerHTML = '<div class="nxw-modal-box" style="width:660px">' +
'<div class="nxw-modal-title">🎨 ЭФФЕКТЫ — 3 РАЗДЕЛА × 100 ВАРИАНТОВ</div>' +
'<div class="nxw-eff-tabs">' +
'<button class="nxw-eff-tab active" data-tab="name">✨ Ник</button>' +
'<button class="nxw-eff-tab" data-tab="frame">🖼 Рамка аватара</button>' +
'<button class="nxw-eff-tab" data-tab="beam">💥 Лучи вокруг аватара</button>' +
'</div>' +
'<div class="nxw-eff-my" id="nxw-eff-my">Превью</div>' +
'<div class="nxw-admin-row" style="justify-content:center;margin-top:8px;gap:6px" id="nxw-eff-cats"></div>' +
'<div class="nxw-eff-grid" id="nxw-eff-grid"></div>' +
'<div class="nxw-admin-row" style="justify-content:center;margin-top:12px">' +
'<span style="font-size:12px;color:#a68ce0">Свой цвет:</span>' +
'<input type="color" id="nxw-eff-color" value="#7c3aed" style="width:38px;height:32px;padding:0;border:2px solid #fff;border-radius:8px;background:none;cursor:pointer">' +
'<label style="display:flex;gap:5px;align-items:center;cursor:pointer;font-size:12px;color:#cfc6f5">' +
'<input type="checkbox" id="nxw-eff-shim" checked> переливается</label>' +
'<label style="display:flex;gap:5px;align-items:center;cursor:pointer;font-size:12px;color:#cfc6f5">' +
'<input type="checkbox" id="nxw-eff-rb"> радужный</label>' +
'<button class="nx-btn" id="nxw-eff-custom">Применить свой</button>' +
'<button class="nx-btn" id="nxw-eff-none" style="background:rgba(30,25,55,.8)">Убрать</button>' +
'</div>' +
'<button class="nxw-gal-close" id="nxw-eff-close">Закрыть</button></div>';
document.body.appendChild(m);

var tab = 'name';
var LIST = { name: NAME_EFFS, frame: FRAME_EFFS, beam: BEAM_EFFS };
var LABEL = { name: 'эффект имени', frame: 'эффект рамки', beam: 'эффект лучей' };
var catsBox = m.querySelector('#nxw-eff-cats');
var grid = m.querySelector('#nxw-eff-grid');
var prev = m.querySelector('#nxw-eff-my');

function myColorNow() { return L('nxw_eff_' + tab, '') || ''; }
function effByKey(color) {
var e = findByColor(LIST[tab], color);
if (e) return e;
var nm = 'nxw-x' + hashStr(color + tab);
if (!document.getElementById('kf-' + nm)) {
var s2 = document.createElement('style');
s2.id = 'kf-' + nm;
if (tab === 'name') s2.textContent = '@keyframes ' + nm + '{0%,100%{text-shadow:0 0 10px ' + color + ';color:' + color + '}50%{text-shadow:0 0 24px ' + color + ';color:#fff}}';
if (tab === 'frame') s2.textContent = '@keyframes ' + nm + '{0%,100%{border-color:' + color + ';box-shadow:0 0 12px ' + color + '}50%{border-color:#fff;box-shadow:0 0 24px ' + color + '}}';
if (tab === 'beam') s2.textContent = '@keyframes ' + nm + '{0%,100%{box-shadow:0 0 6px ' + color + ',0 -8px 18px ' + color + 'aa,0 8px 18px ' + color + 'aa}50%{box-shadow:0 0 14px #fff,-14px 0 26px ' + color + ',14px 0 26px ' + color + '}}';
document.head.appendChild(s2);
}
return { cat: 'Свой цвет', color: color, hue: false, anim: nm };
}
function preview(color) {
var e = effByKey(color);
var shim = m.querySelector('#nxw-eff-shim').checked;
var rb = m.querySelector('#nxw-eff-rb').checked;
prev.style.animation = rb ? 'nxw-hue 6s linear infinite' : (shim && e.anim ? e.anim + ' 3s ease infinite' : '');
prev.style.color = e.color;
prev.style.textShadow = '0 0 12px ' + e.color;
prev.style.boxShadow = '';
if (tab === 'name') prev.textContent = readNick2() || 'Превью';
else {
prev.textContent = 'Пример: ' + LABEL[tab] + ' — ' + e.color;
if (tab === 'frame') prev.style.boxShadow = '0 0 14px ' + e.color;
if (tab === 'beam') prev.style.boxShadow = '0 0 8px ' + e.color + ',0 -8px 20px ' + e.color + 'aa,0 8px 20px ' + e.color + 'aa';
}
}
function save(color) {
var shim = m.querySelector('#nxw-eff-shim').checked;
var rb = m.querySelector('#nxw-eff-rb').checked;
S('nxw_eff_' + tab, color);
S('nxw_eff_' + tab + '_shim', shim ? '1' : '0');
S('nxw_eff_' + tab + '_rainbow', rb ? '1' : '0');
var me = readNick2() || 'Админ';
var row = admins.find(function (a) { return a.nick === me; });
if (!row) { row = { nick: me }; admins.push(row); }
if (tab === 'name') { row.effectName = color; row.shimName = shim; }
if (tab === 'frame') row.effectFrame = color;
if (tab === 'beam') row.effectBeam = color;
S('nxw_admins', JSON.stringify(admins));
preview(color);
applyAll();
renderAdminList();
}
function showCat(catName) {
catsBox.querySelectorAll('.nxw-eff-cat').forEach(function (x) {
x.classList.toggle('active', x.getAttribute('data-cat') === catName);
});
grid.innerHTML = '';
LIST[tab].filter(function (e) { return e.cat === catName; }).forEach(function (e) {
var d = document.createElement('div');
d.className = 'nxw-eff-it';
d.style.background = 'linear-gradient(135deg,' + e.color + ',#1a1826)';
d.style.textShadow = '0 0 10px ' + e.color;
d.textContent = e.color.toUpperCase();
d.onmouseenter = function () { preview(e.color); };
d.onmouseleave = function () {
if (myColorNow()) preview(myColorNow());
else { prev.textContent = 'Превью'; prev.style.color = ''; prev.style.textShadow = ''; prev.style.animation = ''; prev.style.boxShadow = ''; }
};
d.onclick = function () {
m.querySelector('#nxw-eff-color').value = e.color;
save(e.color);
};
grid.appendChild(d);
});
}
catsBox.innerHTML = CATS10.map(function (c) {
return '<button class="nxw-eff-cat" data-cat="' + c[0] + '">' + c[0] + '</button>';
}).join('');
catsBox.querySelectorAll('.nxw-eff-cat').forEach(function (b) {
b.onclick = function () { showCat(b.getAttribute('data-cat')); };
});
m.querySelectorAll('.nxw-eff-tab').forEach(function (b) {
b.onclick = function () {
m.querySelectorAll('.nxw-eff-tab').forEach(function (x) { x.classList.remove('active'); });
b.classList.add('active');
tab = b.getAttribute('data-tab');
var saved = myColorNow();
if (saved) { m.querySelector('#nxw-eff-color').value = saved; preview(saved); }
else { prev.textContent = 'Превью'; prev.style.color = ''; prev.style.textShadow = ''; prev.style.animation = ''; prev.style.boxShadow = ''; }
};
});
m.querySelector('#nxw-eff-color').addEventListener('input', function () { preview(this.value); });
m.querySelector('#nxw-eff-shim').addEventListener('change', function () { if (myColorNow()) preview(myColorNow()); });
m.querySelector('#nxw-eff-rb').addEventListener('change', function () { if (myColorNow()) preview(myColorNow()); });
m.querySelector('#nxw-eff-custom').onclick = function () { save(m.querySelector('#nxw-eff-color').value); };
m.querySelector('#nxw-eff-none').onclick = function () {
try {
localStorage.removeItem('nxw_eff_' + tab);
localStorage.removeItem('nxw_eff_' + tab + '_shim');
localStorage.removeItem('nxw_eff_' + tab + '_rainbow');
} catch (e) {}
var me = readNick2() || 'Админ';
var row = admins.find(function (a) { return a.nick === me; });
if (row) {
if (tab === 'name') delete row.effectName;
if (tab === 'frame') delete row.effectFrame;
if (tab === 'beam') delete row.effectBeam;
S('nxw_admins', JSON.stringify(admins));
}
applyAll();
renderAdminList();
prev.textContent = 'Эффект убран';
prev.style.color = ''; prev.style.textShadow = ''; prev.style.boxShadow = ''; prev.style.animation = '';
};
m.querySelector('#nxw-eff-close').onclick = function () { m.remove(); };
m.onclick = function (e) { if (e.target === m) m.remove(); };
var saved = myColorNow();
if (saved) { m.querySelector('#nxw-eff-color').value = saved; preview(saved); }
}

/* Двойной клик по нику = панель эффектов (только админ) */
function bindNickDbl() {
['kl-nick', 'acc-name'].forEach(function (id) {
var el = document.getElementById(id);
if (el && !el.dataset.dbl) {
el.dataset.dbl = '1';
el.style.cursor = isAdmin ? 'pointer' : '';
el.title = isAdmin ? 'Двойной клик — эффекты' : '';
el.addEventListener('dblclick', effectPanel);
}
});
}

/* ---------- СВОЯ АВАТАРКА И ФОН ФАЙЛОМ (двойной клик) ---------- */
function fileToDataUrl(file, maxSize, quality, cb) {
var r = new FileReader();
r.onload = function () {
var img = new Image();
img.onload = function () {
var w = img.width, h = img.height;
var k = Math.min(1, maxSize / Math.max(w, h));
var cv = document.createElement('canvas');
cv.width = Math.round(w * k); cv.height = Math.round(h * k);
cv.getContext('2d').drawImage(img, 0, 0, cv.width, cv.height);
cb(cv.toDataURL('image/jpeg', quality));
};
img.src = r.result;
};
r.readAsDataURL(file);
}
function pickFile(kind) {
var inp = document.createElement('input');
inp.type = 'file';
inp.accept = 'image/*';
inp.onchange = function () {
if (!inp.files || !inp.files[0]) return;
if (kind === 'avatar') {
fileToDataUrl(inp.files[0], 128, 0.9, function (url) {
S('nxw_avatar_img', url);
try { localStorage.removeItem('nxw_avatar'); } catch (e) {}
['kl-avatar', 'acc-avatar'].forEach(function (id) {
var el = document.getElementById(id);
if (!el) return;
el.textContent = '';
var old = el.querySelector('img');
if (old) old.remove();
var im = document.createElement('img');
im.src = url;
el.appendChild(im);
});
alert('Аватарка установлена из файла!');
});
} else {
fileToDataUrl(inp.files[0], 1400, 0.82, function (url) {
try {
S('nxw_custom_bg', url);
applyCustomBg();
alert('Фон установлен из файла!');
} catch (e) {
alert('Картинка слишком большая — попробуй файл поменьше');
}
});
}
};
inp.click();
}
function bindPickDbl() {
['kl-avatar', 'acc-avatar'].forEach(function (id) {
var el = document.getElementById(id);
if (el && !el.dataset.pick) {
el.dataset.pick = '1';
el.title = 'Двойной клик — своя аватарка';
el.addEventListener('dblclick', function () { pickFile('avatar'); });
}
});
var hero = document.querySelector('.kl-hero');
if (hero && !hero.dataset.pick) {
hero.dataset.pick = '1';
hero.title = 'Двойной клик — свой фон из файла';
hero.addEventListener('dblclick', function () { pickFile('bg'); });
}
}
function restoreAvatarImg() {
var url = L('nxw_avatar_img', '');
if (!url) return;
['kl-avatar', 'acc-avatar'].forEach(function (id) {
var el = document.getElementById(id);
if (!el) return;
el.textContent = '';
var im = document.createElement('img');
im.src = url;
el.appendChild(im);
});
}

/* ---------- ПАНЕЛЬ АДМИНА ---------- */
function adminPanel() {
var m = document.createElement('div');
m.className = 'nxw-modal';
var me = readNick2() || 'Гость';
m.innerHTML = '<div class="nxw-modal-box"><div class="nxw-modal-title">🛡 ПАНЕЛЬ АДМИНИСТРАТОРА</div>' +
'<div style="font-size:14px;margin-bottom:10px">Ты: <b>' + me + '</b> ' + (isAdmin ? '<span class="nxw-admin-tag">АДМИН</span>' : '') + '</div>' +
(isAdmin ?
'<div class="nx-note">✨ Двойной клик по нику — панель эффектов (3 раздела × 100: ник, рамка, лучи).</div>' +
'<div class="nx-note">🖼 Двойной клик по аватарке — своя картинка из файла (работает у всех).</div>' +
'<div class="nx-note">🏞 Двойной клик по баннеру профиля — свой фон из файла (работает у всех).</div>' +
'<div class="nxw-admin-row" style="margin-top:12px">' +
'<button class="nx-btn" id="nxw-admin-eff-btn">🎨 Открыть эффекты (300 шт)</button></div>' +
'<div style="margin-top:12px">Начислить NX:</div>' +
'<div class="nxw-admin-row">' +
'<input class="nx-input" id="nxw-admin-give" placeholder="Сумма (себе)">' +
'<button class="nx-btn" id="nxw-admin-give-btn" style="background:linear-gradient(135deg,#22c55e,#4ade80);color:#052e13">Начислить</button></div>' +
'<div class="nx-note">Выйти из админа:</div><button class="nx-btn" id="nxw-admin-out" style="background:rgba(30,25,55,.8)">Снять права</button>'
:
'<input class="nx-input" id="nxw-admin-pass" type="password" placeholder="Пароль администрации" style="flex:1;min-width:100%">' +
'<button class="nx-btn" id="nxw-admin-in" style="width:100%;margin-top:10px">Войти</button>') +
'<button class="nxw-gal-close" id="nxw-admin-close">Закрыть</button></div>';
document.body.appendChild(m);
m.querySelector('#nxw-admin-close').onclick = function () { m.remove(); };
m.onclick = function (e) { if (e.target === m) m.remove(); };
if (isAdmin) {
m.querySelector('#nxw-admin-eff-btn').onclick = function () { m.remove(); effectPanel(); };
var gb = m.querySelector('#nxw-admin-give-btn');
if (gb) gb.onclick = function () {
var n = parseInt(m.querySelector('#nxw-admin-give').value, 10) || 0;
setCoins(coinsVal() + n);
m.remove(); alert('Начислено ' + n + ' NX');
};
var out = m.querySelector('#nxw-admin-out');
if (out) out.onclick = function () { S('nxw_admin', '0'); m.remove(); location.reload(); };
} else {
m.querySelector('#nxw-admin-in').onclick = function () {
if (m.querySelector('#nxw-admin-pass').value === ADMIN_PASS) {
S('nxw_admin', '1'); m.remove(); location.reload();
} else { alert('Неверный пароль'); }
};
}
}
function injectAdminBtn() {
if (document.getElementById('nxw-admin-btn2')) return;
var b = document.createElement('button');
b.id = 'nxw-admin-btn2'; b.className = 'nxw-admin-btn'; b.title = 'Администрация';
b.textContent = '🛡';
b.onclick = adminPanel;
document.body.appendChild(b);
}

/* ---------- СТАРТ ДОПОЛНЕНИЯ ---------- */
function boot4() {
restoreAvatarImg();
if (L('nxw_avatar')) applyAvatar(L('nxw_avatar'));
if (L('nxw_corner')) applyCorner(L('nxw_corner'));
applyTheme();
if (L('nxw_custom_theme', '')) applyCustomTheme();
else if (L('nxw_custom_bg', '')) applyCustomBg();
renderAdminVisual();
injectAdminBtn();
if (API) API.render();
setInterval(function () { bindNickDbl(); bindPickDbl(); }, 800);
}
if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot4);
else boot4();
})();

/* ===== NEXIWORLD FIX 4.2: аватар в рамке, размер в меню, единый баланс NX ===== */
(function () {
'use strict';
function L(k, d) { try { return localStorage.getItem(k) || d; } catch (e) { return d; } }

/* 1. Аватар: картинка обрезается ровно по рамке, без чёрных углов и без вылезания */
var st = document.createElement('style');
st.textContent = [
'#kl-avatar,#acc-avatar,.kl-avatar,.acc-avatar{overflow:hidden!important;box-sizing:border-box!important;}',
'#kl-avatar img,#acc-avatar img,.kl-avatar img,.acc-avatar img{',
'width:100%!important;height:100%!important;object-fit:cover!important;display:block;',
'border-radius:inherit!important;box-sizing:border-box!important;}'
].join('\n');
document.head.appendChild(st);

/* 2. Единый баланс: все надписи с "KL" заменяются на твой баланс NX */
function syncBalances() {
var coins = parseInt(L('nxs_coins', '30'), 10) || 30;
var walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT, null, false);
var node;
while ((node = walker.nextNode())) {
var t = node.nodeValue;
if (!t || t.indexOf('KL') === -1) continue;
if (/Баланс/i.test(t)) {
node.nodeValue = 'Баланс: ' + coins + ' NX';
} else if (/^\s*[\d\s]+\s*KL\s*$/i.test(t)) {
node.nodeValue = coins + ' NX';
}
}
var b = document.getElementById('nx-acc-balance');
if (b) b.textContent = 'Баланс: ' + coins + ' NX';
var b2 = document.getElementById('nx-coins2');
if (b2) b2.textContent = coins + ' NX';
var b3 = document.getElementById('nxs-coins');
if (b3) b3.textContent = coins;
}
if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', syncBalances);
else syncBalances();
setInterval(syncBalances, 1500);
})();

/* ===== NEXIWORLD VIDEO 5.0: админ ставит ФОН и АВАТАРКУ видео (до 13 сек) ===== */
(function () {
  'use strict';
  var MAX_SEC = 13;
  function isAdm() { try { return localStorage.getItem('nxw_admin') === '1'; } catch (e) { return false; } }
  var bgUrl = null, avUrl = null;

  /* --- IndexedDB: видео слишком большое для localStorage --- */
  function db(mode, fn) {
    try {
      var rq = indexedDB.open('nxw_video_db', 1);
      rq.onupgradeneeded = function () { rq.result.createObjectStore('files'); };
      rq.onerror = function () {};
      rq.onsuccess = function () {
        var d = rq.result;
        try { fn(d.transaction('files', mode).objectStore('files'), function () { d.close(); }); }
        catch (e) { d.close(); }
      };
    } catch (e) {}
  }
  function saveVideo(key, blob) { db('readwrite', function (st, done) { st.put(blob, key); done(); }); }
  function loadVideo(key, cb) {
    db('readonly', function (st, done) {
      var r = st.get(key);
      r.onsuccess = function () { cb(r.result || null); done(); };
      r.onerror = function () { cb(null); done(); };
    });
  }
  function delVideo(key) { db('readwrite', function (st, done) { st.delete(key); done(); }); }

  /* --- применение --- */
  function applyVideoBg(url) {
    var host = document.getElementById('profile-bg') || document.querySelector('.kl-hero');
    if (!host) return;
    host.style.position = 'relative';
    var old = host.querySelector('.nxw-vidbg');
    if (old) old.remove();
    if (!url) return;
    var v = document.createElement('video');
    v.className = 'nxw-vidbg';
    v.src = url; v.autoplay = true; v.loop = true; v.muted = true;
    v.setAttribute('playsinline', '');
    v.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;object-fit:cover;z-index:0;pointer-events:none;border-radius:inherit;';
    host.insertBefore(v, host.firstChild);
  }
  function applyVideoAvatar(url) {
    ['kl-avatar', 'acc-avatar'].forEach(function (id) {
      var el = document.getElementById(id);
      if (!el) return;
      var old = el.querySelector('.nxw-vidav');
      if (old) old.remove();
      if (!url) return;
      el.textContent = '';
      el.style.overflow = 'hidden';
      var v = document.createElement('video');
      v.className = 'nxw-vidav';
      v.src = url; v.autoplay = true; v.loop = true; v.muted = true;
      v.setAttribute('playsinline', '');
      v.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;object-fit:cover;border-radius:inherit;z-index:0;';
      el.appendChild(v);
    });
  }

  /* --- выбор видео с проверкой длительности (строго до 13 сек) --- */
  function checkAndSet(key, kind) {
    var inp = document.createElement('input');
    inp.type = 'file';
    inp.accept = 'video/*';
    inp.onchange = function () {
      var f = inp.files && inp.files[0];
      if (!f) return;
      var url = URL.createObjectURL(f);
      var probe = document.createElement('video');
      probe.preload = 'metadata';
      probe.muted = true;
      probe.src = url;
      probe.onloadedmetadata = function () {
        var dur = probe.duration;
        if (!isFinite(dur) || dur <= 0) { alert('Не удалось прочитать видео.'); return; }
        if (dur > MAX_SEC + 0.05) {
          alert('Видео длиннее ' + MAX_SEC + ' сек (у тебя ' + dur.toFixed(1) + ' с). Обрежь до ' + MAX_SEC + ' сек и попробуй снова.');
          return;
        }
        saveVideo(key, f);
        if (kind === 'bg') { if (bgUrl) URL.revokeObjectURL(bgUrl); bgUrl = url; applyVideoBg(bgUrl); }
        else { if (avUrl) URL.revokeObjectURL(avUrl); avUrl = url; applyVideoAvatar(avUrl); }
        alert('Видео-' + (kind === 'bg' ? 'фон' : 'аватарка') + ' установлено! Длина: ' + dur.toFixed(1) + ' сек.');
      };
      probe.onerror = function () { alert('Этот файл не читается как видео.'); };
    };
    inp.click();
  }

  /* --- меню (только для админа) --- */
  window.NXVID = {
    isAdmin: isAdm,
    _pick: function (kind) {
      if (!isAdm()) return;
      var c = prompt('Админ-режим — ' + (kind === 'bg' ? 'ФОН' : 'АВАТАРКА') + '. Введи цифру:\n1 — поставить ВИДЕО (до ' + MAX_SEC + ' сек)\n2 — поставить картинку\n3 — убрать видео\n(пусто — отмена)');
      if (c === '1') checkAndSet(kind === 'bg' ? 'nxw_bg_video' : 'nxw_avatar_video', kind);
      else if (c === '2') {
        var el = (kind === 'bg') ? document.querySelector('.kl-hero')
          : (document.getElementById('kl-avatar') || document.getElementById('acc-avatar'));
        if (el) el.dispatchEvent(new MouseEvent('dblclick'));
      }
      else if (c === '3') {
        delVideo(kind === 'bg' ? 'nxw_bg_video' : 'nxw_avatar_video');
        if (kind === 'bg') applyVideoBg(null); else applyVideoAvatar(null);
        alert('Видео убрано.');
      }
    }
  };

  /* --- кнопки для админа на баннере --- */
  var VID_CSS = [
    '.nxw-vid-btn{position:absolute;width:40px;height:40px;border-radius:10px;border:1px solid rgba(160,120,255,.4);background:rgba(30,25,55,.85);color:#cfc9ea;font-size:18px;cursor:pointer;z-index:3;display:flex;align-items:center;justify-content:center}',
    '.nxw-vid-btn:hover{filter:brightness(1.2)}',
    '.nxw-vid-av{bottom:10px;right:56px}',
    '.nxw-vid-bg{top:10px;right:52px;width:34px;height:34px;font-size:16px}'
  ].join('\n');
  var vs = document.createElement('style');
  vs.textContent = VID_CSS;
  document.head.appendChild(vs);

  function injectVideoBtns() {
    if (!isAdm()) return;
    var hero = document.querySelector('.kl-hero');
    if (!hero) return;
    if (!document.getElementById('nxw-vid-av-btn')) {
      var b1 = document.createElement('button');
      b1.className = 'nxw-vid-btn nxw-vid-av';
      b1.id = 'nxw-vid-av-btn';
      b1.title = 'Видео-аватарка (админ, до 13 сек)';
      b1.textContent = '🎬';
      b1.onclick = function () { window.NXVID._pick('avatar'); };
      hero.appendChild(b1);
    }
    if (!document.getElementById('nxw-vid-bg-btn')) {
      var b2 = document.createElement('button');
      b2.className = 'nxw-vid-btn nxw-vid-bg';
      b2.id = 'nxw-vid-bg-btn';
      b2.title = 'Видео-фон (админ, до 13 сек)';
      b2.textContent = '🎥';
      b2.onclick = function () { window.NXVID._pick('bg'); };
      hero.appendChild(b2);
    }
  }
  setInterval(injectVideoBtns, 800);

  /* --- восстановление после перезагрузки --- */
  function restoreVideos() {
    loadVideo('nxw_bg_video', function (b) {
      if (b) { if (bgUrl) URL.revokeObjectURL(bgUrl); bgUrl = URL.createObjectURL(b); applyVideoBg(bgUrl); }
    });
    loadVideo('nxw_avatar_video', function (b) {
      if (b) { if (avUrl) URL.revokeObjectURL(avUrl); avUrl = URL.createObjectURL(b); applyVideoAvatar(avUrl); }
    });
  }

  /* --- если другой код перезаписал аватар/фон — возвращаем видео --- */
  setInterval(function () {
    if (bgUrl && !document.querySelector('.nxw-vidbg')) applyVideoBg(bgUrl);
    if (avUrl) {
      ['kl-avatar', 'acc-avatar'].forEach(function (id) {
        var el = document.getElementById(id);
        if (el && !el.querySelector('.nxw-vidav')) applyVideoAvatar(avUrl);
      });
    }
  }, 2500);

  restoreVideos();
})();

/* ===== NEXIWORLD ORNAMENT 7.0: крылья и орнамент вокруг фона и аватарки ===== */
(function () {
  'use strict';
  function L(k, d) { try { return localStorage.getItem(k) || d; } catch (e) { return d; } }
  function S(k, v) { try { localStorage.setItem(k, v); } catch (e) {} }

  var STYLES = [
    { id: 'silver', name: 'Серебряные ангельские', color: '#e8ecf5' },
    { id: 'gold',   name: 'Золотые',               color: '#ffd700' },
    { id: 'violet', name: 'Фиолет NexiWorld',      color: '#c0a6ff' },
    { id: 'blood',  name: 'Кроваво-красные',       color: '#ff5a5a' }
  ];

  var CSS = [
    '.nxw-ornate-hero{position:absolute;inset:0;pointer-events:none;z-index:2;border-radius:inherit;overflow:visible}',
    '.nxw-ornate-hero .nxw-orn-border{position:absolute;inset:10px;border:2px solid C;opacity:.85;border-radius:16px;box-shadow:0 0 14px C40,inset 0 0 22px C26}',
    '.nxw-ornate-hero .nxw-orn-corner{position:absolute;font-size:18px;color:C;text-shadow:0 0 10px C;opacity:.95;line-height:1}',
    '.nxw-orn-wing{position:absolute;top:50%;width:150px;height:96px;margin-top:-48px;filter:drop-shadow(0 0 8px C);opacity:.95;pointer-events:none;z-index:2}',
    '.nxw-orn-wing.left{left:-34px}.nxw-orn-wing.right{right:-34px;transform:scaleX(-1)}',
    '.nxw-av-wing{position:fixed;width:74px;height:48px;filter:drop-shadow(0 0 7px C);pointer-events:none;z-index:5}',
    '.nxw-av-wing.left{transform:scaleX(-1) rotate(18deg)}.nxw-av-wing.right{rotate(18deg)}',
    '.nxw-orn-btn{position:absolute;top:10px;left:10px;width:34px;height:34px;border-radius:10px;border:1px solid rgba(160,120,255,.4);background:rgba(30,25,55,.85);color:#cfc9ea;font-size:16px;cursor:pointer;z-index:4;display:flex;align-items:center;justify-content:center}',
    '.nxw-orn-btn:hover{filter:brightness(1.2)}'
  ].join('\n');
  var st = document.createElement('style');
  st.textContent = CSS;
  document.head.appendChild(st);

  function wingSVG(color) {
    var svg = "<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 220 140'>"
      + "<defs><linearGradient id='g' x1='0' y1='0' x2='1' y2='0'>"
      + "<stop offset='0' stop-color='" + color + "' stop-opacity='0.12'/>"
      + "<stop offset='1' stop-color='" + color + "' stop-opacity='1'/>"
      + "</linearGradient></defs>"
      + "<path d='M214,72 C168,22 98,6 28,34 C60,42 82,50 104,62 C72,64 46,74 26,90 C56,92 78,94 98,92 C82,102 70,112 62,126 C112,118 178,100 214,72 Z' fill='url(#g)'/>"
      + "<path d='M205,70 C165,32 110,20 55,40' stroke='" + color + "' stroke-width='2.5' fill='none' opacity='.8' stroke-linecap='round'/>"
      + "<path d='M200,76 C165,52 115,46 70,60' stroke='" + color + "' stroke-width='2' fill='none' opacity='.6' stroke-linecap='round'/>"
      + "<path d='M195,82 C165,68 125,70 90,82' stroke='" + color + "' stroke-width='1.8' fill='none' opacity='.5' stroke-linecap='round'/>"
      + "</svg>";
    return 'data:image/svg+xml;utf8,' + encodeURIComponent(svg);
  }

  function colorOf() {
    var id = L('nxw_ornate', '');
    for (var i = 0; i < STYLES.length; i++) if (STYLES[i].id === id) return STYLES[i].color;
    return '';
  }

  /* --- рамка с крыльями на баннере --- */
  function applyHero() {
    var c = colorOf();
    var hero = document.querySelector('.kl-hero');
    if (!hero) return;
    hero.style.position = hero.style.position || 'relative';
    var ov = hero.querySelector('.nxw-ornate-hero');
    if (ov) ov.remove();
    var wl = document.querySelectorAll('.nxw-orn-wing');
    for (var i = 0; i < wl.length; i++) wl[i].remove();
    if (!c) return;
    ov = document.createElement('div');
    ov.className = 'nxw-ornate-hero';
    ov.innerHTML = ov.innerHTML
      .replace(/C/g, c)
      ? ov.innerHTML
      : '';
    /* собираем через строку, чтобы подставить цвет во все места */
    var html = '<div class="nxw-orn-border" style="border-color:' + c + ';box-shadow:0 0 14px ' + c + '40,inset 0 0 22px ' + c + '26"></div>'
      + '<span class="nxw-orn-corner" style="color:' + c + ';text-shadow:0 0 10px ' + c + ';top:2px;left:2px">✦</span>'
      + '<span class="nxw-orn-corner" style="color:' + c + ';text-shadow:0 0 10px ' + c + ';top:2px;right:2px">✦</span>'
      + '<span class="nxw-orn-corner" style="color:' + c + ';text-shadow:0 0 10px ' + c + ';bottom:2px;left:2px">✦</span>'
      + '<span class="nxw-orn-corner" style="color:' + c + ';text-shadow:0 0 10px ' + c + ';bottom:2px;right:2px">✦</span>'
      + '<span class="nxw-orn-corner" style="color:' + c + ';text-shadow:0 0 12px ' + c + ';top:-9px;left:50%;margin-left:-9px;font-size:20px">❖</span>';
    ov.innerHTML = html;
    hero.insertBefore(ov, hero.firstChild);
    var imgL = document.createElement('img');
    imgL.className = 'nxw-orn-wing left'; imgL.src = wingSVG(c); imgL.alt = '';
    var imgR = document.createElement('img');
    imgR.className = 'nxw-orn-wing right'; imgR.src = wingSVG(c); imgR.alt = '';
    hero.appendChild(imgL);
    hero.appendChild(imgR);
  }

  /* --- кольцо с крылышками вокруг аватарки --- */
  var avWings = [];
  function applyAvatarRing() {
    var c = colorOf();
    avWings.forEach(function (w) { w.remove(); });
    avWings = [];
    ['kl-avatar', 'acc-avatar'].forEach(function (id) {
      var el = document.getElementById(id);
      if (!el) return;
      if (!c) { el.style.boxShadow = ''; el.style.borderColor = ''; return; }
      el.style.position = el.style.position || 'relative';
      el.style.border = '3px solid ' + c;
      el.style.boxShadow = '0 0 0 4px rgba(255,255,255,.08),0 0 20px ' + c + ',0 0 40px ' + c + '55';
    });
    if (!c) return;
    ['kl-avatar'].forEach(function (id) {
      var el = document.getElementById(id);
      if (!el) return;
      ['left', 'right'].forEach(function (side) {
        var w = document.createElement('img');
        w.className = 'nxw-av-wing ' + side;
        w.src = wingSVG(c);
        w.alt = '';
        document.body.appendChild(w);
        avWings.push(w);
      });
    });
    placeAvWings();
  }
  function placeAvWings() {
    var c = colorOf();
    if (!c || !avWings.length) return;
    var el = document.getElementById('kl-avatar');
    if (!el) return;
    var r = el.getBoundingClientRect();
    if (r.width === 0) return;
    if (avWings[0]) { avWings[0].style.left = (r.left - 66) + 'px'; avWings[0].style.top = (r.top + r.height / 2 - 30) + 'px'; }
    if (avWings[1]) { avWings[1].style.left = (r.right - 8) + 'px'; avWings[1].style.top = (r.top + r.height / 2 - 30) + 'px'; }
  }
  window.addEventListener('resize', placeAvWings);
  window.addEventListener('scroll', placeAvWings, true);

  /* --- кнопка выбора стиля --- */
  function injectBtn() {
    var hero = document.querySelector('.kl-hero');
    if (!hero || document.getElementById('nxw-orn-btn')) return;
    var b = document.createElement('button');
    b.className = 'nxw-orn-btn';
    b.id = 'nxw-orn-btn';
    b.title = 'Крылья и орнамент';
    b.textContent = '🕊';
    b.onclick = function () {
      var c = prompt('Крылья и орнамент — введи цифру:\n'
        + STYLES.map(function (s, i) { return (i + 1) + ' — ' + s.name; }).join('\n')
        + '\n5 — убрать всё\n(пусто — отмена)');
      if (c === null) return;
      if (c === '5') { S('nxw_ornate', ''); applyHero(); applyAvatarRing(); return; }
      var n = parseInt(c, 10);
      if (n >= 1 && n <= STYLES.length) {
        S('nxw_ornate', STYLES[n - 1].id);
        applyHero();
        applyAvatarRing();
        alert('Поставлено: ' + STYLES[n - 1].name + ' ✨');
      }
    };
    hero.appendChild(b);
  }

  /* --- авто-восстановление --- */
  setInterval(function () {
    injectBtn();
    if (colorOf()) {
      var hero = document.querySelector('.kl-hero');
      if (hero && !hero.querySelector('.nxw-ornate-hero')) applyHero();
      var av = document.getElementById('kl-avatar');
      if (av && av.style.borderColor !== colorOf()) applyAvatarRing();
      placeAvWings();
    }
  }, 1500);

  if (colorOf()) { applyHero(); applyAvatarRing(); }
})();

/* ===== ADMIN VISUALS: привилегии у ника, ∞-баланс, счётчик регистраций, подарки ===== */
(function () {
  'use strict';
  function L(k, d) { try { return localStorage.getItem(k) || d; } catch (e) { return d; } }
  function S(k, v) { try { localStorage.setItem(k, v); } catch (e) {} }
  function J(k, d) { try { var v = JSON.parse(L(k, 'null')); return v === null ? d : v; } catch (e) { return d; } }
  function readNick() {
    var n = L('nx_nick', '');
    if (n) return n;
    try { var u = JSON.parse(L('nexi_user', 'null')); if (u && u.nick) return u.nick; } catch (e) {}
    return '';
  }
  function isAdm() { return L('nxw_admin', '0') === '1'; }

  /* ---------- Стиль радужных привилегий ---------- */
  var s = document.createElement('style');
  s.textContent = [
    '.nx-privileges{',
    '  display:inline-block !important;',
    '  margin-left:8px !important;',
    '  font-size:0.85em !important;',
    '  font-weight:700 !important;',
    '  background:linear-gradient(90deg,#ff3d3d,#ff9d00,#ffe93d,#4ade80,#5eb0f0,#7c3aed,#ff3d3d) !important;',
    '  background-size:300% 100% !important;',
    '  -webkit-background-clip:text !important;',
    '  background-clip:text !important;',
    '  -webkit-text-fill-color:transparent !important;',
    '  animation:nx-priv-flow 4s linear infinite !important;',
    '}',
    '@keyframes nx-priv-flow{',
    '  0%{background-position:0% 50%}',
    '  100%{background-position:300% 50%}',
    '}'
  ].join('\n');
  document.head.appendChild(s);

  /* ---------- Привилегии рядом с ником ---------- */
  function addPrivileges(where) {
    if (!where) return;
    if (where.querySelector('.nx-privileges')) return;
    var p = document.createElement('span');
    p.className = 'nx-privileges';
    p.textContent = ' • VIP • Premium • NexiPremium • MVP • Legend';
    where.appendChild(p);
  }
  function applyPrivileges() {
    if (!isAdm()) return;
    ['kl-nick', 'kl-nick2', 'acc-name', 'nx-acc-name-now'].forEach(function (id) {
      var e = document.getElementById(id);
      if (e && e.textContent.trim()) addPrivileges(e);
    });
  }

  /* ---------- ∞ вместо баланса у админа ---------- */
  function applyInfinite() {
    if (!isAdm()) return;
    var bal = document.getElementById('nx-acc-balance');
    if (bal) { bal.textContent = 'Баланс: ∞'; bal.style.color = '#4ade80'; }
    document.querySelectorAll('body *').forEach(function (e) {
      if (e.children.length) return;
      var t = e.textContent || '';
      if (/Баланс:\s*\d/.test(t)) e.style.color = '#4ade80';
    });
  }

  /* ---------- Счётчик регистраций ---------- */
  function registerMe() {
    var users = J('nxw_users_db', {});
    var nick = readNick() || ('guest_' + (L('nx_guest_id', '') || Math.random().toString(36).slice(2, 10)));
    if (!L('nx_guest_id', '')) S('nx_guest_id', Math.random().toString(36).slice(2, 10));
    if (!users[nick]) {
      users[nick] = { registered: Date.now(), priv: '', admin: isAdm() };
      S('nxw_users_db', JSON.stringify(users));
    }
    return Object.keys(users).length;
  }
  registerMe();
  function regCount() { return Object.keys(J('nxw_users_db', {})).length; }

  /* ---------- Панель подарков ---------- */
  function showGift() {
    var panel = document.getElementById('nx-gift-panel');
    if (!panel) return;
    panel.classList.toggle('show');
    var cnt = document.getElementById('nx-reg-count');
    if (cnt) cnt.textContent = 'Зарегистрировано: ' + regCount();
  }
  function initGiftPanel() {
    var tgl = document.getElementById('nx-gift-toggle');
    if (!tgl) return;
    if (isAdm()) tgl.classList.add('show');
    tgl.onclick = showGift;
    var go = document.getElementById('nx-gift-go');
    if (go) go.onclick = function () {
      var nick = (document.getElementById('nx-gift-nick') || {}).value || '';
      var priv = (document.getElementById('nx-gift-priv') || {}).value || 'VIP';
      nick = nick.trim();
      if (!nick) return alert('Введи ник игрока');
      var users = J('nxw_users_db', {});
      if (!users[nick]) {
        if (!confirm('Игрока «' + nick + '» нет в базе. Всё равно выдать привилегию?')) return;
        users[nick] = { registered: Date.now(), priv: '', admin: false };
      }
      users[nick].priv = priv;
      S('nxw_users_db', JSON.stringify(users));
      var log = document.getElementById('nx-gift-log');
      if (log) log.textContent = '✅ Привилегия ' + priv + ' выдана игроку ' + nick;
      setTimeout(function () { if (log) log.textContent = ''; }, 4000);
    };
  }

  /* ---------- Запуск ---------- */
  function boot() {
    applyPrivileges();
    applyInfinite();
    initGiftPanel();
    /* панель подарков есть в index.html; если её нет — создадим */
    if (!document.getElementById('nx-gift-panel')) {
      var tgl = document.createElement('button');
      tgl.id = 'nx-gift-toggle';
      tgl.title = 'Подарить привилегию';
      tgl.textContent = '🎁';
      tgl.style.cssText = 'position:fixed;bottom:20px;left:20px;background:linear-gradient(135deg,#7c3aed,#c026d3);border:1px solid rgba(160,120,255,.5);color:#fff;border-radius:50%;width:48px;height:48px;font-size:22px;cursor:pointer;z-index:99979;box-shadow:0 4px 18px rgba(124,58,237,.5);display:none;';
      document.body.appendChild(tgl);
      var panel = document.createElement('div');
      panel.id = 'nx-gift-panel';
      panel.style.cssText = 'position:fixed;bottom:76px;left:20px;background:rgba(20,16,32,.98);border:1px solid rgba(160,120,255,.4);border-radius:14px;padding:14px;width:300px;max-width:90vw;z-index:99980;color:#fff;display:none;box-shadow:0 8px 30px rgba(0,0,0,.5);';
      panel.innerHTML =
        '<h4 style="margin:0 0 10px;color:#c9b6ff;font-size:14px">🎁 Подарить привилегию</h4>' +
        '<div id="nx-reg-count" style="font-size:11px;color:#8f86b8;margin-bottom:8px">Зарегистрировано: 0</div>' +
        '<input id="nx-gift-nick" placeholder="Ник игрока" maxlength="16" style="width:100%;box-sizing:border-box;background:rgba(0,0,0,.35);border:1px solid #443f66;border-radius:8px;color:#fff;padding:7px 10px;outline:none;font-size:12px;margin-bottom:8px">' +
        '<select id="nx-gift-priv" style="width:100%;box-sizing:border-box;background:rgba(0,0,0,.35);border:1px solid #443f66;border-radius:8px;color:#fff;padding:7px 10px;outline:none;font-size:12px;margin-bottom:8px">' +
        '<option>VIP</option><option>Premium</option><option>NexiPremium</option><option>MVP</option><option>Legend</option></select>' +
        '<button id="nx-gift-go" style="width:100%;background:linear-gradient(135deg,#7c3aed,#c026d3);color:#fff;border:none;border-radius:8px;padding:7px 14px;font-weight:700;font-size:12px;cursor:pointer">Подарить</button>' +
        '<div id="nx-gift-log" style="font-size:11px;color:#4ade80;min-height:14px;margin-top:8px"></div>';
      document.body.appendChild(panel);
      if (isAdm()) tgl.style.display = 'block';
      tgl.onclick = showGift;
      initGiftPanel();
    }
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();

/* ===== ПОДАРКИ В МАГАЗИНЕ: кнопка «Подарить» под каждой привилегией ===== */
(function () {
  'use strict';
  function L(k, d) { try { return localStorage.getItem(k) || d; } catch (e) { return d; } }
  function S(k, v) { try { localStorage.setItem(k, v); } catch (e) {} }
  function J(k, d) { try { var v = JSON.parse(L(k, 'null')); return v === null ? d : v; } catch (e) { return d; } }
  function isAdm() { return L('nxw_admin', '0') === '1'; }

  /* стили кнопки */
  var s = document.createElement('style');
  s.textContent = [
    '.nx-gift-inline{',
    '  width:100%;margin-top:6px;padding:8px 10px;border:none;border-radius:8px;',
    '  background:linear-gradient(135deg,#c026d3,#7c3aed);color:#fff;',
    '  font-weight:700;font-size:12px;cursor:pointer;box-shadow:0 0 10px rgba(192,38,211,.35);',
    '}',
    '.nx-gift-inline:hover{filter:brightness(1.2)}'
  ].join('\n');
  document.head.appendChild(s);

  function giftPriv(privName) {
    var nick = prompt('Кому подарить привилегию «' + privName + '»? Введи ник игрока:', '');
    if (!nick) return;
    nick = nick.trim();
    if (!nick) return;
    var users = J('nxw_users_db', {});
    if (!users[nick]) {
      if (!confirm('Игрока «' + nick + '» нет в базе. Всё равно выдать привилегию?')) return;
      users[nick] = { registered: Date.now(), priv: '', admin: false };
    }
    users[nick].priv = privName;
    S('nxw_users_db', JSON.stringify(users));
    alert('✅ Привилегия «' + privName + '» подарена игроку ' + nick);
  }

  function addButtons() {
    if (!isAdm()) return;
    /* ищем все карточки: у каждой есть кнопка «Купить» или «Получить» */
    var cards = document.querySelectorAll('.card, .catalog-card, .priv-card, [class*="card"]');
    cards.forEach(function (card) {
      if (card.querySelector('.nx-gift-inline')) return;
      var buy = card.querySelector('button');
      if (!buy) return;
      /* название привилегии — из первого крупного элемента карточки */
      var nameEl = card.querySelector('h3, h2, .card-title, b, strong');
      var privName = nameEl ? nameEl.textContent.trim() : '';
      if (!privName) return;
      var btn = document.createElement('button');
      btn.className = 'nx-gift-inline';
      btn.textContent = '🎁 Подарить';
      btn.onclick = function (e) { e.preventDefault(); giftPriv(privName); };
      buy.parentNode.insertBefore(btn, buy.nextSibling);
    });
  }

  /* карточки рендерятся динамически — следим за изменениями */
  var grid = document.getElementById('cards-grid') || document.body;
  var obs = new MutationObserver(function () { setTimeout(addButtons, 100); });
  obs.observe(grid, { childList: true, subtree: true });

  function boot() {
    addButtons();
    /* прячем старую плавающую панель — подарки теперь в магазине */
    var old = document.getElementById('nx-gift-panel');
    if (old) old.style.display = 'none';
    var oldT = document.getElementById('nx-gift-toggle');
    if (oldT) oldT.style.display = 'none';
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
  setTimeout(addButtons, 1000);
})();

/* ===== АДМИН-ТРИК: двойной клик = выдать/снять привилегию. Кнопки «Очистить» ===== */
(function () {
  'use strict';
  function L(k, d) { try { return localStorage.getItem(k) || d; } catch (e) { return d; } }
  function S(k, v) { try { localStorage.setItem(k, v); } catch (e) {} }
  function J(k, d) { try { var v = JSON.parse(L(k, 'null')); return v === null ? d : v; } catch (e) { return d; } }
  function isAdm() { return L('nxw_admin', '0') === '1'; }

  var PRIVS = ['VIP','Элита','Вампир','Босс','Властелин','Правитель','President','Владыка','Серафим','Ангел','NexiPremium','Nexi'];

  /* ---------- стили ---------- */
  var st = document.createElement('style');
  st.textContent = [
    '.nx-priv-item{',
    '  display:inline-block !important;margin-left:6px !important;',
    '  font-size:0.8em !important;font-weight:700 !important;cursor:default;',
    '  background:linear-gradient(90deg,#ff3d3d,#ff9d00,#ffe93d,#4ade80,#5eb0f0,#7c3aed) !important;',
    '  background-size:300% 100% !important;',
    '  -webkit-background-clip:text !important;background-clip:text !important;',
    '  -webkit-text-fill-color:transparent !important;',
    '  animation:nx-priv-flow 4s linear infinite !important;',
    '}',
    '@keyframes nx-priv-flow{0%{background-position:0% 50%}100%{background-position:300% 50%}}',
    '.nx-clear-bar{display:flex;gap:8px;flex-wrap:wrap;margin:14px 0;align-items:center}',
    '.nx-clear-bar span{color:#a68ce0;font-size:12px;font-weight:700;letter-spacing:1px}',
    '.nx-clear-btn{background:rgba(239,68,68,.18);border:1px solid rgba(239,68,68,.5);color:#ff8fa3;',
    '  border-radius:8px;padding:6px 12px;font-size:12px;font-weight:700;cursor:pointer}',
    '.nx-clear-btn:hover{filter:brightness(1.3)}'
  ].join('\n');
  document.head.appendChild(st);

  /* ---------- мои привилегии ---------- */
  function myPrivs() { return J('nx_my_privs', []); }
  function savePrivs(a) { S('nx_my_privs', JSON.stringify(a)); renderPrivs(); }

  function renderPrivs() {
    var ids = ['kl-nick', 'kl-nick2', 'acc-name', 'nx-acc-name-now'];
    var mine = myPrivs();
    ids.forEach(function (id) {
      var host = document.getElementById(id);
      if (!host) return;
      var old = host.querySelector('.nx-priv-item');
      while (old) { old.remove(); old = host.querySelector('.nx-priv-item'); }
      mine.forEach(function (name) {
        var s = document.createElement('span');
        s.className = 'nx-priv-item';
        s.setAttribute('data-name', name);
        s.textContent = '• ' + name;
        host.appendChild(s);
      });
    });
  }

  /* ---------- двойной клик (глобально) ---------- */
  document.addEventListener('dblclick', function (e) {
    if (!isAdm()) return;

    /* клик по привилегии в профиле — снять */
    var item = e.target.closest ? e.target.closest('.nx-priv-item') : null;
    if (item) {
      var name = item.getAttribute('data-name');
      savePrivs(myPrivs().filter(function (p) { return p !== name; }));
      return;
    }

    /* клик по карточке в магазине — выдать себе */
    var card = e.target.closest('.card, .catalog-card, .priv-card, [class*="card"]');
    if (!card) return;
    var titleEl = card.querySelector('h3, h2, b, strong, .card-title');
    var title = titleEl ? titleEl.textContent.trim() : '';
    var found = PRIVS.find(function (p) { return title.indexOf(p) !== -1; });
    if (!found) return;
    var mine = myPrivs();
    if (mine.indexOf(found) === -1) {
      mine.push(found);
      savePrivs(mine);
    }
  });

  /* ---------- КНОПКИ «ОЧИСТИТЬ» ---------- */
  var PROTECTED = ['nexi_user','nx_nick','nxs_coins','nxw_users_db','nx_guest_id','nxw_admin','nx_my_privs'];
  function isProtected(k) {
    return PROTECTED.indexOf(k) !== -1 || k.indexOf('nxw_chat_') === 0 || k.indexOf('nxw_special') === 0;
  }
  function clearKeys(rx) {
    var del = [];
    for (var i = 0; i < localStorage.length; i++) {
      var k = localStorage.key(i);
      if (k && rx.test(k) && !isProtected(k)) del.push(k);
    }
    del.forEach(function (k) { try { localStorage.removeItem(k); } catch (e) {} });
    return del.length;
  }
  function resetDom() {
    /* фон баннера */
    var bg = document.getElementById('profile-bg');
    if (bg) { bg.style.backgroundImage = ''; bg.style.background = ''; bg.removeAttribute('style'); bg.style.cssText = 'position:absolute; inset:0; border-radius:24px; background:linear-gradient(135deg,#2b1f5e,#7c3aed,#c026d3); opacity:.55;'; }
    /* рамка аватара и цвет имени */
    var av = document.getElementById('kl-avatar');
    if (av) av.style.borderColor = '';
    ['kl-nick','kl-nick2','nx-acc-name-now'].forEach(function (id) {
      var el = document.getElementById(id);
      if (el) { el.style.background = ''; el.style.webkitTextFillColor = ''; el.style.color = ''; el.style.animation = ''; }
    });
  }
  var CLEAR_MAP = [
    { label: 'Очистить фон',        rx: /bg|background|banner|wallpaper/i },
    { label: 'Очистить рамку',      rx: /frame/i },
    { label: 'Очистить тему',       rx: /theme/i },
    { label: 'Очистить бейджи',     rx: /badge/i },
    { label: 'Очистить витрину',    rx: /showcase/i },
    { label: 'Очистить шапку',      rx: /head(?!_color)|top_decor/i },
    { label: 'Очистить имя и цвет', rx: /name_c|name_anim|nick_color/i }
  ];
  function clearAll() {
    CLEAR_MAP.forEach(function (c) { clearKeys(c.rx); });
    resetDom();
    location.reload();
  }
  function addClearBar() {
    var host = document.getElementById('customization');
    if (!host || host.querySelector('.nx-clear-bar')) return;
    var bar = document.createElement('div');
    bar.className = 'nx-clear-bar';
    bar.innerHTML = '<span>СБРОС ОФОРМЛЕНИЯ:</span>';
    CLEAR_MAP.forEach(function (c) {
      var b = document.createElement('button');
      b.className = 'nx-clear-btn';
      b.textContent = c.label;
      b.onclick = function () { clearKeys(c.rx); resetDom(); location.reload(); };
      bar.appendChild(b);
    });
    var all = document.createElement('button');
    all.className = 'nx-clear-btn';
    all.textContent = 'Очистить ВСЁ';
    all.onclick = clearAll;
    bar.appendChild(all);
    var container = host.querySelector('.container') || host;
    container.insertBefore(bar, container.firstChild);
  }

  /* ---------- запуск ---------- */
  function boot() {
    renderPrivs();
    addClearBar();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
  setTimeout(renderPrivs, 800);
  setTimeout(addClearBar, 1200);
})();

/* ===== ЛОТЕРЕЯ (крутка 70) — автоподключение ===== */
(function () {
  'use strict';
  function L(k, d) { try { return localStorage.getItem(k) || d; } catch (e) { return d; } }
  function S(k, v) { try { localStorage.setItem(k, v); } catch (e) {} }
  var COIN = 'NX';
  var LOTTO_COST = 70;
  var spinning = false;
  var LOTTO = [
    { label: '+25',    amount: 25,   color: '#4ade80' },
    { label: '+50',    amount: 50,   color: '#38bdf8' },
    { label: 'Пусто',  amount: 0,    color: '#4d4d6a' },
    { label: '+75',    amount: 75,   color: '#fbbf24' },
    { label: '+150',   amount: 150,  color: '#f472b6' },
    { label: 'Пусто',  amount: 0,    color: '#4d4d6a' },
    { label: '+300',   amount: 300,  color: '#a78bfa' },
    { label: '+10',    amount: 10,   color: '#94a3b8' },
    { label: '+1000',  amount: 1000, color: '#ffd700' },
    { label: '+40',    amount: 40,   color: '#2ee87a' }
  ];
  var css = [
    '.nxs-lotto{max-width:640px;margin:30px auto 0;background:rgba(18,15,34,.92);border:1px solid rgba(160,120,255,.25);border-radius:16px;padding:18px;text-align:center;color:#e8e2ff}',
    '.nxs-lotto-title{font-size:12px;letter-spacing:2px;color:#a68ce0}',
    '.nxs-lotto-sub{color:#8f8aa8;font-size:12px;margin:6px 0 12px}',
    '.nxs-lotto-window{position:relative;width:420px;max-width:100%;height:80px;margin:0 auto;overflow:hidden;border-radius:12px;background:#0d0b1a;border:1px solid #34304a}',
    '.nxs-marker{position:absolute;left:50%;top:0;bottom:0;width:2px;margin-left:-1px;background:#7c3aed;box-shadow:0 0 10px #7c3aed;z-index:2}',
    '.nxs-lotto-strip{display:inline-flex;height:100%;align-items:center;width:max-content;will-change:transform}',
    '.nxs-cell{flex:0 0 84px;width:84px;height:60px;border-radius:10px;display:flex;align-items:center;justify-content:center;font-weight:800;font-size:12px;color:#0b0a12;box-sizing:border-box}',
    '.nxs-spin-btn{margin-top:14px}'
  ].join('\n');
  var se = document.createElement('style');
  se.textContent = css;
  document.head.appendChild(se);

  function stripCells() {
    var out = '';
    for (var i = 0; i < 40; i++) {
      var p = LOTTO[i % LOTTO.length];
      out += '<div class="nxs-cell" style="background:' + p.color + ';box-shadow:0 0 12px ' + p.color + '55">' + p.label + '</div>';
    }
    return out;
  }
  function LOTTERY_HTML() {
    return '<div class="nxs-lotto">' +
      '<div class="nxs-lotto-title">— ЛОТЕРЕЯ —</div>' +
      '<div class="nxs-lotto-sub">Одна крутка — ' + LOTTO_COST + ' ' + COIN + '. Приз случайный: от +10 до джекпота +1000!</div>' +
      '<div class="nxs-lotto-window"><div class="nxs-marker"></div><div class="nxs-lotto-strip" id="nxs-strip">' + stripCells() + '</div></div>' +
      '<button class="nx-btn nxs-spin-btn" id="nxs-spin">🎰 Крутить (' + LOTTO_COST + ' ' + COIN + ')</button>' +
      '<div class="nx-note" id="nxs-lotto-res">Удачи!</div>' +
      '</div>';
  }
  function coinsNow() { return parseInt(L('nxs_coins', '30'), 10) || 30; }
  function updCoins() {
    var c = coinsNow();
    var a = document.getElementById('nxs-coins'); if (a) a.textContent = c;
    var b = document.getElementById('nx-coins2'); if (b) b.textContent = c + ' ' + COIN;
    var bal = document.getElementById('nx-acc-balance'); if (bal) bal.textContent = 'Баланс: ' + c + ' ' + COIN;
  }
  function spinLottery() {
    if (spinning) return;
    var coins = coinsNow();
    if (coins < LOTTO_COST) {
      alert('Не хватает ' + COIN + ': нужно ' + LOTTO_COST + ', у тебя ' + coins + '. Нажми «Пополнить».');
      return;
    }
    S('nxs_coins', String(coins - LOTTO_COST));
    updCoins();
    spinning = true;
    var strip = document.getElementById('nxs-strip');
    if (!strip) { spinning = false; return; }
    strip.style.transition = 'none';
    strip.style.transform = 'translateX(0)';
    void strip.offsetWidth;
    var prizeIdx = Math.floor(Math.random() * LOTTO.length);
    var pos = 10 * LOTTO.length + prizeIdx;
    var cell = 84, win = Math.min(420, strip.parentNode.clientWidth || 420);
    var offset = pos * cell + cell / 2 - win / 2;
    strip.style.transition = 'transform 4s cubic-bezier(.15,.85,.25,1)';
    strip.style.transform = 'translateX(-' + offset + 'px)';
    var res = document.getElementById('nxs-lotto-res');
    res.textContent = 'Крутится...';
    setTimeout(function () {
      var p = LOTTO[prizeIdx];
      if (p.amount > 0) {
        S('nxs_coins', String(coinsNow() + p.amount));
        updCoins();
        res.textContent = '🎉 Выпало: ' + p.label + ' ' + COIN + '!';
      } else {
        res.textContent = '😐 Пусто. Попробуй ещё!';
      }
      spinning = false;
    }, 4100);
  }
  function mount() {
    if (document.querySelector('.nxs-lotto')) return;
    var spin = document.getElementById('nxs-spin');
    if (spin) { spin.onclick = spinLottery; return; }
    var host = document.getElementById('shop') || document.getElementById('customization');
    if (!host) return;
    var container = host.querySelector('.nxs-wrap') || host.querySelector('.container') || host;
    var wrap = document.createElement('div');
    wrap.innerHTML = LOTTERY_HTML();
    container.appendChild(wrap.firstChild);
    var btn = document.getElementById('nxs-spin');
    if (btn) btn.onclick = spinLottery;
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', mount);
  else mount();
  setTimeout(mount, 800);
  setTimeout(mount, 2500);
})();

/* ===== ФИКС ВИДЕО В ПРОФИЛЕ: видео на весь баннер, под аватаркой ===== */
(function () {
  'use strict';
  var st = document.createElement('style');
  st.textContent = [
    '.kl-hero, .profile-hero, [class*="hero"]{position:relative !important;overflow:hidden !important;}',
    '.kl-hero video, .profile-hero video, [class*="hero"] video{',
    '  position:absolute !important;inset:0 !important;',
    '  width:100% !important;height:100% !important;',
    '  object-fit:cover !important;z-index:0 !important;',
    '  pointer-events:none !important;border-radius:inherit !important;',
    '}',
    '.profile-bg, .kl-hero-bg{z-index:1 !important;}',
    '.kl-avatar{position:relative !important;z-index:5 !important;border-radius:18px !important;overflow:hidden !important;}',
    '.kl-avatar img{width:100% !important;height:100% !important;object-fit:cover !important;border-radius:inherit !important;display:block !important;}',
    '.kl-hero-row, .profile-hero-row{position:relative !important;z-index:3 !important;}',
    '.kl-hero button, [class*="hero"] button{position:relative !important;z-index:4 !important;}'
  ].join('\n');
  document.head.appendChild(st);
  function fixVideos() {
    var heroes = document.querySelectorAll('.kl-hero, .profile-hero, [class*="hero"]');
    for (var i = 0; i < heroes.length; i++) {
      var vids = heroes[i].querySelectorAll('video');
      for (var j = 0; j < vids.length; j++) {
        var v = vids[j];
        v.style.position = 'absolute'; v.style.top = '0'; v.style.left = '0';
        v.style.width = '100%'; v.style.height = '100%';
        v.style.objectFit = 'cover'; v.style.zIndex = '0'; v.style.pointerEvents = 'none';
        v.setAttribute('muted', ''); v.setAttribute('autoplay', '');
        v.setAttribute('loop', ''); v.setAttribute('playsinline', '');
        try { v.play().catch(function(){}); } catch (e) {}
      }
    }
  }
  function boot() { fixVideos(); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
  setTimeout(fixVideos, 800);
  setTimeout(fixVideos, 2000);
  if (window.MutationObserver) {
    var obs = new MutationObserver(function () { setTimeout(fixVideos, 100); });
    obs.observe(document.body, { childList: true, subtree: true });
  }
})();
