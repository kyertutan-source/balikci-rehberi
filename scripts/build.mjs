import { build } from "esbuild";
const common = { bundle: true, format: "iife", platform: "browser", target: "es2020", minify: true };
await build({ ...common, entryPoints: ["src/claude.js"], globalName: "BRClaude", outfile: "www/claude.js" });
await build({ ...common, entryPoints: ["src/pro.js"], globalName: "BRPro", outfile: "www/pro.js" });
console.log("www/claude.js ve www/pro.js hazır");
