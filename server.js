// === ЗАГЛУШКА ДЛЯ GITHUB PAGES ===
(function () {
  const originalFetch = window.fetch;

  window.fetch = function (url, options) {
    const apiUrl = typeof url === 'string' ? url : (url && url.url) || '';

    if (apiUrl.includes('/api/players')) {
      return Promise.resolve(new Response(
        JSON.stringify({ ok: true, count: 0, max: 10, players: [] }),
        { status: 200, headers: { 'Content-Type': 'application/json' } }
      ));
    }

    if (apiUrl.includes('/api/punishments')) {
      return Promise.resolve(new Response(
        JSON.stringify({ ok: true, bans: [], mutes: [] }),
        { status: 200, headers: { 'Content-Type': 'application/json' } }
      ));
    }

    if (apiUrl.includes('/api/free')) {
      return Promise.resolve(new Response(
        JSON.stringify({ ok: false, error: 'Эта функция требует Node.js-сервер и на GitHub Pages недоступна' }),
        { status: 200, headers: { 'Content-Type': 'application/json' } }
      ));
    }

    if (apiUrl.includes('/api/')) {
      return Promise.resolve(new Response(
        JSON.stringify({}),
        { status: 200, headers: { 'Content-Type': 'application/json' } }
      ));
    }

    return originalFetch.apply(this, arguments);
  };
})();
