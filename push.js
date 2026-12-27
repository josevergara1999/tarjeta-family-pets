/* Avisos de Family Pet's: pide permiso para notificaciones y guarda la suscripción en el servidor. */
(function () {
  var FP = window.FP; if (!FP) return;
  var DESCARTA = 'fp_push_no_' + FP.slug;
  var iOS = /iPad|iPhone|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  var instalada = (window.matchMedia && matchMedia('(display-mode: standalone)').matches) || navigator.standalone === true;
  var soporta = 'serviceWorker' in navigator && 'PushManager' in window && 'Notification' in window;

  function b64(s) {
    var p = '='.repeat((4 - s.length % 4) % 4), r = atob((s + p).replace(/-/g, '+').replace(/_/g, '/')), o = new Uint8Array(r.length);
    for (var i = 0; i < r.length; i++) o[i] = r.charCodeAt(i);
    return o;
  }

  function suscribir() {
    var c = FP.cred(); if (!c) return Promise.reject(new Error('sin tarjeta'));
    return Notification.requestPermission().then(function (perm) {
      if (perm !== 'granted') throw new Error('permiso');
      return FP.api('/push/clave').then(function (k) {
        if (!k.clave) throw new Error('sin clave');
        return navigator.serviceWorker.register('sw.js', { updateViaCache: 'none' }).then(function () { return navigator.serviceWorker.ready; }).then(function (reg) {
          return reg.pushManager.getSubscription().then(function (s) {
            // Suscripción hecha con otra llave del servidor: se reemplaza, o los avisos no llegarían.
            var antes = s && s.options && s.options.applicationServerKey;
            if (antes && new Uint8Array(antes).join() !== b64(k.clave).join()) return s.unsubscribe().then(function () { return reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: b64(k.clave) }); });
            return s || reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: b64(k.clave) });
          });
        });
      });
    }).then(function (sub) {
      return FP.api('/push/suscribir', { codigo: c.codigo, clave: c.clave, sub: sub.toJSON() });
    });
  }

  function cartel(titulo, texto, boton, alTocar) {
    var d = document.createElement('div');
    d.setAttribute('style', 'position:fixed;left:12px;right:12px;top:max(12px,env(safe-area-inset-top));z-index:99999;max-width:420px;margin:0 auto;background:#fff;border-radius:18px;box-shadow:0 10px 30px rgba(0,0,100,.28);padding:14px 14px 12px;font-family:Outfit,sans-serif;color:#00008b;animation:fpPushIn .35s both');
    d.innerHTML = '<style>@keyframes fpPushIn{from{transform:translateY(-20px);opacity:0}to{transform:none;opacity:1}}</style>' +
      '<div style="font-weight:700;font-size:15px;margin-bottom:3px"></div><div style="font-size:13px;line-height:1.35;opacity:.8;margin-bottom:10px"></div>' +
      '<div style="display:flex;gap:8px;justify-content:flex-end"><button data-n style="border:0;background:none;color:#00008b;opacity:.6;font:inherit;font-size:13px;padding:8px 10px">Ahora no</button>' +
      (boton ? '<button data-s style="border:0;background:linear-gradient(135deg,#2470d0,#00008b);color:#fff;font:inherit;font-weight:600;font-size:13px;padding:9px 16px;border-radius:999px"></button>' : '') + '</div>';
    d.children[1].textContent = titulo; d.children[2].textContent = texto;
    if (boton) d.querySelector('[data-s]').textContent = boton;
    d.querySelector('[data-n]').onclick = function () { try { localStorage.setItem(DESCARTA, String(Date.now())); } catch (e) {} d.remove(); };
    if (boton) d.querySelector('[data-s]').onclick = function () { alTocar(d); };
    document.body.appendChild(d);
  }

  function ofrecer() {
    var c = FP.cred(); if (!c) return;
    var no = +localStorage.getItem(DESCARTA) || 0;
    if (no && Date.now() - no < 14 * 86400000) return;
    if (iOS && !instalada) {
      cartel('Recibe avisos de tu regalón', 'En iPhone, toca Compartir y luego "Agregar a pantalla de inicio". Abre la tarjeta desde ahí y activa los avisos.');
      return;
    }
    if (!soporta || Notification.permission === 'denied') return;
    if (Notification.permission === 'granted') { suscribir().catch(function () {}); return; }   // ya dio permiso: solo se renueva
    cartel('Avísame de beneficios', 'Te recordamos tus sellos, tu premio y tu regalo de cumpleaños.', 'Activar avisos', function (d) {
      suscribir().then(function () { d.remove(); }).catch(function () { d.remove(); });
    });
  }

  window.FPPush = { ofrecer: ofrecer, suscribir: suscribir };
  // Se ofrece unos segundos después de abrir, ya con la tarjeta registrada; si todavía no hay, se reintenta.
  var intentos = 0;
  var t = setInterval(function () {
    intentos++;
    if (FP.cred()) { clearInterval(t); setTimeout(ofrecer, 6000); }
    else if (intentos > 600) clearInterval(t);
  }, 3000);
})();
