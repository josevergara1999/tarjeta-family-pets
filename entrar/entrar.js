/* "Ya tengo mi tarjeta" (entrar con una invitación) e "Invitar a mi familia" (crear la invitación). */
(function () {
  'use strict';
  var BASE = 'https://club.familypets.cl/';
  var capa = null;

  function css() {
    if (document.getElementById('fpe-css')) return;
    var s = document.createElement('style'); s.id = 'fpe-css';
    s.textContent =
      '.fpe{position:fixed;inset:0;z-index:99999;background:radial-gradient(140% 90% at 50% 6%,#fff 0%,#f4f4ff 55%,#e3e7fa 100%);font-family:Outfit,sans-serif;color:#14145e;display:flex;flex-direction:column;padding:72px 32px 36px;box-sizing:border-box;overflow-y:auto}' +
      '.fpe img{width:150px;height:auto;align-self:flex-start}' +
      '.fpe h1{font:800 28px/1.15 "Baloo 2",sans-serif;margin:26px 0 0}' +
      '.fpe p{font-size:14.5px;font-weight:300;line-height:1.55;color:#565b8c;margin:12px 0 0;max-width:300px}' +
      '.fpe input{margin-top:26px;border:0;border-bottom:2px solid rgba(0,0,139,.3);background:transparent;font:600 26px Outfit,sans-serif;letter-spacing:4px;text-transform:uppercase;color:#14145e;padding:8px 2px;border-radius:0;width:100%;box-sizing:border-box;text-align:center}' +
      '.fpe input:focus{outline:0;border-bottom-color:#00008b}' +
      '.fpe .er{min-height:20px;margin-top:10px;font-size:13px;color:#c9485b}' +
      '.fpe .bt{margin-top:auto;border:0;border-radius:999px;background:#00008b;color:#f4f4ff;font:500 14px Outfit,sans-serif;letter-spacing:2px;text-transform:uppercase;padding:16px 20px;cursor:pointer;width:100%}' +
      '.fpe .bt:disabled{opacity:.5}' +
      '.fpe .vo{background:none;border:0;color:#565b8c;font:400 14px Outfit,sans-serif;text-decoration:underline;padding:14px;margin-top:6px;cursor:pointer}';
    document.head.appendChild(s);
  }

  function limpiaUrl() { try { var u = new URL(location.href); u.searchParams.delete('inv'); history.replaceState(null, '', u.pathname + u.search); } catch (e) {} }

  function abrir(prefijo) {
    css();
    if (capa) capa.remove();
    capa = document.createElement('div'); capa.className = 'fpe';
    capa.innerHTML =
      '<img src="assets/fp-logo.png" alt="Family Pet’s">' +
      '<h1>Ya tengo mi tarjeta</h1>' +
      '<p>Escribe el código que te enviaron por WhatsApp o por correo. Sirve una sola vez.</p>' +
      '<input id="fpe-c" maxlength="9" autocomplete="off" autocapitalize="characters" spellcheck="false" placeholder="XXXX-XXXX">' +
      '<div class="er" id="fpe-e"></div>' +
      '<button class="bt" id="fpe-ok" type="button">Entrar a la tarjeta</button>' +
      '<button class="vo" id="fpe-perdi" type="button">Perdí mi tarjeta</button>' +
      '<button class="vo" id="fpe-no" type="button">Volver</button>';
    document.body.appendChild(capa);
    var inp = capa.querySelector('#fpe-c'), er = capa.querySelector('#fpe-e'), ok = capa.querySelector('#fpe-ok');
    function formato() {
      var v = inp.value.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 8);
      inp.value = v.length > 4 ? v.slice(0, 4) + '-' + v.slice(4) : v; er.textContent = '';
    }
    inp.addEventListener('input', formato);
    if (prefijo) { inp.value = prefijo; formato(); }
    function enviar() {
      var v = inp.value.replace(/[^A-Z0-9]/gi, '');
      if (v.length !== 8) { er.textContent = 'El código tiene 8 letras y números.'; return; }
      ok.disabled = true; ok.textContent = 'Entrando…';
      window.FP.entrar(v).then(function () { limpiaUrl(); location.replace('./'); })
        .catch(function (e) { er.textContent = (e && e.message) || 'No se pudo entrar.'; ok.disabled = false; ok.textContent = 'Entrar a la tarjeta'; });
    }
    ok.onclick = enviar;
    inp.addEventListener('keydown', function (e) { if (e.key === 'Enter') enviar(); });
    capa.querySelector('#fpe-no').onclick = function () { capa.remove(); capa = null; };
    capa.querySelector('#fpe-perdi').onclick = function () { recuperar(); };
    setTimeout(function () { try { inp.focus(); } catch (e) {} }, 60);
  }

  // Perdí mi tarjeta: pide el correo y manda un código de un solo uso (vence en 15 min).
  function recuperar() {
    if (capa) capa.remove();
    capa = document.createElement('div'); capa.className = 'fpe';
    capa.innerHTML =
      '<img src="assets/fp-logo.png" alt="Family Pet’s">' +
      '<h1>Perdí mi tarjeta</h1>' +
      '<p>Escribe el correo con que te inscribiste. Te mandamos un código para abrir tu tarjeta en este celular, con tus mismos sellos.</p>' +
      '<input id="fpe-m" type="email" inputmode="email" autocomplete="email" autocapitalize="none" spellcheck="false" placeholder="tu@correo.com" style="font-size:18px;letter-spacing:0;text-transform:none">' +
      '<div class="er" id="fpe-e"></div>' +
      '<button class="bt" id="fpe-ok" type="button">Enviarme el código</button>' +
      '<button class="vo" id="fpe-no" type="button">Volver</button>';
    document.body.appendChild(capa);
    var inp = capa.querySelector('#fpe-m'), er = capa.querySelector('#fpe-e'), ok = capa.querySelector('#fpe-ok');
    inp.addEventListener('input', function () { er.textContent = ''; });
    function enviar() {
      var v = inp.value.trim().toLowerCase();
      if (!/^[\w.+-]+@[\w.-]+\.\w{2,}$/.test(v)) { er.textContent = 'Escribe un correo válido.'; return; }
      ok.disabled = true; ok.textContent = 'Enviando…';
      window.FP.recuperar(v).then(function () {
        abrir('');
        var e2 = capa.querySelector('#fpe-e'); e2.style.color = '#2f8f6b';
        e2.textContent = 'Si ese correo está inscrito, te llegó un código. Revisa también spam. Vale 15 minutos.';
      }).catch(function (e) { er.textContent = (e && e.message) || 'No se pudo enviar el código.'; ok.disabled = false; ok.textContent = 'Enviarme el código'; });
    }
    ok.onclick = enviar;
    inp.addEventListener('keydown', function (e) { if (e.key === 'Enter') enviar(); });
    capa.querySelector('#fpe-no').onclick = function () { abrir(''); };
    setTimeout(function () { try { inp.focus(); } catch (e) {} }, 60);
  }

  // Crea la invitación y abre WhatsApp con el mensaje listo.
  function invitar(btn, msg) {
    var txt = btn.textContent; btn.disabled = true; btn.textContent = 'Creando invitación…'; msg.textContent = '';
    window.FP.invitar().then(function (r) {
      var cod = r.codigo;
      var texto = 'Te invito a usar mi tarjeta de Family Pet’s. Así la abres:\n' +
        '1) Entra a ' + BASE + ' e instala la tarjeta en tu celular.\n' +
        '2) Ábrela desde su ícono y toca "Ya tengo mi tarjeta".\n' +
        '3) Escribe este código: ' + cod + '\n' +
        'Sirve una sola vez y vence en 24 horas.';
      msg.style.color = '#2f8f6b';
      msg.innerHTML = 'Código: <b>' + cod + '</b> · vale una vez, 24 h. <a target="_blank" rel="noopener" style="color:#00008b" href="https://wa.me/?text=' + encodeURIComponent(texto) + '">Enviar por WhatsApp</a>';
      window.open('https://wa.me/?text=' + encodeURIComponent(texto), '_blank', 'noopener');
    }).catch(function (e) { msg.style.color = '#c9485b'; msg.textContent = (e && e.message) || 'No se pudo crear la invitación.'; })
      .then(function () { btn.disabled = false; btn.textContent = txt; });
  }

  document.addEventListener('click', function (e) {
    if (e.target.closest && e.target.closest('[data-fp-entrar]')) { e.preventDefault(); abrir(''); }
  });
  window.FPEntrar = { abrir: abrir, invitar: invitar };

  // Enlace ?inv=CODIGO: si aún no hay tarjeta en este celular, abre la pantalla con el código puesto.
  try {
    var inv = new URL(location.href).searchParams.get('inv');
    if (inv && /^[A-Za-z0-9-]{8,9}$/.test(inv)) {
      var inst = (window.matchMedia && window.matchMedia('(display-mode: standalone)').matches) || window.navigator.standalone === true;
      // En el navegador no se canjea: en iPhone la app instalada no comparte datos con Safari y el código se perdería.
      var go = function () { if (inst && window.FP && !window.FP.cred()) abrir(inv.toUpperCase()); };
      if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', go); else go();
    }
  } catch (e) {}
})();
