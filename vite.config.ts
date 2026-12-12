import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import servicePages from './src/servicePages.json';
import blogArticles from './src/blogArticles.json';

const serviceRoutes = Object.fromEntries([...servicePages, ...blogArticles].flatMap(page => [page.es.path, page.en.path].map(path => [path, path + 'index.html'])));

const directRoutes = {
  ...serviceRoutes,
  '/encuesta/': '/encuesta/index.html',
  '/en/survey/': '/en/survey/index.html',
  '/privacidad/': '/privacidad/index.html',
  '/terminos/': '/terminos/index.html',
  '/reclamos/': '/reclamos/index.html',
  '/blog/': '/blog/index.html',
  '/blog/cuando-revisar-sistema-riego/': '/blog/cuando-revisar-sistema-riego/index.html',
  '/en/': '/en/index.html',
  '/en/privacy/': '/en/privacy/index.html',
  '/en/terms/': '/en/terms/index.html',
  '/en/complaints/': '/en/complaints/index.html',
  '/en/blog/': '/en/blog/index.html',
  '/en/blog/when-to-inspect-irrigation-system/': '/en/blog/when-to-inspect-irrigation-system/index.html',
} as const;

export default defineConfig({
  plugins: [
    react(),
    {
      name: 'direct-route-rewrites',
      configureServer(server) {
        server.middlewares.use((req, _res, next) => {
          const request = req as unknown as { url?: string };
          const [pathname, query] = (request.url ?? '').split('?');
          if (pathname in directRoutes) {
            request.url = directRoutes[pathname as keyof typeof directRoutes] + (query ? '?' + query : '');
          }
          next();
        });
      },
    },
  ],
  build: {
    rollupOptions: {
      input: {
        ...Object.fromEntries(Object.entries(serviceRoutes).map(([path, file]) => [path.replace(/^\/|\/$/g, '').replaceAll('/', '-'), new URL('.' + file, import.meta.url).pathname])),
        survey: new URL('./encuesta/index.html', import.meta.url).pathname,
        enSurvey: new URL('./en/survey/index.html', import.meta.url).pathname,
        main: new URL('./index.html', import.meta.url).pathname,
        en: new URL('./en/index.html', import.meta.url).pathname,
        blog: new URL('./blog/index.html', import.meta.url).pathname,
        blogArticle: new URL('./blog/cuando-revisar-sistema-riego/index.html', import.meta.url).pathname,
        enBlog: new URL('./en/blog/index.html', import.meta.url).pathname,
        enBlogArticle: new URL('./en/blog/when-to-inspect-irrigation-system/index.html', import.meta.url).pathname,
      },
    },
  },
  server: {
    allowedHosts: ['meanwhile-chat-competent-preventing.trycloudflare.com'],
  },
});
