import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { BookVisitView } from './components/BookVisitView';
import { HomeServicesView } from './components/HomeServicesView';
import { MeasurementsView } from './components/MeasurementsView';
import { MobileBottomNav, TopNavHeader } from './components/NavigationChrome';
import { OrdersView } from './components/OrdersView';
import { ProfileView } from './components/ProfileView';
import { WelcomeLoginScreen } from './components/WelcomeLoginScreen';
import {
  INITIAL_MEASUREMENT_PROFILES,
  INITIAL_ORDERS,
  TAILORING_SERVICES,
} from './data/darziData';
import {
  AppTab,
  BagItem,
  Language,
  MeasurementProfile,
  OrderStage,
  ReferencePhoto,
  TailoringService,
  TailorOrder,
  UserProfile,
} from './types/darzi';

const STORAGE_KEY = 'darzi_app_state_v2';

interface PersistedState {
  isLoggedIn: boolean;
  language: Language;
  user: UserProfile;
  bag: BagItem[];
  orders: TailorOrder[];
  measurementProfiles: MeasurementProfile[];
}

function loadInitialState(): PersistedState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      return JSON.parse(raw) as PersistedState;
    }
  } catch {
    // ignore storage errors
  }

  return {
    isLoggedIn: false,
    language: 'en',
    user: {
      name: '',
      mobile: '',
      address: 'B-42, Malviya Nagar, Jaipur',
      neighborhood: 'Malviya Nagar, Jaipur',
      preferFemaleTailor: true,
    },
    bag: [
      {
        serviceId: 'simple-blouse',
        quantity: 1,
        withLining: true,
        notes: '',
      },
    ],
    orders: INITIAL_ORDERS,
    measurementProfiles: INITIAL_MEASUREMENT_PROFILES,
  };
}

