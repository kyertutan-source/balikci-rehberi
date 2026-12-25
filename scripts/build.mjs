import { copyFile } from "node:fs/promises";
import { build } from "esbuild";
const common = { bundle: true, format: "iife", platform: "browser", target: "es2020", minify: true };
await build({ ...common, entryPoints: ["src/claude.js"], globalName: "BRClaude", outfile: "www/claude.js" });
await build({ ...common, entryPoints: ["src/pro.js"], globalName: "BRPro", outfile: "www/pro.js" });
await build({ ...common, entryPoints: ["src/konum.js"], globalName: "BRKonum", outfile: "www/konum.js" });
await build({ ...common, entryPoints: ["src/paylas.js"], globalName: "BRPaylas", outfile: "www/paylas.js" });
await build({ ...common, entryPoints: ["src/gorunum.js"], globalName: "BRGorunum", outfile: "www/gorunum.js" });
await build({ ...common, entryPoints: ["src/geri.js"], globalName: "BRGeri", outfile: "www/geri.js" });
await build({ ...common, entryPoints: ["src/yedek.js"], globalName: "BRYedek", outfile: "www/yedek.js" });
await build({ ...common, entryPoints: ["src/harita.js"], globalName: "BRHarita", outfile: "www/harita.js", define: { "import.meta.url": '""' } });
await build({ ...common, entryPoints: ["src/karo-isci.js"], outfile: "www/karo-isci.js" });
await build({ ...common, entryPoints: ["src/gelgit.js"], globalName: "BRGelgit", outfile: "www/gelgit.js" });
await build({ ...common, entryPoints: ["src/widget.js"], globalName: "BRWidget", outfile: "www/widget.js" });
await build({ ...common, entryPoints: ["src/widget-arka.js"], globalName: "BRWidgetArka", outfile: "www/widget-arka.js" });
// MapLibre'nin karoları arka planda çözen işçi betiği; uygulamanın içinden, ayrı dosya olarak yüklenir
await copyFile("node_modules/maplibre-gl/dist/maplibre-gl-worker.mjs", "www/harita-isci.js");
await copyFile("node_modules/maplibre-gl/dist/maplibre-gl.css", "www/harita.css");
console.log("www/ içindeki claude, pro, konum, paylas, gorunum, geri, yedek, harita, harita-isci, karo-isci, gelgit, widget ve widget-arka betikleri hazır");
