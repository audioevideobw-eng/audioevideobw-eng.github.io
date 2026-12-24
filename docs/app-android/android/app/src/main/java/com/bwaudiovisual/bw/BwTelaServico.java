package com.bwaudiovisual.bw;

import android.app.Notification;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.app.Service;
import android.content.ContentValues;
import android.content.Context;
import android.content.Intent;
import android.content.pm.ServiceInfo;
import android.hardware.display.DisplayManager;
import android.annotation.SuppressLint;
import android.hardware.display.VirtualDisplay;
import android.media.AudioAttributes;
import android.media.AudioFormat;
import android.media.AudioPlaybackCaptureConfiguration;
import android.media.AudioRecord;
import android.media.MediaCodec;
import android.media.MediaCodecInfo;
import android.media.MediaExtractor;
import android.media.MediaFormat;
import android.media.MediaMuxer;
import android.media.MediaRecorder;
import android.media.projection.MediaProjection;
import android.media.projection.MediaProjectionManager;
import android.net.Uri;
import android.os.Build;
import android.os.Environment;
import android.os.Handler;
import android.os.IBinder;
import android.os.Looper;
import android.os.ParcelFileDescriptor;
import android.provider.MediaStore;
import android.util.DisplayMetrics;
import android.view.WindowManager;
import java.io.File;
import java.io.FileDescriptor;
import java.nio.ByteBuffer;
import java.text.SimpleDateFormat;
import java.util.Date;
import java.util.Locale;

/**
 * Serviço em primeiro plano que grava a tela (23/12/2026). Enquanto grava, fica o aviso "BW está gravando a tela" com o botão PARAR.
 * O vídeo vai direto para a galeria (Movies/Minhas Gravações/gravacao-AAAA-MM-DD-HHMM.mp4), H.264 + AAC (microfone, se pedido).
 * SOM INTERNO (23/12 noite, dono: "sem mic ligado mas com a mídia interna que tocar do próprio aparelho"): som = 2 grava o que o aparelho TOCA, sem microfone.
 * O Android só entrega esse som à parte (captura de reprodução, Android 10+), então: a imagem vai para um arquivo provisório, o som é codificado em AAC em outro,
 * e no PARAR os dois são juntados (sem recomprimir) no MP4 da galeria. Apps que proíbem a captura (filmes com proteção, alguns de música) saem em silêncio.
 */
public class BwTelaServico extends Service {
    static final String INICIAR = "com.bwaudiovisual.bw.TELA_INICIAR", PARAR = "com.bwaudiovisual.bw.TELA_PARAR";
    private static final String CANAL = "bw_tela";
    private static final int AVISO = 2312;
    static volatile boolean gravando = false, fechando = false;
    private boolean interno = false;
    private volatile boolean somOn = false, somOk = false;
    private Thread somThread;
    private File tmpV, tmpA;

    private MediaProjection projecao;
    private VirtualDisplay espelho;
    private MediaRecorder gravador;
    private ParcelFileDescriptor arquivo;
    private Uri destino;
    private String nome = "";
    private final Handler principal = new Handler(Looper.getMainLooper());

    @Override public IBinder onBind(Intent i) { return null; }

    @Override
    public int onStartCommand(Intent i, int flags, int id) {
        String acao = i == null ? null : i.getAction();
        if (PARAR.equals(acao)) { terminar(true, ""); return START_NOT_STICKY; }
        if (!INICIAR.equals(acao) || Build.VERSION.SDK_INT < 29) { stopSelf(); return START_NOT_STICKY; }
        if (gravando || fechando) return START_NOT_STICKY;
        int som = i.getIntExtra("som", i.getBooleanExtra("mic", false) ? 1 : 0);
        boolean mic = som == 1; interno = som == 2;
        try {
            int tipo = ServiceInfo.FOREGROUND_SERVICE_TYPE_MEDIA_PROJECTION;
            if (mic && Build.VERSION.SDK_INT >= 30) tipo |= ServiceInfo.FOREGROUND_SERVICE_TYPE_MICROPHONE;
            startForeground(AVISO, aviso(), tipo);   // ANTES de pegar a tela (o Android 10+ exige)
            comecar(i.getIntExtra("codigo", 0), (Intent) i.getParcelableExtra("dados"), mic, i.getIntExtra("maior", 1920));
        } catch (Throwable e) { terminar(false, "inicio"); }
        return START_NOT_STICKY;
    }

