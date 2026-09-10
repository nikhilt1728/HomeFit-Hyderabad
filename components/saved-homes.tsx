'use client';

import Image from 'next/image';
import { Heart, MapPin, Search, Sparkles, Trash2 } from 'lucide-react';
import { properties } from '@/lib/property-data';
import { useFavorites } from '@/hooks/use-favorites';
import { ActionLink } from '@/components/action-link';

export function SavedHomes() {
  const { ids, loaded, toggle } = useFavorites();
  const saved = properties.filter((property) =>
    ids.includes(String(property.id)),
  );
  return (
    <div className="saved-wrap">
      <div className="saved-head">
        <div>
          <p className="eyebrow">
            <Heart /> Your shortlist
          </p>
          <h1>Saved homes</h1>
          <p>Keep your strongest options together before comparing them.</p>
        </div>
        {saved.length > 1 && (
          <ActionLink
            href={`/compare?ids=${saved.map((item) => item.id).join(',')}`}
          >
            Compare saved homes
          </ActionLink>
        )}
      </div>
      {!loaded ? (
        <div className="saved-loading">Loading your homes…</div>
      ) : saved.length ? (
        <div className="saved-grid">
          {saved.map((property) => (
            <article key={property.id}>
              <div className="saved-image">
                <Image
                  src={property.image}
                  fill
                  alt={`${property.title} in ${property.locality}`}
                />
                <button
                  onClick={() => toggle(String(property.id))}
                  aria-label={`Remove ${property.title}`}
                >
                  <Trash2 />
                </button>
                <span>
                  <Sparkles /> {property.match}% match
                </span>
              </div>
              <div className="saved-copy">
                <p>
                  <MapPin /> {property.locality}
                </p>
                <h2>{property.title}</h2>
                <strong>{property.priceLabel}</strong>
                <small>
                  {property.bedrooms} BHK ·{' '}
                  {property.area.toLocaleString('en-IN')} sq ft ·{' '}
                  {property.commute} min to office
                </small>
                <ActionLink
                  variant="outline"
                  className="primary-wide"
                  href={`/property/${property.id}`}
                >
                  View details
                </ActionLink>
              </div>
            </article>
          ))}
        </div>
      ) : (
        <div className="empty-results saved-empty">
          <span>
            <Heart />
          </span>
          <h3>No saved homes yet</h3>
          <p>Save promising homes while exploring, then compare them here.</p>
          <ActionLink href="/">
            <Search /> Explore homes
          </ActionLink>
        </div>
      )}
    </div>
  );
}
