'use client';

import * as React from 'react';
import { ArrowRight, ChevronDown, List } from 'lucide-react';
import { cn } from '@/lib/cn';

export interface LegalSectionItem {
  id: string;
  label: string;
}

function getHashSectionId(sections: LegalSectionItem[]): string {
  if (typeof window === 'undefined') {
    return sections[0]?.id ?? '';
  }

  const hash = window.location.hash.replace(/^#/, '');
  if (hash && sections.some((section) => section.id === hash)) {
    return hash;
  }
  return sections[0]?.id ?? '';
}

function scrollToSectionById(id: string): void {
  const target = document.getElementById(id);
  if (!target) return;

  const prefersReducedMotion = window.matchMedia(
    '(prefers-reduced-motion: reduce)'
  ).matches;

  target.scrollIntoView({
    behavior: prefersReducedMotion ? 'auto' : 'smooth',
    block: 'start',
  });
}

export interface LegalDesktopTocProps {
  sections: LegalSectionItem[];
}

/**
 * Sticky left-rail anchor navigation for desktop legal documents.
 */
export function LegalDesktopToc({ sections }: LegalDesktopTocProps) {
  const [activeId, setActiveId] = React.useState<string>(
    sections[0]?.id ?? ''
  );

  React.useEffect(() => {
    function syncHashSection() {
      const hashId = getHashSectionId(sections);
      setActiveId(hashId);
    }

    const frameId = window.requestAnimationFrame(syncHashSection);
    window.addEventListener('hashchange', syncHashSection);

    const headings = sections
      .map((section) => document.getElementById(section.id))
      .filter((element): element is HTMLElement => element !== null);

    if (headings.length === 0 || typeof IntersectionObserver === 'undefined') {
      return () => {
        window.cancelAnimationFrame(frameId);
        window.removeEventListener('hashchange', syncHashSection);
      };
    }

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort(
            (a, b) => a.boundingClientRect.top - b.boundingClientRect.top
          );

        if (visible.length > 0) {
          setActiveId(visible[0].target.id);
        }
      },
      {
        rootMargin: '-96px 0px -65% 0px',
        threshold: 0,
      }
    );

    for (const heading of headings) {
      observer.observe(heading);
    }

    return () => {
      window.cancelAnimationFrame(frameId);
      window.removeEventListener('hashchange', syncHashSection);
      observer.disconnect();
    };
  }, [sections]);

  return (
    <nav
      aria-label="On this page"
      className="mt-6 hidden border-t border-[#E6E3DB] pt-5 lg:block"
    >
      <p className="text-[11px] font-semibold uppercase tracking-[0.08em] text-[#55534C]">
        On this page
      </p>
      <ol className="mt-3 border-l border-[#E6E3DB]">
        {sections.map((section) => {
          const isActive = activeId === section.id;
          return (
            <li key={section.id}>
              <a
                href={`#${section.id}`}
                onClick={() => setActiveId(section.id)}
                aria-current={isActive ? 'location' : undefined}
                className={cn(
                  '-ml-px block border-l-2 py-1.5 pl-3.5 text-[13px] leading-5 transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1B4332]',
                  isActive
                    ? 'border-[#1B4332] font-medium text-[#1B4332]'
                    : 'border-transparent text-[#55534C] hover:border-[#CFCBC0] hover:text-[#151513]'
                )}
              >
                {section.label}
              </a>
            </li>
          );
        })}
      </ol>
    </nav>
  );
}

export interface LegalMobileTocProps {
  sections: LegalSectionItem[];
}

/**
 * Compact collapsible "Jump to section" toggle displayed above sections on mobile and tablet.
 */
export function LegalMobileToc({ sections }: LegalMobileTocProps) {
  const [open, setOpen] = React.useState(false);
  const panelId = React.useId();

  React.useEffect(() => {
    if (!open) return;

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        setOpen(false);
      }
    }

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [open]);

  function handleJump(
    event: React.MouseEvent<HTMLAnchorElement>,
    sectionId: string
  ) {
    event.preventDefault();
    setOpen(false);

    if (typeof window !== 'undefined') {
      window.history.pushState(null, '', `#${sectionId}`);
      window.requestAnimationFrame(() => {
        scrollToSectionById(sectionId);
      });
    }
  }

  return (
    <div className="lg:hidden">
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-expanded={open}
        aria-controls={panelId}
        className={cn(
          'flex min-h-[44px] w-full items-center justify-between border border-[#E6E3DB] bg-white px-4 py-2.5 text-left transition-colors duration-150 hover:border-[#CFCBC0] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1B4332]',
          open ? 'rounded-t-lg border-b-[#EFECE6]' : 'rounded-lg'
        )}
      >
        <span className="flex items-center gap-2.5 text-sm font-semibold text-[#151513]">
          <List className="h-4 w-4 text-[#1B4332]" aria-hidden="true" />
          <span>Jump to section</span>
        </span>
        <span className="inline-flex items-center gap-1.5 rounded bg-[#F3F1EC] px-2 py-0.5 text-xs font-medium text-[#55534C]">
          <span>{open ? 'Hide' : 'Show'}</span>
          <ChevronDown
            className={cn(
              'h-3.5 w-3.5 transition-transform duration-150 motion-reduce:transition-none',
              open ? 'rotate-180' : undefined
            )}
            aria-hidden="true"
          />
        </span>
      </button>

      {open ? (
        <nav
          id={panelId}
          aria-label="Jump to section"
          className="rounded-b-lg border border-t-0 border-[#E6E3DB] bg-white p-2"
        >
          <ol className="divide-y divide-[#EFECE6]">
            {sections.map((section) => (
              <li key={section.id}>
                <a
                  href={`#${section.id}`}
                  onClick={(event) => handleJump(event, section.id)}
                  className="group flex min-h-[44px] items-center justify-between gap-3 rounded-md px-3 py-2 text-sm text-[#55534C] transition-colors duration-150 hover:bg-[#F3F1EC] hover:text-[#151513] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1B4332]"
                >
                  <span>{section.label}</span>
                  <ArrowRight
                    className="h-3.5 w-3.5 shrink-0 text-[#78756C] transition-transform duration-150 group-hover:translate-x-0.5 group-hover:text-[#1B4332] motion-reduce:transition-none motion-reduce:group-hover:translate-x-0"
                    aria-hidden="true"
                  />
                </a>
              </li>
            ))}
          </ol>
        </nav>
      ) : null}
    </div>
  );
}
