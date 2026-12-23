package com.bwaudiovisual.bw;

import android.content.Intent;
import android.os.Bundle;
import android.view.View;
import android.webkit.WebSettings;
import android.webkit.WebView;
import androidx.activity.OnBackPressedCallback;
import com.getcapacitor.BridgeActivity;

/* BW para Android: abre a plataforma no ar; SEM rede, a BwClient entrega a cópia que vai dentro do app.
   24/11/2026 (dono: "rolagem e navegação muito bugadas"):
   - VOLTAR do Android: antes fechava o app inteiro (o Capacitor sem o plugin App não trata o voltar). Agora, na ordem:
     1) fecha o que estiver aberto na página (menu, folha, janela — BWAndroid.voltar() em assets/bw-android.js);
     2) volta para a página anterior; 3) na primeira página, o app vai para o fundo (não é morto, continua de onde parou).
   - ROLAGEM: sem o efeito de "esticar" a página nas pontas (Android 12+) e com a letra no tamanho do site (a fonte grande do
     sistema aumentava os textos e fazia a tela andar para o lado). */
public class MainActivity extends BridgeActivity {
    private BwFala fala;
    private BwCopia copia;
    private BwAbrir abrir;

    @Override
    public void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        getOnBackPressedDispatcher().addCallback(this, new OnBackPressedCallback(true) {
            @Override
            public void handleOnBackPressed() { voltar(); }
        });
    }

    @Override
    protected void load() {
        super.load();
        BwClient cliente = new BwClient(getBridge());
        getBridge().setWebViewClient(cliente);
        WebView wv = getBridge().getWebView();
        wv.setOverScrollMode(View.OVER_SCROLL_NEVER);
        WebSettings s = wv.getSettings();
        s.setTextZoom(100);
        /* 28/11/2026: voz do Android para o assistente (o WebView não tem speechSynthesis — BwFala.java). A interface só aparece na página
           carregada DEPOIS de registrada, por isso a primeira página é aberta de novo (antes isso só acontecia sem internet). */
        try { fala = new BwFala(this, wv); wv.addJavascriptInterface(fala, "BWFalaNativa"); } catch (Exception e) { fala = null; }
        /* 03/12/2026: cópia leve dos vídeos feita pelo Android (BwCopia.java), fora da página — o editor de vídeo não disputa o decodificador com o play. */
        try { copia = new BwCopia(this); wv.addJavascriptInterface(copia, "BWCopiaNativa"); } catch (Throwable e) { copia = null; }
        /* 04/12/2026: vídeo pronto direto na galeria (BwGaleria.java → Movies/Brightway). */
        try { wv.addJavascriptInterface(new BwGaleria(this), "BWGaleriaNativa"); } catch (Throwable e) { }
        /* 11/12/2026: cofre da sessão do login (BwCofre.java) — atualizar o app não pede login de novo. */
        try { wv.addJavascriptInterface(new BwCofre(this, wv), "BWCofreNativo"); } catch (Throwable e) { }
        /* 23/12/2026: gravador de tela nativo — a classe só existe na montagem "tela" (apk de teste); na versão da loja este passo não acha nada. */
        try { Object tl = Class.forName("com.bwaudiovisual.bw.BwTela").getConstructor(androidx.activity.ComponentActivity.class, WebView.class).newInstance(this, wv);
              wv.addJavascriptInterface(tl, "BWTelaNativa"); } catch (Throwable e) { }
        /* 23/12/2026: PDF aberto pelo "Abrir com" ou pelo "Compartilhar" (BwAbrir.java). O load() roda DENTRO do onCreate do Capacitor, por isso o Intent é lido aqui. */
        boolean chegou = false;
        try { if (abrir == null) abrir = new BwAbrir(this); wv.addJavascriptInterface(abrir, "BWAbrirNativo"); chegou = abrir.receber(getIntent()); } catch (Throwable e) { chegou = false; }
        final boolean pdf = chegou;
        wv.post(() -> { wv.stopLoading(); wv.loadUrl(pdf ? urlDoLeitor() : getBridge().getAppUrl()); });
    }

    /* o endereço do leitor de PDF, na mesma pasta da primeira página do app */
    private String urlDoLeitor() {
        String u = getBridge().getAppUrl();
        try { int i = u.lastIndexOf('/'); if (i > 8) return u.substring(0, i + 1) + "pdf.html#ler"; } catch (Throwable e) { }
        return u;
    }

    @Override
    protected void onNewIntent(Intent intent) {
        super.onNewIntent(intent);
        try {
            if (abrir == null || getBridge() == null) return;
            if (abrir.receber(intent)) { WebView wv = getBridge().getWebView(); if (wv != null) wv.post(() -> wv.loadUrl(urlDoLeitor())); }
        } catch (Throwable e) { }
    }

    @Override
    public void onDestroy() {
        if (fala != null) fala.desligar();
        if (copia != null) copia.desligar();
        super.onDestroy();
    }

    private void voltar() {
        WebView wv = getBridge() == null ? null : getBridge().getWebView();
        if (wv == null) { moveTaskToBack(true); return; }
        wv.evaluateJavascript("(function(){try{return window.BWAndroid&&BWAndroid.voltar?(BWAndroid.voltar()?'1':'0'):'0'}catch(e){return '0'}})()", v -> {
            if (v != null && v.contains("1")) return;
            if (wv.canGoBack()) wv.goBack();
            else moveTaskToBack(true);
        });
    }
}
