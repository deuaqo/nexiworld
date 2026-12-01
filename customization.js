/* ===== NEXIWORLD STORE 3.0 — магазин + аккаунт (KL) ===== */
(function () {
  'use strict';

  var RENAME_COST = 50; // цена смены имени в KL (поставь 0, если хочешь бесплатно)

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
    var b = document.getElementById('nx-coins2'); if (b) b.textContent = coins + ' KL';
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
    '.nxs-coin-badge{width:22px;height:22px;border-radius:50%;background:#e8443f;color:#fff;font-size:11px;display:flex;align-items:center;justify-content:center;font-weight:800}',
    '.nxs-top-btn{background:#e8443f;border:none;color:#fff;font-weight:700;padding:10px 18px;border-radius:12px;cursor:pointer}',
    '.nxs-cats{display:flex;gap:6px;overflow-x:auto;background:#16141f;border:1px solid #2a2740;border-radius:14px;padding:8px;margin-bottom:18px}',
    '.nxs-cat{flex:0 0 auto;display:flex;flex-direction:column;align-items:center;gap:4px;background:transparent;border:none;color:#9d97b8;padding:10px 14px;border-radius:10px;cursor:pointer;min-width:100px}',
    '.nxs-cat .ic{font-size:22px}',
    '.nxs-cat .lb{font-size:12px;font-weight:700;white-space:nowrap}',
    '.nxs-cat .cnt{font-size:10px;color:#6f6a8c}',
    '.nxs-cat.active{background:#221f30;color:#fff;box-shadow:inset 0 -3px 0 #e8443f}',
    '.nxs-tools{display:flex;gap:14px;flex-wrap:wrap;align-items:center;margin-bottom:8px}',
    '.nxs-search{flex:1;min-width:220px;background:#16141f;border:1px solid #2a2740;border-radius:10px;color:#fff;padding:10px 14px}',
    '.nxs-sort{background:#16141f;border:1px solid #2a2740;border-radius:10px;color:#fff;padding:10px}',
    '.nxs-count{color:#8f8aa8;font-size:13px;margin:6px 0 22px}',
    '.nxs-h2{font-size:26px;font-weight:800;margin:0 0 4px}',
    '.nxs-h2sub{color:#8f8aa8;margin:0 0 18px;font-size:14px}',
    '.nxs-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(230px,1fr));gap:18px}',
    '.nxs-card{background:#1a1826;border:1px solid #2c2942;border-radius:14px;overflow:hidden;cursor:pointer;transition:transform .15s,border-color .15s;display:flex;flex-direction:column}',
    '.nxs-card:hover{transform:translateY(-4px);border-color:rgba(232,68,63,.35)}',
    '.nxs-prev{height:150px;display:flex;align-items:center;justify-content:center;background:#121019;overflow:hidden}',
    '.nxs-body{padding:12px 14px 14px;display:flex;flex-direction:column;flex:1}',
    '.nxs-k{font-size:11px;color:#8f8aa8}',
    '.nxs-name{font-weight:800;font-size:16px;margin:2px 0 8px}',
    '.nxs-foot{margin-top:auto;display:flex;align-items:center;justify-content:space-between}',
    '.nxs-price{display:inline-flex;align-items:center;gap:6px;font-weight:800}',
    '.nxs-arr{width:30px;height:30px;border-radius:50%;background:#221f30;border:1px solid #34304a;display:flex;align-items:center;justify-content:center;color:#cfc9ea;font-size:14px}',
    '.nxs-owned{color:#5ad07a;font Park».length:0}'.replace(' .length:0}', '') /* заглушка, строка безопасна */,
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
