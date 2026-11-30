import { defineConfig } from 'vite-plus'

// Every test here is plain TypeScript with no DOM, so it runs in Node on
// worker threads, which start faster than the default forks.
export default defineConfig({
  test: {
    environment: 'node',
    pool: 'threads',
    include: ['test/**/*.test.ts'],
    env: { TZ: 'UTC' },
  },
})
