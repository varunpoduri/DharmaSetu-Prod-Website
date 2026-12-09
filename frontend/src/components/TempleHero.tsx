import React from 'react';
import { I18nContent, Language, User } from '../types';
import { LanguageSwitcher } from './LanguageSwitcher';
import { DharmaLogo, BrandWordmark } from './DharmaLogo';
import { PRIMARY_NAV } from '../routes';
import { BTN_PRIMARY, BTN_SECONDARY, CONTAINER, linkTo } from './Section';

interface TempleHeroProps {
    t?: I18nContent;
    currentLang: Language;
    setLang: (lang: Language) => void;
    currentUser: User | null;
    onLoginClick: () => void;
    onMenuClick?: () => void;
}

/** Desktop links: the live modules (Home is the logo). */
const NAV = PRIMARY_NAV.filter(item => item.route !== 'home');

/**
 * Home hero. On desktop it also carries the site bar, because the global
 * Header is hidden on Home at md and above.
 */
export const TempleHero: React.FC<TempleHeroProps> = ({ currentLang, setLang, currentUser, onLoginClick, onMenuClick }) => {
    const firstName = currentUser?.name?.split(' ')[0];

    return (
        <section aria-labelledby="home-hero-title" className="relative overflow-hidden border-b border-ds-border bg-ds-parchment">
            {/* Site bar (desktop only) */}
            <div className="relative z-10 hidden border-b border-ds-border/70 md:block">
                <div className={`${CONTAINER} flex h-20 items-center justify-between gap-6`}>
                    <div className="flex items-center gap-3">
                        {onMenuClick ? (
                            <button
                                type="button"
                                onClick={onMenuClick}
                                aria-label="Open menu"
                                className="flex h-11 w-11 cursor-pointer items-center justify-center rounded-full border border-ds-border bg-white text-ds-text transition-colors hover:border-ds-gold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ds-maroon"
                            >
                                <svg aria-hidden="true" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.6}>
                                    <path strokeLinecap="round" d="M4 7h16M4 12h16M4 17h16" />
                                </svg>
                            </button>
                        ) : null}
                        <a
                            {...linkTo('home')}
                            aria-label="Dharma Setu home"
                            className="flex items-center gap-3 rounded-md focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ds-maroon"
                        >
                            <DharmaLogo size="md" />
                            <BrandWordmark height={20} className="hidden lg:inline-block" />
                        </a>
                    </div>

                    <nav aria-label="Main" className="hidden items-center gap-1 lg:flex">
                        {NAV.map(item => (
                            <a
                                key={item.route}
                                {...linkTo(item.route)}
                                className="rounded-md px-3 py-2 text-[15px] font-medium text-ds-text-muted transition-colors hover:text-ds-maroon focus-visible:outline-2 focus-visible:outline-ds-maroon"
                            >
                                {item.label}
                            </a>
                        ))}
                    </nav>

                    <div className="flex items-center gap-3">
                        <LanguageSwitcher currentLang={currentLang} setLang={setLang} />
                        {currentUser ? (
                            <a {...linkTo('settings')} className={`${BTN_SECONDARY} min-h-10 px-5 text-sm`}>
                                {firstName ? `Profile · ${firstName}` : 'Profile'}
                            </a>
                        ) : (
                            <button type="button" onClick={onLoginClick} className={`${BTN_SECONDARY} min-h-10 px-5 text-sm`}>
                                Sign in
                            </button>
                        )}
                    </div>
                </div>
            </div>

            {/* Faint mandala watermark, static, under 6% opacity */}
            <svg
                aria-hidden="true"
                viewBox="0 0 200 200"
                className="pointer-events-none absolute -left-40 top-24 hidden h-[520px] w-[520px] text-ds-gold-ink opacity-[0.06] md:block"
            >
                <g fill="none" stroke="currentColor" strokeWidth="0.4">
                    <circle cx="100" cy="100" r="96" />
                    <circle cx="100" cy="100" r="78" />
                    <circle cx="100" cy="100" r="52" />
                    {Array.from({ length: 16 }).map((_, i) => (
                        <path key={i} d="M100 22 C112 48 112 64 100 78 C88 64 88 48 100 22Z" transform={`rotate(${i * 22.5} 100 100)`} />
                    ))}
                </g>
            </svg>

            <div className={`${CONTAINER} relative grid items-center gap-12 py-14 md:grid-cols-[1.15fr_0.85fr] md:py-20 lg:gap-16`}>
                {/* Text */}
                <div className="text-center md:text-left">
                    <p className="text-xs font-semibold uppercase tracking-[0.28em] text-ds-gold-ink">Sanatana Dharma, online</p>
                    <h1
                        id="home-hero-title"
                        className="mt-5 font-cormorant text-[2.5rem] font-semibold leading-[1.05] text-ds-text text-balance sm:text-5xl lg:text-[3.5rem]"
                    >
                        Seva, study and sadhana, wherever you are
                    </h1>
                    <p className="mx-auto mt-6 max-w-xl text-base leading-relaxed text-ds-text-muted sm:text-lg md:mx-0">
                        Book a pooja at a temple in India with the sankalpa in your name, order pooja essentials,
                        learn from the scriptures and keep a short daily practice.
                    </p>
                    <div className="mt-9 flex flex-col items-stretch gap-3 sm:flex-row sm:items-center sm:justify-center md:justify-start">
                        <a {...linkTo('divyaMarga')} className={`${BTN_PRIMARY} px-8`}>
                            Book a seva
                        </a>
                        <a {...linkTo('mart')} className={`${BTN_SECONDARY} px-8`}>
                            Visit Dharma Mart
                        </a>
                    </div>
                </div>

                {/* Arched "darshan window": the one signature element of the page */}
                <figure className="mx-auto w-full max-w-[260px] sm:max-w-[340px] md:max-w-[400px]">
                    <div className="rounded-t-[999px] border border-ds-gold/70 p-2.5">
                        <div className="relative aspect-[4/5] overflow-hidden rounded-t-[999px] bg-ds-border">
                            <img
                                src="/images/home__hero__temple-hero-slide-1__16x9.webp"
                                alt="Painting of temple spires on a river ghat at sunrise, with a lit diya and a hanging temple bell in the foreground"
                                width={1376}
                                height={768}
                                fetchPriority="high"
                                className="h-full w-full object-cover object-[38%_center]"
                            />
                        </div>
                    </div>
                    <figcaption className="mt-3 text-center text-xs tracking-wide text-ds-text-muted">
                        Dawn on the ghats · painting
                    </figcaption>
                </figure>
            </div>
        </section>
    );
};
