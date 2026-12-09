import React from 'react';
import type { SacredIconName } from './SacredIcon';
import { IconMedallion, type MedallionTone } from './IconMedallion';

export type SacredCardVariant = 'plain' | 'feature' | 'list';

export interface SacredCardProps {
  /** plain: free content. feature: medallion, title, text (pillars, offerings). list: compact row with a small medallion. */
  variant?: SacredCardVariant;
  surface?: 'white' | 'parchment';
  /** Fine gold rule with a centre diamond along the top edge. */
  ornament?: boolean;
  /** Icon shown in the medallion (feature and list variants). */
  icon?: SacredIconName;
  iconTone?: MedallionTone;
  eyebrow?: React.ReactNode;
  title?: React.ReactNode;
  /** Heading level for the title. Default h3. */
  titleAs?: 'h2' | 'h3' | 'h4';
  description?: React.ReactNode;
  /** Right-hand slot in the list variant (price, chevron, badge). */
  trailing?: React.ReactNode;
  /** Bottom slot (actions, badges) in plain and feature variants. */
  footer?: React.ReactNode;
  /** Feature variant alignment. Default centre. */
  align?: 'center' | 'left';
  /** Lift on hover. Defaults to true when the card is a link or button. */
  interactive?: boolean;
  href?: string;
  onClick?: React.MouseEventHandler<HTMLElement>;
  as?: 'div' | 'article' | 'li' | 'section';
  className?: string;
  children?: React.ReactNode;
}

const BASE =
  'relative block rounded-2xl border border-ds-border text-left text-ds-text shadow-[0_1px_2px_rgba(66,43,28,0.04),0_10px_28px_-16px_rgba(66,43,28,0.18)]';
const INTERACTIVE =
  'cursor-pointer transition-[box-shadow,border-color] duration-300 hover:border-[#D9C48E] hover:shadow-[0_2px_4px_rgba(66,43,28,0.05),0_18px_36px_-18px_rgba(66,43,28,0.28)] motion-safe:transition-[transform,box-shadow,border-color] motion-safe:hover:-translate-y-1 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ds-maroon';

const TopOrnament = () => (
  <span aria-hidden="true" className="pointer-events-none absolute inset-x-8 top-0 flex items-center justify-center">
    <span className="h-px w-full bg-gradient-to-r from-transparent via-ds-gold to-transparent" />
    <span className="absolute h-1.5 w-1.5 -translate-y-px rotate-45 bg-ds-gold" />
  </span>
);

/** Card primitive in the brand language: parchment or white, fine border, 16px radius. */
export const SacredCard: React.FC<SacredCardProps> = ({
  variant = 'plain',
  surface = 'white',
  ornament = false,
  icon,
  iconTone = 'gold',
  eyebrow,
  title,
  titleAs: TitleTag = 'h3',
  description,
  trailing,
  footer,
  align = 'center',
  interactive,
  href,
  onClick,
  as = 'div',
  className = '',
  children,
}) => {
  const isAction = Boolean(href || onClick);
  const lift = interactive ?? isAction;
  const surfaceClass = surface === 'white' ? 'bg-white' : 'bg-ds-ivory';
  const pad = variant === 'list' ? 'p-4 sm:p-5' : 'p-6 sm:p-7';
  const classes = `${BASE} ${surfaceClass} ${pad} ${lift ? INTERACTIVE : ''} ${className}`;

  let body: React.ReactNode;
  if (variant === 'feature') {
    const centred = align === 'center';
    body = (
      <div className={`flex flex-col gap-3 ${centred ? 'items-center text-center' : 'items-start'}`}>
        {icon ? <IconMedallion icon={icon} tone={iconTone} size="md" className="mb-1" /> : null}
        {eyebrow ? <p className="text-[11px] font-semibold uppercase tracking-[0.24em] text-ds-gold-ink">{eyebrow}</p> : null}
        {title ? <TitleTag className="font-cormorant text-2xl font-semibold leading-tight text-ds-text">{title}</TitleTag> : null}
        {description ? <p className="text-[15px] leading-relaxed text-ds-text-muted">{description}</p> : null}
        {children}
        {footer ? <div className={`mt-2 flex flex-wrap gap-2 ${centred ? 'justify-center' : ''}`}>{footer}</div> : null}
      </div>
    );
  } else if (variant === 'list') {
    body = (
      <div className="flex items-center gap-4">
        {icon ? <IconMedallion icon={icon} tone={iconTone} size="sm" /> : null}
        <div className="min-w-0 flex-1">
          {eyebrow ? <p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-ds-gold-ink">{eyebrow}</p> : null}
          {title ? <TitleTag className="font-cormorant text-xl font-semibold leading-snug text-ds-text">{title}</TitleTag> : null}
          {description ? <p className="mt-0.5 text-sm leading-relaxed text-ds-text-muted">{description}</p> : null}
          {children}
        </div>
        {trailing ? <div className="shrink-0">{trailing}</div> : null}
      </div>
    );
  } else {
    body = (
      <>
        {eyebrow ? <p className="mb-2 text-[11px] font-semibold uppercase tracking-[0.24em] text-ds-gold-ink">{eyebrow}</p> : null}
        {title ? <TitleTag className="mb-2 font-cormorant text-2xl font-semibold leading-tight text-ds-text">{title}</TitleTag> : null}
        {description ? <p className="text-[15px] leading-relaxed text-ds-text-muted">{description}</p> : null}
        {children}
        {footer ? <div className="mt-4 flex flex-wrap gap-2">{footer}</div> : null}
      </>
    );
  }

  const content = (
    <>
      {ornament ? <TopOrnament /> : null}
      {body}
    </>
  );

  if (href) {
    return (
      <a href={href} onClick={onClick} className={`${classes} no-underline`}>
        {content}
      </a>
    );
  }
  if (onClick) {
    return (
      // ignore-theme-hover / btn-unstyled opt out of the chakra-theme purple glow in index.css
      <button type="button" onClick={onClick} className={`${classes} ignore-theme-hover btn-unstyled w-full`}>
        {content}
      </button>
    );
  }
  const Tag = as;
  return <Tag className={classes}>{content}</Tag>;
};

export default SacredCard;
