import React, { useEffect, useRef } from 'react';
import { IconMedallion, OrnamentDivider, SacredIcon, type SacredIconName } from '../sacred';
import { getVeda } from '../../data/vedas';
import {
  getScriptureGroup,
  getScriptureTopic,
  groupTopics,
  type ScriptureTopic,
} from '../../data/scriptures';
import { FOCUS_RING, GoFn, prefersReducedMotion, ReviewNote, RouteLink, VEDA_ICON } from './shared';
import { routeToPath } from '../../routes';

/* House palette: paper #FAF5ED · card #FFFFFF · rule #E8DFC9 · ink #3B0F0F · body #5C4A3A
   maroon #6B1717 · gold #E7C056 (rules and dots only) · gold text #7A5C17 */

interface RelatedLink {
  id: string;
  name: string;
  devanagari: string;
  icon: SacredIconName;
}

/** A related slug may be a library topic or one of the four Vedas. */
const resolveRelated = (slug: string): RelatedLink | null => {
  const topic = getScriptureTopic(slug);
  if (topic) return { id: topic.slug, name: topic.name, devanagari: topic.devanagari, icon: topic.icon };
  const veda = getVeda(slug);
  if (veda) return { id: veda.id, name: veda.name, devanagari: veda.devanagari, icon: VEDA_ICON[veda.id] ?? 'om' };
  return null;
};

const scrollToId = (id: string) =>
  document.getElementById(id)?.scrollIntoView({ behavior: prefersReducedMotion() ? 'auto' : 'smooth', block: 'start' });

/** Table of contents entries: the prose sections, then the fixed tail of every page. */
const tocFor = (topic: ScriptureTopic) => [
  ...topic.sections.map((s) => ({ id: s.id, label: s.title })),
  ...(topic.keyTexts.length ? [{ id: 'key-texts', label: 'Key texts' }] : []),
  ...(topic.faqs.length ? [{ id: 'faq', label: 'Questions' }] : []),
  ...(topic.related.length ? [{ id: 'related', label: 'Related' }] : []),
];

const TocList = ({ items, onPick }: { items: { id: string; label: string }[]; onPick?: () => void }) => (
  <ol className="space-y-1 border-l border-ds-border">
    {items.map((it) => (
      <li key={it.id}>
        <a
          href={`#${it.id}`}
          onClick={(e) => {
            e.preventDefault();
            scrollToId(it.id);
            onPick?.();
          }}
          className={`-ml-px block border-l-2 border-transparent py-1 pl-3 text-sm text-ds-text-muted transition-colors hover:border-ds-gold hover:text-ds-maroon ${FOCUS_RING}`}
        >
          {it.label}
        </a>
      </li>
    ))}
  </ol>
);

/** The signature element: the verse set like a line on a palm leaf, between two gold rules. */
const VerseBlock = ({ verse }: { verse: NonNullable<ScriptureTopic['verse']> }) => (
  <figure className="relative my-10 rounded-2xl border border-ds-border bg-white px-5 py-8 text-center sm:px-10">
    <span aria-hidden="true" className="pointer-events-none absolute inset-x-10 top-0 flex items-center justify-center">
      <span className="h-px w-full bg-gradient-to-r from-transparent via-ds-gold to-transparent" />
      <span className="absolute h-1.5 w-1.5 -translate-y-px rotate-45 bg-ds-gold" />
    </span>
    <blockquote>
      <p lang="sa" className="whitespace-pre-line font-deva text-xl leading-[1.9] text-ds-maroon sm:text-2xl">
        {verse.devanagari}
      </p>
      <p className="mx-auto mt-4 max-w-[60ch] whitespace-pre-line font-cormorant text-lg italic leading-snug text-ds-text">
        {verse.roman}
      </p>
      <p className="mx-auto mt-4 max-w-[60ch] text-base leading-relaxed text-ds-text-muted">{verse.meaning}</p>
    </blockquote>
    <figcaption className="mt-5 text-xs font-semibold uppercase tracking-[0.22em] text-ds-gold-ink">{verse.reference}</figcaption>
  </figure>
);

const H2 = ({ id, children }: { id: string; children: React.ReactNode }) => (
  <h2 id={`${id}-title`} className="font-cormorant text-3xl font-semibold leading-tight text-ds-text sm:text-[2.1rem]">
    {children}
  </h2>
);

