import type { MetadataRoute } from 'next';

export default function sitemap(): MetadataRoute.Sitemap {
  const baseUrl = 'https://motherlodecmi.com';
  const now = new Date();
  return [
    { url: baseUrl, lastModified: now, changeFrequency: 'weekly', priority: 1.0 },
    ...['validation', 'marketplace', 'recovery', 'operators', 'sourcing', 'compliance'].map((path) => ({
      url: `${baseUrl}/${path}`,
      changeFrequency: 'monthly' as const,
    })),
    { url: `${baseUrl}/terms`, lastModified: now, changeFrequency: 'monthly', priority: 0.3 },
    { url: `${baseUrl}/privacy`, lastModified: now, changeFrequency: 'monthly', priority: 0.3 },
    { url: `${baseUrl}/disclosures`, lastModified: now, changeFrequency: 'monthly', priority: 0.3 },
  ];
}
