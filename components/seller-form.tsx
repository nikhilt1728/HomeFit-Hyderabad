'use client';

import { type SyntheticEvent, useMemo, useState } from 'react';
import Image from 'next/image';
import {
  ArrowLeft,
  ArrowRight,
  Building2,
  Check,
  ImagePlus,
  MapPin,
  ShieldCheck,
  Sparkles,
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

type FormState = {
  title: string;
  locality: string;
  address: string;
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
  propertyType: 'Apartment',
  priceLakh: '',
  bedrooms: '2',
  bathrooms: '2',
  areaSqft: '',
  description: '',
};

export function SellerForm({ sellerName }: { sellerName: string }) {
  const [step, setStep] = useState(1);
  const [form, setForm] = useState(initialForm);
  const [file, setFile] = useState<File | null>(null);
  const [error, setError] = useState('');
  const [status, setStatus] = useState<'idle' | 'saving' | 'success'>('idle');
  const update = (key: keyof FormState, value: string) =>
    setForm((current) => ({ ...current, [key]: value }));
  const preview = useMemo(
    () =>
      file ? URL.createObjectURL(file) : '/properties/interior-nallagandla.png',
    [file],
  );
  const stepOneValid =
    form.title.trim().length >= 4 &&
    form.locality &&
    form.address.trim().length >= 8 &&
    form.propertyType;
  const stepTwoValid =
    Number(form.priceLakh) > 0 &&
    Number(form.areaSqft) > 0 &&
    Number(form.bedrooms) > 0 &&
    Number(form.bathrooms) > 0 &&
    form.description.trim().length >= 40;
  const next = () => {
    if (step === 1 && !stepOneValid)
      return setError('Complete the property name, location and address.');
    if (step === 2 && !stepTwoValid)
      return setError(
        'Add valid home details and a description of at least 40 characters.',
      );
    setError('');
    setStep(Math.min(3, step + 1));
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
            <div className="address-preview full">
              <MapPin />
              <div>
                <strong>Pin confirmation comes next</strong>
                <p>
                  We will use this address to prepare the route and nearby-place
                  view.
                </p>
              </div>
            </div>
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
                <strong>Publish instantly</strong>You can edit or manage the
                listing from your seller dashboard.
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
