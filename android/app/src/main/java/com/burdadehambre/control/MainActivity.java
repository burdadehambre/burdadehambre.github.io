package com.burdadehambre.control;

import android.net.Uri;
import android.os.Bundle;
import android.webkit.WebView;
import androidx.activity.EdgeToEdge;
import androidx.activity.OnBackPressedCallback;
import com.getcapacitor.BridgeActivity;

public class MainActivity extends BridgeActivity {

    // Pantalla principal: negocios/pantallas.html (server.url del APK).
    private static final String INICIO = "https://burdadehambre.github.io/negocios/pantallas.html?app=1";

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        EdgeToEdge.enable(this);

        // Botón atrás de Android: en pantallas.html → salir; si hay historial → atrás; si no → volver a pantallas.html.
        // Se registra después del plugin App (@capacitor/app), así este manejo tiene prioridad.
        getOnBackPressedDispatcher().addCallback(this, new OnBackPressedCallback(true) {
            @Override
            public void handleOnBackPressed() {
                manejarAtras();
            }
        });
    }

    private boolean esInicioOSalida(String url) {
        if (url == null || url.isEmpty() || url.startsWith("about:")) return true;
        try {
            String p = Uri.parse(url).getPath();
            if (p == null) return true;
            return p.endsWith("/negocios/pantallas.html") || p.endsWith("/offline.html") || p.equals("/") || p.endsWith("/index.html") && !p.contains("/negocios/");
        } catch (Exception e) {
            return true;
        }
    }

    private String urlInicio() {
        String base = null;
        try {
            base = getBridge().getServerUrl();
        } catch (Exception e) {
            base = null;
        }
        if (base == null || !base.contains("/negocios/pantallas.html")) base = INICIO;
        return base;
    }

    private void manejarAtras() {
        WebView wv = (getBridge() != null) ? getBridge().getWebView() : null;
        if (wv == null) {
            finish();
            return;
        }
        String actual = wv.getUrl();
        if (esInicioOSalida(actual)) {
            finish();
        } else if (wv.canGoBack()) {
            wv.goBack();
        } else {
            wv.loadUrl(urlInicio());
        }
    }
}
