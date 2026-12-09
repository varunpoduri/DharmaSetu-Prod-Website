import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';

/**
 * Old / New content comparison (owner review tool).
 *
 * The redesign removed content from several pages. That content has been restored
 * in the new visual style but is shown only when the visitor picks "Old", so the
 * owner can compare each page and decide what to keep. "New" is the redesigned page.
 *
 * Usage in a page component:
 *   const { isOld } = useContentVersion();
 *   {isOld && <RestoredSection />}          // content that the redesign removed
 *   {isOld ? <OldCopy /> : <NewCopy />}     // content that the redesign rewrote
 */
export type ContentVersion = 'old' | 'new';

const STORAGE_KEY = 'dharmasetu_content_version';

interface ContentVersionValue {
  version: ContentVersion;
  isOld: boolean;
  setVersion: (v: ContentVersion) => void;
}

const ContentVersionContext = createContext<ContentVersionValue>({
  version: 'new',
  isOld: false,
  setVersion: () => {},
});

const readInitial = (): ContentVersion => {
  try {
    const fromUrl = new URLSearchParams(window.location.search).get('content');
    if (fromUrl === 'old' || fromUrl === 'new') return fromUrl;
    const saved = localStorage.getItem(STORAGE_KEY);
    return saved === 'old' ? 'old' : 'new';
  } catch {
    return 'new';
  }
};

export const ContentVersionProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [version, setVersionState] = useState<ContentVersion>(readInitial);

  const setVersion = useCallback((v: ContentVersion) => {
    setVersionState(v);
    try { localStorage.setItem(STORAGE_KEY, v); } catch { /* storage unavailable */ }
  }, []);

  useEffect(() => {
    document.documentElement.dataset.contentVersion = version;
  }, [version]);

  return (
    <ContentVersionContext.Provider value={{ version, isOld: version === 'old', setVersion }}>
      {children}
    </ContentVersionContext.Provider>
  );
};

export const useContentVersion = () => useContext(ContentVersionContext);

/** A small fixed switch, bottom-left, for comparing the old and new content on each page. */
export const ContentVersionToggle: React.FC = () => {
  const { version, setVersion } = useContentVersion();
  const option = (v: ContentVersion, label: string) => (
    <button
      type="button"
      onClick={() => setVersion(v)}
      aria-pressed={version === v}
      className={`min-h-9 rounded-full px-4 text-sm font-semibold transition-colors ${
        version === v ? 'bg-ds-maroon text-white' : 'text-ds-text hover:bg-ds-parchment'
      }`}
    >
      {label}
    </button>
  );
  return (
    <div
      role="group"
      aria-label="Compare old and new page content"
      className="fixed bottom-40 left-3 z-[60] flex items-center gap-1 rounded-full border border-ds-border bg-white p-1 shadow-ds-2 md:bottom-28 md:left-6"
    >
      <span className="px-2 text-xs font-semibold uppercase tracking-wide text-ds-text-muted">Content</span>
      {option('old', 'Old')}
      {option('new', 'New')}
    </div>
  );
};
