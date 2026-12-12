import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,existsSync} from 'node:fs';
const guides=JSON.parse(readFileSync('src/blogArticles.json','utf8'));
const sitemap=readFileSync('public/sitemap.xml','utf8');
const base='https://riegocentral.com';
for(const guide of guides) {
 for(const lang of ['es','en']) {
  const item=guide[lang];
  test(item.path+' metadata, schema, alternates and editorial references',()=>{
   const html=readFileSync(item.path.slice(1)+'index.html','utf8');
   assert.ok(html.includes('rel="canonical" href="'+base+item.path+'"'));
   for(const [hreflang,other] of [['es-CR','es'],['en','en'],['x-default','es']]) {
    assert.ok(html.includes('hreflang="'+hreflang+'" href="'+base+guide[other].path+'"'));
   }
   const block=sitemap.match(/<url>[\s\S]*?<\/url>/g).find(x=>x.includes('<loc>'+base+item.path+'</loc>'));
   assert.ok(block);
   assert.ok(block.includes('hreflang="en" href="'+base+guide.en.path+'"'));
   assert.ok(block.includes('hreflang="es-CR" href="'+base+guide.es.path+'"'));
   const schema=JSON.parse(html.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)[1]);
   assert.equal(schema['@type'],'Article');
   assert.equal(schema.headline,item.title);
   assert.equal(schema.mainEntityOfPage,base+item.path);
   assert.match(schema.datePublished,/^\d{4}-\d{2}-\d{2}$/);
   assert.equal(schema.dateModified,schema.datePublished);
   assert.ok(block.includes('<lastmod>'+schema.datePublished+'</lastmod>'));
   assert.ok(existsSync('public'+guide.image));
   assert.ok(guide.sources.length);
   assert.equal(new Set(item.sections.map(x=>x.id)).size,item.sections.length);
  });
 }
}
