/* ============================================================
   NexiWorld — сервер сайта (Node.js)
   Запуск: npm install, затем node server.js
   Сайт: http://localhost:3000
   ============================================================ */

const express = require('express');
const { Rcon } = require('rcon-client');
const fs = require('fs');
const path = require('path');

const app = express();
const PORT = 3000;

/* ===== НАСТРОЙКИ RCON (ЗАМЕНИ ПАРОЛЬ!) =====
   Из server.properties на сервере:
   enable-rcon=true
   rcon.port=25575
   rcon.password=твой_пароль
   После изменения server.properties перезапусти игровой сервер! */
const RCON_HOST = 'nexiworld.mc.klauncher.gg';
const RCON_PORT = 25575;
const RCON_PASS = 'ТВОЙ_ПАРОЛЬ_RCON';

const DEFAULT_MAX = 10;
const PUNISH_FILE = path.join(__dirname, 'punishments.json');

app.use(express.json());
app.use(express.static(__dirname));

/* ===== Подключение RCON с таймаутом ===== */
async function withRcon(handler) {
    const rcon = await Rcon.connect({
        host: RCON_HOST,
        port: RCON_PORT,
        password: RCON_PASS,
        timeout: 5000
    });
    try {
        return await handler(rcon);
    } finally {
        await rcon.end().catch(() => {});
    }
}

/* ===== Кто играет сейчас ===== */
app.get('/api/players', async (req, res) => {
    try {
        const answer = await withRcon(rcon => rcon.send('list'));

        const players = [];
        const namesPart = answer.slice(answer.indexOf(':') + 1).trim();
        if (namesPart) {
            namesPart.split(',').forEach(n => {
                const clean = n.trim();
                if (clean) players.push(clean);
            });
        }

        const countMatch = answer.match(/(\d+)\s*(?:of a max of|из)\s*(?:max(?:imum)?\s*)?(\d+)/i);
        const count = countMatch ? parseInt(countMatch[1], 10) : players.length;
        const max = countMatch ? parseInt(countMatch[2], 10) : DEFAULT_MAX;

        res.json({ ok: true, count, max, players });
    } catch (e) {
        console.error('RCON ошибка (players):', e.message);
        res.json({ ok: false, error: 'Нет связи с сервером' });
    }
});

/* ===== Наказания: баны с сервера + муты из файла ===== */
app.get('/api/punishments', async (req, res) => {
    const bans = [];
    const mutes = [];

    /* Баны — напрямую через RCON */
    try {
        const banlist = await withRcon(rcon => rcon.send('banlist'));
        const part = banlist.slice(banlist.indexOf(':') + 1).trim();
        if (part && !/^there are/i.test(part)) {
            part.split(',').forEach(n => {
                const name = n.trim();
                if (name) bans.push({ player: name, type: 'Бан', reason: '—', date: '', by: 'Сервер', status: 'Активен' });
            });
        }
        if (!bans.length) {
            banlist.split(/\r?\n/).forEach(line => {
                const m = line.match(/^([A-Za-z0-9_]{3,16})\s+was\s+banned/i);
                if (m) bans.push({ player: m[1], type: 'Бан', reason: '—', date: '', by: 'Сервер', status: 'Активен' });
            });
        }
    } catch (e) {
        console.error('RCON ошибка (banlist):', e.message);
    }

    /* Муты и освобождённые — из punishments.json */
    try {
        if (fs.existsSync(PUNISH_FILE)) {
            const data = JSON.parse(fs.readFileSync(PUNISH_FILE, 'utf8'));
            data.forEach(p => {
                if (p.type === 'Мут') mutes.push(p);
                else if (p.status === 'Освобождён') bans.push(p);
            });
        }
    } catch (e) {
        console.error('Ошибка чтения punishments.json:', e.message);
    }

    res.json({ ok: true, bans, mutes });
});

/* ===== Бесплатная VIP ===== */
app.post('/api/free', async (req, res) => {
    const nick = (req.body.nick || '').trim();
    if (!/^[A-Za-z0-9_]{3,16}$/.test(nick)) {
        return res.json({ ok: false, error: 'Некорректный ник' });
    }
    try {
        await withRcon(async rcon => {
            await rcon.send('lp user ' + nick + ' parent add vip');
            await rcon.send('tellraw @a {"text":"★ Игрок ' + nick + ' получил привилегию VIP!","color":"gold","bold":true}');
            await rcon.send('tellraw ' + nick + ' {"text":"Спасибо, что играешь на NexiWorld! VIP активна.","color":"aqua"}');
        });
        res.json({ ok: true });
    } catch (e) {
        console.error('RCON ошибка (free):', e.message);
        res.json({ ok: false, error: 'Не удалось подключиться к серверу' });
    }
});

app.get('/api/ping', (req, res) => res.json({ ok: true, time: Date.now() }));

app.listen(PORT, () => {
    console.log('Сайт запущен: http://localhost:' + PORT);
    console.log('Не забудь вписать RCON_PASS в начале этого файла!');
});
