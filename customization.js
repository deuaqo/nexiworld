<style>
/* --- СТИЛИ В СТИЛЕ KL-STORE (Тёмная тема, неоны, сетка) --- */
:root {
    --kl-bg: #0f0f13;
    --kl-card: #1a1a24;
    --kl-border: #2a2a35;
    --kl-text: #e0e0e0;
    --kl-accent: #7c3aed; /* Фиолетовый акцент */
    --kl-neon: #00fff7;   /* Неоновый голубой */
}

body { background-color: var(--kl-bg); color: var(--kl-text); font-family: 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; }

/* Контейнер магазина */
.kl-store-container {
    max-width: 1200px; margin: 0 auto; padding: 20px;
}

/* Сетка товаров (как на фото) */
.kl-grid {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(240px, 1fr));
    gap: 20px;
    margin-top: 20px;
}

/* Карточка товара */
.kl-card {
    background: var(--kl-card);
    border: 1px solid var(--kl-border);
    border-radius: 12px;
    padding: 15px;
    text-align: center;
    transition: all 0.3s ease;
    position: relative;
    overflow: hidden;
    box-shadow: 0 4px 15px rgba(0,0,0,0.3);
}

.kl-card:hover {
    transform: translateY(-5px);
    border-color: var(--kl-accent);
    box-shadow: 0 8px 25px rgba(124, 58, 237, 0.2);
}

/* Изображение/Иконка товара */
.kl-item-img {
    width: 100%; height: 160px;
    object-fit: cover;
    border-radius: 8px;
    margin-bottom: 15px;
    background: #111;
}

