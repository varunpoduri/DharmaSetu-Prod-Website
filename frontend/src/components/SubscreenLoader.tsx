import React, { useRef } from 'react';
import { DEITY_THEMES, STORAGE_KEY } from '../data/deityData';
import { DharmaLoader } from './DharmaLoader';
import { OrnamentDivider } from './sacred';
import { useFocusTrap } from '../hooks/useFocusTrap';
import { useContentVersion } from '../contexts/ContentVersion';

export { DEITY_THEMES, DEITY_FACTS, STORAGE_KEY } from '../data/deityData';

/** Set when the visitor chooses "Not now", so the picker is not offered on every visit. */
export const ISHTA_DISMISSED_KEY = 'dharmasetu_ishta_devata_dismissed';

/** Page-level loading state while a section's code downloads. */
export const SubscreenLoader: React.FC = () => {
  const { isOld } = useContentVersion();
  if (isOld) {
    // Original copy: "Connecting to the Sacred..." with the visitor's Ishta Devata underneath.
    // The deity's own background tint is not used (off-palette); parchment instead.
    let idx = 0;
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved !== null) idx = parseInt(saved, 10);
    } catch { /* storage unavailable */ }
    const deity = DEITY_THEMES[idx >= 0 && idx < DEITY_THEMES.length ? idx : 0];
    return (
      <div className="flex min-h-[50vh] w-full flex-1 items-center justify-center bg-ds-parchment">
        <DharmaLoader size="md" text="Connecting to the Sacred..." subtext={`${deity.devanagari} • ${deity.name}`} />
      </div>
    );
  }
  return (
    <div className="flex min-h-[50vh] w-full flex-1 items-center justify-center bg-ds-parchment">
      <DharmaLoader size="md" />
    </div>
  );
};

const pickerImage = (name: string) =>
  `/images/ishta-devata/ishta-devata__picker__${name.toLowerCase()}__1x1.webp`;

/** Only deities with a matching portrait in the picker set are offered, so every tile is framed the same way. */
const PICKER_DEITIES = DEITY_THEMES.slice(0, 9);

export const IshtaDevataModal: React.FC<{ onClose: () => void }> = ({ onClose }) => {
  const dialogRef = useRef<HTMLDivElement>(null);
  const { isOld } = useContentVersion();
  useFocusTrap(dialogRef);

  const choose = (index: number) => {
    try { localStorage.setItem(STORAGE_KEY, index.toString()); } catch { /* storage unavailable */ }
    onClose();
  };

  const dismiss = () => {
    try { localStorage.setItem(ISHTA_DISMISSED_KEY, '1'); } catch { /* storage unavailable */ }
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#2A0816]/55 p-4"
      onKeyDown={e => { if (e.key === 'Escape') dismiss(); }}
    >
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="ishta-devata-title"
        aria-describedby="ishta-devata-desc"
        className="flex max-h-[90vh] w-full max-w-lg flex-col overflow-hidden rounded-2xl border border-ds-border bg-ds-parchment text-center shadow-ds-2"
      >
        <div className="px-6 pb-2 pt-7 sm:px-8">
          <p className="ds-eyebrow">Ishta Devata</p>
          <h2 id="ishta-devata-title" className="mt-2 font-cormorant text-3xl font-semibold text-ds-text">
            Choose your Ishta Devata
          </h2>
          <div className="mt-3 flex justify-center">
            <OrnamentDivider width={160} />
          </div>
          <p id="ishta-devata-desc" className="mx-auto mt-3 max-w-sm text-sm leading-relaxed text-ds-text-muted">
            {isOld
              ? 'We will theme the site and pick daily slokas for your chosen deity. You can change this later.'
              : 'Select the deity you feel closest to. Your choice is saved on this device, and you can change it later.'}
          </p>
        </div>

        <ul className="grid grid-cols-3 gap-x-3 gap-y-5 overflow-y-auto px-6 py-5 sm:px-8">
          {PICKER_DEITIES.map((d, i) => (
            <li key={d.name}>
              <button
                type="button"
                onClick={() => choose(i)}
                className="group flex w-full cursor-pointer flex-col items-center gap-2 rounded-xl p-1"
              >
                <span className="block aspect-square w-full max-w-[96px] overflow-hidden rounded-full border border-ds-border bg-white p-1 transition-colors group-hover:border-ds-gold">
                  <img
                    src={pickerImage(d.name)}
                    alt=""
                    width={96}
                    height={96}
                    loading="lazy"
                    className="h-full w-full rounded-full object-cover"
                    onError={e => { (e.currentTarget as HTMLImageElement).src = d.imageUrl; }}
                  />
                </span>
                <span className="leading-tight">
                  <span className="block text-sm font-semibold text-ds-text">{d.name}</span>
                  <span lang="hi" className="block font-deva text-xs text-ds-gold-ink">{d.devanagari}</span>
                </span>
              </button>
            </li>
          ))}
        </ul>

        <div className="border-t border-ds-border px-6 py-3">
          <button type="button" onClick={dismiss} className="btn-tertiary">
            Not now
          </button>
        </div>
      </div>
    </div>
  );
};