    private void comecar(int codigo, Intent dados, boolean mic, int limite) throws Exception {
        MediaProjectionManager m = (MediaProjectionManager) getSystemService(Context.MEDIA_PROJECTION_SERVICE);
        projecao = m.getMediaProjection(codigo, dados);
        if (projecao == null) throw new IllegalStateException("sem tela");
        // o Android 14+ exige o retorno registrado antes do espelho; é também por aqui que chega o "parar" da barra do sistema
        projecao.registerCallback(new MediaProjection.Callback() { @Override public void onStop() { principal.post(() -> terminar(true, "")); } }, principal);

        DisplayMetrics dm = new DisplayMetrics();
        ((WindowManager) getSystemService(Context.WINDOW_SERVICE)).getDefaultDisplay().getRealMetrics(dm);
        nome = "gravacao-" + new SimpleDateFormat("yyyy-MM-dd-HHmmss", Locale.US).format(new Date()) + ".mp4";
        ContentValues v = new ContentValues();
        v.put(MediaStore.MediaColumns.DISPLAY_NAME, nome);
        v.put(MediaStore.MediaColumns.MIME_TYPE, "video/mp4");
        v.put(MediaStore.MediaColumns.RELATIVE_PATH, Environment.DIRECTORY_MOVIES + "/Minhas Gravações");
        v.put(MediaStore.MediaColumns.IS_PENDING, 1);
        destino = getContentResolver().insert(MediaStore.Video.Media.getContentUri(MediaStore.VOLUME_EXTERNAL_PRIMARY), v);
        if (destino == null) throw new IllegalStateException("sem galeria");
        arquivo = getContentResolver().openFileDescriptor(destino, "rw");
        if (interno) { tmpV = new File(getCacheDir(), "bw-tela-v.mp4"); tmpA = new File(getCacheDir(), "bw-tela-a.m4a"); tmpV.delete(); tmpA.delete(); }

        int[] m2;
        try { m2 = preparar(dm.widthPixels, dm.heightPixels, limite, mic); }
        catch (Throwable e) {   // aparelho que não grava no tamanho pedido: cai para Full HD
            try { gravador.reset(); gravador.release(); } catch (Throwable x) { }
            m2 = preparar(dm.widthPixels, dm.heightPixels, Math.min(limite, 1920), mic);
        }
        int w = m2[0], h = m2[1];
        espelho = projecao.createVirtualDisplay("BW-tela", w, h, dm.densityDpi, DisplayManager.VIRTUAL_DISPLAY_FLAG_AUTO_MIRROR, gravador.getSurface(), null, null);
        gravador.start();
        if (interno) { try { somInterno(); } catch (Throwable e) { somOn = false; somOk = false; } }   // sem o som interno, o vídeo sai assim mesmo (mudo)
        gravando = true;
        BwTela.avisar("gravando", nome, "");
    }

    /* deixa o gravador pronto no tamanho pedido (só diminui, nunca aumenta) e devolve largura e altura */
    private int[] preparar(int w, int h, int limite, boolean mic) throws Exception {
        int maior = Math.max(w, h);
        if (maior > limite) { double f = (double) limite / maior; w = (int) Math.round(w * f); h = (int) Math.round(h * f); }
        w -= w % 2; h -= h % 2;
        gravador = Build.VERSION.SDK_INT >= 31 ? new MediaRecorder(this) : new MediaRecorder();
        if (mic) gravador.setAudioSource(MediaRecorder.AudioSource.MIC);
        gravador.setVideoSource(MediaRecorder.VideoSource.SURFACE);
        gravador.setOutputFormat(MediaRecorder.OutputFormat.MPEG_4);
        gravador.setVideoEncoder(MediaRecorder.VideoEncoder.H264);
        if (mic) { gravador.setAudioEncoder(MediaRecorder.AudioEncoder.AAC); gravador.setAudioEncodingBitRate(160000); gravador.setAudioSamplingRate(44100); gravador.setAudioChannels(1); }
        gravador.setVideoSize(w, h);
        gravador.setVideoFrameRate(30);
        gravador.setVideoEncodingBitRate(limite > 1920 ? 20000000 : limite > 1280 ? 10000000 : 6000000);
        if (interno) gravador.setOutputFile(tmpV.getAbsolutePath()); else gravador.setOutputFile(arquivo.getFileDescriptor());
        gravador.setOnErrorListener((r, o, x) -> principal.post(() -> terminar(true, "gravador")));
        gravador.prepare();
        return new int[] { w, h };
    }

