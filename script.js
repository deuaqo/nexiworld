/* ============================================================
   NexiWorld — логика сайта
   ============================================================ */

const PAY_URL = 'https://yoomoney.ru/quickpay/confirm?receiver=4100XXXXXXXXXX';
const SERVER_IP = 'nexiworld.mc.klauncher.gg';

const RANKS = [
    { icon: '🌟', name: 'VIP',         desc: 'Стартовый набор для знакомства с миром.',       price: 0 },
    { icon: '💎', name: 'Элита',       desc: 'Увеличенный радиус привата и скрытые локации.', price: 50 },
    { icon: '🦇', name: 'Вампир',      desc: 'Телепортация к друзьям и быстрый /home.',       price: 75 },
    { icon: '🎩', name: 'Босс',        desc: 'Двойной лимит блоков и декоративные материалы.', price: 99 },
    { icon: '🔱', name: 'Властелин',   desc: 'Защита от гриферов и приоритет в помощи.',      price: 149 },
    { icon: '🏰', name: 'Правитель',   desc: 'Редкие компоненты и сложные механизмы.',        price: 199 },
    { icon: '🏛️', name: 'President',  desc: 'Увеличенный дроп и эксклюзивное оружие.',       price: 250 },
    { icon: '😈', name: 'Владыка',     desc: 'Безлимитный приват, секретные биомы и VIP-чат.', price: 400 },
    { icon: '🕊️', name: 'Серафим',   desc: 'Персональный титул, плащ и приоритет везде.',   price: 700 },
    { icon: '👼', name: 'Ангел',       desc: 'Полный доступ ко всем режимам и бонусы x2.',    price: 1000 },
    { icon: '⭐', name: 'NexiPremium', desc: 'Свои миры и события на сервере.',               price: 1500 },
    { icon: '⚡', name: 'Nexi',        desc: 'Максимальная привилегия: все возможности и особый статус.', price: 2000 }
];

/* ===== АККАУНТЫ (хранятся в браузере) ===== */
function getUsers()        { try { return JSON.parse(localStorage.getItem('nw_users') || '{}'); } catch(e){ return {}; } }
function saveUsers(u)      { localStorage.setItem('nw_users', JSON.stringify(u)); }
function currentNick()     { return localStorage.getItem('nw_current') || null; }
function userKey(n)        { return 'nw_data_' + n; }
function getUserData(n)    { try { return JSON.parse(localStorage.getItem(userKey(n)) || '{"ranks":[],"purchases":[]}'); } catch(e){ return {ranks:[],purchases:[]}; } }
function saveUserData(n,d) { localStorage.setItem(userKey(n), JSON.stringify(d)); }

/* ===== ЧАТЫ ===== */
let chats = [
    { id: 1, name: 'Поддержка NexiWorld', msgs: [{ from: 'them', text: 'Привет! Чем помочь?' }] },
    { id: 2, name: 'Админ Alex',          msgs: [] },
    { id: 3, name: 'Модератор Лена',      msgs: [] }
];
let activeChat = 1;

let PUNISHMENTS = [];
let punishFilter = 'all';
let punishQuery = '';
let currentPay = { name: '', price: 0 };
let mode = 'pay';
let authMode = 'login';

/* ===== ПЕРЕКЛЮЧЕНИЕ СТРАНИЦ ===== */
function showPage(id) {
    document.querySelectorAll('.page').forEach(p => p.classList.remove('visible'));
    const page = document.getElementById(id);
    if (page) page.classList.add('visible');
    document.querySelectorAll('.main-nav a').forEach(a => {
        a.classList.toggle('active', a.dataset.page === id);
    });
    window.scrollTo(0, 0);
    return false;
}

document.querySelectorAll('[data-page]').forEach(el => {
    el.addEventListener('click', e => {
        if (el.tagName === 'A' && el.getAttribute('href').startsWith('http')) return;
        e.preventDefault();
        showPage(el.dataset.page);
    });
});

/* ===== МЕНЮ АККАУНТА ===== */
const accBtn = document.getElementById('account-btn');
const accMenu = document.getElementById('account-menu');

accBtn.addEventListener('click', e => {
    e.stopPropagation();
    if (!currentNick()) { openAuth('login'); return; }
    accMenu.classList.toggle('open');
});
document.addEventListener('click', e => {
    if (!accMenu.contains(e.target) && e.target !== accBtn) accMenu.classList.remove('open');
});

