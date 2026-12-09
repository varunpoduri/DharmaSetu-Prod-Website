import React from 'react';
import { Badge, SacredIcon } from './sacred';
import { useContentVersion } from '../contexts/ContentVersion';

export type VerificationStatus = 'verified' | 'pending' | 'community';

interface VerifiedBadgeProps {
  status: VerificationStatus;
  /** Icon-only version for tight spaces such as card photos. */
  compact?: boolean;
  className?: string;
}

const badgeConfig: Record<VerificationStatus, { label: string; tone: 'gold' | 'neutral'; title: string }> = {
  verified: {
    label: 'Verified listing',
    tone: 'gold',
    title: 'Details checked with the temple',
  },
  pending: {
    label: 'Verification pending',
    tone: 'neutral',
    title: 'We are checking these details with the temple',
  },
  community: {
    label: 'Community listing',
    tone: 'neutral',
    title: 'Added by the community. Not yet checked with the temple',
  },
};

/** Pre-redesign labels and tooltips, shown when the Old content version is selected. */
const badgeConfigOld: Record<VerificationStatus, { label: string; title: string }> = {
  verified: { label: 'Verified', title: 'Temple-authorized and verified by Dharma Setu' },
  pending: { label: 'Pending', title: 'Verification in progress — temple authorization pending' },
  community: { label: 'Community', title: 'Community-listed temple — not yet officially verified' },
};

/**
 * Trust label for a temple listing, in the shared Badge style.
 * Compact mode is only drawn for verified listings; other states are
 * explained on the temple page rather than on every card.
 */
export const VerifiedBadge = ({ status, compact = false, className = '' }: VerifiedBadgeProps) => {
  const { isOld } = useContentVersion();
  const newConfig = badgeConfig[status];
  if (!newConfig) return null;
  const config = isOld ? { ...newConfig, ...badgeConfigOld[status] } : newConfig;

  if (compact) {
    // Old version showed the compact seal for every status, not only verified.
    if (status !== 'verified' && !isOld) return null;
    return (
      <span
        className={`inline-flex h-7 w-7 items-center justify-center rounded-full border border-ds-gold/70 bg-ds-ivory text-ds-gold-ink ${className}`}
        title={config.title}
      >
        <SacredIcon name={status === 'verified' || !isOld ? 'tilak' : 'pranam'} size={14} title={config.label} />
      </span>
    );
  }

  return (
    <span title={config.title} className={className}>
      <Badge tone={config.tone} size="md" icon={status === 'verified' ? 'tilak' : undefined}>
        {config.label}
      </Badge>
    </span>
  );
};
