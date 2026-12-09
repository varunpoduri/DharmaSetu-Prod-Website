import React from 'react';

/**
 * Dharma Setu brand marks, from the Brand Book v1.0 (2026) primary logo.
 *
 * Brand rules: keep proportions, use only the approved colours (gold #E7C056
 * on dark backgrounds, dark pink #440523 on light ones), no shadows, glows,
 * gradients or rotation, and keep clear space around the mark.
 * Assets live in /public/brand and are generated from docs/brand/primary-logo-source.png.
 */

export type BrandTone = 'onLight' | 'onDark';

const toneFile = (tone: BrandTone) => (tone === 'onDark' ? 'gold' : 'darkpink');

export interface DharmaLogoProps {
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl';
  customSize?: number;
  /** Background the mark sits on: dark pink mark on light backgrounds, gold on dark ones. */
  tone?: BrandTone;
  /** 'emblem' is the standalone emblem; 'lockup' is the main logo (emblem above the wordmark). */
  variant?: 'emblem' | 'lockup';
  className?: string;
  onClick?: () => void;
  /** Kept for compatibility; the brand book does not allow glow or motion effects on the logo. */
  showGlow?: boolean;
  animate?: boolean;
}

const sizeMap = {
  xs: 24,
  sm: 32,
  md: 44,
  lg: 56,
  xl: 72,
};

export const DharmaLogo: React.FC<DharmaLogoProps> = ({
  size = 'md',
  customSize,
  tone = 'onLight',
  variant = 'emblem',
  className = '',
  onClick,
}) => {
  const px = customSize || sizeMap[size] || 44;
  const isLockup = variant === 'lockup';
  const src = `/brand/dharmasetu-${isLockup ? 'logo' : 'emblem'}-${toneFile(tone)}.webp`;
  // The lockup is 512 x 623; size it by width.
  const width = px;
  const height = isLockup ? Math.round((px * 623) / 512) : px;

  return (
    <img
      src={src}
      alt="Dharma Setu"
      width={width}
      height={height}
      onClick={onClick}
      draggable={false}
      decoding="async"
      className={`inline-block flex-shrink-0 select-none object-contain ${onClick ? 'cursor-pointer' : ''} ${className}`}
      style={{ width, height }}
    />
  );
};

/** The DHARMASETU wordmark. Height in px; width follows the wordmark's 480 x 112 proportions. */
export const BrandWordmark: React.FC<{ height?: number; tone?: BrandTone; className?: string }> = ({
  height = 20,
  tone = 'onLight',
  className = '',
}) => {
  const width = Math.round((height * 480) / 112);
  return (
    <img
      src={`/brand/dharmasetu-wordmark-${toneFile(tone)}.webp`}
      alt="Dharma Setu"
      width={width}
      height={height}
      draggable={false}
      decoding="async"
      className={`inline-block select-none ${className}`}
      style={{ width, height }}
    />
  );
};

export const BRAND_TAGLINE = 'Bridging Faith & Technology';
