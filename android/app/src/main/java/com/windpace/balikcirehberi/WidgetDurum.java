package com.windpace.balikcirehberi;

import java.text.SimpleDateFormat;
import java.util.Date;
import java.util.Locale;
import java.util.TimeZone;
import org.json.JSONArray;
import org.json.JSONException;
import org.json.JSONObject;

/**
 * Widget'ta ne yazacağına karar verir. Puan ve söz uygulamadan hazır gelir (www/data/hava.js); burada yalnız tahminin yaşına bakılır.
 * Kural: 12 saatten eski tahminle puan gösterilmez ve her zaman tahminin alındığı saat yazılır.
 */
final class WidgetDurum {

    static final long ESKI = 12 * 3600_000L;
    private static final TimeZone TR = TimeZone.getTimeZone("Europe/Istanbul");
    private static final Locale DIL = Locale.forLanguageTag("tr");

    String bolge = "";
    String tarih;
    /** uygun, orta, zayif ya da yok */
    String karar = "yok";
    String soz = "Değerlendirilemiyor";
    int puan = -1;
    String neden;
    String ruzgar = "";
    String dalga = "";
    String sicaklik = "";
    String damga;

    static WidgetDurum sec(String veri, long simdi) {
        WidgetDurum d = new WidgetDurum();
        d.tarih = bicim("EEE d MMM", simdi);
        d.neden = "Bölgeni seçmek için dokun.";
        d.damga = "Henüz tahmin alınmadı";
        if (veri == null) return d;
        try {
            JSONObject v = new JSONObject(veri);
            d.bolge = v.optString("bolge");
            d.neden = "Güncel tahmin yok. Yenilemek için dokun.";
            long alindi = v.optLong("alindi");
            if (alindi <= 0) return d;
            d.damga = "Son tahmin: " + zaman(alindi, simdi);
            // Saat geri alınmışsa tahminin yaşı bilinemez
            if (simdi - alindi > ESKI || alindi - simdi > 60_000) return d;
            JSONObject g = gun(v.optJSONArray("gunler"), bicim("yyyy-MM-dd", simdi));
            if (g == null) return d;
            d.karar = g.getString("k");
            d.soz = g.getString("soz");
            d.puan = g.getInt("puan");
            d.neden = g.optString("neden");
            d.ruzgar = g.optString("ruzgar");
            d.dalga = g.optString("dalga");
            d.sicaklik = g.optString("sicaklik");
            d.damga = "Tahmin: " + zaman(alindi, simdi);
        } catch (JSONException e) {
            WidgetDurum bos = sec(null, simdi);
            bos.bolge = d.bolge;
            return bos;
        }
        return d;
    }

    /** Yeni özet eskisinin yerine geçmeli mi? Aynı bölgede daha taze tahmin varsa korunur. */
    static boolean yaz(String eski, String yeni, long simdi) {
        if (eski == null) return true;
        try {
            JSONObject e = new JSONObject(eski), y = new JSONObject(yeni);
            long t = e.optLong("alindi");
            return !e.optString("bolgeId").equals(y.optString("bolgeId")) || t > simdi || y.optLong("alindi") >= t;
        } catch (JSONException x) {
            return true;
        }
    }

    static String bolgeId(String veri) {
        try {
            return veri == null ? "" : new JSONObject(veri).optString("bolgeId");
        } catch (JSONException e) {
            return "";
        }
    }

    static long alindi(String veri) {
        try {
            return veri == null ? 0 : new JSONObject(veri).optLong("alindi");
        } catch (JSONException e) {
            return 0;
        }
    }

    private static JSONObject gun(JSONArray gunler, String tarih) throws JSONException {
        for (int i = 0; gunler != null && i < gunler.length(); i++) {
            JSONObject g = gunler.getJSONObject(i);
            if (tarih.equals(g.optString("gun"))) return g;
        }
        return null;
    }

    private static String zaman(long t, long simdi) {
        String saat = bicim("HH:mm", t);
        return bicim("yyyyMMdd", t).equals(bicim("yyyyMMdd", simdi)) ? "bugün " + saat : bicim("d MMM", t) + " " + saat;
    }

    private static String bicim(String b, long t) {
        // Makine biçimleri (yyyy-MM-dd) her dilde aynı rakamları vermeli
        SimpleDateFormat f = new SimpleDateFormat(b, b.startsWith("yyyy") ? Locale.ROOT : DIL);
        f.setTimeZone(TR);
        return f.format(new Date(t));
    }
}
