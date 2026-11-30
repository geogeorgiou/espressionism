import viteReact from '@vitejs/plugin-react'
import { defineConfig } from 'vite-plus'

// The unit tests build the app without its shell plugins (devtools,
// tailwindcss, tanstackStart, the /api/chat middleware): React is enough.
export default defineConfig({
  resolve: { tsconfigPaths: true },
  // Tests pick whether Robospresso has a model per render instead.
  define: { __CHAT_LIVE__: 'false' },
  plugins: [viteReact()],
  test: {
    globals: true,
    env: { TZ: 'UTC' },
    // The file extension picks the environment: a `.test.ts` file runs in
    // Node, a `.test.tsx` file renders components in jsdom. A `.test.ts` file
    // that needs the DOM opts in with `// @vitest-environment jsdom`.
    projects: [
      {
        extends: true,
        test: {
          name: 'node',
          environment: 'node',
          pool: 'threads',
          include: ['test/**/*.test.ts'],
        },
      },
      {
        extends: true,
        test: {
          name: 'jsdom',
          environment: 'jsdom',
          // One jsdom per worker; each file still runs in its own VM context.
          pool: 'vmThreads',
          include: ['test/**/*.test.tsx'],
          setupFiles: ['./test/setup.ts'],
        },
      },
    ],
  },
})
