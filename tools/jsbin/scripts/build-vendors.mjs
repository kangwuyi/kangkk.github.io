import { copyFileSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { build } from "esbuild";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const vendor = resolve(root, "vendor");
const copy = (from, to) => copyFileSync(resolve(root, "node_modules", from), resolve(vendor, to));

mkdirSync(vendor, { recursive: true });
mkdirSync(resolve(vendor, "licenses"), { recursive: true });

for (const [source, target] of [
  ["vue/dist/vue.global.prod.js", "vue.global.prod.js"],
  ["react/umd/react.production.min.js", "react.production.min.js"],
  ["react-dom/umd/react-dom.production.min.js", "react-dom.production.min.js"],
  ["jszip/dist/jszip.min.js", "jszip.min.js"],
  ["@babel/standalone/babel.min.js", "babel.min.js"],
  ["less/dist/less.min.js", "less.min.js"],
  ["sass.js/dist/sass.sync.js", "sass.sync.js"],
]) {
  copy(source, target);
}

for (const [source, target] of [
  ["vue/LICENSE", "vue-MIT.txt"],
  ["@vue/compiler-sfc/LICENSE", "vue-compiler-MIT.txt"],
  ["svelte/LICENSE.md", "svelte-MIT.txt"],
  ["react/LICENSE", "react-MIT.txt"],
  ["react-dom/LICENSE", "react-dom-MIT.txt"],
  ["jszip/LICENSE.markdown", "jszip-MIT.txt"],
  ["@babel/standalone/LICENSE", "babel-MIT.txt"],
  ["sass.js/LICENSE", "sass-js-MIT.txt"],
  ["pug/LICENSE", "pug-MIT.txt"],
]) {
  copy(source, `licenses/${target}`);
}

for (const [entry, outfile] of [
  ["src/compiler-entry.js", "compiler-bundle.js"],
  ["src/svelte-runtime-entry.js", "svelte-runtime.js"],
]) {
  await build({
    entryPoints: [resolve(root, entry)],
    bundle: true,
    format: "iife",
    platform: "browser",
    target: "es2020",
    outfile: resolve(vendor, outfile),
    minify: true,
    alias: {
      fs: resolve(root, "src/browser-shims/fs.js"),
      path: "path-browserify",
      os: "os-browserify/browser",
      assert: "assert",
      util: "util",
      process: "process/browser",
    },
    define: {
      "process.env": "globalThis.JSBIN_PROCESS_ENV",
      process: "globalThis.JSBIN_PROCESS",
    },
    inject: [resolve(root, "src/browser-shims/process.js")],
  });
}

const runtimeSources = Object.fromEntries(
  [
    ["vue", "vue.global.prod.js"],
    ["react", "react.production.min.js"],
    ["reactDOM", "react-dom.production.min.js"],
    ["svelteRuntime", "svelte-runtime.js"],
  ].map(([key, filename]) => [key, readFileSync(resolve(vendor, filename), "utf8")]),
);
writeFileSync(resolve(vendor, "framework-runtime-sources.js"), `window.JSBIN_RUNTIME_SOURCES=${JSON.stringify(runtimeSources)};\n`);

const bundledPackages = [
  ["@babel/standalone", "MIT", "licenses/babel-MIT.txt"],
  ["@vue/compiler-sfc", "MIT", "licenses/vue-compiler-MIT.txt"],
  ["less", "Apache-2.0", "https://www.apache.org/licenses/LICENSE-2.0"],
  ["hamljs", "MIT", "https://github.com/visionmedia/haml.js"],
  ["pug", "MIT", "licenses/pug-MIT.txt"],
  ["react", "MIT", "licenses/react-MIT.txt"],
  ["react-dom", "MIT", "licenses/react-dom-MIT.txt"],
  ["jszip", "MIT", "licenses/jszip-MIT.txt"],
  ["sass.js", "MIT", "licenses/sass-js-MIT.txt"],
  ["svelte", "MIT", "licenses/svelte-MIT.txt"],
  ["vue", "MIT", "licenses/vue-MIT.txt"],
];
const packageRows = bundledPackages.map(([name, license, notice]) => {
  const { version } = JSON.parse(readFileSync(resolve(root, "node_modules", name, "package.json"), "utf8"));
  return `| ${name} | ${version} | ${license} | [${notice}](${notice}) |`;
});
writeFileSync(resolve(vendor, "THIRD-PARTY-NOTICES.md"), [
  "# Third-party notices",
  "",
  "The locally bundled compiler and runtime assets include the following packages.",
  "",
  "| Package | Version | License | Notice |",
  "| --- | --- | --- | --- |",
  ...packageRows,
  "| highlight.js | 11.11.1 | BSD-3-Clause | [LICENSE](./LICENSE) |",
  "",
].join("\n"));
