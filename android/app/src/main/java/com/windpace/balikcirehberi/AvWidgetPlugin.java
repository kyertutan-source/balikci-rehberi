package com.windpace.balikcirehberi;

import android.appwidget.AppWidgetManager;
import android.content.ComponentName;
import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;

/** src/widget.js ile konuşur: hava özetini widget'a yazar, widget'ı ana ekrana eklemeyi önerir. */
@CapacitorPlugin(name = "AvWidget")
public class AvWidgetPlugin extends Plugin {

    @PluginMethod
    public void kaydet(PluginCall call) {
        String veri = call.getString("veri");
        if (veri == null || WidgetDurum.bolgeId(veri).isEmpty()) {
            call.reject("veri yok");
            return;
        }
        AvWidget.kaydet(getContext(), veri);
        call.resolve();
    }

    @PluginMethod
    public void bilgi(PluginCall call) {
        JSObject o = new JSObject();
        o.put("eklenebilir", AppWidgetManager.getInstance(getContext()).isRequestPinAppWidgetSupported());
        call.resolve(o);
    }

    @PluginMethod
    public void ekle(PluginCall call) {
        if (AppWidgetManager.getInstance(getContext()).requestPinAppWidget(new ComponentName(getContext(), AvWidget.class), null, null)) call.resolve();
        else call.reject("desteklenmiyor");
    }
}
