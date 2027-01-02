/* Burda de hambre · Actualizar y Compartir la app desde la vitrina general (2027-01-02).
   Compartir manda la app Burda de hambre; si el cliente entró por un referido (lc_ref), el enlace es el de ese referido. */
(function(){
var $=function(i){return document.getElementById(i);};
var ENL="",TXT="";
function enlace(){ var REF=(function(){ try{ var c=String(localStorage.getItem("lc_ref")||"").toUpperCase().replace(/[^A-Z0-9]/g,""); return c.length>=4&&c.length<=12?c:""; }catch(e){ return ""; } })();
ENL="https://burdadehambre.github.io/r/?"+(REF?"c="+REF+"&":"")+"p=3";
TXT="🍔 ¿Tienes hambre? Descarga la app Burda de hambre y pide comida rica a domicilio: "+ENL;
}
var st=document.createElement("style"); st.textContent="#ap-v{position:fixed;inset:0;z-index:10050;background:rgba(0,0,0,.7);display:flex;align-items:center;justify-content:center;padding:16px}"+
"#ap-v .c{background:#fff;color:#222;border-radius:20px;max-width:380px;width:100%;padding:20px;text-align:center;max-height:92vh;overflow:auto;font-family:inherit}"+
"#ap-v h3{margin:0 0 4px;color:#8e1b12}#ap-v p{margin:4px 0 12px;font-size:.9rem;color:#555}#ap-v canvas{width:220px;height:auto;border-radius:12px}"+
"#ap-v .b{display:block;width:100%;margin-top:8px;padding:13px;border:0;border-radius:12px;font:inherit;font-weight:800;font-size:1rem;color:#fff;background:#8e1b12;text-decoration:none;box-sizing:border-box;cursor:pointer}"+
"#ap-v .wa{background:#1fa855}#ap-v .gr{background:#444}#ap-v .x{background:none;color:#777;font-weight:600}";
document.head.appendChild(st);
function ven(h){ var v=document.createElement("div"); v.id="ap-v"; v.innerHTML='<div class="c">'+h+'<button class="b x" data-c>Cerrar</button></div>'; v.onclick=function(e){ if(e.target===v||e.target.dataset.c!=null) v.remove(); }; document.body.appendChild(v); return v; }
function qrCanvas(){ var q=qrcode(0,"H"); q.addData(ENL); q.make(); var n=q.getModuleCount(), es=10, m=4, W=(n+m*2)*es;
  var c=document.createElement("canvas"); c.width=W; c.height=W+150; var x=c.getContext("2d");
  x.fillStyle="#fff"; x.fillRect(0,0,c.width,c.height); x.fillStyle="#111";
  for(var r=0;r<n;r++) for(var k=0;k<n;k++) if(q.isDark(r,k)) x.fillRect((k+m)*es,(r+m)*es,es,es);
  x.fillStyle="#8e1b12"; x.font="bold 46px sans-serif"; x.textAlign="center"; x.fillText("Burda de hambre",W/2,W+60); x.fillStyle="#444"; x.font="30px sans-serif"; x.fillText("Escanea y pide desde tu teléfono",W/2,W+110);
  return new Promise(function(ok){ var im=new Image(); im.onload=function(){ var s=W*0.24, p=(W-s)/2; x.fillStyle="#fff"; x.beginPath(); x.arc(W/2,W/2,s/2+10,0,7); x.fill(); x.drawImage(im,p,p,s,s); ok(c); }; im.onerror=function(){ ok(c); }; im.src="logo-b.png"; }); }
window.bhActualizar=function(){ try{ caches&&caches.keys().then(function(k){ k.forEach(function(n){ caches.delete(n); }); }); }catch(e){}
  var u=new URL(location.href); u.searchParams.set("v",Date.now()); location.replace(u.toString()); };
window.bhCompartir=function(){ enlace();
  var v=ven('<h3>Comparte la app</h3><p>Que tus amigos escaneen el código o les mandas el enlace.</p><div id="ap-qr">Creando código…</div>'+
   '<a class="b wa" href="https://wa.me/?text='+encodeURIComponent(TXT)+'" target="_blank" rel="noopener">WhatsApp</a>'+
   '<button class="b" id="ap-otr">Instagram, TikTok y otras</button><button class="b gr" id="ap-dq">⬇️ Descargar el código QR</button><button class="b gr" id="ap-cp">📋 Copiar enlace</button>');
  qrCanvas().then(function(c){ var q=v.querySelector("#ap-qr"); q.innerHTML=""; q.appendChild(c);
    v.querySelector("#ap-dq").onclick=function(){ var a=document.createElement("a"); a.href=c.toDataURL("image/png"); a.download="burda-de-hambre-qr.png"; document.body.appendChild(a); a.click(); a.remove(); };
    v.querySelector("#ap-otr").onclick=function(){ c.toBlob(function(b){ try{ var f=new File([b],"burda-de-hambre-qr.png",{type:"image/png"});
      if(navigator.canShare&&navigator.canShare({files:[f]})) navigator.share({files:[f],title:"Burda de hambre",text:TXT}).catch(function(){});
      else if(navigator.share) navigator.share({title:"Burda de hambre",text:TXT,url:ENL}).catch(function(){});
      else v.querySelector("#ap-dq").click(); }catch(e){} },"image/png"); }; });
  v.querySelector("#ap-cp").onclick=function(e){ (navigator.clipboard?navigator.clipboard.writeText(ENL):Promise.reject()).then(function(){ e.target.textContent="✅ Enlace copiado"; }).catch(function(){ prompt("Copia el enlace:",ENL); }); };
};
})();