function doLogout() {
    localStorage.removeItem('nw_current');
    updateAccountUI();
    showPage('home');
    alert('Вы вышли из аккаунта.');
    return false;
}

function updateAccountUI() {
    const nick = currentNick();
    if (nick) {
        accBtn.textContent = '👤 ' + nick;
        document.getElementById('acc-name').textContent = nick;
        document.getElementById('acc-status').textContent = 'вход выполнен';
        document.getElementById('acc-avatar').textContent = nick.slice(0, 2).toUpperCase();
    } else {
        accBtn.textContent = '👤 Войти';
        document.getElementById('acc-name').textContent = 'Гость';
        document.getElementById('acc-status').textContent = 'не выполнен вход';
        document.getElementById('acc-avatar').textContent = 'NX';
    }
    renderAccount();
}

/* ===== ВХОД / РЕГИСТРАЦИЯ ===== */
function openAuth(m) {
    authMode = m;
    document.getElementById('auth-nick').value = '';
    document.getElementById('auth-pass').value = '';
    if (m === 'login') {
        document.getElementById('auth-icon').textContent = '🔐';
        document.getElementById('auth-title').textContent = 'Вход в аккаунт';
        document.getElementById('auth-btn').textContent = 'Войти';
        document.getElementById('auth-switch-text').textContent = 'Нет аккаунта?';
        document.getElementById('auth-switch-link').textContent = 'Зарегистрируйся';
    } else {
        document.getElementById('auth-icon').textContent = '📝';
        document.getElementById('auth-title').textContent = 'Регистрация';
        document.getElementById('auth-btn').textContent = 'Создать аккаунт';
        document.getElementById('auth-switch-text').textContent = 'Уже есть аккаунт?';
        document.getElementById('auth-switch-link').textContent = 'Войти';
    }
    document.getElementById('auth-overlay').classList.add('open');
}
function closeAuth() { document.getElementById('auth-overlay').classList.remove('open'); }
function switchAuth() { openAuth(authMode === 'login' ? 'reg' : 'login'); }

function doAuth() {
    const nick = document.getElementById('auth-nick').value.trim();
    const pass = document.getElementById('auth-pass').value;
    if (!/^[A-Za-z0-9_]{3,16}$/.test(nick)) {
        alert('Ник: 3–16 символов, английские буквы, цифры, подчёркивание.');
        return;
    }
    if (pass.length < 4) {
        alert('Пароль минимум 4 символа.');
        return;
    }
    const users = getUsers();
    if (authMode === 'reg') {
        if (users[nick]) { alert('Такой ник уже зарегистрирован. Просто войди.'); return; }
        users[nick] = pass;
        saveUsers(users);
        localStorage.setItem('nw_current', nick);
        saveUserData(nick, { ranks: [], purchases: [] });
        closeAuth();
        updateAccountUI();
        alert('Аккаунт создан! Ты вошёл как ' + nick);
    } else {
        if (!users[nick]) { alert('Такого аккаунта нет. Зарегистрируйся.'); return; }
        if (users[nick] !== pass) { alert('Неверный пароль.'); return; }
        localStorage.setItem('nw_current', nick);
        closeAuth();
        updateAccountUI();
        alert('С возвращением, ' + nick + '!');
    }
}
document.getElementById('auth-overlay').addEventListener('click', function (e) {
    if (e.target === this) closeAuth();
});

/* ===== ЧАТ ПОМОЩИ ===== */
function openHelp() {
    document.getElementById('chat-widget').classList.add('open');
    renderChatList();
    selectChat(activeChat);
}
function closeHelp() { document.getElementById('chat-widget').classList.remove('open'); }
document.getElementById('help-btn').addEventListener('click', openHelp);

function renderChatList() {
    document.getElementById('chat-list').innerHTML = chats.map(c => {
        const last = c.msgs.length ? c.msgs[c.msgs.length - 1].text.slice(0, 24) + '…' : 'Нет сообщений';
        return '<div class="chat-item' + (c.id === activeChat ? ' active' : '') + '" onclick="selectChat(' + c.id + ')">' +
               '<b>' + esc(c.name) + '</b><span>' + esc(last) + '</span></div>';
    }).join('');
}

