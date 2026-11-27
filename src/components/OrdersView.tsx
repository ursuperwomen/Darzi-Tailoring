import React, { useState } from 'react';
import { ORDER_STAGES, TAILORING_SERVICES } from '../data/darziData';
import { Language, OrderStage, TailorOrder } from '../types/darzi';
import { Icon } from './Icon';

interface OrdersViewProps {
  orders: TailorOrder[];
  language: Language;
  justBookedOrderId?: string | null;
  onDismissBanner: () => void;
  onAdvanceStage: (orderId: string) => void;
  onRescheduleOrder: (orderId: string, newDate: string, newSlot: string) => void;
  onCancelOrder: (orderId: string) => void;
  onBookNew: () => void;
}

export const OrdersView: React.FC<OrdersViewProps> = ({
  orders,
  language,
  justBookedOrderId,
  onDismissBanner,
  onAdvanceStage,
  onRescheduleOrder,
  onCancelOrder,
  onBookNew,
}) => {
  const isHi = language === 'hi';
  const [contactOrder, setContactOrder] = useState<TailorOrder | null>(null);
  const [noteSent, setNoteSent] = useState(false);
  const [tailorMessage, setTailorMessage] = useState('');

  const [rescheduleOrder, setRescheduleOrder] = useState<TailorOrder | null>(null);
  const [newDate, setNewDate] = useState('Tomorrow');
  const [newSlot, setNewSlot] = useState('Afternoon (2 PM – 5 PM)');

  const activeOrders = orders.filter((o) => o.stage < 4);
  const pastOrders = orders.filter((o) => o.stage === 4);

  const renderOrderCard = (order: TailorOrder) => {
    const isCompleted = order.stage === 4;

    return (
      <article
        key={order.id}
        className="bg-surface-container rounded-3xl border border-outline-variant p-5 md:p-6 shadow-xs flex flex-col gap-5"
      >
        {/* Top Row: ID, Status, Total */}
        <div className="flex flex-wrap items-start justify-between gap-3 border-b border-outline-variant pb-4">
          <div>
            <div className="flex flex-wrap items-center gap-2 text-[13px] text-on-surface-variant">
              <span className="font-mono font-bold text-on-surface tabular-nums">
                #{order.id}
              </span>
              <span aria-hidden="true">·</span>
              <span>{order.visitDate}</span>
              <span aria-hidden="true">·</span>
              <span>{order.visitSlot}</span>
              {order.estimatedDurationMins > 0 && (
                <>
                  <span aria-hidden="true">·</span>
                  <span className="font-mono text-primary font-bold tabular-nums">
                    ~{order.estimatedDurationMins} min
                  </span>
                </>
              )}
            </div>
            <h2 className="text-[19px] font-bold text-on-surface mt-1">
              {isHi
                ? ORDER_STAGES[order.stage].labelHi
                : ORDER_STAGES[order.stage].label}
            </h2>
          </div>

          <div className="text-right">
            <span className="block text-[12px] text-on-surface-variant">
              {isHi ? 'कुल राशि' : 'Session Total'}
            </span>
            <span className="font-mono text-[20px] font-bold text-primary tabular-nums">
              ₹{order.totalEstimate}
            </span>
          </div>
        </div>

        {/* 5-Stage At-Home Live Stitching Tracker */}
        <div className="grid grid-cols-5 gap-1.5 sm:gap-2">
          {ORDER_STAGES.map((stg, idx) => {
            const done = idx <= order.stage;
            const current = idx === order.stage;
            return (
              <div key={stg.label} className="flex flex-col items-center text-center gap-1.5">
                <div
                  className={`w-9 h-9 sm:w-10 sm:h-10 rounded-full flex items-center justify-center border-2 transition-colors ${
                    current
                      ? 'bg-primary text-on-primary border-primary shadow-sm'
                      : done
                        ? 'bg-tertiary-container text-on-tertiary-container border-tertiary'
                        : 'bg-surface-variant text-on-surface-variant border-outline-variant'
                  }`}
                >
                  <Icon name={stg.icon} className="text-[18px]" filled={done} />
                </div>
                <span
                  className={`text-[11px] leading-tight ${
                    current
                      ? 'font-bold text-primary'
                      : done
                        ? 'font-bold text-on-surface'
                        : 'text-on-surface-variant'
                  }`}
                >
                  {isHi ? stg.labelHi : stg.label}
                </span>
              </div>
            );
          })}
        </div>

        {/* Garments List */}
        <div className="bg-surface-container-low rounded-2xl border border-outline-variant p-4 flex flex-col gap-2">
          {order.items.map((item) => {
            const srv = TAILORING_SERVICES.find((s) => s.id === item.serviceId);
            if (!srv) return null;
            return (
              <div
                key={item.serviceId}
                className="flex items-start justify-between gap-2 text-[14px]"
              >
                <div>
                  <span className="font-bold text-on-surface">
                    {item.quantity}× {isHi ? srv.nameHi : srv.name}
                  </span>
                  {item.withLining && (
                    <span className="text-on-surface-variant text-[13px]">
                      {' '}
                      · {isHi ? 'अस्तर सहित' : 'With Cotton Lining'}
                    </span>
                  )}
                  {item.notes && (
                    <p className="text-[12px] text-on-surface-variant mt-0.5">
                      “{item.notes}”
                    </p>
                  )}
                </div>
              </div>
            );
          })}
          {(order.referencePhoto || order.voiceInstruction) && (
            <div className="pt-2.5 mt-1 border-t border-outline-variant flex items-start gap-3">
              {order.referencePhoto && (
                <img
                  src={order.referencePhoto.dataUrl}
                  alt="Attached reference photo for lady darzi"
                  className="w-16 h-16 rounded-xl object-cover border border-outline-variant shrink-0 bg-surface-container"
                />
              )}
              <div className="min-w-0 flex-1 flex flex-col gap-1">
                <span className="text-[12px] font-bold text-primary">
                  {isHi ? 'लेडी दर्ज़ी को भेजे गए निर्देश:' : 'Clear Brief Sent to Lady Darzi:'}
                </span>
                {order.voiceInstruction && (
                  <p className="text-[13px] text-on-surface flex items-start gap-1">
                    <Icon name="mic" className="text-[15px] text-primary mt-0.5 shrink-0" filled />
                    <span>“{order.voiceInstruction}”</span>
                  </p>
                )}
                {order.referencePhoto?.note && (
                  <p className="text-[12px] text-on-surface-variant">
                    {order.referencePhoto.note}
                  </p>
                )}
              </div>
            </div>
          )}
          <p className="text-[12px] text-on-tertiary-container font-bold pt-1 border-t border-outline-variant">
            {isHi
              ? 'पोर्टेबल इलेक्ट्रिक सिलाई मशीन व फुल किट साथ लाएंगी'
              : 'Includes portable electric sewing machine, threads & live fit trial'}
          </p>
        </div>

        {/* Tailor Assignment & Actions */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-1">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-full bg-secondary-container text-on-secondary-container flex items-center justify-center shrink-0">
              <Icon name="person" className="text-[22px]" filled />
            </div>
            <div>
              <p className="text-[14px] font-bold text-on-surface">{order.tailorName}</p>
              <p className="text-[12px] text-on-surface-variant">
                {order.tailorSpecialty} · {order.estimatedDelivery}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => {
                setContactOrder(order);
                setNoteSent(false);
                setTailorMessage('');
              }}
              className="min-h-[44px] px-4 py-2 rounded-full border border-outline bg-surface-container text-[13px] font-bold text-on-surface hover:border-primary inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
            >
              <Icon name="call" className="text-[16px] text-primary" />
              <span>{isHi ? 'लेडी दर्ज़ी से बात' : 'Contact Darzi'}</span>
            </button>

            {order.stage === 0 && (
              <>
                <button
                  type="button"
                  onClick={() => setRescheduleOrder(order)}
                  className="min-h-[44px] px-4 py-2 rounded-full border border-outline bg-surface-container text-[13px] font-bold text-on-surface hover:border-primary cursor-pointer whitespace-nowrap"
                >
                  {isHi ? 'समय बदलें' : 'Reschedule'}
                </button>
                <button
                  type="button"
                  onClick={() => onCancelOrder(order.id)}
                  className="min-h-[44px] px-4 py-2 rounded-full border border-error/40 text-error bg-surface-container text-[13px] font-bold hover:bg-primary-container cursor-pointer whitespace-nowrap"
                >
                  {isHi ? 'रद्द करें' : 'Cancel'}
                </button>
              </>
            )}

            {!isCompleted && (
              <button
                type="button"
                onClick={() => onAdvanceStage(order.id)}
                className="min-h-[44px] px-4 py-2 rounded-full bg-tertiary-container text-on-tertiary-container border border-tertiary text-[13px] font-bold inline-flex items-center gap-1 hover:opacity-90 cursor-pointer whitespace-nowrap"
              >
                <span>{isHi ? 'अगला चरण देखें' : 'Advance Stage'}</span>
                <Icon name="fast_forward" className="text-[16px]" />
              </button>
            )}
          </div>
        </div>
      </article>
    );
  };

  return (
    <div className="max-w-5xl mx-auto px-page-margin md:px-6 py-6 pb-28 md:pb-12 flex flex-col gap-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-[32px] leading-[38px] text-on-surface">
            {isHi ? 'आपकी होम सिलाई बुकिंग' : 'Your At-Home Tailoring Bookings'}
          </h1>
          <p className="text-[15px] text-on-surface-variant mt-0.5">
            {isHi
              ? 'लेडी दर्ज़ी का आगमन, मशीन सेटअप और लाइव सिलाई सेशन ट्रैक करें।'
              : 'Track your lady darzi’s arrival, machine setup, and live stitching session.'}
          </p>
        </div>

        <button
          type="button"
          onClick={onBookNew}
          className="min-h-[44px] px-5 py-2 rounded-full bg-primary text-on-primary text-[14px] font-bold inline-flex items-center gap-1.5 shadow-sm hover:opacity-95 cursor-pointer whitespace-nowrap"
        >
          <Icon name="add" className="text-[18px]" />
          <span>{isHi ? 'नया सेशन बुक करें' : 'New Session'}</span>
        </button>
      </div>

      {justBookedOrderId && (
        <div
          role="status"
          className="rounded-3xl bg-tertiary-container text-on-tertiary-container border border-tertiary p-4 sm:p-5 flex items-center justify-between gap-3"
        >
          <div className="flex items-center gap-3">
            <Icon name="verified" className="text-[28px] text-tertiary shrink-0" filled />
            <div>
              <p className="font-bold text-[16px]">
                {isHi
                  ? `बधाई हो! आपका होम सिलाई सेशन (#${justBookedOrderId}) बुक हो गया है।`
                  : `At-Home Stitching Confirmed! Booking #${justBookedOrderId}`}
              </p>
              <p className="text-[13px] opacity-90">
                {isHi
                  ? 'हमारी लेडी दर्ज़ी अपनी पोर्टेबल मशीन व किट लेकर चुने समय पर पहुंचेंगी।'
                  : 'Your lady darzi will arrive on time with her portable sewing machine & full kit.'}
              </p>
            </div>
          </div>
          <button
            type="button"
            aria-label="Dismiss confirmation"
            onClick={onDismissBanner}
            className="min-h-[40px] min-w-[40px] rounded-full hover:bg-surface/40 inline-flex items-center justify-center cursor-pointer"
          >
            <Icon name="close" className="text-[20px]" />
          </button>
        </div>
      )}

      {orders.length === 0 ? (
        <div className="bg-surface-container rounded-3xl border border-outline-variant p-10 text-center flex flex-col items-center gap-3">
          <Icon name="inventory_2" className="text-[44px] text-primary" />
          <h2 className="text-[20px] font-bold text-on-surface">
            {isHi ? 'अभी कोई ऑर्डर नहीं है' : 'No tailoring orders yet'}
          </h2>
          <p className="text-[15px] text-on-surface-variant max-w-md">
            {isHi
              ? 'अपने पहले ब्लाउज़, कुर्ते या ऑल्टरेशन के लिए मुफ़्त होम विज़िट बुक करें।'
              : 'Book your first free doorstep tailor visit for blouses, kurtas, or alterations.'}
          </p>
          <button
            type="button"
            onClick={onBookNew}
            className="min-h-[48px] px-6 py-3 rounded-full bg-primary text-on-primary font-bold text-[15px] mt-1 cursor-pointer"
          >
            {isHi ? 'विज़िट बुक करें' : 'Book First Visit'}
          </button>
        </div>
      ) : (
        <div className="flex flex-col gap-8">
          {activeOrders.length > 0 && (
            <section className="flex flex-col gap-4">
              <h2 className="text-[16px] font-bold text-on-surface-variant">
                {isHi
                  ? `सक्रिय ऑर्डर (${activeOrders.length})`
                  : `Active Orders (${activeOrders.length})`}
              </h2>
              <div className="flex flex-col gap-5">{activeOrders.map(renderOrderCard)}</div>
            </section>
          )}

          {pastOrders.length > 0 && (
            <section className="flex flex-col gap-4">
              <h2 className="text-[16px] font-bold text-on-surface-variant">
                {isHi
                  ? `पूरे हुए ऑर्डर (${pastOrders.length})`
                  : `Completed Orders (${pastOrders.length})`}
              </h2>
              <div className="flex flex-col gap-5">{pastOrders.map(renderOrderCard)}</div>
            </section>
          )}
        </div>
      )}

      {/* Contact Tailor Modal */}
      {contactOrder && (
        <div className="fixed inset-0 z-50 bg-on-surface/50 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4">
          <div className="bg-surface-container rounded-t-3xl sm:rounded-3xl border border-outline-variant shadow-xl max-w-md w-full max-h-[90dvh] overflow-y-auto p-5 sm:p-6 pb-safe flex flex-col gap-4">
            <div className="flex items-start justify-between gap-2">
              <div>
                <h3 className="font-display text-[26px] text-on-surface">
                  {contactOrder.tailorName}
                </h3>
                <p className="text-[13px] text-on-surface-variant">
                  {contactOrder.tailorSpecialty}
                </p>
              </div>
              <button
                type="button"
                aria-label="Close modal"
                onClick={() => setContactOrder(null)}
                className="min-h-[44px] min-w-[44px] rounded-full bg-surface-variant inline-flex items-center justify-center cursor-pointer shrink-0"
              >
                <Icon name="close" className="text-[20px]" />
              </button>
            </div>

            <div className="rounded-2xl bg-secondary-container/60 p-4 flex items-center justify-between gap-2">
              <div>
                <span className="text-[12px] text-on-secondary-container block">
                  {isHi ? 'सीधा फोन नंबर' : 'Direct Tailor Number'}
                </span>
                <span className="font-mono text-[16px] sm:text-[18px] font-bold text-on-surface tabular-nums">
                  {contactOrder.tailorPhone}
                </span>
              </div>
              <a
                href={`tel:${contactOrder.tailorPhone.replace(/\s+/g, '')}`}
                className="min-h-[44px] px-4 py-2 rounded-full bg-primary text-on-primary text-[14px] font-bold inline-flex items-center gap-1.5 shrink-0"
              >
                <Icon name="call" className="text-[18px]" />
                <span>{isHi ? 'कॉल करें' : 'Call'}</span>
              </a>
            </div>

            {noteSent ? (
              <div className="rounded-2xl bg-tertiary-container text-on-tertiary-container p-4 text-[14px] font-bold flex items-center gap-2">
                <Icon name="check_circle" className="text-[20px]" filled />
                <span>
                  {isHi
                    ? 'आपका संदेश दर्ज़ी जी को भेज दिया गया है।'
                    : 'Message sent to your assigned darzi.'}
                </span>
              </div>
            ) : (
              <div className="flex flex-col gap-2">
                <label className="text-[14px] font-bold text-on-surface">
                  {isHi ? 'त्वरित संदेश भेजें' : 'Send a Quick Note'}
                </label>
                <textarea
                  rows={2}
                  value={tailorMessage}
                  onChange={(e) => setTailorMessage(e.target.value)}
                  placeholder={
                    isHi
                      ? 'जैसे: कृपया पहुँचने से 10 मिनट पहले कॉल करें'
                      : 'e.g., Please ring the bell for 2nd floor, or bring matching piping'
                  }
                  className="w-full rounded-2xl border border-outline bg-surface-container-low p-3 text-[16px] focus:border-primary focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() => {
                    if (tailorMessage.trim()) setNoteSent(true);
                  }}
                  className="min-h-[48px] w-full rounded-full bg-on-surface text-surface font-bold text-[15px] cursor-pointer"
                >
                  {isHi ? 'संदेश भेजें' : 'Send Note'}
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Reschedule Modal */}
      {rescheduleOrder && (
        <div className="fixed inset-0 z-50 bg-on-surface/50 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4">
          <div className="bg-surface-container rounded-t-3xl sm:rounded-3xl border border-outline-variant shadow-xl max-w-md w-full max-h-[90dvh] overflow-y-auto p-5 sm:p-6 pb-safe flex flex-col gap-4">
            <div className="flex items-center justify-between">
              <h3 className="font-display text-[26px] text-on-surface">
                {isHi ? 'विज़िट का समय बदलें' : 'Reschedule Session'}
              </h3>
              <button
                type="button"
                aria-label="Close modal"
                onClick={() => setRescheduleOrder(null)}
                className="min-h-[44px] min-w-[44px] rounded-full bg-surface-variant inline-flex items-center justify-center cursor-pointer"
              >
                <Icon name="close" className="text-[20px]" />
              </button>
            </div>

            <label className="flex flex-col gap-1.5">
              <span className="text-[14px] font-bold text-on-surface">
                {isHi ? 'नई तारीख' : 'New Day'}
              </span>
              <select
                value={newDate}
                onChange={(e) => setNewDate(e.target.value)}
                className="min-h-[48px] rounded-2xl border border-outline bg-surface-container px-4 text-[16px]"
              >
                <option value="Tomorrow">Tomorrow (28 Nov)</option>
                <option value="Sat, 29 Nov">Sat, 29 Nov</option>
                <option value="Sun, 30 Nov">Sun, 30 Nov</option>
              </select>
            </label>

            <label className="flex flex-col gap-1.5">
              <span className="text-[14px] font-bold text-on-surface">
                {isHi ? 'नया समय' : 'New Slot'}
              </span>
              <select
                value={newSlot}
                onChange={(e) => setNewSlot(e.target.value)}
                className="min-h-[48px] rounded-2xl border border-outline bg-surface-container px-4 text-[16px]"
              >
                <option value="Morning (10 AM – 1 PM)">Morning (10 AM – 1 PM)</option>
                <option value="Afternoon (2 PM – 5 PM)">Afternoon (2 PM – 5 PM)</option>
                <option value="Evening (5 PM – 8 PM)">Evening (5 PM – 8 PM)</option>
              </select>
            </label>

            <button
              type="button"
              onClick={() => {
                onRescheduleOrder(rescheduleOrder.id, newDate, newSlot);
                setRescheduleOrder(null);
              }}
              className="min-h-[52px] w-full rounded-full bg-primary text-on-primary font-bold text-[16px] cursor-pointer"
            >
              {isHi ? 'नया समय सेव करें' : 'Save New Slot'}
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
