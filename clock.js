/* NexiWorld — часы: двойной клик → город → точное время */
(function () {
    const WIDGET_ID = 'nexi-clock-inline';

    const CITY_ZONES = {
        'москва': 'Europe/Moscow', 'питер': 'Europe/Moscow', 'санкт-петербург': 'Europe/Moscow',
        'казань': 'Europe/Moscow', 'нижний новгород': 'Europe/Moscow', 'самара': 'Europe/Samara',
        'екатеринбург': 'Asia/Yekaterinburg', 'челябинск': 'Asia/Yekaterinburg', 'уфа': 'Asia/Yekaterinburg',
        'пермь': 'Asia/Yekaterinburg', 'новосибирск': 'Asia/Novosibirsk', 'омск': 'Asia/Omsk',
        'красноярск': 'Asia/Krasnoyarsk', 'иркутск': 'Asia/Irkutsk', 'владивосток': 'Asia/Vladivostok',
        'хабаровск': 'Asia/Vladivostok', 'сургут': 'Asia/Yekaterinburg',
        'иваново': 'Europe/Moscow', 'тула': 'Europe/Moscow', 'брянск': 'Europe/Moscow',
        'лондон': 'Europe/London', 'париж': 'Europe/Paris', 'берлин': 'Europe/Berlin',
        'нью-йорк': 'America/New_York', 'нью йорк': 'America/New_York',
        'лос-анджелес': 'America/Los_Angeles', 'токио': 'Asia/Tokyo', 'пекин': 'Asia/Shanghai',
        'дубай': 'Asia/Dubai', 'минск': 'Europe/Minsk', 'алматы': 'Asia/Almaty',
        'ташкент': 'Asia/Tashkent', 'стамбул': 'Europe/Istanbul'
    };

    function findZone(query) {
        const q = query.trim().toLowerCase();
        if (!q) return null;
        if (CITY_ZONES[q]) return CITY_ZONES[q];
        for (const city in CITY_ZONES) {
            if (q.indexOf(city) !== -1 || city.indexOf(q) !== -1) return CITY_ZONES[city];
        }
        try {
            new Intl.DateTimeFormat('ru', { timeZone: q }).format(new Date());
            return q;
        } catch (e) { return null; }
    }

    function create() {
        const box = document.createElement('div');
        box.id = WIDGET_ID;
        box.style.cssText = 'display:flex;flex-direction:column;align-items:center;margin-top:14px;gap:3px;user-select:none;';

        const time = document.createElement('div');
        time.style.cssText = 'font-family:monospace;font-size:22px;color:#c9b6ff;letter-spacing:2px;';
        const label = document.createElement('div');
        label.style.cssText = 'font-size:11px;color:#8a7fb0;';
        const tip = document.createElement('div');
        tip.style.cssText = 'font-size:10px;color:#5d5580;';
        tip.textContent = 'двойной клик — сменить город';

        box.appendChild(time);
        box.appendChild(label);
        box.appendChild(tip);

        // Вставляем часы сразу ПОСЛЕ блока с персонажем и кнопками
        const stage = document.getElementById('char-stage');
        if (stage && stage.parentElement && stage.parentElement.parentElement) {
            const anchor = stage.parentElement; // блок с канвасом + панелью кнопок
            anchor.parentNode.insertBefore(box, anchor.nextSibling);
        } else {
            // Персонаж не найден — часы в правый нижний угол, чтобы хоть что-то работало
            box.style.cssText = 'position:fixed;right:18px;bottom:18px;z-index:9999;display:flex;flex-direction:column;align-items:center;background:rgba(20,18,38,.9);border:1px solid rgba(160,120,255,.35);border-radius:14px;padding:10px 16px;';
            document.body.appendChild(box);
        }

        let zone = null, cityName = '';
        try {
            zone = localStorage.getItem('nw_clock_zone');
            cityName = localStorage.getItem('nw_clock_city') || '';
        } catch (e) {}
        const configured = !!zone;

        function askCity() {
            const input = prompt('Какой город показать на часах?\nНапример: Москва, Екатеринбург, Токио', cityName || 'Москва');
            if (input === null) return;
            const z = findZone(input);
            if (!z) {
                alert('Не нашёл такой город. Попробуй ещё раз — например «Москва» или «Токио».');
                return;
            }
            zone = z;
            cityName = input.trim().charAt(0).toUpperCase() + input.trim().slice(1);
            try {
                localStorage.setItem('nw_clock_zone', zone);
                localStorage.setItem('nw_clock_city', cityName);
            } catch (e) {}
            tick();
        }

        box.addEventListener('dblclick', askCity);

        function tick() {
            const now = new Date();
            let text;
            try {
                text = new Intl.DateTimeFormat('ru-RU', {
                    timeZone: zone || undefined,
                    hour: '2-digit', minute: '2-digit', second: '2-digit'
                }).format(now);
            } catch (e) {
                text = now.toLocaleTimeString('ru-RU');
            }
            time.textContent = text;
            if (configured && zone) {
                const parts = zone.split('/');
                label.textContent = cityName + ' · ' + parts[parts.length - 1].replace(/_/g, ' ');
            } else {
                label.textContent = 'местное время · двойной клик — задать город';
            }
        }

        tick();
        setInterval(tick, 1000);
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', create);
    } else {
        create();
    }
})();
