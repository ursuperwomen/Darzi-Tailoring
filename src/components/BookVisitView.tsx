import React, { useEffect, useMemo, useRef, useState } from 'react';
import { formatDuration, TAILORING_SERVICES } from '../data/darziData';
import {
  BagItem,
  Language,
  MeasurementMethod,
  MeasurementProfile,
  ReferencePhoto,
  TailorOrder,
  UserProfile,
} from '../types/darzi';
import {
  BrowserSpeechRecognition,
  compressImageFile,
  createSpeechRecognition,
} from '../utils/mediaHelpers';
import { Icon } from './Icon';

interface BookVisitViewProps {
  user: UserProfile;
  language: Language;
  bag: BagItem[];
  measurementProfiles: MeasurementProfile[];
  referencePhoto: ReferencePhoto | null;
  voiceInstruction: string;
  onSetReferencePhoto: (photo: ReferencePhoto | null) => void;
  onSetVoiceInstruction: (text: string) => void;
  onUpdateQty: (serviceId: string, delta: number) => void;
  onToggleLining: (serviceId: string) => void;
  onUpdateNotes: (serviceId: string, notes: string) => void;
  onAddQuickService: (serviceId: string) => void;
  onConfirmOrder: (order: TailorOrder) => void;
  onBrowseServices: () => void;
}

const UPCOMING_DATES = [
  { id: 'Today', labelEn: 'Today', labelHi: 'आज', sub: '27 Nov' },
  { id: 'Tomorrow', labelEn: 'Tomorrow', labelHi: 'कल', sub: '28 Nov' },
  { id: 'Sat, 29 Nov', labelEn: 'Sat', labelHi: 'शनि', sub: '29 Nov' },
  { id: 'Sun, 30 Nov', labelEn: 'Sun', labelHi: 'रवि', sub: '30 Nov' },
];

const TIME_SLOTS = [
  { id: 'Morning (10 AM – 1 PM)', labelEn: 'Morning', labelHi: 'सुबह', time: '10 AM – 1 PM' },
  { id: 'Afternoon (2 PM – 5 PM)', labelEn: 'Afternoon', labelHi: 'दोपहर', time: '2 PM – 5 PM' },
  { id: 'Evening (5 PM – 8 PM)', labelEn: 'Evening', labelHi: 'शाम', time: '5 PM – 8 PM' },
];

