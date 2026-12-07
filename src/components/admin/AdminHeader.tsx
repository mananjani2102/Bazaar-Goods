'use client';

import * as React from 'react';
import Link from 'next/link';
import { ArrowUpRight, LogOut, ShieldCheck } from 'lucide-react';
import { logoutAction } from '@/actions/auth.actions';
import {
  emitAuthLogout,
  useSessionSync,
} from '@/components/auth/AuthSessionProvider';
import type { SessionUser } from '@/lib/auth-helpers';
import { clearLocalCartOnLogout } from '@/lib/cart-sync';

export interface AdminHeaderProps {
  user: SessionUser;
}

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'AD';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

export function AdminHeader({ user }: AdminHeaderProps) {
  const [isLoggingOut, startLogoutTransition] = React.useTransition();

  useSessionSync(user.id);

  function handleLogout() {
    clearLocalCartOnLogout();
    emitAuthLogout();
    startLogoutTransition(async () => {
      await logoutAction('/');
    });
  }

  return (
    <header className="sticky top-0 z-40 border-b border-[#E2E8F0] bg-white text-[#0F172A]">
      <div className="flex h-14 items-center justify-between gap-4 px-4 sm:px-6">
        <div className="flex items-center gap-2.5">
          <span
            aria-hidden="true"
            className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md bg-[#0F172A] text-white"
          >
            <ShieldCheck className="h-4 w-4" />
          </span>
          <div className="flex items-center gap-2.5">
            <span className="text-sm font-semibold tracking-tight text-[#0F172A]">
              Bazaar Admin
            </span>
            <span className="hidden border-l border-[#E2E8F0] pl-2.5 text-xs font-medium text-[#475569] sm:inline">
              Operations
            </span>
          </div>
        </div>

        <div className="flex items-center gap-2.5 sm:gap-3">
          <div className="hidden items-center gap-2.5 border-r border-[#E2E8F0] pr-3 sm:flex">
            <span
              aria-hidden="true"
              className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md border border-[#E2E8F0] bg-[#F1F5F9] text-[11px] font-semibold text-[#0F172A]"
            >
              {getInitials(user.name)}
            </span>
            <div className="flex flex-col leading-tight">
              <span className="text-xs font-semibold text-[#0F172A]">
                {user.name}
              </span>
              <span className="text-[11px] text-[#475569]">{user.email}</span>
            </div>
          </div>

          <Link
            href="/"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex h-8 items-center gap-1 rounded-md border border-[#CBD5E1] bg-white px-2.5 text-xs font-medium text-[#0F172A] transition-colors duration-150 hover:bg-[#F1F5F9]"
          >
            <span>View Storefront</span>
            <ArrowUpRight
              className="h-3.5 w-3.5 text-[#475569]"
              aria-hidden="true"
            />
          </Link>

          <button
            type="button"
            onClick={handleLogout}
            disabled={isLoggingOut}
            className="inline-flex h-8 items-center gap-1.5 rounded-md border border-[#CBD5E1] bg-white px-2.5 text-xs font-medium text-[#475569] transition-colors duration-150 hover:border-[#F0C4C6] hover:bg-[#FCEEEE] hover:text-[#9B2226] disabled:cursor-not-allowed disabled:opacity-50"
          >
            <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{isLoggingOut ? 'Signing out...' : 'Logout'}</span>
          </button>
        </div>
      </div>
    </header>
  );
}
