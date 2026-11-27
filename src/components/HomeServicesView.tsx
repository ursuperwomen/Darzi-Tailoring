import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  COPY,
  formatDuration,
  HERO_TAILOR_IMAGE,
  TAILORING_SERVICES,
} from '../data/darziData';
import {
  BagItem,
  Language,
  ReferencePhoto,
  ServiceCategory,
  TailoringService,
} from '../types/darzi';
import {
  BrowserSpeechRecognition,
  compressImageFile,
  createSpeechRecognition,
} from '../utils/mediaHelpers';
import { FallbackImage } from './FallbackImage';
import { Icon } from './Icon';

interface HomeServicesViewProps {
  userName: string;
  neighborhood: string;
  language: Language;
  bag: BagItem[];
  referencePhoto: ReferencePhoto | null;
  voiceInstruction: string;
  onSetReferencePhoto: (photo: ReferencePhoto | null) => void;
  onSetVoiceInstruction: (text: string) => void;
  onAddService: (service: TailoringService) => void;
  onUpdateQty: (serviceId: string, delta: number) => void;
  onGoToBooking: () => void;
  onGoToOrders: () => void;
  activeOrderId?: string;
}

const SERVICE_ICONS: Record<string, string> = {
  'simple-blouse': 'checkroom',
  'designer-blouse': 'auto_awesome',
  'salwar-suit': 'styler',
  'saree-fall-pico': 'content_cut',
  'mens-kurta-pajama': 'dry_cleaning',
  'shirt-trouser': 'iron',
  'quick-alteration': 'build',
  'lehenga-festive': 'celebration',
};

const QUICK_VOICE_PROMPTS = [
  { en: 'Blouse stitching', hi: 'ब्लाउज़ सिलाई', query: 'blouse' },
  { en: 'Salwar suit fitting', hi: 'सलवार सूट फिटिंग', query: 'suit' },
  { en: 'Saree fall & pico', hi: 'साड़ी फॉल पीको', query: 'saree' },
  { en: 'Kurta alteration', hi: 'कुर्ता ऑल्टरेशन', query: 'alteration' },
  { en: 'Lehenga fitting', hi: 'लहंगा फिटिंग', query: 'lehenga' },
];

const PHOTO_SERVICE_HINTS: {
  id: ServiceCategory;
  labelEn: string;
  labelHi: string;
  keyword: string;
}[] = [
  { id: 'women', labelEn: 'Blouse / Suit', labelHi: 'ब्लाउज़ / सूट', keyword: '' },
  { id: 'alterations', labelEn: 'Alteration / Fix', labelHi: 'ऑल्टरेशन / फिटिंग', keyword: '' },
  { id: 'festive', labelEn: 'Lehenga / Festive', labelHi: 'लहंगा / उत्सव', keyword: '' },
  { id: 'men', labelEn: 'Men’s Kurta / Shirt', labelHi: 'पुरुष कुर्ता / शर्ट', keyword: '' },
];

