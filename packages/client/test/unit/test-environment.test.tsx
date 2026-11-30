import { describe, expect, it } from 'vite-plus/test'

// vitest.config.mts picks the environment from the file extension.
describe('a .test.tsx file', () => {
  it('runs in jsdom, with the setup file applied', () => {
    expect(navigator.userAgent).toContain('jsdom')
    // test/setup.ts stubs matchMedia, which jsdom lacks.
    expect(typeof window.matchMedia).toBe('function')
  })
})