    /* fecha tudo na ordem; salvar = tentar fechar o vídeo e deixar na galeria */
    private synchronized void terminar(boolean salvar, String motivo) {
        // 23/12 22h, achado no aparelho do dono: parar a projeção faz o Android chamar o "onStop" dela, que chamava terminar() DE NOVO enquanto a imagem e o
        // som ainda estavam sendo juntados — a segunda chamada apagava o vídeo ("Não deu para gravar"). Enquanto junta, ninguém mais mexe.
        if (fechando) return;
        boolean tinha = gravando; gravando = false;
        boolean ok = false;
        if (gravador != null) {
            if (tinha) { try { gravador.stop(); ok = salvar; } catch (Throwable e) { ok = false; } }   // stop falha se não gravou nenhum quadro
            try { gravador.reset(); gravador.release(); } catch (Throwable e) { }
            gravador = null;
        }
        if (espelho != null) { try { espelho.release(); } catch (Throwable e) { } espelho = null; }
        if (projecao != null) { MediaProjection p = projecao; projecao = null; try { p.stop(); } catch (Throwable e) { } }
        somOn = false;
        if (interno && ok && arquivo != null) {   // juntar imagem e som pode levar alguns segundos: fora da linha principal
            fechando = true; BwTela.avisar("salvando", "", "");
            final Thread st = somThread; final String mot = motivo;
            new Thread(() -> { boolean j = false; try { if (st != null) st.join(8000); j = juntar(arquivo.getFileDescriptor()); } catch (Throwable e) { j = false; }
                if (!j) { somOk = false; try { j = copiar(arquivo.getFileDescriptor()); } catch (Throwable e) { j = false; } }   // não juntou: salva ao menos a imagem, sem som
                final boolean fim = j; principal.post(() -> concluir(fim, fim ? mot : "juntar")); }).start();
            return;
        }
        concluir(ok, motivo);
    }

    private void concluir(boolean ok, String motivo) {
        if (tmpV != null) { try { tmpV.delete(); } catch (Throwable e) { } tmpV = null; }
        if (tmpA != null) { try { tmpA.delete(); } catch (Throwable e) { } tmpA = null; }
        fechando = false; interno = false;
        if (arquivo != null) { try { arquivo.close(); } catch (Throwable e) { } arquivo = null; }
        if (destino != null) {
            try {
                if (ok) { ContentValues f = new ContentValues(); f.put(MediaStore.MediaColumns.IS_PENDING, 0); getContentResolver().update(destino, f, null, null); }
                else getContentResolver().delete(destino, null, null);   // só o arquivo que este serviço acabou de criar
            } catch (Throwable e) { }
            destino = null;
            BwTela.avisar(ok ? "pronto" : "erro", ok ? nome : "", ok ? "" : (motivo.isEmpty() ? "vazio" : motivo));
        } else if (!motivo.isEmpty()) BwTela.avisar("erro", "", motivo);
        try { stopForeground(true); } catch (Throwable e) { }
        stopSelf();
    }

