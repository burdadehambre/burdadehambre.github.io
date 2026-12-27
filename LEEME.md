# Burda Control (app Android privada del dueño)

App Capacitor 9 (com.burdadehambre.control, «Burda Control») que abre
https://burdadehambre.github.io/negocios/pantallas.html?app=1 (todas las pantallas: negocios, referidos, paneles).
No reemplaza la app de clientes (com.burdadehambre.cliente): paquete distinto.

- Workflow .github/workflows/apk-control.yml construye el APK release SIN firmar (artefacto `control-sin-firmar`, versionCode fijo en build.gradle).
- Se firma aparte con la llave de Burda de hambre (no está en este repositorio).
- Botón atrás: en pantallas.html u offline → sale; si hay historial → atrás; si no → vuelve a pantallas.html?app=1.
- La app carga la página en vivo: los cambios de pantallas.html llegan sin reinstalar.
