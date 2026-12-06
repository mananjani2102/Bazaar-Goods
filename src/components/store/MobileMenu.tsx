'use client';

import * as React from 'react';
import { createPortal } from 'react-dom';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  ChevronDown,
  Heart,
  LogOut,
  Menu,
  Package,
  ShieldCheck,
  ShoppingBag,
  User,
  UserPlus,
  X,
} from 'lucide-react';
import { logoutAction } from '@/actions/auth.actions';
import { emitAuthLogout } from '@/components/auth/AuthSessionProvider';
import { Badge } from '@/components/ui/Badge';
import type { SessionUser } from '@/lib/auth-helpers';
import { clearLocalCartOnLogout } from '@/lib/cart-sync';
import { cn } from '@/lib/cn';
import type { CatalogCategoryFacet } from '@/lib/services/product.service';
import { toCategorySlug } from '@/lib/slug';
import { useCartStore } from '@/lib/stores/cart.store';
import { useWishlistStore } from '@/lib/stores/wishlist.store';
import { HeaderSearch } from './HeaderSearch';

export interface MobileMenuProps {
  user?: SessionUser | null;
  categories?: CatalogCategoryFacet[];
}

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'BG';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

interface MobileDrawerProps {
  user: SessionUser | null;
  categories: CatalogCategoryFacet[];
  panelId: string;
  onClose: () => void;
}

