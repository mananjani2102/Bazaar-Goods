import { Suspense } from 'react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { Heart, Package, ShieldCheck } from 'lucide-react';
import { Badge } from '@/components/ui/Badge';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/Card';
import { Skeleton } from '@/components/ui/Skeleton';
import { requirePageUser } from '@/lib/auth-helpers';

export const metadata: Metadata = {
  title: 'Profile',
  description: 'View your Bazaar Goods account profile.',
  robots: { index: false, follow: false },
};

async function AccountProfileContent() {
  const user = await requirePageUser('/account');
  const isAdmin = user.role === 'ADMIN';

  return (
    <div className="space-y-6">
      <div className="space-y-1">
        <h1 className="text-2xl font-semibold tracking-tight text-foreground">
          Profile
        </h1>
        <p className="text-sm text-secondary">
          Manage your account details and jump to your orders or saved items.
        </p>
      </div>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between gap-4">
          <div>
            <CardTitle>Account details</CardTitle>
            <CardDescription>
              Signed in details associated with your Bazaar Goods account.
            </CardDescription>
          </div>
          <Badge variant={isAdmin ? 'accent' : 'neutral'} size="md">
            {isAdmin ? 'Admin' : 'Customer'}
          </Badge>
        </CardHeader>
        <CardContent>
          <dl className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <dt className="text-xs font-medium uppercase tracking-wider text-secondary">
                Name
              </dt>
              <dd className="mt-1 text-sm font-medium text-foreground">
                {user.name}
              </dd>
            </div>
            <div>
              <dt className="text-xs font-medium uppercase tracking-wider text-secondary">
                Email
              </dt>
              <dd className="mt-1 text-sm font-medium text-foreground">
                {user.email}
              </dd>
            </div>
            <div>
              <dt className="text-xs font-medium uppercase tracking-wider text-secondary">
                Role
              </dt>
              <dd className="mt-1 text-sm font-medium text-foreground">
                {user.role}
              </dd>
            </div>
          </dl>
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <Link
          href="/orders"
          className="group rounded-lg border border-border bg-background p-5 transition-colors duration-150 hover:border-border-strong hover:bg-surface"
        >
          <div className="flex items-center gap-3">
            <div
              className="flex h-10 w-10 items-center justify-center rounded-md border border-border bg-surface text-accent"
              aria-hidden="true"
            >
              <Package className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-sm font-semibold text-foreground">
                My Orders
              </h2>
              <p className="text-xs text-secondary">
                Track Cash on Delivery orders and returns.
              </p>
            </div>
          </div>
        </Link>

        <Link
          href="/wishlist"
          className="group rounded-lg border border-border bg-background p-5 transition-colors duration-150 hover:border-border-strong hover:bg-surface"
        >
          <div className="flex items-center gap-3">
            <div
              className="flex h-10 w-10 items-center justify-center rounded-md border border-border bg-surface text-accent"
              aria-hidden="true"
            >
              <Heart className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-sm font-semibold text-foreground">
                Wishlist
              </h2>
              <p className="text-xs text-secondary">
                Review products you saved for later.
              </p>
            </div>
          </div>
        </Link>
      </div>

      {isAdmin ? (
        <Card surface="subtle">
          <CardContent className="flex flex-col items-start justify-between gap-3 py-4 sm:flex-row sm:items-center">
            <div className="flex items-center gap-3">
              <ShieldCheck
                className="h-5 w-5 text-accent"
                aria-hidden="true"
              />
              <div>
                <p className="text-sm font-semibold text-foreground">
                  Administrator access enabled
                </p>
                <p className="text-xs text-secondary">
                  Open the operations dashboard to manage products and orders.
                </p>
              </div>
            </div>
            <Link
              href="/admin"
              className="inline-flex h-9 items-center rounded-md bg-accent px-3.5 text-sm font-medium text-accent-foreground transition-colors duration-150 hover:bg-accent-hover"
            >
              Open Admin Panel
            </Link>
          </CardContent>
        </Card>
      ) : null}
    </div>
  );
}

function AccountProfileSkeleton() {
  return (
    <div className="space-y-6">
      <div className="space-y-2">
        <Skeleton className="h-7 w-28" />
        <Skeleton className="h-4 w-72" />
      </div>
      <Skeleton className="h-44 w-full" />
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <Skeleton className="h-24 w-full" />
        <Skeleton className="h-24 w-full" />
      </div>
    </div>
  );
}

export default function AccountProfilePage() {
  return (
    <Suspense fallback={<AccountProfileSkeleton />}>
      <AccountProfileContent />
    </Suspense>
  );
}
