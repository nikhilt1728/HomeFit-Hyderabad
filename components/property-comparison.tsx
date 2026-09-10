'use client';

import { useState } from 'react';
import Image from 'next/image';
import {
  Bath,
  BedDouble,
  Building2,
  CarFront,
  Check,
  Hospital,
  MapPin,
  School,
  Sparkles,
  TrainFront,
  X,
} from 'lucide-react';
import { properties } from '@/lib/property-data';
import { inr, monthlyEmi } from '@/lib/finance';
import { Checkbox } from '@/components/ui/checkbox';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { ActionLink } from '@/components/action-link';

export function PropertyComparison({
  initialIds = [1, 2],
}: {
  initialIds?: number[];
}) {
  const [ids, setIds] = useState<number[]>(
    initialIds
      .filter((id) => properties.some((property) => property.id === id))
      .slice(0, 3),
  );
  const selected = properties.filter((property) => ids.includes(property.id));
  const toggle = (id: number) =>
    setIds((current) =>
      current.includes(id)
        ? current.filter((item) => item !== id)
        : current.length < 3
          ? [...current, id]
          : current,
    );
  const values = [
    {
      label: 'Price',
      icon: null,
      render: (id: number) =>
        properties.find((p) => p.id === id)?.priceLabel ?? '—',
    },
    {
      label: 'Estimated EMI',
      icon: null,
      render: (id: number) => {
        const p = properties.find((item) => item.id === id);
        return p
          ? inr.format(monthlyEmi(p.price * 100000 * 0.8, 8.25, 20))
          : '—';
      },
    },
    {
      label: 'Configuration',
      icon: BedDouble,
      render: (id: number) => {
        const p = properties.find((item) => item.id === id);
        return p ? `${p.bedrooms} BHK · ${p.bathrooms} baths` : '—';
      },
    },
    {
      label: 'Built-up area',
      icon: Building2,
      render: (id: number) => {
        const p = properties.find((item) => item.id === id);
        return p ? `${p.area.toLocaleString('en-IN')} sq ft` : '—';
      },
    },
    {
      label: 'Price / sq ft',
      icon: null,
      render: (id: number) => {
        const p = properties.find((item) => item.id === id);
        return p ? inr.format((p.price * 100000) / p.area) : '—';
      },
    },
    {
      label: 'Office commute',
      icon: CarFront,
      render: (id: number) =>
        `${properties.find((p) => p.id === id)?.commute ?? '—'} min`,
    },
    {
      label: 'Nearest Metro',
      icon: TrainFront,
      render: (id: number) =>
        `${properties.find((p) => p.id === id)?.metro ?? '—'} min`,
    },
    {
      label: 'Hospital',
      icon: Hospital,
      render: (id: number) =>
        `${properties.find((p) => p.id === id)?.hospital ?? '—'} min`,
    },
    {
      label: 'School',
      icon: School,
      render: (id: number) =>
        `${properties.find((p) => p.id === id)?.school ?? '—'} min`,
    },
    {
      label: 'Match score',
      icon: Sparkles,
      render: (id: number) =>
        `${properties.find((p) => p.id === id)?.match ?? '—'}%`,
    },
  ];

  const best = selected.reduce(
    (current, property) =>
      !current || property.match > current.match ? property : current,
    selected[0],
  );
  return (
    <div className="compare-wrap">
      <div className="compare-intro">
        <div>
          <p className="eyebrow">
            <Sparkles /> One decision, all the trade-offs
          </p>
          <h1>Compare homes clearly.</h1>
          <p>See monthly cost, commute and nearby essentials side by side.</p>
        </div>
        {best && (
          <div className="recommendation">
            <span>
              <Check />
            </span>
            <div>
              <p>Best overall match</p>
              <strong>{best.title}</strong>
              <small>
                {best.match}% match based on affordability and daily travel.
              </small>
            </div>
          </div>
        )}
      </div>

      <section className="compare-picker" aria-label="Choose homes to compare">
        {properties.map((property) => (
          <label
            className={`compare-option ${ids.includes(property.id) ? 'selected' : ''}`}
            key={property.id}
          >
            <Checkbox
              checked={ids.includes(property.id)}
              onCheckedChange={() => toggle(property.id)}
              disabled={!ids.includes(property.id) && ids.length >= 3}
            />
            <div className="compare-thumb">
              <Image src={property.image} fill alt="" sizes="80px" />
            </div>
            <span>
              <strong>{property.title}</strong>
              <small>
                <MapPin /> {property.locality} · {property.priceLabel}
              </small>
            </span>
          </label>
        ))}
        <p>Select up to three homes.</p>
      </section>

      {selected.length > 0 ? (
        <section className="comparison-table-card">
          <Table className="comparison-table">
            <TableHeader>
              <TableRow>
                <TableHead>Compare</TableHead>
                {selected.map((property) => (
                  <TableHead key={property.id}>
                    <div className="table-property">
                      <Image
                        src={property.image}
                        width={250}
                        height={150}
                        alt=""
                      />
                      <span>
                        {property.title}
                        <small>{property.locality}</small>
                      </span>
                      <button
                        aria-label={`Remove ${property.title}`}
                        onClick={() => toggle(property.id)}
                      >
                        <X />
                      </button>
                    </div>
                  </TableHead>
                ))}
              </TableRow>
            </TableHeader>
            <TableBody>
              {values.map((row) => {
                const Icon = row.icon;
                return (
                  <TableRow key={row.label}>
                    <TableCell>
                      <span className="row-label">
                        {Icon && <Icon />}
                        {row.label}
                      </span>
                    </TableCell>
                    {selected.map((property) => (
                      <TableCell key={property.id}>
                        {row.render(property.id)}
                      </TableCell>
                    ))}
                  </TableRow>
                );
              })}
              <TableRow>
                <TableCell />
                <>
                  {selected.map((property) => (
                    <TableCell key={property.id}>
                      <ActionLink
                        className="primary-wide"
                        href={`/property/${property.id}`}
                      >
                        View home
                      </ActionLink>
                    </TableCell>
                  ))}
                </>
              </TableRow>
            </TableBody>
          </Table>
        </section>
      ) : (
        <div className="empty-results compare-empty">
          <Bath />
          <h3>Choose a home to begin</h3>
          <p>Select one or more homes above.</p>
        </div>
      )}
    </div>
  );
}
