export default function robots() {
  return {
    rules: {
      userAgent: '*',
      allow: '/',
      disallow: ['/gallery', '/api/', '/s/']
    },
    sitemap: (process.env.NEXT_PUBLIC_SITE_URL || 'https://muah.cam') + '/sitemap.xml'
  };
}
