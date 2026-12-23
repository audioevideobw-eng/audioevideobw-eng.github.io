package com.bwaudiovisual.bw;

import android.content.Context;
import android.hardware.camera2.CameraCharacteristics;
import android.hardware.camera2.CameraManager;
import android.media.AudioDeviceInfo;
import android.media.AudioManager;
import android.os.Build;
import android.webkit.JavascriptInterface;
import java.util.Arrays;
import org.json.JSONArray;
import org.json.JSONObject;

/** REC BW (23/12/2026): só LÊ o que as câmeras e os microfones deste aparelho liberam (nada é aberto nem gravado). Serve para decidir a parte
 *  nativa: curva de log (tonemap), 10 bits, sensor manual, abertura variável e som de 24/32 bits. */
public class BwCameraInfo {
    private final Context c;
    public BwCameraInfo(Context x) { c = x; }

    @JavascriptInterface
    public String capacidades() {
        JSONObject r = new JSONObject();
        try {
            r.put("aparelho", Build.MANUFACTURER + " " + Build.MODEL).put("android", Build.VERSION.SDK_INT);
            CameraManager m = (CameraManager) c.getSystemService(Context.CAMERA_SERVICE);
            JSONArray l = new JSONArray();
            for (String id : m.getCameraIdList()) {
                CameraCharacteristics k = m.getCameraCharacteristics(id);
                JSONObject o = new JSONObject();
                o.put("id", id).put("lado", String.valueOf(k.get(CameraCharacteristics.LENS_FACING)));
                o.put("nivel", String.valueOf(k.get(CameraCharacteristics.INFO_SUPPORTED_HARDWARE_LEVEL)));
                o.put("recursos", Arrays.toString(k.get(CameraCharacteristics.REQUEST_AVAILABLE_CAPABILITIES)));
                o.put("iso", String.valueOf(k.get(CameraCharacteristics.SENSOR_INFO_SENSITIVITY_RANGE)));
                o.put("obturador_ns", String.valueOf(k.get(CameraCharacteristics.SENSOR_INFO_EXPOSURE_TIME_RANGE)));
                o.put("aberturas", Arrays.toString(k.get(CameraCharacteristics.LENS_INFO_AVAILABLE_APERTURES)));
                o.put("focais", Arrays.toString(k.get(CameraCharacteristics.LENS_INFO_AVAILABLE_FOCAL_LENGTHS)));
                o.put("foco_minimo", String.valueOf(k.get(CameraCharacteristics.LENS_INFO_MINIMUM_FOCUS_DISTANCE)));
                o.put("tonemap", Arrays.toString(k.get(CameraCharacteristics.TONEMAP_AVAILABLE_TONE_MAP_MODES)));
                o.put("tonemap_pontos", String.valueOf(k.get(CameraCharacteristics.TONEMAP_MAX_CURVE_POINTS)));
                if (Build.VERSION.SDK_INT >= 33) { Object d = k.get(CameraCharacteristics.REQUEST_AVAILABLE_DYNAMIC_RANGE_PROFILES); o.put("dinamica", d == null ? "8 bits" : String.valueOf(((android.hardware.camera2.params.DynamicRangeProfiles) d).getSupportedProfiles())); }
                l.put(o);
            }
            r.put("cameras", l);
            AudioManager a = (AudioManager) c.getSystemService(Context.AUDIO_SERVICE);
            r.put("som_sem_filtro", String.valueOf(a.getProperty(AudioManager.PROPERTY_SUPPORT_AUDIO_SOURCE_UNPROCESSED)));
            JSONArray s = new JSONArray();
            for (AudioDeviceInfo d : a.getDevices(AudioManager.GET_DEVICES_INPUTS)) s.put(new JSONObject().put("tipo", d.getType()).put("canais", Arrays.toString(d.getChannelCounts())).put("taxas", Arrays.toString(d.getSampleRates())).put("formatos", Arrays.toString(d.getEncodings())));
            r.put("microfones", s);
        } catch (Throwable e) { try { r.put("erro", String.valueOf(e.getMessage())); } catch (Throwable x) { } }
        return r.toString();
    }
}
