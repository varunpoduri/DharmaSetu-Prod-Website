import React, { useState } from 'react';
import { SacredIcon, SACRED_ICON_GROUPS, type SacredIconName } from './SacredIcon';
import { IconMedallion, type MedallionTone } from './IconMedallion';
import { SectionHeading } from './SectionHeading';
import { OrnamentDivider } from './OrnamentDivider';
import { SacredCard } from './SacredCard';
import { Badge } from './Badge';

/** Dev-only review page for the Sacred design kit (route: /design-kit). */

const SWATCHES: { name: string; token: string; hex: string; dark?: boolean }[] = [
  { name: 'Gold', token: '--ds-gold', hex: '#E7C056' },
  { name: 'Gold ink', token: '--ds-gold-ink', hex: '#7A5C17', dark: true },
  { name: 'Dark pink', token: '--ds-darkpink', hex: '#440523', dark: true },
  { name: 'Mocha', token: '--ds-mocha', hex: '#422B1C', dark: true },
  { name: 'Maroon (actions)', token: '--ds-maroon', hex: '#6B1717', dark: true },
  { name: 'Parchment', token: '--ds-parchment', hex: '#FAF5ED' },
  { name: 'Ivory', token: '--ds-ivory', hex: '#FFFDF9' },
  { name: 'Border', token: '--ds-border', hex: '#E8DFC9' },
  { name: 'Text', token: '--ds-text', hex: '#3B0F0F', dark: true },
  { name: 'Text muted', token: '--ds-text-muted', hex: '#5C4A3A', dark: true },
];

const TONES: MedallionTone[] = ['gold', 'darkpink', 'mocha'];

const IconTile: React.FC<{ name: SacredIconName }> = ({ name }) => (
  <li className="flex flex-col items-center gap-3 rounded-2xl border border-ds-border bg-white px-3 pb-4 pt-5">
    <div className="flex items-center gap-2">
      {TONES.map((tone) => (
        <IconMedallion key={tone} icon={name} tone={tone} size="md" />
      ))}
    </div>
    <div className="flex items-end gap-4 text-ds-mocha">
      <SacredIcon name={name} size={20} />
      <SacredIcon name={name} size={32} />
      <SacredIcon name={name} size={64} className="text-ds-maroon" />
    </div>
    <code className="text-xs font-semibold text-ds-text">{name}</code>
  </li>
);

