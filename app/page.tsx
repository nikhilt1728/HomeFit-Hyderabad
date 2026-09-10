'use client';

import { useEffect, useMemo, useState } from 'react';
import Image from 'next/image';
import {
  Bath,
  BedDouble,
  CarFront,
  ChevronDown,
  Heart,
  Hospital,
  MapPin,
  Navigation,
  Route,
  School,
  Search,
  SlidersHorizontal,
  Sparkles,
  TrainFront,
} from 'lucide-react';
import { Button, buttonVariants } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { SiteHeader } from '@/components/site-header';
import { SiteFooter } from '@/components/site-footer';
import { CommunityListings } from '@/components/community-listings';
import { useFavorites } from '@/hooks/use-favorites';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';

const properties = [
  {
    id: 1,
    title: 'Aparna Zenon',
    locality: 'Financial District',
    type: 'Apartment',
    price: 128,
    priceLabel: '₹1.28 Cr',
    emi: '₹78,640/mo',
    beds: 3,
    baths: 3,
    area: '1,735 sq ft',
    image: '/properties/apartment-financial-district.png',
    match: 92,
    commute: '24 min',
    metro: '11 min',
    hospital: '8 min',
    school: '6 min',
    marker: { left: '54%', top: '35%' },
  },
  {
    id: 2,
    title: 'Sunlit 2BHK Residence',
    locality: 'Nallagandla',
    type: 'Apartment',
    price: 84,
    priceLabel: '₹84 L',
    emi: '₹51,610/mo',
    beds: 2,
    baths: 2,
    area: '1,280 sq ft',
    image: '/properties/interior-nallagandla.png',
    match: 88,
    commute: '31 min',
    metro: '18 min',
    hospital: '9 min',
    school: '5 min',
    marker: { left: '28%', top: '58%' },
  },
  {
    id: 3,
    title: 'Verdant Courtyard Villa',
    locality: 'Kokapet',
    type: 'Villa',
    price: 245,
    priceLabel: '₹2.45 Cr',
    emi: '₹1,50,520/mo',
    beds: 4,
    baths: 4,
    area: '3,150 sq ft',
    image: '/properties/villa-kokapet.png',
    match: 76,
    commute: '27 min',
    metro: '22 min',
    hospital: '12 min',
    school: '8 min',
    marker: { left: '70%', top: '63%' },
  },
];

