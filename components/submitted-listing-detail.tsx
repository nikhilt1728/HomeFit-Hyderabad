'use client';

import { type SyntheticEvent, useMemo, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import {
  ArrowLeft,
  Bath,
  BedDouble,
  Building2,
  CalendarDays,
  Check,
  Hospital,
  IndianRupee,
  MapPin,
  Route,
  School,
  ShoppingBasket,
  Sparkles,
  TrainFront,
} from 'lucide-react';
import { ActionLink } from '@/components/action-link';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { inr, monthlyEmi } from '@/lib/finance';

export type SubmittedListing = {
  id: string;
  title: string;
  locality: string;
  address: string;
  propertyType: string;
  priceLakh: number;
  bedrooms: number;
  bathrooms: number;
  areaSqft: number;
  description: string;
  imageUrl: string | null;
};

const nearbyCategories = [
  { label: 'Schools', Icon: School },
  { label: 'Hospitals', Icon: Hospital },
  { label: 'Metro stations', Icon: TrainFront },
  { label: 'Daily shopping', Icon: ShoppingBasket },
];

export function SubmittedListingDetail({
  listing,
}: {
  listing: SubmittedListing;
}) {
  const [visitState, setVisitState] = useState<
    'idle' | 'saving' | 'success' | 'error'
  >('idle');
  const [visitError, setVisitError] = useState('');
  const destination = useMemo(
    () => encodeURIComponent(listing.address),
    [listing.address],
  );
  const emi = monthlyEmi(listing.priceLakh * 100000 * 0.8, 8.25, 20);

  const submitVisit = async (event: SyntheticEvent<HTMLFormElement>) => {
    event.preventDefault();
    setVisitState('saving');
    setVisitError('');
    const form = new FormData(event.currentTarget);
    const response = await fetch('/api/visits', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({
        listingId: listing.id,
        visitDate: form.get('date'),
        visitTime: form.get('time'),
        note: form.get('note'),
      }),
    }).catch(() => null);
    if (response?.ok) setVisitState('success');
    else {
      const result = (await response?.json().catch(() => null)) as {
        error?: string;
      } | null;
      setVisitError(result?.error ?? 'Could not request this visit.');
      setVisitState('error');
    }
  };

  return (
    <div className="submitted-detail">
      <div className="detail-back-row">
        <Link href="/">
          <ArrowLeft /> Back to results
        </Link>
      </div>
      <section className="submitted-hero">
        <div className="submitted-image">
          <Image
            src={listing.imageUrl || '/properties/interior-nallagandla.png'}
            alt={`${listing.title} property view`}
            fill
            priority
            sizes="(max-width: 900px) 100vw, 60vw"
          />
        </div>
        <aside className="submitted-summary">
          <span className="owner-pill">
            <Sparkles /> Owner listed
          </span>
          <p className="locality">
            <MapPin /> {listing.address}
          </p>
          <h1>{listing.title}</h1>
          <strong className="submitted-price">
            ₹{listing.priceLakh.toLocaleString('en-IN')} L
          </strong>
          <div className="submitted-specs">
            <span>
              <BedDouble />
              <b>{listing.bedrooms}</b> bedrooms
            </span>
            <span>
              <Bath />
              <b>{listing.bathrooms}</b> bathrooms
            </span>
            <span>
              <Building2 />
              <b>{listing.areaSqft.toLocaleString('en-IN')}</b> sq ft
            </span>
          </div>
          <Dialog>
            <DialogTrigger render={<Button className="primary-wide" />}>
              <CalendarDays /> Request a visit
            </DialogTrigger>
            <DialogContent>
              {visitState === 'success' ? (
                <div className="visit-success">
                  <span>
                    <Check />
                  </span>
                  <DialogTitle>Visit requested</DialogTitle>
                  <DialogDescription>
                    The seller can now review your preferred time.
                  </DialogDescription>
                </div>
              ) : (
                <>
                  <DialogHeader>
                    <DialogTitle>Visit {listing.title}</DialogTitle>
                    <DialogDescription>
                      Choose a preferred date and time. The seller will need to
                      confirm it.
                    </DialogDescription>
                  </DialogHeader>
                  <form
                    className="visit-form"
                    id="owner-visit-form"
                    onSubmit={submitVisit}
                  >
                    <label>
                      Date
                      <Input name="date" type="date" required />
                    </label>
                    <label>
                      Time
                      <Input name="time" type="time" required />
                    </label>
                    <label className="full">
                      Message
                      <Textarea
                        name="note"
                        placeholder="Add anything the seller should know."
                      />
                    </label>
                    {visitError && <p className="form-error">{visitError}</p>}
                  </form>
                  <DialogFooter showCloseButton>
                    <Button
                      form="owner-visit-form"
                      type="submit"
                      disabled={visitState === 'saving'}
                    >
                      {visitState === 'saving'
                        ? 'Requesting…'
                        : 'Request visit'}
                    </Button>
                  </DialogFooter>
                </>
              )}
            </DialogContent>
          </Dialog>
        </aside>
      </section>

      <div className="submitted-layout">
        <div>
          <section className="content-card">
            <p className="eyebrow compact">ABOUT THIS HOME</p>
            <h2>
              {listing.propertyType} in {listing.locality}
            </h2>
            <p className="body-copy">{listing.description}</p>
          </section>
          <section className="content-card">
            <p className="eyebrow compact">DAILY ESSENTIALS</p>
            <h2>Explore useful places nearby</h2>
            <p className="body-copy">
              Open a live map search around the property address.
            </p>
            <div className="nearby-search-grid">
              {nearbyCategories.map(({ label, Icon }) => (
                <a
                  key={label}
                  href={`https://www.google.com/maps/search/${encodeURIComponent(`${label} near ${listing.address}`)}`}
                  target="_blank"
                  rel="noreferrer"
                >
                  <Icon />
                  <span>
                    <strong>{label}</strong>
                    <small>Search around {listing.locality}</small>
                  </span>
                  <Route />
                </a>
              ))}
            </div>
          </section>
        </div>
        <aside className="submitted-side">
          <section className="finance-preview">
            <div className="finance-icon">
              <IndianRupee />
            </div>
            <p className="eyebrow compact">AFFORDABILITY PREVIEW</p>
            <h2>
              {inr.format(emi)}
              <span>/month</span>
            </h2>
            <p>Estimated with 20% down, 8.25% interest and a 20-year term.</p>
            <ActionLink
              className="primary-wide"
              href={`/affordability?price=${listing.priceLakh}`}
            >
              Check with my salary
            </ActionLink>
          </section>
          <section className="route-card">
            <div>
              <Route />
              <span>
                <strong>Route from your home</strong>
                <small>Choose your starting point in Google Maps.</small>
              </span>
            </div>
            <a
              className="route-external primary-wide"
              href={`https://www.google.com/maps/dir/?api=1&destination=${destination}`}
              target="_blank"
              rel="noreferrer"
            >
              Open live directions
            </a>
          </section>
        </aside>
      </div>
    </div>
  );
}