    /* SOM INTERNO: lê o que o aparelho toca (sem microfone) e grava em AAC num arquivo à parte */
    @SuppressLint("MissingPermission")
    private void somInterno() throws Exception {
        final int sr = 44100;
        AudioPlaybackCaptureConfiguration cfg = new AudioPlaybackCaptureConfiguration.Builder(projecao)
            .addMatchingUsage(AudioAttributes.USAGE_MEDIA).addMatchingUsage(AudioAttributes.USAGE_GAME).addMatchingUsage(AudioAttributes.USAGE_UNKNOWN).build();
        AudioFormat af = new AudioFormat.Builder().setEncoding(AudioFormat.ENCODING_PCM_16BIT).setSampleRate(sr).setChannelMask(AudioFormat.CHANNEL_IN_STEREO).build();
        int min = AudioRecord.getMinBufferSize(sr, AudioFormat.CHANNEL_IN_STEREO, AudioFormat.ENCODING_PCM_16BIT);
        final AudioRecord ar = new AudioRecord.Builder().setAudioFormat(af).setBufferSizeInBytes(Math.max(min * 2, 16384)).setAudioPlaybackCaptureConfig(cfg).build();
        MediaFormat mf = MediaFormat.createAudioFormat(MediaFormat.MIMETYPE_AUDIO_AAC, sr, 2);
        mf.setInteger(MediaFormat.KEY_AAC_PROFILE, MediaCodecInfo.CodecProfileLevel.AACObjectLC); mf.setInteger(MediaFormat.KEY_BIT_RATE, 192000); mf.setInteger(MediaFormat.KEY_MAX_INPUT_SIZE, 16384);
        final MediaCodec enc = MediaCodec.createEncoderByType(MediaFormat.MIMETYPE_AUDIO_AAC);
        enc.configure(mf, null, null, MediaCodec.CONFIGURE_FLAG_ENCODE);
        final MediaMuxer mux = new MediaMuxer(tmpA.getAbsolutePath(), MediaMuxer.OutputFormat.MUXER_OUTPUT_MPEG_4);
        ar.startRecording(); enc.start(); somOn = true; somOk = false;
        somThread = new Thread(() -> {
            byte[] buf = new byte[4096]; long quadros = 0; int trilha = -1; boolean comecou = false, fim = false, mandouFim = false;
            MediaCodec.BufferInfo bi = new MediaCodec.BufferInfo();
            try {
                while (!fim) {
                    if (!mandouFim) {
                        int in = enc.dequeueInputBuffer(10000);
                        if (in >= 0) {
                            long pts = quadros * 1000000L / sr;
                            if (!somOn) { enc.queueInputBuffer(in, 0, 0, pts, MediaCodec.BUFFER_FLAG_END_OF_STREAM); mandouFim = true; }
                            else { ByteBuffer bb = enc.getInputBuffer(in); bb.clear(); int n = ar.read(buf, 0, Math.min(buf.length, bb.remaining())); if (n < 0) n = 0; n -= n % 4; bb.put(buf, 0, n); enc.queueInputBuffer(in, 0, n, pts, 0); quadros += n / 4; }
                        }
                    }
                    int out = enc.dequeueOutputBuffer(bi, 10000);
                    while (out != MediaCodec.INFO_TRY_AGAIN_LATER) {
                        if (out == MediaCodec.INFO_OUTPUT_FORMAT_CHANGED) { if (!comecou) { trilha = mux.addTrack(enc.getOutputFormat()); mux.start(); comecou = true; } }
                        else if (out >= 0) {
                            ByteBuffer ob = enc.getOutputBuffer(out);
                            if ((bi.flags & MediaCodec.BUFFER_FLAG_CODEC_CONFIG) != 0) bi.size = 0;
                            if (bi.size > 0 && comecou && ob != null) mux.writeSampleData(trilha, ob, bi);
                            enc.releaseOutputBuffer(out, false);
                            if ((bi.flags & MediaCodec.BUFFER_FLAG_END_OF_STREAM) != 0) { fim = true; break; }
                        }
                        out = enc.dequeueOutputBuffer(bi, 0);
                    }
                }
            } catch (Throwable e) { comecou = comecou && quadros > 0; }
            try { ar.stop(); } catch (Throwable e) { }
            try { ar.release(); } catch (Throwable e) { }
            try { enc.stop(); } catch (Throwable e) { }
            try { enc.release(); } catch (Throwable e) { }
            boolean okm = comecou;
            try { if (comecou) mux.stop(); } catch (Throwable e) { okm = false; }
            try { mux.release(); } catch (Throwable e) { }
            somOk = okm;
        }, "bw-som-interno");
        somThread.start();
    }

