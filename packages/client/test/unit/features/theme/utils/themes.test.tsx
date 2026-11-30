import { afterEach, beforeEach, describe, expect, it, vi } from 'vite-plus/test'

import {
  THEME_IDS,
  THEME_STORAGE_KEY,
  SYSTEM_DARK_QUERY,
  THEMES,
  THEME_INIT_SCRIPT,
  applyTheme,
  initThemeBeforePaint,
  isThemeId,
  resolvePalette,
  resolveScheme,
  stickerLine,
} from '@/features/theme/utils/themes'
import type { PaletteId, ThemeId } from '@/features/theme/utils/themes'

import { stubMatchMedia } from '../match-media'

function reset() {
  const root = document.documentElement
  root.removeAttribute('data-theme')
  root.removeAttribute('data-scheme')
  root.style.colorScheme = ''
  window.localStorage.clear()
}

function runInit() {
  initThemeBeforePaint(
    THEME_IDS,
    THEMES.filter((t) => t.scheme === 'dark').map((t) => t.id),
    THEME_STORAGE_KEY,
    SYSTEM_DARK_QUERY,
  )
}

describe('themes', () => {
  beforeEach(reset)
  afterEach(() => {
    reset()
    vi.unstubAllGlobals()
  })

  it('lists the sticker sheet in switcher order', () => {
    expect(THEMES).toEqual([
      {
        id: 'system',
        label: 'System',
        description: 'Diner by day, Night after dark',
        scheme: null,
        preview: 'diner',
        mood: 'idle',
      },
      {
        id: 'diner',
        label: 'Diner',
        description: "Fresh pot's on.",
        scheme: 'light',
        preview: 'diner',
        mood: 'idle',
      },
      {
        id: 'tomato',
        label: 'Tomato',
        description: 'Refill!',
        scheme: 'light',
        preview: 'tomato',
        mood: 'happy',
      },
      {
        id: 'night',
        label: 'Night',
        description: 'Five more minutes',
        scheme: 'dark',
        preview: 'night',
        mood: 'sleepy',
      },
      {
        id: 'mint',
        label: 'Mint',
        description: 'Is that decaf?!',
        scheme: 'light',
        preview: 'mint',
        mood: 'surprised',
      },
    ])
  })

  it('knows its theme ids', () => {
    expect(isThemeId('night')).toBe(true)
    expect(isThemeId('neon')).toBe(false)
    expect(isThemeId(null)).toBe(false)
  })

  it('resolves fixed themes and follows the OS for system', () => {
    expect(resolveScheme('tomato', true)).toBe('light')
    expect(resolveScheme('night', false)).toBe('dark')
    expect(resolveScheme('system', true)).toBe('dark')
    expect(resolveScheme('system', false)).toBe('light')
  })

  it('follows the OS and has no sticker line for an unknown theme', () => {
    expect(resolveScheme('neon' as ThemeId, true)).toBe('dark')
    expect(stickerLine('neon' as PaletteId)).toBe('')
  })

  it('applies a theme to <html> and clears it for system', () => {
    const root = document.documentElement
    applyTheme(root, 'mint', true)
    expect(root.getAttribute('data-theme')).toBe('mint')
    expect(root.getAttribute('data-scheme')).toBe('light')

    applyTheme(root, 'system', true)
    expect(root.hasAttribute('data-theme')).toBe(false)
    expect(root.getAttribute('data-scheme')).toBe('dark')
  })

  it('init script restores a saved theme before paint', () => {
    stubMatchMedia(false)
    window.localStorage.setItem(THEME_STORAGE_KEY, 'night')
    runInit()
    const root = document.documentElement
    expect(root.getAttribute('data-theme')).toBe('night')
    expect(root.getAttribute('data-scheme')).toBe('dark')
    expect(root.style.colorScheme).toBe('dark')
  })

  it('init script restores a saved light theme on a dark OS', () => {
    stubMatchMedia(true)
    window.localStorage.setItem(THEME_STORAGE_KEY, 'mint')
    runInit()
    const root = document.documentElement
    expect(root.getAttribute('data-theme')).toBe('mint')
    expect(root.getAttribute('data-scheme')).toBe('light')
    expect(root.style.colorScheme).toBe('light')
  })

  it('inlines the init script with its theme ids, dark themes, key and query', () => {
    expect(THEME_INIT_SCRIPT).toBe(
      `(${initThemeBeforePaint.toString()})(` +
        '["system","diner","tomato","night","mint"],["night"],' +
        '"espressionism-theme","(prefers-color-scheme: dark)")',
    )
  })

  it('init script ignores unknown saved values', () => {
    stubMatchMedia(true)
    window.localStorage.setItem(THEME_STORAGE_KEY, 'neon')
    runInit()
    const root = document.documentElement
    expect(root.hasAttribute('data-theme')).toBe(false)
    expect(root.getAttribute('data-scheme')).toBe('dark')
  })

  it('resolves System to Diner or Night and finds the sticker line', () => {
    expect(resolvePalette('system', false)).toBe('diner')
    expect(resolvePalette('system', true)).toBe('night')
    expect(resolvePalette('tomato', true)).toBe('tomato')
    expect(stickerLine('tomato')).toBe('Refill!')
    expect(stickerLine('night')).toBe('Five more minutes')
  })
})
