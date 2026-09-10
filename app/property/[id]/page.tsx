import { notFound } from 'next/navigation';
import { SiteHeader } from '@/components/site-header';
import { SiteFooter } from '@/components/site-footer';
import { PropertyDetail } from '@/components/property-detail';
import { getProperty } from '@/lib/property-data';

export default async function PropertyPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const property = getProperty(Number(id));
  if (!property) notFound();
  return (
    <main>
      <SiteHeader />
      <PropertyDetail property={property} />
      <SiteFooter />
    </main>
  );
}
