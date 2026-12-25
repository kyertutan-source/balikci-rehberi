// Open-Meteo yanıtından günlük/saatlik hava, ay evresi, av günü puanı ve ana ekran widget'ının özeti.
// Uygulama (index.html) ve arka planda çalışan widget (src/widget-arka.js) aynı dosyayı kullanır; puan iki yerde ayrı hesaplanmaz.
(function () {
  "use strict";
  const PUS=["K","KKD","KD","DKD","D","DGD","GD","GGD","G","GGB","GB","BGB","B","BKB","KB","KKB"];
  const dirOf=d=>d==null||isNaN(d)?"":PUS[Math.round(((+d%360)+360)%360/22.5)%16];
  const WMO={0:"Açık",1:"Çoğunlukla açık",2:"Parçalı bulutlu",3:"Kapalı",45:"Sisli",48:"Kırağılı sis",51:"Hafif çisenti",53:"Çisenti",55:"Yoğun çisenti",56:"Dondurucu çisenti",57:"Dondurucu çisenti",61:"Hafif yağmurlu",63:"Yağmurlu",65:"Kuvvetli yağmur",66:"Dondurucu yağmur",67:"Dondurucu yağmur",71:"Hafif kar",73:"Karlı",75:"Yoğun kar",77:"Kar taneleri",80:"Hafif sağanak",81:"Sağanak",82:"Şiddetli sağanak",85:"Kar sağanağı",86:"Yoğun kar sağanağı",95:"Gök gürültülü fırtına",96:"Dolulu fırtına",99:"Şiddetli dolulu fırtına"};
  // günlük saatler, su sıcaklığı ve basınç değişimi (türe özel skor için)
  function hourExtras(days,H,MH){
   const hw={},st={};(MH.time||[]).forEach((t,i)=>{hw[t]=MH.wave_height&&MH.wave_height[i];st[t]=MH.sea_surface_temperature&&MH.sea_surface_temperature[i]});
   (H.time||[]).forEach((t,i)=>{const d=days[t.slice(0,10)];if(!d)return;(d.h=d.h||[]).push({h:+t.slice(11,13),wind:+H.wind_speed_10m[i]||0,gust:+H.wind_gusts_10m[i]||0,rain:+H.precipitation_probability[i]||0,p:H.pressure_msl?+H.pressure_msl[i]:null,sst:st[t]!=null?+st[t]:null})});
   for(const t in days){const h=days[t].h||[],ss=h.map(x=>x.sst).filter(x=>x!=null&&!isNaN(x)),a=h.find(x=>x.h===6),b=h.find(x=>x.h===18);
    days[t].sst=ss.length?ss.reduce((p,c)=>p+c,0)/ss.length:null;days[t].pDelta=a&&b&&a.p&&b.p?b.p-a.p:null;const ps=h.map(x=>x.p).filter(x=>x>0);days[t].p=ps.length?ps.reduce((p,c)=>p+c,0)/ps.length:null}
  }
  function parseWx(r,f,m){
   const days={},D=f.daily||{},MD=(m&&m.daily)||{},mi={};
   (MD.time||[]).forEach((t,i)=>mi[t]=MD.wave_height_max[i]);
   (D.time||[]).forEach((t,i)=>{const c=D.weather_code[i];days[t]={wind:+D.wind_speed_10m_max[i]||0,gust:+D.wind_gusts_10m_max[i]||0,deg:D.wind_direction_10m_dominant[i],dir:dirOf(D.wind_direction_10m_dominant[i]),hi:+D.temperature_2m_max[i],lo:+D.temperature_2m_min[i],rain:+D.precipitation_probability_max[i]||0,mm:+(D.precipitation_sum||[])[i]||0,thunder:c>=95?70:0,code:c,phrase:WMO[c]||"",wave:mi[t]!=null?+mi[t]:null}});
   const H=f.hourly||{},MH=(m&&m.hourly)||{},hw={};
   (MH.time||[]).forEach((t,i)=>hw[t]=MH.wave_height[i]);
   const now=Date.now()-36e5;
   const hours=(H.time||[]).map((t,i)=>({ts:t,t:t.slice(11,16),temp:+H.temperature_2m[i],wind:+H.wind_speed_10m[i]||0,gust:+H.wind_gusts_10m[i]||0,dir:dirOf(H.wind_direction_10m[i]),rain:+H.precipitation_probability[i]||0,code:(H.weather_code||[])[i],gece:H.is_day?H.is_day[i]===0:(+t.slice(11,13)<7||+t.slice(11,13)>=18),wave:hw[t]!=null?+hw[t]:null})).filter(h=>new Date(h.ts).getTime()>=now).slice(0,24);
   hourExtras(days,H,MH);
   if(window.BR_UYARI){const A=window.BR_UYARI.hesapla(f,m,{deniz:r.su.includes("deniz"),akarsu:r.su.includes("akarsu")});for(const t in days)days[t].alerts=A[t]||[]}
   return{days,hours};
  }
  function moon(dt){
   const p=(((dt.getTime()-Date.UTC(2000,0,6,18,14))/864e5/29.530588853)%1+1)%1;
   const ill=Math.round((1-Math.cos(2*Math.PI*p))/2*100);
   const nm=p<.03||p>.97?"Yeni ay":p<.22?"Büyüyen hilal":p<.28?"İlk dördün":p<.47?"Büyüyen şişkin ay":p<.53?"Dolunay":p<.72?"Küçülen şişkin ay":p<.78?"Son dördün":"Küçülen hilal";
   return{p,ill,nm};
  }
  function scoreOf(w,dt,r){
   const mo=moon(dt),g=window.BR_SKOR.gun(w,{deniz:r.su.includes("deniz")});let sc=g.sc;
   if((mo.ill<8||mo.ill>92)&&sc>=40)sc=Math.min(100,sc+5);
   return{sc,why:g.etk.filter(x=>x.p<0).map(x=>x.t),b:g.b};
  }

  // Widget'ın ihtiyaç duyduğu alanlar; uygulamadaki sorgunun küçük hali
  function adresler(r) {
    const q = (la, lo) => `latitude=${la}&longitude=${lo}&timezone=Europe%2FIstanbul&forecast_days=4`;
    return {
      hava: "https://api.open-meteo.com/v1/forecast?" + q(r.lat, r.lon) + "&wind_speed_unit=kmh&daily=weather_code,temperature_2m_max,temperature_2m_min,wind_speed_10m_max,wind_gusts_10m_max,wind_direction_10m_dominant,precipitation_probability_max,precipitation_sum&hourly=temperature_2m,wind_speed_10m,wind_gusts_10m,wind_direction_10m,precipitation_probability,precipitation,weather_code,pressure_msl",
      deniz: r.su.includes("deniz") ? "https://marine-api.open-meteo.com/v1/marine?" + q(r.mlat, r.mlon) + "&daily=wave_height_max&hourly=wave_height,sea_surface_temperature,swell_wave_height,swell_wave_period" : null,
    };
  }

  // Widget özeti. Seçili bölgenin günü değerlendirilir, avlağın değil. Verisi eksik gün hiç yazılmaz: widget o günü "Değerlendirilemiyor" gösterir.
  // Tahminin eskimesine widget kendisi bakar (WidgetDurum.java), çünkü telefon internetsizken bu kod çalışmaz.
  function ozet(r, f, m, at) {
    const v = { bolgeId: r.id, bolge: r.ad, alindi: at || 0, gunler: [] }, K = window.BR_KARAR;
    if (!f || !K) return v;
    const days = parseWx(r, f, m).days, deniz = r.su.includes("deniz");
    for (const t of Object.keys(days).sort().slice(0, 4)) {
      if (!K.tam(f, t)) continue;
      const w = days[t], [y, a, g] = t.split("-").map(Number), sc = scoreOf(w, new Date(y, a - 1, g, 12), r);
      const k = K.hava({ w, puan: sc.sc, at, simdi: at, deniz, yon: "kiyi" });
      if (k.k === "yok") continue;
      const n = k.neden[0] || (sc.why[0] ? sc.why[0] + "." : "Rüzgar hafif, koşullar uygun.");
      v.gunler.push({
        gun: t, k: k.k, soz: k.soz, puan: sc.sc, neden: n.charAt(0).toLocaleUpperCase("tr") + n.slice(1),
        ruzgar: `${w.dir} ${Math.round(w.wind)} km/sa`.trim(),
        dalga: deniz && w.wave != null ? String(w.wave < 1 ? Math.round(w.wave * 10) / 10 : Math.round(w.wave * 2) / 2).replace(".", ",") + " m" : "",
        sicaklik: `${Math.round(w.hi)}° / ${Math.round(w.lo)}°`,
      });
    }
    return v;
  }

  window.BR_HAVA = { dirOf, WMO, parseWx, moon, scoreOf, adresler, ozet };
})();
