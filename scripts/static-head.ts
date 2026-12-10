import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import type { Plugin } from 'vite'
import { business, openingHours } from '../src/config/business.ts'
import { publicPages, type PageSeo } from '../src/config/seo.ts'

const escape = (text: string) =>
  text.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;')

const DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday']
const clock = (min: number) => `${String(Math.floor(min / 60)).padStart(2, '0')}:${String(min % 60).padStart(2, '0')}`

function jsonLd(siteUrl: string): string {
  const data = {
    '@context': 'https://schema.org',
    '@type': 'HairSalon',
    name: business.name,
    url: siteUrl,
    image: `${siteUrl}/compartilhar.jpg`,
    email: business.email,
    address: {
      '@type': 'PostalAddress',
      streetAddress: business.address.street,
      addressLocality: business.address.city,
      addressRegion: business.address.region,
      addressCountry: 'BR',
    },
    openingHoursSpecification: openingHours.flatMap((h) =>
      h.open === null || h.close === null
        ? []
        : [{ '@type': 'OpeningHoursSpecification', dayOfWeek: DAYS[h.weekday], opens: clock(h.open), closes: clock(h.close) }],
    ),
  }
  return `<script type="application/ld+json">${JSON.stringify(data).replace(/</g, '\\u003c')}</script>`
}

function withHead(html: string, path: string, seo: PageSeo, siteUrl: string | undefined): string {
  const title = escape(seo.title)
  const description = escape(seo.description)
  const extra = [
    siteUrl && `<link rel="canonical" href="${siteUrl}${path === '/' ? '/' : path}">`,
    siteUrl && `<meta property="og:url" content="${siteUrl}${path}">`,
    siteUrl && `<meta property="og:image" content="${siteUrl}/compartilhar.jpg">`,
    siteUrl && !business.isDemo && path === '/' && jsonLd(siteUrl),
  ].filter(Boolean)
  return html
    .replace(/<title>.*?<\/title>/s, () => `<title>${title}</title>`)
    .replace(/(<meta name="description" content=")[^"]*/, (_, tag) => tag + description)
    .replace(/(<meta property="og:title" content=")[^"]*/, (_, tag) => tag + title)
    .replace(/(<meta property="og:description" content=")[^"]*/, (_, tag) => tag + description)
    .replace('</head>', () => `${extra.map((line) => `    ${line}\n`).join('')}  </head>`)
}

/**
 * Depois do build, grava um index.html por página pública com título, descrição e tags de
 * compartilhamento próprios. Buscadores e o WhatsApp leem isso sem executar JavaScript.
 * Com VITE_SITE_URL, gera também canonical, og:image e sitemap.xml.
 */
export function staticHead(rawUrl: string | undefined): Plugin {
  const siteUrl = rawUrl?.replace(/\/+$/, '') || undefined
  let outDir = 'dist'
  return {
    name: 'static-head',
    apply: 'build',
    configResolved: (config) => {
      outDir = config.build.outDir
    },
    writeBundle() {
      const html = readFileSync(join(outDir, 'index.html'), 'utf8')
      for (const [path, seo] of Object.entries(publicPages)) {
        const dir = join(outDir, path)
        mkdirSync(dir, { recursive: true })
        writeFileSync(join(dir, 'index.html'), withHead(html, path, seo, siteUrl))
      }
      const robots = ['User-agent: *', 'Disallow: /admin']
      if (siteUrl) {
        const urls = Object.keys(publicPages).map((p) => `  <url><loc>${siteUrl}${p}</loc></url>`)
        writeFileSync(
          join(outDir, 'sitemap.xml'),
          `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.join('\n')}\n</urlset>\n`,
        )
        robots.push(`Sitemap: ${siteUrl}/sitemap.xml`)
      }
      writeFileSync(join(outDir, 'robots.txt'), `${robots.join('\n')}\n`)
    },
  }
}
