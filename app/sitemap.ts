export default function sitemap() {
  return ['', '/booth', '/about'].map(path => ({
    url: (process.env.NEXT_PUBLIC_SITE_URL || 'https://muah.cam') + path
  }));
}
