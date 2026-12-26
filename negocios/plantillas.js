/* Plantillas de diseño de la tienda pública (2026-12-26). El dueño elige en Panel → Mi negocio → Tu marca → «Diseño de tu tienda»
   (ajustes.plantilla, validado en mt.poner_ajustes). «clasica» = la tienda de siempre: este archivo no hace NADA.
   Las demás son una capa de estilo encima de la misma página: carrito, ficha, pedido, seguimiento, referidos, tasa Bs y
   «Sobre nosotros» siguen siendo los mismos de index.html. Vista previa del panel: ?pv=<id> solo dentro de un iframe (config.js). */
(function () {
  var LISTA = [["clasica", "Clásica"], ["fotos", "Fotos grandes"], ["lista", "Lista rápida"], ["cuadricula", "Cuadrícula"], ["carrusel", "Carrusel"],
    ["minimalista", "Minimalista"], ["rapida", "Comida rápida"], ["tienda", "Tienda"], ["roja", "Rápida roja"], ["luxury", "Luxury"]];
  window.LC_PLANTILLAS = LISTA;
  var L = window.LC || {}, id = L.PLANTILLA || "clasica";
  if (!LISTA.some(function (x) { return x[0] === id; }) || id === "clasica") return;
  var P = new URLSearchParams(location.search);
  if (P.get("caja") == "1" || P.get("kiosco") == "1" || P.get("mesa")) return;   // solo la tienda del cliente
  var H = document.documentElement; H.classList.add("pl", "pl-" + id); if (["lista", "cuadricula", "minimalista", "tienda", "roja"].indexOf(id) >= 0) H.classList.add("pl-claro");
  try { if (sessionStorage.getItem("bh_app") == "1" || (P.get("app") == "1" && /; wv\)/.test(navigator.userAgent))) H.classList.add("pl-app"); } catch (e) {}

  // ---- colores: principal del dueño (acento) y color de fondo del dueño ----
  function hx(h) { h = String(h).replace("#", ""); return [0, 2, 4].map(function (i) { return parseInt(h.substr(i, 2), 16); }); }
  function hsl(c) { var r = c[0] / 255, g = c[1] / 255, b = c[2] / 255, M = Math.max(r, g, b), m = Math.min(r, g, b), l = (M + m) / 2, h = 0, s = 0, d = M - m;
    if (d) { s = l > .5 ? d / (2 - M - m) : d / (M + m); h = M === r ? (g - b) / d + (g < b ? 6 : 0) : M === g ? (b - r) / d + 2 : (r - g) / d + 4; h *= 60; } return [h, s, l]; }
  function tono(hex, l, s) { var t = hsl(hx(hex)); return "hsl(" + Math.round(t[0]) + "," + Math.round((s == null ? t[1] : Math.min(s, Math.max(t[1], .35))) * 100) + "%," + Math.round(l * 100) + "%)"; }
  var M = L.MARCA || {}, ok = function (c) { return /^#[0-9a-f]{6}$/i.test(c || ""); }, st = H.style;
  if (ok(M.color)) { st.setProperty("--pl-c", M.color); st.setProperty("--pl-cm", tono(M.color, .36, .85)); st.setProperty("--pl-co", tono(M.color, .16, .8)); st.setProperty("--pl-cc", tono(M.color, .95, .7)); }
  if (ok(M.color_fondo) && M.color_fondo.toLowerCase() !== "#5c0a0c") {
    var fd = window.LC_TEMA ? LC_TEMA.muestra(M.color_fondo, "#5c0a0c") : M.color_fondo, t = hsl(hx(M.color_fondo));
    st.setProperty("--pl-fd", fd);                                   // versión oscura (texto blanco legible)
    if (t[1] >= .12) st.setProperty("--pl-fl", "hsl(" + Math.round(t[0]) + "," + Math.round(Math.min(t[1], .55) * 100) + "%,95%)");   // tinte claro
  }

  // ---- fuentes ----
  var F = { fotos: "Montserrat:wght@500;700;800;900", lista: "Inter:wght@400;500;700;800", cuadricula: "Poppins:wght@400;500;600;700", carrusel: "Nunito:wght@600;700;800;900",
    minimalista: "Playfair+Display:ital,wght@0,500;1,500&family=Inter:wght@400;600", rapida: "Anton&family=Poppins:wght@600;700;800", tienda: "Inter:wght@400;500;600;700;800",
    roja: "Anton&family=Poppins:wght@500;600;700;800", luxury: "Cormorant+Garamond:ital,wght@0,500;0,600;1,500&family=Montserrat:wght@400;500;600" }[id];
  var lk = document.createElement("link"); lk.rel = "stylesheet"; lk.href = "https://fonts.googleapis.com/css2?family=" + F + "&display=swap"; document.head.appendChild(lk);

  // ---- estilos comunes a todas las plantillas (no clásica) ----
  var X = "html.pl body.menu ";
  var BASE = `
html.pl body.menu{background-image:none!important;padding-bottom:96px}
${X}.hero{position:relative!important;top:auto!important;height:auto!important;min-height:0!important;display:flex!important;flex-direction:row!important;justify-content:flex-start!important;flex-wrap:wrap;align-items:center!important;text-align:left!important;border:0!important;box-shadow:none!important;gap:0 12px;overflow:visible!important;border-radius:0!important;background:transparent!important;padding:0!important;text-align:left}
${X}.hero .hero-fondo{position:relative!important;inset:auto!important;display:block!important;flex:0 0 100%;order:-1;height:150px;z-index:0}
${X}.hero .hero-logo{position:relative!important;top:auto!important;left:auto!important;transform:none!important;width:72px!important;height:72px!important;flex:none;object-fit:cover;border-radius:50%;filter:none!important;margin:0;animation:none!important;z-index:2}
${X}.hero .hero-in{position:relative!important;inset:auto!important;height:auto!important;flex:1 1 0;min-width:0;padding:0!important;z-index:2}
${X}.hero .hero-in{text-align:inherit!important;display:flex;flex-direction:column;align-items:flex-start}${X}.hero .tag{order:3}${X}.hero h1,${X}.hero p{text-shadow:none}
${X}.hero h1{display:block!important;font-family:inherit!important;margin:0;font-size:1.35rem;line-height:1.12;letter-spacing:0;text-transform:none;background:none!important;-webkit-background-clip:border-box!important;background-clip:border-box!important;color:inherit!important;filter:none!important;text-shadow:none;animation:none!important;overflow-wrap:anywhere}
${X}.hero p#lema{display:block!important;margin:3px 0 0;font-size:.8rem;animation:none!important}
${X}.hero .tag{display:inline-block!important;margin:6px 0 0;font-size:.72rem;font-weight:700;padding:3px 9px;border-radius:20px;animation:none!important;background:rgba(0,0,0,.08);border:0;color:inherit;box-shadow:none}
${X}.hero #wa-top{display:none!important}
${X}#ap-bar{position:absolute!important;top:10px!important;right:10px!important;transform:none!important;flex-direction:row!important;gap:6px!important;z-index:3!important}
${X}#ap-bar button{font-size:.72rem!important;padding:6px 10px!important;background:rgba(0,0,0,.55)!important;color:#fff!important}
${X}#tasa-bar{position:relative!important;top:auto!important}
${X}main{padding:10px 14px 28px}
${X}main>h2{display:block;margin:18px 0 10px;font-size:1.1rem;font-family:inherit;text-transform:none;letter-spacing:0;text-shadow:none!important}
${X}main>h2:after{display:none}
${X}.chips{flex-wrap:nowrap;overflow-x:auto;gap:8px;margin:0 0 12px;padding-bottom:2px}
${X}.chip{flex:none;box-shadow:none!important;animation:none!important;background-size:auto!important}
${X}.card h3,${X}.card .price,${X}.card .bs{text-shadow:none!important}
${X}#tasa-bar,${X}#tasa-bar *{color:inherit}
${X}.card{opacity:1!important;transform:none!important;animation:none!important}
${X}.card.agotado{opacity:.55!important}
${X}.card:after{display:none!important}
${X}.card img{animation:none!important;transform:none!important}
${X}.card .badge.disp-b{display:none!important}
${X}.card p{display:block}
${X}.card .btn{display:flex!important;width:100%;justify-content:center;animation:none!important;box-shadow:none!important;background-size:auto!important}
${X}.price{-webkit-background-clip:border-box!important;background-clip:border-box!important;background:none!important;-webkit-text-fill-color:currentColor}
${X}.price:before{display:none!important}
${X}.sobre summary{animation:none!important}
${X}#carro-bar{left:12px!important;right:12px!important;width:auto!important;height:58px!important;border-radius:18px!important;justify-content:flex-start!important;gap:10px;padding:0 16px!important;animation:none!important;background-size:auto!important;bottom:calc(12px + env(safe-area-inset-bottom,0px))!important;max-width:560px;margin:0 auto!important}
${X}#carro-bar .cb-ico{font-size:1.4rem!important}
${X}#carro-bar .cb-n{position:static!important;border:0!important;min-width:26px}
${X}#carro-bar .cb-t{position:static!important;transform:none!important;background:none!important;font-size:1rem!important;padding:0!important}
${X}#carro-bar:after{content:"Ver pedido ›";margin-left:auto;font-weight:800;font-size:.95rem;padding:9px 14px;border-radius:12px}
${X}#carro-bar.vacio:after{content:"Tu pedido"}
${X}#pl-busca{flex:0 0 100%;order:3;display:flex;margin:10px 0 0}
${X}#pl-nada{display:none;padding:24px 8px;text-align:center;font-size:.95rem}
html.pl-claro body.menu .sobre .steps li,html.pl-claro body.menu .sobre .info{background:rgba(0,0,0,.035)!important;border:1px solid rgba(0,0,0,.09)!important;box-shadow:none!important;color:inherit!important}
html.pl-claro body.menu .sobre a:not(.so-wa){color:inherit!important;text-decoration:underline}
html.pl-app body.menu #tasa-bar{padding-top:calc(5px + env(safe-area-inset-top,0px))!important}
`;

  var T = {};
  // 2 · Fotos grandes (oscura con el matiz del negocio)
  T.fotos = `
html.pl-fotos{--q-bg:var(--pl-fd,var(--pl-co,#2b0f0f));--q-ac:var(--pl-c,#e0262b);--q-acm:var(--pl-cm,#b3161b)}
${X}{background:var(--q-bg)!important;color:#fff;font-family:Montserrat,Poppins,sans-serif}
${X}#tasa-bar{background:rgba(0,0,0,.35)!important;color:#ffe9a8;border:0!important}
${X}.hero{padding:0 16px 4px!important}${X}.hero .hero-fondo{margin:0 -16px;flex-basis:calc(100% + 32px)!important;height:160px;-webkit-mask-image:linear-gradient(180deg,#000 55%,transparent)}
${X}.hero .hero-logo{width:84px!important;height:84px!important;margin-top:-44px;border:4px solid var(--q-ac);background:#fff}
${X}.hero h1{font-weight:900;font-size:1.4rem;color:#fff!important}${X}.hero p#lema{opacity:.85}${X}.hero .tag{background:#1f9d55;color:#fff}
${X}main>h2{font-size:.8rem;letter-spacing:.18em;text-transform:uppercase;color:#ffd9a0!important;font-family:Montserrat,sans-serif;display:flex;align-items:center;gap:10px}
${X}main>h2:after{display:block!important;content:"";flex:1;height:2px;background:var(--q-ac);margin:0;width:auto;border-radius:0}
${X}.chip{background:rgba(255,255,255,.08)!important;border:1px solid rgba(255,255,255,.2)!important;color:#fff!important}${X}.chip.on{background:#fff!important;color:var(--q-bg)!important;border-color:#fff!important}
${X}.grid{grid-template-columns:1fr!important;gap:18px!important}
${X}.card{background:rgba(255,255,255,.07)!important;border:0!important;border-radius:22px!important;box-shadow:0 10px 26px rgba(0,0,0,.45)!important}
${X}.card img,${X}.card .emo{aspect-ratio:16/10!important;border:0!important}${X}.card .emo{font-size:5rem!important;background:rgba(0,0,0,.25)!important}
${X}.card .b{padding:14px 16px 16px!important;gap:4px!important}${X}.card h3{font-size:1.15rem!important;font-weight:800;color:#fff!important}${X}.card p{color:rgba(255,255,255,.8)!important;font-size:.85rem!important}
${X}.card .price{color:#fff!important;font-size:1.45rem!important;font-weight:900}${X}.card .bs{color:#ffe9a8!important;font-size:.82rem!important}
${X}.card .btn{background:#fff!important;color:var(--q-bg)!important;font-weight:800;border-radius:14px!important;padding:12px!important;font-size:1rem!important;margin-top:8px}
${X}.sobre{background:rgba(0,0,0,.3)!important;box-shadow:none!important;border:1px solid rgba(255,255,255,.15)!important}
${X}.sobre summary{background:transparent!important;color:#fff!important;box-shadow:none!important}
${X}#carro-bar{background:#fff!important;color:#1a1a1a!important;box-shadow:0 8px 24px rgba(0,0,0,.45)!important}${X}#carro-bar .cb-n{background:var(--q-acm)!important;color:#fff!important}${X}#carro-bar .cb-t{color:#1a1a1a!important}
${X}#carro-bar:after{background:var(--q-acm);color:#fff}
${X}footer{color:rgba(255,255,255,.6)!important}
`;
  // 3 · Lista rápida (clara, encabezado fijo con el color del negocio)
  T.lista = `
html.pl-lista{--q-bg:var(--pl-fl,#f1f1f3);--q-acm:var(--pl-cm,#b3161b)}
${X}{background:var(--q-bg)!important;color:#1c1c1e;font-family:Inter,sans-serif}
${X}#tasa-bar{background:#fff!important;color:#3a3a3c!important;border-bottom:1px solid #e3e3e6!important;box-shadow:none!important}
${X}.hero{position:sticky!important;top:0!important;z-index:50!important;background:var(--q-acm)!important;color:#fff;padding:10px 12px!important;box-shadow:0 2px 10px rgba(0,0,0,.18)!important}
${X}.hero .hero-fondo{display:none!important}
${X}.hero .hero-logo{width:46px!important;height:46px!important;border-radius:12px!important;border:2px solid #fff;background:#fff}
${X}.hero h1{font-size:1.05rem!important;font-weight:800;color:#fff!important}${X}.hero p#lema{font-size:.74rem;opacity:.92}${X}.hero .tag{display:none!important}
${X}#ap-bar{position:static!important;flex-direction:column!important;align-items:stretch;gap:4px!important}${X}#ap-bar button{background:#fff!important;color:var(--q-acm)!important;font-weight:800!important;padding:5px 9px!important}
${X}main>h2{font-size:.74rem;font-weight:800;letter-spacing:.08em;text-transform:uppercase;color:#6b6b70!important;font-family:Inter,sans-serif;margin:8px 2px}
${X}.chip{background:#fff!important;border:1px solid #e3e3e6!important;color:#333!important;border-radius:10px!important;font-weight:700;font-size:.85rem!important}${X}.chip.on{background:#1c1c1e!important;color:#fff!important;border-color:#1c1c1e!important}
${X}.grid{display:flex!important;flex-direction:column;gap:0!important;background:#fff;border-radius:16px;overflow:hidden}
${X}.card{flex-direction:row!important;align-items:center;gap:12px;background:#fff!important;border:0!important;border-bottom:1px solid #ececee!important;border-radius:0!important;box-shadow:none!important;padding:10px 12px}
${X}.card img,${X}.card .emo{width:64px!important;height:64px!important;aspect-ratio:1!important;flex:none;border-radius:12px!important;border:0!important}${X}.card .emo{font-size:2rem!important;background:#f4f4f6!important}
${X}.card .badge.agot-b{position:absolute;left:14px;top:12px;font-size:.6rem!important}
${X}.card .b{padding:0!important;gap:2px!important;display:grid!important;grid-template-columns:1fr auto;align-items:center;column-gap:10px;flex:1;min-width:0}
${X}.card h3{grid-column:1/-1;font-size:.95rem!important;font-weight:700;color:#1c1c1e!important}${X}.card p{grid-column:1/-1;font-size:.76rem!important;color:#6b6b70!important}
${X}.card .price{grid-column:1;font-size:1rem!important;color:#1c1c1e!important;margin:2px 0 0!important}${X}.card .bs{grid-column:1;font-size:.72rem!important;color:#6b6b70!important;margin:0!important}
${X}.card .btn{grid-column:2;grid-row:3/5;width:auto!important;background:var(--q-acm)!important;color:#fff!important;font-size:.82rem!important;padding:9px 12px!important;border-radius:999px!important;margin:0!important}
${X}.sobre{background:#fff!important;box-shadow:none!important;border:0!important;color:#333}${X}.sobre summary{background:#fff!important;color:#1c1c1e!important;box-shadow:none!important}
${X}.sobre .info,${X}.sobre #pasos{color:#333!important}
${X}#carro-bar{background:#1c1c1e!important;color:#fff!important;box-shadow:0 6px 18px rgba(0,0,0,.3)!important}${X}#carro-bar .cb-n{background:var(--q-acm)!important;color:#fff!important}${X}#carro-bar .cb-t{color:#fff!important}
${X}#carro-bar:after{background:var(--q-acm);color:#fff}${X}footer{color:#6b6b70!important}
`;
  // 4 · Cuadrícula (blanca, tarjetas en 2 columnas)
  T.cuadricula = `
html.pl-cuadricula{--q-bg:var(--pl-fl,#ffffff);--q-acm:var(--pl-cm,#b3161b);--q-acc:var(--pl-cc,#fde8e8)}
${X}{background:var(--q-bg)!important;color:#1d1d1f;font-family:Poppins,sans-serif}
${X}#tasa-bar{background:#fff!important;color:#3a3a3c!important;border-bottom:1px solid #eee!important;box-shadow:none!important}
${X}.hero{padding:0 14px!important}${X}.hero .hero-fondo{margin:0 -14px;flex-basis:calc(100% + 28px)!important;height:170px}
${X}.hero:before{content:""!important;display:block!important;position:absolute;left:14px;right:14px;top:130px;bottom:-4px;background:#fff;border-radius:20px;box-shadow:0 6px 22px rgba(0,0,0,.14);z-index:1}
${X}.hero .hero-logo{width:62px!important;height:62px!important;border-radius:16px!important;margin:-26px 0 0 12px;background:#fff}
${X}.hero .hero-in{padding:10px 12px 12px 0!important}${X}.hero h1{font-size:1.12rem!important;font-weight:700;color:#1d1d1f!important}${X}.hero p#lema{color:#666;font-size:.74rem}
${X}.hero .tag{background:var(--q-acc);color:var(--q-acm)}
${X}main{padding-top:16px}${X}main>h2{font-size:1rem;font-weight:700;color:#1d1d1f!important;font-family:Poppins,sans-serif}
${X}.chip{background:#fff!important;border:1.5px solid #e3e3e6!important;color:#1d1d1f!important}${X}.chip.on{background:var(--q-acm)!important;border-color:var(--q-acm)!important;color:#fff!important}
${X}.grid{grid-template-columns:1fr 1fr!important;gap:12px!important}
${X}.card{background:#fff!important;border:0!important;border-radius:18px!important;box-shadow:0 3px 14px rgba(0,0,0,.09)!important}
${X}.card img,${X}.card .emo{aspect-ratio:4/3!important;border:0!important}${X}.card .emo{background:#f6f6f8!important;font-size:3.4rem!important}
${X}.card .b{padding:10px 10px 12px!important;gap:2px!important}${X}.card h3{font-size:.86rem!important;font-weight:600;color:#1d1d1f!important}${X}.card p{font-size:.7rem!important;color:#777!important}
${X}.card .price{font-size:1.02rem!important;color:var(--q-acm)!important;margin:4px 0 0!important}${X}.card .bs{font-size:.68rem!important;color:#777!important;margin:0 0 6px!important}
${X}.card .btn{background:var(--q-acm)!important;color:#fff!important;border-radius:12px!important;padding:9px!important;font-size:.85rem!important;margin-top:auto}
${X}.sobre{background:#fff!important;box-shadow:none!important;border:1.5px solid #ececee!important;color:#333}${X}.sobre summary{background:#fff!important;color:#1d1d1f!important;box-shadow:none!important}
${X}.sobre .info,${X}.sobre #pasos{color:#333!important}
${X}#carro-bar{background:var(--q-acm)!important;color:#fff!important;box-shadow:0 8px 22px rgba(0,0,0,.25)!important}${X}#carro-bar .cb-n{background:#fff!important;color:var(--q-acm)!important}${X}#carro-bar .cb-t{color:#fff!important}
${X}#carro-bar:after{background:#fff;color:var(--q-acm)}${X}footer{color:#777!important}
`;
  // 5 · Carrusel (oscura, productos en fila deslizable)
  T.carrusel = `
html.pl-carrusel{--q-bg:var(--pl-fd,#141416);--q-ac:var(--pl-c,#e0262b);--q-acm:var(--pl-cm,#b3161b)}
${X}{background:var(--q-bg)!important;color:#fff;font-family:Nunito,sans-serif}
${X}#tasa-bar{background:rgba(0,0,0,.35)!important;color:#e8e8ea!important;border:0!important}
${X}.hero{padding:0 16px!important;align-items:flex-end}${X}.hero .hero-fondo{margin:0 -16px -86px;flex-basis:calc(100% + 32px)!important;height:230px;-webkit-mask-image:linear-gradient(180deg,#000 40%,transparent)}
${X}.hero .hero-logo{width:72px!important;height:72px!important;border-radius:18px!important;box-shadow:0 0 0 3px var(--q-ac);background:#fff}
${X}.hero h1{font-size:1.5rem!important;font-weight:900;color:#fff!important;text-shadow:0 2px 8px rgba(0,0,0,.6)}${X}.hero p#lema{font-weight:700;color:#e8e8ea}${X}.hero .tag{background:#26262a;color:#e8e8ea}
${X}main>h2{font-size:1.15rem;font-weight:900;color:#fff!important;font-family:Nunito,sans-serif;border-left:6px solid var(--q-ac);padding-left:10px}
${X}.chip{background:#26262a!important;border:0!important;color:#e8e8ea!important;font-weight:800}${X}.chip.on{background:var(--q-acm)!important;color:#fff!important}
${X}.grid{display:flex!important;overflow-x:auto;gap:12px!important;scroll-snap-type:x mandatory;margin:0 -14px;padding:0 14px 6px;scrollbar-width:none}${X}.grid::-webkit-scrollbar{display:none}
${X}.card{flex:0 0 152px;scroll-snap-align:start;background:#202024!important;border:0!important;border-radius:16px!important;box-shadow:none!important}
${X}.card img,${X}.card .emo{aspect-ratio:5/4!important;border:0!important}${X}.card .emo{background:#2b2b30!important;font-size:3.2rem!important}
${X}.card .b{padding:9px 10px 10px!important;gap:2px!important}${X}.card h3{font-size:.86rem!important;font-weight:800;color:#fff!important}${X}.card p{display:none!important}
${X}.card .price{font-size:1.05rem!important;color:#fff!important;margin:4px 0 0!important}${X}.card .bs{font-size:.68rem!important;color:#b9b9be!important;margin:0 0 6px!important}
${X}.card .btn{background:var(--q-acm)!important;color:#fff!important;border-radius:12px!important;padding:8px!important;font-size:.82rem!important;margin-top:auto}
${X}.sobre{background:#202024!important;box-shadow:none!important;border:0!important}${X}.sobre summary{background:#202024!important;color:#fff!important;box-shadow:none!important}
${X}#carro-bar{background:var(--q-acm)!important;color:#fff!important;box-shadow:0 8px 22px rgba(0,0,0,.45)!important}${X}#carro-bar .cb-n{background:#fff!important;color:var(--q-acm)!important}${X}#carro-bar .cb-t{color:#fff!important}
${X}#carro-bar:after{background:#fff;color:#141416}${X}footer{color:#8a8a90!important}
`;
  // 6 · Minimalista (crema, serifa, mucho aire)
  T.minimalista = `
html.pl-minimalista{--q-bg:var(--pl-fl,#faf8f4);--q-acm:var(--pl-cm,#9b2c1f)}
${X}{background:var(--q-bg)!important;color:#2a2622;font-family:Inter,sans-serif}
${X}#tasa-bar{background:transparent!important;color:#5d554d!important;border-bottom:1px solid #e6e0d6!important;box-shadow:none!important;font-weight:500!important}
${X}.hero{flex-direction:column!important;align-items:center!important;text-align:center!important;padding:54px 20px 0!important;gap:0!important}
${X}.hero .hero-fondo{order:5;flex:0 0 auto;width:100%;height:150px;border-radius:4px;margin-top:16px}
${X}.hero .hero-logo{width:66px!important;height:66px!important;border:1px solid #e3ddd3;background:#fff}
${X}.hero .hero-in{flex:none;width:100%;align-items:center}
${X}.hero h1{font-family:"Playfair Display",serif!important;font-weight:500!important;font-size:2rem!important;margin-top:10px;color:#2a2622!important}
${X}.hero p#lema{font-size:.76rem;letter-spacing:.14em;text-transform:uppercase;color:#7a7168}
${X}.hero .tag{background:transparent;color:#2f7a4a;font-weight:600;border-top:2px solid var(--q-acm);border-radius:0;padding-top:10px;margin-top:12px}
${X}#ap-bar{top:8px!important}${X}#ap-bar button{background:rgba(42,38,34,.75)!important}
${X}main{padding:10px 20px 28px}${X}main>h2{font-family:"Playfair Display",serif;font-style:italic;font-weight:500;font-size:1.4rem;color:#2a2622!important;text-transform:none;letter-spacing:0}
${X}.chips{gap:20px;justify-content:flex-start}${X}.chip{background:transparent!important;border:0!important;border-radius:0!important;padding:4px 0!important;color:#7a7168!important;text-transform:uppercase;letter-spacing:.12em;font-size:.76rem!important;font-weight:500}
${X}.chip.on{color:var(--q-acm)!important;border-bottom:1.5px solid var(--q-acm)!important}
${X}.grid{display:flex!important;flex-direction:column;gap:0!important}
${X}.card{flex-direction:row!important;align-items:flex-start;gap:14px;background:transparent!important;border:0!important;border-bottom:1px solid #e6e0d6!important;border-radius:0!important;box-shadow:none!important;padding:16px 0}
${X}.card img,${X}.card .emo{width:68px!important;height:68px!important;aspect-ratio:1!important;flex:none;border-radius:50%!important;border:0!important}${X}.card .emo{background:#efe9df!important;font-size:1.9rem!important}
${X}.card .badge.agot-b{position:absolute;left:0;top:10px;font-size:.6rem!important}
${X}.card .b{padding:0!important;gap:3px!important;flex:1;min-width:0;display:grid!important;grid-template-columns:1fr auto;column-gap:10px;align-items:center}
${X}.card h3{grid-column:1/-1;font-family:"Playfair Display",serif;font-weight:500!important;font-size:1.08rem!important;color:#2a2622!important}${X}.card p{grid-column:1/-1;font-size:.78rem!important;color:#7a7168!important}
${X}.card .price{grid-column:1;font-size:.98rem!important;font-weight:600!important;color:#2a2622!important;margin:6px 0 0!important}${X}.card .bs{grid-column:1;font-size:.72rem!important;color:#7a7168!important;margin:0!important;font-weight:400!important}
${X}.card .btn{grid-column:2;grid-row:3/5;width:auto!important;background:transparent!important;border:1px solid var(--q-acm)!important;color:var(--q-acm)!important;font-size:.72rem!important;letter-spacing:.1em;text-transform:uppercase;padding:8px 12px!important;border-radius:30px!important;margin:0!important;font-weight:600}
${X}.sobre{background:transparent!important;box-shadow:none!important;border:0!important;border-top:1px solid #e6e0d6!important;border-bottom:1px solid #e6e0d6!important;border-radius:0!important;color:#5d554d}
${X}.sobre summary{background:transparent!important;color:#2a2622!important;box-shadow:none!important;padding:16px 0!important}${X}.sobre .so-tx b{font-family:"Playfair Display",serif;font-weight:500}
${X}.sobre .info,${X}.sobre #pasos{color:#5d554d!important}
${X}#carro-bar{background:#2a2622!important;color:#fff!important;box-shadow:0 8px 22px rgba(0,0,0,.25)!important;border-radius:30px!important}${X}#carro-bar .cb-n{background:transparent!important;color:#fff!important}${X}#carro-bar .cb-t{color:#fff!important}
${X}#carro-bar:after{background:#fff;color:#2a2622;border-radius:30px}${X}footer{color:#7a7168!important}
`;
  // 7 · Comida rápida (amarilla, bordes negros, letras grandes)
  T.rapida = `
html.pl-rapida{--q-bg:var(--pl-fl,#ffd21f);--q-acm:var(--pl-cm,#b3161b)}
${X}{background:var(--q-bg)!important;color:#111;font-family:Poppins,sans-serif}
${X}#tasa-bar{background:#111!important;color:#ffd21f!important;border:0!important}
${X}.hero{padding:0 14px 6px!important;background:transparent!important}
${X}.hero:before{content:""!important;display:block!important;position:absolute;left:0;right:0;top:0;height:82px;background:var(--q-acm);border-bottom:5px solid #111;z-index:0}
${X}.hero .hero-fondo{order:5;margin-top:14px;height:150px;border:4px solid #111;border-radius:18px;box-shadow:5px 5px 0 #111}
${X}.hero .hero-logo{width:58px!important;height:58px!important;border:3px solid #111;box-shadow:3px 3px 0 #111;background:#fff;margin:12px 0 0}
${X}.hero .hero-in{margin-top:12px;color:#fff}${X}.hero h1{font-family:Anton,sans-serif!important;font-weight:400!important;font-size:1.7rem!important;text-transform:uppercase;letter-spacing:.02em!important;line-height:1!important;color:#fff!important}
${X}.hero p#lema{font-weight:700;font-size:.74rem}${X}.hero .tag{display:none!important}
${X}#ap-bar{top:98px!important;right:24px!important}${X}#ap-bar button{background:#111!important;color:#ffd21f!important}
${X}main>h2{font-family:Anton,sans-serif;font-weight:400;font-size:1.7rem;text-transform:uppercase;color:#111!important;letter-spacing:0;margin:16px 0 8px}
${X}.chip{font-family:Anton,sans-serif;font-weight:400;font-size:1rem!important;text-transform:uppercase;background:#fff!important;border:3px solid #111!important;color:#111!important;border-radius:14px!important;padding:6px 12px!important}${X}.chip.on{background:#111!important;color:#ffd21f!important}
${X}.grid{display:flex!important;flex-direction:column;gap:14px!important}
${X}.card{flex-direction:row!important;align-items:center;gap:12px;background:#fff!important;border:3px solid #111!important;border-radius:18px!important;box-shadow:5px 5px 0 #111!important;padding:12px}
${X}.card img,${X}.card .emo{width:96px!important;height:96px!important;aspect-ratio:1!important;flex:none;border-radius:14px!important;border:3px solid #111!important}${X}.card .emo{background:#fff3c4!important;font-size:2.8rem!important}
${X}.card .badge.agot-b{position:absolute;left:14px;top:14px;font-size:.6rem!important}
${X}.card .b{padding:0!important;gap:2px!important;flex:1;min-width:0}${X}.card h3{font-size:.95rem!important;font-weight:800;text-transform:uppercase;color:#111!important}${X}.card p{display:none!important}
${X}.card .price{font-family:Anton,sans-serif;font-weight:400!important;font-size:1.7rem!important;color:var(--q-acm)!important;margin:2px 0 0!important}${X}.card .bs{font-size:.72rem!important;font-weight:700!important;color:#444!important;margin:0!important}
${X}.card .btn{border:3px solid #111!important;background:var(--q-acm)!important;color:#fff!important;font-family:Anton,sans-serif;font-weight:400!important;font-size:1.1rem!important;text-transform:uppercase;padding:7px!important;border-radius:12px!important;box-shadow:3px 3px 0 #111!important;margin-top:8px}
${X}.sobre{background:#111!important;box-shadow:none!important;border:3px solid #111!important;border-radius:18px!important}${X}.sobre summary{background:#111!important;color:#ffd21f!important;box-shadow:none!important}
${X}#carro-bar{background:#111!important;color:#fff!important;border:3px solid #111!important;box-shadow:none!important}${X}#carro-bar .cb-n{background:#ffd21f!important;color:#111!important}${X}#carro-bar .cb-t{color:#fff!important}
${X}#carro-bar:after{background:#ffd21f;color:#111;font-family:Anton,sans-serif;font-weight:400;text-transform:uppercase;font-size:1.05rem}${X}footer{color:#111!important;opacity:.75}
`;
  // 8 · Tienda (blanca, cabecera oscura, buscador, precio grande y botón amarillo-naranja)
  T.tienda = `
html.pl-tienda{--q-hd:var(--pl-fd,#131a22);--q-hd2:#232f3e;--q-bg:#e9eded;--q-btn:#ffd814;--q-btn2:#ffa41c}
${X}{background:var(--q-bg)!important;color:#0f1111;font-family:Inter,"Segoe UI",Arial,sans-serif}
${X}#tasa-bar{background:var(--q-hd2)!important;color:#fff!important;border:0!important;box-shadow:none!important;font-weight:600!important;order:9}
${X}.hero{position:sticky!important;top:0!important;z-index:50!important;background:var(--q-hd)!important;color:#fff;padding:10px 12px 12px!important;box-shadow:0 2px 8px rgba(0,0,0,.25)!important}
${X}.hero .hero-fondo{display:none!important}
${X}.hero .hero-logo{width:42px!important;height:42px!important;border-radius:10px!important;background:#fff}
${X}.hero h1{font-size:1.08rem!important;font-weight:800;color:#fff!important}${X}.hero p#lema{font-size:.72rem;color:#d5dbdb}${X}.hero .tag{display:none!important}
${X}#ap-bar{position:static!important;flex-direction:column!important;align-items:stretch;gap:4px!important}${X}#ap-bar button{background:transparent!important;border:1px solid rgba(255,255,255,.35)!important;border-radius:8px!important;font-weight:600!important;padding:4px 8px!important}
${X}#pl-busca{background:#fff;border-radius:10px;overflow:hidden;box-shadow:0 0 0 3px var(--q-btn2) inset}
${X}#pl-busca input{flex:1;min-width:0;border:0;padding:12px 12px;font:500 1rem Inter,sans-serif;color:#0f1111;background:#fff;outline:0}
${X}#pl-busca span{flex:none;width:52px;display:flex;align-items:center;justify-content:center;background:var(--q-btn2);font-size:1.25rem}
${X}main{padding:10px 10px 28px}${X}main>h2{font-size:1.15rem;font-weight:800;color:#0f1111!important;font-family:Inter,sans-serif;margin:12px 2px 8px}
${X}.chip{background:#fff!important;border:1px solid #d5d9d9!important;color:#0f1111!important;border-radius:20px!important;font-weight:600;font-size:.85rem!important}${X}.chip.on{background:#0f1111!important;border-color:#0f1111!important;color:#fff!important}
${X}.grid{grid-template-columns:1fr 1fr!important;gap:8px!important}
${X}.card{background:#fff!important;border:0!important;border-radius:10px!important;box-shadow:0 1px 3px rgba(15,17,17,.12)!important}
${X}.card img,${X}.card .emo{aspect-ratio:1!important;border:0!important;background:#f7f8f8!important;object-fit:cover}${X}.card .emo{font-size:3.4rem!important}
${X}.card .b{padding:10px 10px 12px!important;gap:2px!important}${X}.card h3{font-size:.9rem!important;font-weight:500!important;line-height:1.3!important;color:#0f1111!important}${X}.card p{font-size:.74rem!important;color:#565959!important}
${X}.card .price{font-size:1.6rem!important;font-weight:700!important;color:#0f1111!important;margin:6px 0 0!important;letter-spacing:-.5px}${X}.card .bs{font-size:.74rem!important;color:#565959!important;margin:0 0 8px!important;font-weight:500!important}
${X}.card .btn{background:var(--q-btn)!important;color:#0f1111!important;border:1px solid #fcd200!important;border-radius:20px!important;padding:9px!important;font-size:.9rem!important;font-weight:600!important;margin-top:auto}
${X}.card .btn:active{background:#f7ca00!important}
${X}.card .badge.agot-b{font-size:.66rem!important}
${X}.sobre{background:#fff!important;box-shadow:0 1px 3px rgba(15,17,17,.12)!important;border:0!important;border-radius:10px!important;color:#0f1111}
${X}.sobre summary{background:#fff!important;color:#0f1111!important;box-shadow:none!important;border-radius:10px!important}
${X}.sobre .info,${X}.sobre #pasos{color:#0f1111!important}
${X}#carro-bar{background:var(--q-hd)!important;color:#fff!important;box-shadow:0 6px 20px rgba(0,0,0,.35)!important;border-radius:12px!important}${X}#carro-bar .cb-n{background:var(--q-btn2)!important;color:#0f1111!important}${X}#carro-bar .cb-t{color:#fff!important}
${X}#carro-bar:after{background:var(--q-btn);color:#0f1111;border-radius:20px}
${X}#pl-nada{color:#565959}${X}footer{color:#565959!important}
`;
  // 9 · Rápida roja (rojo y amarillo intensos, combos destacados, botones redondos enormes)
  T.roja = `
html.pl-roja{--q-rojo:#d71920;--q-rojo2:#a50f15;--q-ama:#ffc72c;--q-bg:var(--pl-fl,#fff8ec)}
${X}{background:var(--q-bg)!important;color:#27140c;font-family:Poppins,sans-serif}
${X}#tasa-bar{background:var(--q-rojo2)!important;color:#fff!important;border:0!important;box-shadow:none!important}
${X}.hero{background:var(--q-rojo)!important;color:#fff;padding:50px 14px 16px!important;border-radius:0 0 28px 28px!important}
${X}.hero .hero-fondo{order:5;margin-top:14px;height:170px;border-radius:22px;box-shadow:0 8px 20px rgba(0,0,0,.25)}
${X}.hero .hero-logo{width:64px!important;height:64px!important;border:4px solid var(--q-ama);background:#fff}
${X}.hero h1{font-family:Anton,sans-serif!important;font-weight:400!important;font-size:1.8rem!important;text-transform:uppercase;letter-spacing:.02em!important;line-height:1!important;color:#fff!important}
${X}.hero p#lema{font-weight:700;color:var(--q-ama);font-size:.82rem}${X}.hero .tag{background:var(--q-ama);color:#27140c}
${X}#ap-bar{top:8px!important;right:8px!important}${X}#ap-bar button{background:rgba(0,0,0,.6)!important}
${X}main{padding:6px 14px 28px}
${X}main>h2{font-family:Anton,sans-serif;font-weight:400;font-size:1.75rem;text-transform:uppercase;color:var(--q-rojo)!important;letter-spacing:0;margin:18px 0 10px}
${X}.chip{background:#fff!important;border:2px solid var(--q-rojo)!important;color:var(--q-rojo)!important;border-radius:999px!important;font-weight:800;padding:9px 18px!important;font-size:.92rem!important}${X}.chip.on{background:var(--q-rojo)!important;color:#fff!important}
${X}#pl-dest{margin:4px 0 6px}${X}#pl-dest h3.pl-t{font-family:Anton,sans-serif;font-weight:400;font-size:1.75rem;text-transform:uppercase;color:var(--q-rojo);margin:14px 0 10px;line-height:1}
${X}#pl-dest .pl-fila{display:flex;gap:12px;overflow-x:auto;scroll-snap-type:x mandatory;margin:0 -14px;padding:0 14px 8px;scrollbar-width:none}${X}#pl-dest .pl-fila::-webkit-scrollbar{display:none}
${X}.pl-combo{flex:0 0 86%;scroll-snap-align:start;background:var(--q-rojo);color:#fff;border-radius:26px;overflow:hidden;box-shadow:0 8px 20px rgba(165,15,21,.3);cursor:pointer;display:flex;flex-direction:column}
${X}.pl-combo .ft{aspect-ratio:16/10;background:#7d0b10 center/cover;display:flex;align-items:center;justify-content:center;font-size:4.5rem}
${X}.pl-combo .cb{padding:12px 16px 16px}${X}.pl-combo b{display:block;font-size:1.1rem;font-weight:800;line-height:1.2}
${X}.pl-combo .pr{display:flex;align-items:baseline;gap:8px;margin:6px 0 10px}${X}.pl-combo .pr span{font-family:Anton,sans-serif;font-size:2.1rem;color:var(--q-ama);line-height:1}${X}.pl-combo .pr small{font-size:.78rem;font-weight:600;opacity:.9}
${X}.pl-combo .go{display:block;text-align:center;background:var(--q-ama);color:#27140c;font-weight:800;font-size:1.15rem;padding:15px;border-radius:999px}
${X}.grid{grid-template-columns:1fr 1fr!important;gap:12px!important}
${X}.card{background:#fff!important;border:0!important;border-radius:22px!important;box-shadow:0 4px 14px rgba(120,40,10,.12)!important}
${X}.card img,${X}.card .emo{aspect-ratio:1!important;border:0!important}${X}.card .emo{background:#ffe9b8!important;font-size:3.6rem!important}
${X}.card .b{padding:10px 10px 12px!important;gap:2px!important}${X}.card h3{font-size:.95rem!important;font-weight:800;color:#27140c!important}${X}.card p{display:none!important}
${X}.card .price{font-family:Anton,sans-serif;font-weight:400!important;font-size:1.75rem!important;color:var(--q-rojo)!important;margin:4px 0 0!important;line-height:1.1}${X}.card .bs{font-size:.72rem!important;color:#6b5045!important;margin:0 0 8px!important;font-weight:600!important}
${X}.card .btn{background:var(--q-ama)!important;color:#27140c!important;border-radius:999px!important;padding:13px 8px!important;font-size:1rem!important;font-weight:800!important;margin-top:auto}
${X}.sobre{background:#fff!important;box-shadow:0 4px 14px rgba(120,40,10,.12)!important;border:0!important;border-radius:22px!important;color:#27140c}
${X}.sobre summary{background:var(--q-ama)!important;color:#27140c!important;box-shadow:none!important;border-radius:22px!important}${X}.sobre[open] summary{border-radius:22px 22px 0 0!important}
${X}.sobre .info,${X}.sobre #pasos{color:#27140c!important}
${X}#carro-bar{background:var(--q-rojo)!important;color:#fff!important;box-shadow:0 8px 22px rgba(165,15,21,.4)!important;border-radius:999px!important;height:64px!important}${X}#carro-bar .cb-n{background:var(--q-ama)!important;color:#27140c!important}${X}#carro-bar .cb-t{color:#fff!important}
${X}#carro-bar:after{background:var(--q-ama);color:#27140c;border-radius:999px;padding:11px 18px;font-size:1rem}${X}footer{color:#6b5045!important}
`;
  // 10 · Luxury (negro carbón y dorado fino, serifa, mucho espacio)
  T.luxury = `
html.pl-luxury{--q-bg:var(--pl-fd,#0f0f10);--q-oro:#c9a45c;--q-oro2:#e6cf9a;--q-tx:#ece6da}
${X}{background:var(--q-bg)!important;color:var(--q-tx);font-family:Montserrat,sans-serif;font-weight:400}
${X}#tasa-bar{background:transparent!important;color:var(--q-oro2)!important;border:0!important;border-bottom:1px solid rgba(201,164,92,.35)!important;box-shadow:none!important;font-weight:500!important;letter-spacing:.04em}
${X}.hero{flex-direction:column!important;align-items:center!important;text-align:center!important;padding:56px 24px 0!important;gap:0!important}
${X}.hero .hero-fondo{order:5;flex:0 0 auto;width:100%;height:190px;margin-top:28px;outline:1px solid var(--q-oro);outline-offset:6px}
${X}.hero .hero-logo{width:78px!important;height:78px!important;box-shadow:0 0 0 1px var(--q-oro),0 0 0 6px var(--q-bg),0 0 0 7px rgba(201,164,92,.5);background:#fff}
${X}.hero .hero-in{flex:none;width:100%;display:flex;flex-direction:column;align-items:center}${X}.hero .tag{order:3}
${X}.hero h1{font-family:"Cormorant Garamond",Georgia,serif!important;font-weight:500!important;font-size:2.35rem!important;line-height:1.05!important;margin-top:18px;color:var(--q-tx)!important;letter-spacing:.01em!important}
${X}.hero p#lema{font-size:.68rem;letter-spacing:.32em;text-transform:uppercase;color:var(--q-oro);margin-top:10px}
${X}.hero .tag{background:transparent;color:var(--q-tx);font-weight:500;font-size:.66rem;letter-spacing:.2em;text-transform:uppercase;border:1px solid rgba(201,164,92,.55);border-radius:0;padding:6px 12px;margin-top:16px}
${X}#ap-bar{top:8px!important;right:8px!important}${X}#ap-bar button{background:rgba(0,0,0,.5)!important;border:1px solid rgba(201,164,92,.45)!important;color:var(--q-oro2)!important;font-weight:500!important}
${X}main{padding:18px 24px 36px}
${X}main>h2{text-align:center;font-family:"Cormorant Garamond",serif;font-style:italic;font-weight:500;font-size:1.9rem;color:var(--q-tx)!important;letter-spacing:.02em;text-transform:none;margin:24px 0 6px}
${X}main>h2:after{display:block!important;content:"";width:64px;height:1px;background:var(--q-oro);margin:12px auto 0;border-radius:0}
${X}.chips{justify-content:flex-start;gap:22px;margin:18px 0 26px}${X}.chip{background:transparent!important;border:0!important;border-radius:0!important;padding:4px 0!important;color:rgba(236,230,218,.6)!important;text-transform:uppercase;letter-spacing:.22em;font-size:.7rem!important;font-weight:500}
${X}.chip.on{color:var(--q-oro)!important;border-bottom:1px solid var(--q-oro)!important}
${X}.grid{display:flex!important;flex-direction:column;gap:44px!important}
${X}.card{background:transparent!important;border:0!important;border-radius:0!important;box-shadow:none!important;text-align:center}
${X}.card img,${X}.card .emo{aspect-ratio:3/2!important;border:1px solid var(--q-oro)!important;padding:5px;background:transparent!important;border-radius:0!important;background-clip:content-box!important}
${X}.card .emo{font-size:3.6rem!important;background:#18181a!important}
${X}.card .badge.agot-b{background:#2a2a2a!important;color:var(--q-oro2)!important;border-radius:0!important;letter-spacing:.1em}
${X}.card .b{padding:18px 6px 0!important;gap:6px!important;align-items:center}
${X}.card h3{font-family:"Cormorant Garamond",serif;font-weight:600!important;font-size:1.55rem!important;line-height:1.15!important;color:var(--q-tx)!important;letter-spacing:.01em}
${X}.card p{font-family:"Cormorant Garamond",serif;font-style:italic;font-size:1.02rem!important;color:rgba(236,230,218,.7)!important;line-height:1.4!important;max-width:30ch}
${X}.card .price{font-family:"Cormorant Garamond",serif;font-size:1.6rem!important;font-weight:500!important;color:var(--q-oro)!important;margin:4px 0 0!important}
${X}.card .bs{font-size:.7rem!important;letter-spacing:.08em;color:rgba(236,230,218,.55)!important;font-weight:400!important;margin:0 0 10px!important}
${X}.card .btn{width:auto!important;min-width:180px;background:transparent!important;border:1px solid var(--q-oro)!important;color:var(--q-oro2)!important;font-size:.72rem!important;font-weight:500!important;letter-spacing:.28em;text-transform:uppercase;padding:13px 22px!important;border-radius:0!important}
${X}.sobre{background:transparent!important;box-shadow:none!important;border:0!important;border-top:1px solid rgba(201,164,92,.45)!important;border-bottom:1px solid rgba(201,164,92,.45)!important;border-radius:0!important;margin-top:48px!important}
${X}.sobre summary{background:transparent!important;color:var(--q-tx)!important;box-shadow:none!important;padding:20px 4px!important;border-radius:0!important}
${X}.sobre .so-tx b{font-family:"Cormorant Garamond",serif;font-weight:500;font-size:1.35rem!important;letter-spacing:.02em}${X}.sobre .so-tx small{color:rgba(236,230,218,.6)}
${X}#carro-bar{background:#0b0b0c!important;color:var(--q-tx)!important;border:1px solid var(--q-oro)!important;box-shadow:0 10px 30px rgba(0,0,0,.6)!important;border-radius:0!important}
${X}#carro-bar .cb-n{background:transparent!important;color:var(--q-oro)!important;font-size:1rem!important}${X}#carro-bar .cb-t{color:var(--q-tx)!important;font-weight:500!important}
${X}#carro-bar:after{background:var(--q-oro);color:#0b0b0c;border-radius:0;font-weight:600;letter-spacing:.14em;text-transform:uppercase;font-size:.72rem}
${X}footer{color:rgba(236,230,218,.45)!important;letter-spacing:.04em}
`;
  // Hojas (carrito, ficha del producto, «¿le agregas algo?»): siguen oscuras con texto blanco; solo toman el color de la plantilla.
  var HOJA = { fotos: "var(--q-bg)", lista: "#1c1c1e", cuadricula: "#1d1d1f", carrusel: "#1b1b1e", minimalista: "#2a2622", rapida: "#111", tienda: "var(--q-hd)", roja: "#a50f15", luxury: "#141415" }[id];
  var AC = { fotos: "#ffe9a8", lista: "#ffd23f", cuadricula: "#ffd23f", carrusel: "#ffd23f", minimalista: "#e8d9b5", rapida: "#ffd21f", tienda: "#ffa41c", roja: "#ffc72c", luxury: "#c9a45c" }[id];
  var HOJAS = `
${X}#carro .hoja,${X}#ficha .fi-hoja,${X}#extra{background:${HOJA}!important;border-color:${AC}!important}
${X}#carro .hoja{border-top:2px solid ${AC}!important}
`;
  var s = document.createElement("style"); s.id = "pl-estilo"; s.textContent = BASE + (T[id] || "") + HOJAS;
  document.head.appendChild(s);
  try { s.sheet._tema = 1; } catch (e) {}   // el «color de fondo» (config.js) no reescribe esta hoja; aquí ya se usa --pl-fd / --pl-fl

  // ---- piezas que agregan algunas plantillas ----
  function $(i) { return document.getElementById(i); }
  function esc(t) { return String(t).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
  function arranca() {
    if (!document.body.classList.contains("menu")) return;
    var g = $("grid"); if (!g) return;
    if (id === "tienda") {   // buscador destacado: filtra los productos de la lista que se ve
      var hero = document.querySelector("header.hero"), b = document.createElement("label"); b.id = "pl-busca";
      b.innerHTML = '<input type="search" id="pl-q" placeholder="Buscar en ' + esc((window.LC && LC.NOMBRE) || "el menú") + '" autocomplete="off" enterkeyhint="search" aria-label="Buscar"><span aria-hidden="true">🔍</span>';
      if (hero) hero.appendChild(b);
      var nada = document.createElement("div"); nada.id = "pl-nada"; nada.textContent = "No encontramos ese producto. Prueba con otra palabra."; g.after(nada);
      var q = $("pl-q"), filtra = function () {
        var t = q.value.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().trim(), vis = 0;
        g.querySelectorAll(".card").forEach(function (c) { var x = c.textContent.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase(), si = !t || x.indexOf(t) >= 0; c.style.display = si ? "" : "none"; if (si) vis++; });
        nada.style.display = t && !vis && g.children.length ? "block" : "none";
      };
      q.addEventListener("input", filtra); q.addEventListener("keydown", function (e) { if (e.key === "Enter") { q.blur(); var m = document.querySelector("main"); if (m) m.scrollIntoView({ behavior: "smooth" }); } });
      new MutationObserver(filtra).observe(g, { childList: true });
    }
    if (id === "roja") {   // combos destacados arriba de la lista (solo en «Todos»)
      var d = document.createElement("div"); d.id = "pl-dest"; var ch = $("chips"); if (ch) ch.after(d);
      var dest = function () {
        var P2 = []; try { P2 = (typeof productos !== "undefined" ? productos : []).filter(function (p) { return p.ok && !/adicional|extra/i.test(p.cat || "") && /combo/i.test((p.cat || "") + " " + p.nombre); }).slice(0, 6); } catch (e) {}
        var fil = (typeof filtro !== "undefined") ? filtro : "Todos";
        if (!P2.length || fil !== "Todos") { d.innerHTML = ""; return; }
        var bs = function (v) { try { return typeof bsDe === "function" ? bsDe(parseFloat(String(v).replace(",", ".")) || 0) : ""; } catch (e) { return ""; } };
        var cerr = false; try { cerr = typeof negCerrado === "function" && negCerrado(); } catch (e) {}
        d.innerHTML = '<h3 class="pl-t">🔥 Combos destacados</h3><div class="pl-fila">' + P2.map(function (p) {
          var foto = /^https?:|^data:image|\.(jpe?g|png|webp)(\?|$)/i.test(p.foto || "");
          return '<div class="pl-combo" data-k="' + esc(p.nombre) + '"><div class="ft"' + (foto ? ' style="background-image:url(\'' + esc(p.foto).replace(/'/g, "") + '\')"' : "") + '>' + (foto ? "" : esc(typeof icoCat === "function" ? icoCat(p) : "🍽️")) + '</div><div class="cb"><b>' + esc(p.nombre) + '</b><div class="pr"><span>$' + esc(p.precio) + '</span>' + (bs(p.precio) ? "<small>≈ " + esc(bs(p.precio)) + "</small>" : "") + '</div><span class="go">' + (cerr ? "👀 Ver" : "➕ Agregar") + '</span></div></div>';
        }).join("") + "</div>";
        d.querySelectorAll(".pl-combo").forEach(function (c) { c.onclick = function () { if (typeof abrirFicha === "function") abrirFicha(c.getAttribute("data-k")); }; });
      };
      new MutationObserver(dest).observe(g, { childList: true }); dest();
    }
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", arranca); else arranca();
})();
