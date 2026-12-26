package com.windpace.balikcirehberi;

import android.graphics.Color;
import android.os.Bundle;
import android.os.SystemClock;
import androidx.activity.EdgeToEdge;
import androidx.activity.SystemBarStyle;
import androidx.core.splashscreen.SplashScreen;
import com.getcapacitor.BridgeActivity;

public class MainActivity extends BridgeActivity {

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        ZeminPlugin.hazir = false;
        long son = SystemClock.uptimeMillis() + 6000; // sayfa haber veremezse açılış ekranı takılı kalmaz
        SplashScreen acilis = SplashScreen.installSplashScreen(this);
        registerPlugin(AvWidgetPlugin.class);
        registerPlugin(ZeminPlugin.class);
        super.onCreate(savedInstanceState);
        acilis.setKeepOnScreenCondition(() -> !ZeminPlugin.hazir && SystemClock.uptimeMillis() < son);
        // Açılış lacivert: saat ve pil simgeleri beyaz başlar. Açılış bitince src/gorunum.js uygulamanın görünümüne göre değiştirir
        SystemBarStyle koyu = SystemBarStyle.dark(Color.TRANSPARENT);
        EdgeToEdge.enable(this, koyu, koyu);
    }
}
