(function() {
    // 1. ВСТАВЛЯЕМ СТИЛИ (если у тебя нет design.css)
    const style = document.createElement('style');
    style.textContent = `
        :root { --kl-bg: #0f0f13; --kl-card: #1a1a24; --kl-border: #2a2a35; --kl-text: #e0e0e0; --kl-accent: #7c3aed; --kl-neon: #00fff7; }
        body { background: var(--kl-bg); color: var(--kl-text); font-family: 'Segoe UI', sans-serif; }
        .kl-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(220px, 1fr)); gap: 15px; padding: 20px; }
        .kl-card { background: var(--kl-card); border: 1px solid var(--kl-border); border-radius: 12px; padding: 15px; text-align: center; transition: 0.3s; }
        .kl-card:hover { transform: translateY(-3px); border-color: var(--kl-accent); }
        .kl-img { width: 100%; height: 140px; object-fit: cover; border-radius: 8px; background: #111; }
        .kl-title { font-weight: 600; margin: 10px 0 5px; }
        .kl-price { color: var(--kl-neon); font-weight: bold; }
        .kl-btn { background: var(--kl-accent); color: white; border: none; padding: 8px 16px; border-radius: 20px; cursor: pointer; width: 100%; }
        .kl-btn:hover { background: #5b26c9; }
        #kl-store-btn { position: fixed; bottom: 20px; right: 20px; width: 60px; height: 60px; background: var(--kl-accent); color: white; border-radius: 50%; border: none; font-size: 1.5rem; cursor: pointer; box-shadow: 0 4px 15px rgba(124, 58, 237, 0.4); z-index: 9999; }
        #kl-store-panel { position: fixed; top: 0; left: -100%; width: 100%; height: 100%; background: var(--kl-bg); z-index: 10000; transition: 0.4s; display: flex; flex-direction: column; box-shadow: 5px 0 20px rgba(0,0,0,0.5); }
        #kl-store-panel.open { left: 0; }
        .kl-header { padding: 20px; border-bottom: 1px solid var(--kl-border); display: flex; justify-content: space-between; align-items: center; }
        .kl-close { background: none; border: none; color: #aaa; font-size: 1.5rem; cursor: pointer; }
        .kl-coins-display { font-weight: bold; color: var(--kl-neon); }
    `;
    document.head.appendChild(style);

    // 2. ДАННЫЕ ТОВАРОВ (как на фото)
    const items = [
        { id: 't-mocha', cat: 'themes', name: 'Мокко', price: 35, img: 'https://via.placeholder.com/200/3b2b2b/fff?text=Mocha' },
        { id: 't-denim', cat: 'themes', name: 'Деним', price: 40, img: 'https://via.placeholder.com/200/1a3a5a/fff?text=Denim' },
        { id: 'b-cyber', cat: 'badges', name: 'CYBERWAVE', price: 25, img: 'https://via.placeholder.com/200/0f0f1a/fff?text=Cyber' },
        { id: 'b-neon', cat: 'badges', name: 'НЕОН', price: 25, img: 'https://via.placeholder.com/200/00fff7/000?text=Neon' },
        { id: 'f-phoenix', cat: 'frames', name: 'Феникс', price: 400, img: 'https://via.placeholder.com/200/ff4d00/fff?text=Phoenix' },
        { id: 'f-nebula', cat: 'frames', name: 'Небесное сияние', price: 350, img: 'https://via.placeholder.com/200/00fff7/000?text=Nebula' },
        { id: 'bg-sakura', cat: 'backgrounds', name: 'white sakura', price: 8, img: 'https://via.placeholder.com/200/f0f0f0/333?text=Sakura' },
        { id: 'bg-fog', cat: 'backgrounds', name: 'The foggy road', price: 5, img: 'https://via.placeholder.com/200/888/fff?text=Fog' }
    ];

    const state = {
        cart: JSON.parse(localStorage.getItem('kl_cart')) || ,
        coins: parseInt(localStorage.getItem('kl_coins')) || 1000
    };

    // 3. СОЗДАНИЕ ИНТЕРФЕЙСА
    function createUI() {
        // Кнопка вызова
