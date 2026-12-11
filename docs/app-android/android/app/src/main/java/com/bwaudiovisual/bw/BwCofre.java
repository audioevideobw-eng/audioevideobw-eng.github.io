package com.bwaudiovisual.bw;

import android.content.Context;
import android.content.SharedPreferences;
import android.net.Uri;
import android.os.Handler;
import android.os.Looper;
import android.webkit.JavascriptInterface;
import android.webkit.WebView;
import java.util.concurrent.CountDownLatch;
import java.util.concurrent.TimeUnit;

/* 11/12/2026 (dono: "tenho que logar toda hora" — "só quando atualiza"): COFRE DA SESSÃO.
   O login (Supabase) guarda a sessão no localStorage do WebView, que grava no disco com atraso. Ao atualizar o app o Android encerra o
   processo e a última chave de sessão (o servidor troca a chave de tempos em tempos) podia se perder; na volta o app mandava a chave velha,
   o servidor recusava e pedia login. Aqui a página guarda uma cópia da sessão em SharedPreferences com commit() (grava NA HORA).
   Só chaves "sb-" (as do login), só para páginas do próprio site (endereço da janela conferido), e nada sai do aparelho. */
public class BwCofre {
    private static final String[] SITES = {"audioevideobw-eng.github.io", "bwhubpro.com.br", "www.bwhubpro.com.br"};
    private final SharedPreferences prefs;
    private final WebView wv;
    private final Handler ui = new Handler(Looper.getMainLooper());

    public BwCofre(Context ctx, WebView wv) {
        this.prefs = ctx.getSharedPreferences("bw_cofre_sessao", Context.MODE_PRIVATE);
        this.wv = wv;
    }

    private boolean chaveOk(String k) { return k != null && k.startsWith("sb-") && k.length() < 200; }

    /* A interface roda fora da thread da tela: pergunta o endereço da janela à tela e espera no máximo 1 s. */
    private boolean doSite() {
        final String[] url = {null};
        final CountDownLatch fim = new CountDownLatch(1);
        ui.post(() -> { try { url[0] = wv.getUrl(); } catch (Throwable e) { } fim.countDown(); });
        try { fim.await(1, TimeUnit.SECONDS); } catch (InterruptedException e) { return false; }
        if (url[0] == null) return false;
        String host;
        try { host = Uri.parse(url[0]).getHost(); } catch (Throwable e) { return false; }
        if (host == null) return false;
        for (String s : SITES) if (s.equalsIgnoreCase(host)) return true;
        return false;
    }

    @JavascriptInterface
    public String ler(String k) {
        if (!chaveOk(k) || !doSite()) return "";
        String v = prefs.getString(k, null);
        return v == null ? "" : v;
    }

    @JavascriptInterface
    public boolean gravar(String k, String v) {
        if (!chaveOk(k) || v == null || v.length() > 200000 || !doSite()) return false;
        return prefs.edit().putString(k, v).commit();
    }

    @JavascriptInterface
    public boolean apagar(String k) {
        if (!chaveOk(k) || !doSite()) return false;
        return prefs.edit().remove(k).commit();
    }
}
