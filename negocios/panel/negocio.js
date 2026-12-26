/* Pestaña «Mi negocio» del Panel de control (multinegocio, 2026-12-24): enlaces de pantallas, logo, fondo, color,
   ubicación del local, pago por km al motorizado y formas de pago. Solo el dueño (sesión del Panel). */
(function () {
  const OCULTAR_MOTO_NEGOCIO = false;  // 2026-12-25 23:43: el negocio vuelve a manejar SUS motorizados (máx. 15). true = ocultarlos otra vez.
  var AJ = null, LOGO = "", FONDO = "";
  function e(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  // Rediseño A «Oscuro pro» (2026-12-26): íconos de línea del sprite de panel/index.html
  function ic(n) { return '<svg aria-hidden="true"><use href="#i-' + n + '"/></svg>'; }
  function hi(n) { return '<span class="h-i">' + ic(n) + '</span>'; }
  function base() { return location.origin + location.pathname.replace(/panel\/.*$/, ""); }
  // 2026-12-26 (2): portada más liviana: WebP (JPEG si el navegador no hace WebP), ancho máximo 1280 px, calidad 0,80;
  // si pasa de ~200 KB baja la calidad hasta 0,70 y después el tamaño (nunca menos de 960 px de ancho, para que se vea nítida en el teléfono).
  // El logo: ver logoListo (512 px lado mayor, sin agrandar, transparencia).
  function achicar(fl, max, tipo, cb, tope) {
    var im = new Image(); im.onload = function () {
      var k = tope ? Math.min(1, max / im.width) : Math.min(1, max / Math.max(im.width, im.height)), c = document.createElement("canvas"), x = c.getContext("2d");
      function dibuja(kk) { c.width = Math.round(im.width * kk); c.height = Math.round(im.height * kk); x.imageSmoothingEnabled = true; x.imageSmoothingQuality = "high"; x.drawImage(im, 0, 0, c.width, c.height); }
      dibuja(k);
      var t = tipo, d;
      if (tope) {
        var w = c.toDataURL("image/webp", .8); if (/^data:image\/webp/.test(w)) t = "image/webp";
        var q = .8; d = c.toDataURL(t, q);
        while (d.length * .75 > tope && q > .705) { q = Math.round((q - .05) * 100) / 100; d = c.toDataURL(t, q); }
        while (d.length * .75 > tope && c.width > 960) { k = Math.max(960 / im.width, k * .9); dibuja(k); d = c.toDataURL(t, q); }
      } else d = c.toDataURL(tipo, .85);
      cb(d, im.width, im.height); URL.revokeObjectURL(im.src);
    }; im.src = URL.createObjectURL(fl);
  }
  // 2026-12-26 (3): logo nítido y sin deformar: 512 px por el lado mayor (nunca se agranda), misma proporción,
  // transparencia conservada (PNG o WebP, el más liviano), calidad 0,9; tope ~150 KB (baja calidad WebP hasta 0,8 y luego el tamaño, piso 384 px).
  function logoListo(fl, cb) {
    var im = new Image(); im.onload = function () {
      var W = im.width, Hh = im.height, k = Math.min(1, 512 / Math.max(W, Hh)), c = document.createElement("canvas"), x = c.getContext("2d"), TOPE = 150 * 1024;
      function dibuja(kk) { c.width = Math.max(1, Math.round(W * kk)); c.height = Math.max(1, Math.round(Hh * kk)); x.clearRect(0, 0, c.width, c.height); x.imageSmoothingEnabled = true; x.imageSmoothingQuality = "high"; x.drawImage(im, 0, 0, c.width, c.height); }
      function mejor(q) { var p = c.toDataURL("image/png"), w = c.toDataURL("image/webp", q); return /^data:image\/webp/.test(w) && w.length < p.length ? w : p; }
      dibuja(k); var q = .9, d = mejor(q);
      while (d.length * .75 > TOPE && q > .805) { q = Math.round((q - .05) * 100) / 100; d = mejor(q); }
      while (d.length * .75 > TOPE && Math.max(c.width, c.height) > 384) { k = Math.max(384 / Math.max(W, Hh), k * .9); dibuja(k); d = mejor(q); }
      cb(d, W, Hh); URL.revokeObjectURL(im.src);
    }; im.src = URL.createObjectURL(fl);
  }
  // Paletas del fondo de la tienda ("" = vinotinto de siempre)
  var PALETAS = [["", "Vinotinto", "#5c0a0c"], ["#141414", "Negro", "#141414"], ["#0b1d3a", "Azul noche", "#0b1d3a"], ["#0a3d47", "Azul petróleo", "#0a3d47"], ["#0b3d23", "Verde", "#0b3d23"],
    ["#4a2c17", "Café", "#4a2c17"], ["#8a3a06", "Naranja", "#8a3a06"], ["#3a0f4f", "Morado", "#3a0f4f"], ["#6b0f3e", "Fucsia", "#6b0f3e"], ["#2b2f36", "Gris oscuro", "#2b2f36"]];
  var CFONDO = "";
  // Diseño de la tienda (2026-12-26): ajustes.plantilla. Las miniaturas son de un menú de ejemplo; «Vista previa» abre TU menú con ese diseño (sin guardar).
  var PLS = [["clasica", "Clásica"], ["fotos", "Fotos grandes"], ["lista", "Lista rápida"], ["cuadricula", "Cuadrícula"], ["carrusel", "Carrusel"],
    ["minimalista", "Minimalista"], ["rapida", "Comida rápida"], ["tienda", "Tienda"], ["roja", "Rápida roja"], ["luxury", "Luxury"]];
  var PL = "clasica";
  function pintaPl() {
    document.querySelectorAll("#ng-pls button").forEach(function (b) { b.classList.toggle("on", b.dataset.p === PL); });
    var f = PLS.filter(function (x) { return x[0] === PL; })[0], lb = document.getElementById("ng-pln"); if (lb && f) lb.textContent = "Elegido: " + f[1];
  }
  function vistaPl() {
    var o = document.createElement("div"); o.id = "ng-plvv";
    o.innerHTML = '<div class="plv-c"><div class="plv-t"><b id="ng-plvt"></b><button type="button" id="ng-plvx">✕ Cerrar</button></div><iframe title="Vista previa de tu tienda"></iframe><small>Vista previa: todavía no se guarda. Toca «Guardar cambios» para usar este diseño.</small></div>';
    document.body.appendChild(o);
    var f = PLS.filter(function (x) { return x[0] === PL; })[0]; document.getElementById("ng-plvt").textContent = "👀 " + (f ? f[1] : "");
    o.querySelector("iframe").src = base() + "?n=" + encodeURIComponent(LC.N) + "&pv=" + encodeURIComponent(PL) + "&t=" + Date.now();
    var cierra = function () { o.remove(); }; document.getElementById("ng-plvx").onclick = cierra; o.onclick = function (ev) { if (ev.target === o) cierra(); };
  }
  function tono(t) { return window.LC_TEMA ? LC_TEMA.muestra(CFONDO, t) : t; }
  function pintaFondo() {
    var v = document.getElementById("ng-pv"); if (!v) return;
    v.style.background = "radial-gradient(circle at 50% 0," + tono("#8e1414") + " 0," + tono("#5c0a0c") + " 45%," + tono("#3a0507") + " 100%)";
    v.querySelector(".pv-card").style.background = "linear-gradient(180deg," + tono("#7d0e12") + "," + tono("#4e080a") + ")";
    var ac = (window.LC_TEMA && LC_TEMA.acento && LC_TEMA.acento(CFONDO)) || (AJ && AJ.color) || ""; v.querySelector(".pv-card").style.border = ac ? "2px solid " + ac : "";
    document.querySelectorAll("#ng-pal button").forEach(function (b) { b.classList.toggle("on", b.dataset.c === CFONDO); });
    var p = document.getElementById("ng-cfp"); if (p && CFONDO && !PALETAS.some(function (x) { return x[0] === CFONDO; })) p.value = CFONDO;
    var lb = document.getElementById("ng-cfn"), f = PALETAS.filter(function (x) { return x[0] === CFONDO; })[0];
    if (lb) lb.textContent = f ? f[1] : "Personalizado " + CFONDO;
  }
  function pinta() {
    var v = document.getElementById("v-neg"), a = AJ || {}, n = encodeURIComponent(LC.N), b = base();
    var L = [["Menú para clientes", b + "?n=" + n], ["Caja", b + "caja/?n=" + n], ["Cocina", b + "cocina/?n=" + n], ["TV de cocina", b + "tv/?n=" + n], ["Motorizado", b + "motorizado/?n=" + n]];
    if (OCULTAR_MOTO_NEGOCIO) L = L.filter(function (x) { return x[1].indexOf("motorizado/") < 0; });
    var pg = a.pagos || ["pagomovil", "binance", "efectivo"];
    v.innerHTML =
      '<div class="neg-c"><h3>' + hi("neg") + 'Tus pantallas</h3><p class="gris">Abre cada una en su teléfono o TV. ' + (OCULTAR_MOTO_NEGOCIO ? 'Caja y cocina entran' : 'Caja, cocina y motorizados entran') + ' con el correo y la clave que les pones en 👥 Equipo.</p>' +
      L.map(function (x) { return '<div class="neg-l"><a href="' + x[1] + '" target="_blank">' + x[0] + '</a><button type="button" data-cp="' + e(x[1]) + '">Copiar</button></div>'; }).join("") + '</div>' +
      '<div class="neg-c" id="tu-marca"><h3>' + hi("paleta") + 'Tu marca</h3>' +
      '<div class="marca-2"><div><label>Logo</label><div class="img-c"><img id="ng-lv" class="ng-logo" src="' + e(a.logo || "../logo.png") + '" alt=""></div><label class="neg-b ancho">' + ic("camara") + 'Cambiar logo<input id="ng-l" type="file" accept="image/*" hidden></label></div>' +
      '<div><label>Fondo de portada</label><div class="img-c"><img id="ng-fv" class="ng-fondo" src="' + e(a.fondo || "data:image/gif;base64,R0lGODlhAQABAAAAACw=") + '" alt=""></div><label class="neg-b ancho">' + ic("imagen") + 'Cambiar fondo<input id="ng-f" type="file" accept="image/*" hidden></label></div></div>' +
      '<div id="ng-lav" class="ayuda aviso-l"></div>' +
      '<div id="ng-fm" class="ayuda">Usa una foto horizontal de al menos 1200 px de ancho para que no se vea pixelada.</div>' +
      '<label>Color principal</label><div class="color-f"><span class="color-m" id="ng-cm"><input id="ng-c" type="color" value="' + e(a.color || "#ffd23f") + '"></span><code id="ng-chx"></code><button type="button" id="ng-cq" class="neg-b">Quitar color</button></div>' +
      '<label>Color de fondo de tu tienda</label><div id="ng-pal" class="neg-pal">' + PALETAS.map(function (x) { return '<button type="button" data-c="' + x[0] + '" title="' + x[1] + '"><i style="background:' + x[2] + '"></i><span>' + x[1] + '</span></button>'; }).join("") +
      '<label class="neg-pp" title="Elegir otro color"><i class="otro">' + ic("mas") + '</i><span>Otro</span><input id="ng-cfp" type="color" value="#5c0a0c"></label></div>' +
      '<div class="neg-pv" id="ng-pv"><div class="pv-card"><b>Combo de ejemplo</b><span>$5.00</span></div><small>Así se ve tu tienda · <b id="ng-cfn"></b><br>Si eliges un color muy claro lo oscurecemos un poco para que el texto se lea bien.</small></div>' +
      '<label class="lb-fila">Diseño de tu tienda<b id="ng-pln"></b></label><div id="ng-pls" class="neg-pls">' + PLS.map(function (x, i) { return '<button type="button" data-p="' + x[0] + '"><img src="plantillas/' + x[0] + '.jpg?v1" alt="" loading="lazy"><span>' + (i + 1) + ' · ' + x[1] + '</span><i class="check">' + ic("ok") + '</i></button>'; }).join("") + '</div>' +
      '<div class="pl-fila"><button type="button" id="ng-plv" class="neg-b">' + ic("ojo") + 'Vista previa con tu menú</button></div>' +
      '<p class="ayuda">Elige cómo quieres que se vea tu menú digital. El diseño se aplica en toda la compra de tus clientes: menú, carrito, pago y seguimiento del pedido. Toca «Vista previa» para verlo con tu menú.</p></div>' +
      '<div class="neg-c"><h3>' + hi("pin") + 'Local y delivery</h3>' +
      '<label>Ubicación del local (desde aquí se mide el delivery)</label><div class="neg-img"><input id="ng-u" value="' + e(a.local || "") + '" placeholder="Toca el botón estando en el local"><button type="button" id="ng-g" class="neg-b">📍 Estoy aquí</button></div>' +
      '<label>Pago al motorizado por km ($)</label><input id="ng-k" inputmode="decimal" value="' + e(a.km_moto != null ? a.km_moto : "0.30") + '"></div>' +
      '<div class="neg-c"><h3>' + hi("pag") + 'Formas de pago que aceptas</h3><p class="gris">Los datos (Pago Móvil, Binance) se ponen en la pestaña Pagos.</p>' +
      [["pagomovil", "Pago Móvil"], ["binance", "Binance"], ["efectivo", "Efectivo"]].map(function (x) { return '<label class="neg-ch"><input type="checkbox" value="' + x[0] + '"' + (pg.indexOf(x[0]) >= 0 ? " checked" : "") + '> ' + x[1] + '</label>'; }).join("") + '</div>' +
      '<button id="ng-ok" class="neg-ok">Guardar cambios</button><div id="ng-m" class="aviso-m"></div>';
    v.querySelectorAll("[data-cp]").forEach(function (bt) { bt.onclick = function () { var t = bt.dataset.cp; (navigator.clipboard ? navigator.clipboard.writeText(t) : Promise.reject()).then(function () { bt.textContent = "✅"; setTimeout(function () { bt.textContent = "Copiar"; }, 1500); }).catch(function () { prompt("Copia:", t); }); }; });
    document.getElementById("ng-l").onchange = function (ev) { var f = ev.target.files[0]; if (f) logoListo(f, function (d, w, h) { LOGO = d; document.getElementById("ng-lv").src = d; var av = document.getElementById("ng-lav"); if (av) av.textContent = Math.max(w, h) < 256 ? "⚠️ Tu logo es pequeño (" + w + "×" + h + " px) y puede verse borroso. Si puedes, sube uno más grande (512 px o más)." : ""; }); };
    document.getElementById("ng-f").onchange = function (ev) { var f = ev.target.files[0]; if (f) achicar(f, 1280, "image/jpeg", function (d, w, h) { FONDO = d; document.getElementById("ng-fv").src = d;
      var fm = document.getElementById("ng-fm"); if (fm) { fm.style.color = Math.max(w, h) < 1000 ? "#fcd34d" : ""; fm.textContent = Math.max(w, h) < 1000 ? "⚠️ Esta foto es pequeña (" + w + "×" + h + " px): en la tienda se verá pixelada. Mejor una de al menos 1200 px de ancho." : "✅ Foto lista (" + Math.round(d.length * .75 / 1024) + " KB). Toca Guardar cambios."; } }, 200000); };
    CFONDO = /^#[0-9a-f]{6}$/i.test(a.color_fondo || "") ? a.color_fondo.toLowerCase() : "";
    v.querySelectorAll("#ng-pal button").forEach(function (b) { b.onclick = function () { CFONDO = b.dataset.c; pintaFondo(); }; });
    document.getElementById("ng-cfp").oninput = function () { CFONDO = this.value.toLowerCase(); if (CFONDO === "#5c0a0c") CFONDO = ""; pintaFondo(); };
    pintaFondo();
    PL = PLS.some(function (x) { return x[0] === a.plantilla; }) ? a.plantilla : "clasica";
    v.querySelectorAll("#ng-pls button").forEach(function (b) { b.onclick = function () { PL = b.dataset.p; pintaPl(); }; });
    document.getElementById("ng-plv").onclick = vistaPl; pintaPl();
    var sinColor = !a.color;
    (function () { var c = document.getElementById("ng-c"), hx = document.getElementById("ng-chx"), cm = document.getElementById("ng-cm");   // solo muestra el color elegido
      var ver = function () { var sc = sinColor; hx.textContent = sc ? "Sin color" : c.value.toUpperCase(); cm.style.background = sc ? "" : c.value; cm.classList.toggle("vacio", sc); };
      c.addEventListener("input", function () { setTimeout(ver, 0); }); document.getElementById("ng-cq").addEventListener("click", function () { setTimeout(ver, 0); }); setTimeout(ver, 0); })();
    document.getElementById("ng-c").oninput = function () { sinColor = false; };
    document.getElementById("ng-cq").onclick = function () { sinColor = true; document.getElementById("ng-c").value = "#ffd23f"; };
    document.getElementById("ng-g").onclick = function () { if (!navigator.geolocation) return alert("Este teléfono no da la ubicación");
      navigator.geolocation.getCurrentPosition(function (p) { document.getElementById("ng-u").value = p.coords.latitude.toFixed(6) + "," + p.coords.longitude.toFixed(6); }, function () { alert("No se pudo leer la ubicación. Activa el GPS y da permiso."); }, { enableHighAccuracy: true, timeout: 15000 }); };
    document.getElementById("ng-ok").onclick = function () {
      var bt = this, m = document.getElementById("ng-m"), pagos = [].slice.call(v.querySelectorAll(".neg-ch input:checked")).map(function (c) { return c.value; });
      if (!pagos.length) { m.textContent = "⚠️ Elige al menos una forma de pago"; return; }
      bt.disabled = true; bt.textContent = "Guardando…"; m.textContent = "";
      var d = { accion: "mtajustes", ajustes: { local: document.getElementById("ng-u").value.trim(), km_moto: document.getElementById("ng-k").value.trim().replace(",", "."), pagos: pagos, color: sinColor ? "" : document.getElementById("ng-c").value, color_fondo: CFONDO, plantilla: PL } };
      if (LOGO) d.logo = LOGO; if (FONDO) d.fondo = FONDO;
      window.LCP.apiPost(d).then(function (r) {
        bt.disabled = false; bt.textContent = "💾 Guardar cambios";
        if (!r.ok) { m.textContent = "⚠️ " + (r.error || "No se pudo guardar"); return; }
        AJ = r.ajustes; LOGO = FONDO = ""; try { sessionStorage.removeItem("mt_info_" + LC.N); } catch (x) {}
        m.style.color = "#86efac"; m.textContent = "✅ Guardado. Las pantallas lo toman al recargar."; setTimeout(function () { m.textContent = ""; m.style.color = ""; }, 5000);
      }).catch(function () { bt.disabled = false; bt.textContent = "💾 Guardar cambios"; m.textContent = "Sin conexión"; });
    };
  }
  window.pintarNeg = function () {
    try { window.LCP.kpis([]); } catch (x) {}
    var v = document.getElementById("v-neg"); if (!v) return;
    if (AJ) { pinta(); return; }
    v.innerHTML = '<div class="gris" style="padding:20px;text-align:center">Cargando…</div>';
    window.LCP.api({ accion: "mtajustesver" }).then(function (r) { if (!r.ok) { v.innerHTML = '<div class="gris">⚠️ ' + e(r.error) + '</div>'; return; } AJ = r.ajustes || {}; pinta(); verCierres(v, r.cierres || []); })
      .catch(function () { v.innerHTML = '<div class="gris">Sin conexión</div>'; });
  };
  var st = document.createElement("style");
  st.textContent = ".neg-c{background:rgba(255,255,255,.06);border:1px solid rgba(255,210,63,.35);border-radius:16px;padding:14px;margin:0 0 12px}.neg-c h3{margin:0 0 6px;color:#ffd23f;font-size:1.1rem}" +
    ".neg-c label{display:block;font-size:.8rem;font-weight:700;opacity:.8;margin:12px 0 6px;text-transform:uppercase}.neg-c input:not([type=checkbox]):not([type=color]){width:100%;padding:12px;border-radius:12px;border:1px solid #555;background:rgba(0,0,0,.35);color:#fff;font:inherit}" +
    ".neg-l{display:flex;justify-content:space-between;align-items:center;gap:8px;padding:9px 0;border-bottom:1px solid rgba(255,255,255,.1)}.neg-l a{color:#ffd23f;font-weight:800}.neg-l button,.neg-b{flex:none;border:1px solid #ffd23f;background:transparent;color:#ffd23f;border-radius:10px;padding:8px 12px;font:inherit;font-weight:700;cursor:pointer;text-transform:none!important;margin:0!important;font-size:.9rem!important;opacity:1!important}" +
    ".neg-img{display:flex;align-items:center;gap:12px}.neg-img img{width:70px;height:70px;object-fit:contain;border-radius:12px;background:#222}.neg-img input{flex:1}" +
    ".neg-ch{display:flex!important;align-items:center;gap:10px;text-transform:none!important;font-size:1rem!important;opacity:1!important}.neg-ch input{width:22px;height:22px}" +
    ".neg-pal{display:grid;grid-template-columns:repeat(4,1fr);gap:8px}.neg-pal button,.neg-pp{display:flex!important;flex-direction:column;align-items:center;gap:4px;background:transparent;border:2px solid transparent;border-radius:12px;padding:6px 2px;color:#fff;font:inherit;font-size:.72rem!important;cursor:pointer;margin:0!important;text-transform:none!important;opacity:1!important;position:relative}" +
    ".neg-pal i,.neg-pp i{display:flex;align-items:center;justify-content:center;width:40px;height:40px;border-radius:50%;border:2px solid rgba(255,255,255,.35);font-style:normal;font-size:1.2rem;background:conic-gradient(#e53935,#fdd835,#43a047,#1e88e5,#8e24aa,#e53935)}" +
    ".neg-pal button.on{border-color:#ffd23f;background:rgba(255,210,63,.12)}.neg-pp input{position:absolute;inset:0;opacity:0;width:100%;height:100%;cursor:pointer}" +
    ".neg-pv{margin-top:10px;border-radius:14px;padding:14px;border:1px solid rgba(255,210,63,.35);text-align:center}.neg-pv small{display:block;margin-top:8px;color:#ffe9b0}.pv-card{display:inline-flex;flex-direction:column;gap:2px;padding:12px 18px;border-radius:12px;border:1.5px solid rgba(233,185,73,.55);color:#fff}.pv-card span{color:#ffd23f;font-weight:900;font-size:1.2rem}" +
    ".neg-pls{display:flex;gap:10px;overflow-x:auto;padding:2px 2px 8px;scroll-snap-type:x proximity}.neg-pls button{flex:none;width:104px;scroll-snap-align:start;display:flex;flex-direction:column;align-items:stretch;gap:6px;background:transparent;border:2px solid rgba(255,255,255,.18);border-radius:14px;padding:5px;color:#fff;font:inherit;font-size:.74rem;font-weight:700;line-height:1.2;cursor:pointer;text-align:center}" +
    ".neg-pls img{width:100%;aspect-ratio:9/20;object-fit:cover;object-position:top;border-radius:9px;display:block;background:#222}.neg-pls button.on{border-color:#ffd23f;background:rgba(255,210,63,.14);color:#ffd23f}" +
    "#ng-plvv{position:fixed;inset:0;z-index:10060;background:rgba(0,0,0,.78);display:flex;align-items:center;justify-content:center;padding:10px}#ng-plvv .plv-c{width:min(380px,100%);display:flex;flex-direction:column;gap:8px}" +
    "#ng-plvv .plv-t{display:flex;align-items:center;justify-content:space-between;gap:8px;color:#fff}#ng-plvv .plv-t button{border:0;border-radius:10px;padding:9px 14px;font:inherit;font-weight:800;background:#ffd23f;color:#1a1200}" +
    "#ng-plvv iframe{width:100%;height:min(76vh,720px);border:0;border-radius:18px;background:#fff}#ng-plvv small{color:#ffe9b0;text-align:center;font-size:.78rem}" +
    ".neg-ok{width:100%;padding:15px;border:0;border-radius:14px;background:linear-gradient(110deg,#f5a300,#ffd23f);color:#1a1200;font:inherit;font-weight:900;font-size:1.1rem}";
  document.head.appendChild(st);

  // Cierres semanales (cada lunes 4:30 am se guarda el resumen de la semana y se borran esos pedidos)
  function verCierres(v, L) {
    var d = document.createElement("div"); d.style.marginTop = "18px";
    var m = function (x) { return "$" + (+x || 0).toFixed(2); };
    d.innerHTML = '<h3 style="margin:0 0 6px">📊 Cierres semanales</h3><div class="gris" style="margin-bottom:8px">Cada lunes a las 4:30 am se guarda el resumen de la semana anterior y esos pedidos se borran para no llenar el sistema.</div>'
      + (L.length ? L.map(function (c) {
          var mo = Object.keys(c.por_moto || {}).map(function (k) { var x = c.por_moto[k]; return e(k) + ": " + x.entregas + " entregas · " + m(x.delivery); }).join("<br>");
          return '<div style="background:rgba(255,255,255,.06);border-radius:12px;padding:10px 12px;margin-bottom:8px"><b>' + e(c.desde) + ' al ' + e(c.hasta) + '</b><br>'
            + c.entregados + ' entregados de ' + c.pedidos + ' pedidos · ' + c.cancelados + ' cancelados<br>Ventas: <b>' + m(c.total) + '</b> · Delivery: ' + m(c.delivery)
            + (mo ? '<div class="gris" style="margin-top:4px">🛵 ' + mo + '</div>' : '') + '</div>';
        }).join("") : '<div class="gris">Todavía no hay cierres. El primero sale el próximo lunes.</div>');
    v.appendChild(d);
  }
})();
