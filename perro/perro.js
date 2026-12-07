/* ============================================================================
   "PON A TU PERRO" — PRUEBA
   ============================================================================
   El cliente elige una tarjeta con el perro de muestra y después, en su casa,
   sube la foto de SU perro. Se le quita el fondo en el mismo celular y se pone
   en el lugar donde estaba el perro de muestra de cada tarjeta.

   - assets/fp-bg-N.jpg  = la tarjeta N sin perro (el fondo se rellenó aparte).
   - ZONAS[N]            = donde estaba el perro de muestra [x0, y0, x1, y1]
                           sobre la tarjeta de 750x1224.
   - El resultado se guarda como imagen en localStorage ('fp_card_N') y la app
     lo lee al arrancar a través de window.fpCardImg(N). Si no hay foto, usa la
     tarjeta original con el perro de muestra.

   Quitar el fondo: @imgly/background-removal (corre en el navegador, sin
   servidor). OJO: su licencia es AGPL; para uso comercial hay que revisarla o
   cambiarla por otro modelo.
   ========================================================================== */
(function () {
  var W = 750, H = 1224;
  var ZONAS = {
    1: [70, 483, 635, 1224],
    2: [77, 404, 574, 1178],
    3: [44, 537, 660, 1217],
    4: [183, 508, 671, 1197]
  };
  var LIB = 'https://cdn.jsdelivr.net/npm/@imgly/background-removal@1.7.0/+esm';

  function get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }

  // La app lo llama al armar las tarjetas (antes de que exista la pantalla).
  // Tarjetas guardadas con versiones anteriores (sin letras encima): se descartan.
  if (get('fp_cut_v') !== '2') {
    ['fp_card_1', 'fp_card_2', 'fp_card_3', 'fp_card_4', 'fp_cut', 'fp_cut_wh', 'fp_cut_sc', 'fp_cut_scs', 'fp_cut_pos'].forEach(function (k) { try { localStorage.removeItem(k); } catch (e) {} });
  }
  window.fpCardImg = function (n) {
    return get('fp_card_' + n) || 'assets/fp-card-' + n + '.png';
  };

  // Capas de cada tarjeta para el parallax: fondo (con los textos) y animal.
  // Sin foto propia, el animal es la capa assets/fp-an-N.png (tarjeta completa).
  // Con foto propia, se ubica en la zona del animal de muestra, igual que en componer().
  window.fpCardLayers = function (n) {
    var bg = 'assets/fp-bg-' + n + '.jpg';
    var cut = get('fp_cut'), wh = (get('fp_cut_wh') || '').split(','), sc = 1; try { sc = (JSON.parse(get('fp_cut_scs') || '{}'))[n] || parseFloat(get('fp_cut_sc')) || 1; } catch (e) {}
    var cw = +wh[0], ch = +wh[1], z = ZONAS[n];
    var tx = 'assets/fp-tx-' + n + '.png';
    if (!cut || !cw || !ch || !z) return { bg: bg, an: 'assets/fp-an-' + n + '.png', tx: tx, box: { left: 0, top: 0, width: 100, height: 100 }, custom: false };
    var zw = z[2] - z[0], zh = z[3] - z[1];
    var s = Math.min(zw / cw, zh / ch) * sc, w = cw * s, h = ch * s;
    var of = []; try { of = (JSON.parse(get('fp_cut_pos') || '{}'))[n] || []; } catch (e) {}
    return { bg: bg, an: cut, tx: tx, custom: true,
      box: { left: (z[0] + (zw - w) / 2 + (of[0] || 0)) / W * 100, top: (z[3] - h + (of[1] || 0)) / H * 100, width: w / W * 100, height: h / H * 100 } };
  };

  var estado = { cut: null, sc: {}, urls: {}, off: {} };

  function cargarImg(src) {
    return new Promise(function (ok, no) {
      var im = new Image();
      im.onload = function () { ok(im); };
      im.onerror = no;
      im.src = src;
    });
  }

  // Deja solo la mancha más grande, rellena huecos chicos y suaviza el borde.
  function limpiar(c, x) {
    var w = c.width, h = c.height, im = x.getImageData(0, 0, w, h), d = im.data, N = w * h;
    var lab = new Int32Array(N), best = 0, bestN = 0, cur = 0, st = [];
    for (var i = 0; i < N; i++) {
      if (lab[i] || d[i * 4 + 3] <= 24) continue;
      cur++; var n = 0; st.push(i); lab[i] = cur;
      while (st.length) {
        var p = st.pop(); n++; var px = p % w, py = (p / w) | 0;
        [[px - 1, py], [px + 1, py], [px, py - 1], [px, py + 1]].forEach(function (q) {
          if (q[0] < 0 || q[1] < 0 || q[0] >= w || q[1] >= h) return;
          var j = q[1] * w + q[0];
          if (!lab[j] && d[j * 4 + 3] > 24) { lab[j] = cur; st.push(j); }
        });
      }
      if (n > bestN) { bestN = n; best = cur; }
    }
    for (var k = 0; k < N; k++) if (lab[k] !== best) d[k * 4 + 3] = 0;
    // borde: erosiona 1px (quita el halo del fondo) y difumina el alfa
    var a2 = new Uint8ClampedArray(N);
    for (var y = 1; y < h - 1; y++) for (var xx = 1; xx < w - 1; xx++) {
      var o = y * w + xx, m = d[o * 4 + 3];
      a2[o] = Math.min(m, d[(o - 1) * 4 + 3], d[(o + 1) * 4 + 3], d[(o - w) * 4 + 3], d[(o + w) * 4 + 3]);
    }
    for (var y2 = 1; y2 < h - 1; y2++) for (var x2 = 1; x2 < w - 1; x2++) {
      var o2 = y2 * w + x2;
      d[o2 * 4 + 3] = (a2[o2] * 4 + a2[o2 - 1] + a2[o2 + 1] + a2[o2 - w] + a2[o2 + w]) / 8;
    }
    x.putImageData(im, 0, 0);
  }

  // Recorta el PNG transparente a la caja real del perro.
  function recortar(img) {
    var c = document.createElement('canvas');
    var s = Math.min(1, 900 / Math.max(img.width, img.height));
    c.width = Math.round(img.width * s); c.height = Math.round(img.height * s);
    var x = c.getContext('2d'); x.drawImage(img, 0, 0, c.width, c.height);
    limpiar(c, x);
    var d = x.getImageData(0, 0, c.width, c.height).data;
    var x0 = c.width, y0 = c.height, x1 = 0, y1 = 0;
    for (var y = 0; y < c.height; y++) for (var xx = 0; xx < c.width; xx++) {
      if (d[(y * c.width + xx) * 4 + 3] > 24) {
        if (xx < x0) x0 = xx; if (xx > x1) x1 = xx; if (y < y0) y0 = y; if (y > y1) y1 = y;
      }
    }
    if (x1 <= x0 || y1 <= y0) return null;
    var o = document.createElement('canvas');
    o.width = x1 - x0 + 1; o.height = y1 - y0 + 1;
    o.getContext('2d').drawImage(c, x0, y0, o.width, o.height, 0, 0, o.width, o.height);
    return o;
  }

  // Dibuja el perro del cliente en la zona de la tarjeta N.
  function componer(n, fondo, tx, cut, escala, off) {
    var z = ZONAS[n], zw = z[2] - z[0], zh = z[3] - z[1];
    var c = document.createElement('canvas'); c.width = W; c.height = H;
    var x = c.getContext('2d');
    x.drawImage(fondo, 0, 0, W, H);
    var s = Math.min(zw / cut.width, zh / cut.height) * escala;
    var w = cut.width * s, h = cut.height * s;
    off = off || [0, 0];
    var px = z[0] + (zw - w) / 2 + off[0], py = z[3] - h + off[1];
    x.save();
    x.shadowColor = 'rgba(0,0,40,.28)'; x.shadowBlur = 26; x.shadowOffsetY = 10;
    x.drawImage(cut, px, py, w, h);
    x.restore();
    if (tx) x.drawImage(tx, 0, 0, W, H);
    return c;
  }

  var css = '' +
    '#fp-pp-btn{position:fixed;right:10px;top:calc(10px + env(safe-area-inset-top));z-index:8000;border:0;border-radius:999px;padding:9px 13px;font:600 13px Outfit,system-ui,sans-serif;color:#fff;background:#00008b;box-shadow:0 6px 18px rgba(0,0,80,.35);cursor:pointer}' +
    '#fp-pp{position:fixed;inset:0;z-index:9500;background:rgba(10,10,60,.78);display:none;align-items:center;justify-content:center;font-family:Outfit,system-ui,sans-serif}' +
    '#fp-pp.on{display:flex}' +
    '#fp-pp .box{background:#f4f4ff;color:#14145e;width:min(94vw,520px);max-height:94vh;overflow:auto;border-radius:20px;padding:18px 16px 16px}' +
    '#fp-pp h2{margin:0 0 4px;font:700 20px "Baloo 2",Outfit,sans-serif}' +
    '#fp-pp p{margin:0 0 12px;font-size:13px;color:#4a4f8a;line-height:1.45}' +
    '#fp-pp .row{display:flex;gap:8px;flex-wrap:wrap;margin-top:12px}' +
    '#fp-pp button.b{flex:1;min-width:120px;border:0;border-radius:12px;padding:12px;font:600 14px Outfit,sans-serif;cursor:pointer;background:#00008b;color:#fff}' +
    '#fp-pp button.b.g{background:#dcdcf5;color:#14145e}' +
    '#fp-pp button.b[disabled]{opacity:.45}' +
    '#fp-pp .tira{display:flex;justify-content:center;padding:4px 2px 8px}' +
    '#fp-pp .tira canvas{height:min(62vh,520px);width:auto;max-width:100%;cursor:grab;border-radius:12px;box-shadow:0 6px 16px rgba(0,0,70,.25);touch-action:none;user-select:none}' +
    '#fp-pp .zm{display:flex;flex-wrap:wrap;gap:8px;justify-content:center;align-items:center;font-size:12px;color:#4a4f8a}' +
    '#fp-pp .zm button{width:40px;height:40px;border:0;border-radius:50%;font:700 22px Outfit,sans-serif;background:#dcdcf5;color:#14145e;cursor:pointer}' +
    '#fp-pp .est{font-size:13px;margin:8px 0;min-height:18px;font-weight:500}' +
    '#fp-pp input[type=range]{width:100%}';

  function ui() {
    var st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);
    var btn = document.createElement('button'); btn.id = 'fp-pp-btn'; btn.textContent = '🐾 Pon a tu mascota';
    var ov = document.createElement('div'); ov.id = 'fp-pp';
    ov.innerHTML =
      '<div class="box"><h2>Pon a tu mascota en la tarjeta</h2>' +
      '<p>Elige una foto de tu mascota (mejor de cuerpo entero y con buena luz). Se pone en la tarjeta que tienes elegida.</p>' +
      '<input id="fp-file" type="file" accept="image/*" style="display:none">' +
      '<div class="est" id="fp-est"></div>' +
      '<div class="tira" id="fp-tira"></div>' +
      '<div id="fp-ctl" class="zm" style="display:none"><button id="fp-menos" type="button">−</button><button id="fp-mas" type="button">+</button><span style="flex-basis:100%;text-align:center">Pellizca con 2 dedos para el tamaño · arrastra para mover</span></div>' +
      '<div class="row"><button class="b" id="fp-elegir">📷 Elegir foto</button>' +
      '<button class="b" id="fp-usar" disabled>Usar en mis tarjetas</button></div>' +
      '<div class="row"><button class="b g" id="fp-reset">Volver a los de muestra</button>' +
      '<button class="b g" id="fp-cerrar">Cerrar</button></div></div>';
    document.body.appendChild(btn); document.body.appendChild(ov);

    var $ = function (id) { return document.getElementById(id); };
    var fondos = null;

    function msg(t, mal) { var e = $('fp-est'); e.textContent = t || ''; e.style.color = mal ? '#b3261e' : '#14145e'; }

    var tops = {};
    var MINS = 0.05, MAXS = 40;
    function actual() { var n = parseInt(window.fpSel, 10); n = isFinite(n) ? n + 1 : 1; return (n >= 1 && n <= 4) ? n : 1; }
    function dibujar(n) {
      var c = componer(n, fondos[n], tops[n], estado.cut, estado.sc[n] || 1, estado.off[n]);
      var cv = estado.cv;
      if (!cv) {
        cv = estado.cv = document.createElement('canvas');
        cv.width = 500; cv.height = 816;
        var P = {}, d = null, pin = null;
        function k() { return W / cv.getBoundingClientRect().width; }
        function dist() { var a = Object.keys(P).map(function (i) { return P[i]; }); return Math.hypot(a[0].x - a[1].x, a[0].y - a[1].y); }
        function zoom(f) { var m = estado.n; estado.sc[m] = Math.max(MINS, Math.min(MAXS, (estado.sc[m] || 1) * f)); dibujar(m); }
        estado.zoom = zoom;
        cv.onpointerdown = function (e) {
          P[e.pointerId] = { x: e.clientX, y: e.clientY }; cv.setPointerCapture(e.pointerId);
          var ids = Object.keys(P);
          if (ids.length === 1) { d = { x: e.clientX, y: e.clientY, o: (estado.off[estado.n] || [0, 0]).slice() }; pin = null; }
          else if (ids.length === 2) { pin = { d0: dist(), s0: estado.sc[estado.n] || 1 }; d = null; }
        };
        cv.onpointermove = function (e) {
          if (!P[e.pointerId]) return;
          P[e.pointerId] = { x: e.clientX, y: e.clientY };
          if (pin && Object.keys(P).length >= 2) {
            var m = estado.n; estado.sc[m] = Math.max(MINS, Math.min(MAXS, pin.s0 * dist() / pin.d0)); dibujar(m);
          } else if (d) {
            estado.off[estado.n] = [d.o[0] + (e.clientX - d.x) * k(), d.o[1] + (e.clientY - d.y) * k()];
            dibujar(estado.n);
          }
        };
        cv.onpointerup = cv.onpointercancel = function (e) {
          delete P[e.pointerId]; pin = null;
          var ids = Object.keys(P);
          if (ids.length === 1) { var q = P[ids[0]]; d = { x: q.x, y: q.y, o: (estado.off[estado.n] || [0, 0]).slice() }; } else d = null;
        };
        cv.addEventListener('wheel', function (e) { e.preventDefault(); zoom(e.deltaY < 0 ? 1.08 : 1 / 1.08); }, { passive: false });
      }
      var g = cv.getContext('2d'); g.clearRect(0, 0, cv.width, cv.height); g.drawImage(c, 0, 0, cv.width, cv.height);
    }
    function pintar() {
      if (!estado.cut || !fondos) return;
      var t = $('fp-tira');
      if (!estado.cv) t.innerHTML = '';
      dibujar(estado.n);
      if (!estado.cv.parentNode) t.appendChild(estado.cv);
    }

    function abrir() {
      ov.classList.add('on'); msg('');
      var nn = actual();
      if (estado.n !== nn) { estado.n = nn; if (estado.cut) pintar(); }
      if (!fondos) {
        fondos = {};
        Promise.all([1, 2, 3, 4].map(function (n) {
          return cargarImg('assets/fp-bg-' + n + '.jpg').then(function (im) { fondos[n] = im; });
        }).concat([1, 2, 3, 4].map(function (n) {
          return cargarImg('assets/fp-tx-' + n + '.png').then(function (im) { tops[n] = im; });
        }))).catch(function () { msg('No pude cargar las tarjetas base.', true); });
      }
    }
    btn.onclick = abrir;
    // Desde el perfil: abre la ventana y la galería en el mismo toque.
    // El click del selector debe ir sin esperas o el navegador lo bloquea.
    window.fpElegirFoto = function () { abrir(); $('fp-file').click(); };
    $('fp-cerrar').onclick = function () { ov.classList.remove('on'); };
    $('fp-elegir').onclick = function () { $('fp-file').click(); };
    $('fp-mas').onclick = function () { if (estado.zoom) estado.zoom(1.15); };
    $('fp-menos').onclick = function () { if (estado.zoom) estado.zoom(1 / 1.15); };

    $('fp-file').onchange = function () {
      var f = this.files && this.files[0]; this.value = '';
      if (!f) return;
      $('fp-usar').disabled = true;
      var prog = {}, pmax = 0;
      msg('Quitando el fondo… la primera vez baja el modelo (unas decenas de MB) y puede tardar un rato.');
      import(LIB).then(function (m) {
        var rb = m.removeBackground || (m.default && m.default.removeBackground) || m.default;
        return rb(f, {
          model: 'isnet',
          output: { format: 'image/png', quality: 1 },
          progress: function (key, cur, tot) {
            if (!tot) return;
            if (/fetch|download/i.test(key || '')) {
              prog[key] = [cur, tot];
              var a = 0, b = 0; for (var k in prog) { a += prog[k][0]; b += prog[k][1]; }
              pmax = Math.max(pmax, Math.round(a / b * 100));
              msg('Descargando modelo… ' + pmax + '%');
            } else msg('Quitando el fondo…');
          }
        });
      }).then(function (blob) {
        return cargarImg(URL.createObjectURL(blob));
      }).then(function (im) {
        var cut = recortar(im);
        if (!cut) throw new Error('No encontré a tu mascota en la foto.');
        estado.cut = cut; estado.sc = {}; estado.off = {}; estado.cv = null; estado.n = actual();
        $('fp-ctl').style.display = 'block';
        return (fondos ? Promise.resolve() : new Promise(function (r) { setTimeout(r, 800); })).then(function () {
          pintar(); $('fp-usar').disabled = false;
          msg('');
        });
      }).catch(function (e) {
        msg('No se pudo quitar el fondo: ' + (e && e.message || e), true);
      });
    };

    $('fp-usar').onclick = function () {
      try {
        [1, 2, 3, 4].forEach(function (n) { localStorage.setItem('fp_card_' + n, componer(n, fondos[n], tops[n], estado.cut, estado.sc[n] || 1, estado.off[n]).toDataURL('image/jpeg', 0.88)); });
        localStorage.setItem('fp_cut', estado.cut.toDataURL('image/png'));
        localStorage.setItem('fp_cut_wh', estado.cut.width + ',' + estado.cut.height);
        localStorage.setItem('fp_cut_scs', JSON.stringify(estado.sc));
        localStorage.setItem('fp_cut_pos', JSON.stringify(estado.off));
        localStorage.setItem('fp_cut_v', '2');
      } catch (e) { msg('No hay espacio para guardar la foto en este celular.', true); return; }
      location.reload();
    };
    $('fp-reset').onclick = function () {
      [1, 2, 3, 4].forEach(function (n) { try { localStorage.removeItem('fp_card_' + n); } catch (e) {} });
      ['fp_cut', 'fp_cut_wh', 'fp_cut_sc', 'fp_cut_scs', 'fp_cut_pos', 'fp_cut_v'].forEach(function (k) { try { localStorage.removeItem(k); } catch (e) {} });
      location.reload();
    };
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', ui); else ui();
})();
