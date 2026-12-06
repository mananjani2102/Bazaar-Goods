'use client';

import * as React from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { Search, X } from 'lucide-react';
import { cn } from '@/lib/cn';

export interface HeaderSearchProps {
  className?: string;
  placeholder?: string;
  onNavigate?: () => void;
  autoFocus?: boolean;
}

interface HeaderSearchInputProps {
  initialSearch: string;
  className?: string;
  placeholder: string;
  onNavigate?: () => void;
  autoFocus?: boolean;
}

function HeaderSearchInput({
  initialSearch,
  className,
  placeholder,
  onNavigate,
  autoFocus = false,
}: HeaderSearchInputProps) {
  const router = useRouter();
  const inputId = React.useId();
  const inputRef = React.useRef<HTMLInputElement>(null);
  const [query, setQuery] = React.useState(initialSearch);

  React.useEffect(() => {
    if (autoFocus) {
      inputRef.current?.focus();
    }
  }, [autoFocus]);

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const trimmed = query.trim();
    const destination = trimmed
      ? `/products?search=${encodeURIComponent(trimmed)}`
      : '/products';
    onNavigate?.();
    router.push(destination);
  }

  function handleClear() {
    setQuery('');
    inputRef.current?.focus();
  }

  return (
    <form
      onSubmit={handleSubmit}
      role="search"
      aria-label="Search catalog"
      className={cn(
        'flex h-9 w-full items-center gap-2 rounded-md border border-border bg-canvas px-2.5 transition-colors duration-150 ease-[var(--ease-ui)] focus-within:border-accent focus-within:bg-background focus-within:ring-2 focus-within:ring-accent/20',
        className
      )}
    >
      <label htmlFor={inputId} className="sr-only">
        Search products
      </label>
      <Search
        className="h-4 w-4 shrink-0 text-subtle-text"
        aria-hidden="true"
      />
      <input
        ref={inputRef}
        id={inputId}
        name="search"
        type="search"
        value={query}
        onChange={(event) => setQuery(event.target.value)}
        placeholder={placeholder}
        className="min-w-0 flex-1 bg-transparent text-[13px] text-foreground placeholder:text-subtle-text focus:outline-none [&::-webkit-search-cancel-button]:hidden"
      />
      {query.length > 0 ? (
        <button
          type="button"
          onClick={handleClear}
          aria-label="Clear search query"
          className="inline-flex h-5 w-5 shrink-0 items-center justify-center rounded text-subtle-text transition-colors duration-150 hover:bg-muted hover:text-foreground"
        >
          <X className="h-3.5 w-3.5" aria-hidden="true" />
        </button>
      ) : null}
    </form>
  );
}

export function HeaderSearch({
  className,
  placeholder = 'Search products, brands...',
  onNavigate,
  autoFocus = false,
}: HeaderSearchProps) {
  const searchParams = useSearchParams();
  const urlSearch = searchParams.get('search') ?? '';

  return (
    <HeaderSearchInput
      key={urlSearch}
      initialSearch={urlSearch}
      className={className}
      placeholder={placeholder}
      onNavigate={onNavigate}
      autoFocus={autoFocus}
    />
  );
}
