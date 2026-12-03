import { Link } from 'react-router-dom';

const legalLinks = [
  ['/aviso-legal', 'Aviso legal y condiciones de uso'],
  ['/politica-cookies', 'Política de cookies'],
  ['/politica-privacidad', 'Política de privacidad'],
];

export default function Footer() {
  return (
    <footer className="site-footer">
      <nav className="site-footer-links" aria-label="Información legal">
        {legalLinks.map(([path, label]) => <Link key={path} to={path}>{label}</Link>)}
        <span>© Sabikids {new Date().getFullYear()}</span>
      </nav>
    </footer>
  );
}
