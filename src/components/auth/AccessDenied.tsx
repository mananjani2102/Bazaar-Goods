import Link from 'next/link';
import { ArrowLeft, ShieldAlert } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/Card';

export interface AccessDeniedProps {
  userEmail?: string;
}

export function AccessDenied({ userEmail }: AccessDeniedProps) {
  return (
    <div className="flex min-h-screen items-center justify-center bg-surface px-4 py-12 sm:px-6">
      <Card className="w-full max-w-md">
        <CardContent className="space-y-4 p-6 text-center">
          <div
            className="mx-auto flex h-12 w-12 items-center justify-center rounded-md border border-[#FECACA] bg-[#FEF2F2] text-[#B91C1C]"
            aria-hidden="true"
          >
            <ShieldAlert className="h-6 w-6" />
          </div>

          <div className="space-y-1.5">
            <p className="text-xs font-semibold uppercase tracking-wider text-[#B91C1C]">
              403 Forbidden
            </p>
            <h1 className="text-xl font-semibold text-foreground">
              Access Denied
            </h1>
            <p className="text-sm leading-6 text-secondary">
              Your account does not have administrator permissions to view the
              admin panel.
            </p>
            {userEmail ? (
              <p className="text-xs text-subtle-text">
                Signed in as {userEmail}
              </p>
            ) : null}
          </div>

          <div className="flex flex-col gap-2 pt-2 sm:flex-row sm:justify-center">
            <Link
              href="/"
              className="inline-flex h-10 items-center justify-center gap-2 rounded-md bg-accent px-4 text-sm font-medium text-accent-foreground transition-colors duration-150 hover:bg-accent-hover"
            >
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              <span>Return to storefront</span>
            </Link>
            <Link
              href="/account"
              className="inline-flex h-10 items-center justify-center rounded-md border border-border-strong bg-background px-4 text-sm font-medium text-foreground transition-colors duration-150 hover:bg-surface"
            >
              View Profile
            </Link>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
