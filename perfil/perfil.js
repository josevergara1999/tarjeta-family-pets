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
    '.fpp-hw{margin-top:12px;background:#fff;border-radius:16px;box-shadow:0 1px 2px rgba(8,14,90,.06);overflow:hidden}' +
    '.fpp-hw summary{list-style:none;cursor:pointer;padding:15px 16px;font:600 15px Outfit,sans-serif;color:#14145e;display:flex;justify-content:space-between;align-items:center}' +
    '.fpp-hw summary::-webkit-details-marker{display:none}.fpp-hw summary:after{content:"";width:8px;height:8px;border-right:2px solid #6a6fa8;border-bottom:2px solid #6a6fa8;transform:rotate(45deg);transition:transform .2s;margin-right:4px}' +
    '.fpp-hw[open] summary:after{transform:rotate(-135deg)}' +
    '.fpp-hw .c{padding:0 16px 16px;font-size:13px;line-height:1.5;color:#565b8c}.fpp-hw .c b{color:#14145e}' +
    '.fpp-hw table{width:100%;border-collapse:collapse;margin:6px 0 4px;font-variant-numeric:tabular-nums}.fpp-hw td{padding:5px 0;border-bottom:1px solid #eceefa}.fpp-hw td:last-child{text-align:right;font-weight:600;color:#14145e}' +
    '.fpp-hw h4{margin:14px 0 4px;font:700 14px "Baloo 2",sans-serif;color:#00008b}.fpp-hw p{margin:4px 0}' +
    '.fpp-h3{font:700 18px "Baloo 2",sans-serif;margin:26px 0 2px;color:#14145e}' +
    '.fpp-base{display:grid;grid-template-columns:repeat(4,1fr);gap:10px;margin-top:12px}' +
    '.fpp-base button{position:relative;border:0;padding:0;aspect-ratio:750/1224;border-radius:10px;background:#e4e4fa center/100% 100% no-repeat;cursor:pointer;box-shadow:0 4px 10px -4px rgba(0,0,90,.35);outline:2.5px solid transparent;outline-offset:2px}' +
    '.fpp-base button.on{outline-color:#00008b}' +
    '.fpp-base button.on::after{content:"✓";position:absolute;right:-6px;top:-6px;width:20px;height:20px;border-radius:50%;border:2px solid #f4f4ff;background:#00008b;color:#fff;font:700 12px/20px Outfit,sans-serif;text-align:center}' +
    '.fpp-car{display:flex;gap:10px;overflow-x:auto;scroll-snap-type:x mandatory;margin:12px -20px 0;padding:2px 20px 6px;scrollbar-width:none}' +
    '.fpp-car::-webkit-scrollbar{display:none}' +
    '.fpp-st{flex:none;width:200px;scroll-snap-align:center;background:#fff;border-radius:18px;padding:16px;box-shadow:0 1px 2px rgba(8,14,90,.06)}' +
    '.fpp-st .ic{width:100%;height:108px;border-radius:14px;background:#eff0fb;color:#00008b;display:flex;align-items:center;justify-content:center;margin-bottom:12px}.fpp-st .ic svg{display:block}' +
    '.fpp-st .n{font-size:10.5px;letter-spacing:2px;color:#6a6fa8}.fpp-st b{display:block;font-weight:600;font-size:15px;margin:2px 0 4px}.fpp-st p{margin:0;font-size:12.5px;line-height:1.45;color:#565b8c}' +
    '.fpp-dots{display:flex;gap:6px;justify-content:center;margin-top:6px}.fpp-dots i{width:6px;height:6px;border-radius:50%;background:rgba(0,0,139,.2);transition:all .2s}.fpp-dots i.on{background:#00008b;width:16px;border-radius:3px}';

  // El botón flotante «Pon a tu mascota» se oculta desde la carga: ahora se entra por el perfil.
  (function () { var s = document.createElement('style'); s.textContent = '#fp-pp-btn{display:none!important}'; document.head.appendChild(s); })();

  var SVG = function (p) { return '<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">' + p + '</svg>'; };
  // Ilustraciones del tutorial «Personaliza tu tarjeta digital» (lienzo 96x64, sin ids).
  var ILU = function (p) { return '<svg width="144" height="96" viewBox="0 0 96 64" fill="none" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + p + '</svg>'; };
  var PERRO_CARA = '<ellipse cx="0" cy="22" rx="11.500" ry="10.500" fill="#fff" stroke="#00008b" stroke-width="2.200"/><ellipse cx="0" cy="27.200" rx="5.400" ry="3.900" fill="#d9defb"/>' +
    '<path d="M-6 12.300c-5-1.800-10 .7-11 6-.8 4.500.3 9.800 3 10.700 2.800.9 4.300-2.300 4.500-6 .2-4 1.500-7.500 3.500-10.700z" fill="#00008b"/><path d="M6 12.300c5-1.800 10 .7 11 6 .8 4.500-.3 9.800-3 10.700-2.800.9-4.300-2.300-4.500-6-.2-4-1.500-7.500-3.500-10.700z" fill="#00008b"/>' +
    '<circle cx="-4.700" cy="21" r="1.500" fill="#00008b"/><circle cx="4.700" cy="21" r="1.500" fill="#00008b"/><ellipse cx="0" cy="25.400" rx="2.400" ry="1.700" fill="#00008b"/>' +
    '<path d="M0 27v1.400M-2.500 28.200c.8 1.100 1.900 1.100 2.500.2.600.9 1.700.9 2.500-.2" stroke="#00008b" stroke-width="1.300"/>';
  var PERRO = '<g transform="translate(48 0)"><path d="M10 50.500c6.500.5 9-4 7.500-9" stroke="#00008b" stroke-width="3.200"/>' +
    '<path d="M-8 30C-12.500 38-13.500 49-11 54.500H11C13.500 49 12.500 38 8 30z" fill="#fff" stroke="#00008b" stroke-width="2.200"/><ellipse cx="0" cy="40" rx="4.600" ry="5.600" fill="#d9defb"/>' +
    '<path d="M-2.500 47v6M2.500 47v6" stroke="#00008b" stroke-width="2"/><ellipse cx="-6.500" cy="54.500" rx="4.600" ry="2.800" fill="#fff" stroke="#00008b" stroke-width="2.200"/><ellipse cx="6.500" cy="54.500" rx="4.600" ry="2.800" fill="#fff" stroke="#00008b" stroke-width="2.200"/>' +
    PERRO_CARA + '</g>';
  var GATO = '<g transform="translate(48 1)"><path d="M8.500 50.500c7 1 10.500-3 8.500-8" stroke="#00008b" stroke-width="3.200"/>' +
    '<path d="M-7 31C-10.500 38-11.500 47-9.500 52.500H9.500C11.500 47 10.500 38 7 31z" fill="#fff" stroke="#00008b" stroke-width="2.200"/>' +
    '<path d="M-1.500 46v5M1.500 46v5" stroke="#00008b" stroke-width="2"/><ellipse cx="-5" cy="52.500" rx="4" ry="2.500" fill="#fff" stroke="#00008b" stroke-width="2.200"/><ellipse cx="5" cy="52.500" rx="4" ry="2.500" fill="#fff" stroke="#00008b" stroke-width="2.200"/>' +
    '<path d="M-10.500 21l-.5-11.500 9 5z" fill="#8d98ee" stroke="#00008b" stroke-width="2.200"/><path d="M10.500 21l.5-11.500-9 5z" fill="#8d98ee" stroke="#00008b" stroke-width="2.200"/>' +
    '<ellipse cx="0" cy="23" rx="11.500" ry="9.800" fill="#fff" stroke="#00008b" stroke-width="2.200"/><path d="M0 14.800v3M-3.200 15.400v2.200M3.200 15.400v2.200" stroke="#8d98ee" stroke-width="1.600"/>' +
    '<circle cx="-4.700" cy="22.500" r="1.500" fill="#00008b"/><circle cx="4.700" cy="22.500" r="1.500" fill="#00008b"/><path d="M-1.400 25.600h2.800L0 27.300z" fill="#00008b" stroke="#00008b" stroke-width=".8"/>' +
    '<path d="M0 27.300c-.6 1.400-2 1.600-2.900.8M0 27.300c.6 1.400 2 1.600 2.900.8M-8.500 25.500l-6-1M-8.500 27.500l-6 1M8.500 25.500l6-1M8.500 27.500l6 1" stroke="#00008b" stroke-width="1.200"/></g>';
  var BRILLO = 'M0-6.500C.7-2.200 2.200-.7 6.500 0 2.200.7.7 2.200 0 6.500-.7 2.200-2.200.7-6.500 0-2.200-.7-.7-2.200 0-6.500z';
  var CUADROS = (function () { var d = '', r, c; for (r = 0; r < 6; r++) for (c = 0; c < 5; c++) if ((r + c) % 2 === 0) d += 'M' + (28 + c * 8) + ' ' + (8.500 + r * 8) + 'h8v8h-8z'; return d; })();
  var IC = {
    sello: SVG('<circle cx="12" cy="12" r="8"/><path d="M8.5 12.5l2.5 2.5 4.5-5"/>'),
    canje: SVG('<path d="M20 12v8H4v-8"/><path d="M2 7h20v5H2z"/><path d="M12 20V7"/><path d="M12 7H8a2.5 2.5 0 010-5c3 0 4 5 4 5zM12 7h4a2.5 2.5 0 000-5c-3 0-4 5-4 5z"/>'),
    cupon: SVG('<path d="M3 9a2 2 0 002-2V6h14v1a2 2 0 002 2v6a2 2 0 00-2 2v1H5v-1a2 2 0 00-2-2z"/><path d="M9 9l6 6M9.5 9.5h.01M14.5 14.5h.01"/>'),
    alta: SVG('<path d="M12 21s-7-4.4-7-10a4 4 0 017-2.6A4 4 0 0119 11c0 5.6-7 10-7 10z"/>'),
    x: SVG('<path d="M6 6l12 12M18 6L6 18"/>'),
    perro: ILU('<ellipse cx="48" cy="57.500" rx="17" ry="2.600" fill="#d9defb"/>' + PERRO +
      '<path d="M24 13V9a4 4 0 014-4h4M64 5h4a4 4 0 014 4v4M72 52v4a4 4 0 01-4 4h-4M32 60h-4a4 4 0 01-4-4v-4" stroke="#00008b" stroke-width="2.400"/>' +
      '<circle cx="11" cy="15" r="4.200" fill="#8d98ee"/><path d="M11 6.200v2.200M11 21.600v2.200M2.200 15h2.200M17.600 15h2.200M4.800 8.800l1.500 1.500M15.700 19.700l1.500 1.500M4.800 21.200l1.500-1.500M15.700 10.300l1.500-1.500" stroke="#8d98ee" stroke-width="2"/>' +
      '<path d="M85 13v40M81.500 16.500L85 13l3.500 3.500M81.500 49.500L85 53l3.500-3.500" stroke="#8d98ee" stroke-width="2"/>'),
    una: ILU('<rect x="22" y="5" width="52" height="54" rx="8" fill="#fff" stroke="#00008b" stroke-width="2.200"/><circle cx="48" cy="33" r="20" fill="#d9defb"/>' + GATO +
      '<circle cx="77" cy="13" r="9.500" fill="#fff" stroke="#00008b" stroke-width="2.200"/><circle cx="77" cy="10" r="2.500" fill="#8d98ee"/><path d="M72.300 18.200a4.700 4.700 0 019.400 0z" fill="#8d98ee"/><path d="M70.600 19.400l12.800-12.800" stroke="#00008b" stroke-width="2.200"/>' +
      '<path transform="translate(11 44)" d="M0 5C-5.500 1.200-6-3.600-3-4.500-1.500-4.900-.4-4 0-2.900.4-4 1.500-4.900 3-4.500 6-3.600 5.500 1.200 0 5z" fill="#8d98ee"/>'),
    elegir: ILU('<rect x="17" y="11" width="40" height="42" rx="7" fill="#d9defb" stroke="#00008b" stroke-width="2.200" transform="rotate(-10 37 32)"/>' +
      '<rect x="29" y="6" width="42" height="48" rx="7" fill="#fff" stroke="#00008b" stroke-width="2.200"/><rect x="34" y="11" width="32" height="30" rx="4" fill="#d9defb"/>' +
      '<g transform="translate(50 9.500) scale(.78)">' + PERRO_CARA + '</g><path d="M39 47.500h14" stroke="#8d98ee" stroke-width="2.600"/>' +
      '<path d="M70 30.500v-3.500M64.200 32.800l-2.600-2.600M75.800 32.800l2.600-2.600" stroke="#8d98ee" stroke-width="2.200"/>' +
      '<path transform="translate(67 35)" d="M0 3a3 3 0 016 0v9.500l7.200 1.700a3.500 3.500 0 012.700 3.900l-.8 5.200a4 4 0 01-4 3.400H6.800a4 4 0 01-3.300-1.700l-5.600-8.200c-1-1.500.9-3.200 2.300-2L0 16.500z" fill="#fff" stroke="#00008b" stroke-width="2.200"/>'),
    listo: ILU('<rect x="25" y="5" width="46" height="55" rx="8" fill="#fff"/><path d="' + CUADROS + '" fill="#d3d9fa"/>' +
      '<rect x="25" y="5" width="46" height="55" rx="8" stroke="#8d98ee" stroke-width="2" stroke-dasharray="4 4.600"/>' + PERRO +
      '<path transform="translate(12 17)" d="' + BRILLO + '" fill="#8d98ee"/><path transform="translate(84 27) scale(.62)" d="' + BRILLO + '" fill="#8d98ee"/><path transform="translate(15 46) scale(.5)" d="' + BRILLO + '" fill="#8d98ee"/>' +
      '<circle cx="74" cy="52" r="9" fill="#00008b" stroke="#fff" stroke-width="2"/><path d="M69.800 52.200l3 3 5.600-6.200" stroke="#fff" stroke-width="2.400"/>')
  };

  var PASOS = [
    { ic: 'perro', t: 'Cuerpo entero', d: 'De las orejas a las patas, con luz natural. Evita el flash y el contraluz.' },
    { ic: 'una', t: 'Solo tu mascota', d: 'Sin personas ni otros animales, sin filtros y con un fondo simple.' },
    { ic: 'elegir', t: 'Elige la foto', d: 'Toca «Elegir foto de mi mascota», aquí abajo, y después «Elegir foto».' },
    { ic: 'listo', t: 'Espera y listo', d: 'Quitamos el fondo solos. Ajusta el tamaño y toca «Usar esta foto».' }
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

  var COMO =
    '<h4>Cómo ganas sellos</h4><p>Cada compra suma sellos según cuánto gastas. Necesitas <b>20 sellos</b> para tu premio.</p>' +
    '<table><tr><td>Desde $10.000</td><td>1 sello</td></tr><tr><td>Desde $20.000</td><td>2 sellos</td></tr><tr><td>Desde $30.000</td><td>3 sellos</td></tr><tr><td>Desde $40.000</td><td>4 sellos</td></tr>' +
    '<tr><td>Desde $50.000</td><td>6 sellos</td></tr><tr><td>Desde $60.000</td><td>7 sellos</td></tr><tr><td>Desde $70.000</td><td>8 sellos</td></tr><tr><td>Desde $80.000</td><td>9 sellos</td></tr><tr><td>Desde $90.000</td><td>10 sellos</td></tr><tr><td>Desde $100.000</td><td>12 sellos</td></tr></table>' +
    '<p>Compras bajo $10.000 no suman sellos. Puedes sumar sellos una vez cada 12 horas. Si pasas de 20, el resto queda para tu siguiente tarjeta.</p>' +
    '<h4>Tu premio</h4><p>Al juntar 20 sellos eliges una de dos:</p>' +
    '<p>• <b>Gift card de $50.000</b> para usar en el local.</p>' +
    '<p>• <b>50 % de descuento en tu siguiente compra</b>: compra mínima $50.000, descuento máximo $50.000, un solo uso.</p>' +
    '<h4>Descuento de bienvenida</h4><p>Al inscribirte tienes <b>25 % de descuento</b> en tu primera compra. Muestra tu código en caja. Dura <b>30 días</b> desde tu inscripción y se usa una sola vez.</p><p><b>Ojo:</b> la compra en que usas un descuento de bienvenida (el 25 % o el de Instagram) <b>no suma sellos</b>, sea cual sea el monto. Desde tu siguiente compra, sin descuento de entrada, empiezas a sumar normal.</p>' +
    '<h4>Si llegaste por Instagram</h4><p>Las primeras 20 personas tienen <b>50 % de descuento</b> en su primera compra, hasta $100.000 de compra (descuento máximo $50.000). Dura <b>72 horas</b> desde que te inscribes. Si no lo usas a tiempo, te queda el 25 % de bienvenida. No se suman, y esa primera compra tampoco suma sellos.</p>' +
    '<h4>Importante</h4><p>Muestra siempre tu código o QR en caja antes de pagar. Los sellos y descuentos son personales.</p>';

  function demoHtml() {
    var on = false; try { on = localStorage.getItem('fp_dev') === '1'; } catch (e) {}
    if (!on) return '';
    var B = [['50% Instagram', 'desc=ig&celebrar=1'], ['50% en la tarjeta', 'desc=ig'], ['50% con poco tiempo', 'desc=ig-urgente'], ['25% de bienvenida', 'desc=25'], ['Instagram vencido', 'desc=vencido']];
    return '<div class="fpp-h3">Demo de descuentos</div>' +
      '<details class="fpp-hw"><summary>Ver cómo se ven los descuentos</summary><div class="c">Datos de ejemplo: no usan el servidor ni tocan tu cuenta.' +
      B.map(function (x) { return '<button type="button" class="fpp-b" data-fp-demo="' + x[1] + '" style="margin-top:8px">' + x[0] + '</button>'; }).join('') +
      '<button type="button" class="fpp-b" data-fp-demo="" style="margin-top:8px;background:#fff;color:#00008b;border:1.5px solid #00008b">Salir de la demo</button></div></details>';
  }

  document.addEventListener('click', function (e) {
    var d = e.target.closest && e.target.closest('[data-fp-demo]');
    if (!d) return;
    var q = d.getAttribute('data-fp-demo');
    location.href = q ? './?demo=1&' + q : './';
  });

  var demoHoja = null, _lgN = 0, _lgT = 0;
  document.addEventListener('click', function (e) {
    var l = e.target.closest && e.target.closest('[data-fp-logo]');
    if (!l) return;
    var on = false; try { on = localStorage.getItem('fp_dev') === '1'; } catch (x) {}
    if (!on) {
      var n = Date.now(); _lgN = (n - _lgT < 1500) ? _lgN + 1 : 1; _lgT = n;
      if (_lgN < 5) return;
      _lgN = 0; try { localStorage.setItem('fp_dev', '1'); } catch (x) {}
    }
    if (!demoHoja) {
      css_(); demoHoja = hoja('fp-demo', 'Demo de descuentos', 'min(70vh,560px)');
      var h = demoHtml().replace(/<div class="fpp-h3">[^<]*<\/div>/, '').replace(/<details class="fpp-hw"><summary>[^<]*<\/summary><div class="c">/, '<div class="c">').replace(/<\/div><\/details>$/, '</div>');
      demoHoja.body.innerHTML = h;
    }
    demoHoja.abrir();
  });

  function perfilArmar() {
    css_(); perf = hoja('fp-perfil', 'Mi perfil', 'min(92vh,780px)');
    var b = perf.body;
    var av = '';
    try { var cut = localStorage.getItem('fp_cut'); if (cut) av = cut; } catch (e) {}
    b.innerHTML =
      '<div class="fpp-av"' + (av ? ' style="background-color:#e4e4fa;background-size:contain;background-position:center bottom"' : '') + '><span></span></div>' +
      '<div class="fpp-nm"><span class="sk" style="display:inline-block;width:150px;height:24px"></span></div>' +
      '<div class="fpp-ms"></div>' +
      '<div id="fpp-ver"></div>' +
      '<div class="fpp-l">Nombre</div><input class="fpp-in" id="fpp-nom" readonly value="">' +
      '<div class="fpp-l" style="margin-top:14px">Correo electrónico</div><input class="fpp-in" id="fpp-mail" type="email" inputmode="email" autocomplete="email" placeholder="tucorreo@correo.com">' +
      '<div class="fpp-m" id="fpp-msg"></div>' +
      '<button type="button" class="fpp-b" id="fpp-gua" disabled>Guardar correo</button>' +
      '<div class="fpp-h3">Invitar a mi familia</div>' +
      '<div class="sub" style="margin:0">Comparte tu tarjeta con quien compra por ti: los sellos se juntan en la misma cuenta. La invitación sirve una sola vez y vence en 24 horas.</div>' +
      '<button type="button" class="fpp-b" id="fpp-inv">Invitar por WhatsApp</button><div class="fpp-m" id="fpp-invm"></div>' +
      '<div class="fpp-h3">¿Cómo funciona?</div>' +
      '<details class="fpp-hw"><summary>Sellos, descuentos y premios</summary><div class="c">' + COMO + '</div></details>' +
      '<div class="fpp-h3">Tu tarjeta base</div>' +
      '<div class="sub" style="margin:0">Elige el diseño que quieres usar. Tus sellos se mantienen.</div>' +
      '<div class="fpp-base" id="fpp-base" role="radiogroup" aria-label="Tarjeta base"></div>' +
      '<div class="fpp-h3">Personaliza tu tarjeta digital</div>' +
      '<div class="sub" style="margin:0">Aquí podrás reemplazar la mascota de la tarjeta por la tuya. A continuación te dejamos cómo hacerlo de la mejor forma.</div>' +
      '<div class="fpp-car" id="fpp-car"></div><div class="fpp-dots" id="fpp-dots"></div>' +
      '<button type="button" class="fpp-b" id="fpp-foto">Elegir foto de mi mascota</button>' +
      '<div class="fpp-h3">Mis datos</div>' +
      '<div class="sub" style="margin:0">Tus datos se usan solo para tu tarjeta, tus beneficios y tus avisos. <a href="privacidad.html" style="color:#00008b">Ver política de privacidad</a>.</div>' +
      '<button type="button" class="fpp-b" id="fpp-av" style="background:#fff;color:#00008b;border:1px solid #00008b">Apagar avisos en este celular</button><div class="fpp-m" id="fpp-avm"></div>' +
      '<button type="button" class="fpp-b" id="fpp-del" style="background:#fff;color:#c9485b;border:1px solid #c9485b">Borrar mi cuenta</button><div class="fpp-m" id="fpp-delm"></div>';
    if (av) { var a = b.querySelector('.fpp-av'); a.style.backgroundImage = 'url(' + av + ')'; }
    var car = b.querySelector('#fpp-car'), dots = b.querySelector('#fpp-dots');
    PASOS.forEach(function (p, i) {
      var c = el('div', 'fpp-st', '<div class="ic">' + IC[p.ic] + '</div><div class="n">PASO ' + (i + 1) + '</div><b></b><p></p>');
      c.querySelector('b').textContent = p.t; c.querySelector('p').textContent = p.d; car.appendChild(c);
      dots.appendChild(el('i', i === 0 ? 'on' : ''));
    });
    car.addEventListener('scroll', function () {
      var w = car.firstChild.getBoundingClientRect().width + 10, i = Math.min(PASOS.length - 1, Math.max(0, Math.round(car.scrollLeft / w)));
      if (car.scrollLeft >= car.scrollWidth - car.clientWidth - 4) i = PASOS.length - 1;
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
        perf.ver(orig, false);
      }).catch(function (e) {
        msg.style.color = '#c9485b'; msg.textContent = (e && e.message) || 'No se pudo guardar.'; gua.disabled = false;
        var sg = e && e.data && e.data.sugerencia;
        if (sg) { msg.textContent = '¿Quisiste decir ' + sg + '? Toca aquí para usarlo.'; msg.style.cursor = 'pointer'; msg.onclick = function () { mail.value = sg; gua.disabled = false; msg.textContent = ''; msg.style.cursor = ''; msg.onclick = null; }; }
      })
        .then(function () { gua.textContent = 'Guardar correo'; if (mail.value.trim().toLowerCase() === orig) gua.disabled = true; });
    };
    b.querySelector('#fpp-inv').onclick = function () {
      if (window.FPEntrar) window.FPEntrar.invitar(b.querySelector('#fpp-inv'), b.querySelector('#fpp-invm'));
    };
    // Cartel de verificación del correo (sorteo mensual) y datos personales.
    var verBox = b.querySelector('#fpp-ver');
    perf.ver = function (email, verificado, sorteo, entradas) {
      var base = 'border-radius:14px;padding:14px;margin:0 0 16px;font-size:14px;line-height:1.4;';
      if (verificado && sorteo) {
        var n = Number(entradas) || 0;
        verBox.innerHTML = '<div style="' + base + 'background:#e8f6ef;color:#1f6b4c"><b>Correo verificado.</b> Ya participas en el sorteo mensual.' +
          '<div style="margin-top:10px;display:flex;align-items:center;gap:12px"><div style="font:700 32px Outfit,system-ui,sans-serif;line-height:1">' + n + '</div>' +
          '<div style="font-size:13px"><b>' + (n === 1 ? 'entrada' : 'entradas') + ' este mes</b><br>Cada sello que ganes en el mes es una entrada.</div></div></div>';
        return;
      }
      if (verificado) {
        verBox.innerHTML = '<div style="' + base + 'background:#eef0ff;color:#14145e"><b>Correo verificado.</b> Toca el botón para participar en el sorteo mensual de $100.000.<button type="button" id="fpp-pbtn" style="display:block;margin-top:10px;border:0;border-radius:12px;background:#00008b;color:#fff;font:600 14px Outfit,system-ui,sans-serif;padding:10px 14px">Participar en el sorteo</button><div id="fpp-pmsg" style="margin-top:6px;font-size:13px"></div></div>';
        var pb = verBox.querySelector('#fpp-pbtn'), pm = verBox.querySelector('#fpp-pmsg');
        pb.onclick = function () { pb.disabled = true; window.FP.perfilVerificar().then(function () { perf.ver(email, true, true); }).catch(function (e) { pb.disabled = false; pm.style.color = '#c9485b'; pm.textContent = (e && e.message) || 'No se pudo.'; }); };
        return;
      }
      if (!email) { verBox.innerHTML = '<div style="' + base + 'background:#eef0ff;color:#14145e"><b>Agrega tu correo</b> y verifícalo para participar en el sorteo mensual de $100.000.</div>'; return; }
      verBox.innerHTML = '<div style="' + base + 'background:#eef0ff;color:#14145e"><b>Verifica tu correo para participar en el sorteo mensual de $100.000.</b><div style="margin-top:6px;opacity:.75">Te enviamos un enlace a ' + email.replace(/[<>&"]/g, '') + '. Tócalo y listo.</div><button type="button" class="fpp-b" id="fpp-vbtn" style="margin-top:10px">Enviar enlace a mi correo</button><div class="fpp-m" id="fpp-vmsg"></div></div>';
      var vb = verBox.querySelector('#fpp-vbtn'), vm = verBox.querySelector('#fpp-vmsg');
      vb.onclick = function () {
        vb.disabled = true; vb.textContent = 'Enviando…';
        window.FP.perfilVerificar().then(function () { vm.style.color = '#2f8f6b'; vm.textContent = 'Listo. Revisa tu correo (y la carpeta de spam).'; vb.textContent = 'Enlace enviado'; })
          .catch(function (e) { vm.style.color = '#c9485b'; vm.textContent = (e && e.message) || 'No se pudo enviar.'; vb.disabled = false; vb.textContent = 'Enviar enlace a mi correo'; });
      };
    };
    b.querySelector('#fpp-av').onclick = function () {
      var m = b.querySelector('#fpp-avm'); m.style.color = '#2f8f6b'; m.textContent = 'Apagando…';
      window.FP.apagarAvisos().then(function () { try { localStorage.setItem('fp_push_no_' + window.FP.slug, String(Date.now() + 3650 * 86400000)); } catch (e) {} m.textContent = 'Listo: no recibirás avisos en este celular.'; })
        .catch(function () { m.style.color = '#c9485b'; m.textContent = 'No se pudo apagar. Desactívalos desde los ajustes de tu celular.'; });
    };
    b.querySelector('#fpp-del').onclick = function () {
      var m = b.querySelector('#fpp-delm'), btn = b.querySelector('#fpp-del');
      if (!window.confirm('¿Borrar tu cuenta? Se eliminan tus datos, tus sellos y tus descuentos. No se puede deshacer.')) return;
      if (!window.confirm('Última confirmación: se borrará tu tarjeta de Club Family Pet\'s para siempre.')) return;
      btn.disabled = true; m.style.color = '#6a6fa8'; m.textContent = 'Borrando…';
      window.FP.borrarCuenta().then(function () { try { window.FP.apagarAvisos(); } catch (e) {} location.replace(location.pathname); })
        .catch(function (e) { btn.disabled = false; m.style.color = '#c9485b'; m.textContent = (e && e.message) || 'No se pudo borrar. Intenta de nuevo.'; });
    };
    b.querySelector('#fpp-foto').onclick = function () {
      if (window.fpElegirFoto) window.fpElegirFoto();
      perf.cerrar();
    };
  }
  // Selector de la tarjeta base: se repinta en cada apertura (las miniaturas llevan la foto propia si la hay).
  function basePintar() {
    var cont = perf.body.querySelector('#fpp-base');
    cont.innerHTML = '';
    [1, 2, 3, 4].forEach(function (n) {
      var on = (window.fpSel || 0) === n - 1;
      var t = el('button', on ? 'on' : '');
      t.type = 'button'; t.setAttribute('role', 'radio'); t.setAttribute('aria-checked', String(on)); t.setAttribute('aria-label', 'Diseño ' + n);
      if (window.fpCardImg) t.style.backgroundImage = 'url("' + window.fpCardImg(String(n)) + '")';
      t.onclick = function () {
        if ((window.fpSel || 0) === n - 1) return;
        window.fpSel = n - 1;
        document.dispatchEvent(new CustomEvent('fp:tarjeta', { detail: n - 1 }));
        if (window.FP && new URLSearchParams(location.search).get('demo') !== '1') window.FP.elegir('tarjeta' + n);
        basePintar();
      };
      cont.appendChild(t);
    });
  }
  function perfilCargar() {
    basePintar();
    var b =perf.body, nm = b.querySelector('.fpp-nm'), ms = b.querySelector('.fpp-ms'), nom = b.querySelector('#fpp-nom'), mail = b.querySelector('#fpp-mail'), av = b.querySelector('.fpp-av span');
    if (!window.FP || !window.FP.cred()) { nm.textContent = ''; ms.textContent = 'Crea tu tarjeta para ver tu perfil.'; return; }
    window.FP.perfil().then(function (d) {
      nm.textContent = d.nombre || ''; nom.value = d.nombre || '';
      av.textContent = (d.nombre || '?').trim().charAt(0).toUpperCase();
      var partes = [];
      if (d.mascota && MASC[d.mascota]) partes.push(MASC[d.mascota]);
      if (d.desde) { try { partes.push('Miembro desde ' + new Intl.DateTimeFormat('es-CL', { timeZone: TZ, month: 'long', year: 'numeric' }).format(new Date(d.desde))); } catch (e) {} }
      ms.textContent = partes.join(' · ');
      mail.value = d.email || ''; perf.orig((d.email || '').toLowerCase());
      perf.ver((d.email || '').toLowerCase(), !!d.verificado, !!d.sorteo, d.entradas);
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
