import { renderToString } from 'react-dom/server';
import Site from './Site';

export function render(path: string) {
  return renderToString(<Site path={path} />);
}
