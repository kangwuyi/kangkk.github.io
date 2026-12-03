import * as VueSfcCompiler from "@vue/compiler-sfc";
import { compile as compileSvelte } from "svelte/compiler";
import * as SvelteRuntime from "svelte/internal/client";
import { mount as mountSvelte, unmount as unmountSvelte } from "svelte";
import pug from "pug";
import hamljs from "hamljs";
import "svelte/internal/disclose-version";
import "svelte/internal/flags/legacy";
import "svelte/internal/init-operations";

globalThis.JSBIN_COMPILERS = {
  VueSfcCompiler,
  compileSvelte,
  SvelteRuntime: { ...SvelteRuntime, mount: mountSvelte, unmount: unmountSvelte },
  PugCompiler: pug,
  HamlCompiler: hamljs,
};
