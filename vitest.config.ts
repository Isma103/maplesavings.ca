import { defineConfig } from 'vitest/config';
// The exhaustive plan sweeps take 1-2 s alone but can pass 5 s on a busy machine: a timeout is not an assertion.
export default defineConfig({ test: { include: ['tests/**/*.test.ts'], testTimeout: 20000 } });
