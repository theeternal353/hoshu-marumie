const Module = require("node:module");
const path = require("node:path");
const originalResolveFilename = Module._resolveFilename;
const emptyModule = path.join(__dirname, "server-only-empty.cjs");

Module._resolveFilename = function resolveServerOnly(request, parent, isMain, options) {
  if (request === "server-only") return emptyModule;
  return originalResolveFilename.call(this, request, parent, isMain, options);
};
