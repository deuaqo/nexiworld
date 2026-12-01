/* ===== NEXIWORLD STORE 3.0 — магазин + аккаунт (NX) ===== */
(function () {
  'use strict';

  var RENAME_COST = 50; // цена смены имени (0 — если хочешь бесплатно)
  var COIN = 'NX';      // название твоей валюты — меняется тут и подхватывается везде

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
    ['kl-nick', 'kl-nick2', 'acc-name'].forEach(function (id) {
      var e = document.getElementById(id);
      if (e) e.textContent = n;
    });
    var s = document.getElementById('acc-status');
    if (s && s.textContent.indexOf('не выполнен') >= 0) s.textContent = 'вход выполнен';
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

  /* ---------- ТОВАРЫ ---------- */
  var DATA = {
    bg: [
      { id: 'bg-cosmos',   name: 'Космос',           price: 30,  css: 'linear-gradient(135deg,#0f0c29,#302b63,#24243e)' },
      { id: 'bg-void',     name: 'Чёрная дыра',      price: 60,  css: 'radial-gradient(circle at 50% 50%,#1a1030,#000)' },
      { id: 'bg-nebula',   name: 'Туманность',       price: 45,  css: 'linear-gradient(135deg,#3a1c71,#d76d77,#ffaf7b)' },
      { id: 'bg-fiolet',   name: 'Фиолет NexiWorld', price: 25,  css: 'linear-gradient(135deg,#2b1f5e,#7c3aed,#c026d3)' },
      { id: 'bg-night',    name: 'Ночной город',     price: 35,  css: 'linear-gradient(135deg,#0f2027,#203a43,#2c5364)' },
      { id: 'bg-neon',     name: 'Неон',             price: 40,  css: 'linear-gradient(135deg,#ff00c8,#00fff7)' },
      { id: 'bg-sunset',   name: 'Закат',            price: 20,  css: 'linear-gradient(135deg,#f09819,#edde5d)' },
      { id: 'bg-dawn',     name: 'Рассвет',          price: 20,  css: 'linear-gradient(135deg,#ee9ca7,#ffdde1)' },
      { id: 'bg-ocean',    name: 'Океан',            price: 20,  css: 'linear-gradient(135deg,#00c6ff,#0072ff)' },
      { id: 'bg-abyss',    name: 'Глубина',          price: 35,  css: 'linear-gradient(135deg,#000428,#004e92)' },
      { id: 'bg-fire',     name: 'Огонь',            price: 40,  css: 'linear-gradient(135deg,#ff512f,#dd2476)' },
      { id: 'bg-lava',     name: 'Лава',             price: 45,  css: 'linear-gradient(135deg,#3c1053,#ad5389,#f7971e)' },
      { id: 'bg-ice',      name: 'Лёд',              price: 20,  css: 'linear-gradient(135deg,#8ae6ff,#ffffff)' },
      { id: 'bg-forest',   name: 'Тёмный лес',       price: 30,  css: 'linear-gradient(135deg,#134e2a,#0b2e18)' },
      { id: 'bg-emerald',  name: 'Изумруд',          price: 35,  css: 'linear-gradient(135deg,#0f9b8e,#134e5e)' },
      { id: 'bg-gold',     name: 'Золото',           price: 50,  css: 'linear-gradient(135deg,#d4a017,#f1e5ac)' },
      { id: 'bg-rose',     name: 'Пыльная роза',     price: 25,  css: 'linear-gradient(135deg,#dcb6c0,#b98f9d)' },
      { id: 'bg-mocha',    name: 'Мокко',            price: 25,  css: 'linear-gradient(135deg,#3b2f28,#8a6a4f)' },
      { id: 'bg-cranbery', name: 'Клюквенный вечер', price: 25,  css: 'linear-gradient(135deg,#5a1f2e,#c05a70)' },
      { id: 'bg-denim',    name: 'Деним',            price: 25,  css: 'linear-gradient(135deg,#2a4d6e,#1a3348)' },
      { id: 'bg-cyber',    name: 'Киберпанк',        price: 40,  css: 'linear-gradient(135deg,#ff00cc,#333366)' },
      { id: 'bg-galaxy',   name: 'Галактика',        price: 55,  css: 'linear-gradient(135deg,#1b1b3a,#693668,#a26ea1)' },
      { id: 'bg-tundra',   name: 'Тундра',           price: 25,  css: 'linear-gradient(135deg,#a0c4ff,#48426d)' },
      { id: 'bg-mist',     name: 'Утренний туман',   price: 20,  css: 'linear-gradient(135deg,#cfd9df,#e2ebf0)' },
      { id: 'bg-sakura',   name: 'Сакура',           price: 30,  css: 'linear-gradient(135deg,#ffdde1,#ee9ca7)' },
      { id: 'bg-lavender', name: 'Лаванда',          price: 30,  css: 'linear-gradient(135deg,#6a5acd,#2f2a52)' },
      { id: 'bg-mint',     name: 'Мята',             price: 20,  css: 'linear-gradient(135deg,#43e97b,#38f9d7)' },
      { id: 'bg-steel',    name: 'Сталь',            price: 35,  css: 'linear-gradient(135deg,#3d4752,#1d2329)' },
      { id: 'bg-coral',    name: 'Коралл',           price: 30,  css: 'linear-gradient(135deg,#ff9a8b,#ff6a88)' },
      { id: 'bg-aurora',   name: 'Северное сияние',  price: 55,  css: 'linear-gradient(135deg,#00c9ff,#92fe9d,#00c9ff)' },
      { id: 'bg-magma',    name: 'Магма',            price: 45,  css: 'linear-gradient(135deg,#1a0000,#8b0000,#ff4500)' },
      { id: 'bg-toxic',    name: 'Токсик',           price: 40,  css: 'linear-gradient(135deg,#0f0f0f,#7dff2e)' },
      { id: 'bg-amethyst', name: 'Аметист',          price: 35,  css: 'linear-gradient(135deg,#9d50bb,#6e48aa)' },
      { id: 'bg-taiga',    name: 'Тайга',            price: 30,  css: 'linear-gradient(135deg,#0b3d2e,#04150f)' },
      { id: 'bg-desert',   name: 'Пустыня',          price: 25,  css: 'linear-gradient(135deg,#e6b980,#eacda3)' },
      { id: 'bg-bamboo',   name: 'Бамбук',           price: 25,  css: 'linear-gradient(135deg,#365938,#98c278)' },
      { id: 'bg-vinyl',    name: 'Винил',            price: 35,  css: 'linear-gradient(135deg,#141414,#4b1eae)' },
      { id: 'bg-candy',    name: 'Карамель',         price: 25,  css: 'linear-gradient(135deg,#fbc2eb,#a6c1ee)' },
      { id: 'bg-choco',    name: 'Шоколад',          price: 25,  css: 'linear-gradient(135deg,#5b3a29,#2c1a12)' },
      { id: 'bg-coffee',   name: 'Эспрессо',         price: 25,  css: 'linear-gradient(135deg,#2b1d14,#6f4e37)' },
      { id: 'bg-mercury',  name: 'Ртуть',            price: 45,  css: 'linear-gradient(135deg,#636e72,#b2bec3)' },
      { id: 'bg-blood',    name: 'Кровавая луна',    price: 55,  css: 'linear-gradient(135deg,#2c0b0b,#a93226,#511616)' },
      { id: 'bg-electro',  name: 'Электро',          price: 45,  css: 'linear-gradient(135deg,#141e30,#f9d423)' },
      { id: 'bg-aqua',     name: 'Аквамарин',        price: 30,  css: 'linear-gradient(135deg,#00b4db,#0083b0)' },
      { id: 'bg-grape',    name: 'Виноград',         price: 30,  css: 'linear-gradient(135deg,#5f2c82,#49a09d)' },
      { id: 'bg-honey',    name: 'Мёд',              price: 25,  css: 'linear-gradient(135deg,#f7971e,#ffd200)' },
      { id: 'bg-smoke',    name: 'Дым',              price: 25,  css: 'linear-gradient(135deg,#485563,#29323c)' },
      { id: 'bg-midnight', name: 'Полночь',          price: 40,  css: 'linear-gradient(135deg,#232526,#414345)' },
      { id: 'bg-prism',    name: 'Призма',           price: 60,  css: 'linear-gradient(135deg,#ff0080,#ff8c00,#40e0d0)' },
      { id: 'bg-glacier',  name: 'Ледник',           price: 40,  css: 'linear-gradient(135deg,#4568dc,#b06ab3)' }
    ],
    frames: [
      { id: 'fr-none',       name: 'Без рамки',            price: 0,   border: 'none',              glow: '' },
      { id: 'fr-phoenix',    name: 'Феникс',               price: 400, border: '5px solid #ff7a1a', glow: '0 0 18px #ff7a1a' },
      { id: 'fr-sky',        name: 'Небесное сияние',      price: 350, border: '5px solid #4da3ff', glow: '0 0 18px #4da3ff' },
      { id: 'fr-aura',       name: 'Незримая аура',        price: 300, border: '5px solid #9a96b5', glow: '0 0 14px #9a96b5' },
      { id: 'fr-crimson',    name: 'Королевский багрянец', price: 275, border: '5px solid #c1123f', glow: '0 0 18px #c1123f' },
      { id: 'fr-toxic',      name: 'Токсичный всплеск',    price: 250, border: '5px solid #7dff2e', glow: '0 0 18px #7dff2e' },
      { id: 'fr-pearl',      name: 'Жемчужное сияние',     price: 225, border: '5px solid #ffd9f0', glow: '0 0 14px #ffd9f0' },
      { id: 'fr-violet',     name: 'Фиолет NexiWorld',     price: 150, border: '5px solid #7c3aed', glow: '0 0 16px #7c3aed' },
      { id: 'fr-lava',       name: 'Поток лавы',           price: 150, border: '5px solid #ff3d00', glow: '0 0 16px #ff3d00' },
      { id: 'fr-ice',        name: 'Ледяная грань',        price: 180, border: '5px solid #9be7ff', glow: '0 0 16px #9be7ff' },
      { id: 'fr-gold',       name: 'Золото клана',         price: 500, border: '5px solid #ffd700', glow: '0 0 20px #ffd700' },
      { id: 'fr-goldglow',   name: 'Золотое сияние',       price: 100, border: '5px solid #ffcc4d', glow: '0 0 14px #ffcc4d' },
      { id: 'fr-sakura',     name: 'Сакура',               price: 125, border: '5px solid #ff8fb1', glow: '0 0 14px #ff8fb1' },
      { id: 'fr-icecrystal', name: 'Ледяной кристалл',     price: 125, border: '5px solid #7fe3ff', glow: '0 0 14px #7fe3ff' },
      { id: 'fr-lazuli',     name: 'Лазуритовое течение',  price: 100, border: '5px solid #2a6dff', glow: '0 0 14px #2a6dff' },
      { id: 'fr-night',      name: 'Ночной контур',        price: 150, border: '5px solid #3b3bff', glow: '0 0 14px #3b3bff' },
      { id: 'fr-rainbow',    name: 'Радужный спектр',      price: 50,  border: '5px solid transparent', glow: '0 0 16px rgba(255,0,255,.6)', cssborder: 'linear-gradient(135deg,#ff0000,#ffa500,#ffff00,#00ff00,#00ffff,#0000ff,#ff00ff)' },
      { id: 'fr-amethyst',   name: 'Аметистовый скол',     price: 75,  border: '5px solid #9b5de5', glow: '0 0 14px #9b5de5' },
      { id: 'fr-emerald',    name: 'Изумрудный блеск',     price: 40,  border: '5px solid #2ee87a', glow: '0 0 14px #2ee87a' },
      { id: 'fr-redstone',   name: 'Редстун',              price: 50,  border: '5px solid #ff2a2a', glow: '0 0 14px #ff2a2a' },
      { id: 'fr-copper',     name: 'Медная патина',        price: 60,  border: '5px solid #c98f52', glow: '0 0 12px #c98f52' },
      { id: 'fr-steel',      name: 'Стальной блеск',       price: 30,  border: '5px solid #d7dde3', glow: '0 0 10px #d7dde3' },
      { id: 'fr-chroma',     name: 'Хром-программа',       price: 225, border: '5px solid transparent', glow: '0 0 16px rgba(240,171,252,.6)', cssborder: 'linear-gradient(135deg,#f0abfc,#7dd3fc)' },
      { id: 'fr-void',       name: 'Разлом пустоты',       price: 200, border: '5px solid #6c2bd9', glow: '0 0 18px #6c2bd9' },
      { id: 'fr-cherry',     name: 'Вишнёвая орбита',      price: 180, border: '5px solid #ff2e63', glow: '0 0 16px #ff2e63' },
      { id: 'fr-cyberwave',  name: 'CYBERWAVE',            price: 220, border: '5px solid #00e5ff', glow: '0 0 18px #00e5ff' },
      { id: 'fr-signal',     name: 'NO SIGNAL',            price: 190, border: '5px solid #8a2be2', glow: '0 0 16px #8a2be2' },
      { id: 'fr-netrunner',  name: 'NETRUNNER',            price: 210, border: '5px solid #38d24a', glow: '0 0 16px #38d24a' },
      { id: 'fr-blood',      name: 'Кровавая цепь',        price: 200, border: '5px solid #b31212', glow: '0 0 18px #b31212' },
      { id: 'fr-mint',       name: 'Мятный всплеск',       price: 45,  border: '5px solid #7dffb0', glow: '0 0 12px #7dffb0' }
    ],
    themes: [
      { id: 'th-mocha',    name: 'Мокко',            price: 35,  grad: 'linear-gradient(135deg,#3b2f28,#221a15)', colors: ['#5a4638', '#6b5545', '#efe6d8', '#f5efe3'] },
      { id: 'th-sage',     name: 'Шалфей',           price: 35,  grad: 'linear-gradient(135deg,#cfd8c4,#aebaa0)', colors: ['#8fa07e', '#b9c6a8', '#4c5a3e', '#2f3a26'] },
      { id: 'th-denim',    name: 'Деним',            price: 40,  grad: 'linear-gradient(135deg,#2a4d6e,#1a3348)', colors: ['#8fb6d9', '#a9c8e4', '#3c5a78', '#20364c'] },
      { id: 'th-rose',     name: 'Пыльная роза',     price: 40,  grad: 'linear-gradient(135deg,#dcb6c0,#b98f9d)', colors: ['#e6c7ce', '#f2dfe4', '#7a4d5c', '#4f2e3a'] },
      { id: 'th-olive',    name: 'Оливковый',        price: 35,  grad: 'linear-gradient(135deg,#5c6135,#33361d)', colors: ['#8a8f55', '#a5aa70', '#3f4326', '#262a15'] },
      { id: 'th-terra',    name: 'Терракота',        price: 35,  grad: 'linear-gradient(135deg,#8a4a35,#5c2e21)', colors: ['#c47a5e', '#d99a7c', '#6e3826', '#43200f'] },
      { id: 'th-lemon',    name: 'Лимонад',          price: 40,  grad: 'linear-gradient(135deg,#e8e86a,#c9d64a)', colors: ['#f2f28a', '#dce468', '#3f4a1e', '#2a3113'] },
      { id: 'th-cranbery', name: 'Клюквенный вечер', price: 40,  grad: 'linear-gradient(135deg,#5a1f2e,#2e0f18)', colors: ['#a04058', '#c05a70', '#5a1f2e', '#33101c'] },
      { id: 'th-nexus',    name: 'Nexus Violet',     price: 60,  grad: 'linear-gradient(135deg,#2b1f5e,#7c3aed,#c026d3)', colors: ['#7c3aed', '#a78bfa', '#f0abfc', '#2b1f5e'] },
      { id: 'th-midnight', name: 'Полночь',          price: 50,  grad: 'linear-gradient(135deg,#0f0c29,#302b63)', colors: ['#4b4b8f', '#2b2b6b', '#12123a', '#06061a'] },
      { id: 'th-steel',    name: 'Сталь',            price: 100, grad: 'linear-gradient(135deg,#3d4752,#1d2329)', colors: ['#9aa5b1', '#6b7784', '#3d4752', '#1d2329'] },
      { id: 'th-cosmos',   name: 'Космос',           price: 200, grad: 'linear-gradient(135deg,#1b1b3a,#693668)', colors: ['#a26ea1', '#693668', '#1b1b3a', '#0d0d1f'] },
      { id: 'th-golden',   name: 'Золотой час',      price: 250, grad: 'linear-gradient(135deg,#4a3520,#d4a017)', colors: ['#f1e5ac', '#d4a017', '#6e5220', '#3a2a10'] },
      { id: 'th-emerald',  name: 'Изумруд',          price: 230, grad: 'linear-gradient(135deg,#0f3d2e,#0b2e18)', colors: ['#2ee87a', '#134e2a', '#0b2e18', '#061509'] },
      { id: 'th-taiga',    name: 'Тайга',            price: 100, grad: 'linear-gradient(135deg,#0b3d2e,#04150f)', colors: ['#2f8f5b', '#1d6b41', '#0b3d2e', '#04150f'] },
      { id: 'th-coral',    name: 'Коралл',           price: 150, grad: 'linear-gradient(135deg,#5c1f2e,#c05a70)', colors: ['#ff9a8b', '#ff6a88', '#5c1f2e', '#331014'] },
      { id: 'th-ocean',    name: 'Глубокий океан',   price: 180, grad: 'linear-gradient(135deg,#021b35,#004e92)', colors: ['#7fd3ff', '#2a9df4', '#021b35', '#00101f'] },
      { id: 'th-desert',   name: 'Закат в пустыне',  price: 200, grad: 'linear-gradient(135deg,#3c1053,#ad5389)', colors: ['#eacda3', '#e6b980', '#8a5a44', '#4a2c1f'] },
      { id: 'th-lavender', name: 'Лаванда',          price: 240, grad: 'linear-gradient(135deg,#2f2a52,#6a5acd)', colors: ['#c7b8ff', '#9a86e8', '#4b3f8f', '#221d3d'] },
      { id: 'th-paper',    name: 'Бумага',           price: 275, grad: 'linear-gradient(135deg,#f5f0e6,#e3d9c6)', colors: ['#efe6d8', '#d9cdb6', '#a5977c', '#6e6350'] },
      { id: 'th-jade',     name: 'Нефрит',           price: 350, grad: 'linear-gradient(135deg,#0f3d2e,#2ee87a)', colors: ['#c9f2df', '#7dd8ab', '#2a8f5f', '#0f3d2e'] },
      { id: 'th-glacier',  name: 'Ледник',           price: 400, grad: 'linear-gradient(135deg,#dfeefc,#9fc5e8)', colors: ['#eaf6ff', '#bfe3ff', '#6db3e8', '#2a6da8'] },
      { id: 'th-cyber',    name: 'Кибер-волна',      price: 300, grad: 'linear-gradient(135deg,#0d0221,#ff2e63)', colors: ['#00e5ff', '#ff2e63', '#3b1a5e', '#0d0221'] },
      { id: 'th-ruby',     name: 'Рубин',            price: 220, grad: 'linear-gradient(135deg,#3d0b14,#c1123f)', colors: ['#ff8fa3', '#c1123f', '#5e0f22', '#2c0810'] },
      { id: 'th-amber',    name: 'Янтарный',         price: 180, grad: 'linear-gradient(135deg,#4a2c04,#e8a53f)', colors: ['#ffd98a', '#e8a53f', '#8a5f1c', '#40290b'] },
      { id: 'th-forest',   name: 'Тёмный лес',       price: 120, grad: 'linear-gradient(135deg,#0b2e18,#134e2a)', colors: ['#4fae6d', '#2f8f4f', '#134e2a', '#061509'] },
      { id: 'th-plum',     name: 'Сливовый',         price: 160, grad: 'linear-gradient(135deg,#2e1030,#7b2ff7)', colors: ['#d0a8f0', '#a866e8', '#5b2a80', '#2a1038'] },
      { id: 'th-ash',      name: 'Пепел',            price: 140, grad: 'linear-gradient(135deg,#2b2b2b,#4d4d4d)', colors: ['#b3b3b3', '#808080', '#4d4d4d', '#2b2b2b'] },
      { id: 'th-mint',     name: 'Мятный',           price: 130, grad: 'linear-gradient(135deg,#d4f5e4,#43e97b)', colors: ['#d4f5e4', '#7dffb0', '#2f8f5b', '#134e2a'] },
      { id: 'th-cocoa',    name: 'Какао',            price: 150, grad: 'linear-gradient(135deg,#2c1a12,#5b3a29)', colors: ['#d9a878', '#a0714b', '#5b3a29', '#2c1a12'] }
    ],
    badges: [
      { id: 'bd-cyber',  name: 'CYBERWAVE',    price: 25, bg: '#7b2ff7', color: '#f3e8ff' },
      { id: 'bd-tea',    name: 'ЧАЙНЫЙ АФК',   price: 15, bg: '#c98f2e', color: '#fff6df' },
      { id: 'bd-signal', name: 'NO SIGNAL',    price: 45, bg: '#5b2ee0', color: '#eae4ff' },
      { id: 'bd-rain',   name: 'ДОЖДЬ ВНУТРИ', price: 12, bg: '#2e6de0', color: '#e2eeff' },
      { id: 'bd-neon',   name: 'НЕОН',         price: 25, bg: '#00e5c7', color: '#04231f' },
      { id: 'bd-plaid',  name: 'ПЛЕДОВЫЙ',     price: 20, bg: '#a86b3c', color: '#fff2e2' },
      { id: 'bd-net',    name: 'NETRUNNER',    price: 30, bg: '#38d24a', color: '#06250b' },
      { id: 'bd-autumn', name: 'ЛИСТОПАД',     price: 15, bg: '#e8a53f', color: '#3a2404' },
      { id: 'bd-nx',     name: 'NEXIWORLD',    price: 60, bg: '#7c3aed', color: '#ffffff' },
      { id: 'bd-fire',   name: 'ОГНЕПЁР',      price: 35, bg: '#ff5722', color: '#fff' },
      { id: 'bd-frost',  name: 'МОРОЗНЫЙ',     price: 35, bg: '#4fc3f7', color: '#04222f' },
      { id: 'bd-void',   name: 'ПУСТОТА',      price: 50, bg: '#111111', color: '#9a8fd0' }
    ],
    showcase: [
      { id: 'sc-diamond', name: 'Алмаз',     price: 15, icon: '💎' },
      { id: 'sc-crown',   name: 'Корона',    price: 20, icon: '👑' },
      { id: 'sc-sword',   name: 'Меч',       price: 18, icon: '⚔️' },
      { id: 'sc-shield',  name: 'Щит',       price: 12, icon: '🛡' },
      { id: 'sc-bow',     name: 'Лук',       price: 14, icon: '🏹' },
      { id: 'sc-dragon',  name: 'Дракон',    price: 40, icon: '🐉' },
      { id: 'sc-uni',     name: 'Единорог',  price: 35, icon: '🦄' },
      { id: 'sc-orb',     name: 'Сфера',     price: 16, icon: '🔮' },
      { id: 'sc-book',    name: 'Книга',     price: 10, icon: '📖' },
      { id: 'sc-key',     name: 'Ключ',      price: 12, icon: '🗝' },
      { id: 'sc-cup',     name: 'Кубок',     price: 30, icon: '🏆' },
      { id: 'sc-clover',  name: 'Клевер',    price: 8,  icon: '🍀' },
      { id: 'sc-star',    name: 'Звезда',    price: 22, icon: '⭐' },
      { id: 'sc-moon',    name: 'Луна',      price: 28, icon: '🌙' }
    ],
    heads: [
      { id: 'hd-crown',  name: 'Корона',    price: 30, icon: '👑' },
      { id: 'hd-cap',    name: 'Кепка',     price: 15, icon: '🧢' },
      { id: 'hd-helm',   name: 'Шлем',      price: 20, icon: '⛑' },
      { id: 'hd-wiz',    name: 'Колпак',    price: 18, icon: '🎩' },
      { id: 'hd-grad',   name: 'Выпускной', price: 22, icon: '🎓' },
      { id: 'hd-santa',  name: 'Дед Мороз', price: 25, icon: '🎅' },
      { id: 'hd-pirate', name: 'Пират',     price: 28, icon: '🏴' },
      { id: 'hd-alien',  name: 'Пришелец',  price: 40, icon: '👽' }
    ]
  };

  /* ---------- ПЕРЕЛИВАЮЩИЕСЯ РАМКИ (+20) ---------- */
  var ANIM_FRAMES = [
    { id: 'fr-a-rainbow',  name: 'Радужный поток',    price: 150, border: '5px solid #ff0000', anim: 'nxw-a1',  colors: ['#ff0000', '#ffd700', '#7dff2e', '#00fff7', '#4da3ff', '#ff00ff'] },
    { id: 'fr-a-chrome',   name: 'Хром-пульс',        price: 120, border: '5px solid #f0abfc', anim: 'nxw-a2',  colors: ['#f0abfc', '#7dd3fc', '#f0abfc'] },
    { id: 'fr-a-aurora',   name: 'Аврора',            price: 180, border: '5px solid #00e5c7', anim: 'nxw-a3',  colors: ['#00e5c7', '#7dffb0', '#4da3ff', '#00e5c7'] },
    { id: 'fr-a-neon',     name: 'Неоновая волна',    price: 160, border: '5px solid #ff00c8', anim: 'nxw-a4',  colors: ['#ff00c8', '#00fff7', '#ff00c8'] },
    { id: 'fr-a-cyber',    name: 'Кибер-пульс',       price: 200, border: '5px solid #00e5ff', anim: 'nxw-a5',  colors: ['#00e5ff', '#ff2e63', '#00e5ff'] },
    { id: 'fr-a-cotton',   name: 'Сахарная вата',     price: 140, border: '5px solid #ff8fb1', anim: 'nxw-a6',  colors: ['#ff8fb1', '#a6c1ee', '#fbc2eb', '#ff8fb1'] },
    { id: 'fr-a-lava',     name: 'Лава-течение',      price: 170, border: '5px solid #ff3d00', anim: 'nxw-a7',  colors: ['#ff3d00', '#ffd200', '#ff3d00'] },
    { id: 'fr-a-icestorm', name: 'Ледяной шторм',     price: 150, border: '5px solid #9be7ff', anim: 'nxw-a8',  colors: ['#9be7ff', '#ffffff', '#8ae6ff', '#9be7ff'] },
    { id: 'fr-a-crimson',  name: 'Багровый пульс',    price: 190, border: '5px solid #c1123f', anim: 'nxw-a9',  colors: ['#c1123f', '#ff5e7a', '#c1123f'] },
    { id: 'fr-a-emerald',  name: 'Изумрудная рябь',   price: 160, border: '5px solid #2ee87a', anim: 'nxw-a10', colors: ['#2ee87a', '#7dffb0', '#2ee87a'] },
    { id: 'fr-a-electro',  name: 'Электро',           price: 180, border: '5px solid #f9d423', anim: 'nxw-a11', colors: ['#f9d423', '#ff00c8', '#f9d423'] },
    { id: 'fr-a-galaxy',   name: 'Галактика',         price: 220, border: '5px solid #a26ea1', anim: 'nxw-a12', colors: ['#a26ea1', '#4da3ff', '#1b1b3a', '#a26ea1'] },
    { id: 'fr-a-plasma',   name: 'Плазма',            price: 250, border: '5px solid #00fff7', anim: 'nxw-a13', colors: ['#00fff7', '#7c3aed', '#ff00c8', '#00fff7'] },
    { id: 'fr-a-solar',    name: 'Солнечный ритм',    price: 170, border: '5px solid #ffd700', anim: 'nxw-a14', colors: ['#ffd700', '#ff7a1a', '#ffd700'] },
    { id: 'fr-a-violet',   name: 'Фиолетовый дрейф',  price: 200, border: '5px solid #7c3aed', anim: 'nxw-a15', colors: ['#7c3aed', '#c026d3', '#a78bfa', '#7c3aed'] },
    { id: 'fr-a-copper',   name: 'Медный отблеск',    price: 140, border: '5px solid #c98f52', anim: 'nxw-a16', colors: ['#c98f52', '#f1e5ac', '#c98f52'] },
    { id: 'fr-a-toxic',    name: 'Токсичный дрейф',   price: 180, border: '5px solid #7dff2e', anim: 'nxw-a17', colors: ['#7dff2e', '#38d24a', '#7dffb0', '#7dff2e'] },
    { id: 'fr-a-night',    name: 'Ночной поток',      price: 190, border: '5px solid #3b3bff', anim: 'nxw-a18', colors: ['#3b3bff', '#8a2be2', '#111111', '#3b3bff'] },
    { id: 'fr-a-goldpulse',name: 'Золотой пульс',     price: 260, border: '5px solid #ffd700', anim: 'nxw-a19', colors: ['#ffd700', '#ffcc4d', '#d4a017', '#ffd700'] },
    { id: 'fr-a-snow',     name: 'Снежная дымка',     price: 150, border: '5px solid #eaf6ff', anim: 'nxw-a20', colors: ['#eaf6ff', '#bfe3ff', '#ffffff', '#eaf6ff'] }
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

  /* ---------- ЛОТЕРЕЯ ---------- */
  var LOTTO_COST = 20;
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
  var CSS2 = [
    '.nxs-lotto{max-width:640px;margin:30px auto 0;background:rgba(18,15,34,.92);border:1px solid rgba(160,120,255,.25);border-radius:16px;padding:18px;text-align:center;color:#e8e2ff}',
    '.nxs-lotto-title{font-size:12px;letter-spacing:2px;color:#a68ce0}',
    '.nxs-lotto-sub{color:#8f8aa8;font-size:12px;margin:6px 0 12px}',
    '.nxs-lotto-window{position:relative;width:420px;max-width:100%;height:80px;margin:0 auto;overflow:hidden;border-radius:12px;background:#0d0b1a;border:1px solid #34304a}',
    '.nxs-marker{position:absolute;left:50%;top:0;bottom:0;width:2px;margin-left:-1px;background:#7c3aed;box-shadow:0 0 10px #7c3aed;z-index:2}',
    '.nxs-lotto-strip{display:flex;height:100%;align-items:center;will-change:transform}',
    '.nxs-cell{flex:0 0 84px;height:60px;border-radius:10px;display:flex;align-items:center;justify-content:center;font-weight:800;font-size:12px;color:#0b0a12;box-sizing:border-box}',
    '.nxs-spin-btn{margin-top:14px}'
  ].join('\n');
  var se3 = document.createElement('style');
  se3.textContent = CSS2;
  document.head.appendChild(se3);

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
  function spinLottery() {
    if (spinning) return;
    if (coins < LOTTO_COST) { alert('Не хватает ' + COIN + ': нужно ' + LOTTO_COST + ', у тебя ' + coins + '. Нажми «Пополнить».'); return; }
    coins -= LOTTO_COST;
    S('nxs_coins', String(coins));
    updCoins();
    spinning = true;
    var strip = document.getElementById('nxs-strip');
    strip.style.transition = 'none';
    strip.style.transform = 'translateX(0)';
    void strip.offsetWidth;
    var prizeIdx = Math.floor(Math.random() * LOTTO.length);
    var pos = 10 * LOTTO.length + prizeIdx;
    var cell = 84, win = 420;
    var offset = pos * cell + cell / 2 - win / 2;
    strip.style.transition = 'transform 4s cubic-bezier(.15,.85,.25,1)';
    strip.style.transform = 'translateX(-' + offset + 'px)';
    var res = document.getElementById('nxs-lotto-res');
    res.textContent = 'Крутится...';
    setTimeout(function () {
      var p = LOTTO[prizeIdx];
      if (p.amount > 0) {
        coins += p.amount;
        S('nxs_coins', String(coins));
        updCoins();
        res.textContent = '🎉 Выпало: ' + p.label + ' ' + COIN + '!';
      } else {
        res.textContent = '😐 Пусто. Попробуй ещё!';
      }
      spinning = false;
    }, 4100);
  }

  var CATS = [
    { id: 'bg',       icon: '🖼', label: 'Фоны профиля' },
    { id: 'frames',   icon: '✨', label: 'Рамки аватара' },
    { id: 'themes',   icon: '🎨', label: 'Темы профиля' },
    { id: 'badges',   icon: '🏅', label: 'Бейджи' },
    { id: 'showcase', icon: '💎', label: 'Витрины' },
    { id: 'heads',    icon: '🎩', label: 'Оформление шапки' }
  ];
  var CAT_SUB = {
    bg: 'Фон применяется к баннеру профиля.',
    frames: 'Рамка вокруг аватара — её видят все.',
    themes: 'Цветовая палитра баннера профиля.',
    badges: 'Плашка возле твоего ника.',
    showcase: 'Купленные предметы появляются в витрине.',
    heads: 'Элемент поверх баннера профиля.'
  };
  var KIND = { bg: 'Фон профиля', frames: 'Рамка аватара', themes: 'Тема профиля', badges: 'Бейдж', showcase: 'Витрина', heads: 'Шапка' };

  function itemOf(cat, id) {
    var arr = DATA[cat] || [];
    for (var i = 0; i < arr.length; i++) if (arr[i].id === id) return arr[i];
    return null;
  }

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
    html += LOTTERY_HTML();
    html += '</div>';
    sec.innerHTML = html;
    bind();
    updCoins();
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
    var el = document.getElementById('profile-bg');
    if (el) el.style.background = it.css || it.grad;
    S(kind === 'themes' ? 'nxs2_theme' : 'nxs2_bg', it.id);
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

  /* ---------- ПАНЕЛЬ СМЕНЫ ИМЕНИ ---------- */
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
      '<div class="nx-note">Баланс: <b id="nx-coins2">' + coins + ' ' + COIN + '</b></div>';
    var hero = prof.querySelector('.kl-hero');
    if (hero && hero.nextSibling) prof.insertBefore(p, hero.nextSibling); else prof.appendChild(p);
    document.getElementById('nx-rename-btn').onclick = doRename;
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
    applyNick();
    if (!document.querySelector('.kl-account-block')) buildRenamePanel();
    restore();
    render();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();

/* ===== NEXIWORLD ADD-ON 4.0: бейджи, цены, колесо фортуны, аватарки, темы, админ-панель ===== */
(function () {
  'use strict';

  var L = function (k, d) { try { return localStorage.getItem(k) || d; } catch (e) { return d; } };
  var S = function (k, v) { try { localStorage.setItem(k, v); } catch (e) {} };
  var API = window.NXS;

  /* ---------- 30 НОВЫХ БЕЙДЖЕЙ ---------- */
  var EXTRA_BADGES = [
    { id: 'bd-x-gigachad',  name: 'ГИГАЧАД',        price: 50, bg: '#4ade80', color: '#052e13' },
    { id: 'bd-x-pon',       name: 'ПОН',            price: 50, bg: '#334155', color: '#e2e8f0' },
    { id: 'bd-x-pupupu',    name: 'ПУПУПУ ···',     price: 50, bg: '#475569', color: '#f1f5f9' },
    { id: 'bd-x-chill',     name: 'ЧИЛЛГАЙ',        price: 50, bg: '#22c55e', color: '#052e13' },
    { id: 'bd-x-paws',      name: 'У МЕНЯ ЛАПКИ',   price: 50, bg: '#f9a8d4', color: '#4a1030' },
    { id: 'bd-x-spent',     name: 'ПОТРАЧЕНО',      price: 50, bg: '#7f1d1d', color: '#fecaca' },
    { id: 'bd-x-fiasco',    name: 'ЭТО ФИАСКО',     price: 50, bg: '#991b1b', color: '#fde8e8' },
    { id: 'bd-x-lucky',     name: 'ПОВЕЗЛО-ПОВЕЗЛО',price: 50, bg: '#fde68a', color: '#713f12' },
    { id: 'bd-x-aware',     name: 'ДЕРЖУ В КУРСЕ',  price: 50, bg: '#1d4ed8', color: '#dbeafe' },
    { id: 'bd-x-tasher',    name: 'МАМКИН ТАЩЕР',   price: 50, bg: '#65a30d', color: '#1a2e05' },
    { id: 'bd-x-burger',    name: 'КИБЕРКОТЛЕТА',   price: 50, bg: '#0ea5e9', color: '#082f49' },
    { id: 'bd-x-legend',    name: 'ЛЕГЕНДА',        price: 50, bg: '#d97706', color: '#fffbeb' },
    { id: 'bd-x-shadow',    name: 'ТЕНЬ',           price: 50, bg: '#0f172a', color: '#94a3b8' },
    { id: 'bd-x-flame',     name: 'ПЛАМЯ',          price: 50, bg: '#ea580c', color: '#fff7ed' },
    { id: 'bd-x-frost',     name: 'ВЕЧНАЯ МЕРЗЛОТА',price: 50, bg: '#0284c7', color: '#e0f2fe' },
    { id: 'bd-x-void',      name: 'БЕЗДНА',         price: 50, bg: '#1e1b4b', color: '#c7d2fe' },
    { id: 'bd-x-crown',     name: 'ВЕРШИНА',        price: 50, bg: '#b45309', color: '#fef3c7' },
    { id: 'bd-x-ghost',     name: 'ПРИЗРАК',        price: 50, bg: '#64748b', color: '#f8fafc' },
    { id: 'bd-x-sigma',     name: 'СИГМА',          price: 50, bg: '#111827', color: '#f9fafb' },
    { id: 'bd-x-nyan',      name: 'НЕКО-НЕКО',      price: 50, bg: '#ec4899', color: '#500724' },
    { id: 'bd-x-glitch',    name: 'ГЛИТЧ',          price: 50, bg: '#14b8a6', color: '#042f2e' },
    { id: 'bd-x-dream',     name: 'СОН',            price: 50, bg: '#8b5cf6', color: '#f5f3ff' },
    { id: 'bd-x-titan',     name: 'ТИТАН',          price: 50, bg: '#334155', color: '#cbd5e1' },
    { id: 'bd-x-nova',      name: 'НОВА',           price: 50, bg: '#f43f5e', color: '#fff1f2' },
    { id: 'bd-x-zen',       name: 'ДЗЕН',           price: 50, bg: '#a3a380', color: '#1c1c17' },
    { id: 'bd-x-king',      name: 'КОРОЛЬ',         price: 50, bg: '#a16207', color: '#fffbeb' },
    { id: 'bd-x-rogue',     name: 'ОДИНОЧКА',       price: 50, bg: '#292524', color: '#d6d3d1' },
    { id: 'bd-x-magic',     name: 'МАГ',            price: 50, bg: '#7c3aed', color: '#ede9fe' },
    { id: 'bd-x-rush',      name: 'НА СКОРОСТЯХ',   price: 50, bg: '#dc2626', color: '#fee2e2' },
    { id: 'bd-x-happy',     name: 'ДОБРЫЙ',         price: 50, bg: '#f59e0b', color: '#451a03' }
  ];
  EXTRA_BADGES.forEach(function (b) { if (!API.itemOf('badges', b.id)) API.DATA.badges.push(b); });

  /* ---------- ВСЕ ЦЕНЫ = 50 (кроме бесплатных с ценой 0) ---------- */
  Object.keys(API.DATA).forEach(function (cat) {
    API.DATA[cat].forEach(function (it) {
      if (it.price > 0 && it.price !== 50) it.price = 50;
    });
  });

  /* ---------- КОЛЕСО ФОРТУНЫ ---------- */
  var WHEEL_CSS = [
    '@keyframes nxw-popin{0%{opacity:0;transform:translateY(20px) scale(.95)}100%{opacity:1;transform:none}}',
    '@keyframes nxw-shine{0%{opacity:.25}50%{opacity:.6}100%{opacity:.25}}',
    '@keyframes nxw-celebrate{0%{opacity:1;transform:translateY(0) scale(1)}100%{opacity:0;transform:translateY(-60px) scale(1.5)}}',
    '.nxw-wheel{max-width:720px;margin:50px auto 0;background:linear-gradient(160deg,rgba(40,30,80,.95),rgba(18,15,34,.95));border:2px solid rgba(160,120,255,.4);border-radius:24px;padding:26px;text-align:center;color:#e8e2ff;box-shadow:0 0 40px rgba(124,58,237,.25);animation:nxw-popin .6s ease}',
    '.nxw-wheel-title{font-size:14px;letter-spacing:3px;color:#c9b6ff;font-weight:800}',
    '.nxw-wheel-sub{color:#9a8fd0;font-size:13px;margin:8px 0 18px}',
    '.nxw-arena{position:relative;width:440px;height:440px;max-width:100%;margin:0 auto}',
    '.nxw-wheel-ring{position:absolute;inset:0;border-radius:50%;border:6px solid #2a2550;box-shadow:0 0 30px rgba(124,58,237,.5),inset 0 0 30px rgba(0,0,0,.6)}',
    '.nxw-wheel-face{position:absolute;inset:0;border-radius:50%;transition:transform 5.2s cubic-bezier(.12,.75,.2,1)}',
    '.nxw-wheel-glow{position:absolute;inset:-14px;border-radius:50%;background:radial-gradient(circle,rgba(124,58,237,.35),transparent 65%);animation:nxw-shine 2.2s ease infinite;pointer-events:none}',
    '.nxw-seg{position:absolute;left:50%;top:50%;width:50%;height:50%;transform-origin:0 0;clip-path:polygon(0 0,100% 0,100% 100%);display:flex;align-items:flex-start;justify-content:center}',
    '.nxw-seg-lbl{margin-top:34px;font-weight:800;font-size:13px;color:#fff;text-shadow:0 1px 3px rgba(0,0,0,.7);transform:rotate(9deg)}',
    '.nxw-hub{position:absolute;left:50%;top:50%;width:70px;height:70px;margin:-35px 0 0 -35px;border-radius:50%;background:linear-gradient(135deg,#7c3aed,#c026d3);border:4px solid #221a45;display:flex;align-items:center;justify-content:center;font-size:26px;z-index:3;box-shadow:0 0 20px rgba(124,58,237,.7)}',
    '.nxw-pointer{position:absolute;left:50%;top:-18px;transform:translateX(-50%);width:0;height:0;border-left:14px solid transparent;border-right:14px solid transparent;border-top:26px solid #ffd700;z-index:4;filter:drop-shadow(0 2px 4px rgba(0,0,0,.6))}',
    '.nxw-prizes{display:flex;gap:8px;justify-content:center;flex-wrap:wrap;margin-top:18px}',
    '.nxw-prize{background:rgba(255,255,255,.06);border:1px solid rgba(160,120,255,.3);border-radius:10px;padding:5px 12px;font-size:12px;font-weight:700}',
    '.nxw-spin2{margin-top:16px;font-size:15px;padding:12px 28px;border-radius:14px;border:none;cursor:pointer;background:linear-gradient(135deg,#7c3aed,#c026d3);color:#fff;font-weight:800;box-shadow:0 0 18px rgba(124,58,237,.5)}',
    '.nxw-spin2:disabled{opacity:.5;cursor:default}',
    '.nxw-timer{margin-top:10px;color:#fbbf24;font-size:13px;font-weight:700}',
    '.nxw-confetti{position:absolute;font-size:22px;pointer-events:none;animation:nxw-celebrate 1.6s ease-out forwards;z-index:5}',
    '@media(max-width:520px){.nxw-arena{width:300px;height:300px}.nxw-hub{width:52px;height:52px;margin:-26px 0 0 -26px;font-size:20px}}'
  ].join('\n');
  var st1 = document.createElement('style'); st1.textContent = WHEEL_CSS; document.head.appendChild(st1);

  var WHEEL_PRIZES = [
    { label: '+50',            amount: 50,   color: '#22c55e' },
    { label: '+10',            amount: 10,   color: '#334155' },
    { label: '+200',           amount: 200,  color: '#f59e0b' },
    { label: '+25',            amount: 25,   color: '#0ea5e9' },
    { label: '+500',           amount: 500,  color: '#a855f7' },
    { label: '+5',             amount: 5,    color: '#475569' },
    { label: '+100',           amount: 100,  color: '#22d3ee' },
    { label: 'Пусто',          amount: 0,    color: '#1f2937' },
    { label: 'ДЖЕКПОТ +1000',  amount: 1000, color: '#ffd700' },
    { label: '+75',            amount: 75,   color: '#ec4899' },
    { label: '+150',           amount: 150,  color: '#34d399' },
    { label: 'Пусто',          amount: 0,    color: '#1f2937' }
  ];
  var SEG = 360 / WHEEL_PRIZES.length;
  var lastSpin = parseInt(L('nxw_wheel_last', '0'), 10) || 0;
  var FREE_CD = 30 * 60 * 1000; // 30 минут
  var wheelSpin = false;

  function buildWheelFace() {
    var f = document.createElement('div');
    f.className = 'nxw-wheel-face';
    var grads = [];
    WHEEL_PRIZES.forEach(function (p, i) {
      grads.push((p.color || '#333') + ' ' + (i * SEG) + 'deg,' + (p.color || '#333') + ' ' + ((i + 1) * SEG) + 'deg');
    });
    f.style.background = 'conic-gradient(' + grads.join(',') + ')';
    WHEEL_PRIZES.forEach(function (p, i) {
      var s = document.createElement('div');
      s.className = 'nxw-seg';
      s.style.transform = 'rotate(' + (i * SEG + SEG / 2) + 'deg)';
      s.innerHTML = '<span class="nxw-seg-lbl">' + p.label + '</span>';
      f.appendChild(s);
    });
    return f;
  }
  function canFreeSpin() { return (Date.now() - lastSpin) >= FREE_CD; }
  function cdLeft() { return Math.max(0, FREE_CD - (Date.now() - lastSpin)); }
  function fmtCd(ms) {
    var s = Math.ceil(ms / 1000), m = Math.floor(s / 60);
    return (m < 10 ? '0' : '') + m + ':' + (s % 60 < 10 ? '0' : '') + (s % 60);
  }
  function coinsVal() { return parseInt(L('nxs_coins', '30'), 10) || 0; }
  function setCoins(v) {
    API.coins(v);
    var a = document.getElementById('nxs-coins'); if (a) a.textContent = v;
    var b = document.getElementById('nx-coins2'); if (b) b.textContent = v + ' NX';
  }

  function spinWheel(free) {
    if (wheelSpin) return;
    if (!free) {
      if (coinsVal() < 50) { alert('Не хватает NX: крутка стоит 50 NX. Либо жди бесплатную крутку!'); return; }
      if (!confirm('Крутить колесо за 50 NX?')) return;
      setCoins(coinsVal() - 50);
    }
    lastSpin = Date.now(); S('nxw_wheel_last', String(lastSpin));
    wheelSpin = true;
    var btn = document.getElementById('nxw-wheel-btn');
    if (btn) btn.disabled = true;
    var face = document.getElementById('nxw-face');
    if (!face) { wheelSpin = false; return; }
    var base = parseInt(face.dataset.rot || '0', 10);
    var prizeIdx = Math.floor(Math.random() * WHEEL_PRIZES.length);
    var extra = 360 * 6 + (360 - (prizeIdx * SEG + SEG / 2)) - (base % 360);
    if (extra < 0) extra += 360;
    var rot = base + extra;
    face.dataset.rot = String(rot);
    face.style.transform = 'rotate(' + rot + 'deg)';
    var res = document.getElementById('nxw-wheel-res');
    res.textContent = 'Барабан крутится... 🎡';
    setTimeout(function () {
      var p = WHEEL_PRIZES[prizeIdx];
      if (p.amount > 0) {
        setCoins(coinsVal() + p.amount);
        res.textContent = '🎉 Выпало: ' + p.label + ' NX!';
        confettiBurst(p.color);
      } else {
        res.textContent = '😐 Пусто. Жди бесплатную крутку или крутись за NX!';
      }
      wheelSpin = false;
      refreshWheelBtn();
    }, 5300);
  }
  function confettiBurst(color) {
    var arena = document.querySelector('.nxw-arena');
    if (!arena) return;
    var items = ['✨', '🎉', '⭐', '💥', '🪙'];
    for (var i = 0; i < 10; i++) {
      var c = document.createElement('div');
      c.className = 'nxw-confetti';
      c.textContent = items[i % items.length];
      c.style.left = (20 + Math.random() * 60) + '%';
      c.style.top = (10 + Math.random() * 40) + '%';
      c.style.color = color;
      c.style.animationDelay = (Math.random() * 0.4) + 's';
      arena.appendChild(c);
      (function (el) { setTimeout(function () { el.remove(); }, 2000); })(c);
    }
  }
  function refreshWheelBtn() {
    var btn = document.getElementById('nxw-wheel-btn');
    var t = document.getElementById('nxw-wheel-timer');
    if (!btn) return;
    if (canFreeSpin()) {
      btn.disabled = wheelSpin;
      btn.textContent = wheelSpin ? 'Крутится...' : '🎡 Крутить БЕСПЛАТНО';
      if (t) t.textContent = 'Бесплатная крутка доступна!';
    } else {
      btn.disabled = wheelSpin;
      btn.textContent = wheelSpin ? 'Крутится...' : '🎡 Крутить за 50 NX';
      if (t) t.textContent = 'Бесплатная крутка через ' + fmtCd(cdLeft());
    }
  }
  setInterval(function () {
    var t = document.getElementById('nxw-wheel-timer');
    if (t && !wheelSpin) refreshWheelBtn();
  }, 1000);

  function WHEEL_HTML() {
    return '<div class="nxw-wheel" id="nxw-wheel">' +
      '<div class="nxw-wheel-title">— КОЛЕСО ФОРТУНЫ —</div>' +
      '<div class="nxw-wheel-sub">Каждые 30 минут — бесплатная крутка! Или крути за 50 NX когда хочешь.</div>' +
      '<div class="nxw-arena">' +
        '<div class="nxw-wheel-glow"></div>' +
        '<div class="nxw-wheel-ring"></div>' +
        '<div id="nxw-face-host"></div>' +
        '<div class="nxw-pointer"></div>' +
        '<div class="nxw-hub">🎰</div>' +
      '</div>' +
      '<div class="nxw-prizes">' + WHEEL_PRIZES.map(function (p) { return '<span class="nxw-prize" style="border-color:' + p.color + '66;color:' + p.color + '">' + p.label + '</span>'; }).join('') + '</div>' +
      '<button class="nxw-spin2" id="nxw-wheel-btn">🎡 Крутить БЕСПЛАТНО</button>' +
      '<div class="nxw-timer" id="nxw-wheel-timer"></div>' +
      '<div class="nxw-wheel-sub" id="nxw-wheel-res">Удачи!</div>' +
      '</div>';
  }
  function mountWheel() {
    var host = document.getElementById('nxw-face-host');
    if (!host || host.dataset.mounted) return;
    host.dataset.mounted = '1';
    var face = buildWheelFace();
    face.id = 'nxw-face';
    host.appendChild(face);
    var btn = document.getElementById('nxw-wheel-btn');
    if (btn) btn.onclick = function () { spinWheel(canFreeSpin()); };
    refreshWheelBtn();
  }
  var shopSec = document.getElementById('customization');
  function injectWheel() {
    if (!shopSec) shopSec = document.getElementById('customization');
    if (!shopSec) return;
    if (!document.getElementById('nxw-wheel')) {
      shopSec.insertAdjacentHTML('beforeend', WHEEL_HTML());
    }
    mountWheel();
  }
  setInterval(injectWheel, 1500);
  injectWheel();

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
    e.style.cssText = 'position:absolute;bottom:12px;right:20px;font-size:34px;transform:rotate(10deg);z-index:2;filter:drop-shadow(0 2px 4px rgba(0,0,0,.5));';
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

  /* ---------- АДМИН-ПАНЕЛЬ ---------- */
  var ADMIN_PASS = 'admin2026'; // ← СМЕНИ ПАРОЛЬ ТУТ
  var EFFECTS = ['радуга', 'золото', 'лёд', 'огонь', 'неон', 'мерцание', 'космос'];
  var ADMIN_CSS = [
    '@keyframes nxw-rainbow{0%{filter:hue-rotate(0deg) brightness(1.1)}100%{filter:hue-rotate(360deg) brightness(1.1)}}',
    '@keyframes nxw-gold{0%,100%{box-shadow:0 0 12px #ffd700}50%{box-shadow:0 0 30px #ffd700}}',
    '@keyframes nxw-ice{0%,100%{box-shadow:0 0 14px #9be7ff}50%{box-shadow:0 0 28px #ffffff}}',
    '@keyframes nxw-fire{0%{box-shadow:0 0 14px #ff4500}50%{box-shadow:0 0 30px #ffd700}100%{box-shadow:0 0 14px #ff4500}}',
    '@keyframes nxw-neon{0%,100%{box-shadow:0 0 10px #ff00c8}50%{box-shadow:0 0 26px #00fff7}}',
    '@keyframes nxw-svet{0%,100%{opacity:1}50%{opacity:.7}}',
    '@keyframes nxw-cosmos{0%,100%{box-shadow:0 0 12px #a26ea1}50%{box-shadow:0 0 28px #4da3ff}}',
    '.nxw-admin-btn{position:fixed;bottom:18px;left:18px;width:48px;height:48px;border-radius:14px;border:1px solid rgba(160,120,255,.4);background:rgba(30,25,55,.9);color:#cfc9ea;font-size:22px;cursor:pointer;z-index:9998;filter:grayscale(1)}',
    '.nxw-admin-btn:hover{filter:grayscale(0);border-color:#7c3aed}',
    '.nxw-admin-tag{display:inline-flex;align-items:center;background:linear-gradient(135deg,#dc2626,#f59e0b);color:#fff;border-radius:20px;padding:2px 12px;font-size:11px;font-weight:800;margin-left:8px;box-shadow:0 0 12px rgba(220,38,38,.6)}',
    '.nxw-admin-row{display:flex;gap:10px;align-items:center;flex-wrap:wrap;margin-top:8px}',
    '.nxw-admin-list{margin-top:14px;text-align:left;font-size:13px;color:#dcd6f7;border-top:1px solid rgba(160,120,255,.2);padding-top:10px}'
  ].join('\n');
  var st3 = document.createElement('style'); st3.textContent = ADMIN_CSS; document.head.appendChild(st3);

  var isAdmin = L('nxw_admin', '0') === '1';
  var admins = [];
  try { admins = JSON.parse(L('nxw_admins', '[]')) || []; } catch (e) { admins = []; }

  function effAnim(n) {
    return ({ 'радуга': 'nxw-rainbow', 'золото': 'nxw-gold', 'лёд': 'nxw-ice', 'огонь': 'nxw-fire', 'неон': 'nxw-neon', 'мерцание': 'nxw-svet', 'космос': 'nxw-cosmos' })[n] || '';
  }
  function readNick2() {
    return L('nx_nick', '') || (function () { try { return (JSON.parse(L('nexi_user', 'null')) || {}).nick || ''; } catch (e) { return ''; } })();
  }
  function applyAdminEffect(nick, eff) {
    var i = admins.findIndex(function (a) { return a.nick === nick; });
    if (i >= 0) admins[i].effect = eff;
    else admins.push({ nick: nick, effect: eff });
    S('nxw_admins', JSON.stringify(admins));
    renderAdminVisual();
  }
  function renderAdminVisual() {
    var me = readNick2();
    var me2 = admins.find(function (a) { return a.nick === me; });
    ['kl-nick', 'acc-name'].forEach(function (id) {
      var el = document.getElementById(id);
      if (!el || !el.parentNode) return;
      var tag = el.parentNode.querySelector('.nxw-admin-tag');
      if (isAdmin && !tag) {
        var t = document.createElement('span');
        t.className = 'nxw-admin-tag'; t.textContent = 'АДМИН';
        el.parentNode.appendChild(t);
      } else if (!isAdmin && tag) tag.remove();
      el.style.animation = (isAdmin && me2 && me2.effect) ? effAnim(me2.effect) : '';
    });
    var av = document.getElementById('kl-avatar');
    if (av && isAdmin && me2 && me2.effect) av.style.animation = effAnim(me2.effect);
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
          return '<div class="nxw-admin-row"><span style="font-weight:800">' + a.nick + '</span>' +
            '<span class="nxw-admin-tag">АДМИН</span>' +
            (a.effect ? '<span style="color:#a68ce0;font-size:12px">эффект: ' + a.effect + '</span>' : '') + '</div>';
        }).join('') : '<div style="color:#8f86b8">Список пока пуст</div>');
    }
  }
  function adminPanel() {
    var m = document.createElement('div');
    m.className = 'nxw-modal';
    var me = readNick2() || 'Гость';
    m.innerHTML = '<div class="nxw-modal-box"><div class="nxw-modal-title">🛡 ПАНЕЛЬ АДМИНИСТРАТОРА</div>' +
      '<div style="font-size:14px;margin-bottom:10px">Ты: <b>' + me + '</b> ' + (isAdmin ? '<span class="nxw-admin-tag">АДМИН</span>' : '') + '</div>' +
      (isAdmin ?
        '<div>Эффект для себя:</div>' +
        '<div class="nxw-admin-row">' + EFFECTS.map(function (e) { return '<button class="nx-btn" data-eff="' + e + '">' + e + '</button>'; }).join('') +
        '<button class="nx-btn" data-eff="" style="background:rgba(30,25,55,.8)">убрать</button></div>' +
        '<div style="margin-top:12px">Эффект игроку:</div>' +
        '<div class="nxw-admin-row">' +
        '<input class="nx-input" id="nxw-admin-nick" placeholder="Ник игрока">' +
        '<select class="nxs-sort" id="nxw-admin-eff">' + EFFECTS.map(function (e) { return '<option>' + e + '</option>'; }).join('') + '</select>' +
        '<button class="nx-btn" id="nxw-admin-apply">Применить</button></div>' +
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
      m.querySelectorAll('[data-eff]').forEach(function (b) {
        b.onclick = function () { applyAdminEffect(me, b.getAttribute('data-eff')); m.remove(); };
      });
      var ap = m.querySelector('#nxw-admin-apply');
      if (ap) ap.onclick = function () {
        var nick = m.querySelector('#nxw-admin-nick').value.trim();
        if (!nick) { alert('Введи ник'); return; }
        applyAdminEffect(nick, m.querySelector('#nxw-admin-eff').value);
        m.remove(); alert('Эффект выдан игроку ' + nick + ' — он виден в списке администрации.');
      };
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
    if (L('nxw_avatar')) applyAvatar(L('nxw_avatar'));
    if (L('nxw_corner')) applyCorner(L('nxw_corner'));
    applyTheme();
    renderAdminVisual();
    injectAdminBtn();
    injectWheel();
    if (API) API.render();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot4);
  else boot4();
})();
