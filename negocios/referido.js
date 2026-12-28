/* Burda de hambre · Referidos escondidos (v4, 2026-12-27)
   El cliente nunca escribe, ve ni sabe que hay un código. El referido llega escondido:
     - en la app Android "Burda de hambre" de cada afiliado (r/CODIGO/BurdaDeHambre.apk → general.html?app=1&ref=), o
     - en el enlace del afiliado (/r/?c=...) o en un ?ref= viejo (se guarda en lc_ref y se quita de la dirección).
   Con referido guardado y válido:
     - TODOS los pedidos (tipo "pedido") de CUALQUIER negocio de la vitrina llevan "Referido: CODIGO" al
       principio de la Nota (solo lo ven caja/cocina/panel; el cliente no ve la Nota del sistema).
     - Si el negocio está en el programa (ref_info + ref_validar), su Combo Estrella sale a precio especial,
       mostrado como una oferta normal (sin decir "para ti" ni nada de referidos).
   La comisión NO cambia: mt.ref_sync_todo solo crea venta si el pedido trae el Combo Estrella de un negocio
   del programa, y cuenta solo esos combos.
   Sin referido (o código inválido/desactivado): precio normal y nada en la nota. */
(function(){
  var Q=new URLSearchParams(location.search);
  if(Q.get("caja")=="1"||Q.get("kiosco")=="1"||Q.get("mesa")) return;
  var EMP=(window.LC&&LC.N)||"", INFO=null, NOTA_COD="";
  function limpio(c){ c=String(c||"").trim().toUpperCase().replace(/[^A-Z0-9]/g,""); return c.length>=4&&c.length<=12?c:""; }
  var deUrl=limpio(Q.get("ref"));
  if(Q.has("ref")){ try{ Q.delete("ref"); var qs=Q.toString(); history.replaceState(history.state,"",location.pathname+(qs?"?"+qs:"")+location.hash); }catch(e){} }
  if(deUrl){ try{ localStorage.setItem("lc_ref",deUrl); }catch(e){} }
  try{ sessionStorage.removeItem("bh_ref"); }catch(e){}   // el botón «Vitrina» no vuelve a poner ?ref= en la barra (lc_ref ya está guardado)
  var GUARDADO=deUrl; if(!GUARDADO){ try{ GUARDADO=limpio(localStorage.getItem("lc_ref")); }catch(e){} }
  if(!GUARDADO||!EMP) return;                       // sin referido: nada cambia, no aparece nada
  function rpc(fn,a){ return window.REF?REF.rpc(fn,a):Promise.reject(); }
  function dinero(n){ return "$"+Number(n).toFixed(2).replace(/\.00$/,""); }
  function prod(){ if(!INFO||typeof productos=="undefined") return null; var k=String(INFO.combo).trim().toLowerCase(); return productos.find(function(p){return String(p.nombre).trim().toLowerCase()==k;})||null; }
  function sync(){ var p=prod(); if(!p) return;
    if(p._normal==null) p._normal=p.precio;
    if(!p._refDesc){ p._refDesc=1; p.desc=(p.desc?p.desc+" · ":"")+"⭐ Oferta: "+dinero(INFO.precio_codigo)+(Number(p._normal)>Number(INFO.precio_codigo)?" (antes "+dinero(p._normal)+")":""); }
    p.precio=String(INFO.precio_codigo); }

  // 1) ¿El código sirve para la nota? (en todos los negocios, estén o no en el programa de combos)
  var HECHO=false, listoOk; var LISTO=new Promise(function(ok){ listoOk=ok; });
  function validar(){
    return rpc("ref_codigo_valido",{p_codigo:GUARDADO}).then(function(r){
      if(r&&typeof r.ok=="boolean"){ NOTA_COD=r.ok?limpio(r.codigo):""; return; }
      // La función nueva aún no existe en Supabase: se valida con ref_validar de este negocio
      return rpc("ref_validar",{p_empresa:EMP,p_codigo:GUARDADO}).then(function(v){
        if(v&&v.ok) NOTA_COD=limpio(v.codigo);
        else if(v&&/programa/i.test(String(v.error||""))) NOTA_COD=GUARDADO;   // negocio fuera del programa: no se puede validar aquí
      });
    }).catch(function(){ NOTA_COD=GUARDADO; }).then(function(){ HECHO=true; listoOk(); });
  }

  // 2) Pedido: "Referido: CODIGO" al PRINCIPIO de la nota (así el recorte a 290 nunca lo corta)
  var conNota=false;
  function engancharNota(){
    if(conNota) return; if(typeof enviarSistema!="function") return setTimeout(engancharNota,300);
    conNota=true; var es=enviarSistema;
    window.enviarSistema=function(q){ var yo=this, args=[].slice.call(arguments);
      if(!q||q.tipo!="pedido") return es.apply(yo,args);
      var espera=new Promise(function(ok){ setTimeout(ok,3000); });
      return Promise.race([LISTO,espera]).then(function(){
        try{ var C=HECHO?NOTA_COD:GUARDADO; if(C&&!/(^|·\s*)Referido:/.test(String(q.nota||""))){ var n=String(q.nota||""); args[0]=Object.assign({},q,{nota:"Referido: "+C+(n?" · "+n:"")}); } }catch(e){}
        return es.apply(yo,args); }); };
  }
  engancharNota();

  // 3) Precio especial del Combo Estrella (igual que antes; solo negocios del programa)
  function engancharPrecio(){
    if(typeof pintarCarro!="function") return setTimeout(engancharPrecio,300);
    var pc=pintarCarro; window.pintarCarro=function(){ try{ sync(); }catch(e){} return pc.apply(this,arguments); };
    setInterval(function(){ if(typeof productos!="undefined"&&productos.length){ var p=prod(); if(p&&!p._refDesc){ sync(); if(typeof pintar=="function") pintar(); try{ pintarCarro(); }catch(e){} } } },1000);
  }
  function arrancar(){
    validar();
    Promise.all([rpc("ref_info",{p_empresa:EMP}),rpc("ref_validar",{p_empresa:EMP,p_codigo:GUARDADO})]).then(function(r){
      if(r[0]&&r[0].ok&&r[1]&&r[1].ok){ INFO=r[0]; engancharPrecio(); }
    }).catch(function(){});
  }
  if(window.REF) arrancar(); else { var s=document.createElement("script"); s.src="../referidos/comun.js?v5"; s.onload=function(){ arrancar(); }; document.head.appendChild(s); }
})();
