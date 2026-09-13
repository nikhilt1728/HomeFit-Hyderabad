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
import type { NearbyLocation } from '@/lib/location';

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
        latitude: listings.latitude,
        longitude: listings.longitude,
        resolvedAddress: listings.resolvedAddress,
        nearbyJson: listings.nearbyJson,
      })
      .from(listings)
      .where(eq(listings.id, id))
      .limit(1);
    if (row) {
      let nearby: NearbyLocation[] = [];
      try {
        const parsed = JSON.parse(row.nearbyJson) as unknown;
        if (Array.isArray(parsed)) nearby = parsed as NearbyLocation[];
      } catch {
        nearby = [];
      }
      const { nearbyJson: _nearbyJson, ...listingFields } = row;
      listing = {
        ...listingFields,
        nearby,
      };
    }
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