function selectChat(id) {
    activeChat = id;
    const chat = chats.find(c => c.id === id);
    document.getElementById('chat-title').textContent = chat.name;
    const box = document.getElementById('chat-messages');
    box.innerHTML = chat.msgs.length
        ? chat.msgs.map(m => '<div class="msg ' + (m.from === 'me' ? 'me' : 'them') + '">' + esc(m.text) + '</div>').join('')
        : '<div class="chat-empty muted">Напиши первое сообщение — поддержка ответит.</div>';
    renderChatList();
    box.scrollTop = box.scrollHeight;
}

function sendMsg() {
    const input = document.getElementById('chat-input');
    const text = input.value.trim();
    if (!text) return;
    const chat = chats.find(c => c.id === activeChat);
    chat.msgs.push({ from: 'me', text });
    input.value = '';
    setTimeout(() => {
        chat.msgs.push({ from: 'them', text: 'Принял! Сейчас посмотрю, минутку 🙂' });
        if (activeChat === chat.id) selectChat(chat.id); else renderChatList();
    }, 1200);
    selectChat(chat.id);
}
document.getElementById('chat-input').addEventListener('keydown', e => {
    if (e.key === 'Enter') sendMsg();
});

/* ===== ОНЛАЙН ===== */
async function fetchOnline() {
    const num   = document.getElementById('online-num');
    const foot  = document.getElementById('footer-online');
    const srvEl = document.getElementById('server-online');
    const badge = document.getElementById('badge');
    const list  = document.getElementById('players-list');
    try {
        const res = await fetch('/api/players');
        const data = await res.json();
        if (!data.ok) throw new Error('offline');
        const txt = data.count + ' / ' + data.max;
        if (num)   num.textContent = txt;
        if (foot)  foot.textContent = txt;
        if (srvEl) srvEl.textContent = txt;
        if (badge) {
            badge.textContent = '● В СЕТИ';
            badge.style.color = 'var(--green)';
            badge.style.background = 'rgba(34,197,94,.15)';
        }
        if (list) {
            list.innerHTML = data.players.length
                ? '<div class="players-label">СЕЙЧАС ИГРАЮТ</div><div class="players-tags">' +
                  data.players.map(p => '<span class="player-tag">' + esc(p) + '</span>').join('') + '</div>'
                : '<div class="players-label muted">СЕЙЧАС НИКОГО НЕТ — БУДЬ ПЕРВЫМ!</div>';
        }
    } catch (e) {
        if (num)   num.textContent = '— / 10';
        if (foot)  foot.textContent = '—';
        if (badge) { badge.textContent = '● ОФФЛАЙН'; badge.style.color = 'var(--red)'; badge.style.background = 'rgba(239,68,68,.15)'; }
        if (list)  list.innerHTML = '<div class="players-label muted">СЕРВЕР НЕ ОТВЕЧАЕТ — запусти server.js и открой сайт через http://localhost:3000</div>';
    }
}

/* ===== НАКАЗАНИЯ ===== */
async function loadPunishments() {
    try {
        const res = await fetch('/api/punishments');
        const data = await res.json();
        if (!data.ok) return;
        PUNISHMENTS = [
            ...data.bans.map(b => ({ name: b.player, type: 'Бан', reason: b.reason || '—', created: b.date || '', expires: b.expires || 'forever', source: b.by || 'Сервер', status: b.status || 'Активен' })),
            ...data.mutes.map(m => ({ name: m.player, type: 'Мут', reason: m.reason || '—', created: m.date || '', expires: m.expires || 'forever', source: m.by || 'Сервер', status: m.status || 'Активен' }))
        ];
        renderPunishments();
    } catch (e) { /* сервер не запущен — молча ждём */ }
}

