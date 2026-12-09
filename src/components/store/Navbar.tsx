import { Suspense } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { CartBadge } from '@/components/cart/CartBadge';
import { Skeleton } from '@/components/ui/Skeleton';
import { getVerifiedSessionUser } from '@/lib/auth-helpers';
import { getCachedCatalogFacets } from '@/lib/storefront-cache';
import { HeaderSearch } from './HeaderSearch';
import { MobileMenu } from './MobileMenu';
import { MobileSearchTrigger } from './MobileSearchTrigger';
import { NavLinks } from './NavLinks';
import { UserMenu } from './UserMenu';
import { UtilityBar } from './UtilityBar';
import { WishlistHeaderLink } from './WishlistHeaderLink';

async function NavbarDesktopNav() {
  const facets = await getCachedCatalogFacets();
  return <NavLinks orientation="horizontal" categories={facets.categories} />;
}

async function NavbarAuthControls() {
  const [user, facets] = await Promise.all([
    getVerifiedSessionUser(),
    getCachedCatalogFacets(),
  ]);

  return (
    <>
      <UserMenu user={user} />
      <MobileMenu user={user} categories={facets.categories} />
    </>
  );
}

function NavLinksFallback() {
  return (
    <div className="flex items-center gap-2" aria-hidden="true">
      <Skeleton className="h-5 w-12" />
      <Skeleton className="h-5 w-20" />
      <Skeleton className="h-5 w-12" />
      <Skeleton className="h-5 w-14" />
    </div>
  );
}

function HeaderSearchFallback() {
  return (
    <>
      <div className="hidden sm:block sm:w-56 lg:w-40 xl:w-72" aria-hidden="true">
        <Skeleton className="h-9 w-full" />
      </div>
      <Skeleton className="h-9 w-9 sm:hidden" />
    </>
  );
}

function NavbarAuthFallback() {
  return (
    <>
      <div className="hidden items-center gap-2 lg:flex" aria-hidden="true">
        <Skeleton className="h-9 w-18" />
        <Skeleton className="h-9 w-20" />
      </div>
      <Skeleton className="h-9 w-9 lg:hidden" />
    </>
  );
}

export function Navbar() {
  return (
    <>
      <UtilityBar />
      <header className="sticky top-0 z-40 border-b border-border bg-background">
        <div className="relative mx-auto flex h-16 max-w-7xl items-center justify-between gap-3 px-4 sm:px-6 lg:px-8">
          <div className="flex shrink-0 items-center gap-3 xl:gap-5">
            <Link
              href="/"
              className="inline-flex shrink-0 items-center rounded-md focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
              aria-label="Bazaar Goods home"
            >
              <Image
                src="/images/logo.svg"
                alt="Bazaar Goods"
                width={132}
                height={26}
                priority
              />
            </Link>

            <div className="hidden lg:block">
              <Suspense fallback={<NavLinksFallback />}>
                <NavbarDesktopNav />
              </Suspense>
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-2">
            <Suspense fallback={<HeaderSearchFallback />}>
              <div className="hidden sm:block sm:w-56 lg:w-40 xl:w-72">
                <HeaderSearch />
              </div>
              <MobileSearchTrigger />
            </Suspense>

            <WishlistHeaderLink />
            <CartBadge />

            <Suspense fallback={<NavbarAuthFallback />}>
              <NavbarAuthControls />
            </Suspense>
          </div>
        </div>
      </header>
    </>
  );
}
