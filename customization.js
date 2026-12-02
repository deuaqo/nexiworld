/* ===== NEXIWORLD ADD-ON 5.0: лотерея 2.0, защита имён, журнал входов, привилегии, бонусы ===== */
(function () {
  'use strict';
  var L = function (k, d) { try { return localStorage.getItem(k) || d; } catch (e) { return d; } };
  var S = function (k, v) { try { localStorage.setItem(k, v); } catch (e) {} };
  var J = function (k, d) { try { var v = JSON.parse(L(k, 'null')); return v === null ? d : v; } catch (e) { return d; } };
  var API = window.NXS;

  function hashStr(s) { var h = 0; for (var i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) | 0; return Math.abs(h); }
  function readNick() {
    return L('nx_nick', '') || (function () { try { return (JSON.parse(L('nexi_user', 'null')) || {}).nick || ''; } catch (e) { return ''; } })();
  }
  function coinsVal() { return parseInt(L('nxs_coins', '30'), 10) || 0; }
  function setCoins(v) {
    if (API && API.coins) API.coins(v);
    var a = document.getElementById('nxs-coins'); if (a) a.textContent = v;
    var b = document.getElementById('nx-coins2'); if (b) b.textContent = v + ' NX';
  }
  function isAdmin() { return L('nxw_admin', '0') === '1'; }
  function todayStr() { var d = new Date(); return d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate(); }
  function fmtTime(ts) { var d = new Date(ts); return ('0' + d.getDate()).slice(-2) + '.' + ('0' + (d.getMonth() + 1)).slice(-2) + ' ' + ('0' + d.getHours()).slice(-2) + ':' + ('0' + d.getMinutes()).slice(-2); }

  /* ---------- СТИЛИ ---------- */
  var CSS5 = [
    '.nxs-lotto{display:none!important}',
    '.nxs-lotto2{max-width:720px;margin:30px auto 0;background:rgba(18,15,34,.92);border:1px solid rgba(160,120,255,.25);border-radius:16px;padding:18px;text-align:center;color:#e8e2ff}',
    '.nxs-lotto2 .ttl{font-size:12px;letter-spacing:2px;color:#a68ce0}',
    '.nxs-lotto2 .sub{color:#8f8aa8;font-size:12px;margin:6px 0 12px}',
    '.nxs-lw2{position:relative;width:520px;max-width:100%;height:84px;margin:0 auto;overflow:hidden;border-radius:12px;background:#0d0b1a;border:1px solid #34304a}',
    '.nxs-lm2{position:absolute;left:50%;top:0;bottom:0;width:2px;margin-left:-1px;background:#7c3aed;box-shadow:0 0 10px #7c3aed;z-index:2}',
    '.nxs-ls2{display:flex;height:100%;align-items:center;width:max-content;will-change:transform}',
    '.nxs-c2{flex:0 0 86px;width:86px;height:64px;margin-right:4px;border-radius:10px;display:flex;align-items:center;justify-content:center;font-weight:800;font-size:12px;color:#0b0a12;box-sizing:border-box;text-align:center;padding:2px}',
    '.nxs-c2.big{font-size:9px}',
    '.nxs-bonus{max-width:720px;margin:14px auto 0;background:rgba(18,15,34,.92);border:1px solid rgba(160,120,255,.25);border-radius:16px;padding:14px;text-align:center;color:#e8e2ff}',
    '.nxs-bonus .ttl{font-size:12px;letter-spacing:2px;color:#a68ce0}',
    '.nxs-bonus .sub{color:#8f8aa8;font-size:12px;margin:6px 0 10px}',
    '.nxw-motd{max-width:1200px;margin:0 auto 16px;padding:10px 16px;border-radius:12px;background:linear-gradient(135deg,rgba(124,58,237,.25),rgba(192,38,211,.25));border:1px solid rgba(160,120,255,.4);color:#f3ebff;font-weight:700;text-align:center}',
    '.nx-priv-tag{display:inline-flex;align-items:center;border-radius:20px;padding:2px 10px;font-size:11px;font-weight:800;margin-left:8px;vertical-align:middle;color:#fff;box-shadow:0 0 10px currentColor}',
    '.nxw-locked{position:fixed;inset:0;background:rgba(5,4,12,.94);z-index:99999;display:flex;align-items:center;justify-content:center;color:#ff8fa3;font-size:22px;font-weight:800;text-align:center;padding:20px}',
    '.nxw-center-btn{position:fixed;bottom:18px;left:76px;width:48px;height:48px;border-radius:14px;border:1px solid rgba(160,120,255,.4);background:rgba(30,25,55,.9);color:#cfc9ea;font-size:22px;cursor:pointer;z-index:9998;filter:grayscale(1)}',
    '.nxw-center-btn:hover{filter:grayscale(0);border-color:#7c3aed}',
    '.nxw-log-item{font-size:12px;color:#dcd6f7;padding:3px 0;border-bottom:1px solid rgba(160,120,255,.12)}'
  ].join('\n');
  var se5 = document.createElement('style'); se5.textContent = CSS5; document.head.appendChild(se5);

  /* ================= ЛОТЕРЕЯ 2.0 (60 ячеек, 16 призов) ================= */
  var LOTTO2 = [
    { label: '+10',    amount: 10,   color: '#94a3b8', chance: 3 },
    { label: '+25',    amount: 25,   color: '#4ade80', chance: 3 },
    { label: '+40',    amount: 40,   color: '#2ee87a', chance: 3 },
    { label: '+50',    amount: 50,   color: '#38bdf8', chance: 3 },
    { label: 'Пусто',  amount: 0,    color: '#3a3750', chance: 2 },
    { label: '+75',    amount: 75,   color: '#fbbf24', chance: 3 },
    { label: '+100',   amount: 100,  color: '#f97316', chance: 3 },
    { label: '+150',   amount: 150,  color: '#f472b6', chance: 3 },
    { label: 'Пусто',  amount: 0,    color: '#3a3750', chance: 2 },
    { label: '+200',   amount: 200,  color: '#a78bfa', chance: 3 },
    { label: '+300',   amount: 300,  color: '#c026d3', chance: 3 },
    { label: '+500',   amount: 500,  color: '#ff2e63', chance: 3 },
    { label: '+750',   amount: 750,  color: '#00e5ff', chance: 3 },
    { label: '+1000',  amount: 1000, color: '#ffd700', chance: 3 },
    { label: '+2000',  amount: 2000, color: '#ffe259', chance: 3 },
    { label: 'ДЖЕКПОТ 5000', amount: 5000, color: '#7dff2e', chance: 3 }
  ];
  var seq = [];
  LOTTO2.forEach(function (p) { for (var i = 0; i < p.chance; i++) seq.push(p); });
  var L2_COST = 20, CELL = 90, WIN = 520, spinning2 = false;

  function stripHTML() {
    var out = '';
    for (var i = 0; i < 60; i++) {
      var p = seq[i % seq.length];
      out += '<div class="nxs-c2' + (p.label.length > 8 ? ' big' : '') + '" style="background:' + p.color + ';box-shadow:0 0 12px ' + p.color + '55">' + p.label + '</div>';
    }
    return out;
  }
  function mountLottery() {
    var wrap = document.querySelector('#customization .nxs-wrap');
    if (!wrap || wrap.querySelector('#nxs-lotto2')) return;
    var d = document.createElement('div');
    d.className = 'nxs-lotto2'; d.id = 'nxs-lotto2';
    d.innerHTML = '<div class="ttl">— ЛОТЕРЕЯ 2.0 —</div>' +
      '<div class="sub">Одна крутка — ' + L2_COST + ' NX. 60 ячеек, 16 призов, джекпот +5000 NX!</div>' +
      '<div class="nxs-lw2"><div class="nxs-lm2"></div><div class="nxs-ls2" id="nxs-strip2">' + stripHTML() + '</div></div>' +
      '<button class="nx-btn" id="nxs-spin2" style="margin-top:14px">🎰 Крутить (' + L2_COST + ' NX)</button>' +
      '<div class="nx-note" id="nxs-lotto2-res">Удачи!</div>';
    wrap.appendChild(d);
    document.getElementById('nxs-spin2').onclick = spinLottery2;
  }
  function spinLottery2() {
    if (spinning2) return;
    var c = coinsVal();
    if (c < L2_COST) { alert('Не хватает NX: нужно ' + L2_COST + ', у тебя ' + c + '. Нажми «Пополнить».'); return; }
    setCoins(c - L2_COST);
    var st = J('nxw_stats', {}); st.spins = (st.spins || 0) + 1; S('nxw_stats', JSON.stringify(st));
    spinning2 = true;
    var strip = document.getElementById('nxs-strip2');
    if (!strip) { spinning2 = false; return; }
    strip.style.transition = 'none';
    strip.style.transform = 'translateX(0)';
    void strip.offsetWidth;
    var idx = Math.floor(Math.random() * seq.length);
    var pos = 5 * seq.length + idx;
    var off = pos * CELL + CELL / 2 - Math.min(WIN, strip.parentNode.clientWidth || WIN) / 2;
    strip.style.transition = 'transform 4.2s cubic-bezier(.15,.85,.25,1)';
    strip.style.transform = 'translateX(-' + off + 'px)';
    var res = document.getElementById('nxs-lotto2-res');
    if (res) res.textContent = 'Крутится...';
    setTimeout(function () {
      var p = seq[idx];
      if (p.amount > 0) {
        setCoins(coinsVal() + p.amount);
        var s2 = J('nxw_stats', {}); s2.wins = (s2.wins || 0) + 1; S('nxw_stats', JSON.stringify(s2));
        if (res) res.textContent = '🎉 Выпало: ' + p.label + ' NX!';
      } else {
        if (res) res.textContent = '😐 Пусто. Попробуй ещё!';
      }
      spinning2 = false;
    }, 4400);
  }

  /* ================= ЕЖЕДНЕВНЫЙ БОНУС ================= */
  function mountBonus() {
    var wrap = document.querySelector('#customization .nxs-wrap');
    if (!wrap || wrap.querySelector('#nxs-bonus2')) return;
    var st = J('nxw_stats', {});
    var claimed = st.lastBonus === todayStr();
    var b = document.createElement('div');
    b.id = 'nxs-bonus2'; b.className = 'nxs-bonus';
    b.innerHTML = '<div class="ttl">— ЕЖЕДНЕВНЫЙ БОНУС —</div>' +
      '<div class="sub">Заходи каждый день — +50 NX.</div>' +
      (claimed ? '<div class="nx-note">✅ Уже получен сегодня. Возвращайся завтра!</div>' : '<button class="nx-btn" id="nxs-bonus-btn">🎁 Забрать +50 NX</button>');
    wrap.appendChild(b);
    if (!claimed) {
      document.getElementById('nxs-bonus-btn').onclick = function () {
        var s2 = J('nxw_stats', {});
        if (s2.lastBonus === todayStr()) return;
        s2.lastBonus = todayStr(); S('nxw_stats', JSON.stringify(s2));
        setCoins(coinsVal() + 50);
        b.querySelector('.sub').innerHTML = 'Заходи каждый день — +50 NX. <span style="color:#5ad07a">Получено сегодня ✅</span>';
        var btn = document.getElementById('nxs-bonus-btn'); if (btn) btn.remove();
        alert('+50 NX! Возвращайся завтра.');
      };
    }
  }

  /* ================= ЗАЩИТА ИМЁН ================= */
  var RESERVED = ['admin', 'админ', 'администратор', 'administrator', 'moderator', 'модератор', 'мод', 'owner', 'владелец', 'root', 'страйк'];
  function isReserved(n) {
    var s = (n || '').toLowerCase();
    for (var i = 0; i < RESERVED.length; i++) if (s.indexOf(RESERVED[i]) >= 0) return true;
    return false;
  }
  function ownerOf(nick) { var m = J('nxw_nickreg', {}); return m[(nick || '').toLowerCase()] || null; }
  function registerNick(nick, pin) {
    var m = J('nxw_nickreg', {});
    m[(nick || '').toLowerCase()] = { pin: hashStr(String(pin)), ts: Date.now() };
    S('nxw_nickreg', JSON.stringify(m));
  }
  /* перехват смены имени: reserved + занятые ники под PIN */
  document.addEventListener('click', function (e) {
    var btn = e.target && e.target.closest ? e.target.closest('#nx-rename-btn') : null;
    if (!btn) return;
    var inp = document.getElementById('nx-new-nick');
    if (!inp) return;
    var v = (inp.value || '').trim();
    if (isReserved(v)) {
      e.stopImmediatePropagation(); e.preventDefault();
      alert('Это имя зарезервировано администрацией. Выбери другое.');
      return;
    }
    var own = ownerOf(v);
    var privs = J('nxw_privs', {});
    var staff = privs[v.toLowerCase()] === 'admin' || privs[v.toLowerCase()] === 'mod';
    if (own || staff) {
      var pin = prompt('Имя «' + v + '» защищено PIN-кодом владельца. Введи PIN:');
      if (pin === null) { e.stopImmediatePropagation(); e.preventDefault(); return; }
      var ok = own ? (hashStr(pin) === own.pin) : (hashStr(pin) === parseInt(L('nxw_staffpin', String(hashStr('0000'))), 10));
      if (!ok) { e.stopImmediatePropagation(); e.preventDefault(); alert('Неверный PIN.'); return; }
    }
  }, true);
  /* авто-регистрация имени с PIN */
  var lastNickReg = '';
  setInterval(function () {
    var n = readNick();
    if (n && n !== lastNickReg) {
      lastNickReg = n;
      if (!ownerOf(n)) {
        var pin = String(Math.floor(1000 + Math.random() * 9000));
        registerNick(n, pin);
        S('nxw_mypin', pin);
        alert('Твоё имя «' + n + '» защищено PIN: ' + pin + '. Запиши его — PIN нужен, чтобы вернуть имя позже. Посмотреть можно в Центре управления.');
      }
    }
  }, 1500);

  /* ================= ПРИВИЛЕГИИ (теги у ника) ================= */
  function privOf(nick) { var m = J('nxw_privs', {}); return m[(nick || '').toLowerCase()] || null; }
  function renderPrivTags() {
    var role = privOf(readNick());
    var COLORS = { admin: '#dc2626', mod: '#2563eb', vip: '#d97706' };
    var NAMES = { admin: 'АДМИН', mod: 'МОД', vip: 'VIP' };
    ['kl-nick', 'acc-name'].forEach(function (id) {
      var el = document.getElementById(id);
      if (!el || !el.parentNode) return;
      var tag = el.parentNode.querySelector('.nx-priv-tag');
      if (role && !tag) {
        var t = document.createElement('span');
        t.className = 'nx-priv-tag';
        t.style.background = COLORS[role];
        t.textContent = NAMES[role];
        el.parentNode.appendChild(t);
      } else if (!role && tag) tag.remove();
    });
  }

  /* ================= ЖУРНАЛ ВХОДОВ + СТАТИСТИКА ================= */
  function bootStats() {
    var st = J('nxw_stats', {});
    st.visits = (st.visits || 0) + 1;
    S('nxw_stats', JSON.stringify(st));
    var nick = readNick();
    if (nick) {
      var log = J('nxw_loginlog', []);
      log.unshift({ nick: nick, t: Date.now() });
      if (log.length > 200) log.length = 200;
      S('nxw_loginlog', JSON.stringify(log));
    }
    /* минуты на сайте */
    setInterval(function () {
      if (document.hidden) return;
      var s = J('nxw_stats', {});
      s.minutes = (s.minutes || 0) + 1;
      S('nxw_stats', JSON.stringify(s));
    }, 60000);
    /* счётчик покупок */
    setInterval(function () {
      var o = J('nxs_owned', []);
      var prev = J('nxw_lastowned', -1);
      if (prev >= 0 && o.length > prev) {
        var s2 = J('nxw_stats', {});
        s2.purchases = (s2.purchases || 0) + (o.length - prev);
        S('nxw_stats', JSON.stringify(s2));
      }
      S('nxw_lastowned', o.length);
    }, 2000);
  }

  /* ================= МОТД (объявление дня) ================= */
  function mountMotd() {
    var wrap = document.querySelector('#customization .nxs-wrap');
    if (!wrap) return;
    var msg = L('nxw_motd', '');
    var old = wrap.querySelector('.nxw-motd');
    if (!msg) { if (old) old.remove(); return; }
    if (!old) { old = document.createElement('div'); old.className = 'nxw-motd'; wrap.insertBefore(old, wrap.firstChild); }
    old.textContent = '📢 ' + msg;
  }

  /* ================= ЧЁРНЫЙ СПИСОК ================= */
  function checkBlacklist() {
    var bl = J('nxw_blacklist', []);
    var n = readNick().toLowerCase();
    var el = document.getElementById('nxw-locked');
    if (n && bl.indexOf(n) >= 0) {
      if (!el) {
        var d = document.createElement('div');
        d.id = 'nxw-locked'; d.className = 'nxw-locked';
        d.textContent = '🚫 Твой аккаунт заблокирован администрацией.';
        document.body.appendChild(d);
      }
    } else if (el) el.remove();
  }

  /* ================= КОШЕЛЬКИ: начисление игроку по нику ================= */
  function mountWallet() {
    var nick = readNick().toLowerCase();
    if (!nick) return;
    var w = J('nxw_wallets', {});
    if (w[nick]) {
      var amt = w[nick]; delete w[nick];
      S('nxw_wallets', JSON.stringify(w));
      setCoins(coinsVal() + amt);
      alert('💵 Тебе начислено ' + amt + ' NX от администрации!');
    }
  }

  /* ================= ЦЕНТР УПРАВЛЕНИЯ (админ) ================= */
  function centerPanel() {
    if (!isAdmin()) return;
    var m = document.createElement('div');
    m.className = 'nxw-modal';
    m.innerHTML = '<div class="nxw-modal-box"><div class="nxw-modal-title">⚙ ЦЕНТР УПРАВЛЕНИЯ</div>' +
      '<div class="nxw-admin-row" style="justify-content:center">' +
      '<button class="nx-btn" data-act="log">📖 Журнал входов</button>' +
      '<button class="nx-btn" data-act="priv">⭐ Привилегии</button>' +
      '<button class="nx-btn" data-act="black">🚫 Чёрный список</button>' +
      '<button class="nx-btn" data-act="motd">📢 Объявление</button>' +
      '<button class="nx-btn" data-act="give">💰 Начислить игроку</button>' +
      '<button class="nx-btn" data-act="stats">📊 Статистика</button>' +
      '<button class="nx-btn" data-act="pins">🔑 PIN</button>' +
      '</div><button class="nxw-gal-close" id="nxc-close">Закрыть</button></div>';
    document.body.appendChild(m);
    m.querySelector('#nxc-close').onclick = function () { m.remove(); };
    m.onclick = function (e) { if (e.target === m) m.remove(); };
    m.querySelectorAll('[data-act]').forEach(function (b) {
      b.onclick = function () { m.remove(); centerAct(b.getAttribute('data-act')); };
    });
  }
  function centerAct(act) {
    if (act === 'log') {
      var log = J('nxw_loginlog', []);
      alert('📖 ЖУРНАЛ ВХОДОВ (последние ' + Math.min(log.length, 30) + '):\n\n' +
        (log.length ? log.slice(0, 30).map(function (r) { return fmtTime(r.t) + ' — ' + r.nick; }).join('\n') : 'Пока пусто'));
    }
    if (act === 'priv') {
      var nick = prompt('Ник игрока:');
      if (!nick) return;
      var role = prompt('Роль: vip / mod / admin (или "убрать"):');
      if (!role) return;
      role = role.toLowerCase().trim();
      var m = J('nxw_privs', {});
      if (role === 'убрать' || role === '') delete m[nick.toLowerCase()];
      else if (['vip', 'mod', 'admin'].indexOf(role) >= 0) m[nick.toLowerCase()] = role;
      else { alert('Роль: vip, mod или admin'); return; }
      S('nxw_privs', JSON.stringify(m));
      renderPrivTags();
      alert('Готово! Привилегия обновлена.');
    }
    if (act === 'black') {
      var nick2 = prompt('Ник для блокировки (или "разбан <ник>"):');
      if (!nick2) return;
      var bl = J('nxw_blacklist', []);
      if (nick2.toLowerCase().indexOf('разбан') === 0) {
        var un = nick2.split(' ')[1] || '';
        bl = bl.filter(function (x) { return x !== un.toLowerCase(); });
        alert('Ник ' + un + ' разбанен.');
      } else {
        bl.push(nick2.toLowerCase());
        alert('Ник ' + nick2 + ' заблокирован.');
      }
      S('nxw_blacklist', JSON.stringify(bl));
      checkBlacklist();
    }
    if (act === 'motd') {
      var msg = prompt('Текст объявления дня (пусто = убрать):', L('nxw_motd', ''));
      if (msg === null) return;
      S('nxw_motd', msg.trim());
      mountMotd();
      alert('Объявление обновлено!');
    }
    if (act === 'give') {
      var nick3 = prompt('Ник игрока:');
      if (!nick3) return;
      var amt = parseInt(prompt('Сколько NX начислить:'), 10) || 0;
      if (amt <= 0) return;
      var w = J('nxw_wallets', {});
      w[nick3.toLowerCase()] = (w[nick3.toLowerCase()] || 0) + amt;
      S('nxw_wallets', JSON.stringify(w));
      alert('Начислено ' + amt + ' NX игроку ' + nick3 + '. Он получит при следующем заходе.');
    }
    if (act === 'stats') {
      var st = J('nxw_stats', {});
      var wallets = J('nxw_wallets', {});
      var total = 0; Object.keys(wallets).forEach(function (k) { total += wallets[k]; });
      alert('📊 СТАТИСТИКА:\n\nВходов: ' + (st.visits || 0) +
        '\nМинут на сайте: ' + (st.minutes || 0) +
        '\nПокупок: ' + (st.purchases || 0) +
        '\nКруток лотереи: ' + (st.spins || 0) +
        '\nПобед в лотерее: ' + (st.wins || 0) +
        '\nОжидает выдачи игрокам: ' + total + ' NX');
    }
    if (act === 'pins') {
      var mypin = L('nxw_mypin', '—');
      var staffpin = prompt('Новый PIN для ники администрации (пусто = не менять):');
      if (staffpin) S('nxw_staffpin', String(hashStr(staffpin)));
      alert('🔑 Твой PIN имени: ' + mypin + '\nPIN персонала изменён: ' + (staffpin ? 'да' : 'нет'));
    }
  }
  function injectCenterBtn() {
    if (document.getElementById('nxw-center-btn')) return;
    var b = document.createElement('button');
    b.id = 'nxw-center-btn'; b.className = 'nxw-center-btn'; b.title = 'Центр управления (админ)';
    b.textContent = '⚙';
    b.onclick = centerPanel;
    document.body.appendChild(b);
  }

  /* ================= СТАРТ ================= */
  function boot5() {
    bootStats();
    checkBlacklist();
    injectCenterBtn();
    renderPrivTags();
    setInterval(function () {
      mountMotd();
      mountBonus();
      mountLottery();
      checkBlacklist();
      renderPrivTags();
      mountWallet();
    }, 1200);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot5);
  else boot5();
})();
