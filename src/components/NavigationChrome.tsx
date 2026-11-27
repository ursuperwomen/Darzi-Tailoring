import React from 'react';
import { COPY } from '../data/darziData';
import { AppTab, Language } from '../types/darzi';
import { Icon } from './Icon';

interface NavigationChromeProps {
  activeTab: AppTab;
  onSelectTab: (tab: AppTab) => void;
  canGoBack: boolean;
  onGoBack: () => void;
  language: Language;
  onToggleLanguage: () => void;
  bagCount: number;
  activeOrdersCount: number;
  userName: string;
}

const SCREEN_TITLES: Record<AppTab, { en: string; hi: string }> = {
  home: { en: 'Services', hi: 'सेवाएं' },
  book: { en: 'Book Session', hi: 'सिलाई बुक करें' },
  orders: { en: 'Your Bookings', hi: 'आपकी बुकिंग' },
  measure: { en: 'Measurements', hi: 'परिवार के नाप' },
  profile: { en: 'Profile & Address', hi: 'प्रोफ़ाइल व पता' },
};

export const TopNavHeader: React.FC<NavigationChromeProps> = ({
  activeTab,
  onSelectTab,
  canGoBack,
  onGoBack,
  language,
  onToggleLanguage,
  bagCount,
  activeOrdersCount,
  userName,
}) => {
  const t = COPY[language];
  const isHi = language === 'hi';
  const showBack = activeTab !== 'home' || canGoBack;

  const navItems: { id: AppTab; label: string }[] = [
    { id: 'home', label: t.navHome },
    { id: 'book', label: bagCount > 0 ? `${t.navBook} (${bagCount})` : t.navBook },
    {
      id: 'orders',
      label: activeOrdersCount > 0 ? `${t.navOrders} (${activeOrdersCount})` : t.navOrders,
    },
    { id: 'measure', label: t.navMeasure },
  ];

  return (
    <header className="sticky top-0 z-30 bg-surface/95 backdrop-blur-md border-b border-outline-variant">
      {/* Desktop 3-Zone Top Bar */}
      <div className="hidden md:flex items-center justify-between gap-8 max-w-6xl mx-auto px-6 h-16">
        <div className="flex items-center gap-3 shrink-0">
          {showBack && (
            <button
              type="button"
              onClick={onGoBack}
              aria-label={isHi ? 'पीछे जाएं' : 'Go back'}
              className="min-h-[40px] min-w-[40px] rounded-full bg-surface-container border border-outline-variant text-on-surface hover:border-primary hover:text-primary inline-flex items-center justify-center transition-colors cursor-pointer"
            >
              <Icon name="arrow_back" className="text-[20px]" />
            </button>
          )}
          <button
            type="button"
            onClick={() => onSelectTab('home')}
            className="font-display text-[28px] leading-none text-primary whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded-lg px-1"
          >
            {t.brand}
          </button>
        </div>

        <nav className="flex items-center gap-6" aria-label="Primary Navigation">
          {navItems.map((item) => {
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelectTab(item.id)}
                className={`min-h-[40px] px-2 text-[15px] font-bold whitespace-nowrap shrink-0 transition-colors cursor-pointer border-b-2 ${
                  isActive
                    ? 'text-primary border-primary'
                    : 'text-on-surface-variant border-transparent hover:text-on-surface'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </nav>

        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={onToggleLanguage}
            className="min-h-[40px] px-3 py-1.5 rounded-full border border-outline-variant bg-surface-container text-[13px] font-bold text-on-surface hover:border-primary transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            {language === 'en' ? 'हिन्दी' : 'English'}
          </button>

          <button
            type="button"
            onClick={() => onSelectTab('profile')}
            className={`min-h-[40px] px-4 py-2 rounded-full text-[14px] font-bold inline-flex items-center gap-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              activeTab === 'profile'
                ? 'bg-primary text-on-primary shadow-sm'
                : 'bg-primary-container text-on-primary-container hover:bg-primary hover:text-on-primary'
            }`}
          >
            <Icon name="person" className="text-[18px]" filled />
            <span className="max-w-[110px] truncate">{userName}</span>
          </button>
        </div>
      </div>

      {/* Mobile Compact App Bar (56px height) with Always-Working Back Button */}
      <div className="flex md:hidden items-center justify-between gap-2 px-3 sm:px-page-margin h-14">
        <div className="flex items-center gap-2 min-w-0">
          {showBack ? (
            <>
              <button
                type="button"
                onClick={onGoBack}
                aria-label={isHi ? 'पिछली स्क्रीन पर जाएं' : 'Go back'}
                className="min-h-[44px] min-w-[44px] rounded-full bg-surface-container border border-outline-variant text-on-surface active:scale-95 inline-flex items-center justify-center shrink-0 cursor-pointer"
              >
                <Icon name="arrow_back" className="text-[22px]" />
              </button>
              <span className="font-display text-[22px] leading-none text-on-surface truncate">
                {isHi ? SCREEN_TITLES[activeTab].hi : SCREEN_TITLES[activeTab].en}
              </span>
            </>
          ) : (
            <button
              type="button"
              onClick={() => onSelectTab('home')}
              className="font-display text-[26px] leading-none text-primary whitespace-nowrap shrink-0 cursor-pointer px-1"
            >
              {t.brand}
            </button>
          )}
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={onToggleLanguage}
            className="min-h-[40px] px-3 py-1 rounded-full bg-surface-container border border-outline-variant text-[13px] font-bold text-on-surface whitespace-nowrap shrink-0 cursor-pointer"
          >
            {language === 'en' ? 'हिं' : 'EN'}
          </button>
          <button
            type="button"
            onClick={() => onSelectTab('profile')}
            aria-label={t.navProfile}
            className={`min-h-[40px] min-w-[40px] rounded-full inline-flex items-center justify-center transition-colors cursor-pointer ${
              activeTab === 'profile'
                ? 'bg-primary text-on-primary'
                : 'bg-primary-container text-on-primary-container'
            }`}
          >
            <Icon name="person" className="text-[20px]" filled />
          </button>
        </div>
      </div>
    </header>
  );
};

interface MobileBottomNavProps {
  activeTab: AppTab;
  onSelectTab: (tab: AppTab) => void;
  language: Language;
  bagCount: number;
  activeOrdersCount: number;
}

export const MobileBottomNav: React.FC<MobileBottomNavProps> = ({
  activeTab,
  onSelectTab,
  language,
  bagCount,
  activeOrdersCount,
}) => {
  const t = COPY[language];

  const tabs: { id: AppTab; label: string; icon: string; badge?: number }[] = [
    { id: 'home', label: t.navHome, icon: 'storefront' },
    { id: 'book', label: t.navBook, icon: 'calendar_add_on', badge: bagCount },
    { id: 'orders', label: t.navOrders, icon: 'event_note', badge: activeOrdersCount },
    { id: 'measure', label: t.navMeasure, icon: 'straighten' },
  ];

  return (
    <nav
      aria-label="Mobile Navigation"
      className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-surface-container/95 backdrop-blur-md border-t border-outline-variant pb-safe shadow-[0_-4px_16px_rgba(30,27,75,0.06)]"
    >
      <div className="grid grid-cols-4 h-16 max-w-[520px] mx-auto px-1.5">
        {tabs.map((tab) => {
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => onSelectTab(tab.id)}
              className={`relative flex flex-col items-center justify-center gap-0.5 min-h-[48px] rounded-2xl my-1 transition-colors cursor-pointer ${
                isActive
                  ? 'text-primary bg-primary-container/70'
                  : 'text-on-surface-variant hover:text-on-surface'
              }`}
            >
              <div className="relative inline-flex items-center justify-center">
                <Icon name={tab.icon} className="text-[22px]" filled={isActive} />
                {tab.badge && tab.badge > 0 ? (
                  <span className="absolute -top-1 -right-2.5 min-w-[18px] h-[18px] px-1 rounded-full bg-primary text-on-primary font-mono text-[11px] font-bold flex items-center justify-center tabular-nums">
                    {tab.badge}
                  </span>
                ) : null}
              </div>
              <span className="text-[11px] font-bold leading-tight whitespace-nowrap">
                {tab.label}
              </span>
            </button>
          );
        })}
      </div>
    </nav>
  );
};
