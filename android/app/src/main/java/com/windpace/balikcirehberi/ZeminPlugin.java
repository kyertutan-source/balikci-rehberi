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

    @PluginMethod
    public void sec(PluginCall call) {
        int stil = Boolean.TRUE.equals(call.getBoolean("gece")) ? R.style.ZeminGece : R.style.ZeminAcik;
        getBridge().executeOnMainThread(() -> {
            getActivity().getTheme().applyStyle(stil, true);
            call.resolve();
        });
    }
}
