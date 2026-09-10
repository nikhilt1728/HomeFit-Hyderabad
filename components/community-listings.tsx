'use client';

import { useEffect, useState } from 'react';
import Image from 'next/image';
import { Bath, BedDouble, Building2, MapPin, Sparkles } from 'lucide-react';
import { ActionLink } from '@/components/action-link';

type PublicListing = {
  id: string;
  title: string;
  locality: string;
  propertyType: string;
  priceLakh: number;
  bedrooms: number;
  bathrooms: number;
  areaSqft: number;
  imageUrl: string | null;
};

export function CommunityListings() {
  const [items, setItems] = useState<PublicListing[]>([]);

  useEffect(() => {
    const lifecycle = new AbortController();
    void fetch('/api/listings', { signal: lifecycle.signal })
      .then((response) => response.json())
      .then((value: unknown) => {
        const result = value as { listings?: PublicListing[] };
        setItems(result.listings ?? []);
      })
      .catch(() => undefined);
    return () => lifecycle.abort();
  }, []);

  return (
    <section
      className="community-section"
      aria-labelledby="owner-listed-heading"
    >
      <div className="community-heading">
        <div>
          <p className="eyebrow compact">
            <Sparkles /> NEW FROM OWNERS
          </p>
          <h2 id="owner-listed-heading">Recently listed Hyderabad homes</h2>
          <p>Properties published directly through HomeFit.</p>
        </div>
        <ActionLink variant="outline" href="/sell" topLevel>
          List your property
        </ActionLink>
      </div>

      {items.length ? (
        <div className="community-grid">
          {items.map((item) => (
            <article className="community-card" key={item.id}>
              <div className="community-image">
                <Image
                  src={item.imageUrl || '/properties/interior-nallagandla.png'}
                  alt={`${item.title} in ${item.locality}`}
                  fill
                  sizes="(max-width: 720px) 100vw, 33vw"
                />
                <span>Owner listed</span>
              </div>
              <div className="community-copy">
                <p>
                  <MapPin /> {item.locality}
                </p>
                <h3>{item.title}</h3>
                <strong>₹{item.priceLakh.toLocaleString('en-IN')} L</strong>
                <div>
                  <span>
                    <BedDouble /> {item.bedrooms} beds
                  </span>
                  <span>
                    <Bath /> {item.bathrooms} baths
                  </span>
                  <span>
                    <Building2 /> {item.areaSqft.toLocaleString('en-IN')} sq ft
                  </span>
                </div>
                <ActionLink href={`/listing/${item.id}`}>
                  View owner listing
                </ActionLink>
              </div>
            </article>
          ))}
        </div>
      ) : (
        <div className="community-empty">
          <Building2 />
          <div>
            <strong>Be the first owner to list here.</strong>
            <p>
              A published property appears in this section for buyers to
              discover.
            </p>
          </div>
          <ActionLink href="/sell" topLevel>
            Add a property
          </ActionLink>
        </div>
      )}
    </section>
  );
}