function renderPunishments() {
    const body = document.getElementById('punish-body');
    if (!body) return;
    const rows = PUNISHMENTS.filter(p => {
        if (punishFilter === 'Освобождён') return p.status === 'Освобождён';
        if (punishFilter !== 'all' && p.type !== punishFilter) return false;
        if (punishFilter !== 'all' && p.status === 'Освобождён') return false;
        if (punishQuery) {
            const q = punishQuery.toLowerCase();
            return (p.name + ' ' + p.reason + ' ' + p.source).toLowerCase().includes(q);
        }
        return true;
    });
    if (!rows.length) {
        body.innerHTML = '<tr><td colspan="6" style="text-align:center;color:var(--muted)">Ничего не найдено. Возможно, наказаний нет 🙂</td></tr>';
        return;
    }
    body.innerHTML = rows.map(p => {
        const rel = p.status === 'Освобождён';
        const tc = p.type === 'Бан' ? 'var(--red)' : '#f97316';
        return '<tr>' +
            '<td class="pname">' + esc(p.name) + '</td>' +
            '<td>' + esc(p.reason) + '</td>' +
            '<td><span class="ptype" style="color:' + tc + ';border-color:' + tc + '">' + p.type + '</span></td>' +
            '<td style="color:var(--muted)">' + esc(p.created || '—') + '</td>' +
            '<td style="color:var(--muted)">' + esc(p.source || '—') + '</td>' +
            '<td><span class="' + (rel ? 'stat-released' : 'stat-active') + '">' + (rel ? 'Освобождён' : 'Активен') + '</span></td>' +
            '</tr>';
    }).join('');
}

document.querySelectorAll('.tab').forEach(tab => {
    tab.addEventListener('click', () => {
        document.querySelectorAll('.tab').forEach(t => t.classList.remove('active', 'green-active'));
        tab.classList.add(tab.dataset.filter === 'Освобождён' ? 'green-active' : 'active');
        punishFilter = tab.dataset.filter;
        renderPunishments();
    });
});
const searchInput = document.getElementById('punish-search');
if (searchInput) searchInput.addEventListener('input', e => { punishQuery = e.target.value; renderPunishments(); });

/* ===== КАРТОЧКИ ===== */
function renderCards() {
    const grid = document.getElementById('cards-grid');
    if (!grid) return;
    grid.innerHTML = RANKS.map(r =>
        '<div class="card">' +
        '<span class="card-icon">' + r.icon + '</span>' +
        '<h3>' + r.name + '</h3>' +
        '<p>' + r.desc + '</p>' +
        (r.price === 0
            ? '<span class="price" style="color:var(--green)">Бесплатно</span><button class="btn-free" onclick="buyRank(\'' + r.name + '\')">Получить</button>'
            : '<span class="price">' + r.price + ' ₽</span><button class="btn-buy" onclick="buyRank(\'' + r.name + '\')">Купить</button>')
        + '</div>'
    ).join('');
}

/* ===== ПОКУПКА: сразу на аккаунт ===== */
function buyRank(name) {
    const rank = RANKS.find(r => r.name === name);
    if (!rank) return;
    if (!currentNick()) {
        alert('Сначала войди в аккаунт — покупка привяжется к твоему нику.');
        openAuth('login');
        return;
    }
    mode = rank.price === 0 ? 'free' : 'pay';
    currentPay = { name: rank.name, price: rank.price };
    resetModal();
    document.getElementById('pay-icon').textContent = rank.price === 0 ? '🎁' : '💳';
    document.getElementById('pay-title').textContent = (rank.price === 0 ? 'Получение: ' : 'Оплата: ') + rank.name;
    document.getElementById('pay-price').textContent = rank.price === 0 ? 'Бесплатно' : rank.price + ' ₽';
    const note = document.getElementById('pay-note');
    note.style.display = 'block';
    note.textContent = rank.price === 0
        ? 'Привилегия выдастся на сервере и появится на твоём аккаунте.'
        : 'После оплаты привилегия появится на твоём аккаунте.';
    document.getElementById('pay-nick').value = currentNick();
    document.getElementById('pay-overlay').classList.add('open');
}

function closePay() { document.getElementById('pay-overlay').classList.remove('open'); }

function resetModal() {
    document.getElementById('result-block').style.display = 'none';
    document.getElementById('result-block').innerHTML = '';
    document.getElementById('result-block').className = 'result-block';
    const btn = document.getElementById('pay-btn');
    btn.style.display = 'block'; btn.disabled = false;
    btn.textContent = mode === 'free' ? 'Получить' : 'Перейти к оплате';
}
document.getElementById('pay-overlay').addEventListener('click', function (e) {
    if (e.target === this) closePay();
});

function doPay() {
    const nick = document.getElementById('pay-nick').value.trim() || currentNick();
    if (!/^[A-Za-z0-9_]{3,16}$/.test(nick)) {
        alert('Введи корректный ник.');
        return;
    }
    if (mode === 'free') requestFree(nick); else submitPaid(nick);
}

