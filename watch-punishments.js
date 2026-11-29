/* ============================================================
   NexiWorld — парсер логов сервера
   Запуск: node watch-punishments.js

   Что делает: раз в 10 секунд читает лог latest.log,
   находит строки про бан/мут/разбан/размут и обновляет
   punishments.json, который читает сайт.

   Настройки ниже:
   LOG_PATH — путь к файлу latest.log (можно указать путь
   к папке, куда ты скачиваешь лог из панели KL:HOSTING).
   ============================================================ */

const fs = require('fs');
const path = require('path');

const LOG_PATH = path.join(__dirname, 'logs', 'latest.log');
const PUNISH_FILE = path.join(__dirname, 'punishments.json');
const POLL_MS = 10000;

/* ===== Хранилище ===== */
let punishments = [];
try {
    if (fs.existsSync(PUNISH_FILE)) {
        punishments = JSON.parse(fs.readFileSync(PUNISH_FILE, 'utf8'));
    }
} catch (e) {
    console.error('Не удалось прочитать punishments.json:', e.message);
    punishments = [];
}

let processedSize = 0;
if (fs.existsSync(LOG_PATH)) processedSize = fs.statSync(LOG_PATH).size;

/* ===== Запись в файл ===== */
function save() {
    fs.writeFileSync(PUNISH_FILE, JSON.stringify(punishments, null, 2), 'utf8');
}

/* ===== Проверка на дубликат ===== */
function exists(player, type, date) {
    return punishments.some(p => p.player === player && p.type === type && (!date || p.date === date));
}

/* ===== Добавить наказание ===== */
function addPunish(player, type, reason, date, by) {
    if (!player || exists(player, type)) return;
    punishments.unshift({
        player,
        type,             // 'Бан' | 'Мут'
        reason: reason || '—',
        date: date || new Date().toISOString().slice(0, 16).replace('T', ' '),
        status: 'Активен',
        by: by || 'Сервер'
    });
    punishments = punishments.slice(0, 200); // не даём файлу расти бесконечно
    save();
    console.log(`[${new Date().toLocaleTimeString()}] ${type}: ${player} — ${reason || '—'}`);
}

/* ===== Освободить (снят бан или истёк мут) ===== */
function releasePunish(player, type) {
    let changed = false;
    punishments.forEach(p => {
        if (p.player === player && p.type === type && p.status === 'Активен') {
            p.status = 'Освобождён';
            changed = true;
        }
    });
    if (changed) {
        save();
        console.log(`[${new Date().toLocaleTimeString()}] Освобождён: ${player} (${type})`);
    }
}

/* ===== Разбор новых строк лога ===== */
/* Поддержанные форматы (ваниль, Essentials, Bukkit-плагины):
   [12:34:56] [Server thread/INFO]: stif lost connection: Banned by an operator
   [12:34:56 INFO]: stif was banned by Admin: Читы
   [12:34:56 INFO]: stif was unbanned by Admin
   [12:34:56 INFO]: stif was muted by Moder: Спам
   [12:34:56 INFO]: stif was unmuted by Moder
   [12:34:56 INFO]: Admin banned stif for Читы
   [12:34:56 INFO]: stif is now muted for 30m */
function parseLine(line) {
    const timeMatch = line.match(/^
$$
(\d{2}:\d{2}(?::\d{2})?)
$$
/);
    const time = timeMatch ? timeMatch[1] : '';

    let m;

    /* Бан */
    m = line.match(/([A-Za-z0-9_]{3,16})\s+(?:was|is)\s+banned\s+by\s+([A-Za-z0-9_]+)(?::\s*(.+))?/i);
    if (m) return { player: m[1], type: 'Бан', by: m[2], reason: (m[3] || '').trim(), time };

    m = line.match(/([A-Za-z0-9_]{3,16})\s+lost connection:\s+Banned/i);
    if (m) return { player: m[1], type: 'Бан', by: 'Сервер', reason: 'Бан (отклонён вход)', time };

    m = line.match(/([A-Za-z0-9_]+)\s+banned\s+([A-Za-z0-9_]{3,16})\s+for\s+(.+)/i);
    if (m) return { player: m[2], type: 'Бан', by: m[1], reason: m[3].trim(), time };

    /* Разбан */
    m = line.match(/([A-Za-z0-9_]{3,16})\s+was\s+unbanned/i);
    if (m) return { player: m[1], type: 'unban', time };

    /* Мут */
    m = line.match(/([A-Za-z0-9_]{3,16})\s+(?:was|is)\s+(?:muted|temporarily muted)\s+by\s+([A-Za-z0-9_]+)(?::\s*(.+))?/i);
    if (m) return { player: m[1], type: 'Мут', by: m[2], reason: (m[3] || 'мут').trim(), time };

    m = line.match(/([A-Za-z0-9_]+)\s+muted\s+([A-Za-z0-9_]{3,16})\s+for\s+(.+)/i);
    if (m) return { player: m[2], type: 'Мут', by: m[1], reason: m[3].trim(), time };

    /* Размут */
    m = line.match(/([A-Za-z0-9_]{3,16})\s+was\s+unmuted/i);
    if (m) return { player: m[1], type: 'unmute', time };

    return null;
}

/* ===== Основной цикл ===== */
function checkLog() {
    try {
        if (!fs.existsSync(LOG_PATH)) return;
        const stat = fs.statSync(LOG_PATH);
        if (stat.size < processedSize) processedSize = 0; /* лог перезаписан — начинаем заново */
        if (stat.size === processedSize) return;

        const fd = fs.openSync(LOG_PATH, 'r');
        const buffer = Buffer.alloc(stat.size - processedSize);
        fs.readSync(fd, buffer, 0, buffer.length, processedSize);
        fs.closeSync(fd);
        processedSize = stat.size;

        const text = buffer.toString('utf8');
        text.split(/\r?\n/).forEach(line => {
            const ev = parseLine(line);
            if (!ev) return;
            const date = ev.time ? new Date().toISOString().slice(0, 10) + ' ' + ev.time : '';
            if (ev.type === 'Бан' || ev.type === 'Мут') {
                addPunish(ev.player, ev.type, ev.reason, date, ev.by);
            } else if (ev.type === 'unban') {
                releasePunish(ev.player, 'Бан');
            } else if (ev.type === 'unmute') {
                releasePunish(ev.player, 'Мут');
            }
        });
    } catch (e) {
        console.error('Ошибка чтения лога:', e.message);
    }
}

setInterval(checkLog, POLL_MS);
console.log('Парсер логов запущен. Слежу за:', LOG_PATH);
console.log('Меняю punishments.json каждые', POLL_MS / 1000, 'секунд. Останови через Ctrl+C.');
