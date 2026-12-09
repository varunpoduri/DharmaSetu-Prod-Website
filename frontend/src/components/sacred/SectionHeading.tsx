import React from 'react';
import { OrnamentDivider } from './OrnamentDivider';

export interface SectionHeadingProps {
  /** Small letter-spaced label above the title, e.g. "Paroksha Seva". */
  eyebrow?: React.ReactNode;
  title: React.ReactNode;
  subtitle?: React.ReactNode;
  align?: 'center' | 'left';
  /** Heading level. Default h2. */
  as?: 'h1' | 'h2' | 'h3';
  /** 'light' for parchment/white backgrounds, 'dark' for dark pink or mocha backgrounds. */
  tone?: 'light' | 'dark';
  /** Show the lotus divider under the title. Default true. */
  divider?: boolean;
  id?: string;
  className?: string;
}

const TITLE_SIZE: Record<NonNullable<SectionHeadingProps['as']>, string> = {
  h1: 'text-4xl sm:text-5xl md:text-[3.5rem]',
  h2: 'text-3xl sm:text-4xl md:text-[2.75rem]',
  h3: 'text-2xl sm:text-3xl',
};

/** Eyebrow + Cormorant title + optional subtitle and ornamental divider. */
export const SectionHeading: React.FC<SectionHeadingProps> = ({
  eyebrow,
  title,
  subtitle,
  align = 'center',
  as: Tag = 'h2',
  tone = 'light',
  divider = true,
  id,
  className = '',
}) => {
  const dark = tone === 'dark';
  const centred = align === 'center';
  return (
    <header className={`flex flex-col gap-3 ${centred ? 'items-center text-center' : 'items-start text-left'} ${className}`}>
      {eyebrow ? (
        <p
          className={`text-[11px] sm:text-xs font-semibold uppercase tracking-[0.28em] ${
            dark ? 'text-ds-gold' : 'text-ds-gold-ink'
          }`}
        >
          {eyebrow}
        </p>
      ) : null}
      <Tag
        id={id}
        className={`font-cormorant font-semibold leading-[1.1] tracking-[-0.005em] text-balance ${TITLE_SIZE[Tag]} ${
          dark ? 'text-ds-ivory' : 'text-ds-text'
        }`}
      >
        {title}
      </Tag>
      {divider ? <OrnamentDivider width={centred ? 200 : 160} tone={dark ? 'light' : 'gold'} className={centred ? '' : '-ml-1'} /> : null}
      {subtitle ? (
        <p className={`max-w-2xl text-base leading-relaxed sm:text-lg ${dark ? 'text-[#EADFCB]' : 'text-ds-text-muted'}`}>{subtitle}</p>
      ) : null}
    </header>
  );
};

export default SectionHeading;
