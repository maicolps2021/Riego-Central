import { useEffect, useMemo, useState } from 'react';
import blogArticles from './blogArticles.json';
import servicePages from './servicePages.json';

type Locale = 'es' | 'en';
type Guide = typeof blogArticles[number];

function guideMinutes(guide: Guide, locale: Locale) {
  const t = guide[locale];
  const words = [t.lead, ...t.sections.flatMap(s => [s.title, ...s.paragraphs, ...s.items])].join(' ').trim().split(/\s+/).length;
  const minutes = Math.max(1, Math.ceil(words / 200));
  return locale === 'es' ? minutes + ' min de lectura' : minutes + ' min read';
}
function guideWhatsapp(guide: Guide, locale: Locale) {
  const title = guide[locale].title;
  const message = locale === 'es' ? 'Hola, leí el artículo de Riego Central «' + title + '» y quisiera consultar por mi sistema de riego.' : 'Hello, I read the Riego Central article “' + title + '” and would like to ask about my irrigation system.';
  return 'https://wa.me/50686310650?text=' + encodeURIComponent(message);
}

const ARTICLE_IMAGE = '/media/blog/sprinkler-watering-lawn.jpg';
const ES_ARTICLE = '/blog/cuando-revisar-sistema-riego/';
const EN_ARTICLE = '/en/blog/when-to-inspect-irrigation-system/';

function blogWhatsappHref(locale: Locale, article = false, cta = false) {
  const message = locale === 'es'
    ? (cta
      ? 'Hola, leí el artículo de Riego Central sobre cuándo revisar un sistema de riego y quisiera solicitar una revisión de mi sistema.'
      : article
        ? 'Hola, estoy leyendo el artículo “¿Cuándo revisar un sistema de riego?” de Riego Central y quisiera hacer una consulta.'
        : 'Hola, estoy leyendo el blog de Riego Central y quisiera hacer una consulta sobre riego o agua.')
    : (cta
      ? 'Hello, I read the Riego Central article about when to inspect an irrigation system and would like to request an inspection of my system.'
      : article
        ? 'Hello, I am reading the Riego Central article “When should an irrigation system be inspected?” and would like to ask a question.'
        : 'Hello, I am reading the Riego Central blog and would like to ask a question about irrigation or water.');
  return `https://wa.me/50686310650?text=${encodeURIComponent(message)}`;
}

const copy = {
  es: {
    home: '/',
    blog: '/blog/',
    article: ES_ARTICLE,
    navHome: 'Inicio',
    navServices: 'Servicios',
    navWork: 'Trabajos',
    navProcess: 'Proceso',
    navBlog: 'Blog',
    whatsapp: 'WhatsApp',
    progressLabel: 'leído',
    blogEyebrow: 'Guías de Riego Central',
    blogTitle: 'Riego, agua y mantenimiento explicado con claridad',
    blogIntro: 'Guías prácticas para identificar problemas, entender su sistema y saber cuándo conviene solicitar una revisión técnica.',
    read: 'Leer artículo',
    minutes: '6 min de lectura',
    cardTitle: '¿Cuándo revisar un sistema de riego? Señales que conviene atender',
    cardText: 'Fugas, zonas secas, aspersores desviados y encharcamientos pueden indicar que el sistema necesita revisión.',
    back: 'Volver al blog',
    category: 'Mantenimiento de riego',
    title: '¿Cuándo revisar un sistema de riego? Señales que conviene atender',
    dek: 'Un sistema puede seguir encendiendo y aun así trabajar de forma deficiente. Estas señales ayudan a detectar cuándo vale la pena revisar aspersores, válvulas, tuberías, programación y cobertura.',
    updated: 'Actualizado el 18 de septiembre de 2026',
    toc: 'En este artículo',
    ctaTitle: '¿Tiene un sistema que necesita revisión?',
    ctaText: 'Riego Central revisa sistemas existentes, mantenimiento, reparaciones y mejoras en Costa Rica. Cada caso se cotiza según las condiciones del proyecto.',
    cta: 'Solicitar revisión',
  },
  en: {
    home: '/en/',
    blog: '/en/blog/',
    article: EN_ARTICLE,
    navHome: 'Home',
    navServices: 'Services',
    navWork: 'Work',
    navProcess: 'Process',
    navBlog: 'Blog',
    whatsapp: 'WhatsApp',
    progressLabel: 'read',
    blogEyebrow: 'Riego Central Guides',
    blogTitle: 'Irrigation, water and maintenance explained clearly',
    blogIntro: 'Practical guides to identify problems, understand your system and know when a technical inspection may be worthwhile.',
    read: 'Read article',
    minutes: '6 min read',
    cardTitle: 'When should an irrigation system be inspected? Signs worth checking',
    cardText: 'Leaks, dry areas, misdirected sprinklers and pooling water can indicate that the system needs attention.',
    back: 'Back to blog',
    category: 'Irrigation maintenance',
    title: 'When should an irrigation system be inspected? Signs worth checking',
    dek: 'A system may still turn on while performing poorly. These signs can help you identify when sprinklers, valves, pipes, scheduling and coverage should be checked.',
    updated: 'Updated September 18, 2026',
    toc: 'In this article',
    ctaTitle: 'Does your system need an inspection?',
    ctaText: 'Riego Central reviews existing systems and provides maintenance, repairs and improvements in Costa Rica. Each project is quoted according to its conditions.',
    cta: 'Request an inspection',
  },
} as const;

