# Artifact sürümünden (claude.ai) Android sürümünü üretir: www/index.html
import re, sys
src, out = sys.argv[1], sys.argv[2]
h = open(src, encoding="utf-8").read()

def rep(old, new, count=1):
    global h
    n = h.count(old)
    if n != count:
        sys.exit(f"bulunamadı ({n}): {old[:90]!r}")
    h = h.replace(old, new)

def rep_between(start, end, new):
    global h
    i = h.index(start); j = h.index(end, i)
    h = h[:i] + new + h[j:]

# --- head
h = re.sub(r'<meta name="claude:search"[^>]*>\n', "", h)
rep('<meta name="viewport" content="width=device-width, initial-scale=1">',
    '<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">\n<meta name="theme-color" content="#0b3a4c">')
rep("body{margin:0;", "body{margin:0;padding:env(safe-area-inset-top) env(safe-area-inset-right) env(safe-area-inset-bottom) env(safe-area-inset-left);")
rep("</style>", """.keyrow{display:flex;gap:8px;flex-wrap:wrap;align-items:center;margin:10px 0}
.keyrow input{flex:1 1 260px;min-width:0;font:inherit;padding:10px 12px;border:1px solid var(--line,#9db4bd);border-radius:8px;background:var(--bg);color:var(--ink)}
#keynote{font-size:14px;color:var(--mut)}
</style>""")

# --- nav + ayarlar bölümü
rep('<a href="#rules">Kurallar</a>', '<a href="#rules">Kurallar</a><a href="#ayar">Ayarlar</a>')
rep('<footer class="band">', """<section id="ayar" class="band">
 <div class="wrap">
  <h2>Ayarlar</h2>
  <h3>Fotoğraftan tür tanıma için Claude API anahtarı</h3>
  <p class="sub">Tür tanıma Claude'a fotoğraf gönderir. Bunun için Anthropic Console'dan (console.anthropic.com › API Keys) alacağın bir API anahtarı gerekir. Anahtar yalnızca bu telefonda saklanır, başka bir yere gönderilmez; her tanıma birkaç sent (ABD doları) API ücreti tutar.</p>
  <div class="keyrow"><input id="apikey" type="password" autocomplete="off" spellcheck="false" placeholder="sk-ant-..." aria-label="Claude API anahtarı"><button class="btn" id="keysave" type="button">Kaydet</button><button class="btn g" id="keydel" type="button">Sil</button></div>
  <div id="keynote" role="status"></div>
  <h3 style="margin-top:22px">Verilerin</h3>
  <p class="sub">Av günlüğün ve fotoğrafların yalnızca bu telefonda saklanır. Uygulamayı silersen ya da verilerini temizlersen kayıtlar da silinir.</p>
 </div>
</section>

<footer class="band">""")
rep("Hava verisi AccuWeather bağlayıcından gelir; dalga yüksekliği rüzgardan Beaufort ölçeğiyle tahmin edilir, korunaklı koylarda daha düşüktür.",
    'Hava ve dalga verisi <a href="https://open-meteo.com/">Open-Meteo</a>\'dan gelir (CC BY 4.0); dalga açık deniz değeridir, korunaklı koylarda daha düşüktür. Göllerde dalga rüzgardan tahmin edilir.')
rep("<b id=\"r-wave\">–</b><span>Tahmini dalga, açık deniz</span>", "<b id=\"r-wave\">–</b><span>Dalga, açık deniz</span>")

# --- yerel depolama: fotoğraflar IndexedDB'de
rep('<script>\n', """<script src="claude.js"></script>
<script>
// Fotoğraflar telefonda IndexedDB'de tutulur
const PHOTOS=(()=>{let dbp=null;const open=()=>dbp||(dbp=new Promise((res,rej)=>{const q=indexedDB.open("brh",1);q.onupgradeneeded=()=>q.result.createObjectStore("foto");q.onsuccess=()=>res(q.result);q.onerror=()=>rej(q.error)}));
 const tx=async(mode,fn)=>{const db=await open();return new Promise((res,rej)=>{const t=db.transaction("foto",mode),st=t.objectStore("foto"),r=fn(st);t.oncomplete=()=>res(r&&r.result);t.onerror=()=>rej(t.error)})};
 return{upload:async b=>{const id="p"+Date.now().toString(36)+Math.random().toString(36).slice(2,8);await tx("readwrite",s=>s.put(b,id));return{id}},get:id=>tx("readonly",s=>s.get(id)),del:id=>tx("readwrite",s=>s.delete(id)),keys:()=>tx("readonly",s=>s.getAllKeys())}})();
const PH={};
const getKey=()=>{try{return localStorage.getItem("brh-key")||""}catch(e){return ""}};
</script>
<script>
""")
rep('const imgSrc=id=>okId(id)?"/_blob/"+id:"";', 'const imgSrc=id=>okId(id)&&PH[id]||"";')
rep('MODE==="db"&&ASSETS', 'ASSETS', count=2)
rep(' LOG=LOG.filter(x=>x.id!==id);lss("brh-log",LOG);renderLog();',
    ' const old=LOG.find(x=>x.id===id);if(old&&old.foto){PHOTOS.del(old.foto).catch(()=>{});delete PH[old.foto]}\n LOG=LOG.filter(x=>x.id!==id);lss("brh-log",LOG);renderLog();')
