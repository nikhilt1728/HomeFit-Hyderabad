'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Building2, Heart, Menu } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { ActionLink } from '@/components/action-link';
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from '@/components/ui/sheet';

const nav = [
  { href: '/', label: 'Explore' },
  { href: '/affordability', label: 'Affordability' },
  { href: '/compare', label: 'Compare' },
];

export function SiteHeader() {
  const pathname = usePathname();
  return (
    <header className="topbar">
      <Link href="/" className="brand" aria-label="HomeFit Hyderabad home">
        <span className="brand-mark">
          <Building2 />
        </span>
        <span>HomeFit</span>
        <span className="brand-city">HYD</span>
      </Link>
      <nav className="desktop-nav" aria-label="Main navigation">
        {nav.map((item) => (
          <Link
            key={item.href}
            className={pathname === item.href ? 'active' : ''}
            href={item.href}
          >
            {item.label}
          </Link>
        ))}
      </nav>
      <div className="header-actions">
        <ActionLink variant="ghost" className="saved-button" href="/saved">
          <Heart /> Saved
        </ActionLink>
        <ActionLink className="list-button" href="/sell" topLevel>
          List a property
        </ActionLink>
        <Sheet>
          <SheetTrigger
            render={
              <Button
                variant="ghost"
                size="icon"
                className="mobile-menu"
                aria-label="Open menu"
              />
            }
          >
            <Menu />
          </SheetTrigger>
          <SheetContent className="mobile-sheet">
            <SheetHeader>
              <SheetTitle>HomeFit</SheetTitle>
              <SheetDescription>Find your way around.</SheetDescription>
            </SheetHeader>
            <nav className="mobile-nav" aria-label="Mobile navigation">
              {[
                ...nav,
                { href: '/saved', label: 'Saved homes' },
                { href: '/sell', label: 'List a property' },
                { href: '/dashboard', label: 'Seller dashboard' },
              ].map((item) =>
                item.href === '/sell' || item.href === '/dashboard' ? (
                  <a key={item.href} href={item.href} target="_top">
                    {item.label}
                  </a>
                ) : (
                  <Link key={item.href} href={item.href}>
                    {item.label}
                  </Link>
                ),
              )}
            </nav>
          </SheetContent>
        </Sheet>
      </div>
    </header>
  );
}
