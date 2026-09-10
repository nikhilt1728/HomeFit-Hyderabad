import Link from 'next/link';
import type { ReactNode } from 'react';
import type { VariantProps } from 'class-variance-authority';
import { buttonVariants } from '@/components/ui/button';
import { cn } from '@/lib/utils';

export function ActionLink({
  href,
  children,
  className,
  variant = 'default',
  size = 'default',
}: { href: string; children: ReactNode; className?: string } & VariantProps<
  typeof buttonVariants
>) {
  return (
    <Link
      href={href}
      className={cn(buttonVariants({ variant, size }), className)}
    >
      {children}
    </Link>
  );
}