export default function Home() {
  const [query, setQuery] = useState('');
  const [type, setType] = useState('all');
  const [budget, setBudget] = useState('all');
  const [minBeds, setMinBeds] = useState(0);
  const [selected, setSelected] = useState(1);
  const [mapLayer, setMapLayer] = useState('Commute');
  const { ids: saved, toggle: toggleSaved } = useFavorites();

  const filtered = useMemo(() => {
    const normalized = query.toLowerCase().trim();
    return properties.filter((property) => {
      const matchesQuery =
        !normalized ||
        `${property.title} ${property.locality}`
          .toLowerCase()
          .includes(normalized);
      const matchesType =
        type === 'all' || property.type.toLowerCase() === type;
      const matchesBudget =
        budget === 'all' || property.price <= Number(budget);
      const matchesBeds = property.beds >= minBeds;
      return matchesQuery && matchesType && matchesBudget && matchesBeds;
    });
  }, [budget, minBeds, query, type]);

  useEffect(() => {
    const context = document.modelContext;
    if (!context?.registerTool) return;
    const lifecycle = new AbortController();
    const register = context.registerTool(
      {
        name: 'search_hyderabad_properties',
        title: 'Search Hyderabad properties',
        description:
          'Apply locality, property type, bedroom and budget filters to the visible HomeFit results.',
        inputSchema: {
          type: 'object',
          properties: {
            query: { type: 'string' },
            propertyType: {
              type: 'string',
              enum: ['all', 'apartment', 'villa'],
            },
            maxBudgetLakh: { type: 'number', minimum: 10, maximum: 1000 },
            minimumBedrooms: { type: 'integer', minimum: 0, maximum: 5 },
          },
          additionalProperties: false,
        },
        annotations: { readOnlyHint: false, untrustedContentHint: false },
        execute(input) {
          const value = input as {
            query?: unknown;
            propertyType?: unknown;
            maxBudgetLakh?: unknown;
            minimumBedrooms?: unknown;
          };
          if (value.query !== undefined && typeof value.query !== 'string')
            throw new Error('query must be text');
          if (
            value.propertyType !== undefined &&
            (typeof value.propertyType !== 'string' ||
              !['all', 'apartment', 'villa'].includes(value.propertyType))
          )
            throw new Error('propertyType must be all, apartment or villa');
          if (
            value.maxBudgetLakh !== undefined &&
            (typeof value.maxBudgetLakh !== 'number' ||
              !Number.isFinite(value.maxBudgetLakh) ||
              value.maxBudgetLakh < 10 ||
              value.maxBudgetLakh > 1000)
          )
            throw new Error('maxBudgetLakh must be between 10 and 1000');
          if (
            value.minimumBedrooms !== undefined &&
            (typeof value.minimumBedrooms !== 'number' ||
              !Number.isInteger(value.minimumBedrooms) ||
              value.minimumBedrooms < 0 ||
              value.minimumBedrooms > 5)
          )
            throw new Error('minimumBedrooms must be an integer from 0 to 5');
          const nextQuery =
            typeof value.query === 'string' ? value.query.slice(0, 80) : '';
          const nextType =
            typeof value.propertyType === 'string' &&
            ['all', 'apartment', 'villa'].includes(value.propertyType)
              ? value.propertyType
              : 'all';
          const nextBudget =
            typeof value.maxBudgetLakh === 'number' &&
            Number.isFinite(value.maxBudgetLakh)
              ? String(value.maxBudgetLakh)
              : 'all';
          const nextBeds =
            typeof value.minimumBedrooms === 'number'
              ? Math.max(0, Math.min(5, Math.floor(value.minimumBedrooms)))
              : 0;
          setQuery(nextQuery);
          setType(nextType);
          setBudget(nextBudget);
          setMinBeds(nextBeds);
          const matches = properties.filter(
            (property) =>
              (!nextQuery ||
                `${property.title} ${property.locality}`
                  .toLowerCase()
                  .includes(nextQuery.toLowerCase())) &&
              (nextType === 'all' ||
                property.type.toLowerCase() === nextType) &&
              (nextBudget === 'all' || property.price <= Number(nextBudget)) &&
              property.beds >= nextBeds,
          );
          return {
            resultCount: matches.length,
            propertyIds: matches.map((property) => property.id),
          };
        },
      },
      { signal: lifecycle.signal },
    );
    void Promise.resolve(register).catch(() => undefined);
    return () => lifecycle.abort();
  }, []);

  return (
    <main className="min-h-screen bg-background text-foreground">
      <SiteHeader />

      <section className="explore-shell" id="explore">
        <div className="intro-row" id="top">
          <div>
            <p className="eyebrow">
              <Sparkles /> Hyderabad homes, matched to your life
            </p>
            <h1>
              Find a home that fits
              <br />
              your money and your day.
            </h1>
          </div>
          <div className="intro-note">
            <Route />
            <span>
              <strong>Set your daily destination</strong>
              <br />
              See commute times on every home.
            </span>
          </div>
        </div>

        <form
          className="search-panel"
          onSubmit={(event) => {
            event.preventDefault();
            document
              .getElementById('property-results')
              ?.scrollIntoView({ behavior: 'smooth' });
          }}
        >
          <div className="search-field">
            <Search />
            <Input
              aria-label="Search locality or property"
              placeholder="Search Kondapur, Kokapet, Financial District..."
              value={query}
              onChange={(event) => setQuery(event.target.value)}
            />
          </div>
          <Select
            value={type}
            onValueChange={(value) => setType(value ?? 'all')}
          >
            <SelectTrigger className="filter-select" aria-label="Property type">
              <SelectValue placeholder="Property type" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All homes</SelectItem>
              <SelectItem value="apartment">Apartments</SelectItem>
              <SelectItem value="villa">Villas</SelectItem>
            </SelectContent>
          </Select>
          <Select
            value={budget}
            onValueChange={(value) => setBudget(value ?? 'all')}
          >
            <SelectTrigger
              className="filter-select"
              aria-label="Maximum budget"
            >
              <SelectValue placeholder="Budget" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Any budget</SelectItem>
              <SelectItem value="90">Under ₹90 L</SelectItem>
              <SelectItem value="150">Under ₹1.5 Cr</SelectItem>
              <SelectItem value="250">Under ₹2.5 Cr</SelectItem>
            </SelectContent>
          </Select>
          <button
            type="button"
            className={buttonVariants({
              variant: minBeds ? 'secondary' : 'outline',
              className: 'filters-button',
            })}
            onClick={() => setMinBeds(minBeds ? 0 : 3)}
          >
            <SlidersHorizontal /> {minBeds ? '3+ BHK' : 'Bedrooms'}
          </button>
          <button
            type="submit"
            className={buttonVariants({ className: 'search-button' })}
          >
            Search homes
          </button>
        </form>

        <div className="context-strip">
          <button type="button">
            <MapPin /> Near HITEC City <ChevronDown />
          </button>
          <span>•</span>
          <button type="button">
            <CarFront /> Up to 35 min commute <ChevronDown />
          </button>
          <span className="result-count">{filtered.length} homes match</span>
        </div>

        <div className="discovery-grid">
          <section
            className="results"
            id="property-results"
            aria-label="Property results"
          >
            <div className="section-heading">
              <div>
                <p className="eyebrow compact">BEST MATCHES</p>
                <h2>Homes chosen around you</h2>
              </div>
              <button type="button" className="sort-button">
                Sort: Best match <ChevronDown />
              </button>
            </div>

            <div className="property-list">
              {filtered.map((property) => (
                <article
                  className={`property-card ${selected === property.id ? 'selected' : ''}`}
                  key={property.id}
                >
                  <div className="property-image-wrap">
                    <Image
                      src={property.image}
                      alt={`${property.title} in ${property.locality}`}
                      fill
                      sizes="(max-width: 820px) 100vw, 280px"
                      className="property-image"
                    />
                    <span className="match-pill">{property.match}% match</span>
                    <button
                      type="button"
                      className={`heart-button ${saved.includes(String(property.id)) ? 'is-saved' : ''}`}
                      onClick={() => toggleSaved(String(property.id))}
                      aria-label={
                        saved.includes(String(property.id))
                          ? `Remove ${property.title} from saved`
                          : `Save ${property.title}`
                      }
                    >
                      <Heart
                        fill={
                          saved.includes(String(property.id))
                            ? 'currentColor'
                            : 'none'
                        }
                      />
                    </button>
                  </div>
                  <div className="property-body">
                    <div className="property-title-row">
                      <div>
                        <p className="locality">
                          <MapPin /> {property.locality}
                        </p>
                        <h3>{property.title}</h3>
                      </div>
                      <div className="price">
                        <strong>{property.priceLabel}</strong>
                        <span>{property.emi}</span>
                      </div>
                    </div>
                    <div className="home-specs">
                      <span>
                        <BedDouble /> {property.beds} Beds
                      </span>
                      <span>
                        <Bath /> {property.baths} Baths
                      </span>
                      <span>{property.area}</span>
                    </div>
                    <div
                      className="nearby-row"
                      aria-label="Nearby travel times"
                    >
                      <span>
                        <CarFront /> Office <b>{property.commute}</b>
                      </span>
                      <span>
                        <TrainFront /> Metro <b>{property.metro}</b>
                      </span>
                      <span>
                        <Hospital /> Hospital <b>{property.hospital}</b>
                      </span>
                      <span>
                        <School /> School <b>{property.school}</b>
                      </span>
                    </div>
                    <a className="card-link" href={`/property/${property.id}`}>
                      View home details <span>→</span>
                    </a>
                  </div>
                </article>
              ))}

              {filtered.length === 0 && (
                <div className="empty-results">
                  <Search />
                  <h3>No exact matches</h3>
                  <p>Try another locality or increase your budget.</p>
                  <Button
                    variant="outline"
                    onClick={() => {
                      setQuery('');
                      setBudget('all');
                      setType('all');
                      setMinBeds(0);
                    }}
                  >
                    Clear filters
                  </Button>
                </div>
              )}
            </div>
          </section>

          <aside className="map-panel" aria-label="Map of matching properties">
            <div className="map-toolbar">
              {[
                { label: 'Commute', Icon: Navigation },
                { label: 'Schools', Icon: School },
                { label: 'Hospitals', Icon: Hospital },
                { label: 'Metro', Icon: TrainFront },
              ].map(({ label, Icon }) => (
                <button
                  type="button"
                  key={label}
                  className={mapLayer === label ? 'active' : ''}
                  onClick={() => setMapLayer(label)}
                >
                  <Icon /> {label}
                </button>
              ))}
            </div>
            <div className="map-canvas">
              <div className="map-water" />
              <div className="road road-one" />
              <div className="road road-two" />
              <div className="road road-three" />
              <div className="map-label label-one">Financial District</div>
              <div className="map-label label-two">Nallagandla</div>
              <div className="map-label label-three">Kokapet</div>
              <div className="destination-pin">
                <Navigation /> <span>HITEC City</span>
              </div>
              {mapLayer !== 'Commute' && (
                <div className={`amenity-points ${mapLayer.toLowerCase()}`}>
                  <span style={{ left: '35%', top: '27%' }}>
                    {mapLayer === 'Schools'
                      ? 'S'
                      : mapLayer === 'Hospitals'
                        ? 'H'
                        : 'M'}
                  </span>
                  <span style={{ left: '64%', top: '50%' }}>
                    {mapLayer === 'Schools'
                      ? 'S'
                      : mapLayer === 'Hospitals'
                        ? 'H'
                        : 'M'}
                  </span>
                  <span style={{ left: '43%', top: '74%' }}>
                    {mapLayer === 'Schools'
                      ? 'S'
                      : mapLayer === 'Hospitals'
                        ? 'H'
                        : 'M'}
                  </span>
                </div>
              )}
              {filtered.map((property) => (
                <button
                  type="button"
                  key={property.id}
                  className={`price-marker ${selected === property.id ? 'selected' : ''}`}
                  style={property.marker}
                  onClick={() => setSelected(property.id)}
                  aria-label={`Select ${property.title}, ${property.priceLabel}`}
                >
                  {property.priceLabel}
                </button>
              ))}
              <div className="map-legend">
                <span /> Estimated 30-minute drive area
              </div>
            </div>
          </aside>
        </div>
        <CommunityListings />
      </section>
      <SiteFooter />
    </main>
  );
}
