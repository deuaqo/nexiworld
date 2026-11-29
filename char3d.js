/* ============================================================
NexiWorld — 3D-персонаж со скином (skinview3d)
Курсор над персонажем — он медленно смотрит в ту же сторону:
курсор вверх — смотрит вверх, вниз — вниз, вбок — вбок.
Движения расслабленные: без рывков, с мягким разгоном и торможением.
Изредка сам оглядывается, кивает, чешет затылок — неторопливо.
============================================================ */
(function () {
const stage = document.getElementById('char-stage');
if (!stage) return;

if (typeof skinview3d === 'undefined') {
stage.innerHTML = '<div class="char-hint muted">skinview3d не загрузился (нужен интернет) — обнови страницу.</div>';
return;
}

function getNick() {
try { return localStorage.getItem('nw_current') || null; } catch (e) { return null; }
}
function getSavedSkin() {
try { return localStorage.getItem('nw_skin') || null; } catch (e) { return null; }
}

const canvas = document.createElement('canvas');
canvas.style.width = '100%';
canvas.style.height = '100%';
canvas.style.display = 'block';
canvas.style.touchAction = 'none';
stage.innerHTML = '';
stage.appendChild(canvas);

const viewer = new skinview3d.SkinViewer({
canvas: canvas,
width: stage.clientWidth || 520,
height: stage.clientHeight || 300
});

viewer.autoRotate = false;
viewer.background = null;
viewer.fov = 65;
viewer.zoom = 0.82;

viewer.animation = new skinview3d.IdleAnimation();
viewer.animation.speed = 0.9;

viewer.controls.enableRotate = true;
viewer.controls.enableZoom = false;
viewer.controls.enablePan = false;

/* Скин: свой файл > ник с Mojang > Steve */
const saved = getSavedSkin();
const nick = getNick();
if (saved) {
viewer.loadSkin(saved);
} else if (nick) {
viewer.loadSkin('https://mineskin.eu/skin/' + encodeURIComponent(nick))
.catch(() => {});
}

/* ===== Части тела ===== */
function getHead() {
try {
const p = viewer.playerObject;
return (p.skin && p.skin.head) || p.head || null;
} catch (e) { return null; }
}
function getArmR() {
try {
const p = viewer.playerObject;
return (p.skin && p.skin.rightArm) || p.rightArm || null;
} catch (e) { return null; }
}

/* ===== Состояние ===== */
let headY = 0, headX = 0; // текущие углы
let velY = 0, velX = 0; // скорости
let aimY = 0, aimX = 0; // куда смотреть сейчас
let scratchPhase = -1;
let scratchT = 0;
let nextMoveAt = performance.now() + 3000;
let mouseInside = false;

/* Настройки плавности (расслабленный режим):
мягкая пружина + потолок скорости = никаких рывков */
const STIFFNESS = 10; // как охотно разгоняется взгляд (меньше = ленивее)
const DAMPING = 6.5; // как плавно тормозит
const MAX_SPEED = 0.9; // рад/сек — потолок скорости головы
const MAX_Y = 1.0; // предел влево/вправо (~57°)
const MAX_X = 0.5; // предел вверх/вниз (~29°)

/* ===== Курсор над сценой ===== */
stage.addEventListener('mousemove', e => {
const r = stage.getBoundingClientRect();
const nx = (e.clientX - r.left) / r.width - 0.5; /* -0.5 … 0.5 */
const ny = (e.clientY - r.top) / r.height - 0.5;
mouseInside = true;
/* НАПРАВЛЕНИЕ ИСПРАВЛЕНО: курсор внизу — смотрит вниз,
курсор вверху — смотрит вверх (минуса больше нет) */
aimY = nx * 2 * MAX_Y;
aimX = ny * 2 * MAX_X;
nextMoveAt = performance.now() + 4000;
});
stage.addEventListener('mouseleave', () => {
mouseInside = false;
aimY = 0;
aimX = 0;
});

function think(now) {
if (!mouseInside && now >= nextMoveAt) {
nextMoveAt = now + 3500 + Math.random() * 5500;
const r = Math.random();
if (r < 0.4) {
aimY = (Math.random() - 0.5) * 1.0;
aimX = (Math.random() - 0.5) * 0.25;
setTimeout(() => { if (!mouseInside) { aimY = 0; aimX = 0; } }, 2400);
} else if (r < 0.65) {
aimX = 0.35;
setTimeout(() => { if (!mouseInside) aimX = 0; }, 1100);
} else if (r < 0.9) {
aimY = (Math.random() < 0.5 ? -1 : 1) * 0.35;
aimX = 0.18;
scratchPhase = 0;
scratchT = 0;
setTimeout(() => { if (!mouseInside) { aimY = 0; aimX = 0; } }, 2800);
} else {
aimY = 0; aimX = 0;
}
}

if (scratchPhase >= 0) {
scratchT += 0.016;
if (scratchT >= 2.6) { scratchPhase = -1; scratchT = 0; }
}
}

/* ===== Основной цикл ===== */
function loop() {
requestAnimationFrame(loop);
think(performance.now());

const ay = aimY;
const ax = aimX;

/* Мягкая пружина */
velY += (ay - headY) * STIFFNESS * 0.016;
velX += (ax - headX) * STIFFNESS * 0.016;
velY -= velY * DAMPING * 0.016;
velX -= velX * DAMPING * 0.016;

/* Потолок скорости — из-за него голова физически
не может дёрнуться резко */
velY = Math.max(-MAX_SPEED, Math.min(MAX_SPEED, velY));
velX = Math.max(-MAX_SPEED, Math.min(MAX_SPEED, velX));

headY += velY;
headX += velX;

const head = getHead();
if (head) {
head.rotation.y = Math.max(-1.3, Math.min(1.3, headY));
head.rotation.x = Math.max(-0.65, Math.min(0.65, headX));
}

/* Рука: очень мягкий подъём и спуск */
const arm = getArmR();
if (arm) {
if (scratchPhase >= 0) {
const t = Math.min(scratchT, 2.6);
let lift, wiggle;
if (t < 0.9) {
const p = t / 0.9;
lift = p * p * (3 - 2 * p);
wiggle = 0;
} else if (t < 2.1) {
lift = 1;
wiggle = Math.sin((t - 0.9) * Math.PI * 5) * 0.2;
} else {
const p = (t - 2.1) / 0.5;
lift = 1 - p * p * (3 - 2 * p);
wiggle = 0;
}
arm.rotation.x = -2.1 * lift + wiggle * 0.25;
arm.rotation.z = 0.45 * lift + wiggle;
} else {
arm.rotation.x += (0 - arm.rotation.x) * 0.07;
arm.rotation.z += (0 - arm.rotation.z) * 0.07;
}
}
}
loop();

/* ===== Подпись под сценой ===== */
const hint = document.createElement('div');
hint.className = 'char-hint muted';
hint.textContent = '← наведи курсор, он посмотрит в эту сторону →';
stage.appendChild(hint);

/* ===== Кнопка загрузки своего скина ===== */
const block = stage.parentElement;
const bar = document.createElement('div');
bar.style.cssText = 'display:flex;gap:10px;justify-content:center;margin-top:10px;';

const label = document.createElement('label');
label.className = 'btn btn-outline';
label.style.cursor = 'pointer';
label.textContent = '🖼 Загрузить свой скин';
const input = document.createElement('input');
input.type = 'file';
input.accept = 'image/png';
input.style.display = 'none';
label.appendChild(input);

const reset = document.createElement('button');
reset.className = 'btn btn-outline';
reset.textContent = 'Сбросить';
reset.style.display = saved ? '' : 'none';

bar.appendChild(label);
bar.appendChild(reset);
block.appendChild(bar);

input.addEventListener('change', () => {
const file = input.files && input.files[0];
if (!file) return;
const reader = new FileReader();
reader.onload = () => {
const url = reader.result;
viewer.loadSkin(url).then(() => {
try { localStorage.setItem('nw_skin', url); } catch (e) {}
reset.style.display = '';
}).catch(() => {
alert('Не подошло. Нужен обычный Minecraft-скин в формате PNG 64×64 или 64×32.');
});
};
reader.readAsDataURL(file);
});

reset.addEventListener('click', () => {
try { localStorage.removeItem('nw_skin'); } catch (e) {}
reset.style.display = 'none';
const n = getNick();
if (n) viewer.loadSkin('https://mineskin.eu/skin/' + encodeURIComponent(n)).catch(() => {});
else viewer.loadSkin(null);
});

/* Подгонка под размер блока */
function resize() {
const w = stage.clientWidth || 520, h = stage.clientHeight || 300;
viewer.width = w;
viewer.height = h;
}
window.addEventListener('resize', resize);
resize();
})();