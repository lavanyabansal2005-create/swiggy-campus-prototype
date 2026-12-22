import type { CartItem, FulfillmentMode, HostelPool, PoolStatus } from '../types/campus';

export const STANDARD_DELIVERY_PAISE = 2000; // ₹20 normal delivery fee, waived only when a pool reaches 3/3
export const PLATFORM_FEE_PAISE = 1000; // ₹10
export const REWARD_POINTS_PER_ORDER = 20;
export const REFERRAL_BONUS_POINTS = 50;
export const REWARD_REDEEM_THRESHOLD = 100;
export const REWARD_REDEEM_VALUE_PAISE = 1000; // 100 pts = ₹10

export interface BillBreakdown {
  itemCount: number;
  listSubtotalPaise: number;
  subtotalPaise: number;
  itemDealSavingsPaise: number;
  deliveryFeePaise: number;
  poolFreeDeliverySavingPaise: number;
  potentialPoolSavingPaise: number;
  pickupSavingPaise: number;
  platformFeePaise: number;
  rewardDiscountPaise: number;
  totalPaise: number;
  totalDisplayedSavingsPaise: number;
  poolThresholdMet: boolean;
}

export function formatRupees(paise: number): string {
  const safe = Math.max(0, Math.round(paise));
  if (safe % 100 === 0) {
    return `₹${(safe / 100).toLocaleString('en-IN')}`;
  }
  return `₹${(safe / 100).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}

export function formatCountdown(totalSeconds: number): string {
  const clamped = Math.max(0, Math.floor(totalSeconds));
  const mins = Math.floor(clamped / 60);
  const secs = clamped % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export function getPoolParticipantCount(pool: HostelPool): number {
  return Math.min(pool.targetParticipants, pool.baseParticipants + (pool.userJoined ? 1 : 0));
}

export function isPoolThresholdMet(pool: HostelPool): boolean {
  return getPoolParticipantCount(pool) >= pool.targetParticipants && pool.status !== 'expired';
}

export function computePoolStatus(pool: HostelPool): PoolStatus {
  if (pool.status === 'completed' || pool.status === 'ready' || pool.status === 'preparing') {
    return pool.status;
  }
  const count = getPoolParticipantCount(pool);
  if (pool.cutoffSecondsRemaining <= 0) {
    return count >= pool.targetParticipants ? 'locked' : 'expired';
  }
  if (count >= pool.targetParticipants) {
    return 'threshold_met';
  }
  return pool.userJoined ? 'joined_pending' : 'open';
}

export function joinPoolOnce(pool: HostelPool): HostelPool {
  if (pool.userJoined || pool.status === 'expired' || pool.status === 'locked' || pool.status === 'completed') {
    return pool;
  }
  const updated: HostelPool = {
    ...pool,
    userJoined: true,
  };
  return { ...updated, status: computePoolStatus(updated) };
}

export function addSyntheticPeerToPool(pool: HostelPool, count = 1): HostelPool {
  if (pool.status === 'expired' || pool.status === 'completed') return pool;
  const maxPeers = Math.max(0, pool.targetParticipants - (pool.userJoined ? 1 : 0));
  const nextBase = Math.min(maxPeers, pool.baseParticipants + count);
  const nextHandles = [...pool.peerHandles];
  for (let i = pool.baseParticipants + 1; i <= nextBase; i += 1) {
    nextHandles.push(`Hostelmate #${i}`);
  }
  const updated: HostelPool = {
    ...pool,
    baseParticipants: nextBase,
    peerHandles: nextHandles,
  };
  return { ...updated, status: computePoolStatus(updated) };
}

export function advancePoolClock(pool: HostelPool, deltaSeconds: number): HostelPool {
  if (pool.status === 'completed' || pool.status === 'expired') return pool;
  const nextSeconds = Math.max(0, pool.cutoffSecondsRemaining - deltaSeconds);
  const updated: HostelPool = {
    ...pool,
    cutoffSecondsRemaining: nextSeconds,
  };
  return { ...updated, status: computePoolStatus(updated) };
}

