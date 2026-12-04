package com.bwaudiovisual.bw;

import android.app.Activity;
import android.media.MediaMetadataRetriever;
import android.net.Uri;
import android.os.Handler;
import android.os.Looper;
import android.util.Base64;
import android.webkit.JavascriptInterface;
import androidx.annotation.OptIn;
import androidx.media3.common.Effect;
import androidx.media3.common.MediaItem;
import androidx.media3.common.MimeTypes;
import androidx.media3.common.audio.AudioProcessor;
import androidx.media3.common.util.UnstableApi;
import androidx.media3.effect.Presentation;
import androidx.media3.transformer.Composition;
import androidx.media3.transformer.DefaultEncoderFactory;
import androidx.media3.transformer.EditedMediaItem;
import androidx.media3.transformer.Effects;
import androidx.media3.transformer.ExportException;
import androidx.media3.transformer.ExportResult;
import androidx.media3.transformer.ProgressHolder;
import androidx.media3.transformer.Transformer;
import androidx.media3.transformer.VideoEncoderSettings;
import com.google.common.collect.ImmutableList;
import java.io.File;
import java.io.FileOutputStream;
import java.io.RandomAccessFile;
import java.security.SecureRandom;
import org.json.JSONObject;

/* CÓPIA LEVE NATIVA (03/12/2026, decisão do dono: "a tendência é ser app nativo no celular… construir para o App APK").
   No navegador a cópia leve (proxy) é feita tocando o take num <video> e disputa o decodificador com o play — travava a edição.
   Aqui ela é feita pelo próprio Android (androidx.media3 Transformer: decodificador e codificador do aparelho, fora da página), como os
   editores nativos: a página manda o arquivo em pedaços, o app devolve um MP4 H.264 pequeno. Nada sai do aparelho (tudo no cache do app,
   apagado no fim). A página fala por window.BWCopiaNativa (assets/bw-proxy.js); os ids são criados aqui e só aceitam letras/números. */
@OptIn(markerClass = UnstableApi.class)
public class BwCopia {
    private final Activity act;
    private final Handler ui = new Handler(Looper.getMainLooper());
    private final File pasta;
    private final SecureRandom rnd = new SecureRandom();

    private volatile String idAtual = "";
    private volatile String estado = "nada";   // nada | recebendo | fazendo | pronto | erro
    private volatile String erro = "";
    private volatile int pct = 0, ow = 0, oh = 0;
    private volatile boolean som = false;
    private Transformer tr;
    private FileOutputStream entrada;

    public BwCopia(Activity a) {
        act = a;
        pasta = new File(a.getCacheDir(), "bwcopia");
        try { pasta.mkdirs(); File[] fs = pasta.listFiles(); if (fs != null) for (File f : fs) f.delete(); } catch (Exception e) { }
    }

    private static boolean idOk(String id) { return id != null && id.matches("[a-f0-9]{16}"); }
    private File src(String id) { return new File(pasta, id + ".src"); }
    private File out(String id) { return new File(pasta, id + ".mp4"); }

    @JavascriptInterface
    public int versao() { return 1; }

    /** Começa um trabalho novo (um por vez). Devolve o id, ou "" se outro está em andamento. */
    @JavascriptInterface
    public synchronized String novo() {
        if (estado.equals("recebendo") || estado.equals("fazendo")) return "";
        byte[] b = new byte[8]; rnd.nextBytes(b);
        StringBuilder s = new StringBuilder(); for (byte x : b) s.append(String.format("%02x", x));
        idAtual = s.toString(); estado = "recebendo"; erro = ""; pct = 0; ow = 0; oh = 0; som = false;
        try { entrada = new FileOutputStream(src(idAtual), false); } catch (Exception e) { estado = "erro"; erro = "não deu para guardar o arquivo: " + e.getMessage(); return ""; }
        return idAtual;
    }

    /** Recebe um pedaço do arquivo (base64). */
    @JavascriptInterface
    public synchronized boolean pedaco(String id, String b64) {
        if (!idOk(id) || !id.equals(idAtual) || !estado.equals("recebendo") || entrada == null) return false;
        try { entrada.write(Base64.decode(b64, Base64.DEFAULT)); return true; }
        catch (Exception e) { estado = "erro"; erro = "sem espaço para guardar o arquivo (" + e.getMessage() + ")"; return false; }
    }

    /** Arquivo inteiro recebido: faz a cópia com o lado menor = curto (ex.: 720). */
    @JavascriptInterface
    public synchronized void fazer(String id, int curto) {
        if (!idOk(id) || !id.equals(idAtual) || !estado.equals("recebendo")) return;
        try { if (entrada != null) entrada.close(); } catch (Exception e) { } entrada = null;
        estado = "fazendo"; pct = 0;
        final int lado = Math.max(240, Math.min(1080, curto));
        ui.post(() -> comecar(id, lado));
    }

