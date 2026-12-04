/* ================================================================
   EFFECTS PACK v1.0 — 16 курсорных эффектов + 16 эффектов страницы
   Подключение: <link rel="stylesheet" href="effects/effects.css">
                <script src="effects/effects.js"></script>
   Новые эффекты добавляются по образцу в FX.cursor / FX.page.
   ================================================================ */
(function () {
'use strict';

/* ---------- Общее ---------- */
var toasts = document.createElement('div'); toasts.id = 'fx-toast'; document.body.appendChild(toasts);
function toast(t, x) {
  var d = document.createElement('div'); d.className = 'fx-toast';
  d.innerHTML = '<b>' + t + '</b> — ' + x; toasts.appendChild(d);
  setTimeout(function(){ d.remove(); }, 4200);
}
function LS(k, d) { try { return localStorage.getItem(k) || d; } catch(e){ return d; } }
function LSs(k, v) { try { localStorage.setItem(k, v); } catch(e){} }
function R(a, b) { return Math.random() * (b - a) + a; }

/* Курсорный канвас */
var cc = document.createElement('canvas'); cc.id = 'fx-cursor'; document.body.appendChild(cc);
var cx = cc.getContext('2d');
function sizeCC(){ cc.width = innerWidth; cc.height = innerHeight; }
sizeCC(); addEventListener('resize', sizeCC);
var parts = [];
function P(o) { parts.push(o); if (parts.length > 600) parts.splice(0, parts.length - 600); }

/* Фоновый канвас (для непрерывных эффектов страницы) */
var bg = document.createElement('canvas'); bg.id = 'fx-bg'; document.body.appendChild(bg);
var bx = bg.getContext('2d');
function sizeBG(){ bg.width = innerWidth; bg.height = innerHeight; }
sizeBG(); addEventListener('resize', sizeBG);

/* ---------- Рисовка частиц ---------- */
function drawParticle(p) {
  var a = Math.min(1, p.life / (p.max || 30));
  cx.save();
  switch (p.shape) {
    case 'star':
      cx.translate(p.x, p.y); cx.rotate(p.rot + p.life * .1);
      cx.strokeStyle = 'hsla(' + p.hue + ',100%,70%,' + a + ')'; cx.lineWidth = 1.4;
      cx.beginPath();
      for (var s = 0; s < 5; s++) { cx.moveTo(0,0); cx.lineTo(Math.cos(s*2.51)*p.r*2.4, Math.sin(s*2.51)*p.r*2.4); }
      cx.stroke(); break;
    case 'emoji':
      cx.font = p.r + 'px serif'; cx.globalAlpha = a; cx.textAlign = 'center';
      cx.fillText(p.ch, p.x, p.y); break;
    case 'pixel':
      cx.globalAlpha = a;
      cx.fillStyle = p.color || 'hsla(' + p.hue + ',100%,60%,' + a + ')';
      cx.fillRect(Math.round(p.x/6)*6, Math.round(p.y/6)*6, 6, 6); break;
    case 'ring':
      cx.strokeStyle = 'hsla(' + p.hue + ',100%,70%,' + a + ')'; cx.lineWidth = 2;
      cx.beginPath(); cx.arc(p.x, p.y, p.r * (1 + (1-a) * 2.4), 0, 6.29); cx.stroke(); break;
    case 'comet':
      cx.translate(p.x, p.y);
      var g = cx.createLinearGradient(0, 0, -p.r*4, 0);
      g.addColorStop(0, 'hsla(' + p.hue + ',100%,70%,' + a + ')');
      g.addColorStop(1, 'rgba(255,255,255,0)');
      cx.strokeStyle = g; cx.lineWidth = p.r * .7;
      cx.beginPath(); cx.moveTo(0,0); cx.lineTo(-p.r*4, 0); cx.stroke();
      cx.fillStyle = 'rgba(255,255,255,' + a + ')';
      cx.beginPath(); cx.arc(0,0,p.r*.45,0,6.29); cx.fill(); break;
    case 'ink':
      cx.globalAlpha = a * .5;
      cx.fillStyle = p.color || 'hsla(' + p.hue + ',80%,55%,' + a + ')';
      cx.beginPath(); cx.arc(p.x, p.y, p.r * (2 - a), 0, 6.29); cx.fill(); break;
    default: /* dot / fire / bubble */
      cx.globalAlpha = a;
      cx.fillStyle = p.color || 'hsla(' + p.hue + ',100%,70%,' + a + ')';
      cx.shadowBlur = 10; cx.shadowColor = cx.fillStyle;
      cx.beginPath(); cx.arc(p.x, p.y, p.r * (p.shape === 'fire' ? (1 + a) : 1), 0, 6.29);
      cx.fill(); cx.shadowBlur = 0;
  }
  cx.restore();
}
(function loop() {
  requestAnimationFrame(loop);
  cx.clearRect(0, 0, cc.width, cc.height);
  for (var i = parts.length - 1; i >= 0; i--) {
    var p = parts[i];
    p.life--; p.x += p.vx || 0; p.y += p.vy || 0;
    if (p.grav) p.vy += p.grav;
    if (p.drag) { p.vx *= p.drag; p.vy *= p.drag; }
    if (p.life <= 0) { parts.splice(i, 1); continue; }
    drawParticle(p);
  }
})();

/* ================================================================
   КУРСОРНЫЕ ЭФФЕКТЫ — добавляй новые по образцу
   ================================================================ */
FX_CURSOR_LIST: var CURSOR = [
  { id:'off',   name:'Выключить', icon:'🚫' },
  { id:'neon',  name:'Неон',      icon:'✨', spawn:function(e){
      P({x:e.clientX,y:e.clientY,vx:R(-.4,.4),vy:R(-.4,.4),life:34,max:34,r:R(1.5,4),hue:R(280,320),shape:'dot'}); } },
  { id:'stars', name:'Звёзды',    icon:'⭐', spawn:function(e){
      P({x:e.clientX,y:e.clientY,vx:R(-.8,.8),vy:R(-1.6,-.2),life:44,max:44,r:R(1,3),hue:R(45,60),shape:'star',rot:R(0,6)}); } },
  { id:'fire',  name:'Огонь',     icon:'🔥', spawn:function(e){
      P({x:e.clientX,y:e.clientY,vx:R(-.6,.6),vy:R(-1.8,-.4),life:30,max:30,r:R(1.6,4.6),hue:R(0,45),shape:'fire'}); } },
  { id:'butterfly', name:'Бабочки', icon:'🦋', spawn:function(e){
      P({x:e.clientX,y:e.clientY,vx:R(-1,1),vy:R(-1.6,-.2),life:56,max:56,r:R(9,17),shape:'emoji',ch:'🦋'}); } },
  { id:'bolt',  name:'Молнии',    icon:'⚡', spawn:function(e){
      if (Math.random() < .4) P({x:e.clientX,y:e.clientY,vx:R(-4,4),vy:R(-4,4),life:12,max:12,hue:R(200,260),shape:'ring',r:R(3,8)}); } },
  { id:'comet', name:'Кометы',    icon:'☄', spawn:function(e){
      P({x:e.clientX,y:e.clientY,vx:R(-.8,.2),vy:R(-1.4,-.4),life:38,max:38,r:R(2,5),hue:R(30,60),shape:'comet'}); } },
  { id:'pixel', name:'Пиксели',   icon:'🟪', spawn:function(e){
      P({x:e.clientX,y:e.clientY,vx:R(-.9,.9),vy:R(-.4,.9),life:46,max:46,shape:'pixel',hue:R(120,280)}); } },
  { id:'rainbow', name:'Радуга',  icon:'🌈', spawn:function(e){
      P({x:e.clientX,y:e.clientY,vx:R(-.5,.5),vy:R(-.5,.5),life:40,max:40,r:R(2,4),hue:(Date.now()/6)%360,shape:'dot'}); } },
  { id:'snow',  name:'Снежинки',  icon:'❄', spawn:function(e){
      P({x:e.clientX,y:e.clientY,vx:R(-.4,.4),vy:R(.2,1.2),life:50,max:50,r:R(8,16),shape:'emoji',ch:Math.random()>.5?'❄':'❅'}); } },
  { id:'hearts', name:'Сердечки', icon:'💖', spawn:function(e){
      P({x:e.clientX,y:e.clientY,vx:R(-.7,.7),vy:R(-1.4,-.4),life:48,max:48,r:R(10,18),shape:'emoji',ch:'💗'}); } },
  { id:'bubbles', name:'Пузыри',  icon:'🫧', spawn:function(e){
      P({x:e.clientX,y:e.clientY,vx:R(-.5,.5),vy:R(-1,-.3),life:55,max:55,r:R(6,16),shape:'ring',hue:R(180,240)}); } },
  { id:'glitter', name:'Блёстки', icon:'🪩', spawn:function(e){
      for (var i=0;i<3;i++) P({x:e.clientX+R(-8,8),y:e.clientY+R(-8,8),vx:R(-1,1),vy:R(-1.5,.2),life:R(16,34),max:34,r:R(.8,2.4),hue:R(40,70),shape:'star',rot:R(0,6)}); } },
  { id:'ink',   name:'Чернила',   icon:'🖋', spawn:function(e){
      P({x:e.clientX,y:e.clientY,vx:R(-.2,.2),vy:R(-.1,.3),life:60,max:60,r:R(4,10),hue:R(250,300),shape:'ink'}); } },
  { id:'ghost', name:'Призраки',  icon:'👻', spawn:function(e){
      P({x:e.clientX,y:e.clientY,vx:R(-.6,.6),vy:R(-1,-.2),life:40,max:40,r:R(12,20),shape:'emoji',ch:'👻'}); } },
  { id:'music', name:'Музыка',    icon:'🎵', spawn:function(e){
      P({x:e.clientX,y:e.clientY,vx:R(-.8,.8),vy:R(-1.4,-.4),life:44,max:44,r:R(11,18),shape:'emoji',ch:['🎵','🎶'][Math.round(Math.random())]}); } },
  { id:'magic', name:'Магия',     icon:'🪄', spawn:function(e){
      for (var i=0;i<2;i++) P({x:e.clientX,y:e.clientY,vx:R(-1.2,1.2),vy:R(-1.2,1.2),life:30,max:30,r:R(1,3),hue:R(0,360),shape:'star',rot:R(0,6)}); } }
];
var curMode = LS('fx_cursor', 'neon');
var mouse = { x:-999, y:-999 };
document.addEventListener('mousemove', function(e){ mouse.x = e.clientX; mouse.y = e.clientY; });
document.addEventListener('mousemove', function(e){
  if (curMode === 'off') return;
  var m = CURSOR.find(function(c){ return c.id === curMode; });
  if (m && m.spawn) m.spawn(e);
});
document.addEventListener('mousedown', function(e){
  if (curMode === 'off') return;
  for (var i = 0; i < 14; i++)
    P({x:e.clientX,y:e.clientY,vx:R(-6,6),vy:R(-6,6),life:26,max:26,r:R(1.5,4),hue:R(0,360),shape:'dot'});
});

/* ================================================================
   ЭФФЕКТЫ СТРАНИЦЫ — добавляй новые по образцу
   ================================================================ */
var bgLoops = [];           /* активные фоновые циклы */
var bgColor = '#000';       /* заливка затухания для канвасных эффектов */

function bgLoop(fn) { var run = true; (function l(){ if(!run) return; fn(bx); requestAnimationFrame(l); })(); return function(){ run = false; }; }
function stopAllBg() { bgLoops.forEach(function(s){ s(); }); bgLoops = []; bx.clearRect(0,0,bg.width,bg.height); }

function oneShot(draw, frames, fade) {
  var n = 0, stop = bgLoop(function(x){
    if (fade) { x.fillStyle = 'rgba(0,0,0,' + fade + ')'; x.fillRect(0,0,bg.width,bg.height); }
    else x.clearRect(0,0,bg.width,bg.height);
    if (draw) draw(x, n);
    if (++n >= frames) stop();
  });
}

function canvasBg(kind) {
  return function start() {
    var w = bg.width, h = bg.height;
    if (kind === 'matrix') {
      var chars = '01<>/{};$#';
      var cols = Math.floor(w / 16), drops = [];
      for (var i = 0; i < cols; i++) drops.push(R(-50, 0));
      bgLoops.push(bgLoop(function(x){
        x.fillStyle = 'rgba(0,0,0,.16)'; x.fillRect(0,0,w,h);
        x.font = '15px monospace';
        for (var i2 = 0; i2 < cols; i2++) {
          x.fillStyle = Math.random() > .95 ? '#e879f9' : '#22c55e';
          x.fillText(chars[Math.floor(R(0, chars.length))], i2*16, drops[i2]*16);
          if (drops[i2]*16 > h && Math.random() > .975) drops[i2] = 0;
          drops[i2]++;
        }
      }));
    }
    if (kind === 'stars') {
      var st = []; for (var s = 0; s < 180; s++) st.push({x:R(0,w),y:R(0,h),r:R(.4,2),sp:R(.1,.6),tw:R(0,6)});
      bgLoops.push(bgLoop(function(x){
        x.clearRect(0,0,w,h);
        for (var i = 0; i < st.length; i++) { var p = st[i]; p.y += p.sp; if (p.y > h) p.y = -4;
          x.beginPath(); x.arc(p.x,p.y,p.r,0,6.29);
          x.fillStyle = 'rgba(200,180,255,' + (.35 + Math.sin(Date.now()/700 + p.tw)*.3) + ')'; x.fill(); }
      }));
    }
    if (kind === 'float') {
      var fp = []; for (var f = 0; f < 60; f++) fp.push({x:R(0,w),y:R(0,h),vx:R(-.5,.5),vy:R(-.5,.5),r:R(1,3),c:['#e879f9','#67e8f9','#a78bfa'][Math.floor(R(0,3))]});
      bgLoops.push(bgLoop(function(x){
        x.clearRect(0,0,w,h);
        for (var i = 0; i < fp.length; i++) { var p = fp[i];
          p.x += p.vx; p.y += p.vy;
          if (p.x<0||p.x>w) p.vx*=-1; if (p.y<0||p.y>h) p.vy*=-1;
          x.beginPath(); x.arc(p.x,p.y,p.r,0,6.29); x.fillStyle=p.c; x.globalAlpha=.6; x.fill(); x.globalAlpha=1; }
      }));
    }
    if (kind === 'snowfall') {
      var fl = []; for (var s2 = 0; s2 < 140; s2++) fl.push({x:R(0,w),y:R(-h,0),r:R(1.2,4),sp:R(.6,2),dr:R(-1,1)});
      bgLoops.push(bgLoop(function(x){
        x.clearRect(0,0,w,h);
        for (var i = 0; i < fl.length; i++) { var f = fl[i];
          f.y += f.sp; f.x += Math.sin(Date.now()/1000 + f.dr)*f.dr;
          if (f.y > h) { f.y = -8; f.x = R(0,w); }
          x.beginPath(); x.arc(f.x,f.y,f.r,0,6.29); x.fillStyle='rgba(220,235,255,.7)'; x.fill(); }
      }));
    }
    if (kind === 'grid') {
      bgLoops.push(bgLoop(function(x){
        x.clearRect(0,0,w,h);
        var gap = 48 + Math.sin(Date.now()/300)*10;
        x.strokeStyle = 'rgba(124,58,237,' + (.2 + Math.sin(Date.now()/200)*.15) + ')';
        x.lineWidth = 1.2;
        for (var gx=0; gx<w; gx+=gap){ x.beginPath(); x.moveTo(gx,0); x.lineTo(gx,h); x.stroke(); }
        for (var gy=0; gy<h; gy+=gap){ x.beginPath(); x.moveTo(0,gy); x.lineTo(w,gy); x.stroke(); }
      }));
    }
  };
}

var PAGE = [
  { id:'rainbow', name:'Радуга', icon:'🎨', cls:'fx-rainbow', note:'Весь сайт переливается цветом' },
  { id:'holo',    name:'Голограмма', icon:'🛸', cls:'fx-holo', note:'Сканлайны поверх страницы' },
  { id:'neon',    name:'Неон-текст', icon:'💡', cls:'fx-neon', note:'Свечение заголовков и кнопок' },
  { id:'aurora',  name:'Северное сияние', icon:'🌌', cls:'fx-aurora', note:'Плывущие градиенты фона' },
  { id:'matrix',  name:'Матрица', icon:'🟩', bg:'matrix', note:'Цифровой дождь на фоне' },
  { id:'stars',   name:'Звёздное небо', icon:'✴', bg:'stars', note:'Падающие звёзды на фоне' },
  { id:'float',   name:'Плавающие частицы', icon:'🫧', bg:'float', note:'Светлячки по всему экрану' },
  { id:'snowfall',name:'Снегопад', icon:'❄', bg:'snowfall', note:'Снег идёт по всей странице' },
  { id:'grid',    name:'Неоновая сетка', icon:'🕸', bg:'grid', note:'Пульсирующая сетка' },
  { id:'ripple',  name:'Волна при клике', icon:'🌀', click:function(e){
      var d = document.createElement('div'); d.className = 'fx-ripple';
      d.style.left = e.clientX + 'px'; d.style.top = e.clientY + 'px';
      document.body.appendChild(d); setTimeout(function(){ d.remove(); }, 1100); } },
  { id:'shake',   name:'Тряска (разово)', icon:'🫨', once:function(){
      document.body.classList.add('fx-shake');
      setTimeout(function(){ document.body.classList.remove('fx-shake'); }, 700); } },
  { id:'glitch',  name:'Глитч (разово)', icon:'📺', once:function(){
      document.body.classList.add('fx-glitch');
      setTimeout(function(){ document.body.classList.remove('fx-glitch'); }, 1000); } },
  { id:'confetti', name:'Конфетти', icon:'🎉', once:function(){
      var ps = []; for (var i=0;i<180;i++) ps.push({x:R(0,w),y:R(-200,0),vx:R(-1.5,1.5),vy:R(2,5),a:R(0,6),
        col:['#e879f9','#67e8f9','#f1fa8c','#a78bfa','#ff79c6','#4ade80'][Math.floor(R(0,6))]});
      var w = bg.width, h = bg.height;
      oneShot(function(x){
        for (var i=0;i<ps.length;i++){ var p=ps[i]; p.x+=p.vx; p.y+=p.vy; p.a+=.1;
          if (p.y>h){ p.y=-20; p.x=R(0,w); }
          x.save(); x.translate(p.x,p.y); x.rotate(p.a); x.fillStyle=p.col;
          x.fillRect(-4,-5,8,12); x.restore(); } }, 600, 0); } },
  { id:'fireworks', name:'Фейерверк', icon:'🎆', once:function(){
      var w = bg.width, h = bg.height; var rockets = [], sparks = [];
      rockets.push({x:R(w*.2,w*.8),y:h,vy:-R(9,14),hue:R(0,360)});
      var n = 0;
      oneShot(function(x, n){
        if (n % 25 === 0 && n < 300) rockets.push({x:R(w*.2,w*.8),y:h,vy:-R(9,14),hue:R(0,360)});
        for (var i=rockets.length-1;i>=0;i--){ var r=rockets[i]; r.y+=r.vy; r.vy+=.08;
          x.fillStyle='hsl('+r.hue+',100%,70%)'; x.beginPath(); x.arc(r.x,r.y,3,0,6.29); x.fill();
          if (r.vy>=-1){ for (var k=0;k<50;k++){ var a2=R(0,6.28), s2=R(1,4);
            sparks.push({x:r.x,y:r.y,vx:Math.cos(a2)*s2,vy:Math.sin(a2)*s2,life:60,hue:r.hue}); }
            rockets.splice(i,1); } }
        for (var j=sparks.length-1;j>=0;j--){ var s3=sparks[j];
          s3.x+=s3.vx; s3.y+=s3.vy; s3.vy+=.05; s3.life--;
          if (s3.life<=0){ sparks.splice(j,1); continue; }
          x.fillStyle='hsla('+s3.hue+',100%,60%,'+(s3.life/60)+')';
          x.beginPath(); x.arc(s3.x,s3.y,2.2,0,6.29); x.fill(); }
      }, 480, 0); } },
  { id:'warp',    name:'Звёздный варп', icon:'🚀', once:function(){
      var w = bg.width, h = bg.height, st = [];
      for (var i=0;i<240;i++) st.push({a:R(0,6.28),r:R(0,30),sp:R(3,8)});
      oneShot(function(x){
        var cx0=w/2, cy0=h/2;
        for (var i=0;i<st.length;i++){ var s=st[i];
          var x1=cx0+Math.cos(s.a)*s.r, y1=cy0+Math.sin(s.a)*s.r;
          var x2=cx0+Math.cos(s.a)*(s.r+s.sp*2), y2=cy0+Math.sin(s.a)*(s.r+s.sp*2);
          s.r+=s.sp; if (s.r>Math.max(cx0,cy0)) { s.r=R(0,30); s.a=R(0,6.28); }
          x.strokeStyle='rgba(255,255,255,'+Math.min(1,s.r/200)+')'; x.lineWidth=1.4;
          x.beginPath(); x.moveTo(x1,y1); x.lineTo(x2,y2); x.stroke(); }
      }, 220, .28); } },
  { id:'hearts',  name:'Сердечки по экрану', icon:'💗', once:function(){
      var w = bg.width, h = bg.height, hs = [];
      for (var i=0;i<36;i++) hs.push({x:R(0,w),y:h+R(0,200),s:R(14,34),sp:R(1,3),wob:R(0,6)});
      oneShot(function(x){
        for (var i=0;i<hs.length;i++){ var h2=hs[i];
          h2.y-=h2.sp; h2.x+=Math.sin(Date.now()/500+h2.wob)*1.2;
          if (h2.y<-50){ h2.y=h+40; h2.x=R(0,w); }
          x.save(); x.translate(h2.x,h2.y); x.scale(h2.s/22,h2.s/22);
          x.fillStyle='hsla('+R(320,360)+',90%,70%,.85)';
          x.beginPath(); x.moveTo(0,6); x.bezierCurveTo(-12,-4,-6,-14,0,-6);
          x.bezierCurveTo(6,-14,12,-4,0,6); x.fill(); x.restore(); }
      }, 520, 0); } }
];

/* ---------- Состояние страницы ---------- */
var pageOn = JSON.parse(LS('fx_page', '[]'));
function applyPage() {
  PAGE.forEach(function(p) {
    var on = pageOn.indexOf(p.id) >= 0;
    if (p.cls) document.body.classList.toggle(p.cls, on);
    if (p.bg) { if (!on && stopMap[p.id]) { stopMap[p.id](); delete stopMap[p.id]; }
                else if (on && !stopMap[p.id]) stopMap[p.id] = canvasBg(p.bg)(); } 
    if (p.note) { if (on && !stopMap['_note_'+p.id]) stopMap['_note_'+p.id] = setInterval(function(){ toast(p.icon+' '+p.name, p.note); }, 15000); 
                  else if (!on && stopMap['_note_'+p.id]) { clearInterval(stopMap['_note_'+p.id]); delete stopMap['_note_'+p.id]; } }
  });
}
var stopMap = {};

/* ---------- Меню ---------- */
var panel = document.createElement('div'); panel.id = 'fx-panel';
var toggle = document.createElement('button'); toggle.id = 'fx-toggle'; toggle.textContent = '🎨'; toggle.title = 'Эффекты';

function buildMenu() {
  panel.innerHTML =
    '<div class="fx-head"><b>🎨 Эффекты</b><button class="fx-close">✕</button></div>' +
    '<h4>Курсор</h4><div class="fx-grid" id="fx-cursor-list"></div>' +
    '<h4>Страница</h4><div class="fx-grid" id="fx-page-list"></div>';
  document.body.appendChild(panel);
  var cl = panel.querySelector('#fx-cursor-list'), pl = panel.querySelector('#fx-page-list');
  CURSOR.forEach(function(c) {
    var b = document.createElement('div'); b.className = 'fx-item' + (c.id === curMode ? ' on' : '');
    b.innerHTML = '<span class="ico">' + c.icon + '</span>' + c.name;
    b.onclick = function() {
      curMode = c.id; LSs('fx_cursor', c.id);
      cl.querySelectorAll('.fx-item').forEach(function(x){ x.classList.remove('on'); });
      b.classList.add('on');
      toast(c.icon + ' Курсор', c.id === 'off' ? 'След выключен' : c.name);
    };
    cl.appendChild(b);
  });
  PAGE.forEach(function(p) {
    var on = pageOn.indexOf(p.id) >= 0;
    var b = document.createElement('div'); b.className = 'fx-item' + (on ? ' on' : '');
    b.innerHTML = '<span class="ico">' + p.icon + '</span>' + p.name;
    b.onclick = function() {
      var i = pageOn.indexOf(p.id);
      if (i >= 0) pageOn.splice(i, 1); else pageOn.push(p.id);
      LSs('fx_page', JSON.stringify(pageOn));
      b.classList.toggle('on');
      applyPage();
    };
    pl.appendChild(b);
  });
  panel.querySelector('.fx-close').onclick = function(){ panel.classList.remove('show'); };
}

toggle.onclick = function() {
  if (!panel.parentNode) buildMenu();
  panel.classList.toggle('show');
};
document.body.appendChild(toggle);

/* Волна при клике, если включена */
document.addEventListener('mousedown', function(e) {
  var rp = PAGE.find(function(p){ return p.id === 'ripple'; });
  if (rp && pageOn.indexOf('ripple') >= 0) rp.click(e);
});

/* Разовые эффекты — кнопки с data-fx */
document.addEventListener('click', function(e) {
  var t = e.target.closest('[data-fx]');
  if (!t) return;
  var id = t.getAttribute('data-fx');
  var p = PAGE.find(function(x){ return x.id === id; });
  if (p && p.once) p.once();
});

/* Восстановить сохранённые эффекты */
applyPage();
toast('🎨 Эффекты', 'Меню в правом верхнем углу 🎯');

/* Экспорт наружу: FX.cursorMode('fire'), FX.page('matrix'), FX.run('fireworks') */
window.FX = {
  cursorMode: function(id) {
    var c = CURSOR.find(function(x){ return x.id === id; });
    if (c) { curMode = id; LSs('fx_cursor', id); }
  },
  page: function(id) {
    var i = pageOn.indexOf(id);
    if (i >= 0) pageOn.splice(i, 1); else pageOn.push(id);
    LSs('fx_page', JSON.stringify(pageOn)); applyPage();
  },
  run: function(id) {
    var p = PAGE.find(function(x){ return x.id === id; });
    if (p && p.once) p.once();
  },
  cursor: CURSOR, pageList: PAGE
};
})();
</script>
