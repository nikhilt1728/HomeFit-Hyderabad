import { eq } from 'drizzle-orm';
import { notFound } from 'next/navigation';
import { SiteFooter } from '@/components/site-footer';
import { SiteHeader } from '@/components/site-header';
import {
  SubmittedListingDetail,
  type SubmittedListing,
} from '@/components/submitted-listing-detail';
import { getDb } from '@/db';
import { listings } from '@/db/schema';

export const dynamic = 'force-dynamic';

export default async function ListingPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  let listing: SubmittedListing | undefined;
  try {
    const [row] = await getDb()
      .select({
        id: listings.id,
        title: listings.title,
        locality: listings.locality,
        address: listings.address,
        propertyType: listings.propertyType,
        priceLakh: listings.priceLakh,
        bedrooms: listings.bedrooms,
        bathrooms: listings.bathrooms,
        areaSqft: listings.areaSqft,
        description: listings.description,
        imageUrl: listings.imageUrl,
      })
      .from(listings)
      .where(eq(listings.id, id))
      .limit(1);
    if (row) listing = row;
  } catch {
    notFound();
  }
  if (!listing) notFound();
  return (
    <main>
      <SiteHeader />
      <SubmittedListingDetail listing={listing} />
      <SiteFooter />
    </main>
  );
}
