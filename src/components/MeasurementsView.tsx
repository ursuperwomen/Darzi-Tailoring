import React, { useState } from 'react';
import { Language, MeasurementProfile, MeasurementValues } from '../types/darzi';
import { Icon } from './Icon';

interface MeasurementsViewProps {
  profiles: MeasurementProfile[];
  language: Language;
  onSaveProfile: (updated: MeasurementProfile) => void;
  onAddProfile: (profile: MeasurementProfile) => void;
}

const MEASUREMENT_FIELDS: {
  key: keyof MeasurementValues;
  labelEn: string;
  labelHi: string;
  hint: string;
}[] = [
  { key: 'length', labelEn: 'Garment Length', labelHi: 'कपड़े की लंबाई', hint: 'Shoulder to hem' },
  { key: 'chest', labelEn: 'Chest / Bust', labelHi: 'सीना / बस्ट', hint: 'Around fullest part' },
  { key: 'waist', labelEn: 'Waist', labelHi: 'कमर', hint: 'Natural waistline' },
  { key: 'hip', labelEn: 'Hip', labelHi: 'हिप', hint: 'Around widest hip' },
  { key: 'shoulder', labelEn: 'Shoulder Width', labelHi: 'कंधा (तीरा)', hint: 'Shoulder bone to bone' },
  { key: 'sleeve', labelEn: 'Sleeve Length', labelHi: 'बाजू की लंबाई', hint: 'Shoulder edge to wrist/elbow' },
  { key: 'neckDepth', labelEn: 'Front Neck Depth', labelHi: 'आगे गले की गहराई', hint: 'Collarbone to neckline' },
];

