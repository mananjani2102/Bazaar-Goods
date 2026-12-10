'use client';

import * as React from 'react';
import Image from 'next/image';

export interface AccountAvatarProps {
  name: string;
  image?: string | null;
}

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'BG';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

function resolveAvatarSrc(image?: string | null): string | null {
  if (typeof image !== 'string') return null;
  const trimmed = image.trim();
  if (
    trimmed.startsWith('https://') ||
    trimmed.startsWith('http://') ||
    trimmed.startsWith('/')
  ) {
    return trimmed;
  }
  return null;
}

/**
 * Displays the user's Google profile image when valid, falling back to a forest-accent monogram square.
 */
export function AccountAvatar({ name, image }: AccountAvatarProps) {
  const resolvedSrc = resolveAvatarSrc(image);
  const [failedSrc, setFailedSrc] = React.useState<string | null>(null);

  if (resolvedSrc && failedSrc !== resolvedSrc) {
    return (
      <Image
        src={resolvedSrc}
        alt={name}
        width={48}
        height={48}
        unoptimized
        onError={() => setFailedSrc(resolvedSrc)}
        className="h-12 w-12 shrink-0 rounded-md border border-[#E6E3DB] bg-[#FAF9F6] object-cover"
      />
    );
  }

  return (
    <div
      aria-hidden="true"
      className="flex h-12 w-12 shrink-0 items-center justify-center rounded-md bg-[#1B4332] text-base font-semibold text-white"
    >
      {getInitials(name)}
    </div>
  );
}