export const HomeServicesView: React.FC<HomeServicesViewProps> = ({
  userName,
  neighborhood,
  language,
  bag,
  referencePhoto,
  voiceInstruction,
  onSetReferencePhoto,
  onSetVoiceInstruction,
  onAddService,
  onUpdateQty,
  onGoToBooking,
  onGoToOrders,
  activeOrderId,
}) => {
  const [category, setCategory] = useState<ServiceCategory>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [isListening, setIsListening] = useState(false);
  const [showVoiceHelper, setShowVoiceHelper] = useState(false);
  const [voiceFeedback, setVoiceFeedback] = useState<string | null>(null);
  const [photoError, setPhotoError] = useState<string | null>(null);

  const recognitionRef = useRef<BrowserSpeechRecognition | null>(null);
  const photoInputRef = useRef<HTMLInputElement | null>(null);

  const isHi = language === 'hi';
  const t = COPY[language];

  useEffect(() => {
    return () => {
      try {
        recognitionRef.current?.stop();
      } catch {
        // ignore cleanup error
      }
    };
  }, []);

  const categories: { id: ServiceCategory; label: string }[] = [
    { id: 'all', label: t.categories.all },
    { id: 'women', label: t.categories.women },
    { id: 'men', label: t.categories.men },
    { id: 'alterations', label: t.categories.alterations },
    { id: 'festive', label: t.categories.festive },
  ];

  const filteredServices = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return TAILORING_SERVICES.filter((srv) => {
      const matchesCat = category === 'all' || srv.category === category;
      const matchesSearch =
        !q ||
        srv.name.toLowerCase().includes(q) ||
        srv.nameHi.toLowerCase().includes(q) ||
        srv.description.toLowerCase().includes(q) ||
        srv.descriptionHi.toLowerCase().includes(q) ||
        srv.category.toLowerCase().includes(q);
      return matchesCat && matchesSearch;
    });
  }, [category, searchQuery]);

  const bagTotals = useMemo(() => {
    let count = 0;
    let total = 0;
    let durationMins = 0;
    for (const item of bag) {
      const srv = TAILORING_SERVICES.find((s) => s.id === item.serviceId);
      if (srv) {
        count += item.quantity;
        const unit = srv.basePrice + (item.withLining && srv.liningPrice ? srv.liningPrice : 0);
        total += unit * item.quantity;
        durationMins += srv.durationMins * item.quantity;
      }
    }
    return { count, total, durationMins };
  }, [bag]);

  const handleVoiceToggle = () => {
    setPhotoError(null);
    if (isListening) {
      try {
        recognitionRef.current?.stop();
      } catch {
        // ignore
      }
      setIsListening(false);
      return;
    }

    setShowVoiceHelper(true);
    const recognition = createSpeechRecognition(isHi ? 'hi-IN' : 'en-IN');

    if (!recognition) {
      setVoiceFeedback(
        isHi
          ? 'इस ब्राउज़र में लाइव माइक उपलब्ध नहीं है — नीचे से बोलने वाला विकल्प चुनें या लिखकर दर्ज़ी को बताएं।'
          : 'Live mic is unavailable in this browser — tap a quick phrase below or type your instruction for the lady darzi.'
      );
      return;
    }

    recognitionRef.current = recognition;
    setVoiceFeedback(
      isHi
        ? 'सुन रहे हैं... बोलें जैसे "ब्लाउज़ सिलाई", "साड़ी पीको" या "कुर्ता फिटिंग"'
        : 'Listening... speak e.g. "blouse stitching", "saree pico", or "kurta fitting"'
    );
    setIsListening(true);

    recognition.onresult = (event) => {
      let transcript = '';
      for (let i = 0; i < event.results.length; i += 1) {
        transcript += event.results[i][0].transcript;
      }
      const clean = transcript.trim();
      if (clean) {
        setSearchQuery(clean);
        onSetVoiceInstruction(clean);
        setCategory('all');
      }
    };

    recognition.onerror = () => {
      setIsListening(false);
      setVoiceFeedback(
        isHi
          ? 'माइक अनुमति नहीं मिली — नीचे से तुरंत विकल्प चुनें या लिखें।'
          : 'Mic permission needed — tap a quick option below or type what you need stitched.'
      );
    };

    recognition.onend = () => {
      setIsListening(false);
    };

    try {
      recognition.start();
    } catch {
      setIsListening(false);
      setVoiceFeedback(
        isHi
          ? 'नीचे से विकल्प चुनें या दर्ज़ी के लिए निर्देश लिखें।'
          : 'Tap a quick phrase below or type your tailoring request.'
      );
    }
  };

  const handlePhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    setPhotoError(null);
    try {
      const dataUrl = await compressImageFile(file);
      onSetReferencePhoto({
        dataUrl,
        name: file.name,
        note: referencePhoto?.note || '',
      });
    } catch {
      setPhotoError(
        isHi
          ? 'फोटो अपलोड नहीं हो सकी। कृपया दूसरी तस्वीर चुनें।'
          : 'Could not read that photo. Please try another image.'
      );
    }
  };

  const kitItems = [
    {
      icon: 'precision_manufacturing',
      title: isHi ? 'पोर्टेबल मशीन' : 'Portable Machine',
      sub: isHi ? 'कम आवाज़, साफ सिलाई' : 'Compact electric setup',
    },
    {
      icon: 'palette',
      title: isHi ? 'धागे व हुक किट' : 'Threads & Hooks',
      sub: isHi ? 'मैचिंग किट साथ' : 'Full kit in bag',
    },
    {
      icon: 'checkroom',
      title: isHi ? 'लाइव ट्रायल' : 'Live Fit Trial',
      sub: isHi ? 'तुरंत पहनकर चेक' : 'Tweak on the spot',
    },
    {
      icon: 'cleaning_services',
      title: isHi ? 'पूरी सफाई' : 'Clean-Up Done',
      sub: isHi ? 'काम के बाद सफाई' : 'Zero mess left',
    },
  ];

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-page-margin md:px-6 py-4 sm:py-6 pb-36 md:pb-12 flex flex-col gap-5 sm:gap-6">
      {/* Greeting & Active Live Session Strip */}
      <section className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
        <div>
          <p className="text-[13px] sm:text-[14px] text-on-surface-variant flex items-center gap-1.5">
            <Icon name="location_on" className="text-[18px] text-primary" filled />
            <span>{neighborhood}</span>
          </p>
          <h1 className="font-display text-[30px] leading-[34px] sm:text-[34px] sm:leading-[40px] md:text-[40px] md:leading-[46px] text-on-surface mt-0.5 text-balance">
            {t.greeting}, {userName}
          </h1>
        </div>

        {activeOrderId && (
          <button
            type="button"
            onClick={onGoToOrders}
            className="self-start sm:self-auto min-h-[44px] px-4 py-2 rounded-2xl bg-tertiary-container text-on-tertiary-container border border-tertiary text-[13px] sm:text-[14px] font-bold inline-flex items-center gap-2 hover:opacity-90 transition-opacity cursor-pointer"
          >
            <Icon name="content_cut" className="text-[18px]" filled />
            <span>
              {isHi
                ? `लाइव सेशन #${activeOrderId} देखें`
                : `Live Session #${activeOrderId}`}
            </span>
            <Icon name="chevron_right" className="text-[18px]" />
          </button>
        )}
      </section>

      {/* Search Bar with Voice + Photo Buttons (Clear What Lady Darzi Will Do!) */}
      <section className="bg-surface-container rounded-3xl border border-outline-variant p-4 sm:p-5 shadow-xs flex flex-col gap-3">
        <div className="flex flex-col gap-1">
          <span className="text-[14px] font-bold text-on-surface">
            {isHi
              ? 'बोलकर या फोटो दिखाकर बताएं — लेडी दर्ज़ी को क्या सिलना है?'
              : 'Search by text, voice, or photo so your lady darzi knows the exact work'}
          </span>
        </div>

        {/* Integrated Search + Voice + Photo Bar */}
        <div className="flex items-center gap-2">
          <div className="relative flex-1 flex items-center">
            <Icon
              name="search"
              className="absolute left-3.5 text-[20px] text-on-surface-variant pointer-events-none"
            />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={
                isHi ? 'ब्लाउज़, सूट, पीको, फिटिंग...' : 'Blouse, suit, pico, fitting...'
              }
              className="min-h-[48px] w-full rounded-2xl border-2 border-outline bg-surface-container-low pl-10 pr-3 text-[16px] text-on-surface placeholder:text-on-surface-variant focus:border-primary focus:bg-surface-container focus:outline-none transition-colors"
            />
          </div>

          {/* Voice Button */}
          <button
            type="button"
            onClick={handleVoiceToggle}
            aria-label={isHi ? 'बोलकर खोजें और दर्ज़ी को बताएं' : 'Voice search and instruction'}
            title={isHi ? 'बोलकर बताएं' : 'Speak your request'}
            className={`min-h-[48px] min-w-[48px] px-3 sm:px-4 rounded-2xl border-2 font-bold text-[13px] inline-flex items-center justify-center gap-1.5 transition-all cursor-pointer shrink-0 ${
              isListening
                ? 'bg-primary text-on-primary border-primary shadow-md'
                : 'bg-primary-container text-on-primary-container border-primary/40 hover:bg-primary hover:text-on-primary'
            }`}
          >
            <Icon name={isListening ? 'graphic_eq' : 'mic'} className="text-[22px]" filled />
            <span className="hidden sm:inline">
              {isListening ? (isHi ? 'सुन रहे...' : 'Listening') : isHi ? 'आवाज़' : 'Voice'}
            </span>
          </button>

          {/* Photo / Camera Button */}
          <button
            type="button"
            onClick={() => photoInputRef.current?.click()}
            aria-label={isHi ? 'कपड़े या डिज़ाइन की फोटो अपलोड करें' : 'Upload design or cloth photo'}
            title={isHi ? 'फोटो दिखाएं' : 'Add reference photo'}
            className={`min-h-[48px] min-w-[48px] px-3 sm:px-4 rounded-2xl border-2 font-bold text-[13px] inline-flex items-center justify-center gap-1.5 transition-all cursor-pointer shrink-0 ${
              referencePhoto
                ? 'bg-secondary text-on-secondary border-secondary shadow-sm'
                : 'bg-secondary-container text-on-secondary-container border-secondary/50 hover:bg-secondary hover:text-on-secondary'
            }`}
          >
            <Icon name="photo_camera" className="text-[22px]" filled />
            <span className="hidden sm:inline">{isHi ? 'फोटो' : 'Photo'}</span>
          </button>

          <input
            ref={photoInputRef}
            type="file"
            accept="image/*"
            onChange={handlePhotoUpload}
            className="hidden"
          />
        </div>

        {/* Voice Assistant / Spoken Note Strip */}
        {(showVoiceHelper || voiceInstruction) && (
          <div className="rounded-2xl bg-primary-container/50 border border-primary/25 p-3.5 flex flex-col gap-2.5">
            <div className="flex items-start justify-between gap-2">
              <div className="flex items-center gap-2 min-w-0">
                <Icon
                  name={isListening ? 'graphic_eq' : 'mic'}
                  className="text-[20px] text-primary shrink-0"
                  filled
                />
                <p className="text-[13px] font-bold text-on-primary-container">
                  {voiceFeedback ||
                    (isHi
                      ? 'लेडी दर्ज़ी के लिए वॉइस निर्देश सेव हो गया है:'
                      : 'Voice note saved for your lady darzi:')}
                </p>
              </div>
              <button
                type="button"
                aria-label="Close voice panel"
                onClick={() => {
                  setShowVoiceHelper(false);
                  setVoiceFeedback(null);
                  if (isListening) {
                    recognitionRef.current?.stop();
                    setIsListening(false);
                  }
                }}
                className="min-h-[32px] min-w-[32px] rounded-full bg-surface-container text-on-surface inline-flex items-center justify-center cursor-pointer shrink-0"
              >
                <Icon name="close" className="text-[16px]" />
              </button>
            </div>

            {/* Editable spoken request saved for booking */}
            <div className="flex flex-col sm:flex-row gap-2">
              <input
                type="text"
                value={voiceInstruction}
                onChange={(e) => {
                  onSetVoiceInstruction(e.target.value);
                  setSearchQuery(e.target.value);
                }}
                placeholder={
                  isHi
                    ? 'बोलें या लिखें: जैसे "लाल सिल्क ब्लाउज़ बोट नेक सिलना है"'
                    : 'Spoken note for darzi: e.g. "Stitch red silk blouse with boat neck"'
                }
                className="min-h-[44px] flex-1 rounded-xl border border-primary/30 bg-surface-container px-3 text-[16px] sm:text-[14px] text-on-surface focus:border-primary focus:outline-none"
              />
              {voiceInstruction && (
                <button
                  type="button"
                  onClick={() => {
                    onSetVoiceInstruction('');
                    setSearchQuery('');
                  }}
                  className="min-h-[44px] px-3 rounded-xl bg-surface-container border border-outline-variant text-[13px] font-bold text-on-surface-variant hover:text-error cursor-pointer whitespace-nowrap"
                >
                  {isHi ? 'हटाएं' : 'Clear'}
                </button>
              )}
            </div>

            {/* Quick Voice Presets */}
            <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar">
              {QUICK_VOICE_PROMPTS.map((preset) => (
                <button
                  key={preset.query}
                  type="button"
                  onClick={() => {
                    const phrase = isHi ? preset.hi : preset.en;
                    setSearchQuery(preset.query);
                    onSetVoiceInstruction(phrase);
                    setCategory('all');
                  }}
                  className="min-h-[36px] px-3 py-1 rounded-full bg-surface-container border border-outline-variant text-[12px] font-bold text-on-surface hover:border-primary whitespace-nowrap shrink-0 cursor-pointer"
                >
                  “{isHi ? preset.hi : preset.en}”
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Photo Reference Preview & Service Matching */}
        {photoError && (
          <p role="alert" className="text-[13px] font-bold text-error">
            {photoError}
          </p>
        )}

        {referencePhoto && (
          <div className="rounded-2xl bg-secondary-container/50 border border-secondary/40 p-3.5 flex flex-col sm:flex-row gap-3.5 items-start">
            <img
              src={referencePhoto.dataUrl}
              alt="Uploaded fabric or design reference for the lady darzi"
              className="w-20 h-20 rounded-xl object-cover border border-outline-variant shrink-0 bg-surface-container"
            />
            <div className="flex-1 min-w-0 flex flex-col gap-2 w-full">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[13px] font-bold text-on-secondary-container">
                  {isHi
                    ? 'फोटो अटैच हुई — बुकिंग में दर्ज़ी को दिखेगी'
                    : 'Photo attached — lady darzi will see this at booking'}
                </span>
                <button
                  type="button"
                  onClick={() => onSetReferencePhoto(null)}
                  className="min-h-[32px] px-2.5 rounded-full bg-surface-container text-[12px] font-bold text-error border border-outline-variant cursor-pointer shrink-0"
                >
                  {isHi ? 'हटाएं' : 'Remove'}
                </button>
              </div>

              <input
                type="text"
                value={referencePhoto.note}
                onChange={(e) =>
                  onSetReferencePhoto({ ...referencePhoto, note: e.target.value })
                }
                placeholder={
                  isHi
                    ? 'फोटो के बारे में लिखें: जैसे "यही बैक नेक डिज़ाइन बनाना है"'
                    : 'Explain photo to darzi: e.g. "Make this exact back neck design"'
                }
                className="min-h-[42px] w-full rounded-xl border border-outline bg-surface-container px-3 text-[16px] sm:text-[14px] text-on-surface focus:border-primary focus:outline-none"
              />

              <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar">
                <span className="text-[12px] text-on-surface-variant shrink-0">
                  {isHi ? 'यह क्या है?' : 'Match service:'}
                </span>
                {PHOTO_SERVICE_HINTS.map((hint) => (
                  <button
                    key={hint.id}
                    type="button"
                    onClick={() => {
                      setCategory(hint.id);
                      setSearchQuery('');
                    }}
                    className={`min-h-[34px] px-3 py-1 rounded-full text-[12px] font-bold whitespace-nowrap shrink-0 border cursor-pointer ${
                      category === hint.id
                        ? 'bg-primary text-on-primary border-primary'
                        : 'bg-surface-container text-on-surface border-outline-variant'
                    }`}
                  >
                    {isHi ? hint.labelHi : hint.labelEn}
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}
      </section>

      {/* Featured At-Home Tailoring Banner */}
      <section className="bg-surface-container rounded-3xl border border-outline-variant shadow-sm overflow-hidden grid grid-cols-1 md:grid-cols-12 items-stretch">
        <div className="md:col-span-5 relative min-h-[160px] md:min-h-[220px]">
          <FallbackImage
            src={HERO_TAILOR_IMAGE}
            alt="Cool Indian lady tailor stitching silk fabric right at a customer's home on her portable sewing machine"
            className="w-full h-44 sm:h-52 md:h-full object-cover object-top"
            fallbackTitle="At-Home Lady Darzi"
          />
        </div>
        <div className="md:col-span-7 p-4 sm:p-6 md:p-7 flex flex-col justify-center gap-3">
          <div className="flex flex-wrap items-center gap-2 text-[12px] sm:text-[13px] font-bold text-primary">
            <span>{isHi ? 'घर पर लाइव सिलाई' : 'At-Home Live Stitching'}</span>
            <span aria-hidden="true">·</span>
            <span>{isHi ? 'पोर्टेबल मशीन साथ लाएंगी' : 'Brings Portable Machine'}</span>
          </div>
          <h2 className="font-display text-[24px] leading-[30px] sm:text-[28px] sm:leading-[34px] md:text-[32px] md:leading-[38px] text-on-surface text-balance">
            {t.homeHeroTitle}
          </h2>
          <p className="text-[14px] sm:text-[15px] leading-[22px] text-on-surface-variant max-w-xl">
            {t.homeHeroSub}
          </p>
          <div className="flex flex-wrap items-center gap-3 pt-1">
            <button
              type="button"
              onClick={onGoToBooking}
              className="min-h-[48px] w-full sm:w-auto justify-center px-6 py-2.5 rounded-full bg-primary text-on-primary text-[15px] sm:text-[16px] font-bold inline-flex items-center gap-2 shadow-sm hover:opacity-95 active:scale-[0.98] transition-all cursor-pointer whitespace-nowrap"
            >
              <Icon name="calendar_add_on" className="text-[20px]" />
              <span>{t.bookFreeVisit}</span>
            </button>
            <span className="text-[13px] text-on-surface-variant font-mono tabular-nums">
              {isHi ? '₹200 से · 1 विज़िट में तैयार' : 'From ₹200 · Ready in 1 Visit'}
            </span>
          </div>
        </div>
      </section>

      {/* Compact What Our Lady Darzi Brings Strip */}
      <section
        aria-label={isHi ? 'हर होम सेशन में शामिल' : 'Included in Every Home Session'}
        className="grid grid-cols-2 lg:grid-cols-4 gap-2.5 sm:gap-3"
      >
        {kitItems.map((kit) => (
          <div
            key={kit.title}
            className="bg-surface-container-low rounded-2xl border border-outline-variant p-3 sm:p-3.5 flex items-start gap-2.5"
          >
            <div className="w-9 h-9 rounded-xl bg-secondary-container text-on-secondary-container flex items-center justify-center shrink-0">
              <Icon name={kit.icon} className="text-[18px]" />
            </div>
            <div className="min-w-0">
              <p className="text-[13px] sm:text-[14px] font-bold text-on-surface leading-snug">
                {kit.title}
              </p>
              <p className="text-[11px] sm:text-[12px] text-on-surface-variant mt-0.5 leading-snug">
                {kit.sub}
              </p>
            </div>
          </div>
        ))}
      </section>

      {/* Category Filter Tabs */}
      <section className="flex items-center justify-between gap-3">
        <div
          role="tablist"
          aria-label="Service Categories"
          className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-0.5 -mx-1 px-1"
        >
          {categories.map((cat) => {
            const active = category === cat.id;
            return (
              <button
                key={cat.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setCategory(cat.id)}
                className={`min-h-[44px] px-4 py-2 rounded-full text-[14px] font-bold whitespace-nowrap shrink-0 transition-colors cursor-pointer border ${
                  active
                    ? 'bg-on-surface text-surface border-on-surface'
                    : 'bg-surface-container text-on-surface-variant border-outline-variant hover:border-primary hover:text-on-surface'
                }`}
              >
                {cat.label}
              </button>
            );
          })}
        </div>
      </section>

      {/* Clean Text-First Tailoring Services Grid (No Pictures on Service Cards) */}
      {filteredServices.length === 0 ? (
        <div className="bg-surface-container rounded-3xl border border-outline-variant p-7 text-center flex flex-col items-center gap-3">
          <Icon name="search_off" className="text-[38px] text-on-surface-variant" />
          <p className="text-[16px] font-bold text-on-surface">
            {isHi ? 'कोई सीधी सेवा नहीं मिली' : 'No exact service matched that search'}
          </p>
          <p className="text-[13px] text-on-surface-variant max-w-md">
            {isHi
              ? 'आप अपना वॉइस या फोटो नोट सीधे बुकिंग में जोड़कर लेडी दर्ज़ी को बता सकती हैं।'
              : 'Your voice or photo note is still saved — pick any close service or book directly and explain it to your lady darzi.'}
          </p>
          <div className="flex flex-wrap items-center justify-center gap-2">
            <button
              type="button"
              onClick={() => {
                setCategory('all');
                setSearchQuery('');
              }}
              className="min-h-[44px] px-5 py-2 rounded-full bg-surface-variant text-on-surface font-bold text-[14px] cursor-pointer"
            >
              {isHi ? 'सभी सेवाएं दिखाएं' : 'Show All Services'}
            </button>
            <button
              type="button"
              onClick={onGoToBooking}
              className="min-h-[44px] px-5 py-2 rounded-full bg-primary text-on-primary font-bold text-[14px] cursor-pointer"
            >
              {isHi ? 'सीधे बुक करें' : 'Go to Booking'}
            </button>
          </div>
        </div>
      ) : (
        <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredServices.map((srv) => {
            const inBag = bag.find((b) => b.serviceId === srv.id);
            const iconName = SERVICE_ICONS[srv.id] || 'content_cut';

            return (
              <article
                key={srv.id}
                className="bg-surface-container rounded-3xl border border-outline-variant p-5 flex flex-col justify-between gap-4 shadow-xs hover:border-primary/50 transition-colors"
              >
                <div className="flex flex-col gap-2.5">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-2 text-[12px] text-on-surface-variant flex-wrap">
                      <span className="font-mono font-bold text-on-surface tabular-nums">
                        {isHi ? srv.turnaroundDaysHi : srv.turnaroundDays}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span>{isHi ? 'लाइव ट्रायल' : 'Live Trial'}</span>
                      {srv.popular && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span className="text-primary font-bold">
                            {isHi ? 'लोकप्रिय' : 'Popular'}
                          </span>
                        </>
                      )}
                    </div>

                    <div className="w-9 h-9 rounded-xl bg-primary-container text-primary flex items-center justify-center shrink-0">
                      <Icon name={iconName} className="text-[20px]" />
                    </div>
                  </div>

                  <h3 className="text-[18px] leading-[24px] font-bold text-on-surface">
                    {isHi ? srv.nameHi : srv.name}
                  </h3>
                  <p className="text-[14px] leading-[21px] text-on-surface-variant">
                    {isHi ? srv.descriptionHi : srv.description}
                  </p>
                </div>

                <div className="pt-3 border-t border-outline-variant flex items-center justify-between gap-3">
                  <div>
                    <span className="block text-[12px] text-on-surface-variant">
                      {t.fromPrice}
                    </span>
                    <span className="font-mono text-[20px] font-bold text-on-surface tabular-nums">
                      ₹{srv.basePrice}
                    </span>
                  </div>

                  {inBag ? (
                    <div className="flex items-center gap-1 bg-primary-container rounded-full p-1 border border-primary/30">
                      <button
                        type="button"
                        aria-label={`Decrease quantity for ${srv.name}`}
                        onClick={() => onUpdateQty(srv.id, -1)}
                        className="min-h-[42px] min-w-[42px] rounded-full bg-surface-container text-primary font-bold inline-flex items-center justify-center hover:bg-primary hover:text-on-primary transition-colors cursor-pointer"
                      >
                        <Icon name="remove" className="text-[18px]" />
                      </button>
                      <span className="font-mono text-[16px] font-bold text-on-primary-container px-2 tabular-nums">
                        {inBag.quantity}
                      </span>
                      <button
                        type="button"
                        aria-label={`Increase quantity for ${srv.name}`}
                        onClick={() => onUpdateQty(srv.id, 1)}
                        className="min-h-[42px] min-w-[42px] rounded-full bg-primary text-on-primary font-bold inline-flex items-center justify-center hover:opacity-90 transition-opacity cursor-pointer"
                      >
                        <Icon name="add" className="text-[18px]" />
                      </button>
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={() => onAddService(srv)}
                      className="min-h-[44px] px-5 py-2 rounded-full bg-primary text-on-primary text-[14px] font-bold inline-flex items-center gap-1.5 hover:opacity-95 active:scale-[0.98] transition-all cursor-pointer whitespace-nowrap shrink-0"
                    >
                      <Icon name="add" className="text-[18px]" />
                      <span>{t.addToBag}</span>
                    </button>
                  )}
                </div>
              </article>
            );
          })}
        </section>
      )}

      {/* Sticky Bag Summary Bar when items are added */}
      {bagTotals.count > 0 && (
        <div className="fixed bottom-[76px] md:bottom-6 left-3 right-3 sm:left-4 sm:right-4 md:left-auto md:right-8 z-30 md:w-[410px]">
          <button
            type="button"
            onClick={onGoToBooking}
            className="w-full min-h-[56px] sm:min-h-[60px] px-4 sm:px-5 py-2.5 sm:py-3 rounded-full bg-on-surface text-surface shadow-xl flex items-center justify-between gap-2.5 sm:gap-4 hover:opacity-95 active:scale-[0.99] transition-all cursor-pointer"
          >
            <div className="text-left min-w-0">
              <p className="text-[13px] sm:text-[14px] font-bold tabular-nums truncate">
                {bagTotals.count}{' '}
                {isHi
                  ? 'कपड़े'
                  : bagTotals.count === 1
                    ? 'Garment'
                    : 'Garments'}{' '}
                · ~{formatDuration(bagTotals.durationMins, isHi)}
              </p>
              <p className="font-mono text-[12px] sm:text-[13px] text-secondary-container tabular-nums truncate">
                {isHi
                  ? `₹${bagTotals.total} · मशीन साथ`
                  : `Est. ₹${bagTotals.total} · Machine Free`}
              </p>
            </div>
            <span className="inline-flex items-center gap-1 bg-primary text-on-primary px-3.5 sm:px-4 py-2 rounded-full text-[13px] sm:text-[14px] font-bold whitespace-nowrap shrink-0">
              <span>{t.bookNow}</span>
              <Icon name="arrow_forward" className="text-[17px]" />
            </span>
          </button>
        </div>
      )}
    </div>
  );
};
