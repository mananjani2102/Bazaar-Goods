'use client';

import * as React from 'react';
import { usePathname } from 'next/navigation';
import { Search, X } from 'lucide-react';
import { HeaderSearch } from './HeaderSearch';

export function MobileSearchTrigger() {
  const pathname = usePathname();
  const [openPathname, setOpenPathname] = React.useState<string | null>(null);
  const open = openPathname === pathname;
  const barId = React.useId();

  React.useEffect(() => {
    if (!open) return;

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        setOpenPathname(null);
      }
    }

    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [open]);

  return (
    <>
      <button
        type="button"
        onClick={() =>
          setOpenPathname((prev) => (prev === pathname ? null : pathname))
        }
        aria-expanded={open}
        aria-controls={barId}
        aria-label={open ? 'Close search bar' : 'Open search bar'}
        className="inline-flex h-9 w-9 items-center justify-center rounded-md border border-border bg-background text-secondary transition-colors duration-150 hover:bg-surface hover:text-foreground sm:hidden"
      >
        {open ? (
          <X className="h-4 w-4" aria-hidden="true" />
        ) : (
          <Search className="h-4 w-4" aria-hidden="true" />
        )}
      </button>

      {open ? (
        <div
          id={barId}
          className="absolute inset-x-0 top-full z-40 border-b border-border bg-background px-4 py-2.5 shadow-[var(--shadow-card)] sm:hidden"
        >
          <HeaderSearch
            autoFocus
            onNavigate={() => setOpenPathname(null)}
          />
        </div>
      ) : null}
    </>
  );
}
