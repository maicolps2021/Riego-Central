import { StrictMode } from 'react';
import App from './App';
import Survey from './Survey';
import Blog from './Blog';
import ServicePage, { findServicePage } from './ServicePage';

export default function Site({ path }: { path: string }) {
  if (['/encuesta','/encuesta/','/en/survey','/en/survey/'].includes(path)) return <StrictMode><Survey path={path} /></StrictMode>;
  const isBlog = path === '/blog/' || path === '/blog' || path.startsWith('/blog/') || path === '/en/blog/' || path === '/en/blog' || path.startsWith('/en/blog/');
  return <StrictMode>{findServicePage(path) ? <ServicePage path={path} /> : isBlog ? <Blog path={path} /> : <App path={path} />}</StrictMode>;
}
