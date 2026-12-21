import type { MetadataRoute } from 'next';
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: 'muah.cam — Love at First Flash',
    short_name: 'muah!',
    display: 'standalone',
    start_url: '/',
    background_color: '#f8d4e4',
    theme_color: '#f8d4e4',
    icons: [192, 512].map(n => ({
      src: '/icon' + n + '.png',
      sizes: n + 'x' + n,
      type: 'image/png'
    }))
  };
}