function useReadingProgress() {
  const [progress, setProgress] = useState(0);
  useEffect(() => {
    const update = () => {
      const article = document.querySelector<HTMLElement>('.article-body');
      if (!article) return setProgress(0);
      const rect = article.getBoundingClientRect();
      const start = window.scrollY + rect.top - 120;
      const end = start + article.offsetHeight - window.innerHeight * 0.55;
      const value = end <= start ? 100 : ((window.scrollY - start) / (end - start)) * 100;
      setProgress(Math.min(100, Math.max(0, value)));
    };
    update();
    window.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', update);
    return () => {
      window.removeEventListener('scroll', update);
      window.removeEventListener('resize', update);
    };
  }, []);
  return progress;
}

function useActiveSection(ids: string[]) {
  const [activeId, setActiveId] = useState(ids[0] ?? '');
  useEffect(() => {
    const update = () => {
      let current = ids[0] ?? '';
      for (const id of ids) {
        const element = document.getElementById(id);
        if (element && element.getBoundingClientRect().top <= 190) current = id;
      }
      setActiveId(current);
    };
    update();
    window.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', update);
    return () => {
      window.removeEventListener('scroll', update);
      window.removeEventListener('resize', update);
    };
  }, [ids.join('|')]);
  return activeId;
}

function setMeta(name: string, content: string, property = false) {
  const selector = property ? `meta[property="${name}"]` : `meta[name="${name}"]`;
  let node = document.head.querySelector<HTMLMetaElement>(selector);
  if (!node) {
    node = document.createElement('meta');
    node.setAttribute(property ? 'property' : 'name', name);
    document.head.appendChild(node);
  }
  node.content = content;
}

function setLink(rel: string, href: string, hreflang?: string) {
  const selector = hreflang ? `link[rel="${rel}"][hreflang="${hreflang}"]` : `link[rel="${rel}"]:not([hreflang])`;
  let node = document.head.querySelector<HTMLLinkElement>(selector);
  if (!node) {
    node = document.createElement('link');
    node.rel = rel;
    if (hreflang) node.hreflang = hreflang;
    document.head.appendChild(node);
  }
  node.href = href;
}