function MobileMenuDrawer({
  user,
  categories,
  panelId,
  onClose,
}: MobileDrawerProps) {
  const pathname = usePathname();
  const drawerRef = React.useRef<HTMLDivElement>(null);
  const closeButtonRef = React.useRef<HTMLButtonElement>(null);
  const [expandedCategories, setExpandedCategories] = React.useState<
    Record<string, boolean>
  >({});
  const [isLoggingOut, startLogoutTransition] = React.useTransition();

  const cartItems = useCartStore((state) => state.items);
  const cartHydrated = useCartStore((state) => state.hasHydrated);
  const cartCount = cartHydrated
    ? cartItems.reduce((sum, item) => sum + item.quantity, 0)
    : 0;

  const wishlistIds = useWishlistStore((state) => state.productIds);
  const wishlistHydrated = useWishlistStore((state) => state.hasHydrated);
  const wishlistCount = wishlistHydrated ? wishlistIds.length : 0;

  React.useEffect(() => {
    const previouslyFocused =
      document.activeElement instanceof HTMLElement
        ? document.activeElement
        : null;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    closeButtonRef.current?.focus();

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        event.preventDefault();
        onClose();
        return;
      }

      if (event.key === 'Tab' && drawerRef.current) {
        const focusable = drawerRef.current.querySelectorAll<HTMLElement>(
          'a[href], button:not([disabled]), input:not([disabled]), [tabindex]:not([tabindex="-1"])'
        );
        if (focusable.length === 0) return;

        const first = focusable[0];
        const last = focusable[focusable.length - 1];

        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault();
          last.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault();
          first.focus();
        }
      }
    }

    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener('keydown', handleKeyDown);
      previouslyFocused?.focus();
    };
  }, [onClose]);

  function toggleCategory(name: string) {
    setExpandedCategories((prev) => ({
      ...prev,
      [name]: !prev[name],
    }));
  }

  function handleLogout() {
    clearLocalCartOnLogout();
    emitAuthLogout();
    onClose();
    startLogoutTransition(async () => {
      await logoutAction('/');
    });
  }

  const mainLinks = [
    { label: 'Shop', href: '/products' },
    { label: 'About', href: '/about' },
    { label: 'Contact', href: '/contact' },
  ];

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-[#151513]/45 transition-opacity duration-200 lg:hidden"
      onClick={(event) => {
        if (event.target === event.currentTarget) {
          onClose();
        }
      }}
    >
      <div
        id={panelId}
        ref={drawerRef}
        role="dialog"
        aria-modal="true"
        aria-label="Mobile navigation menu"
        className="flex h-full w-full max-w-sm flex-col border-l border-border bg-background shadow-[var(--shadow-popover)]"
      >
        <div className="flex items-center justify-between border-b border-border px-5 py-4">
          <span className="text-sm font-semibold tracking-tight text-foreground">
            Menu
          </span>
          <button
            ref={closeButtonRef}
            type="button"
            onClick={onClose}
            aria-label="Close navigation menu"
            className="inline-flex h-8 w-8 items-center justify-center rounded-md text-secondary transition-colors duration-150 hover:bg-surface hover:text-foreground"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <div className="flex-1 space-y-5 overflow-y-auto px-5 py-4">
          <HeaderSearch onNavigate={onClose} />

          <nav aria-label="Main pages" className="space-y-1">
            <p className="px-2 pb-1 text-[11px] font-semibold uppercase tracking-[0.08em] text-subtle-text">
              Explore
            </p>
            {mainLinks.map((item) => {
              const isActive =
                pathname === item.href || pathname.startsWith(`${item.href}/`);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={onClose}
                  aria-current={isActive ? 'page' : undefined}
                  className={cn(
                    'flex items-center rounded-md px-3 py-2 text-sm transition-colors duration-150',
                    isActive
                      ? 'bg-accent-subtle font-semibold text-accent'
                      : 'font-medium text-foreground hover:bg-surface'
                  )}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>

          <div className="border-t border-border pt-4">
            <div className="mb-2 flex items-center justify-between px-2">
              <p className="text-[11px] font-semibold uppercase tracking-[0.08em] text-subtle-text">
                Categories
              </p>
              <Link
                href="/categories"
                onClick={onClose}
                className="text-xs font-medium text-accent hover:underline"
              >
                View all
              </Link>
            </div>

            {categories.length === 0 ? (
              <Link
                href="/categories"
                onClick={onClose}
                className="block rounded-md px-3 py-2 text-sm font-medium text-foreground hover:bg-surface"
              >
                All Categories
              </Link>
            ) : (
              <ul className="space-y-1">
                {categories.map((category) => {
                  const isExpanded = Boolean(expandedCategories[category.name]);
                  const catSlug = toCategorySlug(category.name);

                  return (
                    <li
                      key={category.name}
                      className="rounded-md border border-border bg-canvas"
                    >
                      <button
                        type="button"
                        onClick={() => toggleCategory(category.name)}
                        aria-expanded={isExpanded}
                        className="flex w-full items-center justify-between gap-2 px-3 py-2 text-left text-sm font-medium text-foreground transition-colors duration-150 hover:bg-surface"
                      >
                        <span className="truncate">{category.name}</span>
                        <span className="flex shrink-0 items-center gap-2">
                          <span className="text-xs text-subtle-text tabular-nums">
                            {category.count}
                          </span>
                          <ChevronDown
                            className={cn(
                              'h-4 w-4 text-subtle-text transition-transform duration-150',
                              isExpanded ? 'rotate-180 text-foreground' : undefined
                            )}
                            aria-hidden="true"
                          />
                        </span>
                      </button>

                      {isExpanded ? (
                        <ul className="space-y-0.5 border-t border-border bg-background px-2 py-2">
                          <li>
                            <Link
                              href={`/categories/${catSlug}`}
                              onClick={onClose}
                              className="flex items-center justify-between rounded-md px-2.5 py-1.5 text-xs font-semibold text-accent hover:bg-accent-subtle"
                            >
                              <span>All {category.name}</span>
                              <span className="tabular-nums">
                                {category.count}
                              </span>
                            </Link>
                          </li>
                          {category.subCategories.map((sub) => (
                            <li key={`${category.name}-${sub.name}`}>
                              <Link
                                href={`/categories/${catSlug}/${toCategorySlug(sub.name)}`}
                                onClick={onClose}
                                className="flex items-center justify-between rounded-md px-2.5 py-1.5 text-xs text-secondary transition-colors duration-150 hover:bg-surface hover:text-foreground"
                              >
                                <span className="truncate">{sub.name}</span>
                                <span className="shrink-0 text-[11px] text-subtle-text tabular-nums">
                                  {sub.count}
                                </span>
                              </Link>
                            </li>
                          ))}
                        </ul>
                      ) : null}
                    </li>
                  );
                })}
              </ul>
            )}
          </div>

          <div className="space-y-1 border-t border-border pt-4">
            <p className="px-2 pb-1 text-[11px] font-semibold uppercase tracking-[0.08em] text-subtle-text">
              Shopping
            </p>
            <Link
              href="/cart"
              onClick={onClose}
              className="flex items-center gap-2.5 rounded-md px-3 py-2 text-sm font-medium text-foreground transition-colors duration-150 hover:bg-surface"
            >
              <ShoppingBag
                className="h-4 w-4 text-secondary"
                aria-hidden="true"
              />
              <span>Cart</span>
              {cartHydrated ? (
                <span className="ml-auto inline-flex h-5 min-w-5 items-center justify-center rounded-md bg-muted px-1.5 text-xs font-semibold text-foreground tabular-nums">
                  {cartCount}
                </span>
              ) : null}
            </Link>

            <Link
              href="/wishlist"
              onClick={onClose}
              className="flex items-center gap-2.5 rounded-md px-3 py-2 text-sm font-medium text-foreground transition-colors duration-150 hover:bg-surface"
            >
              <Heart className="h-4 w-4 text-secondary" aria-hidden="true" />
              <span>Wishlist</span>
              {wishlistHydrated ? (
                <span className="ml-auto inline-flex h-5 min-w-5 items-center justify-center rounded-md bg-muted px-1.5 text-xs font-semibold text-foreground tabular-nums">
                  {wishlistCount}
                </span>
              ) : null}
            </Link>
          </div>

          <div className="space-y-1 border-t border-border pt-4">
            <p className="px-2 pb-1 text-[11px] font-semibold uppercase tracking-[0.08em] text-subtle-text">
              Account
            </p>
            {user ? (
              <>
                <div className="mb-2 flex items-center gap-2.5 rounded-md border border-border bg-canvas px-3 py-2.5">
                  <span
                    aria-hidden="true"
                    className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md border border-brand-border bg-brand-subtle text-xs font-semibold text-brand"
                  >
                    {getInitials(user.name)}
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-1.5">
                      <p className="truncate text-xs font-semibold text-foreground">
                        {user.name}
                      </p>
                      {user.role === 'ADMIN' ? (
                        <Badge variant="accent" size="sm">
                          Admin
                        </Badge>
                      ) : null}
                    </div>
                    <p className="truncate text-xs text-subtle-text">
                      {user.email}
                    </p>
                  </div>
                </div>

                <Link
                  href="/orders"
                  onClick={onClose}
                  className="flex items-center gap-2.5 rounded-md px-3 py-2 text-sm font-medium text-foreground transition-colors duration-150 hover:bg-surface"
                >
                  <Package
                    className="h-4 w-4 text-secondary"
                    aria-hidden="true"
                  />
                  <span>My Orders</span>
                </Link>
                <Link
                  href="/account"
                  onClick={onClose}
                  className="flex items-center gap-2.5 rounded-md px-3 py-2 text-sm font-medium text-foreground transition-colors duration-150 hover:bg-surface"
                >
                  <User
                    className="h-4 w-4 text-secondary"
                    aria-hidden="true"
                  />
                  <span>Profile</span>
                </Link>
                {user.role === 'ADMIN' ? (
                  <Link
                    href="/admin"
                    onClick={onClose}
                    className="flex items-center gap-2.5 rounded-md px-3 py-2 text-sm font-medium text-accent transition-colors duration-150 hover:bg-accent-subtle"
                  >
                    <ShieldCheck className="h-4 w-4" aria-hidden="true" />
                    <span>Admin Panel</span>
                  </Link>
                ) : null}
                <button
                  type="button"
                  onClick={handleLogout}
                  disabled={isLoggingOut}
                  className="flex w-full items-center gap-2.5 rounded-md px-3 py-2 text-left text-sm font-medium text-[#9B2226] transition-colors duration-150 hover:bg-[#FCEEEE] disabled:cursor-not-allowed disabled:opacity-50"
                >
                  <LogOut className="h-4 w-4" aria-hidden="true" />
                  <span>{isLoggingOut ? 'Signing out...' : 'Log out'}</span>
                </button>
              </>
            ) : (
              <div className="grid grid-cols-2 gap-2 pt-1">
                <Link
                  href="/login"
                  onClick={onClose}
                  className="inline-flex h-10 items-center justify-center gap-1.5 rounded-md border border-border-strong bg-background px-3 text-sm font-medium text-foreground transition-colors duration-150 hover:bg-surface"
                >
                  <User className="h-4 w-4 text-secondary" aria-hidden="true" />
                  <span>Log in</span>
                </Link>
                <Link
                  href="/register"
                  onClick={onClose}
                  className="inline-flex h-10 items-center justify-center gap-1.5 rounded-md bg-accent px-3 text-sm font-medium text-accent-foreground transition-colors duration-150 hover:bg-accent-hover"
                >
                  <UserPlus className="h-4 w-4" aria-hidden="true" />
                  <span>Register</span>
                </Link>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export function MobileMenu({
  user = null,
  categories = [],
}: MobileMenuProps) {
  const pathname = usePathname();
  const [openPathname, setOpenPathname] = React.useState<string | null>(null);
  const open = openPathname === pathname;
  const panelId = React.useId();

  function closeMenu() {
    setOpenPathname(null);
  }

  return (
    <div className="lg:hidden">
      <button
        type="button"
        onClick={() =>
          setOpenPathname((prev) => (prev === pathname ? null : pathname))
        }
        aria-expanded={open}
        aria-controls={panelId}
        aria-label={open ? 'Close navigation menu' : 'Open navigation menu'}
        className="inline-flex h-9 w-9 items-center justify-center rounded-md border border-border bg-background text-foreground transition-colors duration-150 hover:bg-surface"
      >
        {open ? (
          <X className="h-4 w-4" aria-hidden="true" />
        ) : (
          <Menu className="h-4 w-4" aria-hidden="true" />
        )}
      </button>

      {open && typeof document !== 'undefined'
        ? createPortal(
            <MobileMenuDrawer
              user={user}
              categories={categories}
              panelId={panelId}
              onClose={closeMenu}
            />,
            document.body
          )
        : null}
    </div>
  );
}
