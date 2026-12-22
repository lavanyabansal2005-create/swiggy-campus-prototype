import {
  AlertTriangle,
  ArrowLeft,
  Award,
  CheckCircle2,
  Clock,
  MapPin,
  Minus,
  Plus,
  Sparkles,
  Store,
  Truck,
  UserPlus,
  Users,
} from 'lucide-react';
import { useState } from 'react';
import { PICKUP_SLOTS, SPLIT_PEERS } from '../data/fixtures';
import {
  calculateBill,
  formatCountdown,
  formatRupees,
  getCartEntryAddonPaise,
  getPoolParticipantCount,
  isPoolThresholdMet,
  REWARD_REDEEM_THRESHOLD,
  REWARD_REDEEM_VALUE_PAISE,
  splitAmountEvenly,
  STANDARD_DELIVERY_PAISE,
} from '../domain/pricing';
import type {
  CampusStudentContext,
  CartItem,
  DemoScenario,
  FulfillmentMode,
  HostelPool,
  Vendor,
} from '../types/campus';
import { FssaiMark } from './SwiggyPrimitives';
import { UnfilledPoolChoice } from './UnfilledPoolChoice';

// Campus Split is a Phase 2 idea in the case: launch pools are "order together, pay alone".
const SHOW_SPLIT_BILL: boolean = false;

interface CartCheckoutViewProps {
  vendor: Vendor | null;
  cart: CartItem[];
  student: CampusStudentContext;
  scenario: DemoScenario;
  fulfillment: FulfillmentMode;
  pool: HostelPool | null;
  rewardBalance: number;
  redeemRewards: boolean;
  pickupSlot: string;
  onBack: () => void;
  onSelectFulfillment: (mode: FulfillmentMode) => void;
  onSelectPickupSlot: (slot: string) => void;
  onToggleRedeemRewards: () => void;
  onIncrementKey: (key: string) => void;
  onDecrementKey: (key: string) => void;
  onClearCart: () => void;
  onSimulatePoolFill: (poolId: string) => void;
  onPlaceSimulatedOrder: (splitSummary?: { participants: Array<{ name: string; sharePaise: number; paid: boolean }> }) => void;
}