export const SacredGallery: React.FC = () => {
  const [filter, setFilter] = useState('');
  const q = filter.trim().toLowerCase();

  return (
    <div className="min-h-screen bg-ds-parchment px-4 pb-24 pt-10 sm:px-8">
      <div className="mx-auto max-w-7xl space-y-16">
        <SectionHeading
          as="h1"
          eyebrow="Dharma Setu design kit"
          title="Sacred icons and components"
          subtitle="Every icon on a 24px grid with a 1.5px line. Shown in the three medallion tones, then at 20, 32 and 64px."
        />

        {/* Tokens */}
        <section aria-labelledby="dk-tokens" className="space-y-6">
          <SectionHeading as="h2" id="dk-tokens" eyebrow="Tokens" title="Brand colours" align="left" divider={false} />
          <ul className="grid grid-cols-2 gap-3 sm:grid-cols-5">
            {SWATCHES.map((s) => (
              <li key={s.token} className="overflow-hidden rounded-2xl border border-ds-border bg-white">
                <div className="flex h-16 items-end p-2" style={{ background: s.hex }}>
                  <span className={`text-[11px] font-semibold ${s.dark ? 'text-white/90' : 'text-ds-text'}`}>{s.hex}</span>
                </div>
                <div className="px-3 py-2">
                  <p className="text-sm font-semibold text-ds-text">{s.name}</p>
                  <code className="text-[11px] text-ds-text-muted">{s.token}</code>
                </div>
              </li>
            ))}
          </ul>
        </section>

        {/* Icons */}
        <section aria-labelledby="dk-icons" className="space-y-8">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <SectionHeading as="h2" id="dk-icons" eyebrow="SacredIcon" title="Icon set" align="left" divider={false} />
            <label className="flex flex-col gap-1 text-sm text-ds-text-muted">
              Filter icons
              <input
                value={filter}
                onChange={(e) => setFilter(e.target.value)}
                placeholder="diya, lotus, moon…"
                className="h-10 w-64 rounded-full border border-ds-border bg-white px-4 text-ds-text outline-none focus-visible:border-ds-gold focus-visible:ring-2 focus-visible:ring-ds-gold/40"
              />
            </label>
          </div>
          {Object.entries(SACRED_ICON_GROUPS).map(([group, names]) => {
            const shown = names.filter((n) => !q || n.includes(q));
            if (!shown.length) return null;
            return (
              <div key={group} className="space-y-4">
                <h3 className="font-cormorant text-2xl font-semibold text-ds-text">
                  {group} <span className="text-base font-normal text-ds-text-muted">({shown.length})</span>
                </h3>
                <ul className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
                  {shown.map((n) => (
                    <IconTile key={n} name={n} />
                  ))}
                </ul>
              </div>
            );
          })}
        </section>

        {/* Medallion sizes */}
        <section aria-labelledby="dk-medallion" className="space-y-6">
          <SectionHeading as="h2" id="dk-medallion" eyebrow="IconMedallion" title="Medallion sizes and tones" align="left" divider={false} />
          <div className="flex flex-wrap items-center gap-6 rounded-2xl border border-ds-border bg-white p-6">
            {(['sm', 'md', 'lg', 'xl'] as const).map((size) => (
              <IconMedallion key={size} icon="diya" size={size} tone="gold" />
            ))}
            {(['sm', 'md', 'lg', 'xl'] as const).map((size) => (
              <IconMedallion key={`p-${size}`} icon="kamal" size={size} tone="darkpink" />
            ))}
            {(['sm', 'md', 'lg', 'xl'] as const).map((size) => (
              <IconMedallion key={`m-${size}`} icon="om" size={size} tone="mocha" />
            ))}
          </div>
        </section>

        {/* Headings */}
        <section aria-labelledby="dk-headings" className="space-y-6">
          <SectionHeading as="h2" id="dk-headings" eyebrow="SectionHeading" title="Headings and dividers" align="left" divider={false} />
          <div className="grid gap-6 lg:grid-cols-2">
            <div className="rounded-2xl border border-ds-border bg-white p-8">
              <SectionHeading
                eyebrow="Your spiritual journey"
                title="Walk the path, one practice at a time"
                subtitle="Poojas at temples across India, daily sadhana, scripture study and a quiet place to meditate."
              />
            </div>
            <div className="rounded-2xl bg-ds-darkpink p-8">
              <SectionHeading
                tone="dark"
                eyebrow="Paroksha Seva"
                title="Seva in your name, wherever you are"
                subtitle="Book an archana or abhishekam and receive the sankalpa video and prasad at home."
              />
            </div>
            <div className="rounded-2xl border border-ds-border bg-white p-8 lg:col-span-2">
              <SectionHeading
                align="left"
                as="h3"
                eyebrow="Dharma Gurukul"
                title="Learn the Gita, chapter by chapter"
                subtitle="Left-aligned heading for content sections."
              />
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-8 rounded-2xl border border-ds-border bg-white p-6">
            <OrnamentDivider tone="gold" />
            <OrnamentDivider tone="mocha" />
            <OrnamentDivider tone="darkpink" width={160} />
          </div>
        </section>

        {/* Cards */}
        <section aria-labelledby="dk-cards" className="space-y-6">
          <SectionHeading as="h2" id="dk-cards" eyebrow="SacredCard" title="Cards" align="left" divider={false} />
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            <SacredCard
              variant="feature"
              ornament
              icon="diya"
              title="Paroksha Seva"
              description="Poojas and archanas performed at the temple in your name."
              onClick={() => undefined}
            />
            <SacredCard variant="feature" icon="meditation" iconTone="darkpink" title="Meditation Zone" description="Guided dhyana, pranayama and sleep practice." onClick={() => undefined} />
            <SacredCard variant="feature" surface="parchment" icon="palm-leaf-manuscript" iconTone="mocha" title="Vedic Scriptures" description="Read the Gita, Upanishads and stotras with meaning." footer={<Badge tone="gold">New</Badge>} />
            <SacredCard variant="feature" align="left" ornament icon="cart-thali" title="Dharma Mart" description="Pooja samagri, idols and books from trusted makers." />
          </div>
          <div className="grid gap-3 lg:grid-cols-2">
            <SacredCard variant="list" icon="sunrise" title="Morning sadhana" description="Surya namaskar and Gayatri japa · 20 min" trailing={<Badge tone="success">Done</Badge>} onClick={() => undefined} />
            <SacredCard variant="list" icon="moon-sleep" iconTone="darkpink" title="Yoga nidra for sleep" description="Body scan with tanpura drone · 15 min" trailing={<Badge>15 min</Badge>} onClick={() => undefined} />
            <SacredCard variant="list" icon="hourglass-muhurat" iconTone="mocha" title="Rahu kalam today" description="1:30 pm – 3:00 pm" trailing={<Badge tone="darkpink">Avoid</Badge>} />
            <SacredCard variant="list" icon="calendar-panchang" title="Ekadashi" description="Shukla paksha · Friday" />
          </div>
          <SacredCard ornament eyebrow="Plain card" title="A quiet surface for anything">
            <p className="text-[15px] leading-relaxed text-ds-text-muted">
              White or parchment surface, a fine border and a 16px radius. Lift on hover only when the card is a link or a button, and never when the visitor prefers reduced motion.
            </p>
          </SacredCard>
        </section>

        {/* Badges */}
        <section aria-labelledby="dk-badges" className="space-y-6">
          <SectionHeading as="h2" id="dk-badges" eyebrow="Badge" title="Badges" align="left" divider={false} />
          <div className="flex flex-wrap items-center gap-3 rounded-2xl border border-ds-border bg-white p-6">
            <Badge>Neutral</Badge>
            <Badge tone="gold" icon="sparkle">Featured</Badge>
            <Badge tone="darkpink" icon="diya">Live aarti</Badge>
            <Badge tone="success" icon="sprout">Organic</Badge>
            <Badge size="md">Neutral md</Badge>
            <Badge size="md" tone="gold" icon="kamal">Gold md</Badge>
            <Badge size="md" tone="darkpink">Dark pink md</Badge>
            <Badge size="md" tone="success">Success md</Badge>
          </div>
        </section>
      </div>
    </div>
  );
};

export default SacredGallery;
