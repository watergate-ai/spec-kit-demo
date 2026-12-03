import './gallery.css';
import { sections } from './sections';

export function Gallery() {
  return (
    <div className="gallery-page">
      <header className="gallery-header">
        <h1 className="ds-text-title">Component gallery</h1>
        <p className="gallery-muted">
          Design foundations and reusable components. Development reference only.
        </p>
        <nav aria-label="Gallery sections">
          <ul className="gallery-nav">
            {sections.map(({ id, heading }) => (
              <li key={id}>
                <a href={`#gallery-${id}`}>{heading}</a>
              </li>
            ))}
          </ul>
        </nav>
      </header>
      <main>
        {sections.map(({ id, Component }) => (
          <Component key={id} />
        ))}
      </main>
    </div>
  );
}
