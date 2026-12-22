import { describe, expect, it } from 'vitest';
import { INITIAL_HOSTEL_POOLS, VENDORS } from '../src/data/fixtures';
import {
  addSyntheticPeerToPool,
  advancePoolClock,
  calculateBill,
  formatCountdown,
  formatRupees,
  getPoolParticipantCount,
  isPoolThresholdMet,
  joinPoolOnce,
  splitAmountEvenly,
} from '../src/domain/pricing';

describe('Campus integer-paise pricing & Hostel Pool (₹20 fee, free only at 3/3)', () => {
  const pizzaVendor = VENDORS.find(v => v.id === 'block-pizza')!;
  const margherita = pizzaVendor.items.find(i => i.id === 'bp-margherita')!;
  const initialPool = INITIAL_HOSTEL_POOLS[0];
  const billFor = (overrides: Partial<Parameters<typeof calculateBill>[0]> = {}) =>
    calculateBill({
      items: [{ key: 'bp-margherita::base', item: margherita, quantity: 1 }],
      fulfillment: 'pool',
      pool: initialPool,
      redeemRewards: false,
      rewardBalance: 100,
      ...overrides,
    });

  it('charges the ₹20 normal fee outside a pool (₹129 + ₹20 delivery + ₹10 fee = ₹159)', () => {
    const bill = billFor({ fulfillment: 'delivery' });
    expect(bill.subtotalPaise).toBe(12900);
    expect(bill.deliveryFeePaise).toBe(2000);
    expect(bill.platformFeePaise).toBe(1000);
    expect(formatRupees(bill.totalPaise)).toBe('₹159');
  });

  it('keeps the ₹20 fee at 2/3 and makes delivery free, with no other discount, at 3/3', () => {
    const joinedOnce = joinPoolOnce(initialPool);
    expect(getPoolParticipantCount(joinedOnce)).toBe(2);
    expect(joinedOnce.status).toBe('joined_pending');
    expect(getPoolParticipantCount(joinPoolOnce(joinedOnce))).toBe(2);

    const pending = billFor({ pool: joinedOnce });
    expect(pending.poolThresholdMet).toBe(false);
    expect(pending.deliveryFeePaise).toBe(2000);
    expect(pending.potentialPoolSavingPaise).toBe(2000);
    expect(pending.poolFreeDeliverySavingPaise).toBe(0);
    expect(pending.totalPaise).toBe(15900);

    const metPool = addSyntheticPeerToPool(joinedOnce, 1);
    expect(metPool.status).toBe('threshold_met');
    expect(isPoolThresholdMet(metPool)).toBe(true);

    const full = billFor({ pool: metPool });
    expect(full.deliveryFeePaise).toBe(0);
    expect(full.potentialPoolSavingPaise).toBe(0);
    expect(full.totalPaise).toBe(13900);
    expect(full.totalDisplayedSavingsPaise).toBe(4000); // ₹20 item deal + ₹20 delivery
  });

  it('never gives free delivery when the pool closes short', () => {
    expect(formatCountdown(500)).toBe('08:20');
    const expired = advancePoolClock(joinPoolOnce(initialPool), 600);
    expect(expired.status).toBe('expired');

    const bill = billFor({ pool: expired });
    expect(bill.deliveryFeePaise).toBe(2000);
    expect(bill.potentialPoolSavingPaise).toBe(0);
    expect(bill.totalPaise).toBe(15900);
  });

  it('never counts more students than the pool holds', () => {
    const filledByOthers = addSyntheticPeerToPool(initialPool, 3);
    expect(getPoolParticipantCount(joinPoolOnce(filledByOthers))).toBe(3);
  });

  it('stacks Campus Rewards (100 pts = ₹10) with free pool delivery', () => {
    const metPool = addSyntheticPeerToPool(joinPoolOnce(initialPool), 1);
    const redeemed = billFor({ pool: metPool, redeemRewards: true });
    expect(redeemed.rewardDiscountPaise).toBe(1000);
    expect(redeemed.totalPaise).toBe(12900);
  });

  it('splits totals deterministically across participants with zero paise loss', () => {
    const shares3 = splitAmountEvenly(10900, 3);
    expect(shares3.reduce((a, b) => a + b, 0)).toBe(10900);
    expect(shares3).toEqual([3634, 3633, 3633]);
  });
});
