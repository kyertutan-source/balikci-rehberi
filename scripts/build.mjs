import { build } from "esbuild";
const common = { bundle: true, format: "iife", platform: "browser", target: "es2020", minify: true };
await build({ ...common, entryPoints: ["src/claude.js"], globalName: "BRClaude", outfile: "www/claude.js" });
await build({ ...common, entryPoints: ["src/pro.js"], globalName: "BRPro", outfile: "www/pro.js" });
await build({ ...common, entryPoints: ["src/konum.js"], globalName: "BRKonum", outfile: "www/konum.js" });
await build({ ...common, entryPoints: ["src/paylas.js"], globalName: "BRPaylas", outfile: "www/paylas.js" });
await build({ ...common, entryPoints: ["src/geri.js"], globalName: "BRGeri", outfile: "www/geri.js" });
console.log("www/claude.js, www/pro.js, www/konum.js, www/paylas.js ve www/geri.js hazır");
