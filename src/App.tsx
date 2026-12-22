import { ChevronRight, ShoppingBag } from 'lucide-react';
import { MotionConfig } from 'motion/react';
import { useEffect, useRef, useState } from 'react';
import { BottomNav } from './components/BottomNav';
import { CampusHomeView } from './components/CampusHomeView';
import {
  CampusRewardsSheet,
  CampusVerificationSheet,
  GlobalSearchView,
  HostelPoolDetailSheet,
  InstamartCampusSheet,
  LocationContextSheet,
  ReferFriendsModal,
  StudyTablesSheet,
} from './components/CampusSheetsAndViews';
import { CartCheckoutView } from './components/CartCheckoutView';
import { FoodHomeView } from './components/FoodHomeView';
import { OrderTrackingView } from './components/OrderTrackingView';
import { PresenterPanel } from './components/PresenterPanel';
import { VendorMenuView } from './components/VendorMenuView';
import {
  DEFAULT_STUDENT_CONTEXT,
  FRIEND_PICKS,
  getCampus,
  INITIAL_HOSTEL_POOLS,
  INITIAL_REWARD_ENTRIES,
  PICKUP_SLOTS,
  STUDY_CAFES,
  SYNTHETIC_REORDER_HISTORY,
  VENDORS,
} from './data/fixtures';
import {
  addSyntheticPeerToPool,
  advancePoolClock,
  calculateBill,
  formatRupees,
  getCartEntryAddonPaise,
  isPoolThresholdMet,
  joinPoolOnce,
  REFERRAL_BONUS_POINTS,
  REWARD_POINTS_PER_ORDER,
  REWARD_REDEEM_THRESHOLD,
} from './domain/pricing';
import { runSimulatedTool } from '../server/fixtures.mjs';
import type {
  BottomTab,
  CampusStudentContext,
  CartItem,
  CustomizationOption,
  DemoScenario,
  FulfillmentMode,
  HostelPool,
  MenuItem,
  OrderStatus,
  RewardEntry,
  SimulatedOrder,
  SimulatedToolResult,
  StudyBooking,
  Vendor,
} from './types/campus';

const STORAGE_KEY = 'swiggy-campus-v3';

type ScreenMode =
  | { kind: 'tabs' }
  | { kind: 'vendor'; vendorId: string }
  | { kind: 'search' }
  | { kind: 'cart' }
  | { kind: 'tracking'; orderId: string };

interface PersistedSlice {
  student: CampusStudentContext;
  scenario: DemoScenario;
  favorites: string[];
}

function loadInitialStudent(): { student: CampusStudentContext; scenario: DemoScenario; favorites: string[] } {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<PersistedSlice>;
      return {
        student: { ...DEFAULT_STUDENT_CONTEXT, ...(parsed.student ?? {}) },
        scenario: parsed.scenario === 'fest' || parsed.scenario === 'late-night' ? parsed.scenario : 'normal',
        favorites: Array.isArray(parsed.favorites) ? parsed.favorites : [],
      };
    }
  } catch {
    // Ignore storage errors in sandboxed contexts
  }
  return {
    student: DEFAULT_STUDENT_CONTEXT,
    scenario: 'normal',
    favorites: [],
  };
}

