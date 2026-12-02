#!/usr/bin/env bun
// Preview the built bundle locally with the cache policy applied (#APEX-15).
//
//   bun run build && bun scripts/serve-static.mjs [root] [port]
//
// This is the local equivalent of the CDN: index.html is no-store, hashed assets
// are immutable. The server itself lives in src/deploy/static-server.ts so it is
// type-checked and shared with the cache test.
import { resolve } from "node:path";
import { createStaticServer } from "../src/deploy/static-server.ts";

const root = process.argv[2] ?? "dist";
const port = Number(process.argv[3] ?? 4174);
createStaticServer(root).listen(port, "127.0.0.1", () => {
  console.log(`serving ${resolve(root)} on http://127.0.0.1:${port}`);
});
