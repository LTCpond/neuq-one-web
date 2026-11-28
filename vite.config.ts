import vue from '@vitejs/plugin-vue'
import { defineConfig, loadEnv, type Plugin } from 'vite'

function siteOrigin(configuredUrl: string) {
  const value = configuredUrl.trim()
  if (!value) return
  const url = URL.parse(value)
  if (!url || !/^https:\/\/[a-z0-9.-]+\/?$/iu.test(value) || !url.hostname.includes('.')) {
    throw new Error('SITE_URL 必须是官网实际绑定的 HTTPS 根地址')
  }
  return url.origin
}

function siteMetadata(origin: string | undefined): Plugin {
  return {
    name: 'neuq-one-site-metadata',
    transformIndexHtml() {
      if (!origin) return [{ tag: 'meta', attrs: { name: 'robots', content: 'noindex' } }]
      return [
        { tag: 'link', attrs: { rel: 'canonical', href: origin + '/' } },
        { tag: 'meta', attrs: { property: 'og:url', content: origin + '/' } },
        { tag: 'meta', attrs: { property: 'og:image', content: origin + '/social-cover.jpg' } },
        { tag: 'meta', attrs: { property: 'og:image:alt', content: 'NEUQ One · 校园日程，自己掌握' } },
        { tag: 'meta', attrs: { property: 'og:image:width', content: '1200' } },
        { tag: 'meta', attrs: { property: 'og:image:height', content: '630' } },
      ]
    },
    generateBundle() {
      this.emitFile({
        type: 'asset', fileName: 'robots.txt',
        source: origin ? `User-agent: *\nAllow: /\nSitemap: ${origin}/sitemap.xml\n` : 'User-agent: *\nDisallow: /\n',
      })
      if (origin) this.emitFile({
        type: 'asset', fileName: 'sitemap.xml',
        source: `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n  <url><loc>${origin}/</loc></url>\n</urlset>\n`,
      })
    },
  }
}

export default defineConfig(({ mode }) => {
  const { SITE_URL } = loadEnv(mode, process.cwd(), 'SITE_URL')
  return { plugins: [vue(), siteMetadata(siteOrigin(SITE_URL ?? ''))] }
})