function BlogHeader({ locale, article = false, guide }: { locale: Locale; article?: boolean; guide?: Guide }) {
  const t = copy[locale];
  const currentHref = guide ? guide[locale].path : article ? t.article : t.blog;
  const languageHref = guide ? guide[locale === 'es' ? 'en' : 'es'].path : article
    ? (locale === 'es' ? EN_ARTICLE : ES_ARTICLE)
    : (locale === 'es' ? '/en/blog/' : '/blog/');
  return <header className="blog-header">
    <a className="brand" href={t.home} aria-label="Riego Central">
      <span className="brand-logo-frame"><img className="brand-logo" src="/media/riego-central-logo.png" width="490" height="158" alt="Riego Central" /></span>
    </a>
    <nav aria-label={locale === 'es' ? 'Navegación principal' : 'Main navigation'}>
      <a href={`${t.home}#servicios`}>{t.navServices}</a>
      <a href={`${t.home}#trabajos`}>{t.navWork}</a>
      <a href={`${t.home}#proceso`}>{t.navProcess}</a>
      <a className="blog-nav-active" href={t.blog} aria-current="page">{t.navBlog}</a>
      <div className="language-switch" aria-label={locale === 'es' ? 'Idioma' : 'Language'}>
        <a href={locale === 'es' ? currentHref : languageHref} className={locale === 'es' ? 'active' : ''} aria-current={locale === 'es' ? 'page' : undefined}>ES</a>
        <span aria-hidden="true">|</span>
        <a href={locale === 'en' ? currentHref : languageHref} className={locale === 'en' ? 'active' : ''} aria-current={locale === 'en' ? 'page' : undefined}>EN</a>
      </div>
      <a className="nav-whatsapp" href={guide ? guideWhatsapp(guide, locale) : blogWhatsappHref(locale, article)} target="_blank" rel="noreferrer">{t.whatsapp}</a>
    </nav>
  </header>;
}

function BlogFooter({ locale, article = false, guide }: { locale: Locale; article?: boolean; guide?: Guide }) {
  return <footer>
    <div className="footer-brand"><strong>Riego Central</strong><span>{locale === 'es' ? 'Riego, agua y servicios técnicos.' : 'Irrigation, water and technical services.'}</span></div>
    <div className="footer-links"><a href={copy[locale].home}>{copy[locale].navHome}</a><a href={copy[locale].blog}>Blog</a><a href="mailto:info@riegocentral.com">info@riegocentral.com</a></div>
    <div className="footer-meta"><span>Costa Rica</span><a href={guide ? guideWhatsapp(guide, locale) : blogWhatsappHref(locale, article)} target="_blank" rel="noreferrer">8631-0650</a><span suppressHydrationWarning>© {new Date().getFullYear()}</span></div>
  </footer>;
}

function BlogFloatingActions({ locale, article = false, guide }: { locale: Locale; article?: boolean; guide?: Guide }) {
  return <div className="floating-actions" aria-label={locale === 'es' ? 'Acciones rápidas' : 'Quick actions'}>
    <a className="floating-top" href="#top" aria-label={locale === 'es' ? 'Volver al inicio' : 'Back to top'}>↑</a>
    <a
      className="floating-whatsapp blog-floating-whatsapp"
      href={guide ? guideWhatsapp(guide, locale) : blogWhatsappHref(locale, article)}
      target="_blank"
      rel="noreferrer"
      aria-label={locale === 'es' ? 'Contactar por WhatsApp' : 'Contact us on WhatsApp'}
    >
      <img src="/media/whatsapp-symbol-logo.svg" width="56" height="56" alt="" aria-hidden="true" />
    </a>
  </div>;
}

