import React, { useState } from 'react';
import { Language, UserProfile } from '../types/darzi';
import { Icon } from './Icon';

interface ProfileViewProps {
  user: UserProfile;
  language: Language;
  onUpdateUser: (updated: UserProfile) => void;
  onToggleLanguage: () => void;
  onLogout: () => void;
}

export const ProfileView: React.FC<ProfileViewProps> = ({
  user,
  language,
  onUpdateUser,
  onToggleLanguage,
  onLogout,
}) => {
  const isHi = language === 'hi';
  const [name, setName] = useState(user.name);
  const [mobile, setMobile] = useState(user.mobile);
  const [neighborhood, setNeighborhood] = useState(user.neighborhood);
  const [address, setAddress] = useState(user.address);
  const [preferFemaleTailor, setPreferFemaleTailor] = useState(user.preferFemaleTailor);
  const [savedBanner, setSavedBanner] = useState(false);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    onUpdateUser({
      name: name.trim() || user.name,
      mobile: mobile.trim() || user.mobile,
      neighborhood: neighborhood.trim() || user.neighborhood,
      address: address.trim() || user.address,
      preferFemaleTailor,
    });
    setSavedBanner(true);
  };

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-page-margin md:px-6 py-4 sm:py-6 pb-28 md:pb-12 flex flex-col gap-5 sm:gap-6">
      <div className="flex items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-[30px] leading-[36px] sm:text-[32px] sm:leading-[38px] text-on-surface">
            {isHi ? 'आपकी प्रोफ़ाइल और पता' : 'Account & Home Address'}
          </h1>
          <p className="text-[14px] sm:text-[15px] text-on-surface-variant mt-0.5">
            {isHi
              ? 'अपना नाम, मोबाइल नंबर और घर का पता यहाँ बदल सकते हैं।'
              : 'Manage your contact details, saved address, and darzi preferences.'}
          </p>
        </div>
      </div>

      <form
        onSubmit={handleSave}
        className="bg-surface-container rounded-3xl border border-outline-variant p-4 sm:p-6 flex flex-col gap-4 sm:gap-5 shadow-xs"
      >
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <label className="flex flex-col gap-1.5">
            <span className="text-[14px] font-bold text-on-surface">
              {isHi ? 'आपका नाम' : 'Full Name'}
            </span>
            <input
              type="text"
              value={name}
              onChange={(e) => {
                setName(e.target.value);
                setSavedBanner(false);
              }}
              className="min-h-[48px] rounded-2xl border-2 border-outline bg-surface-container px-4 text-[16px] focus:border-primary focus:outline-none"
            />
          </label>

          <label className="flex flex-col gap-1.5">
            <span className="text-[14px] font-bold text-on-surface">
              {isHi ? 'मोबाइल नंबर' : 'Mobile Number'}
            </span>
            <input
              type="tel"
              value={mobile}
              onChange={(e) => {
                setMobile(e.target.value);
                setSavedBanner(false);
              }}
              className="min-h-[48px] rounded-2xl border-2 border-outline bg-surface-container px-4 font-mono text-[16px] font-bold tabular-nums focus:border-primary focus:outline-none"
            />
          </label>
        </div>

        <label className="flex flex-col gap-1.5">
          <span className="text-[14px] font-bold text-on-surface">
            {isHi ? 'इलाका / शहर' : 'Neighborhood & City'}
          </span>
          <input
            type="text"
            value={neighborhood}
            onChange={(e) => {
              setNeighborhood(e.target.value);
              setSavedBanner(false);
            }}
            className="min-h-[48px] rounded-2xl border-2 border-outline bg-surface-container px-4 text-[16px] focus:border-primary focus:outline-none"
          />
        </label>

        <label className="flex flex-col gap-1.5">
          <span className="text-[14px] font-bold text-on-surface">
            {isHi ? 'घर का पूरा पता' : 'Default Home Visit Address'}
          </span>
          <textarea
            rows={2}
            value={address}
            onChange={(e) => {
              setAddress(e.target.value);
              setSavedBanner(false);
            }}
            className="w-full rounded-2xl border-2 border-outline bg-surface-container p-3.5 text-[16px] focus:border-primary focus:outline-none"
          />
        </label>

        <label className="flex items-center justify-between gap-3 rounded-2xl bg-plum-container/60 border border-outline-variant p-4 cursor-pointer">
          <div>
            <span className="block text-[15px] font-bold text-on-surface">
              {isHi ? 'हमेशा महिला दर्ज़ी विशेषज्ञ को प्राथमिकता दें' : 'Always Prefer Female Tailor'}
            </span>
            <span className="block text-[13px] text-on-surface-variant">
              {isHi
                ? 'होम विज़िट बुक करते समय यह विकल्प अपने आप चुना रहेगा।'
                : 'Pre-selected automatically whenever you book a home visit.'}
            </span>
          </div>
          <input
            type="checkbox"
            checked={preferFemaleTailor}
            onChange={(e) => {
              setPreferFemaleTailor(e.target.checked);
              setSavedBanner(false);
            }}
            className="w-5 h-5 accent-primary cursor-pointer"
          />
        </label>

        <div className="flex items-center justify-between gap-3 rounded-2xl bg-surface-container-low border border-outline-variant p-4">
          <div>
            <span className="block text-[15px] font-bold text-on-surface">
              {isHi ? 'ऐप की भाषा' : 'App Language'}
            </span>
            <span className="block text-[13px] text-on-surface-variant">
              {isHi ? 'अभी हिन्दी चुनी हुई है' : 'Currently set to English'}
            </span>
          </div>
          <button
            type="button"
            onClick={onToggleLanguage}
            className="min-h-[44px] px-5 py-2 rounded-full border border-outline bg-surface-container font-bold text-[14px] text-on-surface hover:border-primary cursor-pointer"
          >
            {isHi ? 'Switch to English' : 'हिन्दी में बदलें'}
          </button>
        </div>

        {savedBanner && (
          <div
            role="status"
            className="rounded-2xl bg-tertiary-container text-on-tertiary-container border border-tertiary px-4 py-3 text-[14px] font-bold flex items-center gap-2"
          >
            <Icon name="check_circle" className="text-[20px]" filled />
            <span>{isHi ? 'प्रोफ़ाइल जानकारी सेव हो गई है।' : 'Profile details updated.'}</span>
          </div>
        )}

        <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
          <button
            type="submit"
            className="min-h-[52px] px-7 py-3 rounded-full bg-primary text-on-primary font-bold text-[16px] inline-flex items-center gap-2 shadow-sm hover:opacity-95 cursor-pointer"
          >
            <Icon name="save" className="text-[20px]" />
            <span>{isHi ? 'परिवर्तन सेव करें' : 'Save Changes'}</span>
          </button>

          <button
            type="button"
            onClick={onLogout}
            className="min-h-[48px] px-5 py-2.5 rounded-full border border-error/40 text-error font-bold text-[14px] inline-flex items-center gap-1.5 hover:bg-primary-container transition-colors cursor-pointer"
          >
            <Icon name="logout" className="text-[18px]" />
            <span>{isHi ? 'लॉग आउट (स्वागत स्क्रीन)' : 'Sign Out'}</span>
          </button>
        </div>
      </form>
    </div>
  );
};
