package com.bwaudiovisual.bw;

import android.app.Activity;
import android.content.ContentResolver;
import android.content.ContentValues;
import android.net.Uri;
import android.os.Build;
import android.os.Environment;
import android.provider.MediaStore;
import android.util.Base64;
import android.webkit.JavascriptInterface;
import java.io.File;
import java.io.FileInputStream;
import java.io.FileOutputStream;
import java.io.InputStream;
import java.io.OutputStream;
import java.security.SecureRandom;

/**
 * 04/12/2026 (dono: "ao finalizar o render, o arquivo ir direto para a galeria"): grava o vídeo/áudio pronto na GALERIA do Android
 * (MediaStore: Movies/Brightway ou Music/Brightway). A página manda o arquivo em pedaços (base64) e chama salvar().
 * 26/12/2026 (dono: o mesmo no editor de fotos): image/jpeg, image/png e image/webp vão para Pictures/Brightway.
 * Android 10+ (API 29) não precisa de permissão para criar arquivo próprio no MediaStore; nos mais antigos devolve "erro:antigo"
 * e a página continua com o compartilhar de sempre. O temporário fica no cache do app e é apagado no fim.
 */
public class BwGaleria {
    private final Activity act;
    private final File pasta;
    private final SecureRandom rnd = new SecureRandom();
    private String idAtual = "";
    private FileOutputStream entrada;

    public BwGaleria(Activity a) {
        act = a;
        pasta = new File(a.getCacheDir(), "bwgaleria");
        pasta.mkdirs();
        File[] velhos = pasta.listFiles(); if (velhos != null) for (File f : velhos) f.delete();
    }

    private boolean idOk(String id) { return id != null && id.matches("[0-9a-f]{16}"); }
    private File tmp(String id) { return new File(pasta, id + ".tmp"); }

    @JavascriptInterface
    public int versao() { return 2; }   /* 2 (26/12/2026) = também grava FOTO */

    /** Começa um arquivo novo. Devolve o id, ou "" se não deu. */
    @JavascriptInterface
    public synchronized String novo() {
        try { if (entrada != null) entrada.close(); } catch (Exception e) { }
        if (idOk(idAtual)) tmp(idAtual).delete();
        byte[] b = new byte[8]; rnd.nextBytes(b);
        StringBuilder s = new StringBuilder(); for (byte x : b) s.append(String.format("%02x", x));
        idAtual = s.toString();
        try { entrada = new FileOutputStream(tmp(idAtual), false); } catch (Exception e) { entrada = null; idAtual = ""; return ""; }
        return idAtual;
    }

    @JavascriptInterface
    public synchronized boolean pedaco(String id, String b64) {
        if (!idOk(id) || !id.equals(idAtual) || entrada == null) return false;
        try { entrada.write(Base64.decode(b64, Base64.DEFAULT)); return true; } catch (Exception e) { return false; }
    }

    /** Arquivo inteiro recebido: grava na galeria. Devolve "ok:<pasta>" ou "erro:<motivo>". */
    @JavascriptInterface
    public synchronized String salvar(String id, String nome, String tipo) {
        if (!idOk(id) || !id.equals(idAtual)) return "erro:id";
        try { if (entrada != null) entrada.close(); } catch (Exception e) { }
        entrada = null;
        File f = tmp(id);
        if (Build.VERSION.SDK_INT < 29) { f.delete(); idAtual = ""; return "erro:antigo"; }
        String n = (nome == null ? "" : nome).replaceAll("[\\\\/:*?\"<>|]+", "-").trim();
        boolean foto = tipo != null && tipo.matches("image/(jpeg|png|webp)");
        if (n.isEmpty()) n = foto ? "foto-brightway." + (tipo.endsWith("jpeg") ? "jpg" : tipo.substring(6)) : "video-brightway.mp4";
        if (n.length() > 120) n = n.substring(n.length() - 120);
        boolean audio = tipo != null && tipo.startsWith("audio/");
        String mime = foto ? tipo : tipo != null && tipo.matches("(video|audio)/[a-z0-9.+-]+") ? tipo : "video/mp4";
        String rel = (foto ? Environment.DIRECTORY_PICTURES : audio ? Environment.DIRECTORY_MUSIC : Environment.DIRECTORY_MOVIES) + "/Brightway";
        ContentResolver cr = act.getContentResolver();
        Uri destino = null;
        try {
            ContentValues v = new ContentValues();
            v.put(MediaStore.MediaColumns.DISPLAY_NAME, n);
            v.put(MediaStore.MediaColumns.MIME_TYPE, mime);
            v.put(MediaStore.MediaColumns.RELATIVE_PATH, rel);
            v.put(MediaStore.MediaColumns.IS_PENDING, 1);
            Uri col = foto ? MediaStore.Images.Media.getContentUri(MediaStore.VOLUME_EXTERNAL_PRIMARY)
                    : audio ? MediaStore.Audio.Media.getContentUri(MediaStore.VOLUME_EXTERNAL_PRIMARY)
                            : MediaStore.Video.Media.getContentUri(MediaStore.VOLUME_EXTERNAL_PRIMARY);
            destino = cr.insert(col, v);
            if (destino == null) return "erro:a galeria recusou o arquivo";
            try (InputStream in = new FileInputStream(f); OutputStream out = cr.openOutputStream(destino)) {
                if (out == null) throw new Exception("sem acesso de escrita");
                byte[] buf = new byte[1 << 16]; int k;
                while ((k = in.read(buf)) > 0) out.write(buf, 0, k);
            }
            ContentValues fim = new ContentValues();
            fim.put(MediaStore.MediaColumns.IS_PENDING, 0);
            cr.update(destino, fim, null, null);
            return "ok:" + rel;
        } catch (Exception e) {
            try { if (destino != null) cr.delete(destino, null, null); } catch (Exception x) { }
            return "erro:" + e.getMessage();
        } finally { f.delete(); idAtual = ""; }
    }
}
