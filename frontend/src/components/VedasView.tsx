import React, { useEffect } from 'react';
import { I18nContent, View } from '../types';
import { navigate, routeToPath } from '../routes';
import { VEDAS, getVeda, Veda, VedaStructure, VedaSukta } from '../data/vedas';

interface VedasViewProps {
  t: I18nContent;
  /** Route id: 'rigveda' | 'yajurveda' | 'samaveda' | 'atharvaveda'. Absent = index. */
  id?: string | null;
  onNavigate?: (view: View, id?: string | number) => void;
}

/* House palette ----------------------------------------------------------- */
// paper #FAF5ED · card #FFFFFF · rule #E8DFC9 · ink #3B0F0F · body #5C4A3A
// maroon #6B1717 · gold #D4AF37 (decorative only: rules, dots, bars)

/** Devanagari runs use the sans stack, which loads Noto Sans Devanagari. */
const DEVA = 'font-sans';

const REVIEW_NOTE = 'Content is being reviewed by a Vedic scholar before launch.';

const SECTIONS = [
  { id: 'overview', label: 'Overview' },
  { id: 'structure', label: 'Structure' },
  { id: 'shakhas', label: 'Shakhas' },
  { id: 'texts', label: 'Texts' },
  { id: 'suktas', label: 'Suktas' },
  { id: 'deities', label: 'Deities' },
  { id: 'upaveda', label: 'Upaveda & priest' },
  { id: 'facts', label: 'Did you know' },
] as const;

const prefersReducedMotion = () =>
  typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

const scrollToSection = (sectionId: string) => {
  document.getElementById(`veda-${sectionId}`)?.scrollIntoView({
    behavior: prefersReducedMotion() ? 'auto' : 'smooth',
    block: 'start',
  });
};

/** A real link (crawlable, opens in a new tab) that routes in-app on a plain click. */
const RouteLink = ({
  view, id, onGo, className, children, ariaLabel,
}: {
  view: View;
  id?: string;
  onGo: (view: View, id?: string) => void;
  className?: string;
  children: React.ReactNode;
  ariaLabel?: string;
}) => (
  <a
    href={routeToPath(view, id)}
    aria-label={ariaLabel}
    className={className}
    onClick={(e) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      e.preventDefault();
      onGo(view, id);
    }}
  >
    {children}
  </a>
);