function BlogIndex({ locale }: { locale: Locale }) {
  const t = copy[locale];
  useEffect(() => {
    document.documentElement.lang = locale === 'es' ? 'es-CR' : 'en';
    const title = locale === 'es' ? 'Blog de riego y agua | Riego Central Costa Rica' : 'Irrigation and water blog | Riego Central Costa Rica';
    const description = locale === 'es'
      ? 'Guías prácticas de Riego Central sobre sistemas de riego, mantenimiento, agua y revisión de instalaciones en Costa Rica.'
      : 'Practical Riego Central guides about irrigation systems, maintenance, water and system inspections in Costa Rica.';
    document.title = title;
    setMeta('description', description);
    setMeta('og:title', title, true);
    setMeta('og:description', description, true);
    setMeta('og:type', 'website', true);
    setMeta('og:image', 'https://riegocentral.com/media/blog/sprinkler-watering-lawn.jpg', true);
    setMeta('twitter:card', 'summary_large_image');
    const canonical = `https://riegocentral.com${t.blog}`;
    setLink('canonical', canonical);
    setLink('alternate', 'https://riegocentral.com/blog/', 'es-CR');
    setLink('alternate', 'https://riegocentral.com/en/blog/', 'en');
    setLink('alternate', 'https://riegocentral.com/blog/', 'x-default');
  }, [locale, t.blog]);

  return <main id="top" className="blog-shell">
    <BlogHeader locale={locale} />
    <section className="blog-landing-hero">
      <div className="blog-landing-media" aria-hidden="true"><img src={ARTICLE_IMAGE} width="1920" height="1020" alt="" fetchPriority="high" /></div>
      <div className="blog-landing-overlay" aria-hidden="true" />
      <div className="blog-measure blog-hero-content">
        <span className="eyebrow light">{t.blogEyebrow}</span>
        <h1>{t.blogTitle}</h1>
        <p>{t.blogIntro}</p>
        <div className="blog-hero-chips" aria-label={locale === 'es' ? 'Temas del blog' : 'Blog topics'}>
          <span>{locale === 'es' ? 'Riego' : 'Irrigation'}</span>
          <span>{locale === 'es' ? 'Agua' : 'Water'}</span>
          <span>{locale === 'es' ? 'Mantenimiento' : 'Maintenance'}</span>
          <span>Costa Rica</span>
        </div>
      </div>
    </section>
    <section className="blog-list-section" aria-label={locale === 'es' ? 'Artículos' : 'Articles'}>
      <div className="blog-measure">
        <article className="blog-card">
          <a className="blog-card-image" href={t.article}>
            <img src={ARTICLE_IMAGE} width="1920" height="1020" alt={locale === 'es' ? 'Aspersores regando un área verde' : 'Sprinklers watering a green landscape'} />
          </a>
          <div className="blog-card-copy">
            <div className="blog-card-meta"><span>{t.category}</span><span>{t.minutes}</span></div>
            <h2><a href={t.article}>{t.cardTitle}</a></h2>
            <p>{t.cardText}</p>
            <a className="blog-read-link" href={t.article}>{t.read} <span aria-hidden="true">→</span></a>
          </div>
        </article>
        {blogArticles.map(guide => {
          const item = guide[locale];
          return <article className="blog-card blog-extra-card" key={guide.id}>
            <a className="blog-card-image" href={item.path}><img src={guide.image} width="1440" height="765" alt={item.alt} loading="lazy" decoding="async" /></a>
            <div className="blog-card-copy">
              <div className="blog-card-meta"><span>{item.category}</span><span>{guideMinutes(guide, locale)}</span></div>
              <h2><a href={item.path}>{item.title}</a></h2><p>{item.description}</p>
              <a className="blog-read-link" href={item.path}>{t.read} <span aria-hidden="true">→</span></a>
            </div>
          </article>;
        })}
      </div>
    </section>
    <BlogFooter locale={locale} />
    <BlogFloatingActions locale={locale} />
  </main>;
}

