import Link from 'next/link';
import { AlertTriangle, ArrowRight } from 'lucide-react';
import {
  LegalDesktopToc,
  LegalMobileToc,
  type LegalSectionItem,
} from './LegalSectionNav';
import { OwnerPlaceholder } from './OwnerPlaceholder';

export interface LegalCrossLink {
  href: string;
  label: string;
  description: string;
}

export interface LegalDocumentLayoutProps {
  eyebrow?: string;
  title: string;
  summary: string;
  effectiveDateLabel?: string;
  noticeTitle: string;
  noticeBody: string;
  sections: LegalSectionItem[];
  crossLinks: LegalCrossLink[];
  children: React.ReactNode;
}

/**
 * Shared 12-column editorial layout for legal disclosure pages (/privacy, /terms).
 */
export function LegalDocumentLayout({
  eyebrow = 'LEGAL',
  title,
  summary,
  effectiveDateLabel = '[Effective Date]',
  noticeTitle,
  noticeBody,
  sections,
  crossLinks,
  children,
}: LegalDocumentLayoutProps) {
  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 lg:py-16">
      <div className="grid grid-cols-1 items-start gap-10 lg:grid-cols-12 lg:gap-12">
        <aside className="lg:sticky lg:top-24 lg:col-span-4">
          <p className="text-[11px] font-semibold uppercase tracking-[0.08em] text-[#1B4332]">
            {eyebrow}
          </p>
          <h1 className="mt-2 text-3xl font-semibold leading-[1.15] tracking-[-0.025em] text-[#151513] sm:text-4xl">
            {title}
          </h1>
          <p className="mt-3 text-sm leading-6 text-[#55534C]">{summary}</p>
          <div className="mt-5 flex flex-wrap items-center gap-2 text-xs text-[#55534C]">
            <span>Effective Date:</span>
            <OwnerPlaceholder label={effectiveDateLabel} />
          </div>

          <LegalDesktopToc sections={sections} />
        </aside>

        <div className="space-y-6 lg:col-span-8">
          <div
            role="note"
            className="flex items-start gap-3 rounded-lg border border-[#EED8A8] bg-[#FDF6E8] p-4 text-sm text-[#8A5209]"
          >
            <AlertTriangle
              className="mt-0.5 h-[18px] w-[18px] shrink-0 text-[#9A5B0C]"
              aria-hidden="true"
            />
            <div className="space-y-1">
              <p className="font-semibold text-[#8A5209]">{noticeTitle}</p>
              <p className="leading-6 text-[#8A5209]">{noticeBody}</p>
            </div>
          </div>

          <LegalMobileToc sections={sections} />

          <div className="divide-y divide-[#E6E3DB] border-y border-[#E6E3DB]">
            {children}
          </div>

          {crossLinks.length > 0 ? (
            <nav
              aria-label="Related legal and support pages"
              className="grid grid-cols-1 gap-4 pt-2 sm:grid-cols-2"
            >
              {crossLinks.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  className="group flex items-center justify-between gap-4 rounded-lg border border-[#E6E3DB] bg-white p-4 transition-colors duration-150 hover:border-[#1B4332]/40 hover:bg-[#FAF9F6] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1B4332]"
                >
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-[#151513] transition-colors duration-150 group-hover:text-[#1B4332]">
                      {link.label}
                    </p>
                    <p className="mt-0.5 text-xs text-[#55534C]">
                      {link.description}
                    </p>
                  </div>
                  <ArrowRight
                    className="h-4 w-4 shrink-0 text-[#78756C] transition-transform duration-150 group-hover:translate-x-0.5 group-hover:text-[#1B4332] motion-reduce:transition-none motion-reduce:group-hover:translate-x-0"
                    aria-hidden="true"
                  />
                </Link>
              ))}
            </nav>
          ) : null}
        </div>
      </div>
    </div>
  );
}
