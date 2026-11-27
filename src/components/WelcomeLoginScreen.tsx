import React, { useState } from 'react';
import { HERO_TAILOR_IMAGE } from '../data/darziData';
import { Language } from '../types/darzi';
import { FallbackImage } from './FallbackImage';
import { Icon } from './Icon';

interface WelcomeLoginScreenProps {
  initialName?: string;
  initialMobile?: string;
  language: Language;
  onToggleLanguage: () => void;
  onCompleteLogin: (name: string, mobile: string) => void;
}

export const WelcomeLoginScreen: React.FC<WelcomeLoginScreenProps> = ({
  initialName = '',
  initialMobile = '',
  language,
  onToggleLanguage,
  onCompleteLogin,
}) => {
  const [name, setName] = useState(initialName);
  const [mobile, setMobile] = useState(initialMobile);
  const [error, setError] = useState<string | null>(null);

  const formatMobileDigits = (raw: string) => {
    const digits = raw.replace(/\D/g, '').slice(0, 10);
    if (digits.length > 5) {
      return `${digits.slice(0, 5)} ${digits.slice(5)}`;
    }
    return digits;
  };

  const handleMobileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setMobile(formatMobileDigits(e.target.value));
    if (error) setError(null);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedName = name.trim();
    const digitsOnly = mobile.replace(/\D/g, '');

    if (!trimmedName) {
      setError(
        language === 'hi'
          ? 'कृपया अपना नाम लिखें।'
          : 'Please enter your name so our tailor knows whom to greet.'
      );
      return;
    }

    if (digitsOnly.length !== 10) {
      setError(
        language === 'hi'
          ? 'कृपया 10 अंकों का सही मोबाइल नंबर दर्ज करें।'
          : 'Please enter a valid 10-digit Indian mobile number.'
      );
      return;
    }

    onCompleteLogin(trimmedName, formatMobileDigits(digitsOnly));
  };

  const handleQuickDemo = () => {
    onCompleteLogin('Sunita Ji', '98290 12345');
  };

  const isHi = language === 'hi';

  return (
    <div className="min-h-[100dvh] w-full bg-surface relative overflow-hidden flex flex-col justify-center pb-safe">
      {/* Soft festive corner accents */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-12 -right-12 w-40 h-40 lg:w-64 lg:h-64 rounded-full bg-secondary-container opacity-70"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-14 -left-12 w-44 h-44 lg:w-72 lg:h-72 rounded-full bg-primary-container opacity-70"
      />

      {/* Subtle top-right language switcher */}
      <div className="relative z-20 w-full max-w-[430px] lg:max-w-5xl mx-auto px-4 sm:px-page-margin pt-3 sm:pt-4 flex justify-end">
        <button
          type="button"
          onClick={onToggleLanguage}
          className="min-h-[40px] px-3.5 py-1.5 rounded-full bg-surface-container border border-outline-variant text-[14px] font-bold text-on-surface hover:border-primary transition-colors cursor-pointer whitespace-nowrap shrink-0 inline-flex items-center gap-1.5"
        >
          <Icon name="translate" className="text-[18px] text-primary" />
          <span>{isHi ? 'English' : 'हिन्दी'}</span>
        </button>
      </div>

      {/* Main Responsive Container: compact 320-430px phone column -> balanced 2-col desktop */}
      <div className="relative z-10 w-full max-w-[430px] lg:max-w-5xl mx-auto px-4 sm:px-page-margin py-3 sm:py-gutter-lg lg:py-10 flex-1 flex flex-col justify-center gap-4 sm:gap-5 lg:grid lg:grid-cols-12 lg:items-center lg:gap-12">
        {/* Top Hero (Left Column on Desktop) */}
        <header className="lg:col-span-6 flex flex-col items-center lg:items-start text-center lg:text-left gap-2.5 lg:gap-4">
          <div className="w-full max-w-[230px] sm:max-w-[280px] lg:max-w-[400px] rounded-3xl overflow-hidden border-2 border-secondary-container shadow-md bg-surface-container">
            <FallbackImage
              src={HERO_TAILOR_IMAGE}
              alt="Cool Indian lady tailor stitching silk fabric at a customer's home on her portable electric sewing machine"
              className="w-full h-36 sm:h-48 lg:h-72 object-cover object-top"
              fallbackTitle="Darzi • At-Home Lady Tailor"
            />
          </div>

          <div className="flex flex-col items-center lg:items-start">
            <h1 className="font-display text-[34px] leading-[38px] sm:text-[38px] sm:leading-[42px] lg:text-[48px] lg:leading-[54px] text-primary tracking-tight text-balance">
              Darzi • दर्ज़ी
            </h1>
          </div>

          {/* Desktop-only supportive copy */}
          <div className="hidden lg:grid grid-cols-2 gap-4 pt-1 max-w-md text-left">
            <div className="bg-surface-container-low border border-outline-variant rounded-2xl p-3.5">
              <p className="font-bold text-[15px] text-on-surface">
                {isHi ? 'पोर्टेबल मशीन व किट साथ' : 'Brings Machine & Kit'}
              </p>
              <p className="text-[13px] text-on-surface-variant mt-0.5 leading-snug">
                {isHi
                  ? 'लेडी दर्ज़ी अपनी इलेक्ट्रिक सिलाई मशीन, धागे व प्रेस साथ लाएंगी।'
                  : 'Verified lady darzi arrives with her compact electric machine & full kit.'}
              </p>
            </div>
            <div className="bg-surface-container-low border border-outline-variant rounded-2xl p-3.5">
              <p className="font-bold text-[15px] text-on-surface">
                {isHi ? 'उसी दिन लाइव सिलाई व ट्रायल' : 'Stitched Live in 1 Visit'}
              </p>
              <p className="text-[13px] text-on-surface-variant mt-0.5 leading-snug">
                {isHi
                  ? 'कपड़ा कहीं नहीं जाएगा — सामने सिलवाएं और तुरंत पहनकर चेक करें।'
                  : 'No 5-day shop wait. Try the fit live and get tweaks on the spot.'}
              </p>
            </div>
          </div>
        </header>

        {/* Login Card + Trust Strip (Right Column on Desktop) */}
        <main className="lg:col-span-6 flex flex-col gap-4 sm:gap-gutter-lg w-full">
          <article className="bg-surface-container text-on-surface-container rounded-3xl p-4 sm:p-gutter-lg lg:p-7 border border-outline-variant shadow-lg flex flex-col gap-4 sm:gap-gutter-lg">
            <form className="flex flex-col gap-4 sm:gap-gutter-lg" onSubmit={handleSubmit} noValidate>
              {/* Input 1: Your Name */}
              <label className="flex flex-col gap-1.5 sm:gap-gutter-sm w-full">
                <span className="font-label text-[16px] sm:text-[18px] leading-[22px] font-bold text-on-surface">
                  {isHi ? 'आपका नाम' : 'Your Name'}
                </span>
                <div className="relative flex items-center">
                  <Icon
                    name="person"
                    className="absolute left-3.5 sm:left-4 text-primary text-[22px] sm:text-[24px]"
                  />
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => {
                      setName(e.target.value);
                      if (error) setError(null);
                    }}
                    placeholder={isHi ? 'जैसे, सुनीता जी' : 'e.g., Sunita Ji'}
                    autoComplete="name"
                    className="min-h-[52px] sm:min-h-[56px] w-full rounded-2xl border-2 border-outline bg-surface-container pl-11 sm:pl-12 pr-4 font-body text-[16px] sm:text-[18px] text-on-surface placeholder:text-on-surface-variant focus:border-primary focus:ring-4 focus:ring-primary-container focus:outline-none transition-colors"
                  />
                </div>
              </label>

              {/* Input 2: Mobile Number */}
              <label className="flex flex-col gap-1.5 sm:gap-gutter-sm w-full">
                <span className="font-label text-[16px] sm:text-[18px] leading-[22px] font-bold text-on-surface">
                  {isHi ? 'मोबाइल नंबर' : 'Mobile Number'}
                </span>
                <div className="relative flex items-center">
                  <span className="absolute left-3.5 sm:left-4 font-mono text-[16px] sm:text-[18px] font-bold text-primary pr-2.5 sm:pr-gutter-sm border-r border-outline-variant tabular-nums">
                    +91
                  </span>
                  <input
                    type="tel"
                    inputMode="numeric"
                    maxLength={11}
                    value={mobile}
                    onChange={handleMobileChange}
                    placeholder="98290 12345"
                    autoComplete="tel-national"
                    className="min-h-[52px] sm:min-h-[56px] w-full rounded-2xl border-2 border-outline bg-surface-container pl-[72px] sm:pl-20 pr-4 font-mono text-[16px] sm:text-[18px] font-bold text-on-surface placeholder:text-on-surface-variant tabular-nums focus:border-primary focus:ring-4 focus:ring-primary-container focus:outline-none transition-colors"
                  />
                </div>
              </label>

              {error && (
                <div
                  role="alert"
                  className="flex items-center gap-2 rounded-2xl bg-primary-container text-on-primary-container px-3.5 py-2.5 text-[13px] sm:text-[14px] font-bold border border-primary/30"
                >
                  <Icon name="error" className="text-[20px] text-primary shrink-0" filled />
                  <span>{error}</span>
                </div>
              )}

              {/* Full-width Rani Pink Pill CTA */}
              <button
                type="submit"
                className="min-h-[54px] sm:min-h-[60px] w-full px-gutter-md py-3 rounded-full bg-primary text-on-primary font-label text-[17px] sm:text-[18px] font-bold inline-flex items-center justify-center gap-gutter-sm shadow-md hover:opacity-95 active:scale-[0.98] transition-all duration-150 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-secondary whitespace-nowrap cursor-pointer"
              >
                <span>{isHi ? 'आगे बढ़ें' : 'Continue'}</span>
                <Icon name="arrow_forward" className="text-[22px]" />
              </button>
            </form>

            <div className="flex items-center justify-between gap-2 pt-1 border-t border-outline-variant text-[13px] text-on-surface-variant">
              <span>{isHi ? 'तुरंत डेमो देखें?' : 'Just exploring?'}</span>
              <button
                type="button"
                onClick={handleQuickDemo}
                className="font-bold text-primary hover:underline cursor-pointer min-h-[40px] px-2 text-right"
              >
                {isHi ? 'सुनीता जी डेमो →' : 'Enter as Sunita Ji →'}
              </button>
            </div>
          </article>

          {/* Bottom Trust Strip */}
          <footer className="flex flex-wrap items-center justify-center lg:justify-start gap-2 pb-1">
            <span className="inline-flex items-center gap-1 px-3 py-1.5 sm:px-gutter-md sm:py-gutter-sm rounded-full bg-tertiary-container text-on-tertiary-container font-label text-[12px] sm:text-[14px] font-bold border border-tertiary whitespace-nowrap">
              <Icon name="verified_user" className="text-[15px]" filled />
              <span>{isHi ? 'वेरिफाइड लेडी दर्ज़ी' : 'Verified Lady Darzi'}</span>
            </span>

            <span className="inline-flex items-center gap-1 px-3 py-1.5 sm:px-gutter-md sm:py-gutter-sm rounded-full bg-secondary-container text-on-secondary-container font-label text-[12px] sm:text-[14px] font-bold border border-secondary tabular-nums whitespace-nowrap">
              <Icon name="currency_rupee" className="text-[15px]" filled />
              <span>{isHi ? '₹200 से शुरू' : 'From ₹200'}</span>
            </span>

            <span className="inline-flex items-center gap-1 px-3 py-1.5 sm:px-gutter-md sm:py-gutter-sm rounded-full bg-primary-container text-on-primary-container font-label text-[12px] sm:text-[14px] font-bold border border-primary whitespace-nowrap">
              <Icon name="home_repair_service" className="text-[15px]" filled />
              <span>{isHi ? 'मशीन व किट साथ' : 'Brings Machine & Kit'}</span>
            </span>
          </footer>
        </main>
      </div>
    </div>
  );
};