export const MeasurementsView: React.FC<MeasurementsViewProps> = ({
  profiles,
  language,
  onSaveProfile,
  onAddProfile,
}) => {
  const isHi = language === 'hi';
  const [selectedId, setSelectedId] = useState<string>(profiles[0]?.id ?? '');
  const activeProfile = profiles.find((p) => p.id === selectedId) ?? profiles[0];

  const [draftValues, setDraftValues] = useState<MeasurementValues>(activeProfile.values);
  const [draftFit, setDraftFit] = useState<MeasurementProfile['fitPreference']>(
    activeProfile.fitPreference
  );
  const [draftNotes, setDraftNotes] = useState(activeProfile.notes);
  const [savedToast, setSavedToast] = useState(false);

  const [showAddModal, setShowAddModal] = useState(false);
  const [newMemberName, setNewMemberName] = useState('');
  const [newMemberRelation, setNewMemberRelation] = useState('Family');

  const selectProfile = (profile: MeasurementProfile) => {
    setSelectedId(profile.id);
    setDraftValues(profile.values);
    setDraftFit(profile.fitPreference);
    setDraftNotes(profile.notes);
    setSavedToast(false);
  };

  const adjustValue = (key: keyof MeasurementValues, delta: number) => {
    setDraftValues((prev) => ({
      ...prev,
      [key]: Math.max(2, Math.min(70, Number((prev[key] + delta).toFixed(1)))),
    }));
    setSavedToast(false);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    onSaveProfile({
      ...activeProfile,
      fitPreference: draftFit,
      notes: draftNotes,
      values: draftValues,
    });
    setSavedToast(true);
  };

  const handleCreateMember = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newMemberName.trim()) return;
    const created: MeasurementProfile = {
      id: `member-${Date.now()}`,
      name: newMemberName.trim(),
      relation: newMemberRelation.trim() || 'Family',
      fitPreference: 'Regular',
      notes: '',
      values: { ...activeProfile.values },
    };
    onAddProfile(created);
    selectProfile(created);
    setNewMemberName('');
    setShowAddModal(false);
  };

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-page-margin md:px-6 py-4 sm:py-6 pb-28 md:pb-12 flex flex-col gap-5 sm:gap-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-[30px] leading-[36px] sm:text-[32px] sm:leading-[38px] text-on-surface">
            {isHi ? 'परिवार के नाप (इंच में)' : 'Saved Family Measurements'}
          </h1>
          <p className="text-[14px] sm:text-[15px] text-on-surface-variant mt-0.5">
            {isHi
              ? 'अपने और परिवार के नाप सेव रखें ताकि हर ऑर्डर बिल्कुल सटीक बने।'
              : 'Keep measurements in inches ready for one-tap repeat stitching.'}
          </p>
        </div>

        <button
          type="button"
          onClick={() => setShowAddModal(true)}
          className="min-h-[44px] px-4 py-2 rounded-full bg-primary-container text-on-primary-container border border-primary/30 text-[14px] font-bold inline-flex items-center gap-1.5 hover:bg-primary hover:text-on-primary transition-colors cursor-pointer"
        >
          <Icon name="person_add" className="text-[18px]" />
          <span>{isHi ? 'नया सदस्य जोड़ें' : 'Add Family Member'}</span>
        </button>
      </div>

      {/* Member Tabs */}
      <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-0.5 -mx-1 px-1">
        {profiles.map((p) => {
          const active = p.id === activeProfile.id;
          return (
            <button
              key={p.id}
              type="button"
              onClick={() => selectProfile(p)}
              className={`min-h-[44px] px-5 py-2 rounded-full text-[14px] font-bold whitespace-nowrap shrink-0 border transition-colors cursor-pointer ${
                active
                  ? 'bg-on-surface text-surface border-on-surface'
                  : 'bg-surface-container text-on-surface-variant border-outline-variant hover:border-primary'
              }`}
            >
              {p.name}
            </button>
          );
        })}
      </div>

      <form onSubmit={handleSave} className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left: Garment Fit Diagram & Fit Preference */}
        <aside className="lg:col-span-5 bg-surface-container rounded-3xl border border-outline-variant p-6 flex flex-col gap-5">
          <div className="flex items-center justify-between">
            <h2 className="text-[18px] font-bold text-on-surface">
              {isHi ? 'नाप का नक्शा' : 'Tailor Fit Guide'}
            </h2>
            <span className="font-mono text-[13px] font-bold text-primary">
              {isHi ? 'इकाई: इंच (in)' : 'Unit: Inches'}
            </span>
          </div>

          {/* Crisp SVG Kurta/Blouse Measurement Diagram */}
          <div className="bg-surface-container-low rounded-2xl border border-outline-variant p-5 flex items-center justify-center">
            <svg
              viewBox="0 0 240 260"
              className="w-full max-w-[220px] h-auto"
              role="img"
              aria-label="Garment measurement guide"
            >
              {/* Kurta silhouette */}
              <path
                d="M78 28 L55 40 L26 98 L54 110 L66 78 L66 232 L174 232 L174 78 L186 110 L214 98 L185 40 L162 28 C148 46 92 46 78 28 Z"
                fill="#FFEEDE"
                stroke="#1E1B4B"
                strokeWidth="2.5"
                strokeLinejoin="round"
              />
              {/* Shoulder line */}
              <line x1="60" y1="36" x2="180" y2="36" stroke="#E11D48" strokeWidth="2" strokeDasharray="4 3" />
              <text x="120" y="20" textAnchor="middle" fill="#E11D48" fontSize="10" fontWeight="bold">
                Shoulder {draftValues.shoulder}&quot;
              </text>
              {/* Chest line */}
              <line x1="68" y1="88" x2="172" y2="88" stroke="#059669" strokeWidth="2" strokeDasharray="4 3" />
              <text x="120" y="82" textAnchor="middle" fill="#003825" fontSize="10" fontWeight="bold">
                Chest {draftValues.chest}&quot;
              </text>
              {/* Waist line */}
              <line x1="68" y1="132" x2="172" y2="132" stroke="#F59E0B" strokeWidth="2" strokeDasharray="4 3" />
              <text x="120" y="126" textAnchor="middle" fill="#472A00" fontSize="10" fontWeight="bold">
                Waist {draftValues.waist}&quot;
              </text>
              {/* Hip line */}
              <line x1="68" y1="178" x2="172" y2="178" stroke="#1E1B4B" strokeWidth="2" strokeDasharray="4 3" />
              <text x="120" y="172" textAnchor="middle" fill="#1E1B4B" fontSize="10" fontWeight="bold">
                Hip {draftValues.hip}&quot;
              </text>
              {/* Length arrow */}
              <line x1="205" y1="36" x2="205" y2="232" stroke="#E11D48" strokeWidth="1.5" />
              <text x="200" y="248" textAnchor="end" fill="#E11D48" fontSize="10" fontWeight="bold">
                Length {draftValues.length}&quot;
              </text>
            </svg>
          </div>

          <div className="flex flex-col gap-2">
            <span className="text-[14px] font-bold text-on-surface">
              {isHi ? 'फिटिंग की पसंद' : 'Fit Preference'}
            </span>
            <div className="grid grid-cols-3 gap-2">
              {(['Comfortable', 'Regular', 'Tailored Slim'] as const).map((fit) => {
                const active = draftFit === fit;
                return (
                  <button
                    key={fit}
                    type="button"
                    onClick={() => {
                      setDraftFit(fit);
                      setSavedToast(false);
                    }}
                    className={`min-h-[44px] px-2 py-2 rounded-2xl border text-[13px] font-bold transition-colors cursor-pointer ${
                      active
                        ? 'bg-primary text-on-primary border-primary'
                        : 'bg-surface-container-low text-on-surface border-outline-variant hover:border-outline'
                    }`}
                  >
                    {fit}
                  </button>
                );
              })}
            </div>
          </div>

          <label className="flex flex-col gap-1.5">
            <span className="text-[14px] font-bold text-on-surface">
              {isHi ? 'दर्ज़ी के लिए नोट्स' : 'Tailor Notes'}
            </span>
            <textarea
              rows={2}
              value={draftNotes}
              onChange={(e) => {
                setDraftNotes(e.target.value);
                setSavedToast(false);
              }}
              placeholder={
                isHi
                  ? 'जैसे: अंदर 1 इंच अतिरिक्त मार्जिन रखें'
                  : 'e.g., Keep 1-inch extra margin inside side seams'
              }
              className="w-full rounded-2xl border border-outline bg-surface-container-low p-3 text-[14px] text-on-surface focus:border-primary focus:outline-none"
            />
          </label>
        </aside>

        {/* Right: Touch-friendly Measurement Steppers */}
        <section className="lg:col-span-7 bg-surface-container rounded-3xl border border-outline-variant p-5 md:p-6 flex flex-col gap-4">
          <div className="flex flex-col divide-y divide-outline-variant">
            {MEASUREMENT_FIELDS.map((field) => (
              <div
                key={field.key}
                className="py-3.5 first:pt-1 last:pb-1 flex items-center justify-between gap-3"
              >
                <div>
                  <p className="text-[16px] font-bold text-on-surface">
                    {isHi ? field.labelHi : field.labelEn}
                  </p>
                  <p className="text-[12px] text-on-surface-variant">{field.hint}</p>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    aria-label={`Decrease ${field.labelEn}`}
                    onClick={() => adjustValue(field.key, -0.5)}
                    className="min-h-[44px] min-w-[44px] rounded-full bg-surface-variant text-on-surface font-bold inline-flex items-center justify-center hover:bg-primary hover:text-on-primary transition-colors cursor-pointer"
                  >
                    <Icon name="remove" className="text-[18px]" />
                  </button>

                  <div className="w-20 text-center font-mono text-[18px] font-bold text-on-surface tabular-nums">
                    {draftValues[field.key].toFixed(1)}&quot;
                  </div>

                  <button
                    type="button"
                    aria-label={`Increase ${field.labelEn}`}
                    onClick={() => adjustValue(field.key, 0.5)}
                    className="min-h-[44px] min-w-[44px] rounded-full bg-primary-container text-on-primary-container font-bold inline-flex items-center justify-center hover:bg-primary hover:text-on-primary transition-colors cursor-pointer"
                  >
                    <Icon name="add" className="text-[18px]" />
                  </button>
                </div>
              </div>
            ))}
          </div>

          {savedToast && (
            <div
              role="status"
              className="rounded-2xl bg-tertiary-container text-on-tertiary-container border border-tertiary px-4 py-3 text-[14px] font-bold flex items-center gap-2"
            >
              <Icon name="check_circle" className="text-[20px]" filled />
              <span>
                {isHi
                  ? `${activeProfile.name} का नाप सुरक्षित सेव हो गया है।`
                  : `Saved measurements for ${activeProfile.name}.`}
              </span>
            </div>
          )}

          <button
            type="submit"
            className="min-h-[56px] w-full rounded-full bg-primary text-on-primary text-[17px] font-bold inline-flex items-center justify-center gap-2 shadow-sm hover:opacity-95 active:scale-[0.98] transition-all cursor-pointer mt-2"
          >
            <Icon name="save" className="text-[20px]" />
            <span>{isHi ? 'नाप सेव करें' : 'Save Measurements'}</span>
          </button>
        </section>
      </form>

      {/* Add Family Member Modal */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 bg-on-surface/50 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4">
          <form
            onSubmit={handleCreateMember}
            className="bg-surface-container rounded-t-3xl sm:rounded-3xl border border-outline-variant shadow-xl max-w-md w-full max-h-[90dvh] overflow-y-auto p-5 sm:p-6 pb-safe flex flex-col gap-4"
          >
            <div className="flex items-center justify-between">
              <h3 className="font-display text-[26px] text-on-surface">
                {isHi ? 'नया परिवार सदस्य जोड़ें' : 'Add Family Member'}
              </h3>
              <button
                type="button"
                aria-label="Close modal"
                onClick={() => setShowAddModal(false)}
                className="min-h-[44px] min-w-[44px] rounded-full bg-surface-variant inline-flex items-center justify-center cursor-pointer"
              >
                <Icon name="close" className="text-[20px]" />
              </button>
            </div>

            <label className="flex flex-col gap-1.5">
              <span className="text-[14px] font-bold text-on-surface">
                {isHi ? 'नाम' : 'Member Name'}
              </span>
              <input
                type="text"
                required
                value={newMemberName}
                onChange={(e) => setNewMemberName(e.target.value)}
                placeholder="e.g., Maa, Priya, Papa"
                className="min-h-[48px] rounded-2xl border-2 border-outline bg-surface-container px-4 text-[16px] focus:border-primary focus:outline-none"
              />
            </label>

            <label className="flex flex-col gap-1.5">
              <span className="text-[14px] font-bold text-on-surface">
                {isHi ? 'रिश्ता' : 'Relation'}
              </span>
              <input
                type="text"
                value={newMemberRelation}
                onChange={(e) => setNewMemberRelation(e.target.value)}
                placeholder="e.g., Mother, Daughter, Spouse"
                className="min-h-[48px] rounded-2xl border-2 border-outline bg-surface-container px-4 text-[16px] focus:border-primary focus:outline-none"
              />
            </label>

            <button
              type="submit"
              className="min-h-[52px] w-full rounded-full bg-primary text-on-primary font-bold text-[16px] cursor-pointer mt-1"
            >
              {isHi ? 'प्रोफ़ाइल जोड़ें' : 'Create Profile'}
            </button>
          </form>
        </div>
      )}
    </div>
  );
};
