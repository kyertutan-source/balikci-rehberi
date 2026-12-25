// Deniz ekranının hareketli sahnesi. Gök, su ve dip WebGL ile; kaya, balıkçı, şamandıra, balıklar ve yağmur üstteki 2B tuvalle çizilir.
// Metre ölçeği: balıkçı 1,75 m, dalga yüksekliği aynı ölçekte. Dalga boyu sığsın diye kısaltılır; kıyı, dip ve balıklar temsilidir.
// Sahne güneye bakar: solda doğu, sağda batı. Güneş, ay, bulut ve rüzgâr çizgileri buna göre yer alır.
(function () {
  "use strict";
  const PI2 = Math.PI * 2, kis = (x, a, b) => (x < a ? a : x > b ? b : x), kar = (a, b, u) => a + (b - a) * u, yum = (a, b, x) => { x = kis((x - a) / (b - a), 0, 1); return x * x * (3 - 2 * x); };
  const rgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255), karr = (a, b, u) => a.map((x, i) => kar(x, b[i], u));
  const css = (c, a) => `rgba(${c.map((x) => Math.round(kis(x, 0, 1) * 255)).join(",")},${a == null ? 1 : a})`;

  const VS = "attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}";
  const FS = `
#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif
uniform vec2 uR;uniform float uW,uV,uT,uBase,uHor,uH,uK,uF1,uF2,uChop,uLvl,uCov,uDrift,uDay,uNight,uFoam,uFog,uSunA,uMoonA,uEvre,uFlash,uYag;
uniform vec2 uSun,uMoon;uniform vec3 uTop,uMid,uUfuk,uIsik,uBul,uBulG,uB0,uB1,uB2,uB3,uB4,uKum,uDag;
float h1(vec2 p){p=fract(p*vec2(123.34,345.45));p+=dot(p,p+34.345);return fract(p.x*p.y);}
float n2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h1(i),h1(i+vec2(1,0)),f.x),mix(h1(i+vec2(0,1)),h1(i+vec2(1,1)),f.x),f.y);}
float fb(vec2 p){float s=0.,a=.5;for(int i=0;i<4;i++){s+=a*n2(p);p=p*2.03+vec2(17.1,9.2);a*=.5;}return s;}
float dal(float x,float sc,float of){float a=.5*uH*sc*(.92+.08*sin(x*.41+uF1*.19+of));float t=uK*x+uF1+of;float s=min(uK*a,.42)*.5;
 return a*(cos(t)+s*cos(2.*t))+uChop*sc*(sin(5.7*x+uF2+of)+.6*sin(9.9*x+1.7*uF2));}
void main(){
 vec2 g=gl_FragCoord.xy/uR;vec2 p=vec2(g.x*uW,g.y*uV-uBase);float px=uV/uR.y;
 float yl=p.y-uLvl;float eta=dal(p.x,1.,0.);
 vec3 c;
 if(yl>eta-.02){
  // gök
  float s=clamp((p.y-uHor)/(uV-uBase-uHor),0.,1.);
  c=mix(uUfuk,uMid,smoothstep(0.,.42,s));c=mix(c,uTop,smoothstep(.3,1.,s));
  if(uNight>.01){vec2 q=p*7.;vec2 id=floor(q);float r=h1(id);vec2 o=vec2(h1(id+3.1),h1(id+7.7))*.7+.15;float d=length(fract(q)-o);
   c+=vec3(.85,.93,1.)*step(.86,r)*smoothstep(.09*r,.0,d)*(.55+.45*sin(uT*(.6+r*1.7)+r*40.))*uNight*smoothstep(.02,.3,s)*(1.-uCov*.8);}
  float ds=length(p-uSun);c+=uIsik*(.42*exp(-ds*.85)+.22*exp(-ds*.28))*uSunA*(1.-uCov*.75);
  c=mix(c,mix(vec3(1.,.97,.86),uIsik,.25),smoothstep(.40+px,.40-px,ds)*uSunA*(1.-uCov*.55));
  float dm=length(p-uMoon);if(uMoonA>.01){c+=vec3(.55,.7,.9)*.20*exp(-dm*1.1)*uMoonA*(.25+.75*(1.-abs(uEvre-.5)*2.));
   if(dm<.36){vec2 m=(p-uMoon)/.36;vec3 nn=vec3(m,sqrt(max(0.,1.-dot(m,m))));float a=6.28318*uEvre;float l=smoothstep(-.06,.12,dot(nn,vec3(sin(a),0.,-cos(a))));
    float kr=.9+.12*n2(m*3.+4.);c=mix(c,mix(uTop*1.25+.03,vec3(.97,.96,.88)*kr,l),smoothstep(.36,.36-2.*px,dm)*uMoonA);}}
  // bulut: üç ton, yumuşak kenar
  if(uCov>.02){vec2 q=vec2(p.x*.40+uDrift,p.y*.80);float n=fb(q)+.10*n2(q*7.);float th=mix(.74,.30,uCov);float m=smoothstep(th,th+.075,n)*smoothstep(uHor+.2,uHor+1.6,p.y+uCov*1.2);
   float n3=fb(q+vec2(.10,.16));float is=smoothstep(-.02,.06,n-n3);
   vec3 b=mix(uBulG,uBul,is);c=mix(c,b,m*mix(.82,.97,uCov));}
  // uzak dağlar
  float d1=uHor+.35+1.15*n2(vec2(p.x*.55+3.,1.))+.22*n2(vec2(p.x*2.1,5.));d1-=1.1*smoothstep(uW*.35,uW*.95,p.x);
  float d2=uHor+.12+.75*n2(vec2(p.x*.8+11.,2.))+.16*n2(vec2(p.x*2.9,8.));d2-=.95*smoothstep(uW*.18,uW*.62,p.x);
  c=mix(c,mix(uUfuk,uDag,.42),smoothstep(px,-px,p.y-d1));c=mix(c,mix(uUfuk,uDag,.72),smoothstep(px,-px,p.y-d2));
  c=mix(c,uUfuk*.6+vec3(.36),uFog*.8*smoothstep(uHor+3.6,uHor,p.y));
  // arkadaki deniz: ufuktan öne dört kat
  if(p.y<uHor){float f=clamp((uHor-p.y)/(uHor+.001),0.,1.);vec3 a=mix(mix(uUfuk,uB1,.45),uB1,smoothstep(0.,.7,f));c=a;}
  for(int i=0;i<4;i++){float f=float(i+1)/5.;float y=uHor*(1.-f)+dal(p.x*(1.9-f)+f*7.,f*f*.72+.05,f*5.3)*.8;
   vec3 k=mix(mix(uUfuk,uB1,.35+.55*f),uB0,.16);if(p.y<y){float u=clamp((y-p.y)/(uHor*.4+.05),0.,1.);c=mix(k*1.08,mix(k,uB2,.30*f),u);c=mix(c,vec3(1.),smoothstep(2.4*px,0.,y-p.y)*(.10+.30*f)*(.35+.65*uDay));}}
  if(p.y<uHor){vec2 L=uSunA>.3?uSun:uMoon;float A=max(uSunA*(1.-uCov*.85),uMoonA*.55*(1.-uCov*.8));float f=(uHor-p.y);
   float w=.22+f*1.0;float gx=(p.x-L.x)/w;float col=exp(-gx*gx);float sp=smoothstep(.56,.80,n2(vec2(p.x*7.,p.y*26.-uT*1.1))*.6+n2(vec2(p.x*15.+uT*.6,p.y*48.))*.4);
   c+=(uSunA>.3?uIsik:vec3(.75,.85,1.))*col*sp*A*1.1;}
  c=mix(c,uUfuk*.6+vec3(.34),uFog*.55*smoothstep(-.2,uHor,p.y));
 }
 if(yl<eta+.02){
  // suyun kesiti: derinlik halkaları; dalga derine indikçe söner
  float dp=max(0.,-yl);float q=eta*exp(-uK*dp*.9)-yl+.05*sin(p.x*1.1+uT*.25)*smoothstep(.2,1.5,dp);
  float e=1.6*px;vec3 w=uB0;
  w=mix(w,uB1,smoothstep(-e,e,q-.34));w=mix(w,uB2,smoothstep(-e,e,q-.98));w=mix(w,uB3,smoothstep(-e,e,q-1.9));w=mix(w,uB4,smoothstep(-e,e,q-3.0));
  float ln=smoothstep(2.6*px,0.,abs(q-.34))*.5+smoothstep(2.6*px,0.,abs(q-.98))*.34+smoothstep(2.6*px,0.,abs(q-1.9))*.22+smoothstep(2.6*px,0.,abs(q-3.0))*.15;
  w+=ln*(.10+.25*uDay)*vec3(.75,.95,1.);
  // ışık huzmeleri
  float hz=n2(vec2((p.x+yl*.42)*1.5+uT*.06,uT*.09))*n2(vec2((p.x+yl*.42)*3.9-uT*.10,3.));w+=vec3(.75,.95,.95)*smoothstep(.22,.62,hz)*exp(-q*.55)*.42*uDay*(1.-uCov*.65);
  // dip
  float sb=-uBase*.70-.22*sin(p.x*.75+.8)-.10*sin(p.x*1.9)-.045*p.x;float ds=sb-yl;
  if(ds>-.35){vec3 k=mix(uKum,uB3,.16);float rp=.5+.5*sin((yl*9.+sin(p.x*2.3)*1.2+p.x*1.4)*2.4);k*=.93+.07*rp;k*=.95+.08*n2(p*24.);
   float ca=abs(n2(p*vec2(2.6,3.4)+vec2(uT*.22,uT*.13))-n2(p*vec2(3.1,2.7)-vec2(uT*.17,-uT*.2)));k+=vec3(.9,1.,.95)*smoothstep(.09,0.,ca)*.20*uDay*(1.-uCov*.6)*smoothstep(1.4,0.,ds);
   k=mix(k,uB4*.75,smoothstep(0.,1.8,ds)*.42);w=mix(w,uB3*.82,smoothstep(-.35,0.,ds)*.35);w=mix(w,k,smoothstep(-px,px,ds));w+=vec3(1.)*smoothstep(2.*px,0.,abs(ds))*.12;}
  // köpük
  float yk=eta-yl;float ns=n2(vec2(p.x*7.+uF1*1.2,yl*9.));float tepe=smoothstep(.35,1.,cos(uK*p.x+uF1-.45));
  float ky=smoothstep(2.6*px,1.1*px,yk)*.92;ky=max(ky,smoothstep(.02+.26*uFoam*(tepe+.12),0.,yk)*smoothstep(.42,.62,ns+.22*tepe*uFoam)*uFoam);
  float kiyi=smoothstep(3.4,2.3,p.x);ky=max(ky,kiyi*smoothstep(.05+.30*min(1.,uH),0.,yk)*smoothstep(.40,.60,ns)*min(1.,.25+uH));
  w=mix(w,mix(uUfuk,vec3(1.),.55+.4*uDay),ky);
  c=mix(c,w,smoothstep(px,-px,yl-eta));
 }
 c=mix(c,vec3(dot(c,vec3(.3,.5,.2))),uYag*.22);c+=uFlash*vec3(.22,.25,.32);
 c+=(h1(gl_FragCoord.xy+fract(uT))-.5)*.012;gl_FragColor=vec4(c,1.);}`;

  // Gündüz, alacakaranlık ve gece renkleri; güneş yüksekliğine göre karışır
  const RENK = {
    top: ["#3E97CC", "#48618F", "#040E1C"], mid: ["#86C6E4", "#B98A9A", "#0A2036"], ufuk: ["#DDF1F6", "#FFC79A", "#17395A"],
    bul: ["#FFFFFF", "#FFD9BE", "#2C4A66"], bulG: ["#C6DBE7", "#8F7F9E", "#142C44"], dag: ["#4E86A3", "#4A4C86", "#0A1D30"],
    b0: ["#A9E1EA", "#A9B9C6", "#2E6485"], b1: ["#5DBBD6", "#5E93B4", "#1D4F74"], b2: ["#2390BC", "#2F6F98", "#133D60"], b3: ["#0F6798", "#1A5079", "#0C2C49"], b4: ["#0A436F", "#103A5C", "#071E35"], kum: ["#F0E2BF", "#D2B79A", "#4D6373"],
  };
  for (const k in RENK) RENK[k] = RENK[k].map(rgb);

  function kur(kutu, secenek) {
    const o = secenek || {}, durgun = matchMedia("(prefers-reduced-motion: reduce)");
    const G = document.createElement("canvas"), U = document.createElement("canvas");
    G.setAttribute("aria-hidden", "true"); U.setAttribute("aria-hidden", "true");
    kutu.prepend(G, U);
    const x = U.getContext("2d");
    let gl = null, prog = null, yr = {}, olcek = 1, dpr = 1, w = 0, h = 0;
    const C = { H: .3, T: 4, rz: 5, dx: 1, cov: .2, yag: 0, sis: 0, kar: 0, gun: 30, gaz: 180, ay: -20, aaz: 180, evre: .5, lvl: 0, su: 1 }, Y = { ...C };
    let f1 = 0, f2 = 0, drift = 0, T = 0, son = 0, raf = 0, gorunur = false, dolu = false, flas = 0, sonFlas = 0, simsek = false;
    const damla = [], yagmur = Array.from({ length: 90 }, () => [Math.random(), Math.random(), .6 + Math.random() * .7]);
    const balik = [[.60, .50, .44, .10], [.72, .57, .38, .10], [.66, .42, .34, .10], [.82, .50, .42, .10], [.53, .58, .32, .10], [.76, .74, .80, -.05]].map(([a, b, c, d], i) => ({ x: a, y: b, s: c, v: d, i }));

    function glKur() {
      try {
        gl = G.getContext("webgl", { alpha: false, antialias: false, powerPreference: "low-power" });
        if (!gl) return;
        prog = gl.createProgram();
        for (const [t, s] of [[gl.VERTEX_SHADER, VS], [gl.FRAGMENT_SHADER, FS]]) {
          const sh = gl.createShader(t); gl.shaderSource(sh, s); gl.compileShader(sh);
          if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(sh));
          gl.attachShader(prog, sh);
        }
        gl.linkProgram(prog);
        if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(prog));
        gl.useProgram(prog);
        gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
        gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
        const a = gl.getAttribLocation(prog, "a"); gl.enableVertexAttribArray(a); gl.vertexAttribPointer(a, 2, gl.FLOAT, false, 0, 0);
        yr = {}; for (let i = 0, n = gl.getProgramParameter(prog, gl.ACTIVE_UNIFORMS); i < n; i++) { const u = gl.getActiveUniform(prog, i); yr[u.name] = gl.getUniformLocation(prog, u.name); }
      } catch (e) { console.warn("Deniz sahnesi düz çizimle açıldı:", e.message); gl = null; }
    }
    G.addEventListener("webglcontextlost", (e) => { e.preventDefault(); gl = null; });
    G.addEventListener("webglcontextrestored", () => { glKur(); if (gl && D) { D.remove(); D = null; } boyut(); tek(); });
    glKur();

    function boyut() {
      w = kutu.clientWidth; h = kutu.clientHeight; if (!w || !h) return false;
      dpr = Math.min(devicePixelRatio || 1, 2.5);
      const g = Math.min(dpr, 1.6) * olcek;
      G.width = Math.round(w * g); G.height = Math.round(h * g); U.width = Math.round(w * dpr); U.height = Math.round(h * dpr);
      if (gl) gl.viewport(0, 0, G.width, G.height);
      return true;
    }

    // Kare: sahnenin o anki ölçüleri ve renkleri
    let K = {};
    function kare() {
      const V = 8.6 + Math.max(0, C.H - 1.3) * 2.1, m = h / V, W = w / m, base = V * .44, hor = .62 + C.H * .34;
      const gece = 1 - yum(-13, -2, C.gun), g = yum(-3, 13, C.gun), tan = 1 - Math.max(g, gece), k = C.cov * .62 + C.yag * .25;
      const mix = (n, kk) => { const [a, b, c] = RENK[n]; let r = a.map((_, i) => a[i] * g + b[i] * tan + c[i] * gece); if (kk) { const gr = kar(.16, .66, g) * (1 - C.yag * .22); r = karr(r, [gr * .93, gr, gr * 1.06], k * kk); } return r; };
      const L = 4.4 + 1.9 * C.H, sy = (alt) => hor + (kis(alt, -12, 80) / 80) * (V - base - hor) * 1.15 + .1, sx = (az) => W * (.55 + ((az - 180) / 90) * .42);
      K = { V, m, W, base, hor, gece, g, tan, k: PI2 / L, chop: Math.min(.075, C.rz * .0019), foam: kis(yum(12, 45, C.rz) * .7 + yum(.6, 2.2, C.H) * .6, 0, 1), kaya: Math.max(1.0, C.H * .62 + .45),
        sun: [sx(C.gaz), sy(C.gun)], moon: [sx(C.aaz), sy(C.ay)], sunA: yum(-3.5, 1, C.gun), moonA: yum(-2, 4, C.ay) * (1 - .72 * g),
        isik: karr([1, .62, .34], [1, .95, .8], yum(2, 24, C.gun)), top: mix("top", 1), mid: mix("mid", 1), ufuk: mix("ufuk", .8), bul: karr(mix("bul"), [.42 * g + .1, .47 * g + .12, .54 * g + .17], C.yag * .75), bulG: karr(mix("bulG"), [.3 * g + .06, .35 * g + .08, .43 * g + .12], C.yag * .7), dag: mix("dag", .5),
        b: ["b0", "b1", "b2", "b3", "b4"].map((n) => mix(n, .42)), kum: mix("kum", .2) };
    }
    // Dalga yüzeyi; gölgelendiricideki dal() ile aynı
    function eta(X) {
      const a = .5 * C.H * (.92 + .08 * Math.sin(X * .41 + f1 * .19)), t = K.k * X + f1, s = Math.min(K.k * a, .42) * .5;
      return a * (Math.cos(t) + s * Math.cos(2 * t)) + K.chop * (Math.sin(5.7 * X + f2) + .6 * Math.sin(9.9 * X + 1.7 * f2)) + C.lvl;
    }
    const px = (X) => X * K.m, py = (Yy) => h - (Yy + K.base) * K.m;

    function glCiz() {
      const s1 = (n, v) => yr[n] && gl.uniform1f(yr[n], v), s3 = (n, v) => yr[n] && gl.uniform3f(yr[n], v[0], v[1], v[2]), s2 = (n, v) => yr[n] && gl.uniform2f(yr[n], v[0], v[1]);
      s2("uR", [G.width, G.height]); s1("uW", K.W); s1("uV", K.V); s1("uT", T % 900); s1("uBase", K.base); s1("uHor", K.hor); s1("uH", C.H); s1("uK", K.k);
      s1("uF1", f1); s1("uF2", f2); s1("uChop", K.chop); s1("uLvl", C.lvl); s1("uCov", C.cov); s1("uDrift", drift); s1("uDay", K.g); s1("uNight", K.gece); s1("uFoam", K.foam); s1("uFog", C.sis);
      s1("uSunA", K.sunA); s1("uMoonA", K.moonA); s1("uEvre", C.evre); s1("uFlash", flas); s1("uYag", C.yag); s2("uSun", K.sun); s2("uMoon", K.moon);
      s3("uTop", K.top); s3("uMid", K.mid); s3("uUfuk", K.ufuk); s3("uIsik", K.isik); s3("uBul", K.bul); s3("uBulG", K.bulG); K.b.forEach((c, i) => s3("uB" + i, c)); s3("uKum", K.kum); s3("uDag", K.dag);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    }
    // WebGL yoksa ya da kaybolursa: ayrı 2B tuvale düz renkli gök ve su
    let D = null;
    function duzCiz() {
      if (!D) { D = document.createElement("canvas"); D.setAttribute("aria-hidden", "true"); kutu.insertBefore(D, U); }
      if (D.width !== U.width || D.height !== U.height) { D.width = U.width; D.height = U.height; }
      const y = D.getContext("2d"); y.setTransform(dpr, 0, 0, dpr, 0, 0);
      const a = y.createLinearGradient(0, 0, 0, py(K.hor)); a.addColorStop(0, css(K.top)); a.addColorStop(1, css(K.ufuk)); y.fillStyle = a; y.fillRect(0, 0, w, h);
      for (const [g, p, r] of [[K.sunA * (1 - C.cov * .7), K.sun, "#FFF3D0"], [K.moonA, K.moon, "#F4F1E2"]]) { y.fillStyle = css(rgb(r), g); y.beginPath(); y.arc(px(p[0]), py(p[1]), .38 * K.m, 0, PI2); y.fill(); }
      y.fillStyle = css(karr(K.ufuk, K.b[1], .6)); y.fillRect(0, py(K.hor), w, h);
      [0, .34, .98, 1.9, 3].forEach((d, i) => { su(d, y); y.fillStyle = css(K.b[i]); y.fill(); });
      y.fillStyle = css(K.kum); y.beginPath(); y.moveTo(0, h); for (let X = 0; X <= K.W + .2; X += .2) y.lineTo(px(X), py(dip(X))); y.lineTo(w, h); y.fill();
      su(0, y); y.save(); y.clip(); y.strokeStyle = "rgba(255,255,255,.85)"; y.lineWidth = 3; su(0, y); y.stroke(); y.restore();
    }
    function su(d, y) { y = y || x; y.beginPath(); y.moveTo(0, h); for (let X = 0; X <= K.W + .1; X += .1) y.lineTo(px(X), py(eta(X) * Math.exp(-K.k * d * .9) - d)); y.lineTo(w, h); y.closePath(); }
    const dip = (X) => C.lvl - K.base * .7 - .22 * Math.sin(X * .75 + .8) - .1 * Math.sin(X * 1.9) - .045 * X;

    // Gece karartılmış renk
    const kr = (hex, a) => css(karr(karr(rgb(hex), [.05, .13, .22], K.gece * .68 + K.tan * .16 + C.yag * .1), K.isik, K.tan * .1), a);
    function sekil(N, X0, Y0, s) { // köşeleri yumuşak çokgen
      const P = N.map(([a, b]) => [px(X0 + a * s), py(Y0 + b * s)]), o2 = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
      x.beginPath(); const b0 = o2(P[P.length - 1], P[0]); x.moveTo(b0[0], b0[1]); P.forEach((p, i) => { const n = o2(p, P[(i + 1) % P.length]); x.quadraticCurveTo(p[0], p[1], n[0], n[1]); }); x.closePath();
    }
    function kaya() {
      const t = K.kaya, B = -K.base - .3;
      // [köşeler, açık, orta]: önce alttaki kayalar, en son balıkçının durduğu blok
      const bl = (X, Yy, a, b, s) => Array.from({ length: 7 }, (_, i) => { const t2 = (i / 7) * PI2 + s, k = .86 + .2 * Math.sin(i * 2.7 + s * 5); return [X + Math.cos(t2) * a * k, Yy + Math.sin(t2) * b * k]; });
      const d = K.base, N = [
        [[[-1, B], [-1, -.2], [1.6, -.3], [2.1, -d * .45], [2.5, B]], 0],
        [bl(2.55, -d * .80, .62, .42, .4), 1], [bl(3.25, -d * .86, .36, .24, 1.1), 2], [bl(1.5, -d * .78, .75, .55, 2), 2], [bl(.4, -d * .74, .8, .62, 1.2), 1],
        [bl(2.25, -d * .52, .56, .46, 1.9), 0], [bl(1.25, -d * .47, .72, .5, .2), 1], [bl(.1, -d * .42, .85, .55, 2.6), 2], [bl(2.02, -d * .22, .58, .46, .9), 2], [bl(.85, -d * .16, .85, .55, 1.5), 0],
        [[[-.8, -.7], [-.8, t - .05], [.1, t + .06], [1.85, t + .02], [2.15, t - .28], [2.12, t - .9], [1.7, -.42], [.6, -.55]], 1], [bl(2.18, Math.min(.12, t - .95), .46, .40, .5), 0]];
      const R = ["#6C8291", "#5F7685", "#526979"], I = ["#93A8B4", "#849AA7", "#748B99"];
      ot(3.5, 9, .9, 1); ot(K.W * .62, 11, .75, 2); ot(K.W * .94, 12, 1.05, 3); // yosunlar kayanın arkasında
      N.forEach(([P, i], j) => {
        const Yt = Math.max(...P.map((q) => q[1])), Yb = Math.max(-d, Math.min(...P.map((q) => q[1])));
        sekil(P, 0, 0, 1); const a = x.createLinearGradient(0, py(Yt), 0, py(Yb)); a.addColorStop(0, kr(I[i])); a.addColorStop(.35, kr(R[i])); a.addColorStop(1, kr("#30465A")); x.fillStyle = a; x.fill();
        x.save(); x.clip(); x.strokeStyle = kr("#FFFFFF", .10 + .16 * K.g); x.lineWidth = K.m * .07; sekil(P, 0, -.0, 1); x.save(); x.translate(0, K.m * .02); x.stroke(); x.restore();
        x.strokeStyle = kr("#30465A", .45); x.lineWidth = K.m * .03; x.lineJoin = "round"; const o1 = P.reduce((q, z) => [q[0] + z[0] / P.length, q[1] + z[1] / P.length], [0, 0]); x.beginPath(); x.moveTo(px(o1[0] - .25), py(Yt)); x.lineTo(px(o1[0] - .1), py((Yt + o1[1]) / 2)); x.lineTo(px(o1[0] + (j % 2 ? .16 : -.24)), py(o1[1] - .1)); x.stroke();
        x.restore();
      });
      // su çizgisinde ıslak ve yosunlu kuşak
      x.save(); x.globalCompositeOperation = "source-atop"; const y1 = .22 + C.H * .3, ys = x.createLinearGradient(0, py(y1), 0, py(-.5 - C.H * .2)); ys.addColorStop(0, kr("#2C5148", 0)); ys.addColorStop(.35, kr("#2C5148", .55)); ys.addColorStop(1, kr("#2C5148", 0)); x.fillStyle = ys; x.fillRect(0, py(y1), px(3), K.m * (y1 + .5 + C.H * .2)); x.restore();
      // suyun altında kalan kısım mavileşir
      x.save(); x.globalCompositeOperation = "source-atop"; su(0); x.fillStyle = css(K.b[2], .42); x.fill(); su(.98); x.fillStyle = css(K.b[3], .22); x.fill(); su(1.9); x.fillStyle = css(K.b[4], .30); x.fill(); x.restore();
    }
    function ot(X0, n, boy, s) {
      x.lineCap = "round";
      for (let i = 0; i < n; i++) {
        const X = X0 + (i - n / 2) * .085, b = boy * (.62 + .38 * Math.abs(Math.sin(i * 2.3 + s))), y = dip(X) - .05, sal = (.10 + Math.min(.3, C.H * .2)) * Math.sin(K.k * X + f1 + Math.PI / 2 + i * .12) + .04 * Math.sin(T * .7 + i);
        x.strokeStyle = kr(i % 3 ? "#3C8A62" : "#5FA873"); x.lineWidth = K.m * .045; x.beginPath(); x.moveTo(px(X), py(y)); x.quadraticCurveTo(px(X + sal * .15), py(y + b * .55), px(X + sal), py(y + b)); x.stroke();
      }
    }
    function balikCiz(X, Yy, s, yon, faz, r, al) {
      x.save(); x.translate(px(X), py(Yy)); x.scale(yon * K.m * s, K.m * s); const k = Math.sin(faz) * .12;
      x.fillStyle = r; x.beginPath(); x.moveTo(.5, 0); x.bezierCurveTo(.3, -.2, -.1, -.2, -.34, -.03 + k * .4); x.lineTo(-.55, -.17 + k); x.quadraticCurveTo(-.47, k, -.55, .17 + k); x.lineTo(-.34, .03 + k * .4); x.bezierCurveTo(-.1, .18, .3, .18, .5, 0); x.fill();
      x.beginPath(); x.moveTo(.12, -.14); x.quadraticCurveTo(-.03, -.28, -.16, -.12); x.fill(); x.fillStyle = css(K.b[0], al); x.beginPath(); x.arc(.33, -.035, .026, 0, PI2); x.fill(); x.restore();
    }
    function baliklar(dt) {
      for (const b of balik) {
        b.x += (b.v * dt * (1 + .4 * Math.sin(T * .5 + b.i))) / K.W * 2.2; if (b.x > 1.15) b.x = .42; if (b.x < .36 && b.v < 0) b.v = -b.v; if (b.x > 1.1 && b.i === 5) b.v = -Math.abs(b.v);
        const X = b.x * K.W, d = -b.y * K.base * 1.0 + eta(X) * .35 + .05 * Math.sin(T * .8 + b.i * 2), a = kis((b.x - .36) * 9, 0, 1) * kis((1.15 - b.x) * 12, 0, 1);
        balikCiz(X, Math.max(d, dip(X) + b.s * .4), b.s, Math.sign(b.v), T * (5 - b.s * 3) + b.i, css(karr(K.b[4], [.02, .09, .17], .35), .8 * a), .9 * a);
      }
    }
    // Balıkçı: ayakları (X, Y) noktasında, 1,75 m
    function balikci(X, Yy) {
      const m = K.m, rz = C.rz * C.dx, sal = Math.sin(T * 1.1) * .012, cek = Math.max(0, Math.sin(T * .37) - .93) * 5, yagm = C.yag > .35, e = (a, b) => [px(X + a), py(Yy + b)];
      const cz = (L, g, r) => { x.strokeStyle = r; x.lineWidth = g * m; x.lineCap = x.lineJoin = "round"; x.beginPath(); L.forEach((p, i) => { const q = e(p[0], p[1]); i ? x.lineTo(q[0], q[1]) : x.moveTo(q[0], q[1]); }); x.stroke(); };
      const dol = (L, r) => { x.fillStyle = r; sekil(L, X, Yy, 1); x.fill(); };
      x.fillStyle = "rgba(4,18,32,.28)"; x.beginPath(); const s0 = e(.08, -.01); x.ellipse(s0[0], s0[1], .42 * m, .05 * m, 0, 0, PI2); x.fill();
      const mont = yagm ? "#F0B429" : "#1E5F8F", montK = yagm ? "#CF9318" : "#15486F", gov = [.02 + sal, 0];
      // bacaklar
      cz([[-.05, .86], [-.10, .46], [-.13, .1]], .155, kr("#22384B")); cz([[.03, .86], [.13, .48], [.15, .1]], .165, kr("#2E4960"));
      cz([[-.13, .16], [-.13, .05], [-.05, .05]], .13, kr("#3A2C24")); cz([[.15, .16], [.15, .05], [.24, .05]], .14, kr("#4A382D"));
      // arka kol, kamış, gövde
      const el = [.46 + sal, 1.17 + cek * .03], el2 = [.27 + sal, 1.0], sm = samandira(), uc = kamisUcu(X, Yy, el, el2, cek);
      cz([[.03 + gov[0], 1.36], [.24, 1.13], el], .095, kr(montK));
      kamis(X, Yy, el, el2, uc, sm);
      const hv = kis(-rz * .004, -.13, .13) * (1 + .35 * Math.sin(T * (3 + C.rz * .08))); // ceket eteği rüzgârla açılır
      dol([[-.15, 1.42], [.10, 1.47], [.19, 1.30], [.17, 1.0], [.15, .76], [-.15 + hv, .74], [-.21 + hv * .6, 1.0], [-.20, 1.28]].map(([a, b]) => [a * 1.14 + gov[0], b]), kr(mont));
      // can yeleği
      if (!yagm) { dol([[-.13, 1.40], [.10, 1.43], [.17, 1.27], [.17, .98], [-.17, .96], [-.18, 1.22]].map(([a, b]) => [a * 1.1 + gov[0], b]), kr("#E2603A")); cz([[-.14 + gov[0], 1.16], [.14 + gov[0], 1.17]], .035, kr("#F7E9C8")); cz([[.03 + gov[0], 1.40], [.05 + gov[0], .99]], .02, kr("#A83E20")); }
      // baş
      cz([[.0 + gov[0], 1.44], [.02 + gov[0], 1.52]], .10, kr("#D9A27E")); const b = e(.045 + gov[0], 1.62); x.fillStyle = kr("#E8B793"); x.beginPath(); x.ellipse(b[0], b[1], .098 * m, .118 * m, 0, 0, PI2); x.fill();
      const bu = e(.145 + gov[0], 1.60); x.beginPath(); x.arc(bu[0], bu[1], .022 * m, 0, PI2); x.fill();
      x.fillStyle = kr("#22384B"); const gz = e(.10 + gov[0], 1.635); x.beginPath(); x.arc(gz[0], gz[1], .013 * m, 0, PI2); x.fill();
      if (yagm) { dol([[-.13, 1.46], [-.12, 1.70], [.02, 1.80], [.13, 1.74], [.07, 1.66], [.0, 1.55], [.06, 1.45]].map(([a, c]) => [a + gov[0], c]), kr(mont)); }
      else { x.fillStyle = kr("#B3402A"); x.beginPath(); const q = e(.04 + gov[0], 1.655); x.ellipse(q[0], q[1], .112 * m, .11 * m, 0, Math.PI, 0); x.closePath(); x.fill(); cz([[-.065 + gov[0], 1.655], [.15 + gov[0], 1.655]], .045, kr("#F3E6CF")); }
      // ön kol ve eller
      cz([[.04 + gov[0], 1.34], [.14, 1.08], el2], .105, kr(yagm ? montK : "#2A76AC")); x.fillStyle = kr("#E8B793"); for (const q of [el, el2]) { const z = e(q[0], q[1]); x.beginPath(); x.arc(z[0], z[1], .05 * m, 0, PI2); x.fill(); }
      if (K.gece > .3) { const l = e(.15 + gov[0], 1.69), a = x.createRadialGradient(l[0], l[1], 0, l[0], l[1], 1.5 * m); a.addColorStop(0, `rgba(255,244,205,${.6 * K.gece})`); a.addColorStop(.12, `rgba(255,240,195,${.22 * K.gece})`); a.addColorStop(1, "rgba(255,240,190,0)"); x.fillStyle = a; x.beginPath(); x.moveTo(l[0], l[1]); x.arc(l[0], l[1], 1.5 * m, -.05, .85); x.fill(); x.beginPath(); x.arc(l[0], l[1], .16 * m, 0, PI2); x.fill(); }
    }
    function kamisUcu(X, Yy, el, el2, cek) { const a = Math.atan2(el[1] - el2[1], el[0] - el2[0]) + .05, eg = .28 + cek * .05 + .03 * Math.sin(f1); return [X + el2[0] + Math.cos(a - eg) * 2.75, Yy + el2[1] + Math.sin(a - eg) * 2.75 + .12]; }
    function kamis(X, Yy, el, el2, uc, sm) {
      const a = Math.atan2(el[1] - el2[1], el[0] - el2[0]) + .05, A = [X + el2[0] - Math.cos(a) * .22, Yy + el2[1] - Math.sin(a) * .22], B = [X + el2[0] + Math.cos(a) * 1.75, Yy + el2[1] + Math.sin(a) * 1.75];
      x.lineCap = "round"; const N = 16, no = (u) => [(1 - u) * (1 - u) * A[0] + 2 * u * (1 - u) * B[0] + u * u * uc[0], (1 - u) * (1 - u) * A[1] + 2 * u * (1 - u) * B[1] + u * u * uc[1]];
      for (let i = 0; i < N; i++) { const p = no(i / N), q = no((i + 1) / N); x.strokeStyle = kr(i < 3 ? "#2B1D16" : i % 5 === 4 ? "#C9A15A" : "#7A4A2E"); x.lineWidth = Math.max(1.1, K.m * kar(.05, .016, i / N)); x.beginPath(); x.moveTo(px(p[0]), py(p[1])); x.lineTo(px(q[0]), py(q[1])); x.stroke(); }
      x.fillStyle = kr("#C4CED5"); x.beginPath(); x.arc(px(X + el[0] - .04), py(Yy + el[1] - .09), .055 * K.m, 0, PI2); x.fill();
      // misina: uçtan şamandıraya, rüzgârla yana yatar
      const kx = (uc[0] + sm.x) / 2 + kis(C.rz * C.dx * .010, -.5, .5), ky = (uc[1] + sm.y) / 2 - .38 + .03 * Math.sin(T * 2);
      x.strokeStyle = css(karr([1, 1, 1], [.75, .85, .95], K.gece), .8); x.lineWidth = 1; x.beginPath(); x.moveTo(px(uc[0]), py(uc[1])); x.quadraticCurveTo(px(kx), py(ky), px(sm.x), py(sm.y + .15)); x.stroke();
    }
    function samandira() { const X = K.W * .66, y = eta(X), e = Math.atan2(eta(X + .12) - eta(X - .12), .24), d = Math.max(0, Math.sin(T * .83) * Math.sin(T * .31) - .80) * .5; return { x: X, y: y - d, a: e }; }
    function samCiz() {
      const s = samandira(), m = K.m, r = .115;
      x.strokeStyle = css([.9, .97, 1], .55); x.lineWidth = 1; const ig = [s.x + .12 * Math.sin(T * .6), Math.max(s.y - K.base * .47, dip(s.x) + .3)]; x.beginPath(); x.moveTo(px(s.x), py(s.y - .1)); x.quadraticCurveTo(px(s.x + .05), py((s.y + ig[1]) / 2), px(ig[0]), py(ig[1])); x.stroke();
      x.strokeStyle = kr("#DCE6EB"); x.lineWidth = Math.max(1.2, m * .022); x.beginPath(); x.moveTo(px(ig[0]), py(ig[1])); x.lineTo(px(ig[0]), py(ig[1] - .08)); x.arc(px(ig[0] + .035), py(ig[1] - .08), .035 * m, Math.PI, 0, true); x.stroke();
      x.fillStyle = kr("#F08C6A"); x.beginPath(); x.ellipse(px(ig[0] + .02), py(ig[1] - .10), .05 * m, .024 * m, .6, 0, PI2); x.fill();
      x.save(); x.translate(px(s.x), py(s.y)); x.rotate(-s.a * .8); x.fillStyle = kr("#FFFFFF"); x.beginPath(); x.arc(0, 0, r * m, 0, PI2); x.fill(); x.fillStyle = kr("#D8402B"); x.beginPath(); x.arc(0, 0, r * m, Math.PI, 0); x.fill(); x.fillRect(-.016 * m, -.24 * m, .032 * m, .14 * m); x.fillStyle = "rgba(255,255,255,.5)"; x.beginPath(); x.arc(-.04 * m, -.045 * m, .024 * m, 0, PI2); x.fill();
      if (K.gece > .4) { const a = x.createRadialGradient(0, -.24 * m, 0, 0, -.24 * m, .42 * m); a.addColorStop(0, `rgba(170,255,150,${.9 * K.gece})`); a.addColorStop(.18, `rgba(130,240,130,${.4 * K.gece})`); a.addColorStop(1, "rgba(120,240,130,0)"); x.fillStyle = a; x.beginPath(); x.arc(0, -.24 * m, .42 * m, 0, PI2); x.fill(); }
      x.restore(); su(0); x.save(); x.clip(); x.fillStyle = css(K.b[0], .38); x.fillRect(px(s.x) - r * m * 1.3, py(s.y + r), r * m * 2.6, r * m * 2.4); x.restore();
    }
    // Ufuktaki küçük balıkçı teknesi
    function tekne() {
      if (C.H > 2) return; const X = K.W * .80 + .25 * Math.sin(T * .03), y = K.hor * .80 + .05 * Math.sin(f1 * .9 + 2), s = .62; x.save(); x.translate(px(X), py(y)); x.rotate(.05 * Math.sin(f1 * .9 + 1) * Math.min(1, .4 + C.H)); x.scale(K.m * s, -K.m * s);
      const p = (L, r) => { x.fillStyle = r; x.beginPath(); L.forEach((q, i) => (i ? x.lineTo(q[0], q[1]) : x.moveTo(q[0], q[1]))); x.closePath(); x.fill(); };
      p([[-.8, .34], [-.62, -.02], [.6, -.02], [.95, .46]], kr("#F4F7F8")); p([[-.70, .13], [-.62, -.02], [.6, -.02], [.74, .13]], kr("#1E6FA8")); p([[-.42, .34], [-.42, .72], [.12, .72], [.22, .36]], kr("#FFFFFF")); p([[-.48, .72], [-.48, .79], [.2, .79], [.2, .72]], kr("#D8402B")); p([[-.02, .44], [-.02, .64], [.12, .64], [.17, .44]], K.gece > .3 ? "rgba(255,221,140,.95)" : kr("#7FB9D3"));
      x.strokeStyle = kr("#54707F"); x.lineWidth = .035; x.beginPath(); x.moveTo(-.3, .79); x.lineTo(-.3, 1.3); x.lineTo(-.78, .4); x.stroke(); x.restore();
      if (K.gece > .3) { x.fillStyle = `rgba(255,232,170,${.9 * K.gece})`; x.beginPath(); x.arc(px(X - .3 * s), py(y + 1.32 * s), 1.8, 0, PI2); x.fill(); }
    }
    function martilar() {
      const a = K.g * (1 - yum(.3, .7, C.yag)) * (1 - yum(35, 50, C.rz)); if (a < .05) return;
      x.strokeStyle = css([1, 1, 1], .95 * a); x.lineCap = "round"; x.lineJoin = "round";
      for (let i = 0; i < 3; i++) { const yn = C.dx || 1, u = ((T * .018 * (1 + i * .22) + i * .37) % 1.2) - .1, X = (yn > 0 ? u : 1 - u) * K.W, y = K.hor + 2.1 + i * .42 + .2 * Math.sin(T * .5 + i * 2), s = .2 - i * .035, k = Math.sin(T * (4 + i) + i) * (Math.sin(T * .4 + i) > 0 ? 1 : .15) * .5; x.lineWidth = K.m * .032; x.beginPath(); x.moveTo(px(X - s), py(y + s * (.2 + k))); x.quadraticCurveTo(px(X - s * .45), py(y + s * (.42 + k * .4)), px(X), py(y)); x.quadraticCurveTo(px(X + s * .45), py(y + s * (.42 + k * .4)), px(X + s), py(y + s * (.2 + k))); x.stroke(); }
    }
    // Rüzgâr çizgileri: sayısı ve hızı rüzgârla artar
    function ruzgar() {
      const n = Math.round(kis((C.rz - 5) / 6, 0, 8)); x.lineCap = "round";
      for (let i = 0; i < n; i++) {
        const v = .05 + C.rz * .006, u = (T * v * (.8 + (i % 3) * .2) + i * .381) % 1.5, X = (C.dx > 0 ? u * 1.1 - .3 : 1.2 - u * 1.1) * K.W, y = K.hor + .55 + ((i * .618) % 1) * (K.V - K.base - K.hor - 1.5), L = (.7 + C.rz * .018) * C.dx, a = Math.sin(kis(u / 1.5, 0, 1) * Math.PI) * (.35 + .3 * K.g);
        const g = x.createLinearGradient(px(X - L), 0, px(X), 0); g.addColorStop(0, "rgba(255,255,255,0)"); g.addColorStop(1, `rgba(255,255,255,${a})`); x.strokeStyle = g; x.lineWidth = 1.8; x.beginPath(); x.moveTo(px(X - L), py(y)); x.bezierCurveTo(px(X - L * .66), py(y + .09), px(X - L * .33), py(y - .09), px(X), py(y)); if (i % 2) x.quadraticCurveTo(px(X + .18 * C.dx), py(y + .06), px(X + .12 * C.dx), py(y + .17)); x.stroke();
      }
    }
    function yagis(dt) {
      if (C.yag < .04 && C.kar < .04) return; const n = Math.round(yagmur.length * Math.max(C.yag, C.kar)), eg = kis(C.rz * C.dx * .012, -.7, .7), kr2 = C.kar > C.yag;
      x.strokeStyle = `rgba(220,236,246,${.42 + .2 * K.g})`; x.fillStyle = "rgba(255,255,255,.9)"; x.lineWidth = 1.2; x.beginPath();
      for (let i = 0; i < n; i++) { const p = yagmur[i]; p[1] += dt * (kr2 ? .14 : 1.35) * p[2]; p[0] += dt * eg * (kr2 ? .3 : 1.0) * p[2]; if (p[1] > 1) { p[1] = -.05; p[0] = Math.random() * 1.6 - .3; } const X = p[0] * w, y = p[1] * py(0); if (kr2) { x.moveTo(X + 2, y); x.arc(X + (Math.sin(T + i) * 4), y, 1.1 + p[2] * .8, 0, PI2); } else { x.moveTo(X, y); x.lineTo(X + eg * 13 * p[2], y + 15 * p[2]); } }
      kr2 ? x.fill() : x.stroke();
    }
    function serpinti(dt) {
      const X = 2.75, v = -Math.sin(K.k * X + f1); if (!durgun.matches && C.H > .3 && v > .55 && damla.length < 90 && Math.random() < C.H * .9) for (let i = 0; i < 2 + C.H * 2; i++) damla.push([X - Math.random() * .5, eta(X) + .05, -.5 + Math.random() * 1.5, 1.1 + Math.random() * (1 + C.H * 1.5), .7 + Math.random() * .6, .012 + Math.random() * .028]);
      x.fillStyle = css(karr([1, 1, 1], K.b[0], K.gece * .5), .9); x.beginPath();
      for (let i = damla.length; i--;) { const p = damla[i]; p[4] -= dt; p[3] -= 9.8 * dt * .55; p[0] += p[2] * dt; p[1] += p[3] * dt; if (p[4] < 0 || p[1] < eta(p[0]) - .1) { damla.splice(i, 1); continue; } x.moveTo(px(p[0]) + p[5] * K.m, py(p[1])); x.arc(px(p[0]), py(p[1]), p[5] * K.m, 0, PI2); }
      x.fill();
    }
    // Dalga boyu ölçüsü: çukurdan tepeye, balıkçıyla aynı ölçekte
    function olcu() {
      if (!Y.su || C.H < .02) return; const X = K.W - .34, a = py(C.H / 2 + C.lvl), b = py(-C.H / 2 + C.lvl), t = 6;
      x.lineCap = "round"; for (const [r, g] of [["rgba(5,25,43,.55)", 5], ["#FFFFFF", 2.4]]) { x.strokeStyle = r; x.lineWidth = g; x.beginPath(); x.moveTo(px(X) - t, a); x.lineTo(px(X) + t, a); x.moveTo(px(X), a); x.lineTo(px(X), b); x.moveTo(px(X) - t, b); x.lineTo(px(X) + t, b); x.stroke(); }
      if (o.olcu) o.olcu(px(X) - 14, (a + b) / 2);
    }

    function ciz(dt) {
      if (!w && !boyut()) return;
      kare(); if (gl) glCiz(); else duzCiz();
      x.setTransform(dpr, 0, 0, dpr, 0, 0); x.clearRect(0, 0, w, h);
      kaya(); // önce çizilir: su altı boyaması yalnız kaya ve otlara uygulanır
      baliklar(dt); tekne(); martilar(); ruzgar(); balikci(1.18, K.kaya); samCiz(); serpinti(dt); yagis(dt); olcu();
    }
    // İlk karelerde ekran kartının süresi ölçülür: sahne düşük çözünürlükte başlar, telefon kaldırıyorsa hemen netleşir.
    // Sonradan kare hızı düşerse çözünürlük azalır; o da yetmezse kareler seyrekleşir ki telefon ısınmasın, menü takılmasın.
    let say = 0, top = 0, ara = 0, yokla = 0;
    function glSure() { const t = performance.now(); glCiz(); gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array(4)); return performance.now() - t; }
    function yoklama() {
      if (!gl) { yokla = 3; return; }
      if (++yokla < 3) return; // ilk kare betiğin derlenmesini de içerir
      const ms = Math.max(.5, glSure()); olcek = kis(.5 * Math.sqrt(10 / ms), .3, 1); boyut();
      const son1 = ms * (olcek / .5) ** 2; if (son1 > 24) ara = Math.min(250, son1 * 2);
    }
    function hizOlc(dt) { top += dt; if (++say < 45) return; const o1 = top / say; say = top = 0; if (o1 > .026 && olcek > .4) { olcek = Math.max(.4, olcek - .2); boyut(); } else if (o1 > .034) ara = Math.max(ara, 48); }
    function adim(ts) {
      raf = 0; if (son && ts - son < ara) { raf = requestAnimationFrame(adim); return; }
      const g = son ? (ts - son) / 1000 : 0, dt = kis(g, 0, ara ? .25 : .05); if (son && !ara && yokla > 2) hizOlc(kis(g, 0, .2));
      if (!yokla && gl) { olcek = .5; boyut(); }
      son = ts; ilerle(dt); ciz(dt); if (yokla < 3) { yoklama(); if (yokla > 2) ciz(0); }
      if (gorunur && !durgun.matches) raf = requestAnimationFrame(adim);
    }
    function ilerle(dt) {
      T += dt; const u = 1 - Math.exp(-dt * 3.2); for (const k in C) if (k !== "gaz" && k !== "aaz" && k !== "evre") C[k] = kar(C[k], Y[k], u); C.gaz = kar(C.gaz, Y.gaz, u); C.aaz = kar(C.aaz, Y.aaz, u); C.evre = Y.evre;
      f1 += (dt * PI2) / C.T; f2 += dt * (3 + C.rz * .05); drift -= dt * C.rz * C.dx * .0022;
      flas = Math.max(0, flas - dt * 1.6); if (simsek && T - sonFlas > 8 + Math.random() * 6) { sonFlas = T; flas = .8; }
    }
    function tek() { if (durgun.matches || !gorunur) { for (const k in Y) C[k] = Y[k]; if (boyut()) ciz(0); } else basla(); }
    function basla() { if (!raf && gorunur && !durgun.matches && !document.hidden) { son = 0; raf = requestAnimationFrame(adim); } }
    function dur() { cancelAnimationFrame(raf); raf = 0; }
    new IntersectionObserver((E) => { gorunur = E[E.length - 1].isIntersecting; if (gorunur) { boyut(); tek(); } else dur(); }, { threshold: .02 }).observe(kutu);
    new ResizeObserver(() => { if (boyut() && gorunur && !raf) { kare(); ciz(0); } }).observe(kutu);
    document.addEventListener("visibilitychange", () => (document.hidden ? dur() : basla()));
    durgun.addEventListener("change", () => { dur(); tek(); });

    return {
      // v: BR_DENIZ.an çıktısı, gok: BR_DENIZ.gok çıktısı; aninda: geçişsiz
      ayar(v, gok, aninda) {
        const kd = v.kod, yon = v.ryon == null ? 270 : v.ryon;
        Y.su = v.dalga == null ? 0 : 1; Y.H = v.dalga == null ? .06 : kis(v.dalga, 0, 7); Y.T = v.aralik ? kis(v.aralik, 2.2, 14) : 3.6; Y.rz = v.ruzgar == null ? 0 : kis(v.ruzgar, 0, 110); Y.dx = Math.sin(yon * Math.PI / 180) >= 0 ? 1 : -1;
        Y.cov = kd == null ? .25 : kd === 0 ? 0 : kd === 1 ? .22 : kd === 2 ? .5 : .92; Y.sis = kd === 45 || kd === 48 ? 1 : 0; Y.kar = (kd >= 71 && kd <= 77) || kd === 85 || kd === 86 ? .8 : 0;
        Y.yag = kd == null ? 0 : kd >= 95 ? 1 : [55, 65, 67, 82].includes(kd) ? .9 : [53, 63, 81, 66, 57].includes(kd) ? .65 : (kd >= 51 && kd <= 61) || kd === 80 ? .4 : 0; simsek = kd >= 95;
        Y.gun = gok.gunes.alt; Y.gaz = gok.gunes.az; Y.ay = gok.ay.alt; Y.aaz = gok.ay.az; Y.evre = gok.evre; Y.lvl = v.seviye == null ? 0 : v.seviye / 100;
        if (aninda || !dolu) { dolu = true; for (const k in Y) C[k] = Y[k]; }
        tek();
      },
      boyut, dur, hiz: () => ({ olcek: +olcek.toFixed(2), ara: Math.round(ara) }),
    };
  }
  window.BR_SAHNE = { kur };
})();
