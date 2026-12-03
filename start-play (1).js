/* ===== NEXIWORLD START PLAY 1.0 — скачивание игры + IP сервера ===== */
(function () {
'use strict';

var SERVER_IP = 'nexiworld.mc.klauncher.gg'; // ← IP сервера, меняется тут
var DL_URL = 'https://www.minecraft.net/ru-ru/download'; // официальная страница скачивания

var CSS = [
'.nxsp-section{max-width:760px;margin:40px auto;padding:0 18px}',
'.nxsp-card{background:rgba(18,15,34,.92);border:1px solid rgba(160,120,255,.25);border-radius:16px;padding:22px;text-align:center;color:#e8e2ff}',
'.nxsp-label{font-size:12px;letter-spacing:2px;color:#a68ce0}',
'.nxsp-h2{margin:10px 0 4px;color:#fff}',
'.nxsp-sub{color:#8f8aa8;font-size:14px;margin:0 0 18px}',
'.nxsp-dl{display:inline-block;background:linear-gradient(135deg,#7c3aed,#c026d3);color:#fff;font-weight:800;padding:14px 28px;border-radius:12px;text-decoration:none;box-shadow:0 4px 18px rgba(124,58,237,.5)}',
'.nxsp-dl:hover{filter:brightness(1.1)}',
'.nxsp-ipbox{margin-top:20px;background:#0d0b1a;border:1px solid #34304a;border-radius:12px;padding:14px}',
'.nxsp-ipbox .lb{font-size:12px;color:#8f8aa8;letter-spacing:1px}',
'.nxsp-ip{font-size:20px;font-weight:800;color:#fff;margin:6px 0;font-family:monospace}',
'.nxsp-copy{background:#221f30;border:1px solid #7c3aed;color:#cfc9ea;font-weight:700;padding:9px 18px;border-radius:10px;cursor:pointer}',
'.nxsp-copy:hover{filter:brightness(1.2)}',
'.nxsp-steps{margin-top:16px;color:#8f86b8;font-size:13px;text-align:left;line-height:1.7}'
].join('\n');
var st = document.createElement('style');
st.textContent = CSS;
document.head.appendChild(st);

function build() {
if (document.getElementById('start-play')) return;
var sec = document.createElement('section');
sec.id = 'start-play';
sec.className = 'page nxsp-section';
sec.innerHTML =
'<div class="nxsp-card">' +
'<div class="nxsp-label">— НАЧАТЬ ИГРАТЬ —</div>' +
'<h2 class="nxsp-h2">Заходи на NexiWorld</h2>' +
'<p class="nxsp-sub">Скачай игру, добавь сервер и играй. Несколько минут — и ты на сервере.</p>' +
'<a class="nxsp-dl" href="' + DL_URL + '" target="_blank" rel="noopener">⬇ Скачать Minecraft</a>' +
'<div class="nxsp-ipbox">' +
'<div class="lb">IP СЕРВЕРА</div>' +
'<div class="nxsp-ip">' + SERVER_IP + '</div>' +
'<button class="nxsp-copy" id="nx-copy-ip">📋 Скопировать IP</button>' +
'</div>' +
'<div class="nxsp-steps">' +
'1️⃣ Установи лаунчер и запусти Minecraft (Java Edition).<br>' +
'2️⃣ В меню игры: «Сетевая игра» → «Добавить сервер».<br>' +
'3️⃣ Вставь IP и нажми «Готово» — сервер появится в списке.<br>' +
'4️⃣ Заходи и играй!' +
'</div>' +
'</div>';
var main = document.querySelector('main');
if (main) main.appendChild(sec); else document.body.appendChild(sec);

var b = document.getElementById('nx-copy-ip');
if (b) b.onclick = function () {
if (navigator.clipboard) navigator.clipboard.writeText(SERVER_IP);
else {
var t = document.createElement('textarea');
t.value = SERVER_IP; document.body.appendChild(t);
t.select(); document.execCommand('copy'); t.remove();
}
b.textContent = '✅ Скопировано!';
setTimeout(function () { b.textContent = '📋 Скопировать IP'; }, 2000);
};
}

if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', build);
else build();
setInterval(build, 1500);
})();
