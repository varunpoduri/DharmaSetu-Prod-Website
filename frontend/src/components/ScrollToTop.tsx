import React, { useState, useEffect } from 'react';
import { ArrowUp, Share2, Check } from 'lucide-react';
import { useContentVersion } from '../contexts/ContentVersion';

export const ScrollToTop: React.FC = () => {
  const [isVisible, setIsVisible] = useState(false);
  const [copied, setCopied] = useState(false);
  const { isOld } = useContentVersion();

  useEffect(() => {
    const toggleVisibility = () => {
      if (window.scrollY > 400) {
        setIsVisible(true);
      } else {
        setIsVisible(false);
      }
    };

    window.addEventListener('scroll', toggleVisibility);
    return () => window.removeEventListener('scroll', toggleVisibility);
  }, []);

  const scrollToTop = () => {
    window.scrollTo({
      top: 0,
      behavior: 'smooth',
    });
  };

  const handleShare = () => {
    navigator.clipboard.writeText(window.location.href);
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
  };

  if (!isVisible) return null;

  return (
    <div className="fixed bottom-6 right-6 z-50 flex flex-col items-center gap-2">
      {/* Quick Share Button */}
      <button
        onClick={handleShare}
        className="relative flex h-11 w-11 items-center justify-center rounded-full border border-ds-border bg-white text-ds-maroon shadow-ds-1 transition-colors hover:border-ds-gold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ds-maroon"
        title={isOld ? 'Share Event Link' : 'Copy link to this page'}
        aria-label="Copy link to this page"
      >
        {copied ? <Check size={18} className="text-ds-success" /> : <Share2 size={18} />}
        
        {copied && (
          <span role="status" className="absolute -top-9 right-0 whitespace-nowrap rounded-full border border-ds-border bg-white px-3 py-1 text-xs font-semibold text-ds-text shadow-ds-1">
            {isOld ? 'Link Copied!' : 'Link copied'}
          </span>
        )}
      </button>

      {/* Scroll To Top Button */}
      <button
        onClick={scrollToTop}
        className="flex h-11 w-11 items-center justify-center rounded-full bg-ds-maroon text-ds-ivory shadow-ds-2 transition-colors hover:bg-ds-maroon-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ds-maroon"
        title={isOld ? 'Scroll to Top' : 'Back to top'}
        aria-label="Back to top"
      >
        <ArrowUp size={20} />
      </button>
    </div>
  );
};
