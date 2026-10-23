import { getCollection } from 'astro:content';

const baseUrl = 'https://razcue.github.io';

// Indexable pages that exist in both locales, as locale-free paths.
// Lab is left out while it's a "Coming Soon" page (it's noindex).
const staticPaths = ['/', '/blog/'];

const formatDate = (date: Date) => date.toISOString().split('T')[0];

const urlEntry = (path: string, lastmod?: Date) =>
  (['en', 'es'] as const)
    .map((locale) => {
      const loc = `${baseUrl}${locale === 'es' ? '/es' : ''}${path}`;
      return `  <url>
    <loc>${loc}</loc>
    <xhtml:link rel="alternate" hreflang="en" href="${baseUrl}${path}"/>
    <xhtml:link rel="alternate" hreflang="es" href="${baseUrl}/es${path}"/>
    <xhtml:link rel="alternate" hreflang="x-default" href="${baseUrl}${path}"/>${
      lastmod ? `\n    <lastmod>${formatDate(lastmod)}</lastmod>` : ''
    }
  </url>`;
    })
    .join('\n');

export async function GET() {
  const posts = await getCollection(
    'blog',
    ({ data }) => data.locale === 'en' && !data.draft
  );
  const lastModified = (post: (typeof posts)[number]) =>
    post.data.updatedDate ?? post.data.pubDate;
  const newestPost = posts.map(lastModified).sort((a, b) => +b - +a)[0];

  const entries = [
    urlEntry(staticPaths[0]),
    urlEntry(staticPaths[1], newestPost),
    ...posts.map((post) =>
      urlEntry(`/blog/${post.id.replace(/^en\//, '')}/`, lastModified(post))
    ),
  ];

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"
        xmlns:xhtml="http://www.w3.org/1999/xhtml">
${entries.join('\n')}
</urlset>
`;

  return new Response(xml, {
    headers: { 'Content-Type': 'application/xml; charset=utf-8' },
  });
}
