'use client';

import { type SyntheticEvent, useMemo, useState } from 'react';
import Image from 'next/image';
import {
  ArrowLeft,
  ArrowRight,
  Building2,
  Check,
  GraduationCap,
  Hospital,
  ImagePlus,
  LoaderCircle,
  MapPin,
  RefreshCw,
  School,
  ShieldCheck,
  Sparkles,
  TrainFront,
} from 'lucide-react';
import { buttonVariants } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { ActionLink } from '@/components/action-link';
import { PinMap } from '@/components/pin-map';
import { formatDistance, type NearbyLocation } from '@/lib/location';

type FormState = {
  title: string;
  locality: string;
  address: string;
  mapUrl: string;
  propertyType: string;
  priceLakh: string;
  bedrooms: string;
  bathrooms: string;
  areaSqft: string;
  description: string;
};
const initialForm: FormState = {
  title: '',
  locality: '',
  address: '',
  mapUrl: '',
  propertyType: 'Apartment',
  priceLakh: '',
  bedrooms: '2',
  bathrooms: '2',
  areaSqft: '',
  description: '',
};

type LocationResult = {
  latitude: number;
  longitude: number;
  displayName: string;
  nearby: NearbyLocation[];
  warning?: string;
};

const nearbyIcons = {
  School,
  College: GraduationCap,
  Hospital,
  Transit: TrainFront,
  Shopping: Building2,
  Park: MapPin,
};

