package com.burdadehambre.cliente;

import android.graphics.drawable.Animatable;
import android.graphics.drawable.Drawable;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.view.Gravity;
import android.view.View;
import android.view.ViewGroup;
import android.view.animation.AccelerateDecelerateInterpolator;
import android.view.animation.DecelerateInterpolator;
import android.webkit.WebView;
import android.widget.FrameLayout;
import android.widget.ImageView;
import androidx.activity.EdgeToEdge;
import androidx.activity.OnBackPressedCallback;
import com.getcapacitor.BridgeActivity;

public class MainActivity extends BridgeActivity {

    // Vitrina general (negocios/general.html). Se toma de server.url del APK: ya trae ?app=1 y, en los APK de referidos, &ref=CODIGO.
    private static final String VITRINA_BASE = "https://burdadehambre.github.io/negocios/general.html?app=1";

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        EdgeToEdge.enable(this);

        // Logo animado al abrir (~1 s): Android 12+ quita su splash al instante (mismo logo estático = primer cuadro)
        // y sigue la animación propia; en Android 8-11 el fondo de arranque ya es ese mismo cuadro.
        if (Build.VERSION.SDK_INT >= 31) {
            try {
                getSplashScreen().setOnExitAnimationListener(v -> v.remove());
            } catch (Exception e) {
                // sin splash del sistema
            }
        }
        if (savedInstanceState == null) mostrarLogoAnimado();

        // Botón atrás de Android: si hay historial → atrás; en una tienda sin historial → a la vitrina; en la vitrina → salir.
        // Se registra después del plugin App (@capacitor/app), así este manejo tiene prioridad.
        getOnBackPressedDispatcher().addCallback(this, new OnBackPressedCallback(true) {
            @Override
            public void handleOnBackPressed() {
                manejarAtras();
            }
        });
    }

    private static final long LOGO_MS = 720;   // animación del logo (halo dorado + aro + escala suave)
    private static final long SALIDA_MS = 300; // desvanecido hacia la vitrina
    // Nombre «Burda de Hambre» bajo el logo (solo en esta apertura): 270dp × 26.6dp, centro NOMBRE_DY dp bajo el centro
    // (igual que splash_ventana.xml); entra de 35 % a 100 % y sube 8dp mientras el logo se anima.
    private static final float NOMBRE_DY = 132f, NOMBRE_SUBE = 8f;
    private static final long NOMBRE_ESPERA_MS = 80, NOMBRE_MS = 520;

    private void mostrarLogoAnimado() {
        try {
            final ViewGroup decor = (ViewGroup) getWindow().getDecorView();
            final FrameLayout capa = new FrameLayout(this);
            capa.setBackgroundColor(0xFF0B0B0C);
            capa.setClickable(true);
            capa.setImportantForAccessibility(View.IMPORTANT_FOR_ACCESSIBILITY_NO_HIDE_DESCENDANTS);
            final ImageView logo = new ImageView(this);
            logo.setImageResource(R.drawable.logo_burda_animado);
            logo.setScaleType(ImageView.ScaleType.FIT_CENTER);
            int lado = Math.round(288 * getResources().getDisplayMetrics().density);
            capa.addView(logo, new FrameLayout.LayoutParams(lado, lado, Gravity.CENTER));
            final float dp = getResources().getDisplayMetrics().density;
            final ImageView nombre = new ImageView(this);
            nombre.setImageResource(R.drawable.logo_nombre);
            nombre.setScaleType(ImageView.ScaleType.FIT_CENTER);
            int anchoPantalla = getResources().getDisplayMetrics().widthPixels;
            int anchoNombre = Math.min(Math.round(270 * dp), anchoPantalla - Math.round(40 * dp)); // nunca se corta
            int altoNombre = Math.round(anchoNombre * 26.6f / 270f);
            capa.addView(nombre, new FrameLayout.LayoutParams(anchoNombre, altoNombre, Gravity.CENTER));
            nombre.setTranslationY((NOMBRE_DY + NOMBRE_SUBE) * dp);
            nombre.setAlpha(0.35f);
            decor.addView(capa, new ViewGroup.LayoutParams(ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.MATCH_PARENT));
            capa.post(() -> {
                Drawable d = logo.getDrawable();
                if (d instanceof Animatable) ((Animatable) d).start();
                nombre.animate().alpha(1f).translationY(NOMBRE_DY * dp)
                    .setStartDelay(NOMBRE_ESPERA_MS).setDuration(NOMBRE_MS)
                    .setInterpolator(new DecelerateInterpolator(1.6f)).start();
                capa.postDelayed(() -> {
                    logo.animate().scaleX(1.06f).scaleY(1.06f).setDuration(SALIDA_MS).start();
                    capa.animate().alpha(0f).setDuration(SALIDA_MS)
                        .setInterpolator(new AccelerateDecelerateInterpolator())
                        .withEndAction(() -> decor.removeView(capa)).start();
                }, LOGO_MS);
            });
        } catch (Exception e) {
            // si algo falla, se abre directo la vitrina
        }
    }

    private boolean esVitrinaOSalida(String url) {
        if (url == null || url.isEmpty() || url.startsWith("about:")) return true;
        try {
            String p = Uri.parse(url).getPath();
            if (p == null) return true;
            return p.endsWith("/negocios/general.html") || p.endsWith("/offline.html") || p.equals("/") || p.endsWith("/index.html") && !p.contains("/negocios/");
        } catch (Exception e) {
            return true;
        }
    }

    private String urlVitrina(String actual) {
        String base = null;
        try {
            base = getBridge().getServerUrl();
        } catch (Exception e) {
            base = null;
        }
        if (base == null || !base.contains("/negocios/general.html")) base = VITRINA_BASE;
        if (!base.contains("app=1")) base += (base.contains("?") ? "&" : "?") + "app=1";
        if (!base.contains("ref=") && actual != null) {
            try {
                String ref = Uri.parse(actual).getQueryParameter("ref");
                if (ref != null) {
                    ref = ref.toUpperCase().replaceAll("[^A-Z0-9]", "");
                    if (ref.length() > 12) ref = ref.substring(0, 12);
                    if (!ref.isEmpty()) base += "&ref=" + ref;
                }
            } catch (Exception e) {
                // sin ref
            }
        }
        return base;
    }

    private void manejarAtras() {
        WebView wv = (getBridge() != null) ? getBridge().getWebView() : null;
        if (wv == null) {
            finish();
            return;
        }
        String actual = wv.getUrl();
        if (esVitrinaOSalida(actual)) {
            finish();
        } else if (wv.canGoBack()) {
            wv.goBack();
        } else {
            wv.loadUrl(urlVitrina(actual));
        }
    }
}
