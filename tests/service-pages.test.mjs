import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
const pages = JSON.parse(readFileSync('src/servicePages.json', 'utf8'));
const sitemap = readFileSync('public/sitemap.xml','utf8');
const base = 'https://riegocentral.com';
const urls = pages.flatMap(page => [page.es.path,page.en.path]);
test('service routes are unique and bilingual', () => {
  assert.equal(pages.length,9);
  assert.equal(new Set(urls).size,18);
  assert.equal([...sitemap.matchAll(/<loc>/g)].length,28);
});
for (const page of pages) {
  for (const lang of ['es','en']) {
    const t=page[lang];
    test(t.path+' metadata, reciprocal alternates, schema and media',()=>{
      const html=readFileSync(t.path.slice(1)+'index.html','utf8');
      const full=base+t.path;
      assert.ok(html.includes('rel="canonical" href="'+full+'"'));
      for (const [hreflang,other] of [['es-CR','es'],['en','en'],['x-default','es']]) {
        assert.ok(html.includes('hreflang="'+hreflang+'" href="'+base+page[other].path+'"'));
      }
      const block=sitemap.match(/<url>[\s\S]*?<\/url>/g).find(x=>x.includes('<loc>'+full+'</loc>'));
      assert.ok(block);
      for (const [hreflang,other] of [['es-CR','es'],['en','en'],['x-default','es']]) {
        assert.ok(block.includes('hreflang="'+hreflang+'" href="'+base+page[other].path+'"'));
      }
      const schema=JSON.parse(html.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)[1]);
      const graph=schema['@graph'];
      assert.equal(graph.find(x=>x['@type']==='Service').url,full);
      assert.deepEqual(graph.find(x=>x['@type']==='FAQPage').mainEntity.map(x=>({q:x.name,a:x.acceptedAnswer.text})),t.faq);
      assert.ok(t.h1.includes('Costa Rica'));
      assert.ok(existsSync('public'+page.image));
      for(const photo of page.gallery) {assert.ok(existsSync('public'+photo.src));assert.ok(photo[lang]);}
      assert.ok(t.alt);
      assert.equal(t.faq.length,3);
    });
  }
}
