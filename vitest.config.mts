import { defineConfig } from 'vite-plus'

// The repo's own tooling: the mutation script and the agent workflows.
// Each package runs its unit tests from its own vitest.config.mts.
export default defineConfig({
  test: {
    name: 'tooling',
    environment: 'node',
    pool: 'threads',
    include: ['scripts/mutation*.test.ts', '.sandcastle/**/*.test.ts'],
  },
})
