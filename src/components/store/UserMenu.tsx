'use client';

import * as React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  ChevronDown,
  Heart,
  LogOut,
  Package,
  ShieldCheck,
  User,
} from 'lucide-react';
import { logoutAction } from '@/actions/auth.actions';
import {
  emitAuthLogout,
  useSessionSync,
} from '@/components/auth/AuthSessionProvider';
import { Badge } from '@/components/ui/Badge';
import type { SessionUser } from '@/lib/auth-helpers';
import { clearLocalCartOnLogout } from '@/lib/cart-sync';
import { cn } from '@/lib/cn';

export interface UserMenuProps {
  user: SessionUser | null;
}

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'BG';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

export function UserMenu({ user }: UserMenuProps) {
  const pathname = usePathname();
  const [openPathname, setOpenPathname] = React.useState<string | null>(null);
  const open = openPathname === pathname;
  const [isLoggingOut, startLogoutTransition] = React.useTransition();
  const menuRef = React.useRef<HTMLDivElement>(null);

  useSessionSync(user?.id ?? null);

  React.useEffect(() => {
    if (!open) return;

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        setOpenPathname(null);
      }
    }

    function handleClickOutside(event: MouseEvent) {
      if (
        menuRef.current &&
        event.target instanceof Node &&
        !menuRef.current.contains(event.target)
      ) {
        setOpenPathname(null);
      }
    }

    document.addEventListener('keydown', handleKeyDown);
    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [open]);

  function closeMenu() {
    setOpenPathname(null);
  }

  function handleLogout() {
    clearLocalCartOnLogout();
    emitAuthLogout();
    startLogoutTransition(async () => {
      await logoutAction('/');
    });
  }

  if (!user) {
    return (
      <div className="hidden items-center gap-2 lg:flex">
        <Link
          href="/login"
          className="inline-flex h-9 items-center gap-1.5 rounded-md border border-border-strong bg-background px-3 text-[13px] font-medium whitespace-nowrap text-foreground transition-colors duration-150 hover:bg-surface"
        >
          <span>Log in</span>
        </Link>
        <Link
          href="/register"
          className="inline-flex h-9 items-center rounded-md bg-accent px-3.5 text-[13px] font-medium whitespace-nowrap text-accent-foreground transition-colors duration-150 hover:bg-accent-hover"
        >
          Register
        </Link>
      </div>
    );
  }

  const initials = getInitials(user.name);

  return (
    <div ref={menuRef} className="relative hidden lg:block">
      <button
        type="button"
        onClick={() =>
          setOpenPathname((prev) => (prev === pathname ? null : pathname))
        }
        aria-expanded={open}
        aria-haspopup="menu"
        aria-label="Account menu"
        className="inline-flex h-9 max-w-[165px] items-center gap-2 rounded-md border border-border bg-background px-2 text-[13px] font-medium text-foreground transition-colors duration-150 hover:bg-surface xl:max-w-[190px]"
      >
        <span
          aria-hidden="true"
          className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md border border-brand-border bg-brand-subtle text-[11px] font-semibold text-brand"
        >
          {initials}
        </span>
        <span className="truncate">{user.name}</span>
        <ChevronDown
          className={cn(
            'h-3.5 w-3.5 shrink-0 text-subtle-text transition-transform duration-150',
            open ? 'rotate-180 text-foreground' : undefined
          )}
          aria-hidden="true"
        />
      </button>

      {open ? (
        <div
          role="menu"
          aria-label="User navigation"
          className="absolute right-0 top-full z-50 mt-2 w-60 rounded-lg border border-border bg-background p-1.5 shadow-[var(--shadow-popover)]"
        >
          <div className="border-b border-border px-2.5 py-2">
            <div className="flex items-center justify-between gap-2">
              <p className="truncate text-[13px] font-semibold text-foreground">
                {user.name}
              </p>
              {user.role === 'ADMIN' ? (
                <Badge variant="accent" size="sm">
                  Admin
                </Badge>
              ) : null}
            </div>
            <p className="truncate text-xs text-subtle-text">{user.email}</p>
          </div>

          <div className="py-1">
            <Link
              href="/orders"
              role="menuitem"
              onClick={closeMenu}
              className="flex items-center gap-2.5 rounded-md px-2.5 py-2 text-[13px] text-foreground transition-colors duration-150 hover:bg-surface"
            >
              <Package className="h-4 w-4 text-secondary" aria-hidden="true" />
              <span>My Orders</span>
            </Link>
            <Link
              href="/account"
              role="menuitem"
              onClick={closeMenu}
              className="flex items-center gap-2.5 rounded-md px-2.5 py-2 text-[13px] text-foreground transition-colors duration-150 hover:bg-surface"
            >
              <User className="h-4 w-4 text-secondary" aria-hidden="true" />
              <span>Profile</span>
            </Link>
            <Link
              href="/wishlist"
              role="menuitem"
              onClick={closeMenu}
              className="flex items-center gap-2.5 rounded-md px-2.5 py-2 text-[13px] text-foreground transition-colors duration-150 hover:bg-surface"
            >
              <Heart className="h-4 w-4 text-secondary" aria-hidden="true" />
              <span>Wishlist</span>
            </Link>

            {user.role === 'ADMIN' ? (
              <Link
                href="/admin"
                role="menuitem"
                onClick={closeMenu}
                className="flex items-center gap-2.5 rounded-md px-2.5 py-2 text-[13px] font-medium text-accent transition-colors duration-150 hover:bg-accent-subtle"
              >
                <ShieldCheck className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>Admin Panel</span>
              </Link>
            ) : null}
          </div>

          <div className="border-t border-border pt-1">
            <button
              type="button"
              role="menuitem"
              onClick={handleLogout}
              disabled={isLoggingOut}
              className="flex w-full items-center gap-2.5 rounded-md px-2.5 py-2 text-left text-[13px] font-medium text-[#9B2226] transition-colors duration-150 hover:bg-[#FCEEEE] disabled:cursor-not-allowed disabled:opacity-50"
            >
              <LogOut className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>{isLoggingOut ? 'Signing out...' : 'Log out'}</span>
            </button>
          </div>
        </div>
      ) : null}
    </div>
  );
}