    /* junta a imagem (arquivo provisório) com o som interno no MP4 da galeria, sem recomprimir; sem som válido, vai só a imagem */
    private boolean juntar(FileDescriptor fd) {
        MediaMuxer m = null; MediaExtractor ev = null, ea = null;
        try {
            ev = new MediaExtractor(); ev.setDataSource(tmpV.getAbsolutePath());
            int iv = pista(ev, "video/"); if (iv < 0) return false;
            ev.selectTrack(iv);
            m = new MediaMuxer(fd, MediaMuxer.OutputFormat.MUXER_OUTPUT_MPEG_4);
            int tv = m.addTrack(ev.getTrackFormat(iv)), ta = -1;
            if (somOk && tmpA != null && tmpA.length() > 0) {
                try { ea = new MediaExtractor(); ea.setDataSource(tmpA.getAbsolutePath()); int ia = pista(ea, "audio/"); if (ia >= 0) { ea.selectTrack(ia); ta = m.addTrack(ea.getTrackFormat(ia)); } else { ea.release(); ea = null; } }
                catch (Throwable e) { if (ea != null) { try { ea.release(); } catch (Throwable x) { } } ea = null; ta = -1; }
            }
            m.start();
            ByteBuffer b = ByteBuffer.allocate(8 << 20); MediaCodec.BufferInfo bi = new MediaCodec.BufferInfo();
            boolean temV = true, temA = ea != null && ta >= 0;
            while (temV || temA) {   // intercala pelo tempo, para o arquivo tocar bem em qualquer player
                long pv = temV ? ev.getSampleTime() : -1, pa = temA ? ea.getSampleTime() : -1;
                if (temV && pv < 0) { temV = false; continue; }
                if (temA && pa < 0) { temA = false; continue; }
                boolean vez = temV && (!temA || pv <= pa);
                MediaExtractor ex = vez ? ev : ea;
                bi.offset = 0; bi.size = ex.readSampleData(b, 0);
                if (bi.size < 0) { if (vez) temV = false; else temA = false; continue; }
                bi.presentationTimeUs = ex.getSampleTime();
                bi.flags = (ex.getSampleFlags() & MediaExtractor.SAMPLE_FLAG_SYNC) != 0 ? MediaCodec.BUFFER_FLAG_KEY_FRAME : 0;
                m.writeSampleData(vez ? tv : ta, b, bi);
                ex.advance();
            }
            m.stop();
            return true;
        } catch (Throwable e) { return false; }
        finally {
            if (m != null) { try { m.release(); } catch (Throwable e) { } }
            if (ev != null) { try { ev.release(); } catch (Throwable e) { } }
            if (ea != null) { try { ea.release(); } catch (Throwable e) { } }
        }
    }
    /* último recurso: copia o vídeo provisório (só imagem) para a galeria, por cima do que a tentativa de juntar tiver deixado */
    private boolean copiar(FileDescriptor fd) throws Exception {
        if (tmpV == null || tmpV.length() == 0) return false;
        try (java.io.FileInputStream in = new java.io.FileInputStream(tmpV); java.io.FileOutputStream out = new java.io.FileOutputStream(fd)) {
            java.nio.channels.FileChannel c = out.getChannel(); c.truncate(0); c.position(0);
            byte[] b = new byte[1 << 16]; int n; while ((n = in.read(b)) > 0) out.write(b, 0, n);
            out.flush(); return true;
        }
    }
    private static int pista(MediaExtractor e, String comeco) {
        for (int i = 0; i < e.getTrackCount(); i++) { String mime = e.getTrackFormat(i).getString(MediaFormat.KEY_MIME); if (mime != null && mime.startsWith(comeco)) return i; }
        return -1;
    }

    @Override public void onDestroy() { if (gravando || gravador != null) terminar(true, ""); super.onDestroy(); }

    private Notification aviso() {
        NotificationManager nm = (NotificationManager) getSystemService(Context.NOTIFICATION_SERVICE);
        if (Build.VERSION.SDK_INT >= 26 && nm != null) {
            NotificationChannel c = new NotificationChannel(CANAL, "Gravação de tela", NotificationManager.IMPORTANCE_LOW);
            c.setSound(null, null); nm.createNotificationChannel(c);
        }
        PendingIntent parar = PendingIntent.getService(this, 1, new Intent(this, BwTelaServico.class).setAction(PARAR), PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
        PendingIntent abrir = PendingIntent.getActivity(this, 2, new Intent(this, MainActivity.class).addFlags(Intent.FLAG_ACTIVITY_SINGLE_TOP), PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
        Notification.Builder b = Build.VERSION.SDK_INT >= 26 ? new Notification.Builder(this, CANAL) : new Notification.Builder(this);
        return b.setSmallIcon(android.R.drawable.presence_video_online).setContentTitle("BW está gravando a tela").setContentText("Toque em PARAR para terminar e salvar na galeria.")
            .setOngoing(true).setContentIntent(abrir).addAction(new Notification.Action.Builder(null, "PARAR", parar).build()).build();
    }
}
