import pages from './servicePages.json';
import { contentByLocale, getLocaleFromPathname } from './content';

export function findServicePage(path: string) {
  const normalized = path.endsWith('/') ? path : path + '/';
  return pages.find(page => page.es.path === normalized || page.en.path === normalized);
}

export default function ServicePage({ path }: { path: string }) {
  const page = findServicePage(path);
  if (!page) return null;
  const locale = getLocaleFromPathname(path);
  const es = locale === 'es';
  const t = page[locale];
  const home = es ? '/' : '/en/';
  const blog = home + 'blog/';
  const article = es ? '/blog/cuando-revisar-sistema-riego/' : '/en/blog/when-to-inspect-irrigation-system/';
  const nav = contentByLocale[locale].nav;
  const relatedIds: Record<string, string[]> = { commercial: ['maintenance','sprinkler','drip'], maintenance: ['sprinkler','sensor','residential'], residential: ['sprinkler','drip','maintenance'], sprinkler: ['maintenance','commercial','residential'], drip: ['residential','commercial','maintenance'], pump: ['plumbing','commercial','maintenance'], plumbing: ['pump','residential','maintenance'], fields: ['commercial','sprinkler','maintenance'], sensor: ['maintenance','sprinkler','drip'] };
  const whatsapp = 'https://wa.me/50686310650?text=' + encodeURIComponent(es
    ? 'Hola, vi la página de Riego Central sobre ' + t.name.toLowerCase() + ' y quisiera solicitar información o una cotización.'
    : 'Hello, I saw the Riego Central page about ' + t.name.toLowerCase() + ' and would like information or a quote.');
  return <main id="top" className="service-detail">
    <header className="site-header">
      <a className="brand" href={home} aria-label="Riego Central"><span className="brand-logo-frame"><img className="brand-logo" src="/media/riego-central-logo.png" width="490" height="158" alt="Riego Central" /></span></a>
      <nav aria-label={es ? 'Navegación principal' : 'Main navigation'}>
        <a href={home + '#servicios'}>{nav.services}</a><a href={home + '#trabajos'}>{nav.work}</a><a href={home + '#proceso'}>{nav.process}</a><a className="nav-blog" href={blog}>Blog</a>
        <div className="language-switch" aria-label={es ? 'Idioma' : 'Language'}><a href={page.es.path} className={es ? 'active' : ''} aria-current={es ? 'page' : undefined}>ES</a><span aria-hidden="true">|</span><a href={page.en.path} className={!es ? 'active' : ''} aria-current={!es ? 'page' : undefined}>EN</a></div>
        <a className="nav-whatsapp" href={whatsapp} target="_blank" rel="noreferrer">WhatsApp</a>
      </nav>
    </header>
    <div className="service-detail-wrap">
      <div role="navigation" className="service-breadcrumb" aria-label={es ? 'Ruta de navegación' : 'Breadcrumb'}><a href={home}>{es ? 'Inicio' : 'Home'}</a><span aria-hidden="true">/</span><a href={home + '#servicios'}>{nav.services}</a><span aria-hidden="true">/</span><span aria-current="page">{t.name}</span></div>
      <section className="service-detail-hero" aria-labelledby="service-title">
        <div className="service-detail-copy"><span className="eyebrow light">{es ? 'Servicios · Costa Rica' : 'Services · Costa Rica'}</span><h1 id="service-title">{t.h1}</h1><p>{t.intro}</p>
          <div className="service-detail-actions"><a className="button button-primary" href={whatsapp} target="_blank" rel="noreferrer">{es ? 'Consultar por WhatsApp' : 'Contact us on WhatsApp'}</a><a className="button button-ghost service-detail-link" href={home + '#contacto'}>{es ? 'Solicitar cotización' : 'Request a quote'} ↗</a></div>
        </div>
        <figure className="service-detail-photo"><img src={page.image} width={page.width} height={page.height} alt={t.alt} fetchPriority="high" /><figcaption>{es ? "Imagen ilustrativa" : "Illustrative image"}</figcaption></figure>
      </section>
      <div className="service-detail-sections">{t.sections.map((section, index) => <section key={section.title} className="service-detail-panel"><span className="eyebrow">{es ? (index === 0 ? "El servicio" : "Su solicitud") : (index === 0 ? "The service" : "Your request")}</span><h2>{section.title}</h2><p>{section.text}</p><ul>{section.items.map(item => <li key={item}>{item}</li>)}</ul></section>)}</div>
      <section className="service-detail-media"><div className="service-detail-media-heading"><span className="eyebrow">{es ? "Riego y servicios técnicos" : "Irrigation and technical services"}</span><h2>{es ? "Conozca el servicio" : "Explore the service"}</h2></div><div className="service-detail-gallery" aria-label={es ? "Imágenes ilustrativas del servicio" : "Illustrative service images"}>{page.gallery.map(photo => <figure className="service-detail-photo" key={photo.src}><img src={photo.src} alt={photo[locale]} width={photo.width} height={photo.height} loading="lazy" decoding="async" /><figcaption>{photo[locale]} · {es ? "Imagen ilustrativa" : "Illustrative image"}</figcaption></figure>)}</div></section>
      <section className="service-detail-faq"><div className="service-detail-faq-heading"><span className="eyebrow">{es ? 'Preguntas frecuentes' : 'Frequently asked questions'}</span><h2>{es ? 'Antes de solicitar el servicio' : 'Before requesting service'}</h2></div><div className="faq-list">{t.faq.map(item => <details key={item.q}><summary>{item.q}</summary><p>{item.a}</p></details>)}</div></section>
      <section className="service-detail-related"><h2>{es ? 'Servicios relacionados' : 'Related services'}</h2><div>{pages.filter(other => relatedIds[page.id]?.includes(other.id)).map(other => <a key={other.id} href={other[locale].path}>{other[locale].name} ↗</a>)}<a href={article}>{es ? 'Cuándo revisar un sistema de riego' : 'When to inspect an irrigation system'} ↗</a></div></section>
      <section className="service-detail-cta"><div><span className="eyebrow light">Riego Central</span><h2>{es ? 'Cuéntenos qué necesita.' : 'Tell us what you need.'}</h2><p>{es ? 'Atendemos solicitudes en Costa Rica. Todos los trabajos se realizan por cotización.' : 'We receive requests throughout Costa Rica. All work is priced by quote.'}</p></div><a className="button button-white" href={whatsapp} target="_blank" rel="noreferrer">WhatsApp 8631-0650</a></section>
    </div>
    <footer><div className="footer-brand"><strong>Riego Central</strong><span>{contentByLocale[locale].footer.tagline}</span></div><div className="footer-links"><a href={home}>{es ? 'Inicio' : 'Home'}</a><a href={blog}>Blog</a><a href={es ? '/privacidad/' : '/en/privacy/'}>{es ? 'Privacidad' : 'Privacy'}</a><a href={es ? '/terminos/' : '/en/terms/'}>{es ? 'Términos' : 'Terms'}</a><a href={es ? '/reclamos/' : '/en/complaints/'}>{es ? 'Reclamos' : 'Complaints'}</a><a href="mailto:info@riegocentral.com">info@riegocentral.com</a></div><div className="footer-meta"><span>Costa Rica</span><a href={whatsapp} target="_blank" rel="noreferrer">8631-0650</a><span suppressHydrationWarning>© {new Date().getFullYear()}</span></div></footer>
    <div className="floating-actions" aria-label={es ? 'Acciones rápidas' : 'Quick actions'}><a className="floating-top" href="#top" aria-label={es ? 'Volver al inicio' : 'Back to top'}>↑</a><a className="floating-whatsapp blog-floating-whatsapp" href={whatsapp} target="_blank" rel="noreferrer" aria-label={es ? 'Contactar por WhatsApp' : 'Contact us on WhatsApp'}><img src="/media/whatsapp-symbol-logo.svg" width="56" height="56" alt="" aria-hidden="true" /></a></div>
  </main>;
}
