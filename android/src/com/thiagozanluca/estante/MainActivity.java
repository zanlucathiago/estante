package com.thiagozanluca.estante;

import android.app.Activity;
import android.os.Bundle;
import android.view.KeyEvent;
import android.view.WindowManager;
import android.webkit.WebSettings;
import android.webkit.WebView;

/** Mostra o app web que vai embutido no APK; nada vem da internet. */
public class MainActivity extends Activity {
    private WebView pagina;

    @Override
    protected void onCreate(Bundle estadoSalvo) {
        super.onCreate(estadoSalvo);
        // A tela não pode apagar no meio de um canto.
        getWindow().addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
        pagina = new WebView(this);
        configurar(pagina.getSettings());
        setContentView(pagina);
        if (estadoSalvo == null || pagina.restoreState(estadoSalvo) == null) {
            pagina.loadUrl("file:///android_asset/index.html");
        }
    }

    private static void configurar(WebSettings ajustes) {
        ajustes.setJavaScriptEnabled(true);
        ajustes.setDomStorageEnabled(true); // guarda tom, letra e instrumento escolhidos
        ajustes.setAllowFileAccess(true);
        ajustes.setMediaPlaybackRequiresUserGesture(false);
        ajustes.setUserAgentString(ajustes.getUserAgentString() + " EstanteAndroid");
        ajustes.setTextZoom(100); // o app já tem A+ e A−; a fonte do sistema não deve dobrar o tamanho
    }

    @Override
    protected void onSaveInstanceState(Bundle estado) {
        super.onSaveInstanceState(estado);
        pagina.saveState(estado);
    }

    /** Pedais Bluetooth chegam como teclas; o botão Voltar navega dentro do app. */
    @Override
    public boolean onKeyDown(int tecla, KeyEvent evento) {
        if (tecla == KeyEvent.KEYCODE_BACK && pagina.canGoBack()) {
            pagina.goBack();
            return true;
        }
        return super.onKeyDown(tecla, evento);
    }
}
