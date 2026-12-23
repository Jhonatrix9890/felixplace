import type { APIRoute } from 'astro';
import { getDatabase } from '@netlify/database';

export const prerender = false;

export const GET: APIRoute = async ({ url }) => {
  const db = getDatabase();

  const posts = await db.sql<{
    kind: 'news' | 'tutorial';
    slug: string;
  }>`
    SELECT kind, slug
    FROM posts
    WHERE status = 'published'
    ORDER BY published_at DESC NULLS LAST, created_at DESC
  `;

  const courses = await db.sql<{ slug: string }>`
    SELECT slug
    FROM courses
    WHERE status = 'published'
    ORDER BY published_at DESC NULLS LAST, created_at DESC
  `;

  const authors = await db.sql<{ public_slug: string }>`
    SELECT DISTINCT author_profiles.public_slug
    FROM author_profiles
    INNER JOIN posts
      ON posts.author_identity_id = author_profiles.identity_user_id
    WHERE author_profiles.public_slug IS NOT NULL
      AND author_profiles.public_slug <> ''
      AND posts.status = 'published'
  `;

  const paths = [
    '/',
    '/noticias',
    '/tutoriales',
    '/cursos',
    '/herramientas',
    '/herramientas/formatear-json',
    '/herramientas/generar-contrasena',
    '/herramientas/generar-qr',
    '/herramientas/unir-pdf',
    '/herramientas/comprimir-imagenes',
    '/herramientas/letras-bonitas',
    '/herramientas/analizar-enlace',
    '/herramientas/analizador-internet',
    '/herramientas/convertir-imagenes',
    '/sobre-felixplace',
    '/contacto',
    '/privacidad',
    '/cookies',
    '/afiliados',
    ...authors.map((author) => `/autores/${author.public_slug}`),
    ...posts.map((post) =>
      post.kind === 'news'
        ? `/noticias/${post.slug}`
        : `/tutoriales/${post.slug}`,
    ),
    ...courses.map((course) => `/cursos/${course.slug}`),
  ];

  const escaparXml = (texto: string) =>
    texto
      .replaceAll('&', '&amp;')
      .replaceAll('<', '&lt;')
      .replaceAll('>', '&gt;')
      .replaceAll('"', '&quot;')
      .replaceAll("'", '&apos;');

  const urls = [...new Set(paths)]
    .map((path) => {
      const loc = escaparXml(new URL(path, url.origin).toString());
      return `  <url><loc>${loc}</loc></url>`;
    })
    .join('\n');

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls}
</urlset>`;

  return new Response(xml, {
    headers: {
      'Content-Type': 'application/xml; charset=utf-8',
      'Netlify-CDN-Cache-Control':
        'public, s-maxage=3600, stale-while-revalidate=86400',
    },
  });
};
