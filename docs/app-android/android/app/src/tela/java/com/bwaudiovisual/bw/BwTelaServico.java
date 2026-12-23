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
import android.hardware.display.VirtualDisplay;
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
import java.text.SimpleDateFormat;
import java.util.Date;
import java.util.Locale;

/**
 * Serviço em primeiro plano que grava a tela (23/12/2026). Enquanto grava, fica o aviso "BW está gravando a tela" com o botão PARAR.
 * O vídeo vai direto para a galeria (Movies/Minhas Gravações/gravacao-AAAA-MM-DD-HHMM.mp4), H.264 + AAC (microfone, se pedido).
 * Som interno do aparelho ainda NÃO entra (fica para a segunda etapa, depois do teste em aparelho).
 */
public class BwTelaServico extends Service {
    static final String INICIAR = "com.bwaudiovisual.bw.TELA_INICIAR", PARAR = "com.bwaudiovisual.bw.TELA_PARAR";
    private static final String CANAL = "bw_tela";
    private static final int AVISO = 2312;
    static volatile boolean gravando = false;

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
        if (gravando) return START_NOT_STICKY;
        boolean mic = i.getBooleanExtra("mic", false);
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

        int[] m2;
        try { m2 = preparar(dm.widthPixels, dm.heightPixels, limite, mic); }
        catch (Throwable e) {   // aparelho que não grava no tamanho pedido: cai para Full HD
            try { gravador.reset(); gravador.release(); } catch (Throwable x) { }
            m2 = preparar(dm.widthPixels, dm.heightPixels, Math.min(limite, 1920), mic);
        }
        int w = m2[0], h = m2[1];
        espelho = projecao.createVirtualDisplay("BW-tela", w, h, dm.densityDpi, DisplayManager.VIRTUAL_DISPLAY_FLAG_AUTO_MIRROR, gravador.getSurface(), null, null);
        gravador.start();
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
        gravador.setOutputFile(arquivo.getFileDescriptor());
        gravador.setOnErrorListener((r, o, x) -> principal.post(() -> terminar(true, "gravador")));
        gravador.prepare();
        return new int[] { w, h };
    }

    /* fecha tudo na ordem; salvar = tentar fechar o vídeo e deixar na galeria */
    private synchronized void terminar(boolean salvar, String motivo) {
        boolean tinha = gravando; gravando = false;
        boolean ok = false;
        if (gravador != null) {
            if (tinha) { try { gravador.stop(); ok = salvar; } catch (Throwable e) { ok = false; } }   // stop falha se não gravou nenhum quadro
            try { gravador.reset(); gravador.release(); } catch (Throwable e) { }
            gravador = null;
        }
        if (espelho != null) { try { espelho.release(); } catch (Throwable e) { } espelho = null; }
        if (projecao != null) { MediaProjection p = projecao; projecao = null; try { p.stop(); } catch (Throwable e) { } }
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
