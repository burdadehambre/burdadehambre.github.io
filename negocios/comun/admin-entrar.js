/* Burda de hambre · Control: entrar con correo y clave (Supabase Auth). 2027-01-01.
   Uso: <script src=".../admin-entrar.js?v1"></script> y luego ADM.puerta(function(){ ...cargar... }).
   Mientras hay sesión, REF.rpc manda el token del administrador y la base lo reconoce por su correo. */
(function(){
  var URL="https://bqyznlqpengcsvniuybq.supabase.co";
  var ANON="eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImJxeXpubHFwZW5nY3N2bml1eWJxIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTc5ODg3OTksImV4cCI6MjExMzU2NDc5OX0.1cwD3gYEA_TCXRdnBSYpWissMZRL0Ashd54pu6laN5c";
  var CLAVE_PAG="https://burdadehambre.github.io/negocios/clave-admin.html";
  var K="bdh_adm";
  function lee(){ try{ return JSON.parse(localStorage.getItem(K)||"null"); }catch(e){ return null; } }
  function guarda(s){ try{ if(s) localStorage.setItem(K,JSON.stringify(s)); else localStorage.removeItem(K); }catch(e){} }
  function deToken(r){ if(!r||!r.access_token) return null; return {at:r.access_token, rt:r.refresh_token, exp:Date.now()+((r.expires_in||3600)-60)*1000, email:(r.user&&r.user.email)||""}; }
  function auth(ruta,cuerpo,tok,metodo){
    return fetch(URL+"/auth/v1/"+ruta,{method:metodo||"POST",headers:{"apikey":ANON,"Authorization":"Bearer "+(tok||ANON),"Content-Type":"application/json"},body:JSON.stringify(cuerpo||{})})
      .then(function(r){ return r.json().catch(function(){return {};}).then(function(j){ if(!r.ok) throw new Error(trad(j)); return j; }); });
  }
  function trad(j){ var m=String((j&&(j.error_description||j.msg||j.message||j.error))||"Error");
    if(/invalid login/i.test(m)) return "Correo o clave incorrectos";
    if(/not confirmed/i.test(m)) return "Confirma tu correo con el enlace que te llegó";
    if(/rate limit|too many|seconds/i.test(m)) return "Espera un momento antes de pedir otro correo";
    if(/password should be/i.test(m)) return "La clave debe tener al menos 6 caracteres";
    return m; }
  function token(){
    var s=lee(); if(!s) return Promise.resolve(null);
    if(Date.now()<s.exp) return Promise.resolve(s.at);
    return auth("token?grant_type=refresh_token",{refresh_token:s.rt}).then(function(r){ var n=deToken(r); n.email=n.email||s.email; guarda(n); return n.at; })
      .catch(function(){ guarda(null); return null; });
  }
  var ADM=window.ADM={URL:URL,ANON:ANON,token:token,lee:lee,guarda:guarda,deToken:deToken,auth:auth,
    salir:function(){ var s=lee(); if(s) auth("logout",{},s.at).catch(function(){}); guarda(null); location.reload(); },
    rpc:function(fn,args){ return token().then(function(t){ return fetch(URL+"/rest/v1/rpc/"+fn,{method:"POST",headers:{"apikey":ANON,"Authorization":"Bearer "+(t||ANON),"Content-Type":"application/json"},body:JSON.stringify(args||{})}).then(function(r){return r.json();}); }); }
  };
  if(window.REF) window.REF.rpc=ADM.rpc;

  var css=".adm-f{position:fixed;inset:0;z-index:9999;background:#0b0b0c;display:flex;align-items:center;justify-content:center;padding:20px;font-family:Montserrat,system-ui,sans-serif;color:#ece6da}"+
    ".adm-c{width:100%;max-width:360px}.adm-c h2{font-family:'Cormorant Garamond',Georgia,serif;font-size:2rem;margin:0 0 4px;color:#e6cf9a}"+
    ".adm-c p{margin:0 0 14px;color:rgba(236,230,218,.62);font-size:.88rem}.adm-c label{display:block;font-size:.8rem;margin:10px 0 4px;color:rgba(236,230,218,.8)}"+
    ".adm-c input{width:100%;box-sizing:border-box;padding:12px;border-radius:10px;border:1px solid rgba(201,164,92,.4);background:#15151a;color:#fff;font-size:1rem}"+
    ".adm-c button{width:100%;margin-top:14px;padding:12px;border:0;border-radius:10px;background:#c9a45c;color:#111;font-weight:600;font-size:1rem}"+
    ".adm-c .l{background:none;color:#e6cf9a;text-decoration:underline;font-weight:500;font-size:.9rem}.adm-m{min-height:1.2em;margin-top:10px;font-size:.88rem;color:#e6cf9a}"+
    ".adm-s{position:fixed;right:10px;bottom:10px;z-index:9998;background:#15151a;color:#e6cf9a;border:1px solid rgba(201,164,92,.4);border-radius:20px;padding:6px 12px;font-size:.75rem;font-family:system-ui,sans-serif}";
  function caja(){
    var st=document.createElement("style"); st.textContent=css; document.head.appendChild(st);
    var f=document.createElement("div"); f.className="adm-f";
    f.innerHTML='<form class="adm-c"><h2>Control</h2><p>Burda de hambre · solo administradores</p>'+
      '<label>Correo</label><input id="adm-e" type="email" autocomplete="email" required>'+
      '<label>Clave</label><input id="adm-c" type="password" autocomplete="current-password">'+
      '<button id="adm-b">Entrar</button><button type="button" class="l" id="adm-o">Crear u olvidé mi clave</button><div class="adm-m" id="adm-m"></div></form>';
    document.body.appendChild(f);
    return f;
  }
  function etiqueta(email){
    var b=document.createElement("button"); b.className="adm-s"; b.textContent="Salir ("+email+")"; b.onclick=ADM.salir; document.body.appendChild(b);
  }
  ADM.puerta=function(listo){
    function comprobar(){ return ADM.rpc("adm_soy",{}).then(function(r){ return r&&r.ok&&r.admin?r.email:null; }).catch(function(){ return null; }); }
    function abrir(){
      var f=caja(), m=function(t){ f.querySelector("#adm-m").textContent=t; };
      var s=lee(); if(s&&s.email) f.querySelector("#adm-e").value=s.email;
      f.querySelector("form").onsubmit=function(e){ e.preventDefault(); var em=f.querySelector("#adm-e").value.trim().toLowerCase(), cl=f.querySelector("#adm-c").value;
        if(!cl){ m("Escribe tu clave, o toca «Crear u olvidé mi clave»"); return; }
        m("Entrando…");
        auth("token?grant_type=password",{email:em,password:cl}).then(function(r){ guarda(deToken(r)); return comprobar(); })
          .then(function(ok){ if(!ok){ guarda(null); m("Ese correo no es administrador"); return; } f.remove(); etiqueta(ok); listo(ok); })
          .catch(function(x){ m(x.message); });
      };
      f.querySelector("#adm-o").onclick=function(){ var em=f.querySelector("#adm-e").value.trim().toLowerCase();
        if(!em){ m("Escribe tu correo primero"); return; } m("Enviando…");
        auth("otp?redirect_to="+encodeURIComponent(CLAVE_PAG+"?vuelve="+encodeURIComponent(location.href.split("#")[0])),{email:em,create_user:true})
          .then(function(){ m("Listo. Revisa tu correo (también Spam) y toca el enlace para crear tu clave."); })
          .catch(function(x){ m(x.message); });
      };
    }
    if(!lee()){ abrir(); return; }
    comprobar().then(function(ok){ if(ok){ etiqueta(ok); listo(ok); } else { guarda(null); abrir(); } });
  };
})();