rep('const up=await ASSETS.upload(bl);en.foto=up.id;', 'const up=await ASSETS.upload(bl);en.foto=up.id;PH[up.id]=URL.createObjectURL(bl);')
rep_between("async function initLog(){", "// fotoğraftan tür tanıma", """async function initLog(){
 localLog("Günlüğün ve fotoğrafların bu telefonda saklanır.");
 try{
  ASSETS=PHOTOS;
  const ids=new Set(LOG.map(e=>e.foto).filter(okId));
  await Promise.all([...ids].map(async id=>{const b=await PHOTOS.get(id);if(b)PH[id]=URL.createObjectURL(b)}));
 }catch(e){ASSETS=null;$("lognote").textContent="Fotoğraf deposu açılamadı; kayıtlar fotoğrafsız tutuluyor."}
 renderLog();
}
""")

# --- tür tanıma: Claude API
rep("""$("idgo").disabled=!SAMPLE;if(!SAMPLE)$("idres").innerHTML='<h3>Sonuç</h3><p class="sub">Tür tanıma için sayfayı claude.ai içinde aç.</p>'""",
    """SAMPLE=getKey()?1:null;$("idgo").disabled=!SAMPLE;if(!SAMPLE)$("idres").innerHTML='<h3>Sonuç</h3><p class="sub">Tür tanıma için önce <a href="#ayar">Ayarlar</a> bölümüne Claude API anahtarını gir.</p>'""")
rep("const r=await SAMPLE.json(prompt,{images:[IDF],signal:IDC.signal,cache:{gcTime:36e5}});",
    "const img=await shrink(IDF);const r=await BRClaude.identify({apiKey:getKey(),prompt,image:img,signal:IDC.signal});")
rep('const c=e&&e.code,msg={cancelled:"Durduruldu.",',
    'const c=e&&e.code,msg={bad_key:"API anahtarı geçersiz ya da yetkisiz; Ayarlar\'dan kontrol et.",offline:"İnternet bağlantısı yok.",cancelled:"Durduruldu.",')
i = h.index("if(window.claude&&window.claude.use){window.claude.use(\"sample\")")
j = h.index("\n", i)
h = h[:i] + """SAMPLE=getKey()?1:null;
$("apikey").value=getKey();
const keyNote=()=>{$("keynote").textContent=getKey()?"Anahtar kayıtlı. Tür tanıma açık.":"Anahtar yok. Tür tanıma kapalı."};keyNote();
$("keysave").onclick=()=>{const v=$("apikey").value.trim();if(!/^sk-ant-/.test(v)){$("keynote").textContent="Bu bir Claude API anahtarına benzemiyor (sk-ant- ile başlar).";return}try{localStorage.setItem("brh-key",v)}catch(e){}SAMPLE=1;if(IDF)$("idgo").disabled=false;keyNote()};
$("keydel").onclick=()=>{try{localStorage.removeItem("brh-key")}catch(e){}$("apikey").value="";SAMPLE=null;$("idgo").disabled=true;keyNote()};""" + h[j:]

