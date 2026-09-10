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
  CarFront,
  Check,
  CircleParking,
  Clock3,
  Heart,
  Hospital,
  IndianRupee,
  MapPin,
  Navigation,
  School,
  Share2,
  ShoppingBasket,
  Sparkles,
  TrainFront,
  Trees,
} from 'lucide-react';
import type { Property } from '@/lib/property-data';
import { inr, monthlyEmi } from '@/lib/finance';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { Textarea } from '@/components/ui/textarea';
import { useFavorites } from '@/hooks/use-favorites';
import { ActionLink } from '@/components/action-link';

const categoryIcons = {
  School,
  Hospital,
  Metro: TrainFront,
  Shopping: ShoppingBasket,
  Park: Trees,
};

export function PropertyDetail({ property }: { property: Property }) {
  const { ids: savedIds, toggle: toggleSaved } = useFavorites();
  const saved = savedIds.includes(String(property.id));
  const [travelMode, setTravelMode] = useState<'drive' | 'walk'>('drive');
  const [category, setCategory] = useState('All');
  const [locationStatus, setLocationStatus] = useState(
    'Use my current location',
  );
  const [origin, setOrigin] = useState('');
  const [visitState, setVisitState] = useState<
    'idle' | 'saving' | 'success' | 'error'
  >('idle');
  const [visitError, setVisitError] = useState('');

  const loan = property.price * 100000 * 0.8;
  const emi = monthlyEmi(loan, 8.25, 20);
  const filteredPlaces =
    category === 'All'
      ? property.nearby
      : property.nearby.filter((place) => place.category === category);
  const directionsUrl = useMemo(() => {
    const params = new URLSearchParams({
      api: '1',
      destination: `${property.latitude},${property.longitude}`,
      travelmode: travelMode === 'drive' ? 'driving' : 'walking',
    });
    if (origin) params.set('origin', origin);
    return `https://www.google.com/maps/dir/?${params.toString()}`;
  }, [origin, property.latitude, property.longitude, travelMode]);

  const useLocation = () => {
    if (!navigator.geolocation) {
      setLocationStatus('Location is not supported');
      return;
    }
    setLocationStatus('Finding your location…');
    navigator.geolocation.getCurrentPosition(
      ({ coords }) => {
        setOrigin(`${coords.latitude},${coords.longitude}`);
        setLocationStatus('Current location selected');
      },
      () => setLocationStatus('Allow location access to continue'),
      { enableHighAccuracy: false, timeout: 8000 },
    );
  };

  const submitVisit = async (event: SyntheticEvent<HTMLFormElement>) => {
    event.preventDefault();
    setVisitState('saving');
    setVisitError('');
    const form = new FormData(event.currentTarget);
    const response = await fetch('/api/visits', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({
        listingId: String(property.id),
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
    <>
      <div className="detail-shell">
        <div className="detail-back-row">
          <Link href="/">
            <ArrowLeft /> Back to results
          </Link>
          <div>
            <Button
              variant="outline"
              onClick={() => navigator.clipboard?.writeText(location.href)}
            >
              <Share2 /> Share
            </Button>
            <Button
              variant={saved ? 'secondary' : 'outline'}
              onClick={() => toggleSaved(String(property.id))}
            >
              <Heart fill={saved ? 'currentColor' : 'none'} />{' '}
              {saved ? 'Saved' : 'Save'}
            </Button>
          </div>
        </div>

        <section className="detail-hero">
          <div className="detail-image">
            <Image
              src={property.image}
              alt={`${property.title} property view`}
              fill
              priority
              sizes="(max-width: 900px) 100vw, 65vw"
            />
          </div>
          <aside className="detail-summary">
            <span className="detail-match">
              <Sparkles /> {property.match}% match for you
            </span>
            <p className="locality">
              <MapPin /> {property.address}
            </p>
            <h1>{property.title}</h1>
            <div className="detail-price">
              <strong>{property.priceLabel}</strong>
              <span>
                ₹
                {Math.round(
                  (property.price * 100000) / property.area,
                ).toLocaleString('en-IN')}{' '}
                / sq ft
              </span>
            </div>
            <div className="detail-specs">
              <span>
                <BedDouble />
                <b>{property.bedrooms}</b> Bedrooms
              </span>
              <span>
                <Bath />
                <b>{property.bathrooms}</b> Bathrooms
              </span>
              <span>
                <Building2 />
                <b>{property.area.toLocaleString('en-IN')}</b> sq ft
              </span>
              <span>
                <CircleParking />
                <b>{property.parking}</b> Parking
              </span>
            </div>
            <div className="detail-actions">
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
                        The seller can now confirm the time from their
                        dashboard.
                      </DialogDescription>
                    </div>
                  ) : (
                    <>
                      <DialogHeader>
                        <DialogTitle>Visit {property.title}</DialogTitle>
                        <DialogDescription>
                          Choose a preferred date and time. Nothing is confirmed
                          until the seller accepts.
                        </DialogDescription>
                      </DialogHeader>
                      <form
                        className="visit-form"
                        onSubmit={submitVisit}
                        id="visit-form"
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
                          Anything the seller should know?
                          <Textarea
                            name="note"
                            placeholder="For example: I would like to see the parking space."
                          />
                        </label>
                        {visitError && (
                          <p className="form-error">{visitError}</p>
                        )}
                      </form>
                      <DialogFooter showCloseButton>
                        <Button
                          form="visit-form"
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
              <ActionLink
                variant="outline"
                href={`/compare?ids=${property.id},2`}
              >
                Add to comparison
              </ActionLink>
            </div>
            <p className="summary-note">
              Demo listing • Details should be confirmed before making a
              decision.
            </p>
          </aside>
        </section>

        <div className="detail-layout">
          <div className="detail-main">
            <section className="content-card">
              <p className="eyebrow compact">THE HOME</p>
              <h2>Comfort, light and a useful location</h2>
              <p className="body-copy">{property.description}</p>
              <div className="highlight-grid">
                {property.highlights.map((item) => (
                  <span key={item}>
                    <Check />
                    {item}
                  </span>
                ))}
              </div>
            </section>

            <section className="content-card nearby-section">
              <div className="content-heading">
                <div>
                  <p className="eyebrow compact">DAILY LIFE</p>
                  <h2>What is close by</h2>
                </div>
                <div className="mode-toggle">
                  <button
                    className={travelMode === 'drive' ? 'active' : ''}
                    onClick={() => setTravelMode('drive')}
                  >
                    <CarFront /> Drive
                  </button>
                  <button
                    className={travelMode === 'walk' ? 'active' : ''}
                    onClick={() => setTravelMode('walk')}
                  >
                    <Navigation /> Walk
                  </button>
                </div>
              </div>
              <div className="place-filters">
                {['All', 'School', 'Hospital', 'Metro', 'Shopping', 'Park'].map(
                  (item) => (
                    <button
                      key={item}
                      className={category === item ? 'active' : ''}
                      onClick={() => setCategory(item)}
                    >
                      {item}
                    </button>
                  ),
                )}
              </div>
              <div className="nearby-content">
                <div className="place-list">
                  {filteredPlaces.map((place) => {
                    const Icon = categoryIcons[place.category];
                    return (
                      <div className="place-row" key={place.name}>
                        <span className="place-icon">
                          <Icon />
                        </span>
                        <div>
                          <strong>{place.name}</strong>
                          <p>
                            {place.category} · {place.distance}
                          </p>
                        </div>
                        <b>
                          {travelMode === 'drive' ? place.drive : place.walk}{' '}
                          min
                        </b>
                      </div>
                    );
                  })}
                </div>
                <div className="route-map">
                  <div className="route-line" />
                  <span className="route-home">
                    <Building2 />
                  </span>
                  <span className="route-destination">
                    <MapPin />
                  </span>
                  <p>{property.locality}</p>
                  <small>Route preview</small>
                </div>
              </div>
            </section>
          </div>

          <aside className="detail-sidebar">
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
              <dl>
                <div>
                  <dt>Down payment</dt>
                  <dd>{inr.format(property.price * 100000 * 0.2)}</dd>
                </div>
                <div>
                  <dt>Loan amount</dt>
                  <dd>{inr.format(loan)}</dd>
                </div>
              </dl>
              <ActionLink
                className="primary-wide"
                href={`/affordability?price=${property.price}`}
              >
                Check with my salary
              </ActionLink>
            </section>
            <section className="route-card">
              <div>
                <Clock3 />
                <span>
                  <strong>{property.commute} min to HITEC City</strong>
                  <small>Estimated by car</small>
                </span>
              </div>
              <Button variant="outline" onClick={useLocation}>
                <Navigation /> {locationStatus}
              </Button>
              <a
                className="route-external primary-wide"
                href={directionsUrl}
                target="_blank"
                rel="noreferrer"
              >
                Open live directions
              </a>
            </section>
          </aside>
        </div>
      </div>
    </>
  );
}
