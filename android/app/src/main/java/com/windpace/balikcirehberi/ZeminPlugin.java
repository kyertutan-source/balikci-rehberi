package com.windpace.balikcirehberi;

import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;

/**
 * src/gorunum.js ile konuşur: saat ve gezinme çubuklarının arkasındaki pencere rengini görünüme uydurur.
 * Capacitor'un SystemBars eklentisi bu rengi temadaki windowBackground'dan okur; bu yüzden renk değil tema değişir.
 */
@CapacitorPlugin(name = "Zemin")
public class ZeminPlugin extends Plugin {

    /** Sayfa ilk karesini çizince true olur; MainActivity açılış ekranını o zaman kaldırır. */
    static volatile boolean hazir;

    @PluginMethod
    public void hazir(PluginCall call) {
        hazir = true;
        call.resolve();
    }

    @PluginMethod
    public void sec(PluginCall call) {
        boolean gece = Boolean.TRUE.equals(call.getBoolean("gece")), acilis = Boolean.TRUE.equals(call.getBoolean("acilis"));
        int stil = acilis ? R.style.ZeminAcilis : gece ? R.style.ZeminGece : R.style.ZeminAcik;
        int renk = acilis ? R.color.acilis_zemin : gece ? R.color.zemin_gece : R.color.zemin_acik;
        getBridge().executeOnMainThread(() -> {
            getActivity().getTheme().applyStyle(stil, true);
            getBridge().getWebView().setBackgroundColor(getContext().getColor(renk));
            call.resolve();
        });
    }
}
