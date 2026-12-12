import { StrictMode } from 'react';
import App from './App';
import Blog from './Blog';
import ServicePage, { findServicePage } from './ServicePage';

export default function Site({ path }: { path: string }) {
  const isBlog = path === '/blog/' || path === '/blog' || path.startsWith('/blog/') || path === '/en/blog/' || path === '/en/blog' || path.startsWith('/en/blog/');
  return <StrictMode>{findServicePage(path) ? <ServicePage path={path} /> : isBlog ? <Blog path={path} /> : <App path={path} />}</StrictMode>;
}