const ReviewNote = () => (
  <p
    role="note"
    className="flex items-start gap-3 rounded-xl border border-[#E8DFC9] border-l-4 border-l-[#D4AF37] bg-white px-4 py-3 font-serif text-sm text-[#5C4A3A]"
  >
    <span aria-hidden="true" className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-[#D4AF37]" />
    <span>{REVIEW_NOTE}</span>
  </p>
);

const SectionHeading = ({ id, eyebrow, title }: { id: string; eyebrow?: string; title: string }) => (
  <div className="mb-5">
    {eyebrow && (
      <p className="font-serif text-xs font-semibold uppercase tracking-[0.2em] text-[#6B1717]">{eyebrow}</p>
    )}
    <h2 id={`veda-${id}-title`} className="font-cormorant text-3xl sm:text-4xl font-bold text-[#3B0F0F] leading-tight">
      {title}
    </h2>
    <div aria-hidden="true" className="mt-2 h-px w-16 bg-[#D4AF37]" />
  </div>
);

const StatRow = ({ stats, size = 'lg' }: { stats: Veda['headline']; size?: 'lg' | 'sm' }) => (
  <dl className={`grid gap-px overflow-hidden rounded-xl border border-[#E8DFC9] bg-[#E8DFC9] ${stats.length === 2 ? 'grid-cols-2' : 'grid-cols-3'}`}>
    {stats.map((s) => (
      <div key={s.label} className="flex flex-col-reverse bg-white px-3 py-3 text-center">
        <dt className="mt-0.5 font-serif text-xs text-[#5C4A3A] leading-snug">{s.label}</dt>
        <dd className={`font-cormorant font-bold text-[#6B1717] leading-none ${size === 'lg' ? 'text-3xl sm:text-4xl' : 'text-2xl'}`}>
          {s.value}
        </dd>
      </div>
    ))}
  </dl>
);

/* ------------------------------------------------------------------------ */
/* Index                                                                    */
/* ------------------------------------------------------------------------ */

const VedaIndex = ({ t, onGo }: { t: I18nContent; onGo: (view: View, id?: string) => void }) => (
  <div className="mx-auto max-w-6xl px-4 pt-8 pb-32 sm:px-8 md:pb-16 animate-fade-in">
    <header className="mx-auto max-w-3xl text-center">
      <p className="font-serif text-xs font-semibold uppercase tracking-[0.25em] text-[#6B1717]">Shruti · Sanatana scriptures</p>
      <h1 className="mt-3 font-cormorant text-5xl sm:text-6xl font-bold text-[#3B0F0F] leading-none">{t.vedasTitle}</h1>
      <p lang="sa" className={`${DEVA} mt-3 text-2xl sm:text-3xl font-semibold text-[#6B1717]`}>
        ऋग्वेद · यजुर्वेद · सामवेद · अथर्ववेद
      </p>
      <p className="mt-4 font-serif text-base sm:text-lg text-[#5C4A3A] leading-relaxed">
        How each Veda is built, which rishis saw its hymns, the gods it praises, and the texts that grew around it.
      </p>
      <div className="mt-6 text-left">
        <ReviewNote />
      </div>
    </header>

    <ul className="mt-10 grid grid-cols-1 gap-6 lg:grid-cols-2">
      {VEDAS.map((veda) => (
        <li key={veda.id}>
          <article
            aria-labelledby={`veda-card-${veda.id}`}
            className="group flex h-full flex-col rounded-2xl border border-[#E8DFC9] bg-white p-6 sm:p-8 shadow-[0_8px_30px_rgba(107,23,23,0.05)] transition-colors hover:border-[#D4AF37]"
          >
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div>
                <p lang="sa" className={`${DEVA} text-4xl sm:text-5xl font-bold text-[#6B1717] leading-tight`}>
                  {veda.devanagari}
                </p>
                <h2 id={`veda-card-${veda.id}`} className="mt-1 font-cormorant text-2xl sm:text-3xl font-bold text-[#3B0F0F]">
                  {veda.name}
                  {veda.transliteration !== veda.name && (
                    <span className="ml-2 font-serif text-base font-normal italic text-[#5C4A3A]">{veda.transliteration}</span>
                  )}
                </h2>
              </div>
              <p className="shrink-0 rounded-full border border-[#E8DFC9] bg-[#FAF5ED] px-3 py-1 font-serif text-xs text-[#5C4A3A]">
                Priest: <span className="font-semibold text-[#3B0F0F]">{veda.priest.title}</span>
              </p>
            </div>

            <p className="mt-3 font-serif text-base text-[#5C4A3A] leading-relaxed">{veda.epithet}</p>

            <div className="mt-5">
              <StatRow stats={veda.headline} size="sm" />
            </div>

            <div className="mt-auto flex flex-col gap-3 pt-6 sm:flex-row">
              <RouteLink
                view="library"
                id={veda.id}
                onGo={onGo}
                className="inline-flex flex-1 items-center justify-center gap-2 rounded-full bg-[#6B1717] px-5 py-3 font-serif text-sm font-semibold text-white transition-colors hover:bg-[#3B0F0F] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#6B1717]"
              >
                Open the {veda.name} overview <span aria-hidden="true">→</span>
              </RouteLink>
              <RouteLink
                view="bookReader"
                id={veda.contentKey}
                onGo={onGo}
                ariaLabel={`${t.readNow}: ${veda.name}`}
                className="inline-flex items-center justify-center rounded-full border border-[#E8DFC9] bg-[#FAF5ED] px-5 py-3 font-serif text-sm font-semibold text-[#3B0F0F] transition-colors hover:border-[#6B1717] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#6B1717]"
              >
                {t.readNow}
              </RouteLink>
            </div>
          </article>
        </li>
      ))}
    </ul>

    <aside className="mx-auto mt-12 max-w-2xl rounded-2xl border border-[#E8DFC9] bg-white p-6 text-center">
      <h2 className="font-cormorant text-2xl font-bold text-[#3B0F0F]">{t.spiritualTriviaTitle}</h2>
      <p className="mt-2 font-serif text-sm text-[#5C4A3A] leading-relaxed">{t.spiritualTriviaContent}</p>
    </aside>
  </div>
);

/* ------------------------------------------------------------------------ */
/* Detail                                                                   */
/* ------------------------------------------------------------------------ */

/** The signature element: each division drawn to scale, so the shape of the text is visible. */
const DivisionBars = ({ divisions }: { divisions: NonNullable<VedaStructure['divisions']> }) => {
  const max = Math.max(...divisions.items.map((d) => d.count));
  return (
    <figure className="mt-6">
      <figcaption className="mb-3 font-serif text-sm font-semibold text-[#3B0F0F]">{divisions.caption}</figcaption>
      <ol className="space-y-3">
        {divisions.items.map((d) => (
          <li key={d.label} className="grid grid-cols-[6.5rem_1fr] items-start gap-x-3 sm:grid-cols-[8rem_1fr]">
            <span className="pt-0.5 font-cormorant text-lg font-bold text-[#3B0F0F] leading-tight">{d.label}</span>
            <div>
              <div className="flex items-center gap-2">
                <div className="h-3 flex-1 rounded-full bg-[#FAF5ED]" aria-hidden="true">
                  <div
                    className={`h-3 rounded-full ${d.highlight ? 'bg-[#D4AF37]' : 'bg-[#6B1717]'}`}
                    style={{ width: `${Math.max(4, (d.count / max) * 100)}%` }}
                  />
                </div>
                <span className="w-24 shrink-0 text-right font-serif text-sm font-semibold text-[#3B0F0F]">
                  {d.count.toLocaleString('en-IN')} <span className="font-normal text-[#5C4A3A]">{d.unit}</span>
                </span>
              </div>
              {d.note && <p className="mt-1 font-serif text-xs text-[#5C4A3A] leading-snug">{d.note}</p>}
            </div>
          </li>
        ))}
      </ol>
    </figure>
  );
};

const RishiCell = ({ s }: { s: VedaSukta }) =>
  s.rishi ? <>{s.rishi}</> : <span className="italic text-[#5C4A3A]">Attribution varies</span>;

const SuktaTable = ({ suktas }: { suktas: VedaSukta[] }) => (
  <>
    {/* Desktop and tablet: a real table */}
    <div className="hidden overflow-hidden rounded-2xl border border-[#E8DFC9] bg-white md:block">
      <table className="w-full border-collapse text-left font-serif text-sm">
        <caption className="sr-only">Notable suktas with location, rishi, deity and meaning</caption>
        <thead className="bg-[#FAF5ED] text-[#3B0F0F]">
          <tr>
            <th scope="col" className="px-4 py-3 font-semibold">Sukta</th>
            <th scope="col" className="px-4 py-3 font-semibold">Location</th>
            <th scope="col" className="px-4 py-3 font-semibold">Rishi (drashta)</th>
            <th scope="col" className="px-4 py-3 font-semibold">Deity</th>
            <th scope="col" className="px-4 py-3 font-semibold">Meaning</th>
          </tr>
        </thead>
        <tbody>
          {suktas.map((s) => (
            <tr key={s.name} className="border-t border-[#E8DFC9] align-top text-[#5C4A3A]">
              <th scope="row" className="px-4 py-4 font-normal">
                <span className="block font-cormorant text-lg font-bold text-[#3B0F0F] leading-tight">{s.name}</span>
                {s.incipit && (
                  <span lang="sa" className={`${DEVA} mt-1 block text-sm text-[#6B1717]`}>{s.incipit}</span>
                )}
              </th>
              <td className="px-4 py-4 font-semibold text-[#3B0F0F]">{s.location}</td>
              <td className="px-4 py-4"><RishiCell s={s} /></td>
              <td className="px-4 py-4">{s.deity}</td>
              <td className="px-4 py-4 leading-relaxed">{s.meaning}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>

    {/* Mobile: one card per sukta */}
    <ul className="space-y-4 md:hidden">
      {suktas.map((s) => (
        <li key={s.name} className="rounded-2xl border border-[#E8DFC9] bg-white p-4">
          <h3 className="font-cormorant text-xl font-bold text-[#3B0F0F] leading-tight">{s.name}</h3>
          {s.incipit && <p lang="sa" className={`${DEVA} mt-1 text-base text-[#6B1717]`}>{s.incipit}</p>}
          <dl className="mt-3 grid grid-cols-[5.5rem_1fr] gap-x-3 gap-y-1.5 font-serif text-sm">
            <dt className="text-[#5C4A3A]">Location</dt>
            <dd className="font-semibold text-[#3B0F0F]">{s.location}</dd>
            <dt className="text-[#5C4A3A]">Rishi</dt>
            <dd className="text-[#3B0F0F]"><RishiCell s={s} /></dd>
            <dt className="text-[#5C4A3A]">Deity</dt>
            <dd className="text-[#3B0F0F]">{s.deity}</dd>
          </dl>
          <p className="mt-3 border-t border-[#E8DFC9] pt-3 font-serif text-sm text-[#5C4A3A] leading-relaxed">{s.meaning}</p>
        </li>
      ))}
    </ul>
  </>
);

const VedaDetail = ({ veda, t, onGo }: { veda: Veda; t: I18nContent; onGo: (view: View, id?: string) => void }) => {
  const index = VEDAS.findIndex((v) => v.id === veda.id);
  const prev = VEDAS[(index + VEDAS.length - 1) % VEDAS.length];
  const next = VEDAS[(index + 1) % VEDAS.length];
  const simple = t[`${veda.id}KidDesc` as keyof I18nContent] as string | undefined;
  const section = (id: string) => ({ id: `veda-${id}`, 'aria-labelledby': `veda-${id}-title`, className: 'scroll-mt-24' });

  return (
    <article className="animate-fade-in pb-32 md:pb-16">
      {/* Hero */}
      <header className="border-b border-[#E8DFC9] bg-white">
        <div className="mx-auto max-w-5xl px-4 pt-6 pb-8 sm:px-8">
          <nav aria-label="Breadcrumb" className="font-serif text-sm">
            <RouteLink
              view="library"
              onGo={onGo}
              className="inline-flex items-center gap-1 font-semibold text-[#6B1717] underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#6B1717]"
            >
              <span aria-hidden="true">←</span> All four Vedas
            </RouteLink>
          </nav>

          <div className="mt-5">
            <ReviewNote />
          </div>

          <div className="mt-8 grid gap-8 md:grid-cols-[1fr_minmax(0,22rem)] md:items-end">
            <div>
              <p lang="sa" className={`${DEVA} text-6xl sm:text-7xl font-bold text-[#6B1717] leading-none`}>{veda.devanagari}</p>
              <h1 className="mt-3 font-cormorant text-4xl sm:text-5xl font-bold text-[#3B0F0F] leading-tight">
                {veda.name}
                {veda.transliteration !== veda.name && (
                  <span className="ml-3 font-serif text-xl font-normal italic text-[#5C4A3A]">{veda.transliteration}</span>
                )}
              </h1>
              <p className="mt-2 max-w-xl font-serif text-lg text-[#5C4A3A] leading-relaxed">{veda.epithet}</p>
            </div>
            <div>
              <StatRow stats={veda.headline} />
              <RouteLink
                view="bookReader"
                id={veda.contentKey}
                onGo={onGo}
                className="mt-4 flex w-full items-center justify-center gap-2 rounded-full bg-[#6B1717] px-5 py-3 font-serif text-sm font-semibold text-white transition-colors hover:bg-[#3B0F0F] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#6B1717]"
              >
                {t.readNow}: {veda.name} <span aria-hidden="true">→</span>
              </RouteLink>
            </div>
          </div>
        </div>
      </header>

      {/* In-page navigation */}
      <nav aria-label={`${veda.name} sections`} className="sticky top-0 z-10 border-b border-[#E8DFC9] bg-[#FAF5ED]/95 backdrop-blur">
        <ul className="mx-auto flex max-w-5xl gap-2 overflow-x-auto px-4 py-3 sm:px-8 [scrollbar-width:none]">
          {SECTIONS.map((s) => (
            <li key={s.id} className="shrink-0">
              <button
                type="button"
                onClick={() => scrollToSection(s.id)}
                className="rounded-full border border-[#E8DFC9] bg-white px-3.5 py-1.5 font-serif text-sm text-[#3B0F0F] transition-colors hover:border-[#6B1717] hover:text-[#6B1717] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#6B1717]"
              >
                {s.label}
              </button>
            </li>
          ))}
        </ul>
      </nav>

      <div className="mx-auto max-w-5xl space-y-14 px-4 pt-10 sm:px-8">
        {/* Overview */}
        <section {...section('overview')}>
          <SectionHeading id="overview" eyebrow={veda.name} title="Overview" />
          <div className="grid gap-6 md:grid-cols-[1fr_18rem]">
            <div className="space-y-4 font-serif text-base sm:text-lg text-[#5C4A3A] leading-relaxed">
              {veda.overview.map((p) => <p key={p.slice(0, 32)}>{p}</p>)}
            </div>
            {simple && (
              <aside className="self-start rounded-2xl border border-[#E8DFC9] bg-white p-5">
                <h3 className="font-cormorant text-xl font-bold text-[#3B0F0F]">In simple words</h3>
                <p className="mt-2 font-serif text-sm text-[#5C4A3A] leading-relaxed">{simple}</p>
              </aside>
            )}
          </div>
        </section>

        {/* Structure */}
        <section {...section('structure')}>
          <SectionHeading id="structure" eyebrow="How it is arranged" title="Structure" />
          <div className="space-y-6">
            {veda.structures.map((s) => (
              <div key={s.title} className="rounded-2xl border border-[#E8DFC9] bg-white p-5 sm:p-7">
                <h3 className="font-cormorant text-2xl font-bold text-[#3B0F0F]">{s.title}</h3>
                <p className="mt-2 font-serif text-base text-[#5C4A3A] leading-relaxed">{s.summary}</p>
                <div className="mt-5 max-w-lg">
                  <StatRow stats={s.stats} size="sm" />
                </div>
                {s.divisions && <DivisionBars divisions={s.divisions} />}
                {s.divisions?.items.some((d) => d.highlight) && (
                  <p className="mt-3 flex flex-wrap items-center gap-x-2 gap-y-1 font-serif text-xs text-[#5C4A3A]">
                    <span aria-hidden="true" className="inline-block h-2.5 w-5 rounded-full bg-[#D4AF37]" /> Family books
                    <span aria-hidden="true" className="ml-3 inline-block h-2.5 w-5 rounded-full bg-[#6B1717]" /> Other mandalas
                  </p>
                )}
                {s.notes && (
                  <ul className="mt-5 space-y-2 border-t border-[#E8DFC9] pt-4 font-serif text-sm text-[#5C4A3A] leading-relaxed">
                    {s.notes.map((n) => (
                      <li key={n} className="flex gap-2">
                        <span aria-hidden="true" className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[#D4AF37]" />
                        <span>{n}</span>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            ))}
          </div>
        </section>

        {/* Shakhas */}
        <section {...section('shakhas')}>
          <SectionHeading id="shakhas" eyebrow="Recensions" title="Shakhas that survive" />
          <p className="mb-5 max-w-3xl font-serif text-base text-[#5C4A3A] leading-relaxed">{veda.shakhaIntro}</p>
          <ul className="grid gap-4 sm:grid-cols-2">
            {veda.shakhas.map((s) => (
              <li key={s.name} className="rounded-2xl border border-[#E8DFC9] bg-white p-5">
                <h3 className="font-cormorant text-xl font-bold text-[#3B0F0F]">{s.name}</h3>
                <p className="mt-1 font-serif text-sm text-[#5C4A3A] leading-relaxed">{s.status}</p>
              </li>
            ))}
          </ul>
        </section>

        {/* Associated texts — the four layers, from mantra to philosophy */}
        <section {...section('texts')}>
          <SectionHeading id="texts" eyebrow="Samhita → Brahmana → Aranyaka → Upanishad" title="Associated texts" />
          <ol className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {veda.texts.map((g) => (
              <li key={g.kind} className="rounded-2xl border border-[#E8DFC9] border-t-4 border-t-[#6B1717] bg-white p-5">
                <h3 className="font-cormorant text-xl font-bold text-[#3B0F0F]">{g.kind}</h3>
                <ul className="mt-3 space-y-3 font-serif text-sm">
                  {g.items.map((item) => (
                    <li key={item.name}>
                      <span className="font-semibold text-[#3B0F0F]">{item.name}</span>
                      {item.note && <span className="mt-0.5 block text-xs text-[#5C4A3A] leading-snug">{item.note}</span>}
                    </li>
                  ))}
                </ul>
              </li>
            ))}
          </ol>
        </section>

        {/* Notable suktas */}
        <section {...section('suktas')}>
          <SectionHeading id="suktas" eyebrow="Seen by the rishis" title="Notable suktas and passages" />
          <SuktaTable suktas={veda.suktas} />
        </section>

        {/* Deities */}
        <section {...section('deities')}>
          <SectionHeading id="deities" eyebrow="Devatas" title="Main deities" />
          <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {veda.deities.map((d) => (
              <li key={d.name} className="rounded-2xl border border-[#E8DFC9] bg-white p-5">
                <h3 className="font-cormorant text-xl font-bold text-[#6B1717]">{d.name}</h3>
                <p className="mt-1 font-serif text-sm text-[#5C4A3A] leading-relaxed">{d.note}</p>
              </li>
            ))}
          </ul>
        </section>

        {/* Upaveda and priest */}
        <section {...section('upaveda')}>
          <SectionHeading id="upaveda" eyebrow="In practice" title="Upaveda and priest" />
          <div className="grid gap-4 md:grid-cols-2">
            <div className="rounded-2xl border border-[#E8DFC9] bg-white p-6">
              <p className="font-serif text-xs font-semibold uppercase tracking-[0.2em] text-[#6B1717]">Upaveda</p>
              <h3 className="mt-2 font-cormorant text-2xl font-bold text-[#3B0F0F]">
                {veda.upaveda.name}{' '}
                <span lang="sa" className={`${DEVA} text-lg font-semibold text-[#6B1717]`}>{veda.upaveda.devanagari}</span>
              </h3>
              <p className="mt-2 font-serif text-sm text-[#5C4A3A] leading-relaxed">{veda.upaveda.note}</p>
            </div>
            <div className="rounded-2xl border border-[#E8DFC9] bg-white p-6">
              <p className="font-serif text-xs font-semibold uppercase tracking-[0.2em] text-[#6B1717]">Priest (ritvij)</p>
              <h3 className="mt-2 font-cormorant text-2xl font-bold text-[#3B0F0F]">
                {veda.priest.title}{' '}
                <span lang="sa" className={`${DEVA} text-lg font-semibold text-[#6B1717]`}>{veda.priest.devanagari}</span>
              </h3>
              <p className="mt-2 font-serif text-sm text-[#5C4A3A] leading-relaxed">{veda.priest.role}</p>
            </div>
          </div>
        </section>

        {/* Fun facts */}
        <section {...section('facts')}>
          <SectionHeading id="facts" eyebrow="Fun facts" title="Did you know?" />
          <ul className="grid gap-4 md:grid-cols-2">
            {veda.funFacts.map((f) => (
              <li key={f} className="flex gap-3 rounded-2xl border border-[#E8DFC9] bg-white p-5 font-serif text-base text-[#5C4A3A] leading-relaxed">
                <span aria-hidden="true" className="mt-2 h-2 w-2 shrink-0 rotate-45 bg-[#D4AF37]" />
                <span>{f}</span>
              </li>
            ))}
          </ul>
        </section>

        {/* Next / previous */}
        <nav aria-label="Other Vedas" className="grid gap-4 border-t border-[#E8DFC9] pt-8 sm:grid-cols-2">
          {[{ v: prev, dir: 'Previous' }, { v: next, dir: 'Next' }].map(({ v, dir }) => (
            <RouteLink
              key={dir}
              view="library"
              id={v.id}
              onGo={onGo}
              className={`rounded-2xl border border-[#E8DFC9] bg-white p-5 transition-colors hover:border-[#6B1717] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#6B1717] ${dir === 'Next' ? 'sm:text-right' : ''}`}
            >
              <span className="block font-serif text-xs font-semibold uppercase tracking-[0.2em] text-[#6B1717]">{dir}</span>
              <span className="mt-1 block font-cormorant text-2xl font-bold text-[#3B0F0F]">
                {v.name} <span lang="sa" className={`${DEVA} text-lg font-semibold text-[#6B1717]`}>{v.devanagari}</span>
              </span>
            </RouteLink>
          ))}
        </nav>
      </div>
    </article>
  );
};

/* ------------------------------------------------------------------------ */

export const VedasView = ({ t, id, onNavigate }: VedasViewProps) => {
  const veda = getVeda(id);

  // New Veda or back to the index: start at the top of the page.
  useEffect(() => {
    document.getElementById('main-content')?.scrollTo({ top: 0 });
  }, [veda?.id]);

  const onGo = (view: View, routeId?: string) => {
    if (onNavigate) onNavigate(view, routeId);
    else navigate(view, routeId);
  };

  return (
    <div className="min-h-full bg-[#FAF5ED]">
      {veda ? <VedaDetail veda={veda} t={t} onGo={onGo} /> : <VedaIndex t={t} onGo={onGo} />}
    </div>
  );
};
