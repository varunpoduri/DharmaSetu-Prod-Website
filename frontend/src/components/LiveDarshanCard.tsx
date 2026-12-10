
import React from 'react';
import { Icon } from './Icon';

interface LiveDarshanCardProps {
    title: string;
    description: string;
    buttonText: string;
    onClick: () => void;
    /** Full-width banner layout (text left, button right on desktop) for when the card stands alone. */
    wide?: boolean;
}

export const LiveDarshanCard = ({ title, description, buttonText, onClick, wide = false }: LiveDarshanCardProps) => {
    return (
        <div className="relative bg-white/95 border border-[#E8DFC9] hover:border-[#D4AF37]/60 rounded-3xl overflow-hidden shadow-[0_8px_30px_rgba(140,109,53,0.08)] group transition-all duration-500 h-full flex flex-col justify-between">
            {/* Warm ambient glow */}
            <div className="absolute top-0 right-0 w-48 h-48 bg-amber-500/5 rounded-full blur-[60px] pointer-events-none group-hover:bg-amber-500/10 transition-all duration-700" />
            
            <div className={`p-8 relative z-10 flex flex-col h-full justify-between ${wide ? 'sm:p-10 md:flex-row md:items-center md:gap-10' : ''}`}>
                <div>
                    <div className="flex items-center gap-2 mb-4">
                        <div className="flex items-center gap-1.5 bg-[#F7ECEF] text-ds-darkpink text-xs font-bold uppercase px-3 py-1 rounded-full border border-[#440523]/15">
                            <span className="relative flex h-2 w-2">
                                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#8B1E1E]/60 opacity-75"></span>
                                <span className="relative inline-flex rounded-full h-2 w-2 bg-[#8B1E1E]"></span>
                            </span>
                            <span>Live Aarti & Darshan</span>
                        </div>
                    </div>
                    
                    <h3 className="text-2xl sm:text-3xl font-cormorant font-bold mb-3 text-[#3B0F0F]">{title}</h3>
                    <p className={`text-[#6D4C41] mb-6 text-sm font-light leading-relaxed ${wide ? 'md:mb-0 md:text-base' : ''}`}>{description}</p>
                </div>

                <div className={wide ? 'md:shrink-0' : undefined}>
                    <button 
                        onClick={onClick}
                        className="bg-[#6B1717] hover:bg-[#801C1C] text-white font-serif font-bold py-3 px-8 rounded-full shadow-md hover:shadow-lg transition-all active:scale-95 flex items-center gap-2 text-xs uppercase tracking-wider cursor-pointer"
                    >
                        <Icon name="camera" className="w-4 h-4 text-amber-300"/>
                        <span>{buttonText}</span>
                    </button>
                </div>
            </div>
        </div>
    );
};
