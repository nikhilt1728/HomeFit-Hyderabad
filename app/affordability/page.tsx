import { SiteHeader } from '@/components/site-header';
import { SiteFooter } from '@/components/site-footer';
import { AffordabilityCalculator } from '@/components/affordability-calculator';

export default async function AffordabilityPage({
  searchParams,
}: {
  searchParams: Promise<{ price?: string }>;
}) {
  const { price } = await searchParams;
  const parsed = Number(price);
  return (
    <main>
      <SiteHeader />
      <div className="tool-shell">
        <AffordabilityCalculator
          initialPrice={Number.isFinite(parsed) && parsed > 0 ? parsed : 95}
        />
      </div>
      <SiteFooter />
    </main>
  );
}
