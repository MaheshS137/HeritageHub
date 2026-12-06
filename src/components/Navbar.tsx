import { useState, useEffect, useRef } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { AnimatePresence, motion, useMotionValueEvent, useScroll } from 'motion/react';
import {
  BookOpen,
  ChevronDown,
  Compass,
  History,
  Landmark,
  LayoutDashboard,
  LogIn,
  Map as MapIcon,
  Menu,
  Mic,
  Search,
  X,
} from 'lucide-react';
import { GlobalSearchModal } from './GlobalSearchModal';
import { useI18n, type SupportedLanguage } from '../i18n/I18nContext';
import { useAuth } from '../context/AuthContext';
import { getDashboardPathForRole } from './auth/ProtectedRoute';
import { HERITAGE_EASE, ScrollProgressBar } from './motion/MotionPrimitives';

const LANG_OPTIONS: Array<{ code: SupportedLanguage; label: string; aria: string }> = [
  { code: 'en', label: 'EN', aria: 'English' },
  { code: 'kn', label: 'ಕನ್ನಡ', aria: 'Kannada' },
  { code: 'hi', label: 'हिन्दी', aria: 'Hindi' },
];

export function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [discoverOpen, setDiscoverOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const discoverRef = useRef<HTMLDivElement | null>(null);
  const location = useLocation();
  const { lang, t } = useI18n();
  const { user, changeLanguageAndSync } = useAuth();
  const { scrollY } = useScroll();

  useMotionValueEvent(scrollY, 'change', (latest) => {
    const next = latest > 12;
    if (next !== isScrolled) setIsScrolled(next);
  });

  const discoverItems = [
    {
      label: t('nav.explore', 'Explore Map'),
      description: 'Interactive 31-district heritage map',
      to: '/explore',
      icon: MapIcon,
    },
    {
      label: t('nav.districtExplorer', 'District Tree'),
      description: 'Living Karnataka Heritage Tree explorer',
      to: '/district-explorer',
      icon: Compass,
    },
    {
      label: t('nav.timeline', 'Historical Timeline'),
      description: '11 eras from Kadambas to Modern Karnataka',
      to: '/timeline',
      icon: History,
    },
    {
      label: t('nav.stories', 'Story Mode'),
      description: 'Guided 6-chapter journeys with audio narration',
      to: '/stories',
      icon: BookOpen,
    },
    {
      label: t('nav.culture', 'Cultural Archive'),
      description: 'Monuments, festivals, arts, crafts & cuisine',
      to: '/culture',
      icon: Landmark,
    },
    {
      label: t('nav.voices', 'Voices of Karnataka'),
      description: 'Community folklore, oral traditions & recipes',
      to: '/voices',
      icon: Mic,
    },
  ];

  const primaryLinks = [
    { label: t('nav.community', 'Community'), to: '/community' },
    { label: t('nav.tripPlanner', 'Trip Planner'), to: '/trip-planner' },
    { label: t('nav.passport', 'Passport'), to: '/passport' },
    { label: t('nav.about', 'About'), to: '/about' },
  ];

  const isDiscoverActive =
    location.pathname.startsWith('/explore') ||
    location.pathname.startsWith('/district') ||
    location.pathname.startsWith('/timeline') ||
    location.pathname.startsWith('/stories') ||
    location.pathname.startsWith('/culture') ||
    location.pathname.startsWith('/voices');

  const dashboardHref = user ? getDashboardPathForRole(user.role) : '/auth';
  const dashboardLabel = user
    ? user.role === 'ADMIN'
      ? t('nav.adminDashboard', 'Admin Console')
      : user.role === 'JOURNALIST'
        ? t('nav.journalistDashboard', 'Journalist Studio')
        : t('nav.userDashboard', 'Dashboard')
    : t('nav.signIn', 'Sign In');

  useEffect(() => {
    setMobileOpen(false);
    setDiscoverOpen(false);
  }, [location.pathname, location.search]);

  useEffect(() => {
    if (!discoverOpen) return;
    const handleClickOutside = (e: MouseEvent) => {
      if (discoverRef.current && !discoverRef.current.contains(e.target as Node)) {
        setDiscoverOpen(false);
      }
    };
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setDiscoverOpen(false);
    };
    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [discoverOpen]);

  return (
    <>
      <header
        className={`sticky top-0 z-40 w-full backdrop-blur-md border-b border-[#EADEC8] transition-[background-color,box-shadow] duration-250 ${
          isScrolled
            ? 'bg-[#FFFDF7]/98 shadow-[0_6px_22px_rgba(32,28,27,0.08)]'
            : 'bg-[#FFFDF7]/95 shadow-none'
        }`}
      >
        <div className="hh-karnataka-rule w-full" aria-hidden="true" />
        <div className="max-w-[1240px] mx-auto px-5 sm:px-8 h-16 flex items-center justify-between gap-4 lg:gap-6">
          {/* Zone 1: Single-line Brand Wordmark */}
          <Link
            to="/"
            className="inline-flex items-center gap-2.5 font-serif text-xl font-semibold tracking-tight text-[#292522] whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#C92332]"
          >
            <svg
              width="24"
              height="24"
              viewBox="0 0 24 24"
              fill="none"
              aria-hidden="true"
              className="shrink-0"
            >
              <path
                d="M4 20H20M6 20V10C6 6.686 8.686 4 12 4C15.314 4 18 6.686 18 10V20"
                stroke="#C92332"
                strokeWidth="1.8"
                strokeLinecap="round"
              />
              <path
                d="M12 4V20M9 11.5H15"
                stroke="#F8C928"
                strokeWidth="1.6"
                strokeLinecap="round"
              />
            </svg>
            <span>HeritageHub</span>
          </Link>

          {/* Zone 2: Clean Single-Row Navigation (Home + Discover ▾ + Community + Trip Planner + Passport + About) */}
          <nav
            aria-label="Primary navigation"
            className="hidden lg:flex items-center gap-5 xl:gap-6 text-[13px] font-medium text-[#77716B]"
          >
            <NavLink
              to="/"
              end
              className={`relative py-2 transition-colors duration-150 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#C92332] ${
                location.pathname === '/'
                  ? 'text-[#941D2A] font-semibold'
                  : 'text-[#77716B] hover:text-[#292522]'
              }`}
            >
              <span>{t('nav.home', 'Home')}</span>
              {location.pathname === '/' && (
                <motion.span
                  layoutId="hh-nav-active-bar"
                  transition={{ duration: 0.24, ease: HERITAGE_EASE }}
                  className="absolute left-0 right-0 -bottom-[1px] h-[2px] rounded-full bg-gradient-to-r from-[#C92332] to-[#F8C928]"
                  aria-hidden="true"
                />
              )}
            </NavLink>

            {/* Discover Dropdown */}
            <div ref={discoverRef} className="relative">
              <button
                type="button"
                onClick={() => setDiscoverOpen((prev) => !prev)}
                aria-expanded={discoverOpen}
                aria-haspopup="menu"
                className={`relative py-2 inline-flex items-center gap-1 transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#C92332] ${
                  isDiscoverActive || discoverOpen
                    ? 'text-[#941D2A] font-semibold'
                    : 'text-[#77716B] hover:text-[#292522]'
                }`}
              >
                <span>{t('nav.discover', 'Discover')}</span>
                <ChevronDown
                  className={`w-3.5 h-3.5 transition-transform duration-200 ${
                    discoverOpen ? 'rotate-180 text-[#C92332]' : ''
                  }`}
                  aria-hidden="true"
                />
                {isDiscoverActive && (
                  <motion.span
                    layoutId="hh-nav-active-bar"
                    transition={{ duration: 0.24, ease: HERITAGE_EASE }}
                    className="absolute left-0 right-0 -bottom-[1px] h-[2px] rounded-full bg-gradient-to-r from-[#C92332] to-[#F8C928]"
                    aria-hidden="true"
                  />
                )}
              </button>

              <AnimatePresence>
                {discoverOpen && (
                  <motion.div
                    role="menu"
                    initial={{ opacity: 0, y: 8, scale: 0.98 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: 6, scale: 0.98 }}
                    transition={{ duration: 0.18, ease: HERITAGE_EASE }}
                    className="absolute left-0 top-full mt-2 w-[330px] rounded-xl border border-[#EADEC8] bg-[#FFFDF7] shadow-[0_18px_40px_rgba(32,28,27,0.14)] p-2 z-50"
                  >
                    {discoverItems.map((item) => {
                      const Icon = item.icon;
                      const itemActive =
                        item.to === '/district-explorer'
                          ? location.pathname.startsWith('/district')
                          : location.pathname.startsWith(item.to);
                      return (
                        <Link
                          key={item.to}
                          role="menuitem"
                          to={item.to}
                          onClick={() => setDiscoverOpen(false)}
                          className={`flex items-start gap-3 p-2.5 rounded-lg transition-colors ${
                            itemActive
                              ? 'bg-[#FBF6E8] text-[#941D2A]'
                              : 'text-[#292522] hover:bg-[#FBF6E8]/80'
                          }`}
                        >
                          <span
                            className={`w-8 h-8 rounded-md flex items-center justify-center shrink-0 ${
                              itemActive
                                ? 'bg-[#C92332] text-[#F8C928]'
                                : 'bg-[#FBF6E8] border border-[#EADEC8] text-[#C92332]'
                            }`}
                          >
                            <Icon className="w-4 h-4" aria-hidden="true" />
                          </span>
                          <div className="min-w-0">
                            <p className="text-[13px] font-semibold leading-tight">{item.label}</p>
                            <p className="text-[11px] text-[#77716B] mt-0.5 leading-snug">
                              {item.description}
                            </p>
                          </div>
                        </Link>
                      );
                    })}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {primaryLinks.map((item) => {
              const active = location.pathname.startsWith(item.to);
              return (
                <NavLink
                  key={item.to}
                  to={item.to}
                  className={`relative py-2 transition-colors duration-150 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#C92332] ${
                    active
                      ? 'text-[#941D2A] font-semibold'
                      : 'text-[#77716B] hover:text-[#292522]'
                  }`}
                >
                  <span>{item.label}</span>
                  {active && (
                    <motion.span
                      layoutId="hh-nav-active-bar"
                      transition={{ duration: 0.24, ease: HERITAGE_EASE }}
                      className="absolute left-0 right-0 -bottom-[1px] h-[2px] rounded-full bg-gradient-to-r from-[#C92332] to-[#F8C928]"
                      aria-hidden="true"
                    />
                  )}
                </NavLink>
              );
            })}
          </nav>

          {/* Zone 3: Language Switcher + Account + Global Search + Mobile Toggle */}
          <div className="flex items-center gap-2 shrink-0">
            <div
              role="group"
              aria-label={t('nav.language', 'Language')}
              className="hidden sm:inline-flex items-center border border-[#EADEC8] bg-[#FFFFFF] rounded-md overflow-hidden"
            >
              {LANG_OPTIONS.map((opt) => (
                <button
                  key={opt.code}
                  type="button"
                  onClick={() => changeLanguageAndSync(opt.code)}
                  aria-label={opt.aria}
                  aria-pressed={lang === opt.code}
                  className={`px-2.5 py-1.5 min-h-[36px] text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0 border-r border-[#EADEC8] last:border-r-0 ${
                    lang === opt.code
                      ? 'bg-[#F8C928] text-[#201C1B]'
                      : 'text-[#77716B] hover:text-[#292522] hover:bg-[#FBF6E8]'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>

            <Link
              to={dashboardHref}
              className="hidden sm:inline-flex items-center justify-center gap-1.5 px-3.5 py-2 min-h-[40px] text-xs font-semibold text-[#941D2A] border border-[#EADEC8] bg-[#FFFFFF] hover:border-[#C92332] hover:bg-[#FBF6E8] rounded-md whitespace-nowrap shrink-0 transition-colors"
            >
              {user ? (
                <LayoutDashboard className="w-3.5 h-3.5 text-[#C92332]" aria-hidden="true" />
              ) : (
                <LogIn className="w-3.5 h-3.5 text-[#C92332]" aria-hidden="true" />
              )}
              <span>{dashboardLabel}</span>
            </Link>

            <button
              type="button"
              onClick={() => setSearchOpen(true)}
              className="hh-btn-interactive inline-flex items-center justify-center gap-2 px-3.5 py-2 min-h-[40px] text-xs font-semibold tracking-wide text-[#FFFFFF] bg-[#C92332] hover:bg-[#941D2A] rounded-md whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F8C928]"
            >
              <Search className="w-3.5 h-3.5" aria-hidden="true" />
              <span className="hidden lg:inline">{t('nav.search', 'Search')}</span>
            </button>

            <button
              type="button"
              onClick={() => setMobileOpen((prev) => !prev)}
              aria-expanded={mobileOpen}
              aria-controls="mobile-navigation-drawer"
              aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
              className="lg:hidden inline-flex items-center justify-center w-11 h-11 text-[#292522] hover:text-[#C92332] transition-colors cursor-pointer"
            >
              {mobileOpen ? (
                <X className="w-5 h-5" aria-hidden="true" />
              ) : (
                <Menu className="w-5 h-5" aria-hidden="true" />
              )}
            </button>
          </div>
        </div>

        {/* Responsive mobile drawer */}
        <AnimatePresence initial={false}>
          {mobileOpen && (
            <motion.div
              id="mobile-navigation-drawer"
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.24, ease: HERITAGE_EASE }}
              className="lg:hidden overflow-hidden bg-[#FFFDF7] border-t border-[#EADEC8] max-h-[82vh] overflow-y-auto"
            >
              <div className="px-5 py-5 space-y-4">
                <nav aria-label="Mobile navigation" className="flex flex-col gap-1">
                  <NavLink
                    to="/"
                    end
                    className={({ isActive }) =>
                      `px-3 py-2.5 text-base font-medium rounded-md transition-colors ${
                        isActive
                          ? 'text-[#941D2A] bg-[#FBF6E8] font-semibold'
                          : 'text-[#292522] hover:bg-[#FFFFFF]'
                      }`
                    }
                  >
                    {t('nav.home', 'Home')}
                  </NavLink>

                  <p className="px-3 pt-3 pb-1 text-[11px] font-bold uppercase tracking-[0.14em] text-[#941D2A]">
                    {t('nav.discover', 'Discover Karnataka')}
                  </p>
                  {discoverItems.map((item) => {
                    const Icon = item.icon;
                    return (
                      <NavLink
                        key={item.to}
                        to={item.to}
                        className={({ isActive }) =>
                          `px-3 py-2.5 text-sm font-medium rounded-md flex items-center gap-2.5 transition-colors ${
                            isActive
                              ? 'text-[#941D2A] bg-[#FBF6E8] font-semibold'
                              : 'text-[#292522] hover:bg-[#FFFFFF]'
                          }`
                        }
                      >
                        <Icon className="w-4 h-4 text-[#C92332] shrink-0" aria-hidden="true" />
                        <span>{item.label}</span>
                      </NavLink>
                    );
                  })}

                  <p className="px-3 pt-3 pb-1 text-[11px] font-bold uppercase tracking-[0.14em] text-[#941D2A]">
                    Platform
                  </p>
                  {primaryLinks.map((item) => (
                    <NavLink
                      key={item.to}
                      to={item.to}
                      className={({ isActive }) =>
                        `px-3 py-2.5 text-base font-medium rounded-md transition-colors ${
                          isActive
                            ? 'text-[#941D2A] bg-[#FBF6E8] font-semibold'
                            : 'text-[#292522] hover:bg-[#FFFFFF]'
                        }`
                      }
                    >
                      {item.label}
                    </NavLink>
                  ))}

                  <Link
                    to={dashboardHref}
                    className="mt-2 px-3 py-3 text-base font-semibold text-[#C92332] hover:bg-[#FBF6E8] rounded-md flex items-center gap-2 border-t border-[#EADEC8]"
                  >
                    {user ? (
                      <LayoutDashboard className="w-4 h-4" aria-hidden="true" />
                    ) : (
                      <LogIn className="w-4 h-4" aria-hidden="true" />
                    )}
                    <span>{dashboardLabel}</span>
                  </Link>
                </nav>

                <div className="pt-3 border-t border-[#EADEC8] flex items-center justify-between gap-2">
                  <span className="text-xs font-semibold uppercase tracking-[0.12em] text-[#77716B]">
                    {t('nav.language', 'Language')}
                  </span>
                  <div className="inline-flex items-center border border-[#EADEC8] bg-[#FFFFFF] rounded-md overflow-hidden">
                    {LANG_OPTIONS.map((opt) => (
                      <button
                        key={opt.code}
                        type="button"
                        onClick={() => changeLanguageAndSync(opt.code)}
                        aria-pressed={lang === opt.code}
                        className={`px-3 py-2 text-xs font-semibold border-r border-[#EADEC8] last:border-r-0 cursor-pointer ${
                          lang === opt.code
                            ? 'bg-[#F8C928] text-[#201C1B]'
                            : 'text-[#77716B] hover:text-[#292522]'
                        }`}
                      >
                        {opt.label}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
        <ScrollProgressBar />
      </header>

      <GlobalSearchModal isOpen={searchOpen} onClose={() => setSearchOpen(false)} />
    </>
  );
}
