import { queryCollection } from '@nuxt/content/server'

// sitemap.xml für hxroom.de: Startseite, Handbuch und Blog (ohne Entwürfe). Ohne Rechtsseiten
// (noindex). lastmod der Handbuchseiten ist ihr Feld `updated`, der Artikel ihr Datum.
export default defineEventHandler(async (event) => {
  const sections = await loadHandbuch(event)
  const articles = await queryCollection(event, 'blog').where('draft', '<>', true).select('path', 'date').all()
  const latest = (dates: (string | undefined)[]) => dates.filter(Boolean).sort().at(-1)

  const entries: { loc: string, lastmod?: string }[] = [
    { loc: `${SITE}/` },
    { loc: `${SITE}/handbuch`, lastmod: latest(sections.flatMap(s => s.pages.map(p => p.updated))) },
  ]
  for (const section of sections) {
    entries.push({ loc: `${SITE}${section.path}`, lastmod: latest(section.pages.map(p => p.updated)) })
    for (const page of section.pages) entries.push({ loc: `${SITE}${page.path}`, lastmod: page.updated })
  }
  if (articles.length) {
    entries.push({ loc: `${SITE}/blog`, lastmod: latest(articles.map(a => a.date)) })
    for (const article of articles) entries.push({ loc: `${SITE}${article.path}`, lastmod: article.date })
  }

  const urls = entries.map(({ loc, lastmod }) =>
    `  <url>\n    <loc>${loc}</loc>${lastmod ? `\n    <lastmod>${lastmod}</lastmod>` : ''}\n  </url>`)

  setHeader(event, 'Content-Type', 'application/xml; charset=utf-8')
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.join('\n')}\n</urlset>\n`
})
