/* Burda de hambre · Referidos sin código (2026-12-25)
   El cliente nunca escribe ni ve un código. El referido llega escondido:
     - en la app Android "Burda de hambre" (APK de cada referido → /app/ guarda lc_ref), o
     - en el enlace del referido (/r/?c=...) o en un ?ref= viejo (se guarda y se quita de la dirección).
   Si hay referido guardado y es válido para este negocio: el Combo Estrella sale a precio especial
   (precio_codigo) sin preguntar nada, y el pedido lleva "Referido: CODIGO" en la Nota (solo si incluye
   el Combo Estrella; el % del afiliado cuenta solo en ese combo).
   Sin referido (o si no es válido): precio normal y no se muestra nada. */
(function(){
  var Q=new URLSearchParams(location.search);
  if(Q.get("caja")=="1"||Q.get("kiosco")=="1"||Q.get("mesa")) return;
  var EMP=(window.LC&&LC.N)||"", INFO=null, COD="";
  function limpio(c){ c=String(c||"").trim().toUpperCase().replace(/[^A-Z0-9]/g,""); return c.length>=4&&c.length<=12?c:""; }
  var deUrl=limpio(Q.get("ref"));
  if(deUrl){ try{ localStorage.setItem("lc_ref",deUrl); }catch(e){}
    try{ Q.delete("ref"); var qs=Q.toString(); history.replaceState(history.state,"",location.pathname+(qs?"?"+qs:"")+location.hash); }catch(e){} }
  var GUARDADO=deUrl; if(!GUARDADO){ try{ GUARDADO=limpio(localStorage.getItem("lc_ref")); }catch(e){} }
  if(!GUARDADO||!EMP) return;                       // sin referido: nada cambia, no aparece nada
  function rpc(fn,a){ return window.REF?REF.rpc(fn,a):Promise.reject(); }
  function dinero(n){ return "$"+Number(n).toFixed(2).replace(/\.00$/,""); }
  function prod(){ if(!INFO||typeof productos=="undefined") return null; var k=String(INFO.combo).trim().toLowerCase(); return productos.find(function(p){return String(p.nombre).trim().toLowerCase()==k;})||null; }
  function sync(){ var p=prod(); if(!p) return;
    if(p._normal==null) p._normal=p.precio;
    if(!p._refDesc){ p._refDesc=1; p.desc=(p.desc?p.desc+" · ":"")+"⭐ Precio especial para ti: "+dinero(INFO.precio_codigo)+(Number(p._normal)>Number(INFO.precio_codigo)?" (normal "+dinero(p._normal)+")":""); }
    p.precio=String(INFO.precio_codigo); }
  function enganchar(){
    if(typeof pintarCarro!="function"||typeof enviarSistema!="function") return setTimeout(enganchar,300);
    var pc=pintarCarro; window.pintarCarro=function(){ try{ sync(); }catch(e){} return pc.apply(this,arguments); };
    var es=enviarSistema; window.enviarSistema=function(q){
      try{ var p=prod(); if(COD&&p&&String(q.pedido||"").toLowerCase().indexOf(String(p.nombre).toLowerCase())>=0) q.nota=(q.nota?String(q.nota).slice(0,276)+" · ":"")+"Referido: "+COD; }catch(e){}
      return es.apply(this,arguments); };
    setInterval(function(){ if(typeof productos!="undefined"&&productos.length){ var p=prod(); if(p&&!p._refDesc){ sync(); if(typeof pintar=="function") pintar(); try{ pintarCarro(); }catch(e){} } } },1000);
  }
  function arrancar(){
    Promise.all([rpc("ref_info",{p_empresa:EMP}),rpc("ref_validar",{p_empresa:EMP,p_codigo:GUARDADO})]).then(function(r){
      if(r[0]&&r[0].ok&&r[1]&&r[1].ok){ INFO=r[0]; COD=r[1].codigo; enganchar(); }
    }).catch(function(){});
  }
  if(window.REF) arrancar(); else { var s=document.createElement("script"); s.src="../referidos/comun.js?v5"; s.onload=arrancar; document.head.appendChild(s); }
})();
