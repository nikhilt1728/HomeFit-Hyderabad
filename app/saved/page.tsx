import { SiteHeader } from '@/components/site-header';
import { SiteFooter } from '@/components/site-footer';
import { SavedHomes } from '@/components/saved-homes';

export default function SavedPage() {
  return (
    <main>
      <SiteHeader />
      <div className="tool-shell">
        <SavedHomes />
      </div>
      <SiteFooter />
    </main>
  );
}
