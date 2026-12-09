import React from 'react';
import { DeepamIcon } from './icons/HeritageIcons';
import { DEITY_THEMES, STORAGE_KEY } from '../data/deityData';

export { DEITY_THEMES, DEITY_FACTS, STORAGE_KEY } from '../data/deityData';

export const SubscreenLoader: React.FC = () => {
  const savedIdx = localStorage.getItem(STORAGE_KEY);
  const idx = savedIdx !== null ? parseInt(savedIdx, 10) : 0;
  const deity = DEITY_THEMES[idx >= 0 && idx < DEITY_THEMES.length ? idx : 0];

  return (
    <div
      className="w-full flex-1 flex flex-col justify-center items-center py-16 px-4 select-none min-h-[50vh]"
      style={{ background: deity.background }}
    >
      <div className="relative flex items-center justify-center w-24 h-24 mb-4">
        {/* Soft Golden Ambient Aura */}
        <div
          className="absolute inset-0 rounded-full blur-xl sacred-aura-pulse opacity-40"
          style={{ background: deity.accent }}
        />

        {/* Outer Sacred Ring (Tranquil, slow 16s majestic rotation) */}
        <div
          className="absolute inset-0 rounded-full border-2 border-dashed opacity-40 animate-mandala-slow"
          style={{ borderColor: deity.accent }}
        />

        {/* Inner Counter-Rotating Orbit Ring */}
        <div
          className="absolute inset-2.5 rounded-full border border-dotted opacity-30 animate-mandala-reverse"
          style={{ borderColor: deity.accent }}
        />

        {/* Deepam Flame Icon with gentle sacred breathing warmth */}
        <div className="relative z-10 text-amber-600 sacred-emblem-breathe p-3 rounded-full bg-white/40 backdrop-blur-sm border border-amber-300/40 shadow-sm">
          <DeepamIcon size={40} />
        </div>
      </div>

      <p className="text-sm font-serif font-semibold text-stone-800 tracking-wider">
        Connecting to the Sacred...
      </p>

      <span className="text-xs font-serif italic text-stone-600 mt-1 tracking-widest">
        {deity.devanagari} • {deity.name}
      </span>
    </div>
  );
};

const pickerImage = (name: string) =>
  `/images/ishta-devata/ishta-devata__picker__${name.toLowerCase()}__1x1.webp`;

export const IshtaDevataModal: React.FC<{ onClose: () => void }> = ({ onClose }) => {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4" role="dialog" aria-modal="true" aria-labelledby="ishta-devata-title">
      <div className="bg-[#FAF5ED] rounded-2xl p-6 max-w-lg w-full text-center shadow-xl border border-[#E8DFC9]">
        <h3 id="ishta-devata-title" className="text-2xl font-cormorant font-bold text-[#3B0F0F] mb-2">Choose your Ishta Devata</h3>
        <p className="text-[#5C4A3A] text-sm font-serif mb-5">We will theme the site and pick daily slokas for your chosen deity. You can change this later.</p>
        <div className="grid grid-cols-3 gap-3 max-h-[60vh] overflow-y-auto mb-5 p-1">
          {DEITY_THEMES.slice(0, 9).map((d, i) => (
            <button
              key={d.name}
              onClick={() => {
                localStorage.setItem(STORAGE_KEY, i.toString());
                onClose();
              }}
              className="group rounded-xl border border-[#E8DFC9] bg-white hover:border-[#6B1717]/60 hover:shadow-md transition-all text-center overflow-hidden cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#6B1717]"
            >
              <img
                src={pickerImage(d.name)}
                alt=""
                width={120}
                height={120}
                loading="lazy"
                className="w-full aspect-square object-cover group-hover:scale-105 transition-transform duration-300"
                onError={e => { (e.currentTarget as HTMLImageElement).src = d.imageUrl; }}
              />
              <div className="py-1.5 px-1">
                <div className="text-xs font-serif font-semibold text-[#3B0F0F]">{d.name}</div>
                <div className="text-[11px] text-[#8C6D35]">{d.devanagari}</div>
              </div>
            </button>
          ))}
        </div>
        <button
          onClick={onClose}
          className="w-full py-2.5 bg-white border border-[#E8DFC9] text-[#5C4A3A] font-serif font-semibold rounded-xl hover:bg-[#F3EAD8] transition-colors text-sm"
        >
          Not now
        </button>
      </div>
    </div>
  );
};
