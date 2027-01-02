// Sistema de pedidos para varios negocios (prueba, 2026-12-24). Mismo sistema que Aló Chinito.
// El negocio sale de ?n=codigo (se recuerda en el teléfono). Datos privados: todo pasa por la función "mt" o por rpc/mt_leer.
(function () {
  var SB = "https://bqyznlqpengcsvniuybq.supabase.co";
  var ANON = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImJxeXpubHFwZW5nY3N2bml1eWJxIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTc5ODg3OTksImV4cCI6MjExMzU2NDc5OX0.1cwD3gYEA_TCXRdnBSYpWissMZRL0Ashd54pu6laN5c";
  var q = new URLSearchParams(location.search), n = String(q.get("n") || "").toLowerCase().replace(/[^a-z0-9]/g, "");
  try { if (n) localStorage.setItem("mt_n", n); else n = localStorage.getItem("mt_n") || ""; } catch (e) {}
  var info = null;
  if (n) {
    var k = "mt_info_" + n;
    // 2026-12-26: la copia guardada solo vale 30 s (antes se usaba toda la sesión y la tienda no veía la plantilla/color nuevos).
    try { info = JSON.parse(sessionStorage.getItem(k) || "null"); if (info && !(Date.now() - (info._t || 0) < 30000)) info = null; } catch (e) { info = null; }
    if (!info) try {
      var x = new XMLHttpRequest(); x.open("POST", SB + "/rest/v1/rpc/mt_info", false);
      x.setRequestHeader("apikey", ANON); x.setRequestHeader("Authorization", "Bearer " + ANON); x.setRequestHeader("Content-Type", "application/json");
      x.send(JSON.stringify({ p_id: n })); info = JSON.parse(x.responseText);
      if (info && info.ok) { info._t = Date.now(); sessionStorage.setItem(k, JSON.stringify(info)); }
    } catch (e) { info = null; }
  }
  var a = (info && info.ajustes) || {};
  // Ocultar la página hasta poner el nombre, logo y colores del negocio (así no se ve la plantilla un instante).
  var tapa = document.createElement("style"); tapa.id = "mt-tapa"; tapa.textContent = "html{visibility:hidden!important;background:#140b06}";
  (document.head || document.documentElement).appendChild(tapa);
  function destapar() { var t = document.getElementById("mt-tapa"); if (t) t.remove(); }
  setTimeout(destapar, 3000);
  if (!a.logo) {   // sin logo propio: círculo con la inicial del negocio, nunca el de la plantilla
    var ini = String((info && info.nombre) || "?").trim().charAt(0).toUpperCase() || "?", col = /^#[0-9a-f]{6}$/i.test(a.color || "") ? a.color : "#c4161c";
    a = Object.assign({}, a, { logo: "data:image/svg+xml;charset=utf-8," + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="256" height="256"><circle cx="128" cy="128" r="124" fill="' + col + '" stroke="#ffd23f" stroke-width="8"/><text x="128" y="168" font-family="Arial,sans-serif" font-size="120" font-weight="900" fill="#fff" text-anchor="middle">' + ini.replace(/[<&]/g, "") + '</text></svg>'), _gen: 1 });
  }
  window.LC = { N: n, API: n ? SB + "/functions/v1/mt/" + n : "", APP: "lochinito", NOMBRE: (info && info.nombre) || "Mi negocio",
    RPC: SB + "/rest/v1/rpc/mt_leer", SB_URL: SB, SB_ANON: ANON, ESTADO: info && info.estado };
  // Diseño de la tienda (2026-12-26): ajustes.plantilla (lo valida mt.poner_ajustes). ?pv=<id> = vista previa del Panel, solo dentro de un iframe.
  var PL_OK = ["clasica", "fotos", "lista", "cuadricula", "carrusel", "minimalista", "rapida", "tienda", "roja", "luxury"], pv = "";
  try { if (window.top !== window) pv = String(q.get("pv") || ""); } catch (e) {}
  window.LC.PLANTILLA = PL_OK.indexOf(pv) >= 0 ? pv : (PL_OK.indexOf(a.plantilla) >= 0 ? a.plantilla : "clasica");
  window.LC.MARCA = { color: a.color || "", color_fondo: a.color_fondo || "" };
  var todos = [{ id: "pagomovil", nombre: "Pago Móvil", ref: true, bs: true }, { id: "binance", nombre: "Binance", ref: true }, { id: "efectivo", nombre: "Efectivo", vuelto: true, efectivo: true }];
  var usa = Array.isArray(a.pagos) && a.pagos.length ? a.pagos : ["pagomovil", "binance", "efectivo"];
  window.LC.PAGOS = todos.filter(function (p) { return usa.indexOf(p.id) >= 0; });
  window.LC.WA = a.wa || "";
  // 2027-01-01: tarifa de delivery FIJA de la plataforma (solo el dueño de Burda de hambre la cambia, aquí). Los negocios ya no la configuran;
  // se ignora ajustes.km_moto. Por km por calle: los primeros kmBase km a [0], el resto a [1]. Sin mínimo y sin tope.
  //   cli  = lo que paga el cliente por el delivery · moto = lo que gana el motorizado
  // 2027-01-02: tarifa por tramos (David): hasta kmMin km se cobra el mínimo; a kmBase km vale "base" (entre medio, proporcional);
  // después de kmBase, "km" por cada km extra, sin tope. cli = lo que paga el cliente · moto = lo que gana el motorizado.
  // La cambia el dueño en Mi administración (mt.config tarifa_bdh); llega con mt_info.
  window.LC.TARIFA = { kmMin: 1, kmBase: 2, cli: { min: 0.60, base: 1.00, km: 0.50 }, moto: { min: 0.50, base: 0.80, km: 0.40 } };
  try { var tf = info && info.tarifa; if (tf && tf.cli && tf.moto && tf.cli.min != null && tf.moto.min != null) window.LC.TARIFA = tf; } catch (e) {}
  window.LC.tarifa = function (km, quien) {
    var T = window.LC.TARIFA, t = T[quien === "moto" ? "moto" : "cli"], k = Math.max(0, Number(km) || 0);
    var a = Number(T.kmMin) || 0, b = Math.max(a, Number(T.kmBase) || 0), v;
    if (k <= a) v = +t.min; else if (k <= b) v = +t.min + (b > a ? (+t.base - +t.min) * (k - a) / (b - a) : 0); else v = +t.base + (k - b) * +t.km;
    return Math.round(v * 100) / 100;
  };
  window.LC.LOCAL = a.local || "";
  // Nombre del negocio en lugar de "Aló Chinito" en los textos de la pantalla.
  var nom = window.LC.NOMBRE;
  function cambiar(raiz) {
    try {
      var w = document.createTreeWalker(raiz, NodeFilter.SHOW_TEXT, null), t;
      while ((t = w.nextNode())) if (/Al[oó] ?Chinito/i.test(t.nodeValue)) t.nodeValue = t.nodeValue.replace(/Al[oó] ?Chinito/gi, nom);
      document.title = document.title.replace(/Al[oó] ?Chinito/gi, nom);
    } catch (e) {}
  }
  // Color de fondo de la tienda (2026-12-26): el dueño lo elige en Panel → Mi negocio (ajustes.color_fondo, #rrggbb; vacío = vinotinto).
  // Cada tono vinotinto de la plantilla se pasa al color elegido (mismo matiz, luz proporcional) y se oscurece si hace falta
  // para que el texto blanco y dorado se lea (luminancia máxima 0,10 → contraste con blanco ≥ 7:1).
  var TEMA = (function () {
    var BASE_S = 0.8, BASE_L = 0.2;   // #5c0a0c, el vinotinto de la plantilla
    function hx(h) { h = String(h || "").replace("#", ""); return [parseInt(h.slice(0, 2), 16), parseInt(h.slice(2, 4), 16), parseInt(h.slice(4, 6), 16)]; }
    function aHsl(r, g, b) { r /= 255; g /= 255; b /= 255; var M = Math.max(r, g, b), m = Math.min(r, g, b), l = (M + m) / 2, h = 0, s = 0, d = M - m;
      if (d) { s = l > 0.5 ? d / (2 - M - m) : d / (M + m); h = M === r ? (g - b) / d + (g < b ? 6 : 0) : M === g ? (b - r) / d + 2 : (r - g) / d + 4; h *= 60; } return [h, s, l]; }
    function aRgb(h, s, l) { function f(n) { var k = (n + h / 30) % 12, a2 = s * Math.min(l, 1 - l); return Math.round(255 * (l - a2 * Math.max(-1, Math.min(k - 3, 9 - k, 1)))); } return [f(0), f(8), f(4)]; }
    function lum(c) { var v = c.map(function (x) { x /= 255; return x <= 0.03928 ? x / 12.92 : Math.pow((x + 0.055) / 1.055, 2.4); }); return 0.2126 * v[0] + 0.7152 * v[1] + 0.0722 * v[2]; }
    function hex(c) { return "#" + c.map(function (x) { return ("0" + x.toString(16)).slice(-2); }).join(""); }
    function valido(c) { return /^#[0-9a-f]{6}$/i.test(c || "") && c.toLowerCase() !== "#5c0a0c"; }
    function hacer(destino) {
      var t = aHsl.apply(null, hx(destino)), H = t[0], S = t[1], L = Math.max(0.04, Math.min(t[2], 0.45));
      return function (r, g, b) {   // devuelve [r,g,b] nuevo o null si ese color no es un tono vinotinto
        var o = aHsl(r, g, b); if (!((o[0] <= 14 || o[0] >= 340) && o[1] >= 0.3 && o[2] <= 0.42 && o[2] >= 0.03)) return null;
        var s = Math.min(1, S * o[1] / BASE_S), l = Math.min(0.42, o[2] * L / BASE_L), c = aRgb(H, s, l);
        while (lum(c) > 0.10 && l > 0.02) { l -= 0.01; c = aRgb(H, s, l); }
        return c;
      };
    }
    function texto(v, f) {   // cambia #rrggbb, #rgb y rgb()/rgba() dentro de un valor CSS
      return String(v).replace(/#([0-9a-f]{6}|[0-9a-f]{3})\b/gi, function (m0, h) { if (h.length === 3) h = h[0] + h[0] + h[1] + h[1] + h[2] + h[2]; var c = hx(h), n2 = f(c[0], c[1], c[2]); return n2 ? hex(n2) : m0; })
        .replace(/rgba?\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*(,\s*[\d.]+\s*)?\)/gi, function (m0, r, g, b, al) { var n2 = f(+r, +g, +b); return n2 ? (al ? "rgba(" + n2.join(", ") + al + ")" : "rgb(" + n2.join(", ") + ")") : m0; });
    }
    function reglas(L, f) { for (var i = 0; i < L.length; i++) { var R = L[i];
      if (R.style) for (var j = R.style.length - 1; j >= 0; j--) { var p = R.style[j], v = R.style.getPropertyValue(p); if (/#|rgb/i.test(v)) { var nv = texto(v, f); if (nv !== v) R.style.setProperty(p, nv, R.style.getPropertyPriority(p)); } }
      if (R.cssRules) reglas(R.cssRules, f); } }
    function hoja(sh, f) { try { if (sh && !sh._tema) { reglas(sh.cssRules, f); sh._tema = 1; } } catch (e) {} }
    function estilo(el, f) { var v = el.getAttribute && el.getAttribute("style"); if (v && /#|rgb/i.test(v)) { var nv = texto(v, f); if (nv !== v) el.setAttribute("style", nv); } }
    function aplicar(destino) {
      if (!valido(destino)) return;
      var f = hacer(destino);
      [].forEach.call(document.styleSheets, function (sh) { hoja(sh, f); });
      document.querySelectorAll("link[rel=stylesheet]").forEach(function (l) { l.addEventListener("load", function () { hoja(l.sheet, f); }); });
      document.querySelectorAll("[style]").forEach(function (el) { estilo(el, f); });
      try { var mc = document.querySelector("meta[name=theme-color]"); if (mc) mc.content = texto(mc.content, f); } catch (e) {}
      try { new MutationObserver(function (m) { m.forEach(function (r) { r.addedNodes.forEach(function (x) { if (x.nodeType !== 1) return;
        if (x.tagName === "STYLE" || x.tagName === "LINK") { if (x.sheet) hoja(x.sheet, f); x.addEventListener && x.addEventListener("load", function () { hoja(x.sheet, f); }); }
        estilo(x, f); if (x.querySelectorAll) x.querySelectorAll("[style]").forEach(function (y) { estilo(y, f); }); }); }); }).observe(document.documentElement, { childList: true, subtree: true }); } catch (e) {}
    }
    // Color de muestra (para el panel): cómo queda un tono de la plantilla con el color elegido.
    function muestra(destino, tono) { if (!valido(destino)) return tono; var c = hx(tono), n2 = hacer(destino)(c[0], c[1], c[2]); return n2 ? hex(n2) : tono; }
    // Color de acento (bordes, botón de categoría activo, raya bajo los títulos, números de pasos) cuando hay color de fondo:
    // mismo matiz del fondo, vivo y claro (luminancia ≥ 0,22 y contraste ≥ 3:1 con el fondo). Fondo sin matiz (negro, gris) → null (queda el color principal).
    function acento(destino) {
      if (!valido(destino)) return null;
      var t = aHsl.apply(null, hx(destino)); if (t[1] < 0.12) return null;
      var fb = hx(muestra(destino, "#5c0a0c")), meta = Math.max(0.22, 3 * (lum(fb) + 0.05) - 0.05), s = Math.max(0.75, t[1]), l = 0.45, c = aRgb(t[0], s, l);
      while (lum(c) < meta && l < 0.8) { l += 0.01; c = aRgb(t[0], s, l); }
      return hex(c);
    }
    return { aplicar: aplicar, muestra: muestra, valido: valido, acento: acento };
  })();
  window.LC_TEMA = TEMA;
  // Marca propia del negocio: logo, fondo de portada y color (se ponen en Panel de control → Mi negocio).
  var RE_LOGO = /(^|\/)(logo(-mesa)?\.png|icono-(192|512)\.png|chinito3d[^\/]*\.webp|apple-touch-icon\.png)(\?|$)/;
  function logos(raiz) { if (!a.logo) return; try { (raiz.querySelectorAll ? raiz.querySelectorAll("img") : []).forEach(function (im) { if (RE_LOGO.test(im.getAttribute("src") || "")) im.src = a.logo; }); if (raiz.tagName === "IMG" && RE_LOGO.test(raiz.getAttribute("src") || "")) raiz.src = a.logo; } catch (e) {} }
  function marca() {
    var css = "", ac = document.body.classList.contains("menu") && a.color ? TEMA.acento(a.color_fondo) : null;   // con color de fondo, el acento sigue al fondo
    if (a.color && /^#[0-9a-f]{6}$/i.test(a.color)) {
      var c = ac || a.color;
      css += ":root{--oro:linear-gradient(110deg," + c + " 0%," + c + " 100%)!important;--dorado:" + c + "!important;--oro2:" + c + "!important;--borde-oro:" + c + "!important;--g-oro:linear-gradient(180deg," + c + "," + c + ")!important}";
    }
    if (!a.fondo) { var c2 = ac || (/^#[0-9a-f]{6}$/i.test(a.color || "") ? a.color : "#7a0a0e"); css += ".hero-vid{display:none!important}.hero-fondo{display:block!important;filter:none!important;inset:0!important;background:radial-gradient(circle at 30% 20%," + c2 + ",#140b06 75%)!important}"; }
    if (a.fondo) css += ".hero-vid{display:none!important}.hero-fondo{display:block!important;filter:none!important;inset:0!important;background:url('" + String(a.fondo).replace(/'/g, "") + "') center/cover!important}";
    if (css) { var st = document.createElement("style"); st.textContent = css; document.head.appendChild(st); }
    try { document.querySelectorAll("video").forEach(function (v) { if (/portada/.test(v.getAttribute("src") || "")) { v.removeAttribute("poster"); if (!a.fondo) { v.pause(); v.removeAttribute("src"); v.load(); } } }); } catch (e) {}
    if (a.logo) { logos(document.body); try { var l = document.querySelector("link[rel~=icon]"); if (l) l.href = a.logo; } catch (e) {} }
    if (document.body.classList.contains("menu")) TEMA.aplicar(a.color_fondo);   // solo la tienda pública
  }
  // 2026-12-26: cambios del dueño al instante en la tienda abierta. Cada 25 s (y al volver al frente) se pide mt_info;
  // si cambió (plantilla, color, logo, portada, nombre…) se recarga sola cuando el cliente no está en una ventana ni escribiendo.
  // El carrito y los datos escritos se guardan antes (index.html: LC_GUARDAR) y vuelven al cargar.
  function vigilar() {
    if (!document.body.classList.contains("menu")) return;
    try { if (window.top !== window) return; } catch (e) { return; }
    var huella = function (i) { return JSON.stringify([i && i.nombre, i && i.estado, i && i.ajustes]); }, H0 = huella(info), pend = false, toque = 0, pidiendo = false;
    ["pointerdown", "keydown", "touchstart", "scroll"].forEach(function (e) { window.addEventListener(e, function () { toque = Date.now(); }, { passive: true, capture: true }); });
    function visible(id) { var e = document.getElementById(id); if (!e) return false; var c = getComputedStyle(e); return c.display !== "none" && c.visibility !== "hidden" && e.offsetParent !== null; }
    function ocupado() {
      var e = document.activeElement;
      if (e && (e.tagName === "INPUT" || e.tagName === "TEXTAREA" || e.tagName === "SELECT" || e.isContentEditable)) return true;
      if (document.getElementById("ficha")) return true;
      var c = document.getElementById("carro"); if (c && c.classList.contains("open")) return true;
      if (visible("nt-v") || visible("ap-v")) return true;
      return Date.now() - toque < 2500;
    }
    function intentar() {
      if (!pend || document.visibilityState !== "visible") return;
      if (ocupado()) { setTimeout(intentar, 2000); return; }
      pend = false;
      try { if (window.LC_GUARDAR) window.LC_GUARDAR(); } catch (e) {}
      location.reload();
    }
    function mirar() {
      if (pend) return intentar();
      if (document.visibilityState !== "visible" || pidiendo) return;
      pidiendo = true;
      fetch(SB + "/rest/v1/rpc/mt_info", { method: "POST", cache: "no-store", headers: { apikey: ANON, Authorization: "Bearer " + ANON, "Content-Type": "application/json" }, body: JSON.stringify({ p_id: n }) })
        .then(function (r) { return r.ok ? r.json() : null; }).then(function (j) {
          pidiendo = false; if (!j || !j.ok) return;
          j._t = Date.now(); try { sessionStorage.setItem("mt_info_" + n, JSON.stringify(j)); } catch (e) {}
          if (huella(j) !== H0) { pend = true; intentar(); }
        }).catch(function () { pidiendo = false; });
    }
    setInterval(mirar, 25000);
    document.addEventListener("visibilitychange", function () { if (document.visibilityState === "visible") { toque = 0; mirar(); } });
    window.addEventListener("focus", mirar); window.addEventListener("online", mirar);
    window.addEventListener("pageshow", function (e) { if (e.persisted) mirar(); });
  }
  document.addEventListener("DOMContentLoaded", function () {
    if (!n || !info || !info.ok) {
      document.body.innerHTML = '<div style="font-family:system-ui;padding:40px 20px;text-align:center;max-width:420px;margin:auto"><h2>Negocio no encontrado</h2><p>Abre el enlace que te dio el negocio (termina en <b>?n=codigo</b>).</p><p><a href="' + new URL("general.html", document.querySelector('script[src*="config.js"]').src).href + '">Ver Burda de hambre</a></p><p><a href="' + new URL("registro.html", document.querySelector('script[src*="config.js"]').src).href + '">¿Tienes un negocio? Regístralo aquí</a></p></div>';
      destapar(); return;
    }
    if (info.estado !== "activo") {
      document.body.innerHTML = '<div style="font-family:system-ui;padding:40px 20px;text-align:center;max-width:420px;margin:auto"><h2>' + nom.replace(/</g, "&lt;") + '</h2><p>' + (info.estado === "pendiente" ? "Este negocio está esperando aprobación. Vuelve a intentarlo más tarde." : "Este negocio no está disponible por ahora.") + '</p></div>';
      destapar(); return;
    }
    cambiar(document.body); marca(); destapar(); vigilar();
    try { new MutationObserver(function (m) { m.forEach(function (r) { if (r.type === "attributes") { logos(r.target); return; } r.addedNodes.forEach(function (x) { if (x.nodeType === 1) { cambiar(x); logos(x); } else if (x.nodeType === 3 && /Al[oó] ?Chinito/i.test(x.nodeValue)) x.nodeValue = x.nodeValue.replace(/Al[oó] ?Chinito/gi, nom); }); }); }).observe(document.body, { childList: true, subtree: true, attributes: !!a.logo, attributeFilter: a.logo ? ["src"] : undefined }); } catch (e) {}
  });
})();
