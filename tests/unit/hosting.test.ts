import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'

// vercel.json is the only place the live site gets its routing and security headers.
const config = JSON.parse(readFileSync('vercel.json', 'utf8')) as {
  outputDirectory: string
  rewrites: { source: string; destination: string }[]
  headers: { source: string; headers: { key: string; value: string }[] }[]
}
const header = (source: string, key: string) =>
  config.headers.find((h) => h.source === source)?.headers.find((h) => h.key === key)?.value

describe('Vercel hosting config', () => {
  it('serves the app for every page path, so /auth/callback and reloads work', () => {
    expect(config.outputDirectory).toBe('dist')
    expect(config.rewrites).toContainEqual({ source: '/(.*)', destination: '/index.html' })
  })

  it('sends a strict content security policy that still reaches Supabase', () => {
    const csp = header('/(.*)', 'Content-Security-Policy')!
    expect(csp).toContain("script-src 'self';")
    expect(csp).not.toMatch(/unsafe-eval|127\.0\.0\.1|localhost/)
    expect(csp).toMatch(/connect-src [^;]*https:\/\/\*\.supabase\.co/)
    expect(csp).toContain("frame-ancestors 'none'")
    expect(header('/(.*)', 'Permissions-Policy')).toContain('microphone=(self)')
  })

  it('never lets browsers keep an old service worker or manifest', () => {
    const noCache = config.headers.find((h) => h.source.includes('sw\\.js'))!
    expect(noCache.headers).toContainEqual({ key: 'Cache-Control', value: 'no-cache' })
    for (const file of ['sw.js', 'manifest.webmanifest', 'index.html']) {
      expect(new RegExp(`^${noCache.source}$`).test(`/${file}`), file).toBe(true)
    }
  })
})