export function App() {
  const initial = loadInitialStudent();
  const [activeTab, setActiveTab] = useState<BottomTab>('food');
  const [screen, setScreen] = useState<ScreenMode>({ kind: 'tabs' });
  const [student, setStudent] = useState<CampusStudentContext>(initial.student);
  const [scenario, setScenario] = useState<DemoScenario>(initial.scenario);
  const [favorites, setFavorites] = useState<string[]>(initial.favorites);
  const [vegOnly, setVegOnly] = useState(false);

  const [pools, setPools] = useState<HostelPool[]>(INITIAL_HOSTEL_POOLS);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [cartVendorId, setCartVendorId] = useState<string | null>(null);
  const [fulfillment, setFulfillment] = useState<FulfillmentMode>('pool');
  const [pickupSlot, setPickupSlot] = useState<string>(PICKUP_SLOTS[0]);
  const [redeemRewards, setRedeemRewards] = useState(false);

  const [rewardEntries, setRewardEntries] = useState<RewardEntry[]>(INITIAL_REWARD_ENTRIES);
  const [referralClaimed, setReferralClaimed] = useState(false);
  const [orders, setOrders] = useState<SimulatedOrder[]>(SYNTHETIC_REORDER_HISTORY);
  const [studyBookings, setStudyBookings] = useState<StudyBooking[]>([]);
  const [totalSavedPaise, setTotalSavedPaise] = useState(11000); // ₹110 saved across semester orders

  // Sheets
  const [verifyOpen, setVerifyOpen] = useState(false);
  const [locationOpen, setLocationOpen] = useState(false);
  const [rewardsOpen, setRewardsOpen] = useState(false);
  const [referOpen, setReferOpen] = useState(false);
  const [poolSheetId, setPoolSheetId] = useState<string | null>(null);
  const [instamartOpen, setInstamartOpen] = useState(false);
  const [studyTablesOpen, setStudyTablesOpen] = useState(false);

  // Live polite announcement & last simulated tool result (presenter panel only)
  const [statusMessage, setStatusMessage] = useState('');
  const [toolResult, setToolResult] = useState<SimulatedToolResult | null>(null);
  const orderCounterRef = useRef(501);
  const viewportRef = useRef<HTMLDivElement | null>(null);

  const rewardBalance = rewardEntries.reduce((sum, e) => sum + e.pointsDelta, 0);

  useEffect(() => {
    try {
      const payload: PersistedSlice = { student, scenario, favorites };
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
    } catch {
      // ignore
    }
  }, [student, scenario, favorites]);

  useEffect(() => {
    if (viewportRef.current) {
      viewportRef.current.scrollTo({ top: 0 });
    }
  }, [screen, activeTab]);

  useEffect(() => {
    if (screen.kind === 'vendor') {
      const v = VENDORS.find(x => x.id === screen.vendorId);
      document.title = v ? `${v.name} · Swiggy Campus` : 'Menu · Swiggy Campus';
    } else if (screen.kind === 'cart') {
      document.title = 'Your Cart · Swiggy Campus';
    } else if (screen.kind === 'tracking') {
      document.title = 'Order Tracking · Swiggy Campus';
    } else if (activeTab === 'campus') {
      document.title = `Campus Mode · ${student.campusName} · Swiggy`;
    } else {
      document.title = 'Swiggy · Campus Mode';
    }
  }, [screen, activeTab, student.campusName]);

  const announce = (msg: string) => setStatusMessage(msg);

  const handleSelectTab = (tab: BottomTab) => {
    setScreen({ kind: 'tabs' });
    if (tab === 'campus') {
      if (!student.verified) {
        setVerifyOpen(true);
        return;
      }
      setActiveTab('campus');
      announce(`Opened Campus Mode for ${student.campusName}`);
      return;
    }
    setActiveTab(tab);
  };

  const handleVerifyStudent = (campusId: string, hostelZone: string, dropPoint: string) => {
    const campus = getCampus(campusId);
    setStudent(prev => ({
      ...prev,
      verified: true,
      campusId: campus.id,
      campusName: campus.name,
      campusCity: campus.city,
      hostelZone,
      dropPoint,
    }));
    setPools(prev => prev.map(p => ({ ...p, hostelZone, dropPoint })));
    setVerifyOpen(false);
    setActiveTab('campus');
    setScreen({ kind: 'tabs' });
    announce(`Verified student at ${campus.name}, ${hostelZone}`);
  };

  const handleUpdateContext = (campusId: string, hostelZone: string, dropPoint: string) => {
    const campus = getCampus(campusId);
    setStudent(prev => ({
      ...prev,
      campusId: campus.id,
      campusName: campus.name,
      campusCity: campus.city,
      hostelZone,
      dropPoint,
    }));
    setPools(prev => prev.map(p => ({ ...p, hostelZone, dropPoint })));
    announce(`Updated campus drop point to ${dropPoint}`);
  };

  const defaultFulfillmentFor = (vendor: Vendor): FulfillmentMode => {
    if (vendor.isFestVendor) return 'pickup';
    if (vendor.supportsPool) {
      return pools.find(p => p.id === vendor.poolId)?.status === 'expired' ? 'delivery' : 'pool';
    }
    return vendor.supportsPickup ? 'pickup' : 'delivery';
  };

  const handleOpenVendor = (vendorId: string) => {
    const vendor = VENDORS.find(v => v.id === vendorId);
    if (!vendor) return;
    setFulfillment(defaultFulfillmentFor(vendor));
    setScreen({ kind: 'vendor', vendorId });
  };

  const handleAddItem = (
    item: MenuItem,
    customizations?: CustomizationOption[],
    quantity = 1,
  ) => {
    const selectedList = customizations && customizations.length > 0 ? customizations : undefined;
    const customIds = selectedList ? selectedList.map(c => c.id).sort().join('+') : 'base';
    const key = `${item.id}::${customIds}`;
    const safeQty = Math.max(1, quantity);

    if (cartVendorId && cartVendorId !== item.vendorId && cart.length > 0) {
      setCart([
        {
          key,
          item,
          quantity: safeQty,
          customization: selectedList?.[0],
          selectedCustomizations: selectedList,
        },
      ]);
      setCartVendorId(item.vendorId);
      const nextVendor = VENDORS.find(v => v.id === item.vendorId);
      if (nextVendor) setFulfillment(defaultFulfillmentFor(nextVendor));
      announce(`Started new cart for ${nextVendor?.name ?? 'restaurant'} with ${item.name}`);
      return;
    }

    setCartVendorId(item.vendorId);
    setCart(prev => {
      const existing = prev.find(e => e.key === key);
      if (existing) {
        return prev.map(e => (e.key === key ? { ...e, quantity: e.quantity + safeQty } : e));
      }
      return [
        ...prev,
        {
          key,
          item,
          quantity: safeQty,
          customization: selectedList?.[0],
          selectedCustomizations: selectedList,
        },
      ];
    });
    announce(`Added ${item.name} to cart`);
  };

  const handleDecrementItem = (item: MenuItem) => {
    setCart(prev => {
      const idx = prev.findIndex(e => e.item.id === item.id);
      if (idx === -1) return prev;
      const target = prev[idx];
      if (target.quantity <= 1) {
        const next = prev.filter((_, i) => i !== idx);
        if (next.length === 0) setCartVendorId(null);
        return next;
      }
      return prev.map((e, i) => (i === idx ? { ...e, quantity: e.quantity - 1 } : e));
    });
  };

  const handleIncrementKey = (key: string) => {
    setCart(prev => prev.map(e => (e.key === key ? { ...e, quantity: e.quantity + 1 } : e)));
  };

  const handleDecrementKey = (key: string) => {
    setCart(prev => {
      const next = prev
        .map(e => (e.key === key ? { ...e, quantity: e.quantity - 1 } : e))
        .filter(e => e.quantity > 0);
      if (next.length === 0) setCartVendorId(null);
      return next;
    });
  };

  const handleJoinPoolAndOrder = (poolId: string) => {
    const targetPool = pools.find(p => p.id === poolId);
    if (!targetPool) return;
    setPools(prev => prev.map(p => (p.id === poolId ? joinPoolOnce(p) : p)));
    setFulfillment('pool');
    setPoolSheetId(null);
    setScreen({ kind: 'vendor', vendorId: targetPool.vendorId });
    announce(`Joined Hostel Pool for ${targetPool.vendorName} — delivery is free once 3 join`);
  };

  const handleSimulatePoolFill = (poolId?: string) => {
    const id = poolId ?? pools[0]?.id;
    if (!id) return;
    const pool = pools.find(p => p.id === id);
    if (!pool) return;
    const filled = addSyntheticPeerToPool(pool, pool.targetParticipants);
    if (!isPoolThresholdMet(filled)) return;
    setPools(prev => prev.map(p => (p.id === id ? filled : p)));

    // Orders already waiting on this pool now go ahead with free delivery.
    const waiting = orders.filter(o => o.awaitingPool && o.poolId === id);
    if (waiting.length > 0) {
      setOrders(prev =>
        prev.map(o =>
          o.awaitingPool && o.poolId === id
            ? {
                ...o,
                awaitingPool: false,
                poolThresholdMet: true,
                deliveryFeePaise: 0,
                totalPaise: o.totalPaise - o.deliveryFeePaise,
              }
            : o,
        ),
      );
      setTotalSavedPaise(prev => prev + waiting.reduce((sum, o) => sum + o.deliveryFeePaise, 0));
    }
    announce('3/3 hostelmates joined — free delivery unlocked');
  };

  const handleAdvanceClock = () => {
    setPools(prev => prev.map(p => advancePoolClock(p, 120)));
    announce('Advanced pool countdown by 2 minutes');
  };

  const handleExpirePool = () => {
    setPools(prev => prev.map((p, idx) => (idx === 0 ? advancePoolClock(p, p.cutoffSecondsRemaining + 10) : p)));
    announce('Hostel Pool window closed');
  };

  // The pool closed short: the student agreed to pay the normal delivery fee.
  const handleKeepUnfilledOrder = (orderId: string) => {
    setOrders(prev =>
      prev.map(o => (o.id === orderId ? { ...o, awaitingPool: false, fulfillment: 'delivery' as const } : o)),
    );
    announce('Order confirmed with the normal delivery fee');
  };

  const handleCancelUnfilledOrder = (orderId: string) => {
    const order = orders.find(o => o.id === orderId);
    if (!order?.awaitingPool) return;
    setOrders(prev =>
      prev.map(o => (o.id === orderId ? { ...o, awaitingPool: false, status: 'cancelled' as const } : o)),
    );
    setRewardEntries(prev => prev.filter(e => e.id !== `rew-redeem-${orderId}`));
    setTotalSavedPaise(prev => prev - order.itemSavingsPaise - order.rewardDiscountPaise);
    announce('Order cancelled for free. You were not charged.');
  };

  const handleClaimReferralBonus = () => {
    if (referralClaimed) return;
    setReferralClaimed(true);
    setRewardEntries(prev => {
      if (prev.some(e => e.id === 'rew-refer-bits')) return prev;
      return [
        {
          id: 'rew-refer-bits',
          orderId: 'REF-BITS50',
          label: 'Friend Referral Bonus · BITS-AARAV50',
          pointsDelta: REFERRAL_BONUS_POINTS,
          timestampLabel: 'Just now',
        },
        ...prev,
      ];
    });
    announce(`Credited +${REFERRAL_BONUS_POINTS} Campus Rewards referral points`);
  };

  const handlePlaceSimulatedOrder = (splitSummary?: { participants: Array<{ name: string; sharePaise: number; paid: boolean }> }) => {
    const vendor = VENDORS.find(v => v.id === cartVendorId);
    if (!vendor || cart.length === 0) return;

    const pool = vendor.poolId ? pools.find(p => p.id === vendor.poolId) ?? null : null;
    let effectivePool = pool;
    if (fulfillment === 'pool' && pool && !pool.userJoined) {
      effectivePool = joinPoolOnce(pool);
      setPools(prev => prev.map(p => (p.id === pool.id ? effectivePool! : p)));
    }

    const bill = calculateBill({
      items: cart,
      fulfillment,
      pool: effectivePool,
      redeemRewards,
      rewardBalance,
      hasFreeDeliveryPromo: Boolean(vendor.hasOneFreeDelivery),
    });

    const seq = orderCounterRef.current++;
    const orderId = `CMP-${seq}`;
    const pickupCode = `${vendor.isFestVendor ? 'FST' : fulfillment === 'pickup' ? 'PKP' : 'HPL'}-${seq}`;

    const newOrder: SimulatedOrder = {
      id: orderId,
      vendorId: vendor.id,
      vendorName: vendor.name,
      items: cart.map(c => {
        const customText =
          c.selectedCustomizations && c.selectedCustomizations.length > 0
            ? c.selectedCustomizations.map(opt => opt.label).join(', ')
            : c.customization?.label;
        return {
          name: customText ? `${c.item.name} (${customText})` : c.item.name,
          quantity: c.quantity,
          unitPaise: c.item.pricePaise + getCartEntryAddonPaise(c),
        };
      }),
      fulfillment,
      destinationLabel:
        fulfillment === 'pickup'
          ? vendor.pickupCounter ?? vendor.locality
          : `${student.hostelZone} · ${student.dropPoint}`,
      pickupSlot: fulfillment === 'pickup' ? pickupSlot : undefined,
      pickupCode,
      poolId: fulfillment === 'pool' ? effectivePool?.id : undefined,
      poolThresholdMet: bill.poolThresholdMet,
      awaitingPool: fulfillment === 'pool' && !bill.poolThresholdMet,
      subtotalPaise: bill.subtotalPaise,
      itemSavingsPaise: bill.itemDealSavingsPaise,
      deliveryFeePaise: bill.deliveryFeePaise,
      platformFeePaise: bill.platformFeePaise,
      rewardDiscountPaise: bill.rewardDiscountPaise,
      totalPaise: bill.totalPaise,
      status: 'placed',
      placedAtLabel: 'Just now',
      rewardsCredited: false,
      splitSummary,
    };

    if (bill.rewardDiscountPaise > 0) {
      setRewardEntries(prev => [
        {
          id: `rew-redeem-${orderId}`,
          orderId,
          label: `Redeemed on ${vendor.name}`,
          pointsDelta: -REWARD_REDEEM_THRESHOLD,
          timestampLabel: 'Just now',
        },
        ...prev,
      ]);
    }

    setTotalSavedPaise(prev => prev + bill.totalDisplayedSavingsPaise);
    setOrders(prev => [newOrder, ...prev]);
    setCart([]);
    setCartVendorId(null);
    setRedeemRewards(false);
    setScreen({ kind: 'tracking', orderId });
    announce(`Placed order ${orderId} for ${formatRupees(bill.totalPaise)}`);
  };

  const handleAdvanceOrderStatus = (orderId: string) => {
    const orderFlow: OrderStatus[] = ['placed', 'preparing', 'ready', 'completed'];
    setOrders(prev =>
      prev.map(o => {
        if (o.id !== orderId || o.awaitingPool) return o;
        const idx = orderFlow.indexOf(o.status);
        if (idx === -1 || idx >= orderFlow.length - 1) return o;
        const nextStatus = orderFlow[idx + 1];
        const shouldCredit = nextStatus === 'completed' && !o.rewardsCredited;
        if (shouldCredit) {
          setRewardEntries(entries => {
            if (entries.some(e => e.id === `rew-earn-${o.id}`)) return entries;
            return [
              {
                id: `rew-earn-${o.id}`,
                orderId: o.id,
                label: `Completed ${o.fulfillment === 'pool' ? 'Hostel Pool' : o.fulfillment === 'pickup' ? 'Skip-Queue Pickup' : 'Campus order'} · ${o.vendorName}`,
                pointsDelta: REWARD_POINTS_PER_ORDER,
                timestampLabel: 'Just now',
              },
              ...entries,
            ];
          });
        }
        return {
          ...o,
          status: nextStatus,
          rewardsCredited: o.rewardsCredited || shouldCredit,
        };
      }),
    );
  };

  const handleReorderOrder = (order: SimulatedOrder) => {
    const vendor = VENDORS.find(v => v.id === order.vendorId);
    if (!vendor) return;
    const nextCart: CartItem[] = [];
    for (const line of order.items) {
      const match = vendor.items.find(i => line.name.startsWith(i.name));
      if (match) {
        nextCart.push({ key: `${match.id}::base`, item: match, quantity: line.quantity });
      }
    }
    if (nextCart.length > 0) {
      setCart(nextCart);
      setCartVendorId(vendor.id);
      setFulfillment(order.fulfillment);
      setScreen({ kind: 'cart' });
      announce(`Loaded ${vendor.name} items into cart for reorder`);
    }
  };

  const handleBookStudyTable = (
    cafeId: string,
    dayLabel: string,
    slot: string,
    guests: number,
    seatingStyle: string,
    withCoffee: boolean,
  ) => {
    const cafe = STUDY_CAFES.find(c => c.id === cafeId);
    if (!cafe) return;
    const seq = orderCounterRef.current++;
    const booking: StudyBooking = {
      id: `TBL-${seq}`,
      cafeId: cafe.id,
      cafeName: cafe.name,
      dayLabel,
      slot,
      guests,
      seatingStyle,
      withCoffeePreorder: withCoffee,
      preorderPaise: withCoffee ? cafe.preorderCoffeePaise : 0,
      status: 'confirmed',
      bookingCode: `STD-${seq}`,
    };
    setStudyBookings(prev => [booking, ...prev]);
    announce(`Confirmed Study Table booking ${booking.bookingCode} at ${cafe.name}`);
  };

  const handleCancelBooking = (bookingId: string) => {
    setStudyBookings(prev => prev.map(b => (b.id === bookingId ? { ...b, status: 'cancelled' } : b)));
    announce('Cancelled Study Table reservation');
  };

  const handleRunSimulatedTool = (tool: string) => {
    setToolResult(runSimulatedTool(tool));
    announce(`Simulated ${tool} with sample data`);
  };

  const handleResetDemo = () => {
    try {
      window.localStorage.removeItem(STORAGE_KEY);
    } catch {
      // ignore
    }
    setActiveTab('food');
    setScreen({ kind: 'tabs' });
    setStudent(DEFAULT_STUDENT_CONTEXT);
    setScenario('normal');
    setFavorites([]);
    setVegOnly(false);
    setPools(INITIAL_HOSTEL_POOLS);
    setCart([]);
    setCartVendorId(null);
    setFulfillment('pool');
    setRedeemRewards(false);
    setRewardEntries(INITIAL_REWARD_ENTRIES);
    setReferralClaimed(false);
    setOrders(SYNTHETIC_REORDER_HISTORY);
    setStudyBookings([]);
    setToolResult(null);
    setTotalSavedPaise(11000);
    setVerifyOpen(false);
    setPoolSheetId(null);
    setRewardsOpen(false);
    setReferOpen(false);
    setInstamartOpen(false);
    setStudyTablesOpen(false);
    announce('Reset prototype to initial state');
  };

  const cartVendor = cartVendorId ? VENDORS.find(v => v.id === cartVendorId) ?? null : null;
  const cartPool = cartVendor?.poolId ? pools.find(p => p.id === cartVendor.poolId) ?? null : null;
  const miniBill = calculateBill({
    items: cart,
    fulfillment,
    pool: cartPool,
    redeemRewards,
    rewardBalance,
    hasFreeDeliveryPromo: Boolean(cartVendor?.hasOneFreeDelivery),
  });

  const showBottomNav = screen.kind === 'tabs';
  const showMiniCart = cart.length > 0 && screen.kind !== 'cart' && screen.kind !== 'tracking';
  const activeTrackingOrder =
    screen.kind === 'tracking' ? orders.find(o => o.id === screen.orderId) ?? orders[0] : orders[0] ?? null;

  const activeVendor = screen.kind === 'vendor' ? VENDORS.find(v => v.id === screen.vendorId) ?? null : null;

  return (
    <MotionConfig reducedMotion="user">
      <div className="stage-root">
        <div role="status" aria-live="polite" className="sr-only">
          {statusMessage}
        </div>

        <div className="phone-shell">
          <main
            ref={viewportRef}
            className={`app-viewport${showMiniCart ? ' has-mini-cart' : ''}${
              screen.kind === 'cart' || screen.kind === 'tracking' ? ' subtle-bg' : ''
            }`}
          >
            {screen.kind === 'tabs' && activeTab !== 'campus' && (
              <FoodHomeView
                activeTab={activeTab}
                student={student}
                vendors={VENDORS}
                pools={pools}
                cart={cart}
                favorites={favorites}
                vegOnly={vegOnly}
                reorderHistory={orders}
                onToggleVegOnly={() => setVegOnly(v => !v)}
                onOpenLocation={() => setLocationOpen(true)}
                onOpenSearch={() => setScreen({ kind: 'search' })}
                onOpenCampusTab={() => handleSelectTab('campus')}
                onOpenVendor={handleOpenVendor}
                onToggleFavorite={id =>
                  setFavorites(prev => (prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id]))
                }
                onQuickAddItem={item => handleAddItem(item)}
                onDecrementItem={handleDecrementItem}
                onSelectBottomTab={handleSelectTab}
                onReorderOrder={handleReorderOrder}
              />
            )}

            {screen.kind === 'tabs' && activeTab === 'campus' && (
              <CampusHomeView
                student={student}
                scenario={scenario}
                vendors={VENDORS}
                pools={pools}
                friendPicks={FRIEND_PICKS}
                rewardBalance={rewardBalance}
                cart={cart}
                favorites={favorites}
                vegOnly={vegOnly}
                onToggleVegOnly={() => setVegOnly(v => !v)}
                onToggleFriendsOptIn={() =>
                  setStudent(prev => ({ ...prev, friendsOptIn: !prev.friendsOptIn }))
                }
                onOpenLocation={() => setLocationOpen(true)}
                onOpenSearch={() => setScreen({ kind: 'search' })}
                onOpenRewards={() => setRewardsOpen(true)}
                onOpenReferFriends={() => setReferOpen(true)}
                onOpenPoolDetail={id => setPoolSheetId(id)}
                onOpenVendor={handleOpenVendor}
                onOpenInstamart={() => {
                  setInstamartOpen(true);
                  handleRunSimulatedTool('search_products');
                }}
                onOpenStudyTables={() => {
                  setStudyTablesOpen(true);
                  handleRunSimulatedTool('search_restaurants_dineout');
                }}
                onToggleFavorite={id =>
                  setFavorites(prev => (prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id]))
                }
                onQuickAddItem={item => handleAddItem(item)}
              />
            )}

            {screen.kind === 'vendor' && activeVendor && (
              <VendorMenuView
                vendor={activeVendor}
                pool={activeVendor.poolId ? pools.find(p => p.id === activeVendor.poolId) : undefined}
                cart={cart}
                fulfillment={fulfillment}
                isFavorite={favorites.includes(activeVendor.id)}
                onBack={() => setScreen({ kind: 'tabs' })}
                onToggleFavorite={id =>
                  setFavorites(prev => (prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id]))
                }
                onSelectFulfillment={setFulfillment}
                onAddItem={handleAddItem}
                onDecrementItem={handleDecrementItem}
                onOpenPoolDetail={id => setPoolSheetId(id)}
              />
            )}

            {screen.kind === 'search' && (
              <GlobalSearchView
                vendors={VENDORS.filter(v => scenario === 'fest' || !v.isFestVendor)}
                onBack={() => setScreen({ kind: 'tabs' })}
                onOpenVendor={handleOpenVendor}
                onQuickAddItem={item => handleAddItem(item)}
              />
            )}

            {screen.kind === 'cart' && (
              <CartCheckoutView
                vendor={cartVendor}
                cart={cart}
                student={student}
                scenario={scenario}
                fulfillment={fulfillment}
                pool={cartPool}
                rewardBalance={rewardBalance}
                redeemRewards={redeemRewards}
                pickupSlot={pickupSlot}
                onBack={() =>
                  cartVendor ? setScreen({ kind: 'vendor', vendorId: cartVendor.id }) : setScreen({ kind: 'tabs' })
                }
                onSelectFulfillment={setFulfillment}
                onSelectPickupSlot={setPickupSlot}
                onToggleRedeemRewards={() => setRedeemRewards(v => !v)}
                onIncrementKey={handleIncrementKey}
                onDecrementKey={handleDecrementKey}
                onClearCart={() => {
                  setCart([]);
                  setCartVendorId(null);
                  setScreen({ kind: 'tabs' });
                }}
                onSimulatePoolFill={handleSimulatePoolFill}
                onPlaceSimulatedOrder={handlePlaceSimulatedOrder}
              />
            )}

            {screen.kind === 'tracking' && activeTrackingOrder && (
              <OrderTrackingView
                order={activeTrackingOrder}
                pool={pools.find(p => p.id === activeTrackingOrder.poolId) ?? null}
                onInviteHostelmates={handleSimulatePoolFill}
                onPayNormalFee={handleKeepUnfilledOrder}
                onCancelFree={handleCancelUnfilledOrder}
                onAdvanceStatus={handleAdvanceOrderStatus}
                onBackToCampus={() => {
                  setActiveTab('campus');
                  setScreen({ kind: 'tabs' });
                }}
              />
            )}
          </main>

          {/* Sticky Mini-Cart Bar */}
          {showMiniCart && (
            <button
              type="button"
              className={`mini-cart-bar${showBottomNav ? '' : ' no-nav'}`}
              onClick={() => setScreen({ kind: 'cart' })}
            >
              <div>
                <div className="tabular" style={{ fontSize: 13.5, fontWeight: 800 }}>
                  {miniBill.itemCount} {miniBill.itemCount === 1 ? 'item' : 'items'} | {formatRupees(miniBill.totalPaise)}
                </div>
                <div style={{ fontSize: 11.5, opacity: 0.92 }}>
                  {cartVendor?.name} ·{' '}
                  {fulfillment === 'pickup'
                    ? 'Skip-Queue Pickup'
                    : fulfillment === 'pool'
                      ? miniBill.poolThresholdMet
                        ? 'Hostel Pool · FREE delivery'
                        : 'Hostel Pool · FREE at 3/3'
                      : 'Hostel gate delivery'}
                </div>
              </div>
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4, fontSize: 13.5, fontWeight: 800 }}>
                <ShoppingBag size={16} aria-hidden="true" />
                <span>View Cart</span>
                <ChevronRight size={16} aria-hidden="true" />
              </span>
            </button>
          )}

          {/* Persistent 6-Slot Swiggy Bottom Navigation Bar */}
          {showBottomNav && (
            <BottomNav
              activeTab={activeTab}
              campusVerified={student.verified}
              onSelectTab={handleSelectTab}
            />
          )}

          {/* Scoped Portal Host so BottomSheets stay inside the 390px phone bezel on desktop */}
          <div id="phone-sheet-portal" className="sheet-portal-host" />
        </div>

        {/* Desktop-only External Presenter Controls */}
        <PresenterPanel
          scenario={scenario}
          primaryPool={pools[0] ?? null}
          activeOrder={activeTrackingOrder}
          toolResult={toolResult}
          onSelectScenario={s => {
            setScenario(s);
            announce(`Switched scenario to ${s}`);
          }}
          onFillPool={() => handleSimulatePoolFill()}
          onAdvanceClock={handleAdvanceClock}
          onExpirePool={handleExpirePool}
          onAdvanceOrder={() => {
            if (activeTrackingOrder) handleAdvanceOrderStatus(activeTrackingOrder.id);
          }}
          onRunSimulatedTool={handleRunSimulatedTool}
          onResetDemo={handleResetDemo}
        />

        {/* Accessible Bottom Sheets */}
        <CampusVerificationSheet
          open={verifyOpen}
          onOpenChange={setVerifyOpen}
          student={student}
          onVerify={handleVerifyStudent}
        />

        <LocationContextSheet
          open={locationOpen}
          onOpenChange={setLocationOpen}
          student={student}
          hasCartItems={cart.length > 0}
          onUpdateContext={handleUpdateContext}
        />

        <HostelPoolDetailSheet
          pool={pools.find(p => p.id === poolSheetId) ?? null}
          open={Boolean(poolSheetId)}
          onOpenChange={open => {
            if (!open) setPoolSheetId(null);
          }}
          onJoinAndOrder={handleJoinPoolAndOrder}
          onSimulatePeers={handleSimulatePoolFill}
          onOpenVendorRegular={handleOpenVendor}
        />

        <CampusRewardsSheet
          open={rewardsOpen}
          onOpenChange={setRewardsOpen}
          student={student}
          balance={rewardBalance}
          entries={rewardEntries}
          totalSavedPaise={totalSavedPaise}
          referralClaimed={referralClaimed}
          onOpenReferFriends={() => {
            setRewardsOpen(false);
            setReferOpen(true);
          }}
        />

        <ReferFriendsModal
          open={referOpen}
          onOpenChange={setReferOpen}
          campusName={student.campusName}
          referralClaimed={referralClaimed}
          onClaimReferralBonus={handleClaimReferralBonus}
        />

        <InstamartCampusSheet
          open={instamartOpen}
          onOpenChange={setInstamartOpen}
          dropPoint={student.dropPoint}
          onConfirmGroceryDemo={(label, totalPaise) => {
            announce(`Added Instamart order: ${label} (${formatRupees(totalPaise)})`);
          }}
        />

        <StudyTablesSheet
          open={studyTablesOpen}
          onOpenChange={setStudyTablesOpen}
          bookings={studyBookings}
          onBookTable={handleBookStudyTable}
          onCancelBooking={handleCancelBooking}
        />
      </div>
    </MotionConfig>
  );
}
