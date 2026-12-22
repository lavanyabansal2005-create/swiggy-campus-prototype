import { formatRupees, STANDARD_DELIVERY_PAISE } from '../domain/pricing';

/** Shown when a Hostel Pool closes short. A failed pool never becomes a full-fee order without consent. */
export function UnfilledPoolChoice({
  onPayNormalFee,
  onCancelFree,
}: {
  onPayNormalFee: () => void;
  onCancelFree: () => void;
}) {
  return (
    <div role="group" aria-label="Pool did not fill, choose what to do" style={{ marginTop: 8 }}>
      <p style={{ margin: '0 0 10px', fontSize: 12.5, color: 'var(--ink-secondary)', lineHeight: 1.4 }}>
        Not enough hostelmates joined in time, so delivery isn’t free. You haven’t been charged. What would you like to do?
      </p>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
        <button type="button" className="primary-cta-btn orange" style={{ width: '100%' }} onClick={onPayNormalFee}>
          Pay normal {formatRupees(STANDARD_DELIVERY_PAISE)} delivery fee
        </button>
        <button type="button" className="secondary-cta-btn" style={{ width: '100%' }} onClick={onCancelFree}>
          Cancel for free
        </button>
      </div>
    </div>
  );
}