/** FAQPage and BreadcrumbList structured data for search and answer engines. */
const useStructuredData = (topic: ScriptureTopic, groupName: string, groupOverview: string) => {
  useEffect(() => {
    const origin = window.location.origin;
    const crumbs = [
      { name: 'Vedic Scriptures', path: routeToPath('library') },
      ...(topic.slug === groupOverview ? [] : [{ name: groupName, path: routeToPath('library', groupOverview) }]),
      { name: topic.name, path: routeToPath('library', topic.slug) },
    ];
    const data = [
      {
        '@context': 'https://schema.org',
        '@type': 'BreadcrumbList',
        itemListElement: crumbs.map((c, i) => ({ '@type': 'ListItem', position: i + 1, name: c.name, item: `${origin}${c.path}` })),
      },
      {
        '@context': 'https://schema.org',
        '@type': 'FAQPage',
        mainEntity: topic.faqs.map((f) => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } })),
      },
    ];
    const el = document.createElement('script');
    el.type = 'application/ld+json';
    el.dataset.scripture = topic.slug;
    el.text = JSON.stringify(data);
    document.head.appendChild(el);
    return () => el.remove();
  }, [topic, groupName, groupOverview]);
};

export const ScriptureTopicPage = ({ topic, onGo }: { topic: ScriptureTopic; onGo: GoFn }) => {
  const group = getScriptureGroup(topic.group);
  const topics = groupTopics(topic.group);
  const index = topics.findIndex((t) => t.slug === topic.slug);
  const prev = index > 0 ? topics[index - 1] : null;
  const next = index >= 0 && index < topics.length - 1 ? topics[index + 1] : null;
  const isOverview = group.slugs[0] === topic.slug;
  const toc = tocFor(topic);
  const related = topic.related.map(resolveRelated).filter((r): r is RelatedLink => Boolean(r));
  const [firstSection, ...restSections] = topic.sections;
  const mobileToc = useRef<HTMLDetailsElement>(null);
  useStructuredData(topic, group.name, group.slugs[0]);

  const renderSection = (s: ScriptureTopic['sections'][number]) => (
    <section key={s.id} id={s.id} aria-labelledby={`${s.id}-title`} className="scroll-mt-28">
      <H2 id={s.id}>{s.title}</H2>
      <div className="mt-4 space-y-4 text-[17px] leading-[1.75] text-ds-text-muted">
        {s.paragraphs.map((p) => <p key={p.slice(0, 40)}>{p}</p>)}
      </div>
      {s.points && s.points.length > 0 && (
        <dl className="mt-5 divide-y divide-ds-border overflow-hidden rounded-2xl border border-ds-border bg-white">
          {s.points.map((pt) => (
            <div key={pt.term} className="grid gap-1 px-4 py-3 sm:grid-cols-[minmax(0,11rem)_1fr] sm:gap-4 sm:px-5">
              <dt className="font-cormorant text-lg font-semibold leading-snug text-ds-text">{pt.term}</dt>
              <dd className="text-[15px] leading-relaxed text-ds-text-muted">{pt.text}</dd>
            </div>
          ))}
        </dl>
      )}
    </section>
  );

  return (
    <article className="animate-fade-in pb-32 md:pb-16" aria-labelledby="scripture-title">
      {/* Hero */}
      <header className="border-b border-ds-border bg-white">
        <div className="mx-auto max-w-6xl px-4 pt-6 pb-8 sm:px-8">
          <nav aria-label="Breadcrumb">
            <ol className="flex flex-wrap items-center gap-x-2 gap-y-1 text-sm">
              <li>
                <RouteLink view="library" onGo={onGo} className={`font-semibold text-ds-maroon underline-offset-4 hover:underline ${FOCUS_RING}`}>
                  Vedic Scriptures
                </RouteLink>
              </li>
              {!isOverview && (
                <>
                  <li aria-hidden="true" className="text-ds-gold-ink">/</li>
                  <li>
                    <RouteLink view="library" id={group.slugs[0]} onGo={onGo} className={`font-semibold text-ds-maroon underline-offset-4 hover:underline ${FOCUS_RING}`}>
                      {group.name}
                    </RouteLink>
                  </li>
                </>
              )}
              <li aria-hidden="true" className="text-ds-gold-ink">/</li>
              <li aria-current="page" className="text-ds-text-muted">{topic.shortName ?? topic.name}</li>
            </ol>
          </nav>

          <div className="mt-5">
            <ReviewNote />
          </div>

          <div className="mt-8 grid gap-8 md:grid-cols-[1fr_minmax(0,20rem)] md:items-end">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.28em] text-ds-gold-ink sm:text-xs">{group.name}</p>
              <div className="mt-3 flex items-center gap-4 sm:gap-5">
                <span className="hidden shrink-0 sm:block"><IconMedallion icon={topic.icon} size="lg" /></span>
                <span className="shrink-0 sm:hidden"><IconMedallion icon={topic.icon} size="md" /></span>
                <p lang="sa" className="font-deva text-4xl font-semibold leading-tight text-ds-maroon sm:text-5xl">{topic.devanagari}</p>
              </div>
              <h1 id="scripture-title" className="mt-4 font-cormorant text-4xl font-semibold leading-[1.05] text-ds-text text-balance sm:text-5xl">
                {topic.name}
              </h1>
              <p className="mt-3 max-w-[60ch] text-lg leading-relaxed text-ds-text-muted">{topic.epithet}</p>
            </div>
            {topic.facts.length > 0 && (
              <dl className="divide-y divide-ds-border rounded-2xl border border-ds-border bg-ds-parchment">
                {topic.facts.map((f) => (
                  <div key={f.label} className="px-4 py-3">
                    <dt className="text-[10px] font-semibold uppercase tracking-[0.22em] text-ds-gold-ink">{f.label}</dt>
                    <dd className="mt-0.5 text-[15px] font-semibold leading-snug text-ds-text">{f.value}</dd>
                  </div>
                ))}
              </dl>
            )}
          </div>
        </div>
      </header>

      <div className="mx-auto max-w-6xl px-4 pt-8 sm:px-8 lg:grid lg:grid-cols-[minmax(0,1fr)_15rem] lg:gap-14">
        {/* Phone and tablet: contents in a disclosure */}
        <details ref={mobileToc} className="group mb-8 rounded-2xl border border-ds-border bg-white lg:hidden">
          <summary className={`flex cursor-pointer list-none items-center justify-between px-4 py-3 text-sm font-semibold text-ds-text ${FOCUS_RING} [&::-webkit-details-marker]:hidden`}>
            On this page
            <span aria-hidden="true" className="text-ds-gold-ink transition-transform group-open:rotate-180">▾</span>
          </summary>
          <div className="px-4 pb-4">
            <TocList items={toc} onPick={() => { if (mobileToc.current) mobileToc.current.open = false; }} />
          </div>
        </details>

        <div className="min-w-0 max-w-[70ch] space-y-12">
          {firstSection && renderSection(firstSection)}
          {topic.verse && <VerseBlock verse={topic.verse} />}
          {restSections.map(renderSection)}

          {/* Overview pages list every page of the collection */}
          {isOverview && topics.length > 1 && (
            <section id="in-this-collection" aria-labelledby="in-this-collection-title" className="scroll-mt-28">
              <H2 id="in-this-collection">In this collection</H2>
              <ul className="mt-5 grid gap-3 sm:grid-cols-2">
                {topics.filter((t) => t.slug !== topic.slug).map((t) => (
                  <li key={t.slug}>
                    <RouteLink
                      view="library"
                      id={t.slug}
                      onGo={onGo}
                      className={`flex h-full items-center gap-3 rounded-2xl border border-ds-border bg-white p-3 transition-colors hover:border-[#D9C48E] ${FOCUS_RING}`}
                    >
                      <IconMedallion icon={t.icon} size="sm" className="shrink-0" />
                      <span className="min-w-0">
                        <span className="block font-cormorant text-lg font-semibold leading-snug text-ds-text">{t.name}</span>
                        <span lang="sa" className="block font-deva text-sm text-ds-maroon">{t.devanagari}</span>
                      </span>
                    </RouteLink>
                  </li>
                ))}
              </ul>
            </section>
          )}

          {topic.keyTexts.length > 0 && (
            <section id="key-texts" aria-labelledby="key-texts-title" className="scroll-mt-28">
              <H2 id="key-texts">Key texts</H2>
              <ul className="mt-5 space-y-3">
                {topic.keyTexts.map((k) => (
                  <li key={k.name} className="rounded-2xl border border-ds-border border-l-4 border-l-ds-maroon bg-white px-4 py-3 sm:px-5">
                    <p className="font-cormorant text-xl font-semibold leading-snug text-ds-text">
                      {k.name}
                      {k.devanagari && (
                        <span lang="sa" className="ml-2 font-deva text-base font-normal text-ds-maroon">{k.devanagari}</span>
                      )}
                    </p>
                    <p className="mt-1 text-[15px] leading-relaxed text-ds-text-muted">{k.note}</p>
                  </li>
                ))}
              </ul>
            </section>
          )}

          {topic.faqs.length > 0 && (
            <section id="faq" aria-labelledby="faq-title" className="scroll-mt-28">
              <H2 id="faq">Questions</H2>
              <dl className="mt-5 divide-y divide-ds-border border-y border-ds-border">
                {topic.faqs.map((f) => (
                  <div key={f.q} className="py-5">
                    <dt className="font-cormorant text-xl font-semibold leading-snug text-ds-text">{f.q}</dt>
                    <dd className="mt-2 text-base leading-relaxed text-ds-text-muted">{f.a}</dd>
                  </div>
                ))}
              </dl>
            </section>
          )}

          {related.length > 0 && (
            <section id="related" aria-labelledby="related-title" className="scroll-mt-28">
              <H2 id="related">Related</H2>
              <ul className="mt-5 flex flex-wrap gap-2">
                {related.map((r) => (
                  <li key={r.id}>
                    <RouteLink
                      view="library"
                      id={r.id}
                      onGo={onGo}
                      className={`inline-flex items-center gap-2 rounded-full border border-ds-border bg-white px-4 py-2 text-sm font-semibold text-ds-text transition-colors hover:border-ds-maroon hover:text-ds-maroon ${FOCUS_RING}`}
                    >
                      <SacredIcon name={r.icon} size={18} className="shrink-0 text-ds-gold-ink" />
                      {r.name}
                    </RouteLink>
                  </li>
                ))}
              </ul>
            </section>
          )}

          {/* Previous / next within the collection */}
          {(prev || next) && (
            <nav aria-label={`More from ${group.name}`} className="grid gap-4 border-t border-ds-border pt-8 sm:grid-cols-2">
              {prev ? (
                <RouteLink view="library" id={prev.slug} onGo={onGo} className={`rounded-2xl border border-ds-border bg-white p-5 transition-colors hover:border-ds-maroon ${FOCUS_RING}`}>
                  <span className="block text-xs font-semibold uppercase tracking-[0.2em] text-ds-gold-ink">
                    <span aria-hidden="true">← </span>Previous
                  </span>
                  <span className="mt-1 block font-cormorant text-2xl font-semibold leading-tight text-ds-text">{prev.name}</span>
                </RouteLink>
              ) : <span className="hidden sm:block" />}
              {next && (
                <RouteLink view="library" id={next.slug} onGo={onGo} className={`rounded-2xl border border-ds-border bg-white p-5 transition-colors hover:border-ds-maroon sm:text-right ${FOCUS_RING}`}>
                  <span className="block text-xs font-semibold uppercase tracking-[0.2em] text-ds-gold-ink">
                    Next<span aria-hidden="true"> →</span>
                  </span>
                  <span className="mt-1 block font-cormorant text-2xl font-semibold leading-tight text-ds-text">{next.name}</span>
                </RouteLink>
              )}
            </nav>
          )}
        </div>

        {/* Desktop: sticky contents and the collection */}
        <aside className="hidden lg:block" aria-label="On this page">
          <div className="sticky top-24 space-y-8">
            <div>
              <p className="mb-3 text-[11px] font-semibold uppercase tracking-[0.24em] text-ds-gold-ink">On this page</p>
              <TocList items={toc} />
            </div>
            {topics.length > 1 && (
              <div>
                <OrnamentDivider width={120} className="-ml-1 mb-4" />
                <p className="mb-3 text-[11px] font-semibold uppercase tracking-[0.24em] text-ds-gold-ink">{group.name}</p>
                <ol className="max-h-[50vh] space-y-0.5 overflow-y-auto pr-1">
                  {topics.map((t) => {
                    const current = t.slug === topic.slug;
                    return (
                      <li key={t.slug}>
                        <RouteLink
                          view="library"
                          id={t.slug}
                          onGo={onGo}
                          ariaCurrent={current ? 'page' : undefined}
                          className={`block rounded-lg px-2 py-1 text-sm transition-colors ${current ? 'bg-ds-parchment font-semibold text-ds-maroon' : 'text-ds-text-muted hover:text-ds-maroon'} ${FOCUS_RING}`}
                        >
                          {t.shortName ?? t.name}
                        </RouteLink>
                      </li>
                    );
                  })}
                </ol>
              </div>
            )}
          </div>
        </aside>
      </div>
    </article>
  );
};
