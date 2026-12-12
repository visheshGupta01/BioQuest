const SITE_URL = 'https://bioquestpathlabs.com';

const routes = [
  { path: '/', priority: 1, changeFrequency: 'weekly' },
  { path: '/services', priority: 0.9, changeFrequency: 'monthly' },
  { path: '/health-packages', priority: 0.9, changeFrequency: 'weekly' },
  { path: '/about', priority: 0.6, changeFrequency: 'monthly' },
  { path: '/contact', priority: 0.7, changeFrequency: 'monthly' },
];

export default function sitemap() {
  return routes.map(({ path, priority, changeFrequency }) => ({
    url: SITE_URL + path,
    changeFrequency,
    priority,
  }));
}
