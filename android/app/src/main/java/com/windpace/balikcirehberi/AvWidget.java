package com.windpace.balikcirehberi;

import android.app.AlarmManager;
import android.app.PendingIntent;
import android.app.job.JobInfo;
import android.app.job.JobScheduler;
import android.appwidget.AppWidgetManager;
import android.appwidget.AppWidgetProvider;
import android.content.ComponentName;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.graphics.Bitmap;
import android.graphics.Canvas;
import android.graphics.Paint;
import android.os.Bundle;
import android.view.View;
import android.widget.RemoteViews;

/** Ana ekran widget'ı: seçili bölgenin günlük av durumu. Görünüm renkleri res/values/widget_renkler.xml içinde. */
public class AvWidget extends AppWidgetProvider {

    private static final String DEPO = "av_widget";
    private static final String VERI = "veri";
    private static final String CIZ = "com.windpace.balikcirehberi.WIDGET_CIZ";
    private static final int IS_NO = 4101;

    @Override
    public void onUpdate(Context c, AppWidgetManager m, int[] ids) {
        planla(c);
        for (int id : ids) m.updateAppWidget(id, ciz(c, m.getAppWidgetOptions(id)));
    }

    @Override
    public void onAppWidgetOptionsChanged(Context c, AppWidgetManager m, int id, Bundle o) {
        m.updateAppWidget(id, ciz(c, o));
    }

    @Override
    public void onReceive(Context c, Intent i) {
        if (CIZ.equals(i.getAction())) yenile(c);
        else super.onReceive(c, i);
    }

    @Override
    public void onDisabled(Context c) {
        c.getSystemService(JobScheduler.class).cancel(IS_NO);
        c.getSystemService(AlarmManager.class).cancel(cizimNiyeti(c));
    }

    static String oku(Context c) {
        return c.getSharedPreferences(DEPO, Context.MODE_PRIVATE).getString(VERI, null);
    }

    static synchronized void kaydet(Context c, String yeni) {
        SharedPreferences p = c.getSharedPreferences(DEPO, Context.MODE_PRIVATE);
        if (WidgetDurum.yaz(p.getString(VERI, null), yeni, System.currentTimeMillis())) p.edit().putString(VERI, yeni).apply();
        yenile(c);
    }

    static int[] ekli(Context c) {
        return AppWidgetManager.getInstance(c).getAppWidgetIds(new ComponentName(c, AvWidget.class));
    }

    private static void yenile(Context c) {
        AppWidgetManager m = AppWidgetManager.getInstance(c);
        for (int id : ekli(c)) m.updateAppWidget(id, ciz(c, m.getAppWidgetOptions(id)));
    }

    /**
     * Pil: internetten yenileme 6 saatte bir, yalnız ağ varken ve pil düşük değilken. Saatlik yeniden çizim (tahmin eskidi mi, gün
     * değişti mi) interneti kullanmaz ve uyuyan telefonu uyandırmaz (RTC). Telefon yeniden başlayınca Android onUpdate'i çağırır.
     */
    private static void planla(Context c) {
        JobScheduler js = c.getSystemService(JobScheduler.class);
        if (js.getPendingJob(IS_NO) == null) {
            js.schedule(new JobInfo.Builder(IS_NO, new ComponentName(c, WidgetIsi.class))
                .setPeriodic(6 * 3600_000L)
                .setRequiredNetworkType(JobInfo.NETWORK_TYPE_ANY)
                .setRequiresBatteryNotLow(true)
                .setBackoffCriteria(30 * 60_000L, JobInfo.BACKOFF_POLICY_EXPONENTIAL)
                .build());
        }
        c.getSystemService(AlarmManager.class).setInexactRepeating(AlarmManager.RTC,
            System.currentTimeMillis() + AlarmManager.INTERVAL_HOUR, AlarmManager.INTERVAL_HOUR, cizimNiyeti(c));
    }

    private static PendingIntent cizimNiyeti(Context c) {
        return PendingIntent.getBroadcast(c, 0, new Intent(c, AvWidget.class).setAction(CIZ),
            PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
    }

    private static RemoteViews ciz(Context c, Bundle o) {
        WidgetDurum d = WidgetDurum.sec(oku(c), System.currentTimeMillis());
        boolean dar = o != null && o.getInt(AppWidgetManager.OPTION_APPWIDGET_MIN_WIDTH, 250) < 220;
        RemoteViews v = new RemoteViews(c.getPackageName(), dar ? R.layout.av_widget_dar : R.layout.av_widget);
        int renk = c.getColor(d.karar.equals("uygun") ? R.color.widget_uygun : d.karar.equals("orta") ? R.color.widget_orta
            : d.karar.equals("zayif") ? R.color.widget_zayif : R.color.widget_soluk);
        v.setImageViewBitmap(R.id.w_halka, halka(c, d.puan, renk));
        v.setTextViewText(R.id.w_puan, d.puan < 0 ? "–" : String.valueOf(d.puan));
        v.setTextViewText(R.id.w_soz, d.soz);
        v.setTextColor(R.id.w_soz, renk);
        v.setTextViewText(R.id.w_bolge, d.bolge.isEmpty() ? c.getString(R.string.app_name) : d.bolge);
        v.setTextViewText(R.id.w_damga, d.damga);
        v.setContentDescription(R.id.w_halka, d.puan < 0 ? "Puan yok" : "Av günü puanı " + d.puan);
        if (!dar) {
            v.setTextViewText(R.id.w_tarih, d.tarih);
            v.setTextViewText(R.id.w_neden, d.neden);
            v.setViewVisibility(R.id.w_olcum, d.puan < 0 ? View.GONE : View.VISIBLE);
            v.setTextViewText(R.id.w_ruzgar, d.ruzgar);
            v.setTextViewText(R.id.w_dalga, d.dalga);
            v.setViewVisibility(R.id.w_dalga_kutu, d.dalga.isEmpty() ? View.GONE : View.VISIBLE);
            v.setTextViewText(R.id.w_sicaklik, d.sicaklik);
        }
        Intent ac = new Intent(c, MainActivity.class).setAction(Intent.ACTION_MAIN).addCategory(Intent.CATEGORY_LAUNCHER)
            .addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
        v.setOnClickPendingIntent(android.R.id.background, PendingIntent.getActivity(c, 0, ac,
            PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE));
        return v;
    }

    private static Bitmap halka(Context c, int puan, int renk) {
        int n = 192;
        float k = 15;
        Bitmap b = Bitmap.createBitmap(n, n, Bitmap.Config.ARGB_8888);
        Canvas t = new Canvas(b);
        Paint p = new Paint(Paint.ANTI_ALIAS_FLAG);
        p.setStyle(Paint.Style.STROKE);
        p.setStrokeWidth(k);
        p.setStrokeCap(Paint.Cap.ROUND);
        p.setColor(c.getColor(R.color.widget_halka));
        t.drawCircle(n / 2f, n / 2f, (n - k) / 2, p);
        if (puan > 0) {
            p.setColor(renk);
            t.drawArc(k / 2, k / 2, n - k / 2, n - k / 2, -90, 3.6f * puan, false, p);
        }
        return b;
    }
}