export default function App() {
  const [initial] = useState<PersistedState>(() => loadInitialState());
  const [isLoggedIn, setIsLoggedIn] = useState<boolean>(initial.isLoggedIn);
  const [language, setLanguage] = useState<Language>(initial.language);
  const [user, setUser] = useState<UserProfile>(initial.user);
  const [bag, setBag] = useState<BagItem[]>(initial.bag);
  const [orders, setOrders] = useState<TailorOrder[]>(initial.orders);
  const [measurementProfiles, setMeasurementProfiles] = useState<MeasurementProfile[]>(
    initial.measurementProfiles
  );

  const [activeTab, setActiveTab] = useState<AppTab>('home');
  const [tabHistory, setTabHistory] = useState<AppTab[]>([]);
  const [justBookedOrderId, setJustBookedOrderId] = useState<string | null>(null);
  const [referencePhoto, setReferencePhoto] = useState<ReferencePhoto | null>(null);
  const [voiceInstruction, setVoiceInstruction] = useState<string>('');

  const isPoppingRef = useRef(false);

  useEffect(() => {
    try {
      const payload: PersistedState = {
        isLoggedIn,
        language,
        user,
        bag,
        orders,
        measurementProfiles,
      };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
    } catch {
      // ignore storage quota errors
    }
  }, [isLoggedIn, language, user, bag, orders, measurementProfiles]);

  // Sync browser/phone hardware Back button with in-app navigation
  useEffect(() => {
    const handlePopState = (event: PopStateEvent) => {
      const state = event.state as { darziTab?: AppTab; loggedIn?: boolean } | null;
      isPoppingRef.current = true;
      if (state && typeof state.loggedIn === 'boolean') {
        setIsLoggedIn(state.loggedIn);
      }
      if (state?.darziTab) {
        setActiveTab(state.darziTab);
        setTabHistory((prev) => prev.slice(0, -1));
      } else {
        setActiveTab('home');
        setTabHistory([]);
      }
      window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
      setTimeout(() => {
        isPoppingRef.current = false;
      }, 0);
    };

    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  const navigateToTab = useCallback(
    (nextTab: AppTab) => {
      if (nextTab === activeTab) {
        window.scrollTo({ top: 0, behavior: 'smooth' });
        return;
      }
      setTabHistory((prev) => [...prev, activeTab]);
      setActiveTab(nextTab);
      if (!isPoppingRef.current) {
        try {
          window.history.pushState(
            { darziTab: nextTab, loggedIn: true },
            '',
            `#${nextTab}`
          );
        } catch {
          // ignore iframe history restrictions
        }
      }
      window.scrollTo({ top: 0, behavior: 'smooth' });
    },
    [activeTab]
  );

  const handleGoBack = useCallback(() => {
    if (tabHistory.length > 0) {
      const previousTab = tabHistory[tabHistory.length - 1];
      setTabHistory((prev) => prev.slice(0, -1));
      setActiveTab(previousTab);
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }

    if (activeTab !== 'home') {
      setActiveTab('home');
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
  }, [tabHistory, activeTab]);

  const toggleLanguage = () => {
    setLanguage((prev) => (prev === 'en' ? 'hi' : 'en'));
  };

  const handleCompleteLogin = (name: string, mobile: string) => {
    setUser((prev) => ({
      ...prev,
      name,
      mobile,
    }));
    setMeasurementProfiles((prev) =>
      prev.map((p, idx) =>
        idx === 0 ? { ...p, name: `${name} (Self)` } : p
      )
    );
    setIsLoggedIn(true);
    setActiveTab('home');
    setTabHistory([]);
    try {
      window.history.pushState({ darziTab: 'home', loggedIn: true }, '', '#home');
    } catch {
      // ignore
    }
  };

  const handleLogout = () => {
    setIsLoggedIn(false);
    setActiveTab('home');
    setTabHistory([]);
  };

  const handleAddService = (service: TailoringService) => {
    setBag((prev) => {
      const existing = prev.find((item) => item.serviceId === service.id);
      if (existing) {
        return prev.map((item) =>
          item.serviceId === service.id
            ? { ...item, quantity: item.quantity + 1 }
            : item
        );
      }
      return [
        ...prev,
        {
          serviceId: service.id,
          quantity: 1,
          withLining: Boolean(service.liningPrice),
          notes: '',
        },
      ];
    });
  };

  const handleAddQuickServiceById = (serviceId: string) => {
    const srv = TAILORING_SERVICES.find((s) => s.id === serviceId);
    if (srv) handleAddService(srv);
  };

  const handleUpdateQty = (serviceId: string, delta: number) => {
    setBag((prev) =>
      prev
        .map((item) =>
          item.serviceId === serviceId
            ? { ...item, quantity: item.quantity + delta }
            : item
        )
        .filter((item) => item.quantity > 0)
    );
  };

  const handleToggleLining = (serviceId: string) => {
    setBag((prev) =>
      prev.map((item) =>
        item.serviceId === serviceId
          ? { ...item, withLining: !item.withLining }
          : item
      )
    );
  };

  const handleUpdateNotes = (serviceId: string, notes: string) => {
    setBag((prev) =>
      prev.map((item) =>
        item.serviceId === serviceId ? { ...item, notes } : item
      )
    );
  };

  const handleConfirmOrder = (newOrder: TailorOrder) => {
    setOrders((prev) => [newOrder, ...prev]);
    setBag([]);
    setReferencePhoto(null);
    setVoiceInstruction('');
    setJustBookedOrderId(newOrder.id);
    navigateToTab('orders');
  };

  const handleAdvanceStage = (orderId: string) => {
    setOrders((prev) =>
      prev.map((order) => {
        if (order.id !== orderId || order.stage >= 4) return order;
        const nextStage = (order.stage + 1) as OrderStage;
        return {
          ...order,
          stage: nextStage,
          estimatedDelivery:
            nextStage === 4
              ? 'Completed live at home today'
              : order.estimatedDelivery,
        };
      })
    );
  };

  const handleRescheduleOrder = (
    orderId: string,
    newDate: string,
    newSlot: string
  ) => {
    setOrders((prev) =>
      prev.map((order) =>
        order.id === orderId
          ? { ...order, visitDate: newDate, visitSlot: newSlot }
          : order
      )
    );
  };

  const handleCancelOrder = (orderId: string) => {
    setOrders((prev) => prev.filter((order) => order.id !== orderId));
  };

  const handleSaveProfile = (updated: MeasurementProfile) => {
    setMeasurementProfiles((prev) =>
      prev.map((p) => (p.id === updated.id ? updated : p))
    );
  };

  const handleAddProfile = (profile: MeasurementProfile) => {
    setMeasurementProfiles((prev) => [...prev, profile]);
  };

  const bagCount = useMemo(
    () => bag.reduce((sum, item) => sum + item.quantity, 0),
    [bag]
  );

  const activeOrders = useMemo(
    () => orders.filter((o) => o.stage < 4),
    [orders]
  );

  const canGoBack = activeTab !== 'home' || tabHistory.length > 0;

  if (!isLoggedIn) {
    return (
      <WelcomeLoginScreen
        initialName={user.name}
        initialMobile={user.mobile}
        language={language}
        onToggleLanguage={toggleLanguage}
        onCompleteLogin={handleCompleteLogin}
      />
    );
  }

  return (
    <div className="min-h-[100dvh] w-full bg-surface text-on-surface flex flex-col">
      <TopNavHeader
        activeTab={activeTab}
        onSelectTab={navigateToTab}
        canGoBack={canGoBack}
        onGoBack={handleGoBack}
        language={language}
        onToggleLanguage={toggleLanguage}
        bagCount={bagCount}
        activeOrdersCount={activeOrders.length}
        userName={user.name || 'Guest'}
      />

      <main className="flex-1">
        {activeTab === 'home' && (
          <HomeServicesView
            userName={user.name || 'Friend'}
            neighborhood={user.neighborhood}
            language={language}
            bag={bag}
            referencePhoto={referencePhoto}
            voiceInstruction={voiceInstruction}
            onSetReferencePhoto={setReferencePhoto}
            onSetVoiceInstruction={setVoiceInstruction}
            onAddService={handleAddService}
            onUpdateQty={handleUpdateQty}
            onGoToBooking={() => navigateToTab('book')}
            onGoToOrders={() => navigateToTab('orders')}
            activeOrderId={activeOrders[0]?.id}
          />
        )}

        {activeTab === 'book' && (
          <BookVisitView
            user={user}
            language={language}
            bag={bag}
            measurementProfiles={measurementProfiles}
            referencePhoto={referencePhoto}
            voiceInstruction={voiceInstruction}
            onSetReferencePhoto={setReferencePhoto}
            onSetVoiceInstruction={setVoiceInstruction}
            onUpdateQty={handleUpdateQty}
            onToggleLining={handleToggleLining}
            onUpdateNotes={handleUpdateNotes}
            onAddQuickService={handleAddQuickServiceById}
            onConfirmOrder={handleConfirmOrder}
            onBrowseServices={() => navigateToTab('home')}
          />
        )}

        {activeTab === 'orders' && (
          <OrdersView
            orders={orders}
            language={language}
            justBookedOrderId={justBookedOrderId}
            onDismissBanner={() => setJustBookedOrderId(null)}
            onAdvanceStage={handleAdvanceStage}
            onRescheduleOrder={handleRescheduleOrder}
            onCancelOrder={handleCancelOrder}
            onBookNew={() => navigateToTab('book')}
          />
        )}

        {activeTab === 'measure' && (
          <MeasurementsView
            profiles={measurementProfiles}
            language={language}
            onSaveProfile={handleSaveProfile}
            onAddProfile={handleAddProfile}
          />
        )}

        {activeTab === 'profile' && (
          <ProfileView
            user={user}
            language={language}
            onUpdateUser={setUser}
            onToggleLanguage={toggleLanguage}
            onLogout={handleLogout}
          />
        )}
      </main>

      <MobileBottomNav
        activeTab={activeTab}
        onSelectTab={navigateToTab}
        language={language}
        bagCount={bagCount}
        activeOrdersCount={activeOrders.length}
      />
    </div>
  );
}
