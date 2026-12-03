import * as SvelteRuntime from "svelte/internal/client";
import { mount, unmount } from "svelte";
import "svelte/internal/disclose-version";
import "svelte/internal/flags/legacy";
import "svelte/internal/init-operations";

globalThis.JSBIN_SVELTE_RUNTIME = { ...SvelteRuntime, mount, unmount };