export const BookVisitView: React.FC<BookVisitViewProps> = ({
  user,
  language,
  bag,
  measurementProfiles,
  referencePhoto,
  voiceInstruction,
  onSetReferencePhoto,
  onSetVoiceInstruction,
  onUpdateQty,
  onToggleLining,
  onUpdateNotes,
  onAddQuickService,
  onConfirmOrder,
  onBrowseServices,
}) => {
  const isHi = language === 'hi';
  const [measurementMethod, setMeasurementMethod] = useState<MeasurementMethod>('home_visit');
  const [selectedProfileId, setSelectedProfileId] = useState<string>(
    measurementProfiles[0]?.id ?? ''
  );
  const [address, setAddress] = useState(user.address);
  const [visitDate, setVisitDate] = useState(UPCOMING_DATES[1].id);
  const [visitSlot, setVisitSlot] = useState(TIME_SLOTS[0].id);
  const [preferFemaleTailor, setPreferFemaleTailor] = useState(user.preferFemaleTailor);
  const [bringThreadsKit, setBringThreadsKit] = useState(true);
  const [formError, setFormError] = useState<string | null>(null);

  const [isListening, setIsListening] = useState(false);
  const [voiceHint, setVoiceHint] = useState<string | null>(null);
  const recognitionRef = useRef<BrowserSpeechRecognition | null>(null);
  const photoInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    return () => {
      try {
        recognitionRef.current?.stop();
      } catch {
        // ignore
      }
    };
  }, []);

  const { totalEstimate, totalDurationMins } = useMemo(() => {
    let price = 0;
    let mins = 0;
    for (const item of bag) {
      const srv = TAILORING_SERVICES.find((s) => s.id === item.serviceId);
      if (!srv) continue;
      const unit = srv.basePrice + (item.withLining && srv.liningPrice ? srv.liningPrice : 0);
      price += unit * item.quantity;
      mins += srv.durationMins * item.quantity;
    }
    return { totalEstimate: price, totalDurationMins: mins };
  }, [bag]);

  const handleBookingVoice = () => {
    if (isListening) {
      try {
        recognitionRef.current?.stop();
      } catch {
        // ignore
      }
      setIsListening(false);
      return;
    }

    const recognition = createSpeechRecognition(isHi ? 'hi-IN' : 'en-IN');
    if (!recognition) {
      setVoiceHint(
        isHi
          ? 'सीधे नीचे बॉक्स में लिख दें कि लेडी दर्ज़ी को क्या काम करना है।'
          : 'Live mic unavailable here — type your clear note below for the lady darzi.'
      );
      return;
    }

    recognitionRef.current = recognition;
    setIsListening(true);
    setVoiceHint(
      isHi
        ? 'सुन रहे हैं... बोलें जैसे "ब्लाउज़ में पीछे डोरी व हुक लगाना है"'
        : 'Listening... speak e.g. "Stitch princess-cut blouse with back dori & hooks"'
    );

    recognition.onresult = (event) => {
      let transcript = '';
      for (let i = 0; i < event.results.length; i += 1) {
        transcript += event.results[i][0].transcript;
      }
      if (transcript.trim()) {
        onSetVoiceInstruction(transcript.trim());
      }
    };

    recognition.onerror = () => {
      setIsListening(false);
      setVoiceHint(
        isHi
          ? 'माइक अनुमति नहीं मिली — कृपया नीचे निर्देश लिख दें।'
          : 'Mic permission denied — you can type your clear instruction below.'
      );
    };

    recognition.onend = () => {
      setIsListening(false);
    };

    try {
      recognition.start();
    } catch {
      setIsListening(false);
    }
  };

  const handleBookingPhoto = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    try {
      const dataUrl = await compressImageFile(file);
      onSetReferencePhoto({
        dataUrl,
        name: file.name,
        note: referencePhoto?.note || '',
      });
    } catch {
      setFormError(
        isHi ? 'फोटो अपलोड नहीं हो सकी।' : 'Could not load that image. Please try another photo.'
      );
    }
  };

  const handleConfirm = (e: React.FormEvent) => {
    e.preventDefault();
    if (bag.length === 0) {
      setFormError(
        isHi
          ? 'कृपया कम से कम एक सिलाई सेवा चुनें।'
          : 'Please add at least one garment to book your at-home stitching session.'
      );
      return;
    }
    if (!address.trim()) {
      setFormError(
        isHi
          ? 'कृपया अपना घर का पता लिखें।'
          : 'Please enter your home address where our lady darzi should arrive.'
      );
      return;
    }

    const randomCode = Math.floor(4850 + Math.random() * 500);
    const chosenProfile = measurementProfiles.find((p) => p.id === selectedProfileId);
    const assignedTailor = preferFemaleTailor
      ? {
          name: 'Meera Sharma (Senior Lady Darzi)',
          phone: '+91 98291 44510',
          specialty: 'Portable Machine · 4.9★ · Blouses & Suits',
        }
      : {
          name: 'Kavita Verma (Boutique Lady Darzi)',
          phone: '+91 98290 77821',
          specialty: 'Portable Machine · 4.8★ · All Garments',
        };

    const newOrder: TailorOrder = {
      id: `DRZ-${randomCode}`,
      createdAt: 'Just now',
      customerName: user.name,
      mobile: user.mobile,
      address: address.trim(),
      visitDate,
      visitSlot,
      preferFemaleTailor,
      measurementMethod,
      savedProfileName: measurementMethod === 'saved_profile' ? chosenProfile?.name : undefined,
      items: bag.map((b) => ({ ...b })),
      totalEstimate,
      estimatedDurationMins: totalDurationMins,
      bringThreadsKit,
      referencePhoto: referencePhoto ? { ...referencePhoto } : undefined,
      voiceInstruction: voiceInstruction.trim() || undefined,
      stage: 0,
      tailorName: assignedTailor.name,
      tailorPhone: assignedTailor.phone,
      tailorSpecialty: assignedTailor.specialty,
      estimatedDelivery: `Live at-home session (~${formatDuration(totalDurationMins, false)})`,
    };

    onConfirmOrder(newOrder);
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-page-margin md:px-6 py-4 sm:py-6 pb-28 md:pb-12 flex flex-col gap-5 sm:gap-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-[30px] leading-[36px] sm:text-[32px] sm:leading-[38px] text-on-surface">
            {isHi ? 'घर पर लाइव सिलाई बुक करें' : 'Book At-Home Stitching Session'}
          </h1>
          <p className="text-[14px] sm:text-[15px] text-on-surface-variant mt-0.5">
            {isHi
              ? 'बुकिंग के समय ही फोटो और आवाज़ से साफ बता दें कि लेडी दर्ज़ी को क्या काम करना है।'
              : 'Share a voice note or photo right here so your lady darzi arrives prepared for the exact job.'}
          </p>
        </div>

        <button
          type="button"
          onClick={onBrowseServices}
          className="self-start min-h-[44px] px-4 py-2 rounded-full border border-outline bg-surface-container text-[14px] font-bold text-on-surface hover:border-primary transition-colors inline-flex items-center gap-1.5 cursor-pointer"
        >
          <Icon name="add" className="text-[18px] text-primary" />
          <span>{isHi ? 'और सेवा जोड़ें' : 'Add Another Garment'}</span>
        </button>
      </div>

      <form onSubmit={handleConfirm} className="grid grid-cols-1 lg:grid-cols-12 gap-5 sm:gap-6 items-start">
        {/* Left Column: Garments + Clear Voice/Photo Brief + Measurement Setup */}
        <div className="lg:col-span-7 flex flex-col gap-5 sm:gap-6">
          {/* 1. Garments Selected */}
          <section className="bg-surface-container rounded-3xl border border-outline-variant p-4 sm:p-6 flex flex-col gap-4">
            <h2 className="text-[18px] font-bold text-on-surface flex items-center gap-2">
              <Icon name="checkroom" className="text-[22px] text-primary" />
              <span>{isHi ? '1. घर पर सिलवाने वाले कपड़े' : '1. Garments for This Home Session'}</span>
            </h2>

            {bag.length === 0 ? (
              <div className="bg-surface-container-low rounded-2xl border border-outline-variant p-4 sm:p-5 flex flex-col gap-4">
                <p className="text-[14px] sm:text-[15px] text-on-surface-variant">
                  {isHi
                    ? 'आपने अभी कोई कपड़ा नहीं जोड़ा है। नीचे से तुरंत चुनें:'
                    : 'No garments added yet. Quick-add a popular at-home service below:'}
                </p>
                <div className="flex flex-wrap gap-2">
                  {TAILORING_SERVICES.slice(0, 4).map((srv) => (
                    <button
                      key={srv.id}
                      type="button"
                      onClick={() => onAddQuickService(srv.id)}
                      className="min-h-[44px] px-4 py-2 rounded-full bg-primary-container text-on-primary-container text-[13px] font-bold inline-flex items-center gap-1.5 hover:bg-primary hover:text-on-primary transition-colors cursor-pointer"
                    >
                      <Icon name="add" className="text-[16px]" />
                      <span>
                        {isHi ? srv.nameHi : srv.name} (₹{srv.basePrice})
                      </span>
                    </button>
                  ))}
                </div>
              </div>
            ) : (
              <div className="flex flex-col divide-y divide-outline-variant">
                {bag.map((item) => {
                  const srv = TAILORING_SERVICES.find((s) => s.id === item.serviceId);
                  if (!srv) return null;
                  const unitPrice =
                    srv.basePrice + (item.withLining && srv.liningPrice ? srv.liningPrice : 0);

                  return (
                    <div key={item.serviceId} className="py-4 first:pt-1 last:pb-1 flex flex-col gap-3">
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <h3 className="text-[16px] font-bold text-on-surface">
                            {isHi ? srv.nameHi : srv.name}
                          </h3>
                          <p className="font-mono text-[14px] text-primary font-bold tabular-nums">
                            ₹{unitPrice} × {item.quantity} = ₹{unitPrice * item.quantity}{' '}
                            <span className="text-on-surface-variant font-normal">
                              · ~{formatDuration(srv.durationMins * item.quantity, isHi)}
                            </span>
                          </p>
                        </div>

                        <div className="flex items-center gap-1 bg-surface-variant rounded-full p-1 shrink-0">
                          <button
                            type="button"
                            aria-label={`Remove one ${srv.name}`}
                            onClick={() => onUpdateQty(srv.id, -1)}
                            className="min-h-[40px] min-w-[40px] rounded-full bg-surface-container text-on-surface inline-flex items-center justify-center hover:bg-primary hover:text-on-primary transition-colors cursor-pointer"
                          >
                            <Icon name={item.quantity === 1 ? 'delete' : 'remove'} className="text-[18px]" />
                          </button>
                          <span className="font-mono text-[15px] font-bold px-2 tabular-nums">
                            {item.quantity}
                          </span>
                          <button
                            type="button"
                            aria-label={`Add one ${srv.name}`}
                            onClick={() => onUpdateQty(srv.id, 1)}
                            className="min-h-[40px] min-w-[40px] rounded-full bg-primary text-on-primary inline-flex items-center justify-center hover:opacity-90 transition-opacity cursor-pointer"
                          >
                            <Icon name="add" className="text-[18px]" />
                          </button>
                        </div>
                      </div>

                      {srv.liningPrice && (
                        <label className="inline-flex items-center gap-2.5 min-h-[40px] cursor-pointer self-start">
                          <input
                            type="checkbox"
                            checked={item.withLining}
                            onChange={() => onToggleLining(srv.id)}
                            className="w-5 h-5 rounded accent-primary cursor-pointer"
                          />
                          <span className="text-[14px] text-on-surface">
                            {isHi
                              ? `दर्ज़ी मुलायम कॉटन अस्तर साथ लाएं (+₹${srv.liningPrice})`
                              : `Have Darzi bring matching cotton lining / Astar (+₹${srv.liningPrice})`}
                          </span>
                        </label>
                      )}

                      <input
                        type="text"
                        value={item.notes}
                        onChange={(e) => onUpdateNotes(srv.id, e.target.value)}
                        placeholder={
                          isHi
                            ? 'डिज़ाइन नोट: जैसे बोट नेक, पीछे हुक, साइड ज़िप...'
                            : 'Style note: e.g., boat neck, back hook, side pocket...'
                        }
                        className="min-h-[44px] w-full rounded-xl border border-outline bg-surface-container-low px-3.5 text-[16px] sm:text-[14px] text-on-surface placeholder:text-on-surface-variant focus:border-primary focus:outline-none"
                      />
                    </div>
                  );
                })}
              </div>
            )}
          </section>

          {/* 2. Clear Service Brief for Lady Darzi (Voice + Photo) */}
          <section className="bg-surface-container rounded-3xl border border-outline-variant p-4 sm:p-6 flex flex-col gap-4">
            <div>
              <h2 className="text-[18px] font-bold text-on-surface flex items-center gap-2">
                <Icon name="record_voice_over" className="text-[22px] text-primary" />
                <span>
                  {isHi
                    ? '2. लेडी दर्ज़ी के लिए साफ निर्देश (आवाज़ व फोटो)'
                    : '2. Clear Brief for Lady Darzi (Voice & Photo)'}
                </span>
              </h2>
              <p className="text-[13px] text-on-surface-variant mt-1">
                {isHi
                  ? 'आने से पहले ही बता दें कि कपड़ा कैसा है और क्या सिलना/सुधारना है।'
                  : 'Make sure she knows the exact design, fabric, or alteration before arriving.'}
              </p>
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={handleBookingVoice}
                className={`min-h-[48px] px-3 py-2.5 rounded-2xl border-2 font-bold text-[14px] inline-flex items-center justify-center gap-2 transition-all cursor-pointer ${
                  isListening
                    ? 'bg-primary text-on-primary border-primary'
                    : 'bg-primary-container text-on-primary-container border-primary/30 hover:bg-primary hover:text-on-primary'
                }`}
              >
                <Icon name={isListening ? 'graphic_eq' : 'mic'} className="text-[20px]" filled />
                <span>
                  {isListening
                    ? isHi
                      ? 'सुन रहे हैं...'
                      : 'Listening...'
                    : isHi
                      ? 'बोलकर बताएं'
                      : 'Voice Note'}
                </span>
              </button>

              <button
                type="button"
                onClick={() => photoInputRef.current?.click()}
                className="min-h-[48px] px-3 py-2.5 rounded-2xl border-2 border-secondary/50 bg-secondary-container text-on-secondary-container font-bold text-[14px] inline-flex items-center justify-center gap-2 hover:bg-secondary hover:text-on-secondary transition-all cursor-pointer"
              >
                <Icon name="photo_camera" className="text-[20px]" filled />
                <span>
                  {referencePhoto
                    ? isHi
                      ? 'फोटो बदलें'
                      : 'Change Photo'
                    : isHi
                      ? 'फोटो जोड़ें'
                      : 'Add Photo'}
                </span>
              </button>

              <input
                ref={photoInputRef}
                type="file"
                accept="image/*"
                onChange={handleBookingPhoto}
                className="hidden"
              />
            </div>

            {voiceHint && (
              <p className="text-[13px] font-bold text-primary">{voiceHint}</p>
            )}

            <label className="flex flex-col gap-1.5">
              <span className="text-[13px] font-bold text-on-surface">
                {isHi ? 'वॉइस / टेक्स्ट निर्देश' : 'Voice / Written Service Note'}
              </span>
              <textarea
                rows={2}
                value={voiceInstruction}
                onChange={(e) => onSetVoiceInstruction(e.target.value)}
                placeholder={
                  isHi
                    ? 'जैसे: रेशमी ब्लाउज़ में कॉटन अस्तर, प्रिंसेस कट और मैचिंग डोरी लगानी है'
                    : 'e.g., Stitch silk blouse with cotton lining, boat neck, and back hooks'
                }
                className="w-full rounded-2xl border border-outline bg-surface-container-low p-3 text-[16px] sm:text-[14px] text-on-surface placeholder:text-on-surface-variant focus:border-primary focus:outline-none"
              />
            </label>

            {referencePhoto && (
              <div className="rounded-2xl bg-secondary-container/50 border border-secondary/40 p-3 flex items-start gap-3">
                <img
                  src={referencePhoto.dataUrl}
                  alt="Design or fabric reference for lady darzi"
                  className="w-20 h-20 rounded-xl object-cover border border-outline-variant shrink-0 bg-surface-container"
                />
                <div className="flex-1 min-w-0 flex flex-col gap-2">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[13px] font-bold text-on-secondary-container truncate">
                      {isHi ? 'डिज़ाइन / कपड़े की फोटो' : 'Reference Photo Attached'}
                    </span>
                    <button
                      type="button"
                      onClick={() => onSetReferencePhoto(null)}
                      className="min-h-[32px] px-2.5 rounded-full bg-surface-container text-[12px] font-bold text-error border border-outline-variant cursor-pointer"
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
                        ? 'फोटो पर नोट लिखें (वैकल्पिक)'
                        : 'Add caption for this photo (optional)'
                    }
                    className="min-h-[40px] w-full rounded-xl border border-outline bg-surface-container px-3 text-[16px] sm:text-[13px] text-on-surface focus:border-primary focus:outline-none"
                  />
                </div>
              </div>
            )}
          </section>

          {/* 3. Measurement & Live Trial Setup */}
          <section className="bg-surface-container rounded-3xl border border-outline-variant p-4 sm:p-6 flex flex-col gap-4">
            <h2 className="text-[18px] font-bold text-on-surface flex items-center gap-2">
              <Icon name="straighten" className="text-[22px] text-primary" />
              <span>{isHi ? '3. नाप और लाइव फिटिंग तरीका' : '3. Live Fitting & Measurement Style'}</span>
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {[
                {
                  id: 'home_visit' as MeasurementMethod,
                  title: isHi ? 'लाइव नाप व ट्रायल' : 'Live Measure & Trial',
                  desc: isHi
                    ? 'सामने नाप लें और सिलते ही पहनकर चेक करें'
                    : 'Measured live & tried on immediately at home',
                  icon: 'home',
                },
                {
                  id: 'sample_garment' as MeasurementMethod,
                  title: isHi ? 'पसंदीदा कपड़ा दिखाएं' : 'Match Sample Fit',
                  desc: isHi
                    ? 'अच्छी फिटिंग वाला पुराना कपड़ा दिखाकर सिलवाएं'
                    : 'Show a favorite garment at home for exact match',
                  icon: 'dry_cleaning',
                },
                {
                  id: 'saved_profile' as MeasurementMethod,
                  title: isHi ? 'सेव किया नाप' : 'Saved Profile',
                  desc: isHi
                    ? 'सेव नाप से बिना समय गवाए तुरंत कटिंग शुरू'
                    : 'Start cutting right away using saved inches',
                  icon: 'bookmark_added',
                },
              ].map((opt) => {
                const active = measurementMethod === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setMeasurementMethod(opt.id)}
                    className={`text-left rounded-2xl p-4 border-2 transition-all cursor-pointer flex flex-col gap-1.5 ${
                      active
                        ? 'border-primary bg-primary-container/50'
                        : 'border-outline-variant bg-surface-container-low hover:border-outline'
                    }`}
                  >
                    <Icon
                      name={opt.icon}
                      className={`text-[24px] ${active ? 'text-primary' : 'text-on-surface-variant'}`}
                      filled={active}
                    />
                    <span className="text-[15px] font-bold text-on-surface">{opt.title}</span>
                    <span className="text-[12px] text-on-surface-variant leading-snug">
                      {opt.desc}
                    </span>
                  </button>
                );
              })}
            </div>

            {measurementMethod === 'saved_profile' && measurementProfiles.length > 0 && (
              <label className="flex flex-col gap-1.5 pt-1">
                <span className="text-[14px] font-bold text-on-surface">
                  {isHi ? 'प्रोफ़ाइल चुनें' : 'Select Saved Measurement Profile'}
                </span>
                <select
                  value={selectedProfileId}
                  onChange={(e) => setSelectedProfileId(e.target.value)}
                  className="min-h-[48px] rounded-2xl border-2 border-outline bg-surface-container px-4 text-[16px] text-on-surface focus:border-primary focus:outline-none"
                >
                  {measurementProfiles.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.name} ({p.fitPreference} · Chest {p.values.chest}&quot;)
                    </option>
                  ))}
                </select>
              </label>
            )}

            {/* At-Home Equipment & Kit Checklist */}
            <div className="rounded-2xl bg-secondary-container/50 border border-outline-variant p-4 flex flex-col gap-2.5 mt-1">
              <p className="text-[14px] font-bold text-on-secondary-container flex items-center gap-1.5">
                <Icon name="home_repair_service" className="text-[18px] text-primary" filled />
                <span>
                  {isHi ? 'हमारी लेडी दर्ज़ी साथ क्या लाएंगी?' : 'What Your Lady Darzi Brings'}
                </span>
              </p>
              <p className="text-[13px] text-on-surface-variant leading-snug">
                {isHi
                  ? 'कॉम्पैक्ट इलेक्ट्रिक सिलाई मशीन, कैंची, इंची-टेप और स्टीम प्रेस मुफ़्त शामिल हैं। बस एक सामान्य प्लग पॉइंट और बैठने की जगह चाहिए।'
                  : 'Compact electric sewing machine, shears, chalk, and travel steam iron are included free. Just keep one power socket & a table or mat ready.'}
              </p>
              <label className="inline-flex items-center gap-2.5 min-h-[38px] cursor-pointer">
                <input
                  type="checkbox"
                  checked={bringThreadsKit}
                  onChange={(e) => setBringThreadsKit(e.target.checked)}
                  className="w-5 h-5 rounded accent-primary cursor-pointer"
                />
                <span className="text-[13px] font-bold text-on-surface">
                  {isHi
                    ? 'मैचिंग धागे, हुक, बटन और ज़िप किट साथ लाएं (मुफ़्त)'
                    : 'Bring multi-color threads, hooks & zip kit (Included Free)'}
                </span>
              </label>
            </div>
          </section>
        </div>

        {/* Right Column: Address, Date/Slot & Confirm */}
        <div className="lg:col-span-5 flex flex-col gap-5 sm:gap-6">
          <section className="bg-surface-container rounded-3xl border border-outline-variant p-4 sm:p-6 flex flex-col gap-5 shadow-sm">
            <h2 className="text-[18px] font-bold text-on-surface flex items-center gap-2">
              <Icon name="schedule" className="text-[22px] text-primary" />
              <span>{isHi ? '4. पता और सेशन का समय' : '4. Home Address & Arrival Slot'}</span>
            </h2>

            <label className="flex flex-col gap-1.5">
              <span className="text-[14px] font-bold text-on-surface">
                {isHi ? 'घर का पूरा पता' : 'Home Address'}
              </span>
              <textarea
                rows={2}
                value={address}
                onChange={(e) => {
                  setAddress(e.target.value);
                  if (formError) setFormError(null);
                }}
                placeholder={isHi ? 'मकान नं., गली, मोहल्ला, शहर' : 'House No., Street, Locality, City'}
                className="w-full rounded-2xl border-2 border-outline bg-surface-container p-3.5 text-[16px] text-on-surface placeholder:text-on-surface-variant focus:border-primary focus:outline-none"
              />
            </label>

            {/* Date Picker */}
            <div className="flex flex-col gap-2">
              <span className="text-[14px] font-bold text-on-surface">
                {isHi ? 'तारीख चुनें' : 'Select Day'}
              </span>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                {UPCOMING_DATES.map((d) => {
                  const active = visitDate === d.id;
                  return (
                    <button
                      key={d.id}
                      type="button"
                      onClick={() => setVisitDate(d.id)}
                      className={`min-h-[54px] rounded-2xl border-2 px-2 py-2 flex flex-col items-center justify-center transition-all cursor-pointer ${
                        active
                          ? 'bg-primary text-on-primary border-primary shadow-sm'
                          : 'bg-surface-container-low text-on-surface border-outline-variant hover:border-outline'
                      }`}
                    >
                      <span className="text-[13px] font-bold leading-tight">
                        {isHi ? d.labelHi : d.labelEn}
                      </span>
                      <span
                        className={`font-mono text-[11px] tabular-nums ${
                          active ? 'text-primary-container' : 'text-on-surface-variant'
                        }`}
                      >
                        {d.sub}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Time Slot */}
            <div className="flex flex-col gap-2">
              <span className="text-[14px] font-bold text-on-surface">
                {isHi ? 'आने का समय चुनें' : 'Darzi Arrival Window'}
              </span>
              <div className="grid grid-cols-1 gap-2">
                {TIME_SLOTS.map((slot) => {
                  const active = visitSlot === slot.id;
                  return (
                    <button
                      key={slot.id}
                      type="button"
                      onClick={() => setVisitSlot(slot.id)}
                      className={`min-h-[48px] px-4 py-2.5 rounded-2xl border-2 flex items-center justify-between gap-2 transition-all cursor-pointer ${
                        active
                          ? 'border-primary bg-primary-container/60 text-on-primary-container'
                          : 'border-outline-variant bg-surface-container-low text-on-surface hover:border-outline'
                      }`}
                    >
                      <span className="text-[14px] font-bold">
                        {isHi ? slot.labelHi : slot.labelEn}
                      </span>
                      <span className="font-mono text-[13px] tabular-nums">{slot.time}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Female Tailor Preference */}
            <label className="flex items-start gap-3 rounded-2xl bg-plum-container/60 border border-outline-variant p-3.5 cursor-pointer">
              <input
                type="checkbox"
                checked={preferFemaleTailor}
                onChange={(e) => setPreferFemaleTailor(e.target.checked)}
                className="w-5 h-5 mt-0.5 rounded accent-primary cursor-pointer"
              />
              <div>
                <span className="block text-[14px] font-bold text-on-plum-container">
                  {isHi ? 'वेरिफाइड लेडी दर्ज़ी भेजें' : 'Verified Lady Darzi Specialist'}
                </span>
                <span className="block text-[12px] text-on-surface-variant mt-0.5">
                  {isHi
                    ? 'घर पर सुरक्षित व आरामदायक फिटिंग और सिलाई सेवा।'
                    : 'Background-checked female specialist for comfortable at-home trials.'}
                </span>
              </div>
            </label>

            {/* Price & Session Duration Breakdown */}
            <div className="border-t border-outline-variant pt-4 flex flex-col gap-2 text-[14px]">
              <div className="flex items-center justify-between text-on-surface-variant">
                <span>{isHi ? 'अनुमानित सेशन समय' : 'Estimated At-Home Duration'}</span>
                <span className="font-mono font-bold text-on-surface tabular-nums">
                  {totalDurationMins > 0 ? `~${formatDuration(totalDurationMins, isHi)}` : '—'}
                </span>
              </div>
              <div className="flex items-center justify-between text-on-surface-variant">
                <span>{isHi ? 'पोर्टेबल मशीन व किट सेटअप' : 'Portable Machine & Kit Setup'}</span>
                <span className="font-bold text-tertiary">{isHi ? 'मुफ़्त' : 'FREE'}</span>
              </div>
              <div className="flex items-center justify-between text-on-surface font-bold text-[18px] pt-1">
                <span>{isHi ? 'अनुमानित कुल राशि' : 'Estimated Total'}</span>
                <span className="font-mono text-[22px] text-primary tabular-nums">
                  ₹{totalEstimate}
                </span>
              </div>
              <p className="text-[12px] text-on-surface-variant">
                {isHi
                  ? 'अभी ₹0 भुगतान। घर पर सिलाई और फिटिंग ट्रायल के बाद UPI या नकद दें।'
                  : 'Pay ₹0 now. Pay via UPI or Cash only after live stitching & fit trial.'}
              </p>
            </div>

            {formError && (
              <div
                role="alert"
                className="flex items-center gap-2 rounded-2xl bg-primary-container text-on-primary-container px-4 py-3 text-[13px] font-bold border border-primary/30"
              >
                <Icon name="error" className="text-[18px] text-primary shrink-0" filled />
                <span>{formError}</span>
              </div>
            )}

            <button
              type="submit"
              className="min-h-[58px] w-full px-6 py-3 rounded-full bg-primary text-on-primary text-[17px] sm:text-[18px] font-bold inline-flex items-center justify-center gap-2 shadow-md hover:opacity-95 active:scale-[0.98] transition-all cursor-pointer"
            >
              <span>{isHi ? 'घर पर सिलाई कन्फर्म करें' : 'Confirm At-Home Session'}</span>
              <Icon name="check_circle" className="text-[22px]" />
            </button>
          </section>
        </div>
      </form>
    </div>
  );
};
