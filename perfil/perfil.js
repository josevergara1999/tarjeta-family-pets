/* Perfil del cliente (nombre, correo, tutorial de la foto) e historial de sellos (se desliza desde el lector). */
(function () {
  'use strict';
  var TZ = 'America/Santiago';
  var HIST_KEY = 'fp_hist_cache_v1';

  var css = '' +
    '#fp-pp-btn{display:none!important}' +
    '.fps{position:fixed;inset:0;z-index:9200;pointer-events:none;font-family:Outfit,system-ui,sans-serif;color:#14145e}' +
    '.fps .bk{position:absolute;inset:0;background:rgba(8,10,60,.5);opacity:0;transition:opacity .28s}' +
    '.fps .pn{position:absolute;left:0;right:0;bottom:0;background:#f4f4ff;border-radius:26px 26px 0 0;box-shadow:0 -18px 50px rgba(0,0,60,.35);transform:translateY(100%);display:flex;flex-direction:column;overflow:hidden;will-change:transform}' +
    '.fps.on{pointer-events:auto}' +
    '.fps.on .bk{opacity:1}' +
    '.fps .hd{flex:none;padding:10px 20px 12px;touch-action:none;cursor:grab}' +
    '.fps .gr{width:42px;height:4px;border-radius:2px;background:rgba(0,0,139,.25);margin:0 auto 12px}' +
    '.fps .tt{display:flex;align-items:center;gap:10px}' +
    '.fps .tt h2{margin:0;font:700 21px "Baloo 2",Outfit,sans-serif;flex:1;color:#14145e}' +
    '.fps .x{width:36px;height:36px;border-radius:50%;border:0;background:rgba(0,0,139,.08);color:#00008b;display:flex;align-items:center;justify-content:center;cursor:pointer;padding:0}' +
    '.fps .sc{flex:1;overflow-y:auto;overscroll-behavior:contain;padding:2px 20px calc(24px + env(safe-area-inset-bottom));-webkit-overflow-scrolling:touch}' +
    '.fps .sub{font-size:12.5px;color:#565b8c;margin-top:3px;line-height:1.4}' +
    /* historial */
    '.fph-d{font-size:10.5px;letter-spacing:2px;text-transform:uppercase;color:#6a6fa8;margin:16px 0 8px}' +
    '.fph-r{display:flex;align-items:center;gap:12px;background:#fff;border-radius:16px;padding:12px 14px;margin-bottom:8px;box-shadow:0 1px 2px rgba(8,14,90,.06)}' +
    '.fph-i{width:38px;height:38px;border-radius:50%;flex:none;display:flex;align-items:center;justify-content:center;background:#00008b;color:#fff}' +
    '.fph-i.c{background:#2f8f6b}.fph-i.g{background:#7d5bd6}.fph-i.a{background:#8a90c9}' +
    '.fph-t{flex:1;min-width:0}.fph-t b{display:block;font-weight:600;font-size:14.5px;color:#14145e}.fph-t span{font-size:12px;color:#6a6fa8}' +
    '.fph-h{font-size:12px;color:#6a6fa8;font-variant-numeric:tabular-nums;flex:none}' +
    '.fph-e{text-align:center;padding:40px 10px;color:#565b8c;font-size:14px;line-height:1.5}' +
    '.sk{background:linear-gradient(90deg,rgba(0,0,139,.07) 25%,rgba(0,0,139,.14) 50%,rgba(0,0,139,.07) 75%);background-size:200% 100%;animation:fpsk 1.3s linear infinite;border-radius:8px}' +
    '@keyframes fpsk{to{background-position:-200% 0}}' +
    /* perfil */
    '.fpp-av{width:84px;height:84px;border-radius:50%;margin:6px auto 10px;background:#00008b center/cover no-repeat;color:#fff;display:flex;align-items:center;justify-content:center;font:700 34px "Baloo 2",sans-serif;box-shadow:0 10px 24px -8px rgba(0,0,90,.5)}' +
    '.fpp-nm{text-align:center;font:700 22px "Baloo 2",sans-serif;color:#14145e;line-height:1.2}' +
    '.fpp-ms{text-align:center;font-size:12.5px;color:#6a6fa8;margin:3px 0 18px}' +
    '.fpp-l{font-size:10.5px;letter-spacing:2.2px;text-transform:uppercase;color:#6a6fa8;margin:0 0 6px}' +
    '.fpp-in{width:100%;box-sizing:border-box;border:1.5px solid rgba(0,0,139,.22);background:#fff;border-radius:14px;padding:13px 14px;font:400 16px Outfit,sans-serif;color:#14145e;outline:none}' +
    '.fpp-in:focus{border-color:#00008b}.fpp-in[readonly]{background:rgba(0,0,139,.05);color:#565b8c}' +
    '.fpp-b{border:0;border-radius:999px;background:#00008b;color:#f4f4ff;font:500 13px Outfit,sans-serif;letter-spacing:2px;text-transform:uppercase;padding:14px 20px;cursor:pointer;width:100%;margin-top:12px}' +
    '.fpp-b[disabled]{opacity:.45}.fpp-b.g{background:rgba(0,0,139,.09);color:#00008b}' +
    '.fpp-m{min-height:18px;font-size:12.5px;margin-top:8px;font-weight:500}' +
    '.fpp-h3{font:700 18px "Baloo 2",sans-serif;margin:26px 0 2px;color:#14145e}' +
    '.fpp-car{display:flex;gap:10px;overflow-x:auto;scroll-snap-type:x mandatory;margin:12px -20px 0;padding:2px 20px 6px;scrollbar-width:none}' +
    '.fpp-car::-webkit-scrollbar{display:none}' +
    '.fpp-st{flex:none;width:200px;scroll-snap-align:center;background:#fff;border-radius:18px;padding:16px;box-shadow:0 1px 2px rgba(8,14,90,.06)}' +
    '.fpp-st .ic{width:48px;height:48px;border-radius:14px;background:rgba(0,0,139,.08);color:#00008b;display:flex;align-items:center;justify-content:center;margin-bottom:10px}' +
    '.fpp-st .n{font-size:10.5px;letter-spacing:2px;color:#6a6fa8}.fpp-st b{display:block;font-weight:600;font-size:15px;margin:2px 0 4px}.fpp-st p{margin:0;font-size:12.5px;line-height:1.45;color:#565b8c}' +
    '.fpp-dots{display:flex;gap:6px;justify-content:center;margin-top:6px}.fpp-dots i{width:6px;height:6px;border-radius:50%;background:rgba(0,0,139,.2);transition:all .2s}.fpp-dots i.on{background:#00008b;width:16px;border-radius:3px}' +
    '.fpp-vs{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-top:12px}' +
    '.fpp-vs div{border-radius:14px;padding:12px;font-size:12px;line-height:1.45}' +
    '.fpp-vs .ok{background:rgba(47,143,107,.1);color:#1f6b4d}.fpp-vs .no{background:rgba(201,72,91,.1);color:#9a3447}' +
    '.fpp-vs b{display:block;font-size:11px;letter-spacing:1.6px;text-transform:uppercase;margin-bottom:4px}';

  // El botón flotante «Pon a tu mascota» se oculta desde la carga: ahora se entra por el perfil.
  (function () { var s = document.createElement('style'); s.textContent = '#fp-pp-btn{display:none!important}'; document.head.appendChild(s); })();

  var SVG = function (p) { return '<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">' + p + '</svg>'; };
  var IC = {
    sello: SVG('<circle cx="12" cy="12" r="8"/><path d="M8.5 12.5l2.5 2.5 4.5-5"/>'),
    canje: SVG('<path d="M20 12v8H4v-8"/><path d="M2 7h20v5H2z"/><path d="M12 20V7"/><path d="M12 7H8a2.5 2.5 0 010-5c3 0 4 5 4 5zM12 7h4a2.5 2.5 0 000-5c-3 0-4 5-4 5z"/>'),
    cupon: SVG('<path d="M3 9a2 2 0 002-2V6h14v1a2 2 0 002 2v6a2 2 0 00-2 2v1H5v-1a2 2 0 00-2-2z"/><path d="M9 9l6 6M9.5 9.5h.01M14.5 14.5h.01"/>'),
    alta: SVG('<path d="M12 21s-7-4.4-7-10a4 4 0 017-2.6A4 4 0 0119 11c0 5.6-7 10-7 10z"/>'),
    x: SVG('<path d="M6 6l12 12M18 6L6 18"/>'),
    cuerpo: SVG('<path d="M4 8V5a1 1 0 011-1h3M16 4h3a1 1 0 011 1v3M20 16v3a1 1 0 01-1 1h-3M8 20H5a1 1 0 01-1-1v-3"/><circle cx="12" cy="9" r="2"/><path d="M9 18v-3.5a3 3 0 016 0V18"/>'),
    luz: SVG('<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M2 12h2M20 12h2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>'),
    fondo: SVG('<rect x="3" y="3" width="12" height="12" rx="2"/><rect x="9" y="9" width="12" height="12" rx="2"/>'),
    camara: SVG('<path d="M3 8a2 2 0 012-2h2l1.5-2h7L17 6h2a2 2 0 012 2v10a2 2 0 01-2 2H5a2 2 0 01-2-2z"/><circle cx="12" cy="13" r="3.5"/>'),
    una: SVG('<circle cx="6.5" cy="10" r="1.7"/><circle cx="10.5" cy="6.5" r="1.7"/><circle cx="15.5" cy="6.5" r="1.7"/><circle cx="19" cy="10" r="1.7"/><path d="M8 17c0-3 2-5 4-5s4 2 4 5c0 2-1.5 3-4 3s-4-1-4-3z"/>')
  };

  var PASOS = [
    { ic: 'cuerpo', t: 'Cuerpo entero', d: 'Que se vea de las orejas a las patas, sin cortar nada. Mejor si está sentado o de pie.' },
    { ic: 'luz', t: 'Luz natural', d: 'Cerca de una ventana o a la sombra en la calle. Evita el flash y el contraluz.' },
    { ic: 'fondo', t: 'Fondo simple', d: 'Un piso o muro liso que no sea del mismo color que su pelo. Así el recorte queda limpio.' },
    { ic: 'camara', t: 'A su altura', d: 'Agáchate y toma la foto de frente, con el celular vertical y mirándolo a los ojos.' },
    { ic: 'una', t: 'Solo tu mascota', d: 'Sin personas ni otros animales al lado, y sin filtros. Una foto nítida, sin movimiento.' }
  ];

  function el(tag, cls, html) { var e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; }
  function css_() { if (document.getElementById('fps-css')) return; var s = el('style'); s.id = 'fps-css'; s.textContent = css; document.head.appendChild(s); }
  function reduce() { try { return window.matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) { return false; } }

  // Hoja inferior reutilizable: se abre desde abajo y se cierra arrastrando la cabecera hacia abajo.
  function hoja(id, titulo, altura) {
    var root = el('div', 'fps'); root.id = id;
    root.innerHTML = '<div class="bk"></div><div class="pn" style="height:' + altura + '"><div class="hd"><div class="gr"></div><div class="tt"><h2></h2><button type="button" class="x" aria-label="Cerrar">' + IC.x.replace('width="26" height="26"', 'width="18" height="18"') + '</button></div><div class="sub"></div></div><div class="sc"></div></div>';
    document.body.appendChild(root);
    var pn = root.querySelector('.pn'), hd = root.querySelector('.hd');
    root.querySelector('h2').textContent = titulo;
    var H = function () { return pn.getBoundingClientRect().height || window.innerHeight * 0.8; };
    var api = {
      root: root, body: root.querySelector('.sc'), sub: root.querySelector('.sub'), abierta: false,
      mover: function (y, anim) { pn.style.transition = anim && !reduce() ? 'transform .34s cubic-bezier(.22,1,.36,1)' : 'none'; pn.style.transform = 'translateY(' + y + 'px)'; },
      abrir: function () { api.abierta = true; root.classList.add('on'); api.mover(0, true); },
      cerrar: function () { api.abierta = false; root.classList.remove('on'); api.mover(H(), true); if (api.alCerrar) api.alCerrar(); },
      alto: H
    };
    api.mover(H() + 40, false);
    root.querySelector('.bk').onclick = api.cerrar;
    root.querySelector('.x').onclick = api.cerrar;
    var d = null;
    hd.addEventListener('pointerdown', function (e) { if (e.target.closest('.x')) return; d = { y: e.clientY, t: Date.now(), id: e.pointerId }; try { hd.setPointerCapture(e.pointerId); } catch (x) {} });
    hd.addEventListener('pointermove', function (e) { if (!d || e.pointerId !== d.id) return; var dy = Math.max(0, e.clientY - d.y); api.mover(dy, false); });
    var fin = function (e) {
      if (!d || e.pointerId !== d.id) return;
      var dy = Math.max(0, e.clientY - d.y), v = dy / Math.max(1, Date.now() - d.t); d = null;
      if (dy > 90 || v > 0.6) api.cerrar(); else api.mover(0, true);
    };
    hd.addEventListener('pointerup', fin); hd.addEventListener('pointercancel', fin);
    return api;
  }

  // ----------------------------------------------------------------------------------------------
  // Historial de sellos
  // ----------------------------------------------------------------------------------------------
  var hist = null;
  var fmtDia = new Intl.DateTimeFormat('es-CL', { timeZone: TZ, day: 'numeric', month: 'long', year: 'numeric' });
  var fmtHora = new Intl.DateTimeFormat('es-CL', { timeZone: TZ, hour: '2-digit', minute: '2-digit', hour12: false });

  function histSk() {
    var h = '';
    for (var i = 0; i < 5; i++) h += '<div class="fph-r"><div class="fph-i sk" style="background:none"></div><div class="fph-t"><div class="sk" style="height:14px;width:55%"></div><div class="sk" style="height:11px;width:35%;margin-top:6px"></div></div><div class="sk" style="height:12px;width:38px"></div></div>';
    return h;
  }
  function histPintar(d) {
    var b = hist.body; b.innerHTML = '';
    var ev = (d && d.eventos) || [];
    var sellos = ev.filter(function (e) { return e.tipo === 'sello'; }).length;
    var canjes = ev.filter(function (e) { return e.tipo === 'canje'; }).length;
    hist.sub.textContent = sellos + (sellos === 1 ? ' sello' : ' sellos') + ' en total' + (canjes ? ' · ' + canjes + (canjes === 1 ? ' premio canjeado' : ' premios canjeados') : '');
    if (!ev.length) { b.appendChild(el('div', 'fph-e', 'Todavía no hay movimientos.<br>Acerca tu tarjeta en el local para sumar tu primer sello.')); return; }
    var dia = '';
    ev.forEach(function (e) {
      var f = new Date(e.at), dd = fmtDia.format(f);
      if (dd !== dia) { dia = dd; var t = el('div', 'fph-d'); t.textContent = dd; b.appendChild(t); }
      var cls = e.tipo === 'canje' ? 'c' : e.tipo === 'cupon' ? 'g' : e.tipo === 'alta' ? 'a' : '';
      var tit = e.tipo === 'sello' ? 'Sello sumado' : e.tipo === 'canje' ? 'Premio canjeado' : e.tipo === 'cupon' ? 'Descuento de bienvenida usado' : 'Te uniste al club';
      var det = e.tipo === 'sello' && e.saldo != null ? 'Sello ' + e.saldo + ' de ' + ((d && d.meta) || 8) : '';
      var r = el('div', 'fph-r', '<div class="fph-i ' + cls + '">' + IC[e.tipo === 'canje' ? 'canje' : e.tipo === 'cupon' ? 'cupon' : e.tipo === 'alta' ? 'alta' : 'sello'] + '</div><div class="fph-t"><b></b><span></span></div><div class="fph-h"></div>');
      r.querySelector('b').textContent = tit; r.querySelector('span').textContent = det;
      if (!det) r.querySelector('span').style.display = 'none';
      r.querySelector('.fph-h').textContent = fmtHora.format(f);
      b.appendChild(r);
    });
  }
  function histCargar() {
    var cache = null; try { cache = JSON.parse(localStorage.getItem(HIST_KEY) || 'null'); } catch (e) {}
    if (cache) histPintar(cache); else hist.body.innerHTML = histSk();
    if (!window.FP || !window.FP.cred()) { hist.body.innerHTML = ''; hist.body.appendChild(el('div', 'fph-e', 'Crea tu tarjeta para ver tu historial.')); return; }
    window.FP.historial().then(function (d) {
      try { localStorage.setItem(HIST_KEY, JSON.stringify(d)); } catch (e) {}
      histPintar(d);
    }).catch(function (e) {
      if (cache) return;
      hist.body.innerHTML = ''; hist.body.appendChild(el('div', 'fph-e', (e && e.message) || 'No se pudo cargar el historial.'));
    });
  }
  function histAsegurar() {
    if (hist) return hist;
    css_(); hist = hoja('fp-hist', 'Historial de sellos', 'min(78vh,640px)');
    hist.body.innerHTML = histSk();
    return hist;
  }
  function histAbrir() { histAsegurar(); hist.abrir(); histCargar(); }

  // Gesto: deslizar hacia arriba desde el lector.
  var g = null;
  function ocupado() {
    if (document.querySelector('.fps.on')) return true;
    var fx = document.getElementById('fx'); if (fx && fx.classList.contains('on')) return true;
    return !!document.querySelector('.nfo, [data-nfc-open]');
  }
  document.addEventListener('pointerdown', function (e) {
    var dock = e.target.closest && e.target.closest('[data-fp-dock]');
    if (!dock || ocupado()) return;
    g = { y: e.clientY, t: Date.now(), id: e.pointerId, dock: dock, on: false };
  }, true);
  document.addEventListener('pointermove', function (e) {
    if (!g || e.pointerId !== g.id) return;
    var dy = g.y - e.clientY;
    if (!g.on) {
      if (dy < 8) return;
      g.on = true; histAsegurar();
      try { g.dock.setPointerCapture(g.id); } catch (x) {}
      hist.root.classList.add('on'); hist.root.querySelector('.bk').style.opacity = '0';
    }
    var h = hist.alto(), y = Math.max(0, h - dy);
    hist.mover(y, false);
    hist.root.querySelector('.bk').style.opacity = String(Math.min(1, dy / h));
  }, true);
  function finGesto(e) {
    if (!g || e.pointerId !== g.id) return;
    var dy = g.y - e.clientY, v = dy / Math.max(1, Date.now() - g.t), usar = g.on; g = null;
    if (!usar) return;
    hist.root.querySelector('.bk').style.opacity = '';
    if (dy > 80 || v > 0.5) { hist.abierta = true; hist.mover(0, true); histCargar(); }
    else { hist.root.classList.remove('on'); hist.mover(hist.alto(), true); }
  }
  document.addEventListener('pointerup', finGesto, true);
  document.addEventListener('pointercancel', finGesto, true);

  // ----------------------------------------------------------------------------------------------
  // Perfil
  // ----------------------------------------------------------------------------------------------
  var perf = null;
  var MASC = { perro: 'Perro', gato: 'Gato', ambos: 'Perro y gato', otro: 'Otra mascota' };
  var EMAIL_RE = /^[\w.+-]+@[\w.-]+\.\w{2,}$/;

  function perfilArmar() {
    css_(); perf = hoja('fp-perfil', 'Mi perfil', 'min(92vh,780px)');
    var b = perf.body;
    var av = '';
    try { var cut = localStorage.getItem('fp_cut'); if (cut) av = cut; } catch (e) {}
    b.innerHTML =
      '<div class="fpp-av"' + (av ? ' style="background-color:#e4e4fa;background-size:contain;background-position:center bottom"' : '') + '><span></span></div>' +
      '<div class="fpp-nm"><span class="sk" style="display:inline-block;width:150px;height:24px"></span></div>' +
      '<div class="fpp-ms"></div>' +
      '<div class="fpp-l">Nombre</div><input class="fpp-in" id="fpp-nom" readonly value="">' +
      '<div class="fpp-l" style="margin-top:14px">Correo electrónico</div><input class="fpp-in" id="fpp-mail" type="email" inputmode="email" autocomplete="email" placeholder="tucorreo@correo.com">' +
      '<div class="fpp-m" id="fpp-msg"></div>' +
      '<button type="button" class="fpp-b" id="fpp-gua" disabled>Guardar correo</button>' +
      '<div class="fpp-h3">Foto de tu mascota</div>' +
      '<div class="sub" style="margin:0">Con una buena foto, tu mascota queda perfecta en la tarjeta. Desliza para ver los consejos.</div>' +
      '<div class="fpp-car" id="fpp-car"></div><div class="fpp-dots" id="fpp-dots"></div>' +
      '<div class="fpp-vs"><div class="ok"><b>Sí</b>De frente, de cuerpo entero, con buena luz y fondo liso.</div><div class="no"><b>Evita</b>Fotos cortadas, de lejos, a contraluz o con filtros.</div></div>' +
      '<button type="button" class="fpp-b" id="fpp-foto">Elegir foto de mi mascota</button>';
    if (av) { var a = b.querySelector('.fpp-av'); a.style.backgroundImage = 'url(' + av + ')'; }
    var car = b.querySelector('#fpp-car'), dots = b.querySelector('#fpp-dots');
    PASOS.forEach(function (p, i) {
      var c = el('div', 'fpp-st', '<div class="ic">' + IC[p.ic] + '</div><div class="n">PASO ' + (i + 1) + '</div><b></b><p></p>');
      c.querySelector('b').textContent = p.t; c.querySelector('p').textContent = p.d; car.appendChild(c);
      dots.appendChild(el('i', i === 0 ? 'on' : ''));
    });
    car.addEventListener('scroll', function () {
      var w = car.firstChild.getBoundingClientRect().width + 10, i = Math.min(PASOS.length - 1, Math.max(0, Math.round(car.scrollLeft / w)));
      Array.prototype.forEach.call(dots.children, function (d, k) { d.className = k === i ? 'on' : ''; });
    });
    var mail = b.querySelector('#fpp-mail'), gua = b.querySelector('#fpp-gua'), msg = b.querySelector('#fpp-msg');
    var orig = '';
    perf.orig = function (v) { orig = v; };
    mail.addEventListener('input', function () { var v = mail.value.trim().toLowerCase(); gua.disabled = !v || v === orig; msg.textContent = ''; });
    gua.onclick = function () {
      var v = mail.value.trim().toLowerCase();
      if (!EMAIL_RE.test(v)) { msg.style.color = '#c9485b'; msg.textContent = 'Escribe un correo válido.'; return; }
      gua.disabled = true; gua.textContent = 'Guardando…';
      window.FP.perfilCorreo(v).then(function (r) {
        orig = r.email || v; mail.value = orig; msg.style.color = '#2f8f6b'; msg.textContent = 'Correo actualizado.';
        try { var k = Object.keys(localStorage).filter(function (x) { return /^fp_state|^family_pets_state|state/i.test(x) && x.indexOf('fp_card') < 0; }); k.forEach(function (x) { try { var o = JSON.parse(localStorage.getItem(x)); if (o && o.done && 'email' in o) { o.email = orig; localStorage.setItem(x, JSON.stringify(o)); } } catch (e) {} }); } catch (e) {}
      }).catch(function (e) { msg.style.color = '#c9485b'; msg.textContent = (e && e.message) || 'No se pudo guardar.'; gua.disabled = false; })
        .then(function () { gua.textContent = 'Guardar correo'; if (mail.value.trim().toLowerCase() === orig) gua.disabled = true; });
    };
    b.querySelector('#fpp-foto').onclick = function () {
      perf.cerrar();
      var bt = document.getElementById('fp-pp-btn'); if (bt) setTimeout(function () { bt.click(); }, 260);
    };
  }
  function perfilCargar() {
    var b = perf.body, nm = b.querySelector('.fpp-nm'), ms = b.querySelector('.fpp-ms'), nom = b.querySelector('#fpp-nom'), mail = b.querySelector('#fpp-mail'), av = b.querySelector('.fpp-av span');
    if (!window.FP || !window.FP.cred()) { nm.textContent = ''; ms.textContent = 'Crea tu tarjeta para ver tu perfil.'; return; }
    window.FP.perfil().then(function (d) {
      nm.textContent = d.nombre || ''; nom.value = d.nombre || '';
      av.textContent = (d.nombre || '?').trim().charAt(0).toUpperCase();
      var partes = [];
      if (d.mascota && MASC[d.mascota]) partes.push(MASC[d.mascota]);
      if (d.desde) { try { partes.push('Miembro desde ' + new Intl.DateTimeFormat('es-CL', { timeZone: TZ, month: 'long', year: 'numeric' }).format(new Date(d.desde))); } catch (e) {} }
      ms.textContent = partes.join(' · ');
      mail.value = d.email || ''; perf.orig((d.email || '').toLowerCase());
    }).catch(function (e) { nm.textContent = ''; ms.style.color = '#c9485b'; ms.textContent = (e && e.message) || 'No se pudo cargar tu perfil.'; });
  }
  function perfilAbrir() {
    if (!perf) perfilArmar();
    perf.abrir(); perfilCargar();
  }

  document.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('[data-fp-perfil]');
    if (b && !ocupado()) { e.preventDefault(); perfilAbrir(); }
  });
  window.FPPerfil = { abrir: perfilAbrir, historial: histAbrir };
})();
