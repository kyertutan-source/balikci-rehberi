import { build } from "esbuild";
await build({
  entryPoints: ["src/claude.js"],
  bundle: true,
  format: "iife",
  globalName: "BRClaude",
  platform: "browser",
  target: "es2020",
  minify: true,
  outfile: "www/claude.js",
});
console.log("www/claude.js hazır");
