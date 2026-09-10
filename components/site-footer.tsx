import Link from 'next/link';
import { Building2 } from 'lucide-react';

export function SiteFooter() {
  return (
    <footer className="site-footer">
      <div className="footer-brand">
        <span className="brand-mark">
          <Building2 />
        </span>
        <div>
          <strong>HomeFit Hyderabad</strong>
          <p>Decide with the full picture.</p>
        </div>
      </div>
      <nav aria-label="Footer navigation">
        <Link href="/">Explore</Link>
        <Link href="/affordability">Affordability</Link>
        <Link href="/compare">Compare</Link>
        <Link href="/sell">List property</Link>
      </nav>
      <p className="footer-note">
        Demo estimates only. Confirm costs and loan eligibility independently.
      </p>
    </footer>
  );
}
