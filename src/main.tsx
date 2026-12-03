import { createRoot } from 'react-dom/client';
import './components/components.css';
import { applyTokens } from './design/applyTokens';

applyTokens();

const root = createRoot(document.getElementById('root')!);

if (import.meta.env.DEV && location.hash.startsWith('#gallery')) {
  // Development-only: this branch is removed from production builds.
  import('./gallery/Gallery').then(({ Gallery }) => root.render(<Gallery />));
} else {
  root.render(<main><h1>Student Budget Tracker</h1><p>Tu zaczynamy warsztat.</p></main>);
}
