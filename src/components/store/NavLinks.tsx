'use client';

import * as React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { ArrowRight, ChevronDown } from 'lucide-react';
import { cn } from '@/lib/cn';
import type { CatalogCategoryFacet } from '@/lib/services/product.service';
import { toCategorySlug } from '@/lib/slug';

export interface NavItem {
  label: string;
  href: string;
}

export const STORE_NAV_ITEMS: NavItem[] = [
  { label: 'Shop', href: '/products' },
  { label: 'Categories', href: '/categories' },
  { label: 'About', href: '/about' },
  { label: 'Contact', href: '/contact' },
];

export interface NavLinksProps {
  categories?: CatalogCategoryFacet[];
  orientation?: 'horizontal' | 'vertical';
  onNavigate?: () => void;
  className?: string;
}

export function NavLinks({
  categories = [],
  orientation = 'horizontal',
  onNavigate,
  className,
}: NavLinksProps) {
  const pathname = usePathname();
  const [megaOpenPathname, setMegaOpenPathname] = React.useState<string | null>(
    null
  );
  const isMegaOpen = megaOpenPathname === pathname;

  const megaWrapperRef = React.useRef<HTMLDivElement>(null);
  const triggerRef = React.useRef<HTMLButtonElement>(null);
  const closeTimerRef = React.useRef<number | null>(null);
  const openSourceRef = React.useRef<'hover' | 'click' | null>(null);
  const hoverOpenedAtRef = React.useRef<number>(0);

  const megaPanelId = React.useId();

  const clearCloseTimer = React.useCallback(() => {
    if (closeTimerRef.current !== null) {
      window.clearTimeout(closeTimerRef.current);
      closeTimerRef.current = null;
    }
  }, []);

  const closeMegaMenu = React.useCallback(() => {
    clearCloseTimer();
    openSourceRef.current = null;
    setMegaOpenPathname(null);
  }, [clearCloseTimer]);

  React.useEffect(() => {
    return () => {
      clearCloseTimer();
    };
  }, [clearCloseTimer]);

  React.useEffect(() => {
    if (!isMegaOpen) return;

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        closeMegaMenu();
        triggerRef.current?.focus();
      }
    }

    function handleClickOutside(event: MouseEvent) {
      if (
        megaWrapperRef.current &&
        event.target instanceof Node &&
        !megaWrapperRef.current.contains(event.target)
      ) {
        closeMegaMenu();
      }
    }

    document.addEventListener('keydown', handleKeyDown);
    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [closeMegaMenu, isMegaOpen]);

  function handleMouseEnter() {
    clearCloseTimer();
    if (!isMegaOpen) {
      openSourceRef.current = 'hover';
      hoverOpenedAtRef.current = Date.now();
      setMegaOpenPathname(pathname);
    }
  }

  function handleMouseLeave() {
    clearCloseTimer();
    closeTimerRef.current = window.setTimeout(() => {
      openSourceRef.current = null;
      setMegaOpenPathname(null);
    }, 120);
  }

  function handleTriggerClick() {
    clearCloseTimer();
    if (!isMegaOpen) {
      openSourceRef.current = 'click';
      setMegaOpenPathname(pathname);
      return;
    }

    if (
      openSourceRef.current === 'hover' &&
      Date.now() - hoverOpenedAtRef.current < 400
    ) {
      openSourceRef.current = 'click';
      return;
    }

    closeMegaMenu();
  }

  if (orientation === 'vertical') {
    return (
      <nav
        aria-label="Primary navigation"
        className={cn('flex flex-col gap-1', className)}
      >
        {STORE_NAV_ITEMS.map((item) => {
          const isActive =
            pathname === item.href || pathname.startsWith(`${item.href}/`);

          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={onNavigate}
              aria-current={isActive ? 'page' : undefined}
              className={cn(
                'rounded-md px-3 py-2 text-sm transition-colors duration-150',
                isActive
                  ? 'bg-accent-subtle font-semibold text-accent'
                  : 'font-medium text-secondary hover:bg-surface hover:text-foreground'
              )}
            >
              {item.label}
            </Link>
          );
        })}
      </nav>
    );
  }

  const categoriesActive =
    pathname === '/categories' || pathname.startsWith('/categories/');

  return (
    <nav
      aria-label="Primary navigation"
      className={cn('flex items-center gap-1', className)}
    >
      <Link
        href="/products"
        onClick={() => {
          closeMegaMenu();
          onNavigate?.();
        }}
        aria-current={
          pathname === '/products' || pathname.startsWith('/products/')
            ? 'page'
            : undefined
        }
        className={cn(
          'relative inline-flex h-16 items-center px-2 text-sm whitespace-nowrap transition-colors duration-150 xl:px-3',
          pathname === '/products' || pathname.startsWith('/products/')
            ? 'font-semibold text-foreground'
            : 'font-medium text-secondary hover:text-foreground'
        )}
      >
        <span>Shop</span>
        {pathname === '/products' || pathname.startsWith('/products/') ? (
          <span
            aria-hidden="true"
            className="absolute inset-x-2 bottom-0 h-[2px] bg-accent xl:inset-x-3"
          />
        ) : null}
      </Link>

      <div
        ref={megaWrapperRef}
        onMouseEnter={handleMouseEnter}
        onMouseLeave={handleMouseLeave}
      >
        <button
          ref={triggerRef}
          type="button"
          onClick={handleTriggerClick}
          aria-expanded={isMegaOpen}
          aria-controls={megaPanelId}
          aria-haspopup="true"
          className={cn(
            'relative inline-flex h-16 items-center gap-1 px-2 text-sm whitespace-nowrap transition-colors duration-150 xl:px-3',
            categoriesActive || isMegaOpen
              ? 'font-semibold text-foreground'
              : 'font-medium text-secondary hover:text-foreground'
          )}
        >
          <span>Categories</span>
          <ChevronDown
            className={cn(
              'h-3.5 w-3.5 text-subtle-text transition-transform duration-150',
              isMegaOpen ? 'rotate-180 text-foreground' : undefined
            )}
            aria-hidden="true"
          />
          {categoriesActive ? (
            <span
              aria-hidden="true"
              className="absolute inset-x-2 bottom-0 h-[2px] bg-accent xl:inset-x-3"
            />
          ) : null}
        </button>

        {isMegaOpen ? (
          <div
            id={megaPanelId}
            role="region"
            aria-label="Product categories"
            className="absolute left-4 right-4 top-full z-50 pt-1.5 sm:left-6 sm:right-6 lg:left-8 lg:right-8"
          >
            <div className="overflow-hidden rounded-lg border border-border bg-background shadow-[var(--shadow-popover)]">
              {categories.length === 0 ? (
                <div className="flex items-center justify-between gap-4 p-6">
                  <p className="text-sm text-secondary">
                    Explore our catalog by department.
                  </p>
                  <Link
                    href="/categories"
                    onClick={() => {
                      closeMegaMenu();
                      onNavigate?.();
                    }}
                    className="inline-flex items-center gap-1.5 text-sm font-semibold text-accent hover:underline"
                  >
                    <span>Browse categories</span>
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </Link>
                </div>
              ) : (
                <div className="grid grid-cols-2 gap-6 p-6 lg:grid-cols-4">
                  {categories.map((category) => {
                    const catSlug = toCategorySlug(category.name);
                    return (
                      <div key={category.name} className="min-w-0 space-y-2.5">
                        <div className="flex items-baseline justify-between gap-2 border-b border-border pb-2">
                          <Link
                            href={`/categories/${catSlug}`}
                            onClick={() => {
                              closeMegaMenu();
                              onNavigate?.();
                            }}
                            className="truncate text-[13px] font-semibold text-foreground transition-colors duration-150 hover:text-accent"
                          >
                            {category.name}
                          </Link>
                          <span className="shrink-0 text-[11px] font-medium text-subtle-text tabular-nums">
                            {category.count}
                          </span>
                        </div>

                        <ul className="space-y-0.5">
                          {category.subCategories.map((sub) => (
                            <li key={`${category.name}-${sub.name}`}>
                              <Link
                                href={`/categories/${catSlug}/${toCategorySlug(sub.name)}`}
                                onClick={() => {
                                  closeMegaMenu();
                                  onNavigate?.();
                                }}
                                className="flex items-center justify-between gap-2 rounded-md px-2 py-1.5 text-[13px] text-secondary transition-colors duration-150 hover:bg-surface hover:text-foreground"
                              >
                                <span className="truncate">{sub.name}</span>
                                <span className="shrink-0 text-[11px] text-subtle-text tabular-nums">
                                  {sub.count}
                                </span>
                              </Link>
                            </li>
                          ))}
                        </ul>
                      </div>
                    );
                  })}
                </div>
              )}

              <div className="flex items-center justify-between border-t border-border bg-canvas px-6 py-3">
                <p className="text-xs text-subtle-text">
                  All active departments with live inventory counts
                </p>
                <Link
                  href="/categories"
                  onClick={() => {
                    closeMegaMenu();
                    onNavigate?.();
                  }}
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-accent transition-colors duration-150 hover:underline"
                >
                  <span>View all categories</span>
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </Link>
              </div>
            </div>
          </div>
        ) : null}
      </div>

      {STORE_NAV_ITEMS.filter(
        (item) => item.href === '/about' || item.href === '/contact'
      ).map((item) => {
        const isActive =
          pathname === item.href || pathname.startsWith(`${item.href}/`);

        return (
          <Link
            key={item.href}
            href={item.href}
            onClick={() => {
              closeMegaMenu();
              onNavigate?.();
            }}
            aria-current={isActive ? 'page' : undefined}
            className={cn(
              'relative inline-flex h-16 items-center px-2 text-sm whitespace-nowrap transition-colors duration-150 xl:px-3',
              isActive
                ? 'font-semibold text-foreground'
                : 'font-medium text-secondary hover:text-foreground'
            )}
          >
            <span>{item.label}</span>
            {isActive ? (
              <span
                aria-hidden="true"
                className="absolute inset-x-2 bottom-0 h-[2px] bg-accent xl:inset-x-3"
              />
            ) : null}
          </Link>
        );
      })}
    </nav>
  );
}