# --- hava: Open-Meteo
rep_between("// AccuWeather\n", "// kontroller", r"""// Hava ve dalga: Open-Meteo
const PUS=["K","KKD","KD","DKD","D","DGD","GD","GGD","G","GGB","GB","BGB","B","BKB","KB","KKB"];
const dirOf=d=>d==null||isNaN(d)?"":PUS[Math.round(((+d%360)+360)%360/22.5)%16];
const WMO={0:"Açık",1:"Çoğunlukla açık",2:"Parçalı bulutlu",3:"Kapalı",45:"Sisli",48:"Kırağılı sis",51:"Hafif çisenti",53:"Çisenti",55:"Yoğun çisenti",56:"Dondurucu çisenti",57:"Dondurucu çisenti",61:"Hafif yağmurlu",63:"Yağmurlu",65:"Kuvvetli yağmur",66:"Dondurucu yağmur",67:"Dondurucu yağmur",71:"Hafif kar",73:"Karlı",75:"Yoğun kar",77:"Kar taneleri",80:"Hafif sağanak",81:"Sağanak",82:"Şiddetli sağanak",85:"Kar sağanağı",86:"Yoğun kar sağanağı",95:"Gök gürültülü fırtına",96:"Dolulu fırtına",99:"Şiddetli dolulu fırtına"};
const wvOf=o=>{const v=o&&o.wave!=null?o.wave:wave(o?o.wind:0);return v<1?Math.round(v*10)/10:Math.round(v*2)/2};
let MCP=1,busy=0;
function note(t,btn){$("wxnote").textContent=t;if(btn){const b=document.createElement("button");b.textContent=btn;b.onclick=()=>loadWx(true);$("wxnote").append(b)}}
async function getJ(u){const ac=new AbortController(),tm=setTimeout(()=>ac.abort(),15000);try{const r=await fetch(u,{signal:ac.signal});if(!r.ok)throw new Error("http "+r.status);return await r.json()}finally{clearTimeout(tm)}}
function parseWx(r,f,m){
 const days={},D=f.daily||{},MD=(m&&m.daily)||{},mi={};
 (MD.time||[]).forEach((t,i)=>mi[t]=MD.wave_height_max[i]);
 (D.time||[]).forEach((t,i)=>{const c=D.weather_code[i];days[t]={wind:+D.wind_speed_10m_max[i]||0,gust:+D.wind_gusts_10m_max[i]||0,deg:D.wind_direction_10m_dominant[i],dir:dirOf(D.wind_direction_10m_dominant[i]),hi:+D.temperature_2m_max[i],lo:+D.temperature_2m_min[i],rain:+D.precipitation_probability_max[i]||0,thunder:c>=95?70:0,phrase:WMO[c]||"",wave:mi[t]!=null?+mi[t]:null}});
 const H=f.hourly||{},MH=(m&&m.hourly)||{},hw={};
 (MH.time||[]).forEach((t,i)=>hw[t]=MH.wave_height[i]);
 const now=Date.now()-36e5;
 const hours=(H.time||[]).map((t,i)=>({ts:t,t:t.slice(11,16),temp:+H.temperature_2m[i],wind:+H.wind_speed_10m[i]||0,gust:+H.wind_gusts_10m[i]||0,dir:dirOf(H.wind_direction_10m[i]),rain:+H.precipitation_probability[i]||0,wave:hw[t]!=null?+hw[t]:null})).filter(h=>new Date(h.ts).getTime()>=now).slice(0,24);
 return{days,hours};
}
async function loadWx(force){
 const r=reg(),my=++busy,ck="brh-wx-"+r.id,dz=r.su.includes("deniz");
 const cached=lsg(ck,null);
 const use=(c,live)=>{const p=parseWx(r,c.f,c.m);WX={key:r.key,days:p.days};WXH={key:r.key,hours:p.hours};note((live?"Open-Meteo · ":"Çevrimdışı, son veri · ")+r.ad+" · "+(live?"güncelleme ":"")+hm(new Date(c.at)),live?"":"Yenile")};
 if(cached&&!force&&Date.now()-cached.at<18e5){use(cached,true);renderDay();renderFc();return}
 note("Hava verisi yükleniyor…");
 try{
  const q="latitude="+r.lat+"&longitude="+r.lon+"&timezone=Europe%2FIstanbul";
  const fp=getJ("https://api.open-meteo.com/v1/forecast?"+q+"&forecast_days=10&wind_speed_unit=kmh&daily=weather_code,temperature_2m_max,temperature_2m_min,wind_speed_10m_max,wind_gusts_10m_max,wind_direction_10m_dominant,precipitation_probability_max&hourly=temperature_2m,wind_speed_10m,wind_gusts_10m,wind_direction_10m,precipitation_probability");
  const mp=dz?getJ("https://marine-api.open-meteo.com/v1/marine?"+q+"&forecast_days=10&daily=wave_height_max&hourly=wave_height,sea_surface_temperature").catch(()=>null):Promise.resolve(null);
  const [f,m]=await Promise.all([fp,mp]);
  if(my!==busy)return;
  const c={at:Date.now(),f,m};lss(ck,c);use(c,true);
 }catch(e){
  if(my!==busy)return;
  if(cached)use(cached,false);else note(navigator.onLine===false?"İnternet bağlantısı yok; hava verisi alınamadı. Ay, güneş ve türler yine çalışır.":"Hava verisi alınamadı.","Tekrar dene");
 }
 renderDay();renderFc();
}
""")
rep('if(window.claude&&window.claude.use){window.claude.use("mcp").then(m=>{MCP=m;loadWx()}).catch(()=>loadWx())}else loadWx();', "loadWx();")
# dalga gösterimleri gerçek veriyi kullansın
rep("dalga ~${wave(h.wind)} m", "dalga ${wvOf(h)} m")
rep('" · dalga ~"+wave(w.wind)+" m"', '" · dalga "+wvOf(w)+" m"')
rep('const wv=wave(w.wind);$("r-wave").textContent=dz?(wv<1?wv.toFixed(1):wv)+" m":"Göl";', 'const wv=wvOf(w);$("r-wave").textContent=dz?wv+" m":"Göl";')
rep('"Saatlik tahmin için sayfayı claude.ai içinde, AccuWeather bağlayıcın açıkken aç."', '"Saatlik tahmin alınamadı."')
rep('"10 günlük tahmin için sayfayı claude.ai içinde, AccuWeather bağlayıcın açıkken aç."', '"10 günlük tahmin alınamadı."')
rep('"Fotoğraf eklemek için sayfayı claude.ai içinde aç."', '"Fotoğraf deposu açılamadı."')

left = [l for l in h.splitlines() if "claude.ai" in l or "window.claude" in l or "AccuWeather" in l]
if left: print("UYARI kalan:", *[l[:160] for l in left], sep="\n")
open(out, "w", encoding="utf-8").write(h)
print("yazıldı", out, len(h))
