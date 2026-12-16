package com.mateusbalbino.mdbfit;

import android.os.Bundle;
import android.webkit.WebSettings;
import android.webkit.WebView;
import androidx.activity.EdgeToEdge;
import com.getcapacitor.BridgeActivity;

public class MainActivity extends BridgeActivity {

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        EdgeToEdge.enable(this);

        // O cache do WebView guardava os arquivos da versão antiga e
        // não limpava quando o app atualizava: os testadores ficavam
        // presos no código velho mesmo com a versão nova instalada.
        // Como os arquivos vêm do próprio pacote, cache HTTP aqui
        // só atrapalha.
        WebView webView = this.bridge.getWebView();
        if (webView != null) {
            webView.getSettings().setCacheMode(WebSettings.LOAD_NO_CACHE);
            webView.clearCache(true);
        }
    }
}
