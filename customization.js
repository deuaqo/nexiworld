/* ===== NEXIWORLD STORE — магазин кастомизации в стиле KL-STORE ===== */
(function () {
  'use strict';

  function L(k, d) { try { return localStorage.getItem(k) || d; } catch (e) { return d; } }
  function S(k, v) { try { localStorage.setItem(k, v); } catch (e) {} }
  function J(k, d) {
    try { var v = JSON.parse(L(k, 'null')); return v === null ? d : v; }
    catch (e) { return d; }
  }
  function esc(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); }
  function achieve(id) { if (window.__nwAchieve) { try { window.__nwAchieve(id); } catch (e) {} } }

  /* ---------- СТИЛИ ---------- */
  var CSS = [
    '.nxs-wrap{max-width:1200px;margin:0 auto;padding:26px 18px 60px;color:#e6e4f0}',
    '.nxs-head{display:flex;align-items:center;justify-content:space-between;gap:16px;flex-wrap:wrap;margin-bottom:14px}',
    '.nxs-title{font-size:40px;font-weight:800;margin:0}',
    '.nxs-sub{color:#8f8aa8;margin:0 0 18px;font-size:14px}',
    '.nxs-coin-pill{display:inline-flex;align-items:center;gap:8px;background:#1c1a26;border:1px solid #34304a;border-radius:24px;padding:8px 14px;font-weight:700}',
    '.nxs-coin-badge{width:22px;height:22px;border-radius:50%;background:#e8443f;color:#fff;font-size:11px;display:flex;align-items:center;justify-content:center;font-weight:800}',
    '.nxs-top-btn{background:#e8443f;border:none;color:#fff;font-weight:700;padding:10px 18px;border-radius:12px;cursor:pointer}',
    '.nxs-top-btn:hover{filter:brightness(1.12)}',
    '.nxs-cats{display:flex;gap:6px;overflow-x:auto;background:#16141f;border:1px solid #2a2740;border-radius:14px;padding:8px;margin-bottom:18px}',
    '.nxs-cat{flex:0 0 auto;display:flex;flex-direction:column;align-items:center;gap:4px;background:transparent;border:none;color:#9d97b8;padding:10px 14px;border-radius:10px;cursor:pointer;min-width:112px}',
    '.nxs-cat .ic{font-size:22px}',
    '.nxs-cat .lb{font-size:12px;font-weight:700;white-space:nowrap}',
    '.nxs-cat .cnt{font-size:10px;color:#6f6a8c}',
    '.nxs-cat.active{background:#221f30;color:#fff;box-shadow:inset 0 -3px 0 #e8443f}',
    '.nxs-tools{display:flex;gap:14px;flex-wrap:wrap;align-items:center;margin-bottom:8px}',
    '.nxs-search{flex:1;min-width:220px;background:#16141f;border:1px solid #2a2740;border-radius:10px;color:#fff;padding:10px 14px}',
    '.nxs-sort{background:#16141f;border:1px solid #2a2740;border-radius:10px;color:#fff;padding:10px}',
    '.nxs-count{color:#8f8aa8;font-size:13px;margin:6px 0 24px;display:flex;gap:14px;align-items:center}',
    '.nxs-h2{font-size:26px;font-weight:800;margin:0 0 4px}',
    '.nxs-h2sub{color:#8f8aa8;margin:0 0 18px;font-size:14px}',
    '.nxs-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(230px,1fr));gap:18px}',
    '.nxs-card{background:#1a1826;border:1px solid #2c2942;border-radius:14px;overflow:hidden;cursor:pointer;transition:transform .15s,border-color .15s,box-shadow .15s;display:flex;flex-direction:column}',
    '.nxs-card:hover{transform:translateY(-4px);border-color:rgba(232,68,63,.35);box-shadow:0 10px 26px rgba(0,0,0,.45)}',
    '.nxs-prev{height:150px;display:flex;align-items:center;justify-content:center;background:#121019}',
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
    '.nxs-emoji{font-size:52px}',
    '.nxs-row{display:flex;gap:10px;flex-wrap:wrap;margin-top:16px;align-items:center}',
    '.nxs-input{flex:1;min-width:200px;background:#16141f;border:1px solid #2a2740;border-radius:10px;color:#fff;padding:10px 12px}',
    '.nxs-note{color:#8f8aa8;font-size:12px;margin-top:10px}',
    '.nxs-panel{background:#1a1826;border:1px solid #2c2942;border-radius:14px;padding:18px;max-width:520px}'
  ].join('\n');
  var stEl = document.createElement('style');
  stEl.textContent = CSS;
  document.head.appendChild(stEl);

  /* ---------- ДАННЫЕ МАГАЗИНА ---------- */
  var DATA = {
    bg: [
      { id: 'bg-night',  name: 'anime черный фон', price: 8,  css: 'linear-gradient(180deg,#0a0a0d,#141420 60%,#0a0a0d)' },
      { id: 'bg-sakura', name: 'white sakura',     price: 8,  css: 'linear-gradient(160deg,#e8e8ee,#c9ccd6)' },
      { id: 'bg-fog',    name: 'The foggy road',   price: 5,  css: 'linear-gradient(160deg,#9aa3ad,#5c6670)' },
      { id: 'bg-hana',   name: 'goddnes hana',     price: 8,  css: 'linear-gradient(160deg,#2b2b33,#101014)' },
      { id: 'bg-city',   name: 'Неоновый город',   price: 10, css: 'linear-gradient(135deg,#12061f,#3b0a5e,#0b2a4a)' },
      { id: 'bg-space',  name: 'Космос',           price: 10, css: 'linear-gradient(135deg,#0f0c29,#302b63,#24243e)' },
      { id: 'bg-sunset', name: 'Закат',            price: 6,  css: 'linear-gradient(135deg,#F09819,#EDDE5D)' },
      { id: 'bg-forest', name: 'Тёмный лес',       price: 6,  css: 'linear-gradient(135deg,#134e2a,#0b2e18)' }
    ],
    frames: [
      { id: 'fr-none',    name: 'Без рамки',            price: 0,   border: 'none',               glow: '' },
      { id: 'fr-phoenix', name: 'Феникс',               price: 400, border: '3px solid #ff7a1a',  glow: '0 0 18px #ff7a1a' },
      { id: 'fr-sky',     name: 'Небесное сияние',      price: 350, border: '3px solid #4da3ff',  glow: '0 0 18px #4da3ff' },
      { id: 'fr-aura',    name: 'Незримая аура',        price: 300, border: '3px solid #9a96b5',  glow: '0 0 14px #9a96b5' },
      { id: 'fr-crimson', name: 'Королевский багрянец', price: 275, border: '3px solid #c1123f',  glow: '0 0 18px #c1123f' },
      { id: 'fr-toxic',   name: 'Токсичный всплеск',    price: 250, border: '3px solid #7dff2e',  glow: '0 0 18px #7dff2e' },
      { id: 'fr-lava',    name: 'Поток лавы',           price: 150, border: '3px solid #ff3d00',  glow: '0 0 16px #ff3d00' },
      { id: 'fr-violet',  name: 'Фиолет NexiWorld',     price: 100, border: '3px solid #7c3aed',  glow: '0 0 16px #7c3aed' }
    ],
    themes: [
      { id: 'th-mocha',    name: 'Мокко',           price: 35, grad: 'linear-gradient(135deg,#3b2f28,#221a15)', colors: ['#5a4638', '#6b5545', '#efe6d8', '#f5efe3'] },
      { id: 'th-sage',     name: 'Шалфей',          price: 35, grad: 'linear-gradient(135deg,#cfd8c4,#aebaa0)', colors: ['#8fa07e', '#b9c6a8', '#4c5a3e', '#2f3a26'] },
      { id: 'th-denim',    name: 'Деним',           price: 40, grad: 'linear-gradient(135deg,#2a4d6e,#1a3348)', colors: ['#8fb6d9', '#a9c8e4', '#3c5a78', '#20364c'] },
      { id: 'th-rose',     name: 'Пыльная роза',    price: 40, grad: 'linear-gradient(135deg,#dcb6c0,#b98f9d)', colors: ['#e6c7ce', '#f2dfe4', '#7a4d5c', '#4f2e3a'] },
      { id: 'th-olive',    name: 'Оливковый',       price: 35, grad: 'linear-gradient(135deg,#5c6135,#33361d)', colors: ['#8a8f55', '#a5aa70', '#3f4326', '#262a15'] },
      { id: 'th-terra',    name: 'Терракота',       price: 35, grad: 'linear-gradient(135deg,#8a4a35,#5c2e21)', colors: ['#c47a5e', '#d99a7c', '#6e3826', '#43200f'] },
      { id: 'th-lemon',    name: 'Лимонад',         price: 40, grad: 'linear-gradient(135deg,#e8e86a,#c9d64a)', colors: ['#f2f28a', '#dce468', '#3f4a1e', '#2a3113'] },
      { id: 'th-cranbery', name: 'Клюквенный вечер', price: 40, grad: 'linear-gradient(135deg,#5a1f2e,#2e0f18)', colors: ['#a04058', '#c05a70', '#5a1f2e', '#33101c'] }
    ],
    badges: [
      { id: 'bd-cyber',   name: 'CYBERWAVE',    price: 25, bg: '#7b2ff7', color: '#f3e8ff' },
      { id: 'bd-tea',     name: 'ЧАЙНЫЙ АФК',   price: 15, bg: '#c98f2e', color: '#fff6df' },
      { id: 'bd-signal',  name: 'NO SIGNAL',    price: 45, bg: '#5b2ee0', color: '#eae4ff' },
      { id: 'bd-rain',    name: 'ДОЖДЬ ВНУТРИ', price: 12, bg: '#2e6de0', color: '#e2eeff' },
      { id: 'bd-neon',    name: 'НЕОН',         price: 25, bg: '#00e5c7', color: '#04231f' },
      { id: 'bd-plaid',   name: 'ПЛЕДОВЫЙ',     price: 20, bg: '#a86b3c', color: '#fff2e2' },
      { id: 'bd-net',     name: 'NETRUNNER',    price: 30, bg: '#38d24a', color: '#06250b' },
      { id: 'bd-autumn',  name: 'ЛИСТОПАД',     price: 15, bg: '#e8a53f', color: '#3a2404' }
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
      { id: 'sc-clover',  name: 'Клевер',    price: 8,  icon: '🍀' }
    ],
    heads: [
      { id: 'hd-crown', name: 'Корона',    price: 30, icon: '👑' },
      { id: 'hd-cap',   name: 'Кепка',     price: 15, icon: '🧢' },
      { id: 'hd-helm',  name: 'Шлем',      price: 20, icon: '⛑' },
      { id: 'hd-wiz',   name: 'Колпак',    price: 18, icon: '🎩' },
      { id: 'hd-grad',  name: 'Выпускной', price: 22, icon: '🎓' },
      { id: 'hd-santa', name: 'Дед Мороз', price: 25, icon: '🎅' },
      { id: 'hd-pirate', name: 'Пират',    price: 28, icon: '🏴‍☠️' }
    ]
  };

  var CATS = [
    { id: 'bg',       icon: '🖼', label: 'Фоны профиля' },
    { id: 'frames',   icon: '✨', label: 'Рамки аватара' },
    { id: 'themes',   icon: '🎨', label: 'Темы профиля' },
    { id: 'badges',   icon: '🏅', label: 'Бейджи' },
    { id: 'showcase', icon: '💎', label: 'Витрины' },
    { id: 'heads',    icon: '🎩', label: 'Оформление шапки' },
    { id: 'avatar',   icon: '🙂', label: 'Аватарка' },
    { id: 'skin',     icon: '🧑', label: 'Скин' }
  ];

  var CAT_SUB = {
    bg: 'Фон применяется ко всей странице профиля.',
    frames: 'Рамка вокруг твоего аватара — её видят все посетители профиля.',
    themes: 'Цветовая палитра страницы профиля — карточки, текст и сцена красятся в тон.',
    badges: 'Плашка возле твоего ника в профиле.',
    showcase: 'Купленные предметы появятся в витрине профиля.',
    heads: 'Элемент поверх баннера профиля.',
    avatar: 'Своя аватарка вместо стандартной NX.',
    skin: 'Свой скин по ссылке или нику — как в KLauncher.'
  };

  var KIND = { bg: 'Фон профиля', frames: 'Рамка аватара', themes: 'Тема профиля', badges: 'Бейдж', showcase: 'Витрина', heads: 'Шапка' };

  /* ---------- СОСТОЯНИЕ ---------- */
  var coins = parseInt(L('nxs_coins', '30'), 10) || 30;
  var st = {
    cat: 'bg',
    q: '',
    sort: 'rec',
    onlyNew: false,
    owned: J('nxs_owned', [])
  };

  function isOwned(id) { return st.owned.indexOf(id) >= 0; }
  function addOwned(id) { if (st.owned.indexOf(id) < 0) { st.owned.push(id); S('nxs_owned', JSON.stringify(st.owned)); } }
  function updCoins() {
    var e = document.getElementById('nxs-coins');
    if (e) e.textContent = String(coins);
  }

  /* ---------- РАЗМЕТКА СТРАНИЦЫ ---------- */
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

  function itemOf(cat, id) {
    var arr = DATA[cat] || [];
    for (var i = 0; i < arr.length; i++) if (arr[i].id === id) return arr[i];
    return null;
  }

  function cardHTML(it, cat) {
    var prev = '';
    if (cat === 'frames') {
      prev = '<div style="padding:6px;border-radius:18px;background:' + (it.glow ? it.border.replace('3px solid', '') : 'transparent') + '22;box-shadow:' + (it.glow || 'none') + '">' +
        '<img class="nxs-avimg" style="border:' + it.border + ';box-shadow:' + (it.glow || 'none') + '" src="https://minotar.net/helm/Steve/96.png" alt=""></div>';
    } else if (cat === 'themes') {
      prev = '<div class="nxs-mock"><span class="av"></span><span class="nm">Steve</span></div>' +
        '<div class="nxs-dots">' + it.colors.map(function (c) { return '<span class="nxs-dot" style="background:' + c + '"></span>'; }).join('') + '</div>';
      prev = '<div style="width:100%;height:100%;background:' + it.grad + ';display:flex;flex-direction:column;align-items:center;justify-content:center;gap:10px">' + prev + '</div>';
    } else if (cat === 'badges') {
      prev = '<span class="nxs-bpill" style="background:' + it.bg + ';color:' + it.color + ';box-shadow:0 0 16px ' + it.bg + '88">' + esc(it.name) + '</span>';
    } else if (cat === 'showcase' || cat === 'heads') {
      prev = '<span class="nxs-emoji">' + it.icon + '</span>';
    } else {
      prev = '<div style="width:100%;height:100%;background:' + it.css + '"></div>';
    }
    var foot;
    if (isOwned(it.id)) {
      foot = '<div class="nxs-foot"><span class="nxs-owned">У вас есть</span><span class="nxs-arr">→</span></div>';
    } else {
      foot = '<div class="nxs-foot"><span class="nxs-price"><span class="nxs-coin-badge">KL</span>' + it.price + '</span><span class="nxs-arr">→</span></div>';
    }
    return '<div class="nxs-card" data-cat="' + cat + '" data-id="' + it.id + '">' +
      '<div class="nxs-prev">' + prev + '</div>' +
      '<div class="nxs-body"><span class="nxs-k">' + KIND[cat] + '</span>' +
      '<span class="nxs-name">' + esc(it.name) + '</span>' + foot + '</div></div>';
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
      '<span class="nxs-coin-pill"><span class="nxs-coin-badge">KL</span><span id="nxs-coins">' + coins + '</span></span>' +
      '<button class="nxs-top-btn" id="nxs-topup">Пополнить</button></div></div>';

    html += '<div class="nxs-cats">';
    CATS.forEach(function (c) {
      var n = DATA[c.id] ? DATA[c.id].length : 0;
      html += '<button class="nxs-cat' + (st.cat === c.id ? ' active' : '') + '" data-cat="' + c.id + '">' +
        '<span class="ic">' + c.icon + '</span><span class="lb">' + c.label + '</span><span class="cnt">' + n + '</span></button>';
    });
    html += '</div>';

    html += '<div class="nxs-tools">' +
      '<div style="flex:1;min-width:220px"><div style="font-size:12px;color:#8f8aa8;margin-bottom:4px">Поиск по названию</div>' +
      '<input class="nxs-search" id="nxs-q" placeholder="Название товара" value="' + esc(st.q) + '"></div>' +
      '<div><div style="font-size:12px;color:#8f8aa8;margin-bottom:4px">Сортировка</div>' +
      '<select class="nxs-sort" id="nxs-sort">' +
      '<option value="rec"' + (st.sort === 'rec' ? ' selected' : '') + '>Рекомендуемые</option>' +
      '<option value="cheap"' + (st.sort === 'cheap' ? ' selected' : '') + '>Сначала дешевле</option>' +
      '<option value="exp"' + (st.sort === 'exp' ? ' selected' : '') + '>Сначала дороже</option>' +
      '</select></div></div>';

    if (DATA[cat]) {
      var list = filtered(cat);
      var total = (DATA[cat] || []).length;
      html += '<div class="nxs-count"><label style="display:flex;gap:6px;align-items:center;cursor:pointer">' +
        '<input type="checkbox" id="nxs-new"' + (st.onlyNew ? ' checked' : '') + '> Не куплено</label></div>';
      html += '<h2 class="nxs-h2">' + (CATS.filter(function (c) { return c.id === cat; })[0] || {}).label + '</h2>' +
        '<p class="nxs-h2sub">' + CAT_SUB[cat] + '</p>';
      html += '<div class="nxs-grid">';
      list.forEach(function (it) { html += cardHTML(it, cat); });
      html += '</div>';
    } else if (cat === 'avatar') {
      var cur = L('nxs_avatar', '');
      html += '<h2 class="nxs-h2">Аватарка</h2><p class="nxs-h2sub">Загрузи любую картинку с компьютера — она встанет на аватар профиля и в меню аккаунта.</p>';
      html += '<div class="nxs-panel"><div style="display:flex;gap:16px;align-items:center;flex-wrap:wrap">' +
        (cur ? '<img src="' + cur + '" style="width:72px;height:72px;border-radius:14px;object-fit:cover">' : '<div style="width:72px;height:72px;border-radius:14px;background:#2a2550;display:flex;align-items:center;justify-content:center;font-weight:800">NX</div>') +
        '<div style="flex:1;min-width:200px"><input type="file" id="nxs-av-file" accept="image/*" style="color:#cfc9ea">' +
        '<div class="nxs-row"><button class="nxs-top-btn" id="nxs-av-clear">Убрать аватарку</button></div>' +
        '<div class="nxs-note">До 2 МБ. Хранится в твоём браузере.</div></div></div></div>';
    } else {
      var sk = L('nxs_skin', '');
      html += '<h2 class="nxs-h2">Скин</h2><p class="nxs-h2sub">Ссылка на скин (.png) или ник игрока — как в KLauncher.</p>';
      html += '<div class="nxs-panel"><div class="nxs-row" style="margin-top:0">' +
        '<input class="nxs-input" id="nxs-sk-url" placeholder="https://... .png или ник игрока" value="' + esc(sk) + '">' +
        '<button class="nxs-top-btn" id="nxs-sk-set">Применить</button>' +
        '<button class="nxs-top-btn" id="nxs-sk-clear" style="background:#2a2740">Сбросить</button></div>' +
        '<div class="nxs-note">После применения обнови страницу (Ctrl+F5), чтобы скин появился в 3D.</div></div>';
    }

    html += '</div>';
    sec.innerHTML = html;
    bind();
    updCoins();
  }

  /* ---------- ПРИМЕНЕНИЕ ---------- */
  function applyFrame(it) {
    var av = document.getElementById('kl-avatar');
    if (!av) return;
    av.style.border = it.border;
    av.style.boxShadow = it.glow || '';
    if (!it.glow) av.style.background = '#2a2550';
    S('nxs2_frame', it.id);
  }
  function applyBg(css, id) {
    var el = document.getElementById('profile-bg');
    if (el) { el.style.background = css; el.style.backgroundSize = 'cover'; el.style.backgroundPosition = 'center'; }
    var head = document.querySelector('.acc-head');
    if (head) head.style.background = css;
    S('nxs2_bg', id || '');
  }
  function applyTheme(it) {
    applyBg(it.grad, it.id);
    S('nxs2_theme', it.id);
  }
  function applyBadge(it) {
    var idRow = document.getElementById('kl-id');
    if (!idRow) return;
    var old = document.getElementById('nxs-badge-el');
    if (old) old.remove();
    if (!it) { try { localStorage.removeItem('nxs2_badge'); } catch (e) {} return; }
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
    if (!it) { try { localStorage.removeItem('nxs2_head'); } catch (e) {} return; }
    hero.style.position = 'relative';
    var e = document.createElement('div');
    e.id = 'nxs-head-el';
    e.textContent = it.icon;
    e.style.cssText = 'position:absolute;top:-8px;right:24px;font-size:36px;transform:rotate(-12deg);filter:drop-shadow(0 2px 4px rgba(0,0,0,.5));z-index:2;';
    hero.appendChild(e);
    S('nxs2_head', it.id);
  }
  function renderShowcaseRow() {
    var host = document.querySelector('.kl-profile');
    if (!host) return;
    var old = document.getElementById('nxs-showcase-row');
    if (old) old.remove();
    var items = st.owned.filter(function (id) { return id.indexOf('sc-') === 0; })
      .map(function (id) { return itemOf('showcase', id); })
      .filter(function (x) { return x; })
      .slice(0, 6);
    if (!items.length) return;
    var w = document.createElement('div');
    w.id = 'nxs-showcase-row';
    w.style.cssText = 'margin:16px 0 0;background:rgba(26,24,38,.92);border:1px solid #2c2942;border-radius:14px;padding:16px;text-align:center';
    w.innerHTML = '<div style="font-size:12px;letter-spacing:2px;color:#8f8aa8;margin-bottom:10px">— ВИТРИНА —</div>' +
      '<div style="display:flex;gap:10px;justify-content:center;flex-wrap:wrap">' +
      items.map(function (x) { return '<div style="width:56px;height:56px;border-radius:10px;background:#221f30;border:1px solid #34304a;display:flex;align-items:center;justify-content:center;font-size:28px">' + x.icon + '</div>'; }).join('') +
      '</div>';
    var panel = host.querySelector('.bg-panel');
    if (panel) host.insertBefore(w, panel); else host.appendChild(w);
  }
  function applyAvatar() {
    var img = L('nxs_avatar', '');
    ['kl-avatar', 'acc-avatar'].forEach(function (id) {
      var el = document.getElementById(id);
      if (!el) return;
      if (img) {
        var im = el.querySelector('img');
        if (im) { im.src = img; }
        else {
          el.textContent = '';
          var n = document.createElement('img');
          n.src = img;
          n.style.cssText = 'width:100%;height:100%;object-fit:cover;border-radius:inherit;';
          el.appendChild(n);
        }
      } else if (el.querySelector('img')) {
        el.querySelector('img').remove();
        el.textContent = 'NX';
      }
    });
  }
  function applySkin() {
    var sk = L('nxs_skin', '');
    if (!sk) return;
    var src = /^https?:\/\//.test(sk) ? sk : ('https://minotar.net/skin/' + encodeURIComponent(sk) + '.png');
    try {
      if (window.__nw_viewers && window.__nw_viewers.length) {
        window.__nw_viewers.forEach(function (v) { v.loadSkin(src); });
      }
    } catch (e) {}
  }

  function equip(cat, it) {
    if (cat === 'frames') applyFrame(it);
    else if (cat === 'bg') applyBg(it.css, it.id);
    else if (cat === 'themes') applyTheme(it);
    else if (cat === 'badges') applyBadge(it);
    else if (cat === 'heads') applyHead(it);
    else if (cat === 'showcase') renderShowcaseRow();
    achieve('a-custom');
    render();
  }

  function handleCard(cat, id) {
    var it = itemOf(cat, id);
    if (!it) return;
    if (isOwned(id)) { equip(cat, it); return; }
    if (coins < it.price) { alert('Не хватает KL: нужно ' + it.price + ', у тебя ' + coins + '. Нажми «Пополнить».'); return; }
    if (!confirm('Купить «' + it.name + '» за ' + it.price + ' KL?')) return;
    coins -= it.price;
    S('nxs_coins', String(coins));
    addOwned(id);
    achieve('a-shop');
    equip(cat, it);
  }

  /* ---------- СОБЫТИЯ ---------- */
  function bind() {
    var sec = ensureSection();

    sec.querySelectorAll('.nxs-cat').forEach(function (b) {
      b.onclick = function () { st.cat = b.getAttribute('data-cat'); render(); };
    });
    var q = document.getElementById('nxs-q');
    if (q) q.oninput = function () { st.q = q.value; render(); var nq = document.getElementById('nxs-q'); if (nq) { nq.focus(); } };
    var so = document.getElementById('nxs-sort');
    if (so) so.onchange = function () { st.sort = so.value; render(); };
    var nw = document.getElementById('nxs-new');
    if (nw) nw.onchange = function () { st.onlyNew = nw.checked; render(); };
    var top = document.getElementById('nxs-topup');
    if (top) top.onclick = function () {
      coins += 500;
      S('nxs_coins', String(coins));
      updCoins();
      alert('+500 KL зачислено (демо-режим магазина)');
    };

    sec.querySelectorAll('.nxs-card').forEach(function (c) {
      c.onclick = function () { handleCard(c.getAttribute('data-cat'), c.getAttribute('data-id')); };
    });

    var af = document.getElementById('nxs-av-file');
    if (af) af.onchange = function () {
      var f = this.files && this.files[0];
      if (!f) return;
      if (f.type.indexOf('image') !== 0) { alert('Это не картинка'); return; }
      if (f.size > 2 * 1024 * 1024) { alert('Файл больше 2 МБ — выбери меньше'); return; }
      var r = new FileReader();
      r.onload = function () { S('nxs_avatar', r.result); applyAvatar(); render(); };
      r.readAsDataURL(f);
    };
    var ac = document.getElementById('nxs-av-clear');
    if (ac) ac.onclick = function () { try { localStorage.removeItem('nxs_avatar'); } catch (e) {} applyAvatar(); render(); };

    var sb = document.getElementById('nxs-sk-set');
    if (sb) sb.onclick = function () {
      var v = (document.getElementById('nxs-sk-url').value || '').trim();
      if (!v) return;
      S('nxs_skin', v);
      applySkin();
      alert('Скин сохранён! Обнови страницу (Ctrl+F5)');
    };
    var sc2 = document.getElementById('nxs-sk-clear');
    if (sc2) sc2.onclick = function () { try { localStorage.removeItem('nxs_skin'); } catch (e) {} applySkin(); render(); };
  }

  /* ---------- ВОССТАНОВЛЕНИЕ ПРИ ЗАГРУЗКЕ ---------- */
  function restore() {
    var fid = L('nxs2_frame', 'fr-none');
    var f = itemOf('frames', fid);
    if (f) applyFrame(f);
    var bid = L('nxs2_badge', '');
    if (bid) { var b = itemOf('badges', bid); if (b && isOwned(bid)) applyBadge(b); }
    var hid = L('nxs2_head', '');
    if (hid) { var h = itemOf('heads', hid); if (h && isOwned(hid)) applyHead(h); }
    var tid = L('nxs2_theme', '');
    if (tid && isOwned(tid)) { var t = itemOf('themes', tid); if (t) applyTheme(t); }
    var bgid = L('nxs2_bg', '');
    if (bgid && !tid) { var g = itemOf('bg', bgid); if (g) applyBg(g.css, g.id); }
    applyAvatar();
    applySkin();
    renderShowcaseRow();
  }

  render();
  restore();
})();
