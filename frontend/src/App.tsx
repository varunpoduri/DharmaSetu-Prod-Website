
import React, { useMemo, useState, useEffect, useCallback, Suspense, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import * as api from './services/apiService';
import { Language, DarshanBookingDetails, PoojaBookingDetails, DonationOption, Pandit, View, Temple, MajorEvent, TempleSubmissionData, Book, Festival, Pooja, Yatra, User, TaskType, YatraBookingDetails, CustomYatraBookingDetails, YatraQuoteRequest, YatraPlanItem, TravelMode, Task, YatraPlanSettings, FamilyMember, Category } from './types';
import { I18N_DATA } from './constants';
import { useAuth } from './contexts/AuthContext';
import { useToast } from './contexts/ToastContext';
import { useModal } from './contexts/ModalContext';
import { useHashRouter } from './hooks/useHashRouter';
import { navigate, isLive, getPageMeta, routeToPath, SECTION_EVENT } from './routes';
import { useStructuredData, clearPrerenderedStructuredData, siteOrigin } from './seo/useStructuredData';
import { pageGraph, breadcrumbsFor, VIEW_SEO } from './seo/schemas';
import { faqsFor } from './seo/faqs';

/** Views kept out of search results. */
const NOINDEX_VIEWS = new Set(['dashboard', 'settings', 'savedInsights', 'search']);
import { FEATURES } from './features';
import { ComingSoon } from './components/ComingSoon';
import { useTaskManager } from './hooks/useTaskManager';
import { useYatraPlan } from './hooks/useYatraPlan';
import { useNotifications } from './contexts/NotificationContext';

// Core layout components (always loaded)
import { Sidebar } from './components/Sidebar';
import { Header } from './components/Header';
import { Icon } from './components/Icon';
import { FloatingDock } from './components/FloatingDock';
import { Footer } from './components/Footer';
import { SacredIcon } from './components/sacred';
import { ErrorBoundary } from './components/ErrorBoundary';
import { SplashScreen } from './components/SplashScreen';
import { NetworkStatus } from './components/NetworkStatus';
import { Home } from './components/Home';
import { WelcomeFlow } from './components/WelcomeFlow';

import { ModalRenderer } from './components/ModalRenderer';
import { CookieConsent } from './components/CookieConsent';

// Lazy-loaded page views
const GridView = React.lazy(() => import('./components/GridView').then(m => ({ default: m.GridView })));
const TempleDetail = React.lazy(() => import('./components/TempleDetail').then(m => ({ default: m.TempleDetail })));
const EventDetail = React.lazy(() => import('./components/EventDetail').then(m => ({ default: m.EventDetail })));
const BookReader = React.lazy(() => import('./components/BookReader').then(m => ({ default: m.BookReader })));
const AdminDashboard = React.lazy(() => import('./components/AdminDashboard').then(m => ({ default: m.AdminDashboard })));
const SearchView = React.lazy(() => import('./components/SearchView').then(m => ({ default: m.SearchView })));
const ChantingZone = React.lazy(() => import('./components/SlokaWidget').then(m => ({ default: m.ChantingZone })));
const SettingsView = React.lazy(() => import('./components/SettingsView').then(m => ({ default: m.SettingsView })));
const SettingsSignInPrompt = React.lazy(() => import('./components/SettingsView').then(m => ({ default: m.SettingsSignInPrompt })));
const KnowledgeView = React.lazy(() => import('./components/KnowledgeView').then(m => ({ default: m.KnowledgeView })));
const ChakraSanctuary = React.lazy(() => import('./components/ChakraSanctuary').then(m => ({ default: m.ChakraSanctuary })));
const YatraPlannerView = React.lazy(() => import('./components/YatraPlannerView').then(m => ({ default: m.YatraPlannerView })));
const SatsangView = React.lazy(() => import('./components/SatsangView').then(m => ({ default: m.SatsangView })));
const SavedInsights = React.lazy(() => import('./components/SavedInsights').then(m => ({ default: m.SavedInsights })));
const ChatRoom = React.lazy(() => import('./components/ChatRoom').then(m => ({ default: m.ChatRoom })));
const NearbyView = React.lazy(() => import('./components/NearbyView').then(m => ({ default: m.NearbyView })));
const StateSanctuary = React.lazy(() => import('./components/StateSanctuary').then(m => ({ default: m.StateSanctuary })));
const RestorationSanctuary = React.lazy(() => import('./components/RestorationSanctuary').then(m => ({ default: m.RestorationSanctuary })));
const RestorationSubmission = React.lazy(() => import('./components/RestorationSubmission').then(m => ({ default: m.RestorationSubmission })));
const DivyaMarga = React.lazy(() => import('./components/DivyaMarga').then(m => ({ default: m.DivyaMarga })));
const DailySadhana = React.lazy(() => import('./components/DailySadhana').then(m => ({ default: m.DailySadhana })));
const MeditationZone = React.lazy(() => import('./components/MeditationZone').then(m => ({ default: m.MeditationZone })));
const CosmosView = React.lazy(() => import('./components/CosmosView').then(m => ({ default: m.CosmosView })));
const DharmaMart = React.lazy(() => import('./components/DharmaMart').then(m => ({ default: m.DharmaMart })));
const ProductPage = React.lazy(() => import('./components/ProductPage').then(m => ({ default: m.ProductPage })));
const VedasView = React.lazy(() => import('./components/VedasView').then(m => ({ default: m.VedasView })));
const ExploreView = React.lazy(() => import('./components/ExploreView').then(m => ({ default: m.ExploreView })));
const PrivacyPolicy = React.lazy(() => import('./components/PrivacyPolicy').then(m => ({ default: m.PrivacyPolicy })));
const PanchangPage = React.lazy(() => import('./components/PanchangPage').then(m => ({ default: m.PanchangPage })));
// Dev-only design-kit gallery at /design-kit (dropped from production builds).
const SacredGallery = import.meta.env.DEV ? React.lazy(() => import('./components/sacred/SacredGallery').then(m => ({ default: m.SacredGallery }))) : null;

import { SubscreenLoader, IshtaDevataModal, ISHTA_DISMISSED_KEY } from './components/SubscreenLoader';
import { DharmaLoader } from './components/DharmaLoader';



interface PanditBookingDetails {
  date: Date;
  timeSlot: string;
}

export const App = () => {
  // Language choice persists across visits and sets <html lang> (Medium item 3).
  const [language, setLanguageState] = React.useState<Language>(() => {
    const saved = localStorage.getItem('dharmasetu_language');
    return saved && (Object.values(Language) as string[]).includes(saved) ? (saved as Language) : Language.EN;
  });
  const setLanguage = useCallback((lang: Language) => {
    setLanguageState(lang);
    try { localStorage.setItem('dharmasetu_language', lang); } catch { /* storage unavailable */ }
  }, []);
  useEffect(() => {
    document.documentElement.lang = language;
  }, [language]);
  const { currentUser, userLoading, logout } = useAuth();
  const { modalProps, openModal, closeModal } = useModal();
  const { addToast } = useToast();
  const { view, id } = useHashRouter();

  // The splash plays once per browser, and never on a deep link (High UX item 1).
  const [showSplash, setShowSplash] = React.useState(() => {
    if (localStorage.getItem('dharmasetu_splash_seen')) return false;
    return window.location.pathname === '/' || window.location.pathname === '';
  });
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [showWelcome, setShowWelcome] = useState(() => !localStorage.getItem('dharmasetu_onboarded'));
  const { addNotification } = useNotifications();

  const [showDevataModal, setShowDevataModal] = useState(false);
  // Don't stack the deity picker straight after the welcome tour: offer it on a later visit.
  const welcomeShownThisSession = useRef(showWelcome);

  useEffect(() => {
    if (!showSplash && !showWelcome && !welcomeShownThisSession.current && localStorage.getItem('dharmasetu_ishta_devata') === null && !localStorage.getItem(ISHTA_DISMISSED_KEY)) {
      setShowDevataModal(true);
    }
  }, [showSplash, showWelcome]);

  // Per-page title, description and canonical address (requested change 12).
  useEffect(() => {
    const meta = getPageMeta(view, id);
    document.title = meta.title.includes('Dharma Setu') ? meta.title : `${meta.title} | Dharma Setu`;
    const setMeta = (selector: string, attr: string, value: string) => {
      const el = document.head.querySelector<HTMLMetaElement | HTMLLinkElement>(selector);
      if (el) el.setAttribute(attr, value);
    };
    setMeta('meta[name="description"]', 'content', meta.description);
    setMeta('meta[property="og:title"]', 'content', document.title);
    setMeta('meta[property="og:description"]', 'content', meta.description);
    const canonical = window.location.origin + routeToPath(view, id);
    setMeta('link[rel="canonical"]', 'href', canonical);
    setMeta('meta[property="og:url"]', 'content', canonical);
    setMeta('meta[name="twitter:title"]', 'content', document.title);
    setMeta('meta[name="twitter:description"]', 'content', meta.description);
    // Personal and admin pages stay out of search results (robots.txt disallows them too).
    setMeta('meta[name="robots"]', 'content', NOINDEX_VIEWS.has(view) ? 'noindex,follow' : 'index,follow,max-image-preview:large,max-snippet:-1');
  }, [view, id]);

  // Page JSON-LD (WebPage, BreadcrumbList, FAQPage for pages with a visible FAQ). Detail pages
  // add their entity (temple, product, article) as #ld-detail with useStructuredData.
  const pageStructuredData = useMemo(() => {
    const meta = getPageMeta(view, id);
    const seo = VIEW_SEO[view];
    const path = routeToPath(view, id);
    const name = meta.title.replace(/\s*\|\s*Dharma Setu$/, '');
    const leaf = id ? { name, path } : undefined;
    // The Panchang FAQ is marked up once, on /panchang, not on every day page.
    const faqs = view === 'panchang' && id ? [] : faqsFor(view);
    return pageGraph(siteOrigin(), {
      path,
      name,
      description: meta.description,
      type: id && seo?.type === 'CollectionPage' ? 'WebPage' : seo?.type,
      about: seo?.about,
      breadcrumbs: breadcrumbsFor(view, leaf),
      faqs,
    });
  }, [view, id]);
  useStructuredData(pageStructuredData, 'ld-page');

  // Entity JSON-LD that came with the pre-rendered first page goes once the visitor moves on.
  const firstRoute = useRef(`${view}/${id ?? ''}`);
  useEffect(() => {
    if (`${view}/${id ?? ''}` !== firstRoute.current) clearPrerenderedStructuredData();
  }, [view, id]);

  // Section links (`/paroksha-seva#how-it-works`): scroll that element into view inside <main>,
  // on first load and after every navigation. Pages load lazily, so keep looking for ~2s.
  useEffect(() => {
    let timer: number | undefined;
    let lastPath = window.location.pathname;
    const scrollToAnchor = () => {
      window.clearTimeout(timer);
      const hash = window.location.hash;
      if (!hash || hash === '#' || hash.startsWith('#/')) return;
      const targetId = decodeURIComponent(hash.slice(1));
      if (targetId === 'main-content') return;
      const reduce = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
      // After a page change, wait for the outgoing page's exit transition (it may share ids).
      const pageChanged = window.location.pathname !== lastPath;
      lastPath = window.location.pathname;
      const started = Date.now();
      const attempt = () => {
        const el = document.getElementById(targetId);
        const main = document.getElementById('main-content');
        if (el && main && main.contains(el)) {
          // Honour the target's scroll-margin-top. Without one, leave room for whatever header
          // covers the top of <main>: the site header, or a sticky bar inside the page (home hero nav).
          const mainTop = main.getBoundingClientRect().top;
          let offset = parseFloat(getComputedStyle(el).scrollMarginTop) || 0;
          if (!offset) {
            const bars = [
              document.querySelector<HTMLElement>('header[role="banner"]'),
              ...Array.from(main.querySelectorAll<HTMLElement>('header, nav, [data-sticky-header]')).filter(n => {
                const pos = getComputedStyle(n).position;
                return pos === 'sticky' || pos === 'fixed';
              }),
            ];
            const covered = bars.reduce((max, bar) => {
              if (!bar) return max;
              const r = bar.getBoundingClientRect();
              // Skip hidden bars, narrow widgets and anything that doesn't reach the top of <main>.
              if (r.height === 0 || r.width < main.clientWidth / 2 || r.top > mainTop + r.height) return max;
              // A sticky bar inside <main> pins at its top, so its full height covers the target;
              // the site header sits above <main>, so it only covers what overlaps.
              const height = main.contains(bar) ? r.height : r.bottom - mainTop;
              return Math.max(max, height);
            }, 0);
            offset = covered + 16;
          }
          const top = el.getBoundingClientRect().top - mainTop + main.scrollTop - offset;
          main.scrollTo({ top: Math.max(0, top), behavior: reduce ? 'auto' : 'smooth' });
          return;
        }
        if (Date.now() - started < 2000) timer = window.setTimeout(attempt, 100);
      };
      timer = window.setTimeout(attempt, pageChanged ? 300 : 40);
    };
    scrollToAnchor();
    window.addEventListener(SECTION_EVENT, scrollToAnchor);
    window.addEventListener('popstate', scrollToAnchor);
    window.addEventListener('hashchange', scrollToAnchor);
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener(SECTION_EVENT, scrollToAnchor);
      window.removeEventListener('popstate', scrollToAnchor);
      window.removeEventListener('hashchange', scrollToAnchor);
    };
  }, []);

  const {
    tasks,
    categories,
    handleSetTask,
    addCategory,
    updateCategory,
  } = useTaskManager();

  const {
    yatraPlan,
    yatraPlanSettings,
    toggleInYatraPlan,
    removeFromYatraPlan,
    updateYatraPlanItem,
    isInYatraPlan,
  } = useYatraPlan();


  const t = useMemo(() => I18N_DATA[language], [language]);

  const handleSplashFinished = useCallback(() => {
    try { localStorage.setItem('dharmasetu_splash_seen', '1'); } catch { /* storage unavailable */ }
    setShowSplash(false);
  }, []);

  const setView = useCallback((newView: View, newId?: string | number) => {
    navigate(newView || 'home', newId);
  }, []);

  useEffect(() => {
    if (view === 'profile') {
      setView('settings');
    }
  }, [view]);

  // Logged-out visitors who open their profile get the login prompt instead of a silent redirect (Medium item 5).
  useEffect(() => {
    if (!userLoading && !currentUser && (view === 'settings' || view === 'savedInsights')) {
      openModal('login');
    }
  }, [view, currentUser, userLoading, openModal]);


  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth >= 768) { // md breakpoint
        setIsSidebarOpen(false);
      }
    };
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  useEffect(() => {
    const handleGlobalKeyDown = (e: KeyboardEvent) => {
      // Check for Cmd+K (Mac) or Ctrl+K (Windows)
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault();
        openModal('commandPalette');
      }
    };
    window.addEventListener('keydown', handleGlobalKeyDown);
    return () => window.removeEventListener('keydown', handleGlobalKeyDown);
  }, [openModal]);

  const handleLogout = () => {
    logout();
    setView('home');
    addToast('Signed out.', 'info');
  };


  // --- Modal Handlers ---
  const handleDarshanBooking = async (details: DarshanBookingDetails) => {
    if (!currentUser || !modalProps.temple) return;
    try {
      const result = await api.bookDarshan(modalProps.temple, details, currentUser, currentUser.token!);
      addToast(result.message, 'success');
      addNotification({ title: 'Darshan Booked', message: `Darshan at ${modalProps.temple.name} confirmed!`, type: 'booking', icon: 'eye' });
      await api.completeSpiritualTask(currentUser.id, 'darshan', currentUser.token);
      addToast("You've completed the 'Visit a Temple' task!", 'success');
      closeModal();
      openModal('bookingConfirmation', { type: 'Darshan', itemName: modalProps.temple.name, details, temple: modalProps.temple });
    } catch (err) {
      if (err instanceof Error) addToast(err.message, 'error');
    }
  };

  const handlePoojaBooking = async (details: PoojaBookingDetails) => {
    if (!currentUser) return;
    try {
      const result = await api.bookPooja(details, currentUser, currentUser.token!);
      addToast(result.message, 'success');
      addNotification({ title: 'Pooja Booked', message: `${details.pooja.name} pooja booking confirmed!`, type: 'booking', icon: 'flame' });
      closeModal();
      openModal('bookingConfirmation', { type: 'Pooja', itemName: details.pooja.name, details, temple: details.temple });
    } catch (err) {
      if (err instanceof Error) addToast(err.message, 'error');
    }
  };

  const handleYatraBooking = async (details: YatraBookingDetails) => {
    if (!currentUser) return;
    try {
      const result = await api.bookYatra(details, currentUser, currentUser.token!);
      addToast(result.message, 'success');
      addNotification({ title: 'Yatra Booked', message: `${details.yatra.name} pilgrimage booking confirmed!`, type: 'booking', icon: 'compass' });
      closeModal();
      openModal('bookingConfirmation', { type: 'Yatra', itemName: details.yatra.name, details });
    } catch (err) {
      if (err instanceof Error) addToast(err.message, 'error');
    }
  };

  const handleYatraQuoteRequest = async (details: YatraQuoteRequest) => {
    if (!currentUser) return;
    try {
      const result = await api.submitYatraQuoteRequest(details, currentUser);
      addToast(result.message, 'success');
      closeModal();
    } catch (err) {
      if (err instanceof Error) addToast(err.message, 'error');
    }
  };

  const handlePanditBooking = async (details: { date: Date, timeSlot: string }) => {
    if (!currentUser || !modalProps.pandit || !modalProps.event) return;
    try {
      const result = await api.bookPandit(modalProps.pandit, modalProps.event, currentUser, details);
      addToast(result.message, 'success');
      closeModal();
    } catch (err) {
      if (err instanceof Error) addToast(err.message, 'error');
    }
  };

  const handleDonation = async (amount: number, purpose: DonationOption) => {
    if (!currentUser) return;
    try {
      const result = await api.makeDonation(amount, purpose, currentUser, modalProps.temple);
      addToast(result.message, 'success');
      addNotification({ title: 'Donation Received', message: `₹${amount} donated for ${purpose.title}. Thank you for your seva!`, type: 'booking', icon: 'heart-hand' });
      await api.completeSpiritualTask(currentUser.id, 'seva', currentUser.token);
      addToast("You've completed the 'Offer Seva' task!", 'success');
      closeModal();
    } catch (err) {
      if (err instanceof Error) addToast(err.message, 'error');
    }
  };

  const handleTempleSubmission = async (templeData: TempleSubmissionData) => {
    try {
      if (currentUser) {
        const result = await api.submitTemple(templeData, currentUser);
        addToast(result.message, 'success');
      } else {
        await api.addDirectTemple({
          name: templeData.name,
          location: templeData.location,
          history: templeData.history,
          imageUrl: templeData.imageUrl,
          darshanTimings: templeData.darshanTimings,
        });
        addToast('Sacred temple added successfully to Dharma Setu!', 'success');
      }
      closeModal();
    } catch (err) {
      if (err instanceof Error) addToast(err.message, 'error');
    }
  };

  const handleUpdatePoojaAssociations = async (templeId: number, selectedPoojaIds: number[]) => {
    if (!currentUser?.token) return;
    try {
      const result = await api.updatePoojaAssociationsForTemple(templeId, selectedPoojaIds, currentUser.token);
      addToast(result.message, 'success');
      closeModal();
    } catch (err) {
      if (err instanceof Error) addToast(err.message, 'error');
    }
  };

  const handleCompleteMeditation = async () => {
    if (!currentUser) return;
    try {
      await api.completeSpiritualTask(currentUser.id, 'meditate', currentUser.token);
      addToast(t.meditationComplete, 'success');
      closeModal();
    } catch (err) {
      if (err instanceof Error) addToast(err.message, 'error');
    }
  };

  const handleSevaClick = () => {
    if (currentUser) {
      openModal('donation');
    } else {
      openModal('login');
    }
  };

  const getUserLocation = (): Promise<{ latitude: number, longitude: number }> => {
    return new Promise((resolve, reject) => {
      if (!navigator.geolocation) {
        return reject(new Error("Geolocation is not supported by your browser."));
      }
      navigator.geolocation.getCurrentPosition(
        (position) => resolve(position.coords),
        (error) => reject(error),
        { timeout: 10000 }
      );
    });
  };

  const handleDarshanClick = async (temple: Temple) => {
    if (!currentUser) {
      openModal('login');
      return;
    }

    const highCrowd = temple.crowdLevel === 'High' || temple.crowdLevel === 'Very High';

    if (highCrowd) {
      addToast("High crowd detected, searching for a nearby alternative...", 'info');
      const allTemples = await api.getTemples(language);
      let alternativeTemple: Temple | null = null;

      try {
        const userCoords = await getUserLocation();
        alternativeTemple = api.findClosestAlternative(userCoords, temple.id, allTemples);
      } catch (error) {
        addToast("Could not get location. Finding best available alternative.", 'info');
        const originalCity = temple.location.split(',')[0].trim();
        const alternativeInCity = allTemples.find(t =>
          t.id !== temple.id &&
          (t.crowdLevel === 'Low' || t.crowdLevel === 'Medium') &&
          t.location.includes(originalCity)
        );
        alternativeTemple = alternativeInCity || allTemples.find(t =>
          t.id !== temple.id && (t.crowdLevel === 'Low' || t.crowdLevel === 'Medium')
        ) || null;
      }

      if (alternativeTemple) {
        const allPoojas = await api.getPoojas(language);
        const alternativePoojas = allPoojas.filter(p => p.templeIds?.includes(alternativeTemple!.id));

        openModal('crowdAlert', {
          originalTemple: temple,
          alternativeTemple: alternativeTemple,
          alternativePoojas: alternativePoojas,
          onProceed: () => { closeModal(); openModal('darshanBooking', { temple }); },
          onExploreAlternative: () => { closeModal(); setView('templeDetail', alternativeTemple!.id); },
          onBookPooja: (pooja: Pooja) => { openModal('poojaBooking', { pooja, temple: alternativeTemple }); }
        });
      } else {
        openModal('darshanBooking', { temple });
      }
    } else {
      openModal('darshanBooking', { temple });
    }
  };


  const renderView = () => {
    if ((view as string) === 'design-kit' && import.meta.env.DEV && SacredGallery) return <SacredGallery />;
    // MVP scope: modules outside the four launch modules show "Coming soon".
    if (!isLive(view, id)) {
      return <ComingSoon view={view} id={id} onNavigate={setView} />;
    }
    const yatraPlanProps = { yatraPlan: yatraPlan.map(item => item.temple), isInYatraPlan, onToggleYatraPlan: toggleInYatraPlan, onMenuClick: () => setIsSidebarOpen(true) };
    switch (view) {
      case 'home':
        return <Home t={t} language={language} setLanguage={setLanguage} onDarshanClick={handleDarshanClick} {...yatraPlanProps} />;
      case 'temples':
      case 'poojas':
      case 'yatras':
      case 'events':
        return <GridView type={view} t={t} onDarshanClick={handleDarshanClick} language={language} {...yatraPlanProps} />;
      case 'knowledge':
        return <KnowledgeView t={t} language={language} />;
      case 'chantingZone':
        return <ChantingZone t={t} />;
      case 'chakraSanctuary':
        return <ChakraSanctuary user={currentUser} t={t} />;
      case 'yatraPlanner':
        return <YatraPlannerView t={t} language={language} />;
      case 'satsang':
        if (id) {
          const roomId = parseInt(id, 10);
          return !isNaN(roomId) ? <ChatRoom roomId={roomId} t={t} /> : <SatsangView t={t} />;
        }
        return <SatsangView t={t} />;
      case 'search':
        return <SearchView query={id!} t={t} language={language} {...yatraPlanProps} />;
      case 'templeDetail':
        return <TempleDetail templeId={id!} t={t} language={language} onDarshanClick={handleDarshanClick} {...yatraPlanProps} />;
      case 'eventDetail':
        return <EventDetail eventId={id!} t={t} language={language} />;
      case 'bookReader':
        return <BookReader bookId={id!} t={t} language={language} />;
      case 'settings':
        return currentUser ? <SettingsView user={currentUser} t={t} setLang={setLanguage} currentLang={language} /> : <SettingsSignInPrompt onLoginClick={() => openModal('login')} />;
      case 'dashboard':
        return currentUser?.role === 'admin' ? <AdminDashboard t={t} /> : <Home t={t} language={language} onDarshanClick={handleDarshanClick} {...yatraPlanProps} />;
      case 'savedInsights':
        return currentUser ? <SavedInsights t={t} /> : <Home t={t} language={language} onDarshanClick={handleDarshanClick} {...yatraPlanProps} />;
      case 'stateSanctuary':
        return <StateSanctuary t={t} language={language} onNavigate={setView} />;
      case 'restorationSanctuary':
        return <RestorationSanctuary t={t} language={language} onNavigate={setView} onDonate={(temple) => openModal('donation', { temple })} openModal={openModal} />;
      case 'restorationSubmission':
        return <RestorationSubmission t={t} language={language} onNavigate={setView} onSubmit={handleTempleSubmission} />;
      case 'divyaMarga':
        return <DivyaMarga t={t} language={language} onNavigate={setView} openModal={openModal} initialTab={id === 'bookings' ? 'bookings' : 'explore'} />;
      case 'dailySadhana':
        return <DailySadhana t={t} language={language} onNavigate={setView} openModal={openModal} />;
      case 'meditationZone':
        return <MeditationZone t={t} />;
      case 'cosmos':
        return <CosmosView t={t} />;
      case 'mart':
        // /dharma-mart/<slug> is a product page; /dharma-mart is the catalogue.
        if (id) return <ProductPage slug={id} t={t} language={language} />;
        return <DharmaMart t={t} language={language} />;
      case 'library':
        return <VedasView t={t} id={id} onNavigate={setView} />;
      case 'explore':
        return <ExploreView t={t} />;
      case 'panchang':
        return <PanchangPage id={id} />;
      case 'privacy':
        return <PrivacyPolicy t={t} language={language} />;
      case 'nearby':
        return <NearbyView t={t} language={language} {...yatraPlanProps} />;
      default:
        return <Home t={t} language={language} onDarshanClick={handleDarshanClick} {...yatraPlanProps} />;
    }
  };

  if (showSplash) {
    return <SplashScreen onFinished={handleSplashFinished} />;
  }

  const isHomeView = view === 'home' || (view as string) === '';

  return (
    <div className="relative flex h-screen flex-col bg-ds-parchment">
      {/* Skip to main content link for keyboard/screen reader users */}
      <a href="#main-content" className="sr-only focus:not-sr-only focus:absolute focus:top-2 focus:left-2 focus:z-[200] focus:bg-ds-maroon focus:text-ds-ivory focus:px-4 focus:py-2 focus:rounded-full focus:font-semibold focus:text-sm">
        Skip to main content
      </a>
      <NetworkStatus />
      <CookieConsent hidden={showWelcome || showDevataModal} />
      <Sidebar
        currentLang={language}
        setLang={setLanguage}
        t={t}
        currentUser={currentUser}
        currentView={view}
        onSetView={setView}
        onLoginClick={() => openModal('login')}
        onSevaClick={handleSevaClick}
        logout={handleLogout}
        isOpen={isSidebarOpen}
        setIsOpen={setIsSidebarOpen}
      />

      {isSidebarOpen && (
        <div
          onClick={() => setIsSidebarOpen(false)}
          className="fixed inset-0 z-40 cursor-pointer bg-[#2A0816]/45 animate-fade-in"
          aria-hidden="true"
        />
      )}

      <div className="relative z-1 flex-1 flex flex-col h-screen overflow-hidden">
        <Header
          currentUser={currentUser}
          t={t}
          currentLang={language}
          setLang={setLanguage}
          onMenuClick={() => setIsSidebarOpen(true)}
          onUserClick={() => setView('settings')}
          onLoginClick={() => openModal('login')}
          isHomeOnDesktop={isHomeView}
        />
        <main id="main-content" className="flex-1 overflow-y-auto bg-ds-parchment pb-[60px] md:pb-0" aria-busy={userLoading}>
          {userLoading ? (
            <div role="status" className="flex justify-center items-center h-full min-h-[60vh]" aria-label={t.festivalsLoading}>
              <DharmaLoader size="lg" />
            </div>
          ) : (
            <ErrorBoundary key={view}>
              <Suspense fallback={<SubscreenLoader />}>
                  <AnimatePresence mode="wait">
                    <motion.div
                      key={view + (id || '')}
                      initial={{ opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -8 }}
                      transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
                      className="min-h-full"
                    >
                      {renderView()}
                      {/* Home renders its own footer as the last section; every other page gets it here. */}
                      {!isHomeView && <Footer t={t} currentLang={language} setLang={setLanguage} />}
                    </motion.div>
                  </AnimatePresence>
              </Suspense>
            </ErrorBoundary>
          )}
        </main>
      </div>

      {/* Yatra plan shortcut (only when the visitor has saved temples) */}
      {yatraPlan.length > 0 && view !== 'satsang' && (
        <div className="fixed bottom-[76px] left-4 z-30 md:bottom-6 md:left-6">
          <button
            type="button"
            onClick={() => openModal('yatraPlan', {
              plan: yatraPlan,
              settings: yatraPlanSettings,
              onRemove: removeFromYatraPlan,
              onUpdate: updateYatraPlanItem,
              onOpenPlanner: () => {
                closeModal();
                setView('yatraPlanner');
              }
            })}
            className="btn-secondary btn-sm shadow-ds-2"
            aria-label={`Open your yatra plan, ${yatraPlan.length} ${yatraPlan.length === 1 ? 'temple' : 'temples'}`}
          >
            <SacredIcon name="compass-mandala" size={18} />
            <span>Yatra plan</span>
            <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-ds-maroon px-1.5 text-[11px] font-semibold text-ds-ivory">
              {yatraPlan.length}
            </span>
          </button>
        </div>
      )}

      {/* MODAL RENDERER */}
      <ModalRenderer
        t={t}
        language={language}
        categories={categories}
        onDarshanBooking={handleDarshanBooking}
        onPoojaBooking={handlePoojaBooking}
        onYatraBooking={handleYatraBooking}
        onYatraQuoteRequest={handleYatraQuoteRequest}
        onPanditBooking={handlePanditBooking}
        onDonation={handleDonation}
        onTempleSubmission={handleTempleSubmission}
        onUpdatePoojaAssociations={handleUpdatePoojaAssociations}
        onCompleteMeditation={handleCompleteMeditation}
        onSetTask={handleSetTask}
        onAddCategory={addCategory}
        onUpdateCategory={updateCategory}
      />

      <FloatingDock />

      {/* Quick tools: labelled Panchang (and, in a later release, AI Guru) buttons, grouped on desktop.
          On mobile they live in the bottom bar (FloatingDock) so nothing covers page content. */}
      {view !== 'satsang' && (
        <nav aria-label="Quick tools" className="fixed bottom-6 right-6 z-30 hidden flex-col items-end gap-2 md:flex">
          <button type="button" onClick={() => navigate('panchang')} className="btn-secondary btn-sm shadow-ds-2">
            <SacredIcon name="calendar-panchang" size={18} />
            <span>Today's Panchang</span>
          </button>
          {FEATURES.aiGuru && (
            <button type="button" onClick={() => openModal('aiGuruChat')} className="btn-primary btn-sm shadow-ds-2">
              <SacredIcon name="guru" size={18} />
              <span>Ask AI Guru</span>
            </button>
          )}
        </nav>
      )}
      {/* Welcome Onboarding Flow */}
      {showWelcome && !showSplash && (
        <WelcomeFlow t={t} onComplete={() => setShowWelcome(false)} onNavigate={setView} currentLang={language} setLang={setLanguage} />
      )}
      
      {/* Ishta Devata Selector */}
      {showDevataModal && (
        <IshtaDevataModal onClose={() => setShowDevataModal(false)} />
      )}
    </div>
  );
};