    private void comecar(final String id, int lado) {
        try {
            int w = 0, h = 0, rot = 0; boolean temSom = false;
            MediaMetadataRetriever r = new MediaMetadataRetriever();
            try {
                r.setDataSource(src(id).getAbsolutePath());
                w = num(r.extractMetadata(MediaMetadataRetriever.METADATA_KEY_VIDEO_WIDTH));
                h = num(r.extractMetadata(MediaMetadataRetriever.METADATA_KEY_VIDEO_HEIGHT));
                rot = num(r.extractMetadata(MediaMetadataRetriever.METADATA_KEY_VIDEO_ROTATION));
                temSom = "yes".equals(r.extractMetadata(MediaMetadataRetriever.METADATA_KEY_HAS_AUDIO));
            } finally { try { r.release(); } catch (Exception e) { } }
            if (w <= 0 || h <= 0) throw new Exception("o Android não abriu este vídeo");
            if (rot == 90 || rot == 270) { int t = w; w = h; h = t; }
            double esc = Math.min(1.0, (double) lado / Math.min(w, h));
            int aw = Math.max(2, (int) Math.round(w * esc / 2.0) * 2), ah = Math.max(2, (int) Math.round(h * esc / 2.0) * 2);
            ow = aw; oh = ah; som = temSom;
            int taxa = (int) Math.max(1_200_000L, Math.min(8_000_000L, (long) aw * ah * 45 / 10));

            EditedMediaItem item = new EditedMediaItem.Builder(MediaItem.fromUri(Uri.fromFile(src(id))))
                .setEffects(new Effects(ImmutableList.<AudioProcessor>of(), ImmutableList.<Effect>of(Presentation.createForHeight(ah))))
                .build();
            tr = new Transformer.Builder(act)
                .setVideoMimeType(MimeTypes.VIDEO_H264)
                .setAudioMimeType(MimeTypes.AUDIO_AAC)
                .setEncoderFactory(new DefaultEncoderFactory.Builder(act)
                    .setRequestedVideoEncoderSettings(new VideoEncoderSettings.Builder().setBitrate(taxa).setiFrameIntervalSeconds(0.5f).build())
                    .build())
                .addListener(new Transformer.Listener() {
                    @Override public void onCompleted(Composition c, ExportResult res) { if (id.equals(idAtual)) { pct = 100; estado = "pronto"; } tr = null; src(id).delete(); }
                    @Override public void onError(Composition c, ExportResult res, ExportException e) {
                        if (id.equals(idAtual)) { estado = "erro"; erro = e.getErrorCodeName() + (e.getMessage() != null ? " · " + e.getMessage() : ""); }
                        tr = null; src(id).delete(); out(id).delete();
                    }
                })
                .build();
            out(id).delete();
            tr.start(item, out(id).getAbsolutePath());
            ui.postDelayed(new Runnable() {
                @Override public void run() {
                    if (tr == null || !id.equals(idAtual) || !estado.equals("fazendo")) return;
                    try { ProgressHolder ph = new ProgressHolder(); if (tr.getProgress(ph) == Transformer.PROGRESS_STATE_AVAILABLE) pct = Math.max(pct, Math.min(99, ph.progress)); } catch (Exception e) { }
                    ui.postDelayed(this, 300);
                }
            }, 300);
        } catch (Throwable e) {
            estado = "erro"; erro = String.valueOf(e.getMessage() != null ? e.getMessage() : e); tr = null;
            try { src(id).delete(); out(id).delete(); } catch (Exception x) { }
        }
    }

    private static int num(String s) { try { return Integer.parseInt(s); } catch (Exception e) { return 0; } }

    /** Como está: {"e":"fazendo","pct":40,"erro":"","bytes":0,"w":720,"h":1280,"som":true} */
    @JavascriptInterface
    public String estado(String id) {
        try {
            JSONObject j = new JSONObject();
            boolean meu = idOk(id) && id.equals(idAtual);
            j.put("e", meu ? estado : "nada"); j.put("pct", meu ? pct : 0); j.put("erro", meu ? erro : "");
            j.put("bytes", meu && estado.equals("pronto") ? out(id).length() : 0);
            j.put("w", ow); j.put("h", oh); j.put("som", som);
            return j.toString();
        } catch (Exception e) { return "{\"e\":\"erro\",\"erro\":\"estado\"}"; }
    }

    /** Lê um pedaço do resultado (base64). */
    @JavascriptInterface
    public String ler(String id, double pos, int n) {
        if (!idOk(id) || !id.equals(idAtual) || !estado.equals("pronto")) return "";
        try (RandomAccessFile f = new RandomAccessFile(out(id), "r")) {
            long p = (long) pos; if (p < 0 || p >= f.length()) return "";
            byte[] b = new byte[(int) Math.min(Math.max(1, Math.min(n, 4 * 1024 * 1024)), f.length() - p)];
            f.seek(p); f.readFully(b);
            return Base64.encodeToString(b, Base64.NO_WRAP);
        } catch (Exception e) { return ""; }
    }

    /** Cancela ou termina: apaga os arquivos do trabalho. */
    @JavascriptInterface
    public synchronized void limpar(final String id) {
        if (!idOk(id)) return;
        if (id.equals(idAtual)) {
            try { if (entrada != null) entrada.close(); } catch (Exception e) { } entrada = null;
            estado = "nada"; idAtual = "";
            ui.post(() -> { try { if (tr != null) tr.cancel(); } catch (Exception e) { } tr = null; src(id).delete(); out(id).delete(); });
        } else { src(id).delete(); out(id).delete(); }
    }

    public void desligar() { try { if (tr != null) tr.cancel(); } catch (Exception e) { } tr = null; }
}
