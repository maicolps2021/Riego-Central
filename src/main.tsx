import { createRoot, hydrateRoot } from 'react-dom/client';
import Site from './Site';
import './styles.css';

const root = document.getElementById('root')!;
const site = <Site path={window.location.pathname} />;
if (root.hasChildNodes()) hydrateRoot(root, site);
else createRoot(root).render(site);