/* Неоновые рамки (для рамок аватара) */
.kl-neon-frame {
    border-radius: 12px;
    padding: 4px;
    background: linear-gradient(45deg, transparent, rgba(255,255,255,0.1));
}
.kl-neon-frame.orange { border: 2px solid #ff4d00; box-shadow: 0 0 10px #ff4d00; }
.kl-neon-frame.blue { border: 2px solid #00fff7; box-shadow: 0 0 10px #00fff7; }
.kl-neon-frame.purple { border: 2px solid #7c3aed; box-shadow: 0 0 10px #7c3aed; }

/* Название и описание */
.kl-title { font-size: 1.1rem; font-weight: 600; margin-bottom: 8px; }
.kl-desc { font-size: 0.85rem; color: #aaa; margin-bottom: 15px; }

/* Цена и кнопка */
.kl-price-row { display: flex; align-items: center; justify-content: space-between; margin-top: auto; }
.kl-price { font-weight: bold; color: var(--kl-neon); }
.kl-btn {
    background: var(--kl-accent);
    color: white;
    border: none;
    padding: 8px 16px;
    border-radius: 20px;
    cursor: pointer;
    font-weight: 600;
    transition: background 0.2s;
}
.kl-btn:hover { background: #5b26c9; }

/* Вкладки (Табы) */
.kl-tabs { display: flex; gap: 10px; margin-bottom: 20px; overflow-x: auto; }
.kl-tab-btn {
    background: transparent;
    border: 1px solid var(--kl-border);
    color: #aaa;
    padding: 8px 16px;
    border-radius: 50px;
    cursor: pointer;
    white-space: nowrap;
}
.kl-tab-btn.active, .kl-tab-btn:hover {
    border-color: var(--kl-accent);
    color: white;
    background: rgba(124, 58, 237, 0.1);
}

/* Панель управления (скрыта по умолчанию) */
#customization-panel {
    position: fixed; top: 0; left: -100%; width: 100%; height: 100%;
    background: var(--kl-bg); z-index: 9999;
    transition: left 0.4s cubic-bezier(0.68, -0.55, 0.27, 1.55); /* Эффект вылета */
    display: flex; flex-direction: column;
    box-shadow: 5px 0 15px rgba(0,0,0,0.5);
}
#customization-panel.open { left: 0; }

.kl-header {
    padding: 20px;
    border-bottom: 1px solid var(--kl-border);
    display: flex; justify-content: space-between; align-items: center;
}
.kl-close { background: none; border: none; color: #aaa; font-size: 1.5rem; cursor: pointer; }

/* Кнопка вызова меню */
#kl-open-btn {
    position: fixed; bottom: 20px; right: 20px;
    width: 60px; height: 60px;
    background: var(--kl-accent);
    color: white;
    border-radius: 50%;
    border: none;
    font-size: 1.5rem;
    box-shadow: 0 4px 15px rgba(124, 58, 237, 0.4);
    cursor: pointer;
    z-index: 9998;
    display: flex; align-items: center; justify-content: center;
}
#kl-open-btn:hover { transform: scale(1.1); }

/* Специфичные стили для витрин и бейджей */
.kl-showcase-slot {
    width: 50px; height: 50px;
    background: #222; border-radius: 8px;
    display: inline-flex; align-items: center; justify-content: center;
    margin: 2px; border: 1px solid #333;
    cursor: pointer;
}
.kl-badge-style {
    padding: 4px 12px; border-radius: 20px;
    font-weight: bold; font-size: 0.9rem;
    background: rgba(255,255,255,0.05);
    border: 1px solid #333;
}
</style>

<script>
/* --- ЛОГИКА И ДАННЫЕ (Как на фото) --- */
(function() {
    // Данные товаров (имитация базы данных магазина)
    const items = [
        { id: 'theme-mocha', cat: 'themes', name: 'Мокко', desc: 'Тёплый коричневый стиль', price: 35, img: 'https://via.placeholder.com/200/3b2b2b/fff?text=Mocha' },
        { id: 'theme-denim', cat: 'themes', name: 'Деним', desc: 'Стиль джинсовой ткани', price: 40, img: 'https://via.placeholder.com/200/1a3a5a/fff?text=Denim' },
        { id: 'badge-cyber', cat: 'badges', name: 'CYBERWAVE', desc: 'Неоновый кибер-стиль', price: 25, img: 'https://via.placeholder.com/200/0f0f1a/fff?text=Cyber' },
        { id: 'badge-neon', cat: 'badges', name: 'НЕОН', desc: 'Яркая неоновая плашка', price: 25, img: 'https://via.placeholder.com/200/00fff7/000?text=Neon' },
        { id: 'frame-phoenix', cat: 'frames', name: 'Феникс', desc: 'Огненная рамка аватара', price: 400, img: 'https://via.placeholder.com/200/ff4d00/fff?text=Phoenix' },
        { id: 'frame-nebula', cat: 'frames', name: 'Небесное сияние', desc: 'Голубая магическая рамка', price: 350, img: 'https://via.placeholder.com/200/00fff7/000?text=Nebula' },
        { id: 'bg-sakura', cat: 'backgrounds', name: 'white sakura', desc: 'Фон с цветущей сакурой', price: 8, img: 'https://via.placeholder.com/200/f0f0f0/333?text=Sakura' },
        { id: 'bg-foggy', cat: 'backgrounds', name: 'The foggy road', desc: 'Туманная дорога в лесу', price: 5, img: 'https://via.placeholder.com/200/888/fff?text=Fog' }
    ];

    // Категории
    const categories = {
        'themes': 'Темы профиля',
        'badges': 'Бейджи',
        'frames': 'Рамки аватара',
        'backgrounds': 'Фоны профиля'
    };

    // Состояние пользователя (LocalStorage)
    const state = {
        cart: JSON.parse(localStorage.getItem('kl_cart')) || ,
        coins: parseInt(localStorage.getItem('kl_coins')) || 1000
    };

    // Инициализация
    function init() {
        createUI();
        renderItems('themes'); // Показываем темы по умолчанию
        updateCoins();
    }

    // Создание структуры HTML
    function createUI() {
        // Кнопка открытия
        const btn = document.createElement('button');
        btn.id = 'kl-open-btn';
        btn.innerHTML = '🎨';
        btn.onclick = togglePanel;
        document.body.appendChild(btn);

        // Панель
        const panel = document.createElement('div');
        panel.id = 'customization-panel';
        
        panel.innerHTML = `
            <div class="kl-header">
                <h2 style="margin:0; color:var(--kl-accent)">KL-STORE</h2>
                <button class="kl-close" onclick="togglePanel()">✕</button>
            </div>
            <div style="padding: 20px;">
                <div class="kl-tabs" id="kl-tabs">
                    <!-- Табы будут добавлены JS -->
                </div>
                <div id="kl-content" class="kl-store-container">
                    <!-- Товары -->
                </div>
            </div>
            <div style="padding: 20px; border-top: 1px solid var(--kl-border);">
                <div style="display:flex; justify-content:space-between; align-items:center;">
                    <span>Ваши монеты:</span>
                    <span id="kl-coins-display" style="font-weight:bold; color:var(--kl-neon)">0</span>
                </div>
                <button class="kl-btn" style="width:100%; margin-top:10px;" onclick="checkout()">Купить в корзине</button>
            </div>
        `;
        document.body.appendChild(panel);
    }

    // Рендер табов
    function renderTabs() {
        const container = document.getElementById('kl-tabs');
        container.innerHTML = '';
        Object.keys(categories).forEach(key => {
            const btn = document.createElement('button');
            btn.className = 'kl-tab-btn';
            btn.textContent = categories[key];
            btn.onclick = () => renderItems(key);
            if(key === 'themes') btn.classList.add('active');
            container.appendChild(btn);
        });
    }

    // Рендер товаров
    function renderItems(category) {
        const container = document.getElementById('kl-content');
        container.innerHTML = `<h3 style="margin-bottom:20px;">\${categories[category]}</h3>`;
        
        const filtered = items.filter(i => i.cat === category);
        
        filtered.forEach(item => {
            const card = document.createElement('div');
            card.className = 'kl-card';
            card.innerHTML = `
                <img src="${item.img}" class="kl-item-img" alt="${item.name}">
                <div class="kl-title">\${item.name}</div>
                <div class="kl-desc">\${item.desc}</div>
                <div class="kl-price-row">
                    <span class="kl-price">\${item.price} 🪙</span>
                    <button class="kl-btn" onclick="addToCart('\${item.id}')">В корзину</button>
                </div>
            `;
            container.appendChild(card);
        });
    }

    // Управление корзиной
    window.addToCart = function(id) {
        const item = items.find(i => i.id === id);
        if(state.cart.includes(id)) {
            alert('Уже в корзине!');
            return;
        }
        state.cart.push(id);
        localStorage.setItem('kl_cart', JSON.stringify(state.cart));
        alert(`Добавлено: \${item.name}`);
    };

    window.checkout = function() {
        if(state.cart.length === 0) {
            alert('Корзина пуста!');
            return;
        }
        
        let total = 0;
        state.cart.forEach(id => {
            const item = items.find(i => i.id === id);
            total += item.price;
        });

        if(state.coins >= total) {
            state.coins -= total;
            state.cart = ;
            localStorage.setItem('kl_coins', state.coins);
            localStorage.setItem('kl_cart', '');
            updateCoins();
            alert('Покупка успешна! 🎉');
            togglePanel();
        } else {
            alert('Недостаточно монет!');
        }
    };

    function updateCoins() {
        document.getElementById('kl-coins-display').textContent = state.coins;
    }

    window.togglePanel = function() {
        const panel = document.getElementById('customization-panel');
        panel.classList.toggle('open');
    };

    // Запуск
    renderTabs();
    init();

})();
</script>
