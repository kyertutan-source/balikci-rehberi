package com.windpace.balikcirehberi;

import static org.junit.Assert.assertEquals;
import static org.junit.Assert.assertFalse;
import static org.junit.Assert.assertTrue;

import java.time.Instant;
import org.junit.Test;

public class WidgetDurumTest {

    private static final long ALINDI = t("2026-12-25T05:40:00Z"); // Türkiye'de 08:40

    private static long t(String s) {
        return Instant.parse(s).toEpochMilli();
    }

    private static String veri(String bolge, long alindi) {
        return "{\"bolgeId\":\"" + bolge + "\",\"bolge\":\"Antalya · Kemer\",\"alindi\":" + alindi + ",\"gunler\":["
            + "{\"gun\":\"2026-12-25\",\"k\":\"uygun\",\"soz\":\"Uygun\",\"puan\":82,\"neden\":\"x\",\"ruzgar\":\"K 8 km/sa\",\"dalga\":\"\",\"sicaklik\":\"18° / 9°\"},"
            + "{\"gun\":\"2026-12-26\",\"k\":\"zayif\",\"soz\":\"Zayıf\",\"puan\":30}]}";
    }

    @Test
    public void tazeTahminGosterilir() {
        WidgetDurum d = WidgetDurum.sec(veri("ant_kemer", ALINDI), t("2026-12-25T12:00:00Z"));
        assertEquals(82, d.puan);
        assertEquals("Uygun", d.soz);
        assertEquals("Tahmin: bugün 08:40", d.damga);
    }

    @Test
    public void onIkiSaattenEskiTahminPuanGostermez() {
        assertEquals(82, WidgetDurum.sec(veri("a", ALINDI), t("2026-12-25T17:40:00Z")).puan);
        WidgetDurum d = WidgetDurum.sec(veri("a", ALINDI), t("2026-12-25T17:41:00Z"));
        assertEquals(-1, d.puan);
        assertEquals("yok", d.karar);
        assertEquals("Son tahmin: bugün 08:40", d.damga);
        assertTrue(WidgetDurum.sec(veri("a", ALINDI), t("2026-12-26T12:00:00Z")).damga.contains("25"));
    }

    @Test
    public void geceYarisindanSonraYeniGunOkunur() {
        long aksam = t("2026-12-25T18:00:00Z");
        assertEquals(82, WidgetDurum.sec(veri("a", aksam), t("2026-12-25T20:59:00Z")).puan);
        assertEquals(30, WidgetDurum.sec(veri("a", aksam), t("2026-12-25T21:01:00Z")).puan);
    }

    @Test
    public void bozukVeriyaDaGeriAlinmisSaat() {
        for (String v : new String[] { null, "", "{", "{}", "{\"alindi\":" + ALINDI + "}" }) assertEquals(-1, WidgetDurum.sec(v, ALINDI).puan);
        assertEquals(-1, WidgetDurum.sec(veri("a", ALINDI), ALINDI - 3600_000).puan);
    }

    @Test
    public void tazeTahminEskisiyleEzilmez() {
        long simdi = ALINDI + 7200_000;
        assertFalse(WidgetDurum.yaz(veri("a", ALINDI), veri("a", ALINDI - 1), simdi));
        assertTrue(WidgetDurum.yaz(veri("a", ALINDI), veri("a", ALINDI + 1), simdi));
        assertTrue(WidgetDurum.yaz(veri("a", ALINDI), veri("b", 0), simdi));
        assertTrue(WidgetDurum.yaz(null, veri("a", 0), simdi));
        assertTrue(WidgetDurum.yaz(veri("a", simdi + 9999), veri("a", ALINDI), simdi));
    }
}