function Article({ locale }: { locale: Locale }) {
  const t = copy[locale];
  const progress = useReadingProgress();
  const isEs = locale === 'es';
  const sectionIds = useMemo(
    () => isEs ? ['senales', 'fugas', 'cobertura', 'programacion', 'frecuencia'] : ['signals', 'leaks', 'coverage', 'scheduling', 'frequency'],
    [isEs],
  );
  const activeSection = useActiveSection(sectionIds);
  const schema = useMemo(() => ({
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: t.title,
    description: t.dek,
    image: `https://riegocentral.com${ARTICLE_IMAGE}`,
    datePublished: '2026-09-18',
    dateModified: '2026-09-18',
    inLanguage: isEs ? 'es-CR' : 'en',
    author: { '@type': 'Organization', name: 'Riego Central', url: 'https://riegocentral.com/' },
    publisher: { '@type': 'Organization', name: 'Riego Central', logo: { '@type': 'ImageObject', url: 'https://riegocentral.com/media/riego-central-logo.png' } },
    mainEntityOfPage: `https://riegocentral.com${t.article}`,
  }), [isEs, t]);

  useEffect(() => {
    document.documentElement.lang = isEs ? 'es-CR' : 'en';
    document.title = `${t.title} | Riego Central`;
    setMeta('description', t.dek);
    setMeta('og:title', t.title, true);
    setMeta('og:description', t.dek, true);
    setMeta('og:type', 'article', true);
    setMeta('og:image', `https://riegocentral.com${ARTICLE_IMAGE}`, true);
    setMeta('twitter:card', 'summary_large_image');
    setMeta('twitter:title', t.title);
    setMeta('twitter:description', t.dek);
    setMeta('twitter:image', `https://riegocentral.com${ARTICLE_IMAGE}`);
    setLink('canonical', `https://riegocentral.com${t.article}`);
    setLink('alternate', `https://riegocentral.com${ES_ARTICLE}`, 'es-CR');
    setLink('alternate', `https://riegocentral.com${EN_ARTICLE}`, 'en');
    setLink('alternate', `https://riegocentral.com${ES_ARTICLE}`, 'x-default');

    const id = 'blog-article-schema';
    document.getElementById(id)?.remove();
    // The direct HTML entry already includes Article JSON-LD.
    // Only generate it for a client-only fallback without static metadata.
    const hasStaticArticle = Array.from(document.head.querySelectorAll('script[type="application/ld+json"]')).some(node => {
      try { return JSON.parse(node.textContent || '{}')['@type'] === 'Article'; } catch { return false; }
    });
    if (hasStaticArticle) return;
    const script = document.createElement('script');
    script.id = id;
    script.type = 'application/ld+json';
    script.textContent = JSON.stringify(schema);
    document.head.appendChild(script);
    return () => script.remove();
  }, [isEs, schema, t]);

  return <main id="top" className="blog-shell article-page">
    <div className="reading-progress" aria-hidden="true"><span style={{ width: `${progress}%` }} /></div>
    <BlogHeader locale={locale} article />

    <article>
      <header className="article-header blog-measure">
        <a className="article-back" href={t.blog}>← {t.back}</a>
        <span className="eyebrow">{t.category}</span>
        <h1>{t.title}</h1>
        <p className="article-dek">{t.dek}</p>
        <div className="article-meta">
          <span>{t.updated}</span>
          <span className="article-reading-time">{t.minutes}</span>
          <span className="article-reading-percent">{Math.round(progress)}% {t.progressLabel}</span>
        </div>
      </header>

      <figure className="article-hero blog-measure">
        <img src={ARTICLE_IMAGE} width="1920" height="1020" alt={isEs ? 'Aspersores distribuyendo agua sobre un área verde' : 'Sprinklers distributing water over a green landscape'} />
      </figure>

      <div className="article-layout blog-measure">
        <aside className="article-toc" aria-label={t.toc}>
          <div className="article-toc-heading">
            <strong>{t.toc}</strong>
            <div className="article-toc-progress">
              <span>{t.minutes}</span>
              <span>{Math.round(progress)}% {t.progressLabel}</span>
            </div>
          </div>
          {isEs ? <>
            <a className={activeSection === 'senales' ? 'active' : ''} aria-current={activeSection === 'senales' ? 'location' : undefined} href="#senales">Señales de revisión</a>
            <a className={activeSection === 'fugas' ? 'active' : ''} aria-current={activeSection === 'fugas' ? 'location' : undefined} href="#fugas">Fugas y encharcamientos</a>
            <a className={activeSection === 'cobertura' ? 'active' : ''} aria-current={activeSection === 'cobertura' ? 'location' : undefined} href="#cobertura">Cobertura irregular</a>
            <a className={activeSection === 'programacion' ? 'active' : ''} aria-current={activeSection === 'programacion' ? 'location' : undefined} href="#programacion">Programación y clima</a>
            <a className={activeSection === 'frecuencia' ? 'active' : ''} aria-current={activeSection === 'frecuencia' ? 'location' : undefined} href="#frecuencia">¿Cada cuánto revisar?</a>
          </> : <>
            <a className={activeSection === 'signals' ? 'active' : ''} aria-current={activeSection === 'signals' ? 'location' : undefined} href="#signals">Signs to inspect</a>
            <a className={activeSection === 'leaks' ? 'active' : ''} aria-current={activeSection === 'leaks' ? 'location' : undefined} href="#leaks">Leaks and pooling</a>
            <a className={activeSection === 'coverage' ? 'active' : ''} aria-current={activeSection === 'coverage' ? 'location' : undefined} href="#coverage">Uneven coverage</a>
            <a className={activeSection === 'scheduling' ? 'active' : ''} aria-current={activeSection === 'scheduling' ? 'location' : undefined} href="#scheduling">Scheduling and weather</a>
            <a className={activeSection === 'frequency' ? 'active' : ''} aria-current={activeSection === 'frequency' ? 'location' : undefined} href="#frequency">How often to inspect?</a>
          </>}
        </aside>

        {isEs ? <div className="article-body">
          <p className="article-lead">Que un sistema de riego encienda no significa necesariamente que esté distribuyendo el agua de forma uniforme. Una revisión visual mientras cada zona está funcionando puede revelar problemas que pasan desapercibidos cuando el sistema opera de madrugada o sin supervisión.</p>

          <h2 id="senales">Señales de que conviene revisar el sistema</h2>
          <p>Hay varias señales fáciles de detectar: aspersores que no emergen correctamente, cabezales inclinados o rotos, chorros que terminan sobre aceras y superficies duras, zonas que quedan secas y sectores donde el agua se acumula. La EPA incluye estos puntos entre las comprobaciones básicas de mantenimiento de un sistema de riego.</p>
          <ul>
            <li>Aspersores que no levantan, giran o distribuyen el agua como antes.</li>
            <li>Agua sobre pavimento, paredes o zonas que no deberían regarse.</li>
            <li>Charcos persistentes o suelo saturado cerca de tuberías, válvulas o aspersores.</li>
            <li>Diferencias evidentes entre zonas verdes: unas demasiado húmedas y otras secas.</li>
            <li>Válvulas que continúan dejando pasar agua cuando la zona debería estar cerrada.</li>
          </ul>

          <h2 id="fugas">Fugas, conexiones y encharcamientos</h2>
          <p>Las fugas pueden aparecer en las uniones entre aspersores y tuberías, dentro de cajas de válvulas o bajo tierra. Un área que permanece húmeda o presenta acumulación de agua entre ciclos puede ser una señal de una fuga subterránea. También conviene comprobar que las válvulas cierren completamente.</p>
          <p>No todo problema visible significa que haya que reemplazar el sistema completo. La revisión debe identificar primero el componente afectado y determinar si corresponde ajustar, limpiar, reparar o sustituir una pieza.</p>

          <h2 id="cobertura">Cobertura irregular: no se trata solo de “regar más”</h2>
          <p>Cuando una zona recibe menos agua que otra, aumentar el tiempo de riego para todo el sector puede agravar el desperdicio en las áreas que ya reciben suficiente agua. Antes de cambiar la duración, conviene revisar orientación, obstrucciones, presión y estado de los cabezales.</p>
          <p>La EPA recomienda dirigir los aspersores hacia el paisaje y evitar que el agua termine sobre calles, aceras u otras superficies duras. También recomienda corregir obstrucciones que impidan una distribución uniforme.</p>

          <h2 id="programacion">Programación, lluvia y cambios en las condiciones</h2>
          <p>La programación no debería considerarse un ajuste permanente. Las necesidades del jardín cambian con las condiciones ambientales, la exposición al sol, el tipo de plantas y las épocas más secas o lluviosas. Por eso es útil revisar periódicamente los horarios y, cuando corresponda, incorporar sensores de lluvia o controles que permitan adaptar el riego.</p>
          <p>Riego Central trabaja con revisión de sistemas existentes, mantenimiento, mejoras y sensores de lluvia. La solución apropiada depende de la instalación y de las condiciones de cada propiedad.</p>

          <h2 id="frecuencia">¿Cada cuánto conviene revisar un sistema de riego?</h2>
          <p>Como referencia de mantenimiento, EPA WaterSense recomienda inspeccionar mensualmente los sistemas de riego para detectar fugas, cabezales rotos u obstruidos y otros problemas. Eso no implica contratar un servicio técnico cada mes: muchas comprobaciones pueden ser visuales y sirven para detectar a tiempo cuándo hace falta una intervención.</p>
          <div className="article-note"><strong>Revisión práctica:</strong> active cada zona por separado y observe durante unos minutos hacia dónde llega el agua, si todos los aspersores trabajan correctamente y si aparecen fugas o acumulaciones.</div>

          <h2>Qué revisar antes de solicitar servicio</h2>
          <p>Para facilitar el diagnóstico inicial, puede anotar qué zonas presentan el problema, desde cuándo ocurre, si sucede siempre o de forma intermitente y si se han realizado cambios recientes en el jardín o en el sistema. Fotografías o un video corto del problema también pueden aportar contexto al solicitar una revisión.</p>

          <section className="article-sources" aria-labelledby="sources-title">
            <h2 id="sources-title">Fuentes consultadas</h2>
            <p>Este artículo utiliza como referencia técnica materiales públicos de EPA WaterSense sobre inspección, fugas, orientación de aspersores, programación y mantenimiento periódico.</p>
            <a href="https://www.epa.gov/watersense/sprinkler-spruce-up" target="_blank" rel="noreferrer">EPA WaterSense — Sprinkler Spruce-Up ↗</a>
            <a href="https://www.epa.gov/watersense/watering-tips" target="_blank" rel="noreferrer">EPA WaterSense — Watering Tips ↗</a>
          </section>
        </div> : <div className="article-body">
          <p className="article-lead">An irrigation system turning on does not necessarily mean it is distributing water evenly. A visual inspection while each zone is running can reveal issues that are easy to miss when irrigation operates overnight or without supervision.</p>

          <h2 id="signals">Signs that the system should be checked</h2>
          <p>Common signs include sprinkler heads that do not rise correctly, tilted or broken heads, spray reaching pavement, dry areas and places where water pools. EPA WaterSense includes these items among the basic checks for irrigation-system maintenance.</p>
          <ul><li>Sprinklers that no longer rise, rotate or distribute water correctly.</li><li>Water reaching pavement, walls or areas that should not be irrigated.</li><li>Persistent puddles or saturated soil near pipes, valves or sprinkler heads.</li><li>Clear differences between areas that are too wet and areas that remain dry.</li><li>Valves that continue passing water after a zone should be off.</li></ul>

          <h2 id="leaks">Leaks, connections and pooling water</h2>
          <p>Leaks can occur where sprinklers connect to pipes, inside valve boxes or underground. An area that remains wet or develops pooling between irrigation cycles can indicate an underground leak. Valves should also close completely.</p>

          <h2 id="coverage">Uneven coverage is not simply a reason to “water longer”</h2>
          <p>Increasing run time for an entire zone can worsen waste in areas that already receive enough water. Before changing duration, check sprinkler direction, obstructions, pressure and the condition of the heads.</p>

          <h2 id="scheduling">Scheduling, rainfall and changing conditions</h2>
          <p>Irrigation schedules should not be treated as permanent. Landscape needs change with weather, sun exposure, plant types and wetter or drier periods. Periodic schedule reviews and, where appropriate, rain sensors or adaptive controls can help the system respond to those conditions.</p>

          <h2 id="frequency">How often should an irrigation system be inspected?</h2>
          <p>As a maintenance reference, EPA WaterSense recommends inspecting irrigation systems monthly for leaks, broken or clogged heads and other problems. This does not mean hiring a technician every month; routine visual checks can help identify when professional attention is warranted.</p>
          <div className="article-note"><strong>Practical check:</strong> run each zone separately and observe where the water lands, whether every sprinkler works correctly and whether leaks or pooling appear.</div>

          <h2>What to note before requesting service</h2>
          <p>For an initial diagnosis, note which zones are affected, when the issue started, whether it happens consistently and whether recent changes were made to the landscape or irrigation system. Photos or a short video can also provide useful context.</p>

          <section className="article-sources" aria-labelledby="sources-title">
            <h2 id="sources-title">Sources</h2>
            <p>This article uses public EPA WaterSense materials about inspection, leaks, sprinkler direction, scheduling and periodic maintenance.</p>
            <a href="https://www.epa.gov/watersense/sprinkler-spruce-up" target="_blank" rel="noreferrer">EPA WaterSense — Sprinkler Spruce-Up ↗</a>
            <a href="https://www.epa.gov/watersense/watering-tips" target="_blank" rel="noreferrer">EPA WaterSense — Watering Tips ↗</a>
          </section>
        </div>}
      </div>

      <section className="article-cta">
        <div className="blog-measure article-cta-inner">
          <div><span className="eyebrow light">Riego Central</span><h2>{t.ctaTitle}</h2><p>{t.ctaText}</p></div>
          <a className="button button-white" href={blogWhatsappHref(locale, true, true)} target="_blank" rel="noreferrer">{t.cta}</a>
        </div>
      </section>
    </article>

    <BlogFooter locale={locale} article />
    <BlogFloatingActions locale={locale} article />
  </main>;
}

