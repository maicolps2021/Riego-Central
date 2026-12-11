import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App';
import Blog from './Blog';
import './styles.css';

const path = window.location.pathname;
const isBlog = path === '/blog/' || path === '/blog' || path.startsWith('/blog/') || path === '/en/blog/' || path === '/en/blog' || path.startsWith('/en/blog/');

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    {isBlog ? <Blog /> : <App />}
  </StrictMode>,
);
