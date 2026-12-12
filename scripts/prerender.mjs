import { readFile, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { render } from '../.prerender/entry-server.js';

const servicePages = JSON.parse(await readFile('src/servicePages.json', 'utf8'));
const guides = JSON.parse(await readFile('src/blogArticles.json', 'utf8'));
const routes = [
  '/encuesta/', '/en/survey/',
  ...guides.flatMap(guide => [guide.es.path, guide.en.path]),
  ...servicePages.flatMap(page => [page.es.path, page.en.path]),
  '/',
  '/en/',
  '/blog/',
  '/en/blog/',
  '/blog/cuando-revisar-sistema-riego/',
  '/en/blog/when-to-inspect-irrigation-system/',
];
for (const path of routes) {
  const file = join('dist', path.slice(1), 'index.html');
  const template = await readFile(file, 'utf8');
  const marker = '<div id="root"></div>';
  if (template.split(marker).length !== 2) throw new Error('Missing or duplicate root in ' + file);
  const markup = render(path);
  if (!/<h1\b/.test(markup) || !/<a\b[^>]*href=/.test(markup)) throw new Error('Incomplete static markup: ' + path);
  await writeFile(file, template.replace(marker, () => '<div id="root">' + markup + '</div>'));
  console.log('Prerendered ' + path + ' (' + Buffer.byteLength(markup) + ' bytes)');
}
