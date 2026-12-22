export type BottomTab = 'food' | 'bolt' | 'store99' | 'eatright' | 'reorder' | 'campus';

export type FoodSubTab = 'all' | 'store99' | 'offers' | 'bolt' | 'eatright';

export type DemoScenario = 'normal' | 'fest' | 'late-night';

export type FulfillmentMode = 'pool' | 'pickup' | 'delivery';

export type PoolStatus =
  | 'open'
  | 'joined_pending'
  | 'threshold_met'
  | 'locked'
  | 'preparing'
  | 'ready'
  | 'completed'
  | 'expired';

export type OrderStatus = 'placed' | 'preparing' | 'ready' | 'completed' | 'cancelled';

export type DietType = 'veg' | 'non-veg';

export interface CustomizationOption {
  id: string;
  label: string;
  pricePaise: number;
  diet?: DietType;
}

export interface CustomizationGroup {
  id: string;
  title: string;
  subtitle: string;
  type: 'single' | 'multi';
  required?: boolean;
  options: CustomizationOption[];
}

export interface MenuItem {
  id: string;
  vendorId: string;
  name: string;
  description: string;
  diet: DietType;
  category: string;
  image: string;
  listPricePaise: number;
  pricePaise: number; // active / negotiated student price in integer paise
  isDealHighlight?: boolean; // yellow Swiggy item deal tag
  isBestseller?: boolean;
  isBolt?: boolean;
  isStore99?: boolean;
  isEatRight?: boolean;
  isPoolEligible?: boolean;
  rating: number;
  ratingCount: number;
  nutritionSample?: string;
  customizations?: {
    title: string;
    required?: boolean;
    options: CustomizationOption[];
  };
  customizationGroups?: CustomizationGroup[];
}

export interface Vendor {
  id: string;
  name: string;
  cuisines: string[];
  locality: string;
  distanceKm: string;
  etaMins: string;
  pickupMins: string;
  rating: number;
  ratingCountLabel: string;
  costForTwo: number;
  image: string;
  offerHeadline?: string;
  offerSubline?: string;
  offerBanner?: string;
  offerCode?: string;
  badge?: 'bolt' | 'eatright' | 'pureveg' | 'best-pizza' | 'best-burger' | 'campus-pick' | 'fest-stall';
  badgeLabel?: string;
  hasOneFreeDelivery?: boolean;
  isCampusVendor: boolean;
  isFestVendor?: boolean;
  isOpenLateNight?: boolean;
  supportsPickup?: boolean;
  pickupCounter?: string;
  supportsPool?: boolean;
  poolId?: string;
  items: MenuItem[];
}

export interface HostelPool {
  id: string;
  vendorId: string;
  vendorName: string;
  hostelZone: string;
  dropPoint: string;
  targetParticipants: number; // 3 students unlock free delivery
  baseParticipants: number; // synthetic peers already in pool
  userJoined: boolean;
  cutoffSecondsRemaining: number;
  status: PoolStatus;
  peerHandles: string[];
}

export interface CartItem {
  key: string;
  item: MenuItem;
  quantity: number;
  customization?: CustomizationOption;
  selectedCustomizations?: CustomizationOption[];
}

export interface CampusStudentContext {
  verified: boolean;
  studentName: string;
  campusId: string;
  campusName: string;
  campusCity: string;
  hostelZone: string;
  dropPoint: string;
  defaultFulfillment: FulfillmentMode;
  friendsOptIn: boolean;
}

export interface FriendPick {
  id: string;
  friendNames: string;
  initials: string[];
  vendorId: string;
  itemId: string;
  note: string;
  orderedThisWeek: number;
}

export interface RewardEntry {
  id: string;
  orderId: string;
  label: string;
  pointsDelta: number;
  timestampLabel: string;
}

export interface SimulatedOrder {
  id: string;
  vendorId: string;
  vendorName: string;
  items: Array<{ name: string; quantity: number; unitPaise: number }>;
  fulfillment: FulfillmentMode;
  destinationLabel: string;
  pickupSlot?: string;
  pickupCode?: string;
  poolId?: string;
  poolThresholdMet?: boolean;
  awaitingPool?: boolean; // placed before the pool filled: nothing is charged or cooked yet
  subtotalPaise: number;
  itemSavingsPaise: number;
  deliveryFeePaise: number;
  platformFeePaise: number;
  rewardDiscountPaise: number;
  totalPaise: number;
  status: OrderStatus;
  placedAtLabel: string;
  rewardsCredited: boolean;
  splitSummary?: {
    participants: Array<{ name: string; sharePaise: number; paid: boolean }>;
  };
}

export interface GroceryVariant {
  id: string;
  packLabel: string;
  listPricePaise: number;
  pricePaise: number;
  unitRateLabel: string;
  discountPct: number;
  stockLeft: number;
}

export interface GroceryItem {
  id: string;
  category: 'protein' | 'snacks' | 'coffee';
  brand: string;
  name: string;
  description: string;
  image: string;
  etaMins: string;
  rating: number;
  ratingCountLabel: string;
  tags: string[];
  highlights: Record<string, string>;
  variants: GroceryVariant[];
}

export interface StudySlot {
  id: string;
  label: string;
  period: 'Morning' | 'Afternoon';
  tablesLeft: number;
  discountLabel: string;
}

export interface StudyCafe {
  id: string;
  name: string;
  locality: string;
  distanceKm: string;
  rating: number;
  ratingCountLabel: string;
  image: string;
  offerLabel: string;
  minSpendLabel: string;
  amenities: string[];
  seatingStyles: string[];
  slots: StudySlot[];
  preorderCoffeePaise: number;
  preorderCoffeeLabel: string;
}

export interface StudyBooking {
  id: string;
  cafeId: string;
  cafeName: string;
  dayLabel: string;
  slot: string;
  guests: number;
  seatingStyle: string;
  withCoffeePreorder: boolean;
  preorderPaise: number;
  status: 'confirmed' | 'cancelled';
  bookingCode: string;
}

export interface SimulatedToolResult {
  tool: string;
  domain: string;
  summary: string;
}
