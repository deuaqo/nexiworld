/* ============================================================
   NexiWorld — панель привилегий: гардероб с 3D-предметами
   👑 Корона — клик: надеть на голову скина / снять
   ❤️ Сердце — клик: сердце взлетает над головой, +2 HP
   Выбор запоминается (localStorage).
   ============================================================ */
(function () {
    const stage = document.getElementById('char-stage');
    if (!stage) return;

    /* ===== Вьюер (его публикует char3d.js) ===== */
    function getViewer() {
        return window.__nw_viewer || null;
    }
    function getHead() {
        try {
            const p = getViewer() ? getViewer().playerObject : null;
            return (p && p.skin && p.skin.head) || (p && p.head) || null;
        } catch (e) { return null; }
    }

    /* Рекурсивно ищем первый меш в дереве */
    function findFirstMesh(obj) {
        if (!obj) return null;
        if (obj.isMesh) return obj;
        const kids = obj.children || [];
        for (let i = 0; i < kids.length; i++) {
            const m = findFirstMesh(kids[i]);
            if (m) return m;
        }
        return null;
    }

    /* ===== Конструкторы three.js достаём из меша скина ===== */
    let MeshCtor = null, BoxGeo = null, MatCtor = null;

    function ensureClasses() {
        if (MeshCtor) return true;
        const head = getHead();
        if (!head) return false;
        const mesh = findFirstMesh(head);
        if (!mesh || !mesh.geometry || !mesh.geometry.type) return false;
        /* geometry должен быть BoxGeometry */
        if (mesh.geometry.type.indexOf('Box') === -1) {
            /* ищем дальше — первый попавшийся слой головы может быть другим */
            const all = [];
            (function walk(o) {
                if (o && o.isMesh && o.geometry && o.geometry.type.indexOf('Box') !== -1) all.push(o);
                (o && o.children || []).forEach(walk);
            })(head);
            if (!all.length) return false;
            MeshCtor = all[0].constructor;
            BoxGeo = all[0].geometry.constructor;
            MatCtor = all[0].material.constructor;
            return true;
        }
        MeshCtor = mesh.constructor;
        BoxGeo = mesh.geometry.constructor;
        MatCtor = mesh.material.constructor;
        return true;
    }

    /* ===== Фабрика кубика ===== */
    function makeBox(w, h, d, x, y, z, color, transparent) {
        const mesh = new MeshCtor(new BoxGeo(w, h, d), new MatCtor({ color: color }));
        mesh.position.set(x, y, z);
        if (transparent) {
            mesh.material.transparent = true;
            mesh.material.opacity = 1;
        }
        return mesh;
    }

    /* Верх головы — по границам геометрии, автоматически */
    function headTopY(head) {
        const mesh = findFirstMesh(head);
        if (!mesh || !mesh.geometry) return 4.5;
        let minY = 0, maxY = 8;
        try {
            mesh.geometry.computeBoundingBox();
            minY = mesh.geometry.boundingBox.min.y;
            maxY = mesh.geometry.boundingBox.max.y;
        } catch (e) { maxY = 4; }
        return (mesh.position.y || 0) + (maxY - minY) / 2;
    }

    /* ===== Корона ===== */
    function buildCrown(head) {
        const topY = headTopY(head);
        const g = new MeshCtor.prototype.GroupCtor
            ? new MeshCtor.prototype.GroupCtor()
            : new (head.constructor)();
        g.isGroup = true;
        const GOLD = 0xffc93c;
        g.add(makeBox(8.6, 1.1, 8.6, 0, topY + 0.5, 0, GOLD));            // основание
        g.add(makeBox(1.5, 2.2, 1.5, -3.2, topY + 1.6, -3.2, GOLD));      // зубцы
        g.add(makeBox(1.5, 2.2, 1.5, 3.2, topY + 1.6, -3.2, GOLD));
        g.add(makeBox(1.5, 2.2, 1.5, -3.2, topY + 1.6, 3.2, GOLD));
        g.add(makeBox(1.5, 2.2, 1.5, 3.2, topY + 1.6, 3.2, GOLD));
        g.add(makeBox(1.6, 2.6, 1.6, 0, topY + 1.9, 3.6, 0xff5c7a));      // рубин
        return g;
    }

    /* ===== Сердце ===== */
    function buildHeart() {
        const g = new MeshCtor();
        const RED = 0xff4d6d;
        g.add(makeBox(2.4, 2.4, 2.0, -1.3, 1.9, 0, RED, true));   // два бугорка сверху
        g.add(makeBox(2.4, 2.4, 2.0, 1.3, 1.9, 0, RED, true));
        g.add(makeBox(4.0, 3.0, 2.0, 0, 0.2, 0, RED, true));      // середина
        g.add(makeBox(2.0, 1.8, 2.0, 0, -1.4, 0, RED, true));     // остриё
        return g;
    }

    /* ===== Панель ===== */
    const panel = document.createElement('div');
    panel.id = 'nexi-privileges';
    panel.style.cssText = 'max-width:380px;margin:14px auto 0;background:rgba(24,20,44,.9);border:1px solid rgba(160,120,255,.35);border-radius:16px;padding:14px 16px;color:#e8e2ff;';

    const title = document.createElement('div');
    title.style.cssText = 'font-size:12px;letter-spacing:2px;color:#a68ce0;text-transform:uppercase;text-align:center;';
    title.textContent = '— привилегии —';
    panel.appendChild(title);

    const privBtn = document.createElement('button');
    privBtn.style.cssText = 'display:block;width:100%;margin-top:10px;padding:10px;border:none;border-radius:12px;background:linear-gradient(135deg,#7b5cff,#a68ce0);color:#fff;font-size:15px;font-weight:bold;cursor:pointer;';
    privBtn.textContent = '👑 Босс ▾';
    panel.appendChild(privBtn);

    const wardrobe = document.createElement('div');
    wardrobe.style.cssText = 'display:none;margin-top:10px;grid-template-columns:1fr 1fr;gap:8px;background:rgba(15,12,30,.8);border:1px solid rgba(160,120,255,.2);border-radius:12px;padding:10px;';
    panel.appendChild(wardrobe);

    privBtn.addEventListener('click', () => {
        const open = wardrobe.style.display !== 'none' && wardrobe.style.display !== '';
        wardrobe.style.display = open ? 'none' : 'grid';
        privBtn.textContent = open ? '👑 Босс ▾' : '👑 Босс ▴';
    });

    function makeCard(emoji, name, sub) {
        const card = document.createElement('button');
        card.style.cssText = 'display:flex;flex-direction:column;align-items:center;gap:2px;padding:10px 6px;border:1px solid rgba(160,120,255,.25);border-radius:10px;background:rgba(30,25,55,.7);color:#e8e2ff;cursor:pointer;font-size:12px;';
        const e = document.createElement('div');
        e.style.fontSize = '26px';
        e.textContent = emoji;
        const n = document.createElement('div');
        n.textContent = name;
        const s = document.createElement('div');
        s.style.cssText = 'font-size:10px;color:#8a7fb0;';
        s.textContent = sub;
        card.appendChild(e); card.appendChild(n); card.appendChild(s);
        return card;
    }

    const crownCard = makeCard('👑', 'Корона', 'клик — надеть / снять');
    const heartCard = makeCard('❤️', 'Сердце', '+2 HP');
    wardrobe.appendChild(crownCard);
    wardrobe.appendChild(heartCard);

    const hpCounter = document.createElement('div');
    hpCounter.style.cssText = 'margin-top:10px;text-align:center;font-size:12px;color:#ff8fa3;';
    panel.appendChild(hpCounter);

    /* Вставляем панель после блока с персонажем (часы останутся ниже) */
    const anchor = stage.parentElement || stage;
    const clockEl = document.getElementById('nexi-clock-inline');
    if (clockEl && clockEl.parentNode) clockEl.parentNode.insertBefore(panel, clockEl);
    else anchor.parentNode.insertBefore(panel, anchor.nextSibling);

    /* ===== Состояние ===== */
    let crown = null;
    let hpCount = 0;
    const heartFx = [];

    try { hpCount = parseInt(localStorage.getItem('nw_priv_hp') || '0', 10) || 0; } catch (e) {}

    function updateHp() {
        hpCounter.textContent = hpCount > 0 ? '❤ Здоровье: +' + hpCount + ' HP' : '';
        try { localStorage.setItem('nw_priv_hp', String(hpCount)); } catch (e) {}
    }
    updateHp();

    /* ===== Корона: надеть / снять ===== */
    function toggleCrown() {
        const head = getHead();
        if (!head || !ensureClasses()) {
            alert('Персонаж ещё не готов — подожди секунду и попробуй снова.');
            return;
        }
        if (crown) {
            head.remove(crown);
            crown = null;
            try { localStorage.setItem('nw_priv_crown', '0'); } catch (e) {}
        } else {
            /* Group — берём конструктор группы прямо у головы */
            crown = buildCrownGroup(head);
            head.add(crown);
            try { localStorage.setItem('nw_priv_crown', '1'); } catch (e) {}
        }
    }

    function buildCrownGroup(head) {
        const topY = headTopY(head);
        const g = new head.constructor();
        const GOLD = 0xffc93c;
        g.add(makeBox(8.6, 1.1, 8.6, 0, topY + 0.5, 0, GOLD));
        g.add(makeBox(1.5, 2.2, 1.5, -3.2, topY + 1.6, -3.2, GOLD));
        g.add(makeBox(1.5, 2.2, 1.5, 3.2, topY + 1.6, -3.2, GOLD));
        g.add(makeBox(1.5, 2.2, 1.5, -3.2, topY + 1.6, 3.2, GOLD));
        g.add(makeBox(1.5, 2.2, 1.5, 3.2, topY + 1.6, 3.2, GOLD));
        g.add(makeBox(1.6, 2.6, 1.6, 0, topY + 1.9, 3.6, 0xff5c7a));
        return g;
    }

    crownCard.addEventListener('click', toggleCrown);

    /* Автонадевание, если корона была надета в прошлый раз */
    const wantCrown = (function () {
        try { return localStorage.getItem('nw_priv_crown') === '1'; } catch (e) { return false; }
    })();
    let crownTries = 0;
    const crownTimer = setInterval(function () {
        crownTries++;
        const head = getHead();
        if (wantCrown && head && ensureClasses() && !crown) {
            crown = buildCrownGroup(head);
            head.add(crown);
        }
        if ((crown && wantCrown) || crownTries > 20) clearInterval(crownTimer);
    }, 300);

    /* ===== Сердце: эффект +2 HP ===== */
    function showHpPop() {
        if (getComputedStyle(stage).position === 'static') stage.style.position = 'relative';
        const pop = document.createElement('div');
        pop.textContent = '❤ +2 HP';
        pop.style.cssText = 'position:absolute;left:50%;top:32%;transform:translateX(-50%);color:#ff6b81;font-size:24px;font-weight:bold;pointer-events:none;text-shadow:0 0 12px rgba(255,80,120,.8);animation:nw-hp-pop 1.4s ease-out forwards;';
        stage.appendChild(pop);
        setTimeout(function () { pop.remove(); }, 1500);
    }

    heartCard.addEventListener('click', function () {
        const head = getHead();
        if (!head || !ensureClasses()) {
            alert('Персонаж ещё не готов — подожди секунду и попробуй снова.');
            return;
        }
        const heart = new head.constructor();
        const RED = 0xff4d6d;
        heart.add(makeBox(2.4, 2.4, 2.0, -1.3, 1.9, 0, RED, true));
        heart.add(makeBox(2.4, 2.4, 2.0, 1.3, 1.9, 0, RED, true));
        heart.add(makeBox(4.0, 3.0, 2.0, 0, 0.2, 0, RED, true));
        heart.add(makeBox(2.0, 1.8, 2.0, 0, -1.4, 0, RED, true));
        heart.position.set(0, headTopY(head) + 2.5, 0);
        heart.userData = { life: 0 };
        head.add(heart);
        heartFx.push(heart);
        hpCount += 2;
        updateHp();
        showHpPop();
    });

    /* Полёт сердец вверх с растворением */
    (function fxLoop() {
        requestAnimationFrame(fxLoop);
        for (let i = heartFx.length - 1; i >= 0; i--) {
            const h = heartFx[i];
            h.userData.life += 0.016;
            h.position.y += 0.09;
            h.rotation.y += 0.02;
            const fade = 1 - h.userData.life / 1.6;
            h.children.forEach(function (c) {
                if (c.material) c.material.opacity = Math.max(0, fade);
            });
            if (fade <= 0) {
                if (h.parent) h.parent.remove(h);
                heartFx.splice(i, 1);
            }
        }
    })();

    /* Стили всплывающей надписи */
    if (!document.getElementById('nw-hp-style')) {
        const st = document.createElement('style');
        st.id = 'nw-hp-style';
        st.textContent = '@keyframes nw-hp-pop{0%{opacity:0;transform:translate(-50%,10px) scale(.7)}15%{opacity:1}100%{opacity:0;transform:translate(-50%,-70px) scale(1.15)}}';
        document.head.appendChild(st);
    }
})();
