import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import ts from 'typescript';

const read = (path) => fs.readFileSync(new URL('../' + path, import.meta.url), 'utf8');
const source = ts.transpileModule(read('src/content.ts'), { compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022 } }).outputText;
const { contentByLocale } = await import('data:text/javascript;base64,' + Buffer.from(source).toString('base64'));

for (const [locale, path, titles, questions, notice] of [
  ['es', 'index.html', ['Consulta inicial', 'Visita técnica', 'Evaluación y cotización', 'Servicio'], ['¿Las visitas técnicas tienen algún costo?', '¿Qué incluye la visita técnica?', '¿El costo de la visita se aplica a la reparación?', '¿Cómo puedo pagar la visita técnica?'], /costo y alcance antes de coordinarla/],
  ['en', 'en/index.html', ['Initial inquiry', 'Technical visit', 'Assessment and quote', 'Service'], ['Is there a fee for a technical visit?', 'What does the technical visit include?', 'Can the visit fee be applied toward the repair?', 'How can I pay for the technical visit?'], /fee and scope before arranging it/],
]) {
  test(locale + ': visit information is clear and does not specify a fixed fee', () => {
    const content = contentByLocale[locale];
    assert.deepEqual(content.process.steps.map(s => s.title), titles);
    assert.match(content.contact.text, notice);
    assert.equal(content.faq.items.length, 9);
    for (const q of questions) assert.ok(content.faq.items.some(item => item.q === q));
    assert.doesNotMatch(JSON.stringify([content.process, content.faq, content.contact.text]), /₡|35[.,]000|\$79/);
  });

  test(locale + ': FAQPage schema matches every visible question and answer', () => {
    const html = read(path);
    const json = JSON.parse(html.match(/<script type="application\/ld\+json">\s*([\s\S]*?)<\/script>/)[1]);
    const faq = json['@graph'].find(item => item['@type'] === 'FAQPage');
    assert.deepEqual(faq.mainEntity.map(item => ({ q: item.name, a: item.acceptedAnswer.text })), contentByLocale[locale].faq.items);
  });
}
