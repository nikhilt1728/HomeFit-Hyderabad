import { SiteHeader } from '@/components/site-header';
import { SiteFooter } from '@/components/site-footer';
import { PropertyComparison } from '@/components/property-comparison';

export default async function ComparePage({
  searchParams,
}: {
  searchParams: Promise<{ ids?: string }>;
}) {
  const { ids } = await searchParams;
  const initialIds = ids?.split(',').map(Number).filter(Number.isFinite) ?? [
    1, 2,
  ];
  return (
    <main>
      <SiteHeader />
      <div className="tool-shell">
        <PropertyComparison initialIds={initialIds} />
      </div>
      <SiteFooter />
    </main>
  );
}