export function SellerForm({ sellerName }: { sellerName: string }) {
  const [step, setStep] = useState(1);
  const [form, setForm] = useState(initialForm);
  const [file, setFile] = useState<File | null>(null);
  const [error, setError] = useState('');
  const [status, setStatus] = useState<'idle' | 'saving' | 'success'>('idle');
  const [location, setLocation] = useState<LocationResult | null>(null);
  const [mapCenter, setMapCenter] = useState<{
    latitude: number;
    longitude: number;
  } | null>(null);
  const [locationStatus, setLocationStatus] = useState<
    'idle' | 'loading' | 'confirmed' | 'adjusted'
  >('idle');
  const update = (key: keyof FormState, value: string) => {
    setForm((current) => ({ ...current, [key]: value }));
    if (key === 'address' || key === 'locality' || key === 'mapUrl') {
      setLocation(null);
      setMapCenter(null);
      setLocationStatus('idle');
    }
  };
  const preview = useMemo(
    () =>
      file ? URL.createObjectURL(file) : '/properties/interior-nallagandla.png',
    [file],
  );
  const stepOneValid =
    form.title.trim().length >= 4 &&
    form.locality &&
    (form.address.trim().length >= 8 || form.mapUrl.trim().length >= 12) &&
    form.propertyType &&
    location &&
    locationStatus === 'confirmed';
  const stepTwoValid =
    Number(form.priceLakh) > 0 &&
    Number(form.areaSqft) > 0 &&
    Number(form.bedrooms) > 0 &&
    Number(form.bathrooms) > 0 &&
    form.description.trim().length >= 40;
  const next = () => {
    if (step === 1 && !stepOneValid)
      return setError(
        'Complete the home details, then find and confirm its map location.',
      );
    if (step === 2 && !stepTwoValid)
      return setError(
        'Add valid home details and a description of at least 40 characters.',
      );
    setError('');
    setStep(Math.min(3, step + 1));
  };

  const resolveLocation = async (coordinates?: {
    latitude: number;
    longitude: number;
  }) => {
    if (!form.address.trim() && !form.mapUrl.trim()) {
      setError('Enter a complete address or paste a Google Maps link.');
      return;
    }
    setError('');
    setLocationStatus('loading');
    const response = await fetch('/api/location/resolve', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({
        address: form.address,
        locality: form.locality,
        mapUrl: form.mapUrl,
        ...coordinates,
      }),
    }).catch(() => null);
    const result = (await response?.json().catch(() => null)) as
      | (LocationResult & { error?: string })
      | null;
    if (!response?.ok || !result) {
      setError(
        result?.error ?? 'The location could not be checked. Try again.',
      );
      setLocationStatus('idle');
      return;
    }
    const confirmed = {
      latitude: result.latitude,
      longitude: result.longitude,
      displayName: result.displayName,
      nearby: result.nearby ?? [],
      warning: result.warning,
    };
    setLocation(confirmed);
    setMapCenter({
      latitude: confirmed.latitude,
      longitude: confirmed.longitude,
    });
    if (!form.address.trim() && confirmed.displayName)
      setForm((current) => ({
        ...current,
        address: confirmed.displayName.slice(0, 180),
      }));
    setLocationStatus('confirmed');
  };

  const submit = async (event: SyntheticEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (step < 3) {
      next();
      return;
    }
    if (!stepOneValid || !stepTwoValid) return;
    setStatus('saving');
    setError('');
    let imageUrl = '';
    if (file) {
      const upload = new FormData();
      upload.set('file', file);
      const response = await fetch('/api/uploads', {
        method: 'POST',
        body: upload,
      }).catch(() => null);
      if (!response?.ok) {
        const result = (await response?.json().catch(() => null)) as {
          error?: string;
        } | null;
        setError(result?.error ?? 'Photo upload failed.');
        setStatus('idle');
        return;
      }
      imageUrl = ((await response.json()) as { url: string }).url;
    }
    const response = await fetch('/api/listings', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({
        ...form,
        priceLakh: Number(form.priceLakh),
        bedrooms: Number(form.bedrooms),
        bathrooms: Number(form.bathrooms),
        areaSqft: Number(form.areaSqft),
        imageUrl,
        latitude: location?.latitude,
        longitude: location?.longitude,
        resolvedAddress: location?.displayName,
        nearby: location?.nearby ?? [],
      }),
    }).catch(() => null);
    if (!response?.ok) {
      const result = (await response?.json().catch(() => null)) as {
        error?: string;
      } | null;
      setError(result?.error ?? 'The listing could not be submitted.');
      setStatus('idle');
      return;
    }
    setStatus('success');
  };

  if (status === 'success')
    return (
      <section className="seller-success">
        <span>
          <Check />
        </span>
        <p className="eyebrow compact">LISTING PUBLISHED</p>
        <h1>Your property is live.</h1>
        <p>
          Buyers can now discover the listing in the owner-listed homes section.
        </p>
        <div>
          <ActionLink href="/dashboard" topLevel>
            Open seller dashboard
          </ActionLink>
          <ActionLink variant="outline" href="/">
            Browse homes
          </ActionLink>
        </div>
      </section>
    );

  return (
    <div className="seller-layout">
      <aside className="seller-aside">
        <p className="eyebrow">
          <Sparkles /> Seller workspace
        </p>
        <h1>List your property with confidence.</h1>
        <p>
          Clear details help buyers understand the home before they contact you.
        </p>
        <div className="seller-benefits">
          <span>
            <ShieldCheck />
            <b>Private drafts</b>
            <small>Nothing is public while you are preparing it.</small>
          </span>
          <span>
            <MapPin />
            <b>Location context</b>
            <small>Buyers see commute and nearby essentials.</small>
          </span>
          <span>
            <Building2 />
            <b>Better enquiries</b>
            <small>Complete listings attract more relevant buyers.</small>
          </span>
        </div>
        <div className="seller-name">
          Listing as <strong>{sellerName}</strong>
        </div>
      </aside>
      <form className="seller-form-card" onSubmit={submit}>
        <div className="step-head">
          <div>
            <p>STEP {step} OF 3</p>
            <h2>
              {step === 1
                ? 'Where is the home?'
                : step === 2
                  ? 'Tell buyers about it'
                  : 'Review your listing'}
            </h2>
          </div>
          <div className="step-dots">
            {[1, 2, 3].map((item) => (
              <span key={item} className={item <= step ? 'active' : ''} />
            ))}
          </div>
        </div>
        {step === 1 && (
          <div className="form-grid">
            <label className="full">
              Property title
              <Input
                value={form.title}
                onChange={(event) => update('title', event.target.value)}
                placeholder="For example: Sunlit 2BHK near Botanical Garden"
              />
            </label>
            <label>
              Locality
              <Select
                value={form.locality}
                onValueChange={(value) => update('locality', value ?? '')}
              >
                <SelectTrigger className="form-select">
                  <SelectValue placeholder="Choose locality" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Financial District">
                    Financial District
                  </SelectItem>
                  <SelectItem value="Kondapur">Kondapur</SelectItem>
                  <SelectItem value="Kokapet">Kokapet</SelectItem>
                  <SelectItem value="Nallagandla">Nallagandla</SelectItem>
                  <SelectItem value="Gachibowli">Gachibowli</SelectItem>
                </SelectContent>
              </Select>
            </label>
            <label>
              Property type
              <Select
                value={form.propertyType}
                onValueChange={(value) =>
                  update('propertyType', value ?? 'Apartment')
                }
              >
                <SelectTrigger className="form-select">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Apartment">Apartment</SelectItem>
                  <SelectItem value="Villa">Villa</SelectItem>
                  <SelectItem value="Independent House">
                    Independent house
                  </SelectItem>
                  <SelectItem value="Plot">Plot</SelectItem>
                </SelectContent>
              </Select>
            </label>
            <label className="full">
              Complete address
              <Input
                value={form.address}
                onChange={(event) => update('address', event.target.value)}
                placeholder="Building, road, landmark and PIN code"
              />
            </label>
            <label className="full map-link-field">
              Google Maps link{' '}
              <small>Optional if the address is complete</small>
              <Input
                type="url"
                value={form.mapUrl}
                onChange={(event) => update('mapUrl', event.target.value)}
                placeholder="https://maps.app.goo.gl/..."
              />
            </label>
            <div className="location-action full">
              <div>
                <MapPin />
                <span>
                  <strong>
                    {location
                      ? 'Property location confirmed'
                      : 'Confirm the exact location'}
                  </strong>
                  <small>
                    We use free OpenStreetMap data to find nearby essentials.
                  </small>
                </span>
              </div>
              <button
                type="button"
                className={buttonVariants({ variant: 'outline' })}
                disabled={locationStatus === 'loading'}
                onClick={() => void resolveLocation()}
              >
                {locationStatus === 'loading' ? (
                  <>
                    <LoaderCircle className="spin" /> Checking…
                  </>
                ) : location ? (
                  <>
                    <RefreshCw /> Check again
                  </>
                ) : (
                  <>
                    <MapPin /> Find location
                  </>
                )}
              </button>
            </div>
            {location && mapCenter && (
              <div className="location-confirmation full">
                <PinMap
                  centerLatitude={mapCenter.latitude}
                  centerLongitude={mapCenter.longitude}
                  latitude={location.latitude}
                  longitude={location.longitude}
                  onChange={(latitude, longitude) => {
                    setLocation((current) =>
                      current
                        ? { ...current, latitude, longitude, nearby: [] }
                        : current,
                    );
                    setLocationStatus('adjusted');
                  }}
                />
                <div className="confirmed-address">
                  <Check />
                  <span>
                    <strong>{location.displayName || form.address}</strong>
                    <small>
                      {location.latitude.toFixed(5)},{' '}
                      {location.longitude.toFixed(5)}
                    </small>
                  </span>
                  {locationStatus === 'adjusted' && (
                    <button
                      type="button"
                      className={buttonVariants({
                        variant: 'outline',
                        size: 'sm',
                      })}
                      onClick={() =>
                        void resolveLocation({
                          latitude: location.latitude,
                          longitude: location.longitude,
                        })
                      }
                    >
                      <RefreshCw /> Refresh nearby
                    </button>
                  )}
                </div>
                {location.nearby.length > 0 && (
                  <div className="seller-nearby">
                    {location.nearby.slice(0, 6).map((place) => {
                      const Icon = nearbyIcons[place.category];
                      return (
                        <span key={place.id}>
                          <Icon />
                          <b>{place.name}</b>
                          <small>{formatDistance(place.distanceKm)}</small>
                        </span>
                      );
                    })}
                  </div>
                )}
                {location.warning && (
                  <p className="location-warning">{location.warning}</p>
                )}
              </div>
            )}
          </div>
        )}
        {step === 2 && (
          <div className="form-grid">
            <label>
              Asking price
              <div className="money-input">
                <span>₹</span>
                <Input
                  type="number"
                  min="1"
                  value={form.priceLakh}
                  onChange={(event) => update('priceLakh', event.target.value)}
                  placeholder="85"
                />
                <b>lakh</b>
              </div>
            </label>
            <label>
              Built-up area
              <div className="money-input">
                <Input
                  type="number"
                  min="1"
                  value={form.areaSqft}
                  onChange={(event) => update('areaSqft', event.target.value)}
                  placeholder="1250"
                />
                <b>sq ft</b>
              </div>
            </label>
            <label>
              Bedrooms
              <Select
                value={form.bedrooms}
                onValueChange={(value) => update('bedrooms', value ?? '2')}
              >
                <SelectTrigger className="form-select">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {['1', '2', '3', '4', '5'].map((item) => (
                    <SelectItem value={item} key={item}>
                      {item} bedrooms
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </label>
            <label>
              Bathrooms
              <Select
                value={form.bathrooms}
                onValueChange={(value) => update('bathrooms', value ?? '2')}
              >
                <SelectTrigger className="form-select">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {['1', '2', '3', '4', '5'].map((item) => (
                    <SelectItem value={item} key={item}>
                      {item} bathrooms
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </label>
            <label className="full">
              Description
              <Textarea
                value={form.description}
                onChange={(event) => update('description', event.target.value)}
                placeholder="Describe the layout, natural light, condition, building amenities and what makes the location useful."
              />
            </label>
            <label className="photo-upload full">
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp"
                onChange={(event) => setFile(event.target.files?.[0] ?? null)}
              />
              <ImagePlus />
              <span>
                <strong>
                  {file ? file.name : 'Add a clear property photo'}
                </strong>
                <small>JPG, PNG or WebP, up to 8 MB</small>
              </span>
            </label>
          </div>
        )}
        {step === 3 && (
          <div className="listing-preview">
            <div className="preview-image">
              <Image
                src={preview}
                fill
                alt="Property listing preview"
                unoptimized={Boolean(file)}
              />
            </div>
            <div className="preview-copy">
              <p>
                <MapPin /> {form.locality}
              </p>
              <h3>{form.title}</h3>
              <strong>
                ₹{Number(form.priceLakh).toLocaleString('en-IN')} L
              </strong>
              <span>
                {form.bedrooms} BHK ·{' '}
                {Number(form.areaSqft).toLocaleString('en-IN')} sq ft ·{' '}
                {form.propertyType}
              </span>
              <small>{form.description}</small>
            </div>
            <div className="review-note">
              <ShieldCheck />
              <p>
                <strong>Location and nearby places saved</strong>
                {location?.nearby.length ?? 0} useful places will appear with
                this listing. You can manage it from your seller dashboard.
              </p>
            </div>
          </div>
        )}
        {error && <p className="form-error form-error-banner">{error}</p>}
        <div className="form-actions">
          {step > 1 ? (
            <button
              type="button"
              className={buttonVariants({ variant: 'outline' })}
              onClick={() => {
                setError('');
                setStep(step - 1);
              }}
            >
              <ArrowLeft /> Back
            </button>
          ) : (
            <span />
          )}{' '}
          {step < 3 ? (
            <button
              key="continue-listing"
              type="button"
              className={buttonVariants()}
              onClick={(event) => {
                event.preventDefault();
                next();
              }}
            >
              Continue <ArrowRight />
            </button>
          ) : (
            <button
              key="publish-listing"
              type="submit"
              className={buttonVariants()}
              disabled={status === 'saving'}
            >
              {status === 'saving' ? 'Submitting…' : 'Submit listing'}
            </button>
          )}
        </div>
      </form>
    </div>
  );
}
