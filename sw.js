/* Service worker: abre sin seÃ±al y permite instalar la app (copiado del de Huemul). */

// El sello lo escribe build.mjs con la huella del index.html: cada cambio real
// estrena cache y borra la anterior. Cuando era un numero a mano, se olvidaba â€”
// y una version vieja servida desde la cache parece que el cambio no se subio.
var VERSION = 'fp-v55';

var EXTRAS = [
  './fp-server.js', './qrcode.js', './alta/alta.css', './alta/alta.js', './perro/perro.js',
  './assets/fp-logo.png', './assets/fp-mark-n.png', './assets/fp-mark-w.png', './assets/qr-fp.png',
  './assets/stamp-c1.png', './assets/stamp-c2.png', './assets/stamp-c3.png',
  './assets/stamp-c4.png', './assets/stamp-c5.png', './assets/stamp-c6.png',
  './assets/fp-back.jpg', './assets/fp-bg-1.jpg', './assets/fp-bg-2.jpg', './assets/fp-bg-3.jpg', './assets/fp-bg-4.jpg'
];

var GUARDAR = [
  './',
  './index.html',
  './ios-frame.jsx',
  './manifest.webmanifest',
  './push.js',
  './support.js',
  './vendor/react.production.min.js',
  './vendor/react-dom.production.min.js',
  './vendor/babel.min.js',
  './icon-192.png',
  './icon-512.png'
];

self.addEventListener('install', function (e) {
  e.waitUntil(
    caches.open(VERSION)
      .then(function (c) {
        // Los imprescindibles deben bajar todos; los extras se guardan sin romper la instalaciÃ³n si uno falla.
        return c.addAll(GUARDAR).then(function () {
          return Promise.all(EXTRAS.map(function (u) { return c.add(u).catch(function () {}); }));
        });
      })
      .then(function () { return self.skipWaiting(); })
  );
});

self.addEventListener('activate', function (e) {
  e.waitUntil(
    caches.keys()
      .then(function (ks) {
        return Promise.all(ks.map(function (k) {
          return k === VERSION ? null : caches.delete(k);
        }));
      })
      .then(function () { return self.clients.claim(); })
  );
});

self.addEventListener('fetch', function (e) {
  var req = e.request;
  if (req.method !== 'GET') return;

  var url = new URL(req.url);
  if (url.origin !== location.origin) return;   // las fuentes de Google se las arregla el navegador

  // Al abrir la tarjeta se pregunta a la red PRIMERO, pero sin dejar a nadie
  // esperando: si en 3,5 segundos no contesta, entra lo guardado. Asi el que
  // tiene seÃ±al ve siempre lo ultimo, y el que no tiene abre igual.
  //
  // Al reves â€”lo guardado primeroâ€” la persona se queda con una version vieja
  // hasta la proxima vez que abra, y en pleno meson eso no se entiende.
  // Solo la pagina principal se guarda como "la app". Politica de privacidad, /caja/, /admin/ y
  // demas paginas pasan directo a la red: si se guardaran, la app sin conexion abriria esa pagina.
  var raiz = new URL('./', self.registration.scope).pathname;
  if (req.mode === 'navigate' && url.pathname !== raiz && url.pathname !== raiz + 'index.html') return;

  if (req.mode === 'navigate') {
    e.respondWith(
      new Promise(function (listo) {
        var resuelto = false;
        function responder(r) { if (!resuelto) { resuelto = true; listo(r); } }

        var reloj = setTimeout(function () {
          caches.match('./index.html').then(function (hit) { if (hit) responder(hit); });
        }, 3500);

        // 'no-cache' no significa no usar cache: significa preguntarle al servidor
        // si cambio. Si no cambio contesta 304 y no se baja nada. Sin esto, los 10
        // minutos de cache de GitHub tapan el cambio recien subido.
        fetch(new Request(req.url, { cache: 'no-cache' })).then(function (res) {
          clearTimeout(reloj);
          if (res && res.ok) {
            var copia = res.clone();
            caches.open(VERSION).then(function (c) { c.put('./index.html', copia); });
          }
          responder(res);
        }).catch(function () {
          clearTimeout(reloj);
          caches.match('./index.html').then(function (hit) {
            responder(hit || Response.error());
          });
        });
      })
    );
    return;
  }

  e.respondWith(
    caches.match(req).then(function (hit) {
      if (hit) {
        // Se sirve lo guardado y se busca lo nuevo por detrÃ¡s, sin hacer esperar.
        fetch(new Request(req.url, { cache: 'no-cache' })).then(function (res) {
          if (res && res.ok) caches.open(VERSION).then(function (c) { c.put(req, res); });
        }).catch(function () {});
        return hit;
      }
      return fetch(new Request(req.url, { cache: 'no-cache' })).then(function (res) {
        if (res && res.ok && res.type === 'basic') {
          var copia = res.clone();
          caches.open(VERSION).then(function (c) { c.put(req, copia); });
        }
        return res;
      });
    })
  );
});

// â”€â”€ Avisos (notificaciones push) â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
self.addEventListener('push', function (e) {
  var d = {};
  try { d = e.data ? e.data.json() : {}; } catch (x) { d = { title: 'Family Pet\'s', body: e.data ? e.data.text() : '' }; }
  e.waitUntil(self.registration.showNotification(d.title || 'Family Pet\'s', {
    body: d.body || '',
    icon: './icon-192.png',
    badge: './icon-192.png',
    tag: d.tag || 'fp',
    data: { url: d.url || './' }
  }));
});

self.addEventListener('notificationclick', function (e) {
  e.notification.close();
  var destino = new URL((e.notification.data && e.notification.data.url) || './', self.registration.scope).href;
  e.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(function (cs) {
    for (var i = 0; i < cs.length; i++) { if (cs[i].url.indexOf(self.registration.scope) === 0 && 'focus' in cs[i]) return cs[i].focus(); }
    return self.clients.openWindow(destino);
  }));
});
