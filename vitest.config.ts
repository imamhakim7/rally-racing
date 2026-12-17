import { defineConfig } from "vitest/config";

// Unit tests are headless: the fixed-timestep loop is pure logic, the scene is
// exercised with real three.js objects + an injected fake RendererHandle, and the
// asset pipeline (glTF/KTX2 encode) needs a longer timeout than the default.
export default defineConfig({
  test: {
    environment: "node",
    globals: true,
    include: ["tests/**/*.test.ts"],
    testTimeout: 60_000,
    pool: "forks",
    sequence: {
      shuffle: false,
    },
    fileParallelism: true,
  },
});
