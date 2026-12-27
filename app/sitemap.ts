import type { MetadataRoute } from 'next';
import { prisma } from '@/lib/prisma';

export const dynamic = 'force-dynamic';

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = 'https://sufisciencecenter.info';
  const now = new Date();

  const staticRoutes: MetadataRoute.Sitemap = [
    { url: `${baseUrl}/`, lastModified: now, changeFrequency: 'weekly', priority: 1.0 },
    { url: `${baseUrl}/foundations`, lastModified: now, changeFrequency: 'weekly', priority: 0.9 },
    { url: `${baseUrl}/foundations/masters-of-the-path`, lastModified: now, changeFrequency: 'weekly', priority: 0.95 },
    { url: `${baseUrl}/foundations/lineages`, lastModified: now, changeFrequency: 'monthly', priority: 0.85 },
    { url: `${baseUrl}/foundations/periods`, lastModified: now, changeFrequency: 'monthly', priority: 0.85 },
    { url: `${baseUrl}/foundations/regions`, lastModified: now, changeFrequency: 'monthly', priority: 0.85 },
    { url: `${baseUrl}/foundations/themes`, lastModified: now, changeFrequency: 'monthly', priority: 0.85 },
    { url: `${baseUrl}/foundations/intellectual-heritage`, lastModified: now, changeFrequency: 'monthly', priority: 0.8 },
    { url: `${baseUrl}/foundations/spiritual-heritage`, lastModified: now, changeFrequency: 'monthly', priority: 0.8 },
  ];

  try {
    const saints = await prisma.saint.findMany({
      where: { deletedAt: null },
      select: { slug: true, updatedAt: true },
      orderBy: { slug: 'asc' },
    });

    const masterRoutes: MetadataRoute.Sitemap = saints
      .filter((s) => Boolean(s.slug))
      .map((s) => ({
        url: `${baseUrl}/foundations/masters-of-the-path/${s.slug}`,
        lastModified: s.updatedAt || now,
        changeFrequency: 'monthly',
        priority: 0.75,
      }));

    return [...staticRoutes, ...masterRoutes];
  } catch {
    return staticRoutes;
  }
}