function CommercialGuide({ locale, guide }: { locale: Locale; guide: Guide }) {
  const t = guide[locale];
  const labels = copy[locale];
  const es = locale === 'es';
  const progress = useReadingProgress();
  const active = useActiveSection(t.sections.map(section => section.id));
  const minutes = guideMinutes(guide, locale);
  const service = servicePages.find(page => page.id === guide.service)?.[locale];
  return <main id="top" className="blog-shell article-page commercial-guide">
    <div className="reading-progress" aria-hidden="true"><span style={{ width: progress + '%' }} /></div>
    <BlogHeader locale={locale} guide={guide} article />
    <article>
      <header className="article-header blog-measure">
        <a className="article-back" href={labels.blog}>← {labels.back}</a>
        <span className="eyebrow">{t.category}</span><h1>{t.title}</h1>
        <p className="article-dek">{t.description}</p>
        <div className="article-meta"><span>Riego Central</span><span className="article-reading-time">{minutes}</span><span className="article-reading-percent">{Math.round(progress)}% {labels.progressLabel}</span></div>
      </header>
      <figure className="article-hero blog-measure">
        <img src={guide.image} width="1440" height="765" alt={t.alt} fetchPriority="high" />
        <figcaption className="blog-guide-caption">{es ? 'Imagen ilustrativa' : 'Illustrative image'}</figcaption>
      </figure>
      <div className="article-layout blog-measure">
        <aside className="article-toc" aria-label={labels.toc}>
          <div className="article-toc-heading"><strong>{labels.toc}</strong><div className="article-toc-progress"><span>{minutes}</span><span>{Math.round(progress)}% {labels.progressLabel}</span></div></div>
          {t.sections.map(section => <a key={section.id} className={active === section.id ? 'active' : ''} aria-current={active === section.id ? 'location' : undefined} href={'#' + section.id}>{section.title}</a>)}
        </aside>
        <div className="article-body">
          <p className="article-lead">{t.lead}</p>
          {t.sections.map(section => <section key={section.id}><h2 id={section.id}>{section.title}</h2>{section.paragraphs.map((paragraph, i) => <p key={i}>{paragraph}</p>)}{section.items.length > 0 && <ul>{section.items.map(item => <li key={item}>{item}</li>)}</ul>}</section>)}
          {service && <div className="article-note"><strong>{es ? 'Servicio relacionado: ' : 'Related service: '}</strong><a className="blog-guide-link" href={service.path}>{service.name} ↗</a></div>}
          <section className="article-sources" aria-labelledby="guide-sources"><h2 id="guide-sources">{es ? 'Referencias' : 'References'}</h2><p>{es ? 'Referencias técnicas generales; las condiciones de atención de Riego Central se detallan según cada solicitud.' : 'General technical references; Riego Central service conditions are explained for each request.'}</p>{guide.sources.map(source => <a key={source.url} href={source.url} target="_blank" rel="noreferrer">{source.label} ↗</a>)}</section>
        </div>
      </div>
      <section className="article-cta"><div className="blog-measure article-cta-inner"><div><span className="eyebrow light">Riego Central</span><h2>{t.cta}</h2><p>{labels.ctaText}</p></div><a className="button button-white" href={guideWhatsapp(guide, locale)} target="_blank" rel="noreferrer">WhatsApp</a></div></section>
    </article>
    <BlogFooter locale={locale} guide={guide} article /><BlogFloatingActions locale={locale} guide={guide} article />
  </main>;
}

export default function Blog({ path }: { path: string }) {
  const locale: Locale = path.startsWith('/en/') ? 'en' : 'es';
  const normalized = path.endsWith('/') ? path : path + '/';
  const guide = blogArticles.find(item => item[locale].path === normalized);
  if (guide) return <CommercialGuide locale={locale} guide={guide} />;
  const isArticle = path.includes('cuando-revisar-sistema-riego') || path.includes('when-to-inspect-irrigation-system');
  return isArticle ? <Article locale={locale} /> : <BlogIndex locale={locale} />;
}
