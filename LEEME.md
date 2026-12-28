# Burda de hambre (app Android de clientes)

App Capacitor 9 (com.burdadehambre.cliente) que abre https://burdadehambre.github.io/negocios/general.html?app=1
= la vitrina general con todos los negocios; con `&ref=CODIGO` guarda el referido en localStorage lc_ref.

- El código del referido NO se compila: va escrito dentro del APK en
  `assets/capacitor.config.json` (server.url con `&ref=CODIGO`) y en `assets/public/ref.txt`.
  El APK base lleva los dos vacíos. Cada APK de referido se hace parcheando esos dos archivos,
  realineando y volviendo a firmar (script `hacer-apk-referido.py`, también en el workflow
  programado de la rama main).
- Este workflow construye el APK release SIN firmar (artefacto `cliente-sin-firmar`).
  La firma se hace aparte con la llave de Burda de hambre (no está en este repositorio).
- Cambios de textos y lógica: se editan las páginas web; la app las carga en vivo.
- v5: ícono = logo pin «B» (negocios/logo-b.svg), fondo #0B0B0C. Al abrir: logo animado ~1 s
  (res/drawable/logo_burda.xml vector + logo_burda_animado.xml AVD + res/animator/splash_*.xml;
  MainActivity.mostrarLogoAnimado: capa negra con el AVD, luego se desvanece hacia la vitrina).
- v6: en la apertura (y solo allí) aparece «Burda de Hambre» bajo el logo, dorado (Playfair Display 600 convertido a
  trazos: res/drawable/logo_nombre.xml; logo_nombre_inicio.xml = mismo al 35 % para la pantalla fija splash_ventana.xml).
  MainActivity.mostrarLogoAnimado lo hace pasar de 35 % a 100 % y subir 8dp (80 ms + 520 ms); ancho ≤ pantalla − 40dp.
  versionCode fijo 6 en el workflow (VCODE).
