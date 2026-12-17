export default function robots() {
  const baseUrl = 'https://my-portfolio-alpha-ten-69.vercel.app';

  return {
    rules: [
      {
        userAgent: '*',
        allow: '/',
      },
    ],
    sitemap: `${baseUrl}/sitemap.xml`,
  };
}