export function CartCheckoutView({
  vendor,
  cart,
  student,
  scenario,
  fulfillment,
  pool,
  rewardBalance,
  redeemRewards,
  pickupSlot,
  onBack,
  onSelectFulfillment,
  onSelectPickupSlot,
  onToggleRedeemRewards,
  onIncrementKey,
  onDecrementKey,
  onClearCart,
  onSimulatePoolFill,
  onPlaceSimulatedOrder,
}: CartCheckoutViewProps) {
  const [splitEnabled, setSplitEnabled] = useState(false);
  const [splitCount, setSplitCount] = useState(2);
  const [peerAccepted, setPeerAccepted] = useState<Record<string, boolean>>({
    'peer-you': true,
    'peer-riya': true,
    'peer-kabir': false,
    'peer-dev': false,
  });

  const festInvalidated = Boolean(vendor?.isFestVendor && scenario !== 'fest');

  const bill = calculateBill({
    items: cart,
    fulfillment,
    pool,
    redeemRewards,
    rewardBalance,
    hasFreeDeliveryPromo: Boolean(vendor?.hasOneFreeDelivery),
  });

  const poolCount = pool ? getPoolParticipantCount(pool) : 0;
  const poolRemaining = pool ? Math.max(0, pool.targetParticipants - poolCount) : 0;
  const poolExpired = fulfillment === 'pool' && pool?.status === 'expired';
  const poolPending = fulfillment === 'pool' && pool && !bill.poolThresholdMet && !poolExpired;

  const activeSplitPeers = SPLIT_PEERS.slice(0, splitCount);
  const splitShares = splitAmountEvenly(bill.totalPaise, activeSplitPeers.length);

  if (cart.length === 0 || !vendor) {
    return (
      <div style={{ minHeight: '100%' }}>
        <header className="page-top-bar">
          <button type="button" className="icon-circle-btn" onClick={onBack} aria-label="Back">
            <ArrowLeft size={18} />
          </button>
          <h1 style={{ margin: 0, fontSize: 17, fontWeight: 800 }}>Your Cart</h1>
        </header>
        <div className="grouped-card" style={{ textAlign: 'center', padding: '28px 18px' }}>
          <h2 style={{ margin: '0 0 6px', fontSize: 17, fontWeight: 800 }}>Your cart is empty</h2>
          <p style={{ margin: '0 0 16px', fontSize: 13, color: 'var(--ink-secondary)' }}>
            Add dishes from a Campus eatery, Hostel Pool or 99 Store to see student savings and checkout.
          </p>
          <button type="button" className="primary-cta-btn orange" onClick={onBack}>
            Browse eateries
          </button>
        </div>
      </div>
    );
  }

  return (
    <div style={{ paddingBottom: 124 }}>
      <header className="page-top-bar">
        <button type="button" className="icon-circle-btn" onClick={onBack} aria-label="Go back">
          <ArrowLeft size={18} />
        </button>
        <div style={{ minWidth: 0, flex: 1 }}>
          <h1 style={{ margin: 0, fontSize: 16.5, fontWeight: 800, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
            {vendor.name}
          </h1>
          <div style={{ fontSize: 12, color: 'var(--ink-secondary)' }}>
            {fulfillment === 'pickup'
              ? `Collect at ${vendor.pickupCounter ?? vendor.locality}`
              : `${student.hostelZone} · ${student.dropPoint}`}
          </div>
        </div>
      </header>

      {/* Fest Stall Availability Guard */}
      {festInvalidated && (
        <div
          role="alert"
          className="grouped-card"
          style={{ borderColor: '#f5b8b8', background: '#fff5f5', color: '#8f1d1d' }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontWeight: 800, fontSize: 14 }}>
            <AlertTriangle size={18} aria-hidden="true" />
            <span>Fest stall closed — Fest Mode is off</span>
          </div>
          <p style={{ margin: '6px 0 10px', fontSize: 12.5, lineHeight: 1.45 }}>
            {vendor.name} only takes orders during an active Campus Fest window. Clear this cart to browse regular campus eateries.
          </p>
          <button type="button" className="secondary-cta-btn" onClick={onClearCart}>
            Clear unavailable stall cart
          </button>
        </div>
      )}

      {/* Savings Banner */}
      {bill.totalDisplayedSavingsPaise > 0 && (
        <div className="savings-banner" role="status">
          <Sparkles size={16} aria-hidden="true" style={{ flexShrink: 0 }} />
          <span className="tabular">
            {formatRupees(bill.totalDisplayedSavingsPaise)} saved on this order
            {bill.poolFreeDeliverySavingPaise > 0 ? ' (includes free Hostel Pool delivery)' : ''}
          </span>
        </div>
      )}

      {/* Fulfillment Choice Card */}
      <section className="grouped-card" aria-label="Fulfillment options">
        <div style={{ fontSize: 13.5, fontWeight: 800, marginBottom: 10 }}>How would you like to receive this?</div>
        <div className="fulfillment-bar" style={{ margin: 0 }}>
          {vendor.supportsPool && pool && (
            <button
              type="button"
              className="fulfillment-opt"
              aria-pressed={fulfillment === 'pool'}
              onClick={() => onSelectFulfillment('pool')}
            >
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                <Users size={12} aria-hidden="true" />
                Hostel Pool
              </span>
              <span className="fulfillment-opt-sub tabular">
                {pool.status === 'expired' ? 'Closed' : isPoolThresholdMet(pool) ? 'Free delivery' : `Free at ${pool.targetParticipants}/${pool.targetParticipants}`}
              </span>
            </button>
          )}
          {vendor.supportsPickup && (
            <button
              type="button"
              className="fulfillment-opt"
              aria-pressed={fulfillment === 'pickup'}
              onClick={() => onSelectFulfillment('pickup')}
            >
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                <Store size={12} aria-hidden="true" />
                Pickup
              </span>
              <span className="fulfillment-opt-sub">₹0 · {vendor.pickupMins}</span>
            </button>
          )}
          {!vendor.isFestVendor && (
            <button
              type="button"
              className="fulfillment-opt"
              aria-pressed={fulfillment === 'delivery'}
              onClick={() => onSelectFulfillment('delivery')}
            >
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                <Truck size={12} aria-hidden="true" />
                Hostel gate
              </span>
              <span className="fulfillment-opt-sub" style={{ color: 'var(--ink-secondary)' }}>
                {vendor.etaMins}
              </span>
            </button>
          )}
        </div>

        {/* Hostel Pool Status Card (delivery is free only at 3/3) */}
        {fulfillment === 'pool' && pool && (
          <div
            style={{
              marginTop: 12,
              padding: 12,
              borderRadius: 12,
              background: bill.poolThresholdMet ? 'var(--rating-mint-bg)' : 'var(--brand-orange-tint)',
              border: `1px solid ${bill.poolThresholdMet ? '#a8e3c3' : 'var(--brand-orange-border)'}`,
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
              <span
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 5,
                  fontSize: 11.5,
                  fontWeight: 800,
                  color: bill.poolThresholdMet ? 'var(--rating-mint-text)' : 'var(--brand-orange-dark)',
                  background: '#ffffff',
                  border: `1px solid ${bill.poolThresholdMet ? '#b5e8cb' : 'var(--brand-orange-border)'}`,
                  padding: '2px 8px',
                  borderRadius: 999,
                }}
              >
                {bill.poolThresholdMet ? <CheckCircle2 size={12} aria-hidden="true" /> : <Users size={12} aria-hidden="true" />}
                {bill.poolThresholdMet ? 'Free delivery unlocked' : poolExpired ? 'Pool closed' : `Free delivery at ${pool.targetParticipants}/${pool.targetParticipants}`}
              </span>
              <span className="pool-timer-badge" style={{ fontSize: 11 }}>
                <Clock size={11} aria-hidden="true" />
                {poolExpired ? '00:00' : formatCountdown(pool.cutoffSecondsRemaining)}
              </span>
            </div>

            <div style={{ marginTop: 8, fontSize: 13, fontWeight: 800, color: 'var(--ink-primary)' }}>
              {bill.poolThresholdMet
                ? '3/3 Hostel Pool complete — delivery is free'
                : poolExpired
                  ? `Pool closed with ${poolCount} of ${pool.targetParticipants}`
                  : `${poolCount}/${pool.targetParticipants} joined · ${poolRemaining} more ${poolRemaining === 1 ? 'person' : 'people'} needed for free delivery`}
            </div>

            <div className="pool-progress-track" style={{ marginTop: 7 }}>
              <div
                className={`pool-progress-fill${bill.poolThresholdMet ? ' met' : ''}`}
                style={{ width: `${Math.min(100, Math.round((poolCount / pool.targetParticipants) * 100))}%` }}
              />
            </div>

            {bill.poolThresholdMet && (
              <p style={{ margin: '7px 0 0', fontSize: 12, color: 'var(--rating-mint-text)', fontWeight: 600 }}>
                You pay only for your own order. Shared handoff at the hostel gate.
              </p>
            )}

            {poolPending && (
              <div style={{ marginTop: 8 }}>
                <p style={{ margin: '0 0 8px', fontSize: 12, color: 'var(--ink-secondary)', lineHeight: 1.4 }}>
                  You are not charged until the pool closes. If fewer than {pool.targetParticipants} join, you choose: pay the normal{' '}
                  <strong>{formatRupees(STANDARD_DELIVERY_PAISE)}</strong> fee or <strong>cancel for free</strong>.
                </p>
                <button
                  type="button"
                  className="secondary-cta-btn"
                  style={{ width: '100%', minHeight: 40, fontSize: 12.5, padding: '0 12px', borderColor: 'var(--brand-orange-border)', color: 'var(--brand-orange-dark)', whiteSpace: 'nowrap' }}
                  onClick={() => onSimulatePoolFill(pool.id)}
                >
                  <UserPlus size={14} aria-hidden="true" />
                  <span>Invite {poolRemaining} {poolRemaining === 1 ? 'hostelmate' : 'hostelmates'} · Get free delivery</span>
                </button>
              </div>
            )}

            {poolExpired && (
              <UnfilledPoolChoice
                onPayNormalFee={() => onSelectFulfillment('delivery')}
                onCancelFree={onClearCart}
              />
            )}
          </div>
        )}

        {/* Pickup Slot Selector */}
        {fulfillment === 'pickup' && (
          <div style={{ marginTop: 12 }}>
            <label htmlFor="pickup-slot-select" style={{ display: 'block', fontSize: 12, fontWeight: 700, color: 'var(--ink-secondary)', marginBottom: 6 }}>
              Collection window · {vendor.pickupCounter ?? vendor.locality}
            </label>
            <select
              id="pickup-slot-select"
              value={pickupSlot}
              onChange={e => onSelectPickupSlot(e.target.value)}
              style={{
                width: '100%',
                minHeight: 44,
                padding: '8px 12px',
                borderRadius: 10,
                border: '1px solid var(--border-control)',
                background: '#ffffff',
                fontSize: 14,
                fontWeight: 600,
              }}
            >
              {PICKUP_SLOTS.map(slot => (
                <option key={slot} value={slot}>
                  {slot}
                </option>
              ))}
            </select>
          </div>
        )}

        {/* Hostel Gate Handoff Instructions */}
        {fulfillment === 'delivery' && (
          <div style={{ marginTop: 10, display: 'flex', alignItems: 'flex-start', gap: 8, fontSize: 12, color: 'var(--ink-secondary)' }}>
            <MapPin size={15} color="#C93E00" style={{ flexShrink: 0, marginTop: 1 }} aria-hidden="true" />
            <span>
              Delivery partner hands off at the <strong>hostel gate</strong> for {student.hostelZone}.
            </span>
          </div>
        )}
      </section>

      {/* Review Items Card */}
      <section className="grouped-card" aria-label="Review items">
        <div style={{ fontSize: 13.5, fontWeight: 800, marginBottom: 8 }}>Review Items ({bill.itemCount})</div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          {cart.map(entry => {
            const addon = getCartEntryAddonPaise(entry);
            const unitPaise = entry.item.pricePaise + addon;
            const listUnitPaise = entry.item.listPricePaise + addon;
            const customLabel =
              entry.selectedCustomizations && entry.selectedCustomizations.length > 0
                ? entry.selectedCustomizations.map(c => c.label).join(', ')
                : entry.customization?.label;

            return (
              <div key={entry.key} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 10 }}>
                <div style={{ display: 'flex', alignItems: 'flex-start', gap: 8, minWidth: 0, flex: 1 }}>
                  <FssaiMark diet={entry.item.diet} />
                  <div style={{ minWidth: 0 }}>
                    <div style={{ fontSize: 13.5, fontWeight: 700, color: 'var(--ink-primary)' }}>{entry.item.name}</div>
                    {customLabel && (
                      <div style={{ fontSize: 11.5, color: 'var(--ink-secondary)', marginTop: 2 }}>{customLabel}</div>
                    )}
                  </div>
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexShrink: 0 }}>
                  <div className="swiggy-stepper" role="group" aria-label={`Quantity for ${entry.item.name}`}>
                    <button
                      type="button"
                      className="stepper-op"
                      onClick={() => onDecrementKey(entry.key)}
                      aria-label={`Remove one ${entry.item.name}`}
                    >
                      <Minus size={14} strokeWidth={2.75} aria-hidden="true" />
                    </button>
                    <span className="stepper-qty">{entry.quantity}</span>
                    <button
                      type="button"
                      className="stepper-op"
                      onClick={() => onIncrementKey(entry.key)}
                      aria-label={`Add one ${entry.item.name}`}
                    >
                      <Plus size={14} strokeWidth={2.75} aria-hidden="true" />
                    </button>
                  </div>
                  <div style={{ textAlign: 'right', minWidth: 48 }}>
                    {listUnitPaise > unitPaise && (
                      <div className="price-strike" style={{ fontSize: 11 }}>
                        {formatRupees(listUnitPaise * entry.quantity)}
                      </div>
                    )}
                    <div className="tabular" style={{ fontSize: 13.5, fontWeight: 800 }}>
                      {formatRupees(unitPaise * entry.quantity)}
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Campus Rewards Redemption Card */}
      <section className="grouped-card" aria-label="Campus Rewards redemption">
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 10 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 9 }}>
            <Award size={19} color="#C93E00" aria-hidden="true" />
            <div>
              <div style={{ fontSize: 13.5, fontWeight: 800 }}>Campus Rewards ({rewardBalance} pts)</div>
              <div style={{ fontSize: 12, color: 'var(--ink-secondary)' }}>
                {rewardBalance >= REWARD_REDEEM_THRESHOLD
                  ? `Redeem ${REWARD_REDEEM_THRESHOLD} pts for ${formatRupees(REWARD_REDEEM_VALUE_PAISE)} off`
                  : `Need ${REWARD_REDEEM_THRESHOLD - rewardBalance} more pts to redeem ₹10`}
              </div>
            </div>
          </div>
          <button
            type="button"
            className="filter-chip"
            disabled={rewardBalance < REWARD_REDEEM_THRESHOLD}
            aria-pressed={redeemRewards && rewardBalance >= REWARD_REDEEM_THRESHOLD}
            onClick={onToggleRedeemRewards}
          >
            {redeemRewards && rewardBalance >= REWARD_REDEEM_THRESHOLD ? 'Applied' : 'Apply'}
          </button>
        </div>
      </section>

      {/* Split Bill Card */}
      {SHOW_SPLIT_BILL && <section className="grouped-card" aria-label="Split bill with campus friends">
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 10 }}>
          <div>
            <div style={{ fontSize: 13.5, fontWeight: 800 }}>Split Bill with Friends</div>
            <div style={{ fontSize: 12, color: 'var(--ink-secondary)' }}>
              Divide this order evenly with hostelmates
            </div>
          </div>
          <button
            type="button"
            className="filter-chip"
            aria-pressed={splitEnabled}
            onClick={() => setSplitEnabled(v => !v)}
          >
            {splitEnabled ? 'On' : 'Split bill'}
          </button>
        </div>

        {splitEnabled && (
          <div style={{ marginTop: 12, borderTop: '1px solid var(--border-hairline)', paddingTop: 10 }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 10 }}>
              <span style={{ fontSize: 12, fontWeight: 700, color: 'var(--ink-secondary)' }}>Participants</span>
              <div style={{ display: 'flex', gap: 6 }}>
                {[2, 3, 4].map(n => (
                  <button
                    key={n}
                    type="button"
                    className="filter-chip"
                    style={{ minHeight: 32, padding: '0 10px' }}
                    aria-pressed={splitCount === n}
                    onClick={() => setSplitCount(n)}
                  >
                    {n} friends
                  </button>
                ))}
              </div>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              {activeSplitPeers.map((peer, idx) => {
                const paid = Boolean(peerAccepted[peer.id]);
                return (
                  <div
                    key={peer.id}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      padding: '8px 10px',
                      borderRadius: 10,
                      background: 'var(--surface-subtle)',
                    }}
                  >
                    <span style={{ fontSize: 13, fontWeight: 700 }}>{peer.name}</span>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                      <span className="tabular" style={{ fontSize: 13, fontWeight: 800 }}>
                        {formatRupees(splitShares[idx])}
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          setPeerAccepted(prev => ({
                            ...prev,
                            [peer.id]: !prev[peer.id],
                          }))
                        }
                        style={{
                          border: 0,
                          borderRadius: 999,
                          padding: '3px 9px',
                          fontSize: 11,
                          fontWeight: 700,
                          background: paid ? 'var(--rating-mint-bg)' : '#ffffff',
                          color: paid ? 'var(--rating-mint-text)' : 'var(--ink-secondary)',
                        }}
                      >
                        {paid ? 'Accepted' : 'Pending'}
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
            <div style={{ fontSize: 11.5, color: 'var(--ink-secondary)', marginTop: 8 }}>
              Total split: <strong className="tabular">{formatRupees(splitShares.reduce((a, b) => a + b, 0))}</strong>
            </div>
          </div>
        )}
      </section>}

      {/* Bill Details */}
      <section className="grouped-card" aria-label="Bill details">
        <div style={{ fontSize: 13.5, fontWeight: 800, marginBottom: 6 }}>Bill Details</div>
        <div className="bill-row">
          <span>Item Total (Student price)</span>
          <span className="tabular" style={{ fontWeight: 700, color: 'var(--ink-primary)' }}>
            {bill.itemDealSavingsPaise > 0 && (
              <span className="price-strike" style={{ marginRight: 6 }}>
                {formatRupees(bill.listSubtotalPaise)}
              </span>
            )}
            {formatRupees(bill.subtotalPaise)}
          </span>
        </div>
        {bill.itemDealSavingsPaise > 0 && (
          <div className="bill-row" style={{ color: 'var(--rating-mint-text)', fontWeight: 600 }}>
            <span>Item deal savings</span>
            <span className="tabular">−{formatRupees(bill.itemDealSavingsPaise)}</span>
          </div>
        )}
        <div className="bill-row">
          <span>
            {fulfillment === 'pickup'
              ? 'Pickup fee'
              : fulfillment === 'pool'
                ? 'Hostel Pool delivery'
                : 'Hostel gate delivery fee'}
          </span>
          <span className="tabular" style={{ fontWeight: 700, color: bill.deliveryFeePaise === 0 ? 'var(--rating-mint-text)' : 'var(--ink-primary)' }}>
            {bill.deliveryFeePaise === 0 ? (
              <>
                <span className="price-strike" style={{ marginRight: 6 }}>
                  {formatRupees(STANDARD_DELIVERY_PAISE)}
                </span>
                FREE
              </>
            ) : (
              formatRupees(bill.deliveryFeePaise)
            )}
          </span>
        </div>

        {fulfillment === 'pool' && pool && bill.potentialPoolSavingPaise > 0 && (
          <div className="bill-row" style={{ color: 'var(--brand-orange-dark)', fontWeight: 600 }}>
            <span>If {pool.targetParticipants} join ({poolCount}/{pool.targetParticipants} so far)</span>
            <span className="tabular">
              −{formatRupees(bill.potentialPoolSavingPaise)}
            </span>
          </div>
        )}

        <div className="bill-row">
          <span>Platform &amp; packaging fee</span>
          <span className="tabular">{formatRupees(bill.platformFeePaise)}</span>
        </div>
        {bill.rewardDiscountPaise > 0 && (
          <div className="bill-row" style={{ color: 'var(--rating-mint-text)', fontWeight: 700 }}>
            <span>Campus Rewards (100 pts)</span>
            <span className="tabular">−{formatRupees(bill.rewardDiscountPaise)}</span>
          </div>
        )}
        <div className="bill-row total">
          <span>To Pay</span>
          <span className="tabular">{formatRupees(bill.totalPaise)}</span>
        </div>
      </section>

      {/* Sticky Bottom Checkout CTA */}
      <div className="sticky-checkout-footer">
        <div>
          <div className="tabular" style={{ fontSize: 17, fontWeight: 800, color: 'var(--ink-primary)' }}>
            {formatRupees(bill.totalPaise)}
          </div>
          <div style={{ fontSize: 11.5, color: 'var(--ink-secondary)', fontWeight: 600, whiteSpace: 'nowrap' }}>
            {poolPending ? `${formatRupees(bill.totalPaise - bill.potentialPoolSavingPaise)} if ${pool.targetParticipants} join` : 'Total to pay'}
          </div>
        </div>
        <button
          type="button"
          className="primary-cta-btn"
          style={{ whiteSpace: 'nowrap' }}
          disabled={festInvalidated || poolExpired}
          onClick={() =>
            onPlaceSimulatedOrder(
              splitEnabled
                ? {
                    participants: activeSplitPeers.map((p, idx) => ({
                      name: p.name,
                      sharePaise: splitShares[idx],
                      paid: Boolean(peerAccepted[p.id]),
                    })),
                  }
                : undefined,
            )
          }
        >
          <CheckCircle2 size={17} aria-hidden="true" />
          <span>Place order</span>
        </button>
      </div>
    </div>
  );
}
