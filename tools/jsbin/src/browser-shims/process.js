globalThis.JSBIN_PROCESS_ENV = {};
globalThis.JSBIN_PROCESS = globalThis.JSBIN_PROCESS || {
  env: globalThis.JSBIN_PROCESS_ENV,
  browser: true,
  version: "v22.0.0",
  versions: { node: "22.0.0" },
  release: { name: "node" },
  platform: "browser",
  execPath: "/browser/node",
  title: "browser",
  nextTick: (callback, ...args) => queueMicrotask(() => callback(...args)),
  cwd: () => "/",
};
