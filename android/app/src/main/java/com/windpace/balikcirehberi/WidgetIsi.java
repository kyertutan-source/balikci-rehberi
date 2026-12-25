package com.windpace.balikcirehberi;

import android.app.job.JobParameters;
import android.app.job.JobService;
import android.os.Handler;
import android.os.Looper;
import android.util.Log;
import android.webkit.JavascriptInterface;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import java.io.IOException;
import java.io.InputStream;
import java.util.Scanner;

/**
 * Uygulama kapalıyken widget'ın havasını yeniler. Puan uygulamayla aynı çıksın diye hesabı Java'da tekrarlamaz;
 * www/widget-arka.js dosyasını görünmeyen bir WebView'da çalıştırır, sonucu alır almaz kapatır.
 */
public class WidgetIsi extends JobService {

    private static final long TAZE = 3 * 3600_000L;
    private static final long SURE = 45_000L;

    private final Handler ana = new Handler(Looper.getMainLooper());
    private WebView web;
    private JobParameters is;

    @Override
    public boolean onStartJob(JobParameters p) {
        String veri = AvWidget.oku(this);
        String bolge = WidgetDurum.bolgeId(veri);
        long yas = System.currentTimeMillis() - WidgetDurum.alindi(veri);
        if (AvWidget.ekli(this).length == 0 || !bolge.matches("[a-z_]+") || (yas >= 0 && yas < TAZE)) return false;
        is = p;
        try {
            String kod;
            try (InputStream g = getAssets().open("public/widget-arka.js"); Scanner s = new Scanner(g, "UTF-8").useDelimiter("\\A")) {
                kod = s.next();
            }
            web = new WebView(this);
            web.getSettings().setJavaScriptEnabled(true);
            web.addJavascriptInterface(new Kopru(bolge), "BRKopru");
            web.setWebViewClient(new WebViewClient() {
                private boolean basladi;

                @Override
                public void onPageFinished(WebView w, String url) {
                    if (basladi) return;
                    basladi = true;
                    w.evaluateJavascript(kod + "\n;BRWidgetArka.calis('" + bolge
                        + "').then(o=>BRKopru.bitti(JSON.stringify(o)),e=>BRKopru.olmadi(String(e)));", null);
                }
            });
            web.loadDataWithBaseURL("https://localhost/", "<!DOCTYPE html><title>widget</title>", "text/html", "utf-8", null);
            ana.postDelayed(() -> bitir(true), SURE);
            return true;
        } catch (IOException | RuntimeException e) {
            // WebView güncelleniyor ya da yok: widget son tahminin saatini göstermeye devam eder
            kapat();
            is = null;
            return false;
        }
    }

    @Override
    public boolean onStopJob(JobParameters p) {
        is = null;
        kapat();
        return false;
    }

    /** yeniden: tahmin alınamadıysa Android bir süre sonra tekrar dener (aralık AvWidget.planla içinde) */
    private void bitir(boolean yeniden) {
        kapat();
        if (is != null) jobFinished(is, yeniden);
        is = null;
    }

    private void kapat() {
        ana.removeCallbacksAndMessages(null);
        if (web != null) web.destroy();
        web = null;
    }

    private final class Kopru {

        private final String bolge;

        Kopru(String bolge) {
            this.bolge = bolge;
        }

        @JavascriptInterface
        public void bitti(String veri) {
            ana.post(() -> {
                if (is == null) return;
                // Bu sırada uygulamada başka bölge seçildiyse sonucu at
                if (bolge.equals(WidgetDurum.bolgeId(AvWidget.oku(WidgetIsi.this)))) AvWidget.kaydet(WidgetIsi.this, veri);
                bitir(false);
            });
        }

        @JavascriptInterface
        public void olmadi(String neden) {
            Log.w("WidgetIsi", neden);
            ana.post(() -> bitir(true));
        }
    }
}
