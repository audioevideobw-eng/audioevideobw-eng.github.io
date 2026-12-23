package com.bwaudiovisual.bw;

import android.app.Activity;
import android.content.Intent;
import android.database.Cursor;
import android.net.Uri;
import android.provider.OpenableColumns;
import android.util.Base64;
import android.webkit.JavascriptInterface;
import java.io.File;
import java.io.FileOutputStream;
import java.io.InputStream;
import java.io.RandomAccessFile;

/* 23/12/2026 (dono: "o nosso sistema de PDF consegue servir de leitor de PDF padrão?"): o BW aparece no "Abrir com" e no "Compartilhar" de PDF.
   O arquivo que chega é copiado para a pasta temporária do app e a página do leitor (pdf.html, assets/pdf-ler.js) busca em pedaços pela
   BWAbrirNativo. Nada sai do aparelho. Tudo aqui é protegido: se algo falhar, o app abre normal, sem o PDF. */
public class BwAbrir {
    private static final long MAX = 80L * 1024 * 1024;
    private final Activity act;
    private File arquivo;
    private String nome = "";

    public BwAbrir(Activity a) { act = a; }

    /* Chamado pela MainActivity com o Intent de abertura. Devolve true quando há um PDF para ler. */
    public boolean receber(Intent it) {
        try {
            if (it == null) return false;
            String acao = it.getAction();
            Uri u = null;
            if (Intent.ACTION_VIEW.equals(acao)) u = it.getData();
            else if (Intent.ACTION_SEND.equals(acao)) u = it.getParcelableExtra(Intent.EXTRA_STREAM);
            if (u == null) return false;
            String n = "documento.pdf";
            long tam = -1;
            try (Cursor c = act.getContentResolver().query(u, null, null, null, null)) {
                if (c != null && c.moveToFirst()) {
                    int i = c.getColumnIndex(OpenableColumns.DISPLAY_NAME);
                    if (i >= 0 && c.getString(i) != null) n = c.getString(i);
                    int j = c.getColumnIndex(OpenableColumns.SIZE);
                    if (j >= 0 && !c.isNull(j)) tam = c.getLong(j);
                }
            } catch (Throwable e) { }
            if (tam > MAX) return false;
            File dest = new File(act.getCacheDir(), "bw-abrir.pdf");
            long total = 0;
            try (InputStream in = act.getContentResolver().openInputStream(u); FileOutputStream out = new FileOutputStream(dest)) {
                if (in == null) return false;
                byte[] b = new byte[65536];
                int k;
                while ((k = in.read(b)) > 0) { total += k; if (total > MAX) return false; out.write(b, 0, k); }
            }
            if (total < 5) return false;
            arquivo = dest;
            nome = n.replaceAll("[\\\\/:*?\"<>|\\p{Cntrl}]", "_");
            return true;
        } catch (Throwable e) { arquivo = null; return false; }
    }

    @JavascriptInterface
    public String nome() { return arquivo != null && arquivo.exists() ? nome : ""; }

    @JavascriptInterface
    public double tamanho() { try { return arquivo != null ? (double) arquivo.length() : 0; } catch (Throwable e) { return 0; } }

    /* Um pedaço do arquivo em base64 (a página pede de 1 MB em 1 MB). */
    @JavascriptInterface
    public String pedaco(double inicio, double quantos) {
        try {
            if (arquivo == null) return "";
            long ini = (long) inicio;
            int n = (int) Math.max(0, Math.min((long) quantos, Math.min(4L * 1024 * 1024, arquivo.length() - ini)));
            if (ini < 0 || n <= 0) return "";
            byte[] b = new byte[n];
            try (RandomAccessFile r = new RandomAccessFile(arquivo, "r")) { r.seek(ini); r.readFully(b); }
            return Base64.encodeToString(b, Base64.NO_WRAP);
        } catch (Throwable e) { return ""; }
    }

    @JavascriptInterface
    public void limpar() { try { if (arquivo != null) arquivo.delete(); } catch (Throwable e) { } arquivo = null; nome = ""; }
}