export function getCartEntryAddonPaise(entry: CartItem): number {
  if (entry.selectedCustomizations && entry.selectedCustomizations.length > 0) {
    return entry.selectedCustomizations.reduce((sum, opt) => sum + opt.pricePaise, 0);
  }
  return entry.customization?.pricePaise ?? 0;
}

export function calculateBill(params: {
  items: CartItem[];
  fulfillment: FulfillmentMode;
  pool: HostelPool | null;
  redeemRewards: boolean;
  rewardBalance: number;
  hasFreeDeliveryPromo?: boolean;
}): BillBreakdown {
  const { items, fulfillment, pool, redeemRewards, rewardBalance, hasFreeDeliveryPromo } = params;
  let itemCount = 0;
  let listSubtotalPaise = 0;
  let subtotalPaise = 0;

  for (const entry of items) {
    const addon = getCartEntryAddonPaise(entry);
    itemCount += entry.quantity;
    listSubtotalPaise += (entry.item.listPricePaise + addon) * entry.quantity;
    subtotalPaise += (entry.item.pricePaise + addon) * entry.quantity;
  }

  const itemDealSavingsPaise = Math.max(0, listSubtotalPaise - subtotalPaise);
  const platformFeePaise = itemCount > 0 ? PLATFORM_FEE_PAISE : 0;

  let deliveryFeePaise = 0;
  let poolFreeDeliverySavingPaise = 0;
  let potentialPoolSavingPaise = 0;
  let pickupSavingPaise = 0;
  let poolThresholdMet = false;

  if (itemCount > 0) {
    if (fulfillment === 'pickup') {
      deliveryFeePaise = 0;
      pickupSavingPaise = STANDARD_DELIVERY_PAISE;
    } else if (fulfillment === 'pool' && pool) {
      // Delivery is free only once the pool is full (3/3). Until then the bill shows the normal fee.
      poolThresholdMet = isPoolThresholdMet(pool);
      if (poolThresholdMet) {
        poolFreeDeliverySavingPaise = STANDARD_DELIVERY_PAISE;
      } else {
        deliveryFeePaise = STANDARD_DELIVERY_PAISE;
        if (pool.status !== 'expired') potentialPoolSavingPaise = STANDARD_DELIVERY_PAISE;
      }
    } else {
      deliveryFeePaise = hasFreeDeliveryPromo && subtotalPaise >= 14900 ? 0 : STANDARD_DELIVERY_PAISE;
    }
  }

  const canRedeem = itemCount > 0 && redeemRewards && rewardBalance >= REWARD_REDEEM_THRESHOLD;
  const rewardDiscountPaise = canRedeem ? Math.min(REWARD_REDEEM_VALUE_PAISE, subtotalPaise) : 0;
  const totalPaise = Math.max(0, subtotalPaise - rewardDiscountPaise + deliveryFeePaise + platformFeePaise);

  const totalDisplayedSavingsPaise =
    itemDealSavingsPaise + poolFreeDeliverySavingPaise + pickupSavingPaise + rewardDiscountPaise;

  return {
    itemCount,
    listSubtotalPaise,
    subtotalPaise,
    itemDealSavingsPaise,
    deliveryFeePaise,
    poolFreeDeliverySavingPaise,
    potentialPoolSavingPaise,
    pickupSavingPaise,
    platformFeePaise,
    rewardDiscountPaise,
    totalPaise,
    totalDisplayedSavingsPaise,
    poolThresholdMet,
  };
}

export function splitAmountEvenly(totalPaise: number, participantCount: number): number[] {
  const safeCount = Math.max(1, Math.floor(participantCount));
  const safeTotal = Math.max(0, Math.round(totalPaise));
  const base = Math.floor(safeTotal / safeCount);
  const remainder = safeTotal - base * safeCount;
  return Array.from({ length: safeCount }, (_, idx) => base + (idx < remainder ? 1 : 0));
}
