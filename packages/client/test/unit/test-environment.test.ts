import { describe, expect, it } from 'vite-plus/test'

// vitest.config.mts picks the environment from the file extension.
describe('a .test.ts file', () => {
  it('runs in Node, without a DOM', () => {
    expect(typeof window).toBe('undefined')
    expect(typeof document).toBe('undefined')
  })
})