function addToAccount(nick, rankName, price, icon) {
    const data = getUserData(nick);
    if (price === 0) {
        if (!data.ranks.some(r => r.name === rankName)) {
            data.ranks.push({ icon: icon, name: rankName, status: 'активна', date: new Date().toLocaleDateString() });
        }
    }
    data.purchases.push({ name: rankName, price: price, date: new Date().toLocaleDateString() });
    saveUserData(nick, data);
    updateAccountUI();
}

async function requestFree(nick) {
    const btn = document.getElementById('pay-btn');
    const result = document.getElementById('result-block');
    btn.disabled = true; btn.textContent = 'Выдаём...';
    try {
        const res = await fetch('/api/free', {
            method: 'POST', headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ nick })
        });
        const data = await res.json();
        if (data.ok) {
            btn.style.display = 'none';
            result.className = 'result-block ok';
            result.innerHTML = '🎉 <b>Готово!</b><br>Зайди на сервер — будет объявление о VIP.<br>Привилегия уже на твоём аккаунте!';
            addToAccount(nick, 'VIP', 0, '🌟');
        } else throw new Error(data.error);
    } catch (e) {
        btn.disabled = false; btn.textContent = 'Получить';
        result.className = 'result-block err';
        result.innerHTML = '⚠️ Нет связи с сервером. Запусти <b>server.js</b> и открой сайт через <b>http://localhost:3000</b>.<br>Привилегия всё равно записана на аккаунт локально.';
        addToAccount(nick, 'VIP', 0, '🌟');
    }
    result.style.display = 'block';
}

function submitPaid(nick) {
    if (PAY_URL.includes('XXXXXXXXXX')) {
        addToAccount(nick, currentPay.name, currentPay.price, (RANKS.find(r => r.name === currentPay.name) || {}).icon || '⭐');
        alert('Платёжный сервис пока не подключён, но покупка записана на аккаунт. Подключи ЮMoney в PAY_URL, чтобы принимать реальные деньги.');
        closePay();
        showPage('priv');
        return;
    }
    addToAccount(nick, currentPay.name, currentPay.price, (RANKS.find(r => r.name === currentPay.name) || {}).icon || '⭐');
    const url = PAY_URL + '&quickpay-form=button&paymentType=AC&sum=' + currentPay.price +
                '&label=' + encodeURIComponent('nx|' + nick + '|' + currentPay.name);
    window.open(url, '_blank');
    closePay();
    showPage('priv');
}

/* ===== КАБИНЕТ ===== */
function renderAccount() {
    const nick = currentNick();
    const privPanel = document.getElementById('priv-panel');
    const purPanel = document.getElementById('purchased-panel');

    if (!nick) {
        if (privPanel) privPanel.innerHTML = '<p class="muted">Войдите в аккаунт, чтобы увидеть привилегии.</p><button class="btn btn-primary" onclick="openAuth(\'login\')">Войти</button>';
        if (purPanel) purPanel.innerHTML = '<p class="muted">Войдите в аккаунт, чтобы увидеть покупки.</p><button class="btn btn-primary" onclick="openAuth(\'login\')">Войти</button>';
        return;
    }

    const data = getUserData(nick);
    if (privPanel) privPanel.innerHTML = data.ranks.length
        ? data.ranks.map(r => '<div class="player-tag" style="margin-bottom:8px">' + r.icon + ' ' + esc(r.name) + ' — ' + r.status + ' (' + esc(r.date) + ')</div>').join('')
        : '<p class="muted">Привилегий пока нет. <a href="#" style="color:var(--violet2)" onclick="showPage(\'shop\');return false">В магазин →</a></p>';

    if (purPanel) purPanel.innerHTML = data.purchases.length
        ? data.purchases.map(p => '<div class="player-tag" style="margin-bottom:8px">📦 ' + esc(p.name) + ' — ' + p.price + ' ₽ (' + esc(p.date) + ')</div>').join('')
        : '<p class="muted">Покупок пока нет.</p>';
}

/* ===== МЕЛОЧИ ===== */
function esc(t) { const d = document.createElement('div'); d.textContent = t; return d.innerHTML; }
function copyIP() { navigator.clipboard.writeText(SERVER_IP).then(() => alert('IP скопирован: ' + SERVER_IP)); }

/* ===== ЗАПУСК ===== */
showPage('home');
updateAccountUI();
renderCards();
renderPunishments();
fetchOnline();
loadPunishments();
setInterval(fetchOnline, 15000);
setInterval(loadPunishments, 30000);
