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
  topLevel = false,
}: {
  href: string;
  children: ReactNode;
  className?: string;
  topLevel?: boolean;
} & VariantProps<typeof buttonVariants>) {
  const styles = cn(buttonVariants({ variant, size }), className);
  if (topLevel) {
    return (
      <a href={href} target="_top" className={styles}>
        {children}
      </a>
    );
  }
  return (
    <Link href={href} className={styles}>
      {children}
    </Link>
  );
}

export function TopLevelLink({
  href,
  children,
  className,
}: {
  href: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    <a href={href} target="_top" className={className}>
      {children}
    </a>
  );
}
