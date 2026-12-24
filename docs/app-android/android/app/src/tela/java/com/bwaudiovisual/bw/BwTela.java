package com.bwaudiovisual.bw;

import android.Manifest;
import android.app.Activity;
import android.content.Context;
import android.content.Intent;
import android.content.pm.PackageManager;
import android.media.projection.MediaProjectionManager;
import android.os.Build;
import android.webkit.JavascriptInterface;
import android.webkit.WebView;
import androidx.activity.ComponentActivity;
import androidx.activity.result.ActivityResultLauncher;
import androidx.activity.result.contract.ActivityResultContracts;
import androidx.core.content.ContextCompat;
import java.lang.ref.WeakReference;
import java.util.ArrayList;

/**
 * GRAVADOR DE TELA do BW no Android (23/12/2026) — ponte da página (window.BWTelaNativa) com o serviço BwTelaServico.
 * A página pede iniciar(comMicrofone); o Android mostra a pergunta dele ("começar a gravar a tela?") e, com o sim, o serviço grava a
 * tela (e o microfone, se pedido) direto num vídeo MP4 da galeria (Movies/Minhas Gravações). Nada sai do aparelho.
 * A página fica sabendo pelo evento "bw-tela" (detail: {estado: gravando | pronto | erro | negado, nome, motivo}).
 * Precisa do Android 10+ (API 29). Só existe na montagem "tela" do app.
 */
public class BwTela {
    private static WeakReference<BwTela> atual = new WeakReference<>(null);
    private final ComponentActivity tela;
    private final WebView wv;
    private final ActivityResultLauncher<Intent> pedirTela;
    private final ActivityResultLauncher<String[]> pedirPermissoes;
    private boolean comMic = false;
    private int som = 0;   // 0 = sem som · 1 = microfone · 2 = som interno do aparelho (o que ele toca), sem microfone
    private int maior = 1920;   // lado maior do vídeo: 3840 (4K), 1920 (Full HD) ou 1280 (HD); nunca aumenta a tela

    public BwTela(ComponentActivity a, WebView w) {
        try { w.addJavascriptInterface(new BwCameraInfo(a), "BWCameraNativa"); } catch (Throwable e) { }
        tela = a; wv = w; atual = new WeakReference<>(this);
        pedirTela = a.registerForActivityResult(new ActivityResultContracts.StartActivityForResult(), r -> {
            if (r.getResultCode() != Activity.RESULT_OK || r.getData() == null) { avisar("negado", "", "tela"); return; }
            try {
                Intent i = new Intent(tela, BwTelaServico.class).setAction(BwTelaServico.INICIAR)
                    .putExtra("codigo", r.getResultCode()).putExtra("dados", r.getData()).putExtra("mic", comMic).putExtra("som", som).putExtra("maior", maior);
                ContextCompat.startForegroundService(tela, i);
            } catch (Throwable e) { avisar("erro", "", "servico"); }
        });
        pedirPermissoes = a.registerForActivityResult(new ActivityResultContracts.RequestMultiplePermissions(), r -> {
            if (som != 0 && ContextCompat.checkSelfPermission(tela, Manifest.permission.RECORD_AUDIO) != PackageManager.PERMISSION_GRANTED) { avisar("negado", "", "microfone"); return; }
            abrirPergunta();   // a notificação negada não impede: o Android mostra o ícone de gravação na barra do mesmo jeito
        });
    }

    @JavascriptInterface public int versao() { return 3; }
    @JavascriptInterface public boolean disponivel() { return Build.VERSION.SDK_INT >= 29; }
    @JavascriptInterface public boolean gravando() { return BwTelaServico.gravando; }

    @JavascriptInterface
    public void iniciarCom(final boolean microfone, final int ladoMaior) { maior = Math.max(640, Math.min(3840, ladoMaior)); iniciar(microfone); }

    /** modo do som: 0 sem som, 1 microfone, 2 som interno do aparelho (sem microfone). O Android pede a permissão de gravar áudio também para o som interno. */
    @JavascriptInterface
    public void iniciarSom(final int modo, final int ladoMaior) { maior = Math.max(640, Math.min(3840, ladoMaior)); comecar(modo == 2 ? 2 : modo == 1 ? 1 : 0); }

    @JavascriptInterface
    public void iniciar(final boolean microfone) { comecar(microfone ? 1 : 0); }

    private void comecar(final int modo) {
        final boolean microfone = modo != 0;
        tela.runOnUiThread(() -> {
            if (Build.VERSION.SDK_INT < 29) { avisar("erro", "", "antigo"); return; }
            if (BwTelaServico.gravando) { avisar("gravando", "", ""); return; }
            if (BwTelaServico.fechando) { avisar("erro", "", "ocupado"); return; }
            som = modo; comMic = modo == 1;
            ArrayList<String> falta = new ArrayList<>();
            if (microfone && ContextCompat.checkSelfPermission(tela, Manifest.permission.RECORD_AUDIO) != PackageManager.PERMISSION_GRANTED) falta.add(Manifest.permission.RECORD_AUDIO);
            if (Build.VERSION.SDK_INT >= 33 && ContextCompat.checkSelfPermission(tela, Manifest.permission.POST_NOTIFICATIONS) != PackageManager.PERMISSION_GRANTED) falta.add(Manifest.permission.POST_NOTIFICATIONS);
            try { if (falta.isEmpty()) abrirPergunta(); else pedirPermissoes.launch(falta.toArray(new String[0])); } catch (Throwable e) { avisar("erro", "", "permissao"); }
        });
    }

    @JavascriptInterface
    public void parar() {
        try { tela.startService(new Intent(tela, BwTelaServico.class).setAction(BwTelaServico.PARAR)); } catch (Throwable e) { }
    }

    private void abrirPergunta() {
        try {
            MediaProjectionManager m = (MediaProjectionManager) tela.getSystemService(Context.MEDIA_PROJECTION_SERVICE);
            pedirTela.launch(m.createScreenCaptureIntent());
        } catch (Throwable e) { avisar("erro", "", "pergunta"); }
    }

    /* chamado pelo serviço (qualquer thread) e por aqui: conta para a página o que aconteceu */
    static void avisar(String estado, String nome, String motivo) {
        BwTela b = atual.get(); if (b == null || b.wv == null) return;
        final String js = "try{window.dispatchEvent(new CustomEvent('bw-tela',{detail:{estado:'" + limpo(estado) + "',nome:'" + limpo(nome) + "',motivo:'" + limpo(motivo) + "'}}))}catch(e){}";
        b.wv.post(() -> { try { b.wv.evaluateJavascript(js, null); } catch (Throwable e) { } });
    }
    private static String limpo(String s) { return s == null ? "" : s.replaceAll("[^A-Za-z0-9 ._-]", ""); }
}
