import { fileURLToPath } from 'node:url'

import tailwindcss from '@tailwindcss/vite'
import { devtools } from '@tanstack/devtools-vite'
import { tanstackStart } from '@tanstack/react-start/plugin/vite'
import viteReact from '@vitejs/plugin-react'
import { defineConfig } from 'vite-plus'

import { agentApi, isChatLive } from './vite/agent-api'

const envDir = fileURLToPath(new URL('.', import.meta.url))

const config = defineConfig(({ mode }) => ({
  resolve: { tsconfigPaths: true },
  // Whether Robospresso has a model, fixed at build time from the server's
  // env (a boolean, never the key). The unit tests use vitest.config.mts.
  define: {
    __CHAT_LIVE__: JSON.stringify(isChatLive(mode, envDir)),
  },
  plugins: [
    devtools(),
    tailwindcss(),
    // Emit the SPA shell as index.html so static hosts serve it at `/`
    // and deep links can rewrite to it (the default is _shell.html).
    tanstackStart({
      spa: { enabled: true, prerender: { outputPath: '/index' } },
    }),
    viteReact(),
    // /api/chat in dev and preview, served by @espressionism/agent
    agentApi(),
  ],
  run: {
    tasks: {
      build: {
        command: 'vp build',
        // `vp preview` serves the built agent at /api, so build it first.
        dependsOn: [{ task: 'build', from: 'dependencies' }],
      },
      'test:unit': {
        command: 'vp test run',
      },
    },
  },
}))

export default config
