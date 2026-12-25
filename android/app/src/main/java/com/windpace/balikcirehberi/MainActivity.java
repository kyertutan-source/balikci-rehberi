package com.windpace.balikcirehberi;

import android.graphics.Color;
import android.os.Bundle;
import androidx.activity.EdgeToEdge;
import androidx.activity.SystemBarStyle;
import com.getcapacitor.BridgeActivity;

public class MainActivity extends BridgeActivity {

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        registerPlugin(AvWidgetPlugin.class);
        registerPlugin(ZeminPlugin.class);
        super.onCreate(savedInstanceState);
        // Açılış her zaman açık renkli: telefonun koyu modunda da saat ve pil simgeleri koyu kalsın. Gece görünümü seçiliyse src/gorunum.js değiştirir
        SystemBarStyle acik = SystemBarStyle.light(Color.TRANSPARENT, Color.TRANSPARENT);
        EdgeToEdge.enable(this, acik, acik);
    }
}
