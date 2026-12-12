/* Conexión de la tarjeta con el servidor de fidelización (multiempresa: el programa sale de ?p=<slug>). */
(function () {
  var API = 'https://cvytwyvaxccbcpfqezlr.supabase.co/functions/v1/fp';
  var q = new URLSearchParams(location.search);
  var slug = 'family-pets';
  try { localStorage.setItem('fp_slug', slug); } catch (e) {}

  // Si abren el enlace con origen (?o=ig), se avisa al servidor: respaldo para iPhone, donde la app instalada lo pierde.
  try {
    var o0 = q.get('o');
    if (o0 && /^[a-z0-9-]{1,12}$/.test(o0) && !localStorage.getItem('fp_cred_' + slug)) {
      fetch(API + '/api/fp/' + slug + '/visita', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ origen: o0 }), keepalive: true }).catch(function () {});
    }
  } catch (e) {}

  var CRED = 'fp_cred_' + slug;
  function cred() { try { return JSON.parse(localStorage.getItem(CRED) || 'null'); } catch (e) { return null; } }
  function guardar(c) { try { localStorage.setItem(CRED, JSON.stringify(c)); } catch (e) {} }

  function api(path, body) {
    var ac = new AbortController(), to = setTimeout(function () { ac.abort(); }, 15000);
    return fetch(API + '/api/fp/' + slug + path, {
      method: body ? 'POST' : 'GET',
      headers: body ? { 'Content-Type': 'application/json' } : {},
      body: body ? JSON.stringify(body) : undefined,
      signal: ac.signal
    }).then(function (r) {
      return r.json().catch(function () { return {}; }).then(function (d) {
        clearTimeout(to);
        if (!r.ok) { var e = new Error(d.error || 'Error ' + r.status); e.status = r.status; e.data = d; throw e; }
        return d;
      });
    }, function (err) {
      clearTimeout(to);
      throw new Error(err && err.name === 'AbortError' ? 'No hay respuesta del servidor. Revisa tu conexión e intenta de nuevo' : (err && /failed to fetch|networkerror|load failed/i.test(err.message || '') ? 'Sin conexión. Revisa tu internet e intenta de nuevo' : (err && err.message) || 'Sin conexión'));
    });
  }

  function registrar(datos) {
    return api('/alta', datos).then(function (r) {
      guardar({ codigo: r.codigo, clave: r.clave, codigo6: r.codigo6, qrSeg: r.qrSeg || 120, meta: r.meta || 8 });
      return r;
    });
  }

  function estado() {
    var c = cred(); if (!c) return Promise.reject(new Error('sin tarjeta'));
    return api('/tarjeta', { codigo: c.codigo, clave: c.clave }).then(function (e) {
      c.qrSeg = e.qrSeg || c.qrSeg; c.meta = e.meta || c.meta; c.codigo6 = e.socio.codigo6 || c.codigo6; guardar(c);
      return e;
    });
  }

  function elegir(tarjeta) {
    var c = cred(); if (!c) return Promise.resolve();
    return api('/elegir', { codigo: c.codigo, clave: c.clave, tarjeta: tarjeta }).catch(function () {});
  }

  function conCred(path, extra) {
    var c = cred(); if (!c) return Promise.reject(new Error('sin tarjeta'));
    return api(path, Object.assign({ codigo: c.codigo, clave: c.clave }, extra || {}));
  }
  function perfil() { return conCred('/perfil'); }
  function perfilCorreo(email) { return conCred('/perfil/correo', { email: email }); }
  function historial() { return conCred('/historial'); }
  function invitar() { return conCred('/invitar'); }
  // Abre en este celular la tarjeta de otra persona con un código de invitación (un solo uso).
  // Pide un código de recuperación al correo con que se inscribió. La respuesta es la misma exista o no.
  function recuperar(email) { return api('/recuperar', { email: email }); }
  function entrar(inv) {
    return api('/entrar', { invitacion: inv }).then(function (r) {
      guardar({ codigo: r.codigo, clave: r.clave, codigo6: r.codigo6, qrSeg: r.qrSeg || 120, meta: r.meta || 8 });
      var sel = parseInt(String(r.tarjeta || '').slice(-1), 10);
      try { localStorage.setItem('familypets_club_v1', JSON.stringify({ done: true, sel: sel >= 1 && sel <= 4 ? sel - 1 : 0, name: r.nombre || '', email: '', dob: '', pet: '', stamps: 0 })); } catch (e) {}
      return r;
    });
  }

  // QR que cambia solo: FP1.<codigo>.<ventana>.<firma>. La clave nunca viaja; el servidor
  // recalcula la firma con la que tiene guardada. Una foto del QR deja de servir en unos minutos.
  function ventana() { var c = cred(); return Math.floor(Date.now() / 1000 / ((c && c.qrSeg) || 120)); }
  function qrText() {
    var c = cred(); if (!c) return Promise.reject(new Error('sin tarjeta'));
    var t = ventana(), enc = new TextEncoder();
    return crypto.subtle.importKey('raw', enc.encode(c.clave), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign'])
      .then(function (k) { return crypto.subtle.sign('HMAC', k, enc.encode(c.codigo + '.' + t)); })
      .then(function (sig) {
        var hex = Array.prototype.map.call(new Uint8Array(sig), function (b) { return ('0' + b.toString(16)).slice(-2); }).join('');
        return 'FP1.' + c.codigo + '.' + t + '.' + hex.slice(0, 16);
      });
  }

  // Dibuja el QR en un canvas cuadrado con margen blanco.
  function qrCanvas(texto, px) {
    var qr = qrcode(0, 'M'); qr.addData(texto); qr.make();
    var n = qr.getModuleCount(), margen = 2, cel = Math.floor(px / (n + margen * 2));
    var tam = cel * (n + margen * 2), off = Math.floor((px - tam) / 2);
    var cv = document.createElement('canvas'); cv.width = px; cv.height = px;
    var x = cv.getContext('2d');
    x.fillStyle = '#ffffff'; x.fillRect(0, 0, px, px);
    x.fillStyle = '#000000';
    for (var r = 0; r < n; r++) for (var c = 0; c < n; c++) if (qr.isDark(r, c)) x.fillRect(off + (c + margen) * cel, off + (r + margen) * cel, cel, cel);
    return cv;
  }

  window.FP = { slug: slug, cred: cred, api: api, registrar: registrar, estado: estado, elegir: elegir, perfil: perfil, perfilCorreo: perfilCorreo, historial: historial, invitar: invitar, entrar: entrar, recuperar: recuperar, qrText: qrText, qrCanvas: qrCanvas, ventana: ventana };
})();
