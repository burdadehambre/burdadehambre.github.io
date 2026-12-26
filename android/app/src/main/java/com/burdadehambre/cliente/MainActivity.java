package com.burdadehambre.cliente;

import android.net.Uri;
import android.os.Bundle;
import android.webkit.WebView;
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

        // Botón atrás de Android: si hay historial → atrás; en una tienda sin historial → a la vitrina; en la vitrina → salir.
        // Se registra después del plugin App (@capacitor/app), así este manejo tiene prioridad.
        getOnBackPressedDispatcher().addCallback(this, new OnBackPressedCallback(true) {
            @Override
            public void handleOnBackPressed() {
                manejarAtras();
            }
        });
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
