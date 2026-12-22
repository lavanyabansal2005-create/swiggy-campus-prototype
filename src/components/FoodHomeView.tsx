import {
  ChevronDown,
  ChevronRight,
  Clock,
  GraduationCap,
  Mic,
  RotateCcw,
  Search,
  SlidersHorizontal,
  Star,
  User,
  Zap,
} from 'lucide-react';
import { useState } from 'react';
import { FOOD_CATEGORIES } from '../data/fixtures';
import { formatRupees, getPoolParticipantCount } from '../domain/pricing';
import type {
  BottomTab,
  CampusStudentContext,
  CartItem,
  FoodSubTab,
  HostelPool,
  MenuItem,
  SimulatedOrder,
  Vendor,
} from '../types/campus';
import {
  AddStepper,
  DarkCheckCircle,
  DealPrice,
  EatRightHeartMark,
  FssaiMark,
  LargeEatRightCard,
  RatingMintPill,
  RestaurantRowCard,
  StarCircle,
  Store99DishTile,
  Store99LogoMark,
  SwiggyLocationArrow,
  SwiggyOneMark,
} from './SwiggyPrimitives';

interface FoodHomeViewProps {
  activeTab: Exclude<BottomTab, 'campus'>;
  student: CampusStudentContext;
  vendors: Vendor[];
  pools: HostelPool[];
  cart: CartItem[];
  favorites: string[];
  vegOnly: boolean;
  reorderHistory: SimulatedOrder[];
  onToggleVegOnly: () => void;
  onOpenLocation: () => void;
  onOpenSearch: () => void;
  onOpenCampusTab: () => void;
  onOpenVendor: (vendorId: string) => void;
  onToggleFavorite: (vendorId: string) => void;
  onQuickAddItem: (item: MenuItem) => void;
  onDecrementItem: (item: MenuItem) => void;
  onSelectBottomTab: (tab: BottomTab) => void;
  onReorderOrder: (order: SimulatedOrder) => void;
}

export function FoodHomeView({
  activeTab,
  student,
  vendors,
  pools,
  cart,
  favorites,
  vegOnly,
  reorderHistory,
  onToggleVegOnly,
  onOpenLocation,
  onOpenSearch,
  onOpenCampusTab,
  onOpenVendor,
  onToggleFavorite,
  onQuickAddItem,
  onDecrementItem,
  onSelectBottomTab,
  onReorderOrder,
}: FoodHomeViewProps) {
  const [subTab, setSubTab] = useState<FoodSubTab>('all');
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [eatRightFilter, setEatRightFilter] = useState<'protein' | 'lowcal' | 'nosugar'>('protein');
  const [sortBy, setSortBy] = useState<'relevance' | 'rating' | 'fast'>('relevance');
  const [oneOnly, setOneOnly] = useState(false);

  const visibleVendors = vendors.filter(v => !v.isFestVendor);
  const primaryPool = pools[0];
  const primaryPoolCount = primaryPool ? getPoolParticipantCount(primaryPool) : 1;

  const getQtyInCart = (itemId: string) =>
    cart.filter(entry => entry.item.id === itemId).reduce((sum, e) => sum + e.quantity, 0);

  const allDishes: Array<{ item: MenuItem; vendor: Vendor }> = visibleVendors.flatMap(vendor =>
    vendor.items.filter(i => (!vegOnly ? true : i.diet === 'veg')).map(item => ({ item, vendor })),
  );

  const store99Dishes = allDishes.filter(({ item }) => item.isStore99 || item.pricePaise <= 9900);
  const boltDishes = allDishes.filter(({ item, vendor }) => {
    if (!item.isBolt) return false;
    if (!selectedCategory || selectedCategory === 'all') return true;
    const q = selectedCategory.toLowerCase();
    return (
      item.name.toLowerCase().includes(q) ||
      item.category.toLowerCase().includes(q) ||
      vendor.cuisines.some(c => c.toLowerCase().includes(q))
    );
  });

  const filteredVendors = visibleVendors
    .filter(v => {
      if (vegOnly && !v.items.some(i => i.diet === 'veg')) return false;
      if (oneOnly && !v.hasOneFreeDelivery) return false;
      if (subTab === 'bolt' && v.badge !== 'bolt' && !v.items.some(i => i.isBolt)) return false;
      if (subTab === 'eatright' && v.badge !== 'eatright' && !v.items.some(i => i.isEatRight)) return false;
      if (subTab === 'store99' && !v.items.some(i => i.isStore99)) return false;
      if (selectedCategory && selectedCategory !== 'all') {
        const q = selectedCategory.toLowerCase();
        const matchesCuisine = v.cuisines.some(c => c.toLowerCase().includes(q));
        const matchesItem = v.items.some(i => i.name.toLowerCase().includes(q) || i.category.toLowerCase().includes(q));
        if (!matchesCuisine && !matchesItem) return false;
      }
      return true;
    })
    .sort((a, b) => {
      if (sortBy === 'rating') return b.rating - a.rating;
      if (sortBy === 'fast') return parseInt(a.etaMins, 10) - parseInt(b.etaMins, 10);
      return 0;
    });

  // ---- BOLT TAB (F-01 fixed: overlay ADD inside image like current-app/12!) ----
  if (activeTab === 'bolt') {
    return (
      <div>
        <header style={{ background: 'var(--bolt-hero-bg)', color: '#ffffff', padding: 'max(14px, env(safe-area-inset-top)) 14px 18px', borderRadius: '0 0 24px 24px' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 14 }}>
            <div style={{ display: 'inline-flex', alignItems: 'center', gap: 6, fontSize: 16, fontWeight: 800 }}>
              <span style={{ borderBottom: '2.5px solid #FF5200', paddingBottom: 1 }}>Bolt</span>
              <Zap size={16} fill="#FFE135" color="#FFE135" aria-hidden="true" />
              <span style={{ opacity: 0.75, fontWeight: 500 }}>|</span>
              <span style={{ fontSize: 14, fontWeight: 600 }}>Food in 10–15 Mins</span>
            </div>
            <button type="button" className="dark-icon-btn" onClick={onOpenSearch} aria-label="Search Bolt dishes">
              <Search size={17} />
            </button>
          </div>
          <h1 style={{ margin: '0 0 4px', fontSize: 19, fontWeight: 700, letterSpacing: '-0.02em' }}>
            Free delivery above ₹99
          </h1>
          <p style={{ margin: 0, fontSize: 12.5, color: 'rgba(255,255,255,0.88)' }}>
            Fresh, hot &amp; quick campus favourites from {student.campusName} nearby kitchens
          </p>
        </header>

        <div className="section-head" style={{ marginTop: 6 }}>
          <h2 className="section-title">What&apos;s on your mind?</h2>
        </div>
        <div className="category-rail">
          {FOOD_CATEGORIES.slice(1, 7).map(cat => (
            <button
              key={cat.id}
              type="button"
              className="category-item"
              aria-pressed={selectedCategory === cat.id}
              onClick={() => setSelectedCategory(prev => (prev === cat.id ? null : cat.id))}
            >
              <span className="category-img-wrap">
                <img src={cat.image} alt="" />
              </span>
              <span className="category-label">{cat.label}</span>
            </button>
          ))}
        </div>

        <div style={{ margin: '8px 14px 12px', padding: 12, borderRadius: 18, background: 'linear-gradient(180deg, #f5efff 0%, #ffffff 42%)', border: '1px solid #e9ddff', overflow: 'hidden' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 }}>
            <div>
              <div style={{ fontSize: 11.5, fontWeight: 700, color: '#5b21b6' }}>Meals under</div>
              <div style={{ fontFamily: 'var(--font-display)', fontSize: 20, fontWeight: 800, color: '#16181d', lineHeight: 1.05 }}>₹199</div>
            </div>
            <button type="button" className="text-link-btn" onClick={onOpenCampusTab} style={{ color: '#5b21b6' }}>
              Campus Mode <ChevronRight size={15} />
            </button>
          </div>

          <div className="dish-grid" style={{ padding: 0 }}>
            {boltDishes.map(({ item, vendor }) => (
              <div key={item.id} className="dish-card">
                <div className="dish-img-wrap">
                  <img
                    src={item.image}
                    alt={item.name}
                    loading="lazy"
                    onClick={() => onOpenVendor(vendor.id)}
                    style={{ cursor: 'pointer' }}
                  />
                  <div className="dish-img-overlay-add">
                    <AddStepper
                      compact
                      quantity={getQtyInCart(item.id)}
                      itemName={item.name}
                      onAdd={() => onQuickAddItem(item)}
                      onIncrement={() => onQuickAddItem(item)}
                      onDecrement={() => onDecrementItem(item)}
                    />
                  </div>
                </div>
                <div style={{ fontSize: 11, fontWeight: 600, color: '#686b78', marginTop: 7 }}>10–15 mins</div>
                <button
                  type="button"
                  onClick={() => onOpenVendor(vendor.id)}
                  style={{ border: 0, background: 'transparent', padding: 0, textAlign: 'left' }}
                >
                  <div style={{ display: 'flex', alignItems: 'flex-start', gap: 4, marginTop: 2 }}>
                    <FssaiMark diet={item.diet} />
                    <span className="dish-name" style={{ margin: 0, minHeight: 34 }}>{item.name}</span>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 4, fontSize: 11.5, color: '#686b78', marginTop: 3 }}>
                    <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', minWidth: 0 }}>{vendor.name}</span>
                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: 2, color: 'var(--action-green)', fontWeight: 700, flexShrink: 0 }}>
                      <Star size={10} fill="currentColor" strokeWidth={0} aria-hidden="true" />
                      {item.rating.toFixed(1)}
                    </span>
                  </div>
                </button>
                <div style={{ marginTop: 6, display: 'flex', flexDirection: 'column', gap: 2 }}>
                  {item.listPricePaise > item.pricePaise && (
                    <span className="price-strike">{formatRupees(item.listPricePaise)}</span>
                  )}
                  <div style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}>
                    <span className="tabular" style={{ fontSize: 14.5, fontWeight: 800, color: '#5b21b6' }}>
                      {formatRupees(item.pricePaise)}
                    </span>
                    <span
                      style={{
                        padding: '1px 6px',
                        borderRadius: 4,
                        background: '#f3e8ff',
                        color: '#5b21b6',
                        fontSize: 10,
                        fontWeight: 700,
                        whiteSpace: 'nowrap',
                      }}
                    >
                      Student Deal
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {boltDishes.length === 0 && (
            <div style={{ textAlign: 'center', padding: '16px 8px' }}>
              <p style={{ margin: '0 0 8px', fontSize: 13, fontWeight: 700 }}>No 15-min dishes in that category</p>
              <button type="button" className="secondary-cta-btn" onClick={() => setSelectedCategory(null)}>
                Show all Bolt dishes
              </button>
            </div>
          )}
        </div>
      </div>
    );
  }

  // ---- 99 STORE TAB (F-14 fixed: clean store99 empty state) ----
  if (activeTab === 'store99') {
    return (
      <div>
        <header className="swiggy-header bordered">
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <div>
              <Store99LogoMark label="store" />
              <div className="store99-sub">
                <DarkCheckCircle />
                <span>
                  Meals at ₹49–₹99 + <strong>Free Delivery at 3/3 Pool</strong>
                </span>
              </div>
            </div>
            <button type="button" className="veg-switch-box" aria-pressed={vegOnly} onClick={onToggleVegOnly} aria-label="Veg only filter">
              <span className="veg-switch-label">VEG</span>
              <span className="veg-switch-track">
                <span className="veg-switch-thumb"><span className="veg-switch-dot" /></span>
              </span>
            </button>
          </div>
        </header>

        <div className="section-head">
          <div>
            <h1 className="section-title">Pocket-friendly meals ({store99Dishes.length})</h1>
            <p className="section-subtitle">Yellow-tag student pricing · Tap any dish to add</p>
          </div>
        </div>

        <div className="dish-grid">
          {store99Dishes.map(({ item, vendor }) => (
            <div key={item.id} className="dish-card">
              <div className="dish-img-wrap" onClick={() => onOpenVendor(vendor.id)} style={{ cursor: 'pointer' }}>
                <img src={item.image} alt={item.name} loading="lazy" />
              </div>
              <div className="dish-meta-row">
                <FssaiMark diet={item.diet} />
                <RatingMintPill rating={item.rating} count={item.ratingCount} />
              </div>
              <button
                type="button"
                onClick={() => onOpenVendor(vendor.id)}
                style={{ border: 0, background: 'transparent', padding: 0, textAlign: 'left' }}
              >
                <div className="dish-name">{item.name}</div>
                <div style={{ fontSize: 11.5, color: 'var(--ink-secondary)' }}>{vendor.name}</div>
              </button>
              <div className="dish-action-row">
                <DealPrice pricePaise={item.pricePaise} listPricePaise={item.listPricePaise} highlight />
                <AddStepper
                  quantity={getQtyInCart(item.id)}
                  itemName={item.name}
                  onAdd={() => onQuickAddItem(item)}
                  onIncrement={() => onQuickAddItem(item)}
                  onDecrement={() => onDecrementItem(item)}
                />
              </div>
            </div>
          ))}
        </div>

        {store99Dishes.length === 0 && (
          <div className="grouped-card" style={{ textAlign: 'center', padding: 24 }}>
            <p style={{ margin: '0 0 10px', fontWeight: 700 }}>No 99 Store meals match your current Veg filter</p>
            <button type="button" className="secondary-cta-btn" onClick={onToggleVegOnly}>
              Show all items
            </button>
          </div>
        )}
      </div>
    );
  }

  // ---- EATRIGHT TAB (C-07 & C-12 fixed: real EatRight heart, interactive diet chips, EatRight hero dish!) ----
  if (activeTab === 'eatright') {
    const eatRightVendors = visibleVendors
      .filter(v => v.badge === 'eatright' || v.items.some(i => i.isEatRight))
      .sort((a, b) => (a.badge === 'eatright' ? -1 : b.badge === 'eatright' ? 1 : 0));

    return (
      <div>
        <header className="swiggy-header bordered">
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <EatRightHeartMark size={22} />
              <div>
                <h1 style={{ margin: 0, fontSize: 17, fontWeight: 700, color: '#16181d' }}>EatRight</h1>
                <div style={{ fontSize: 11.5, color: '#686b78' }}>High-protein &amp; balanced everyday meals</div>
              </div>
            </div>
            <button type="button" className="icon-circle-btn" onClick={onOpenSearch} aria-label="Search EatRight meals">
              <Search size={17} />
            </button>
          </div>
        </header>

        <div className="section-head">
          <h2 className="section-title">For every diet &amp; study day</h2>
        </div>
        <div className="filter-row" role="group" aria-label="EatRight diet filters" style={{ paddingRight: 16 }}>
          {(
            [
              { id: 'protein', label: 'High Protein 20g+' },
              { id: 'lowcal', label: 'Under 550 kcal' },
              { id: 'nosugar', label: 'No Added Sugar' },
            ] as const
          ).map(chip => {
            const active = eatRightFilter === chip.id;
            return (
              <button
                key={chip.id}
                type="button"
                className="filter-chip"
                aria-pressed={active}
                onClick={() => setEatRightFilter(chip.id)}
                style={
                  active
                    ? { borderColor: '#c4b0ff', background: 'var(--eatright-tint)', color: 'var(--eatright-purple)' }
                    : undefined
                }
              >
                {chip.label}
              </button>
            );
          })}
        </div>

        <div className="section-head">
          <h2 className="section-title">{eatRightVendors.length} EatRight kitchens nearby</h2>
        </div>
        {eatRightVendors.map(vendor => {
          const eatRightItem = vendor.items.find(i => i.isEatRight);
          return (
            <LargeEatRightCard
              key={vendor.id}
              vendor={vendor}
              heroImage={eatRightItem?.image ?? vendor.image}
              onSelect={onOpenVendor}
            />
          );
        })}
      </div>
    );
  }

  // ---- REORDER TAB (F-14 fixed + realistic copy) ----
  if (activeTab === 'reorder') {
    return (
      <div>
        <header className="swiggy-header bordered">
          <h1 style={{ margin: 0, fontSize: 18, fontWeight: 800, color: 'var(--ink-primary)' }}>Reorder</h1>
          <p style={{ margin: '2px 0 0', fontSize: 12.5, color: 'var(--ink-secondary)' }}>
            Recent orders for {student.studentName} · 1-tap add to cart
          </p>
        </header>

        <div style={{ padding: '12px 14px', display: 'flex', flexDirection: 'column', gap: 12 }}>
          {reorderHistory.map(order => (
            <article key={order.id} className="grouped-card" style={{ margin: 0 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 8 }}>
                <div>
                  <h2 style={{ margin: 0, fontSize: 15.5, fontWeight: 800 }}>{order.vendorName}</h2>
                  <div style={{ fontSize: 12, color: 'var(--ink-secondary)', marginTop: 2 }}>
                    {order.destinationLabel} · {order.placedAtLabel}
                  </div>
                </div>
                <span className="rating-mint-pill">
                  {order.status === 'completed' ? 'Delivered' : order.status === 'cancelled' ? 'Cancelled' : order.awaitingPool ? 'Waiting for pool' : 'In progress'}
                </span>
              </div>
              <hr className="menu-offer-divider" />
              <div style={{ fontSize: 13, color: 'var(--ink-primary)', lineHeight: 1.45 }}>
                {order.items.map(i => `${i.quantity} × ${i.name}`).join(', ')}
              </div>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginTop: 12 }}>
                <span className="tabular" style={{ fontSize: 14, fontWeight: 800 }}>
                  {formatRupees(order.totalPaise)}
                </span>
                <button type="button" className="pool-cta-btn" onClick={() => onReorderOrder(order)}>
                  <RotateCcw size={14} aria-hidden="true" />
                  <span>Reorder</span>
                </button>
              </div>
            </article>
          ))}
        </div>
      </div>
    );
  }

  // ---- MAIN SWIGGY FOOD HOME TAB ----
  return (
    <div>
      <header className="swiggy-header">
        <div className="location-row">
          <button type="button" className="location-trigger" onClick={onOpenLocation}>
            <span className="location-primary">
              <SwiggyLocationArrow size={15} />
              <span>{student.verified ? student.hostelZone : 'Hostel gate'}</span>
              <ChevronDown size={15} color="#16181D" aria-hidden="true" />
            </span>
            <span className="location-sub">
              {student.verified
                ? `${student.dropPoint} · ${student.campusCity}`
                : student.campusName}
            </span>
          </button>

          <div className="header-actions">
            <button
              type="button"
              className="one-pill-mini"
              onClick={onOpenCampusTab}
              aria-label={student.verified ? 'Campus mode' : 'Student Campus mode'}
            >
              <GraduationCap size={14} aria-hidden="true" />
              <span>{student.verified ? 'Campus' : 'Student'}</span>
            </button>
            <button type="button" className="icon-circle-btn" onClick={onOpenLocation} aria-label="Account and campus settings">
              <User size={17} />
            </button>
          </div>
        </div>

        <div className="search-veg-row">
          <button type="button" className="search-pill-trigger" onClick={onOpenSearch}>
            <Search size={17} color="#545764" aria-hidden="true" />
            <span className="search-pill-text">Try &apos;Pizza, Maggi or Chai&apos;</span>
            <span className="search-mic-sep" aria-hidden="true" />
            <Mic size={17} color="#FF5200" aria-hidden="true" />
          </button>

          <button
            type="button"
            className="veg-switch-box"
            aria-pressed={vegOnly}
            aria-label="Pure Veg filter"
            onClick={onToggleVegOnly}
          >
            <span className="veg-switch-label">VEG</span>
            <span className="veg-switch-track">
              <span className="veg-switch-thumb">
                <span className="veg-switch-dot" />
              </span>
            </span>
          </button>
        </div>
      </header>

      <div className="subtab-strip" role="tablist" aria-label="Food feed sections">
        {(
          [
            { id: 'all', label: 'All' },
            { id: 'store99', label: '99 store' },
            { id: 'offers', label: 'Offers' },
            { id: 'bolt', label: 'Bolt' },
            { id: 'eatright', label: 'EatRight' },
          ] as Array<{ id: FoodSubTab; label: string }>
        ).map(tab => {
          const selected = subTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={selected}
              className="subtab-btn"
              onClick={() => setSubTab(tab.id)}
            >
              {tab.label}
              {selected && <span className="subtab-indicator" aria-hidden="true" />}
            </button>
          );
        })}
      </div>

      <div className="category-rail" aria-label="Food categories">
        {FOOD_CATEGORIES.map(cat => (
          <button
            key={cat.id}
            type="button"
            className="category-item"
            aria-pressed={selectedCategory === cat.id}
            onClick={() => setSelectedCategory(prev => (prev === cat.id ? 'all' : cat.id))}
          >
            {cat.isUnder299 ? (
              <span className="under299-badge" aria-hidden="true">
                <span>under</span>
                <span>₹299</span>
              </span>
            ) : (
              <span className="category-img-wrap">
                <img src={cat.image} alt="" />
              </span>
            )}
            <span className="category-label">{cat.label}</span>
          </button>
        ))}
      </div>

      {/* Swiggy Student Rewards / Campus Card (matches uploaded media_1797847622983_f3bc5a16.jpg!) */}
      <div style={{ padding: '4px 14px 8px' }}>
        <button
          type="button"
          onClick={onOpenCampusTab}
          style={{
            width: '100%',
            border: '1px solid #e6e8ee',
            borderRadius: 18,
            padding: 0,
            background: '#ffffff',
            color: 'var(--ink-primary)',
            textAlign: 'left',
            display: 'flex',
            alignItems: 'stretch',
            justifyContent: 'space-between',
            overflow: 'hidden',
            boxShadow: 'var(--shadow-card)',
          }}
        >
          <div style={{ padding: '13px 10px 12px 15px', flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
            <div>
              <div style={{ fontFamily: 'var(--font-display)', fontSize: 15.5, fontWeight: 700, letterSpacing: '-0.02em', lineHeight: 1.2, color: '#16181d' }}>
                {student.verified ? 'Campus Mode' : 'Student Rewards'}
              </div>
              <div style={{ fontSize: 12, color: '#686b78', marginTop: 4, lineHeight: 1.38 }}>
                {student.verified
                  ? `Hostel Pool live (${primaryPoolCount}/3) · Free delivery when 3 join`
                  : 'Verify college ID to unlock Hostel Pool & campus perks!'}
              </div>
            </div>
            <div style={{ marginTop: 10, display: 'inline-flex', alignItems: 'center', gap: 3, fontSize: 12.5, fontWeight: 700, color: '#16181d' }}>
              <span>{student.verified ? 'Open Campus' : 'Explore Now'}</span>
              <ChevronRight size={14} aria-hidden="true" />
            </div>
          </div>

          <div
            aria-hidden="true"
            style={{
              width: 126,
              flexShrink: 0,
              position: 'relative',
              background: 'radial-gradient(circle at 65% 50%, #d84b58 0%, #98216c 60%, #7d1d66 100%)',
              borderRadius: '64px 0 0 64px',
              display: 'flex',
              alignItems: 'stretch',
              justifyContent: 'flex-end',
              overflow: 'hidden',
            }}
          >
            <img
              src="/images/student-rewards-card.png"
              alt=""
              style={{ width: '100%', height: '100%', objectFit: 'cover', objectPosition: 'center', transform: 'scale(1.06)', display: 'block' }}
            />
          </div>
        </button>
      </div>

      {/* 99 Store Panel (F-02 fixed: zero-bleed 106px cards + authentic 99 store emblem!) */}
      <section className="store99-panel" aria-label="99 store value dishes">
        <div className="store99-header">
          <div>
            <Store99LogoMark label="store" />
            <div className="store99-sub">
              <DarkCheckCircle />
              <span>
                Meals at ₹99 + <strong>Free Delivery at 3/3 Pool</strong>
              </span>
            </div>
          </div>
          <button type="button" className="text-link-btn" onClick={() => onSelectBottomTab('store99')}>
            View All <ChevronRight size={15} aria-hidden="true" />
          </button>
        </div>

        <div className="store99-rail">
          {store99Dishes.slice(0, 6).map(({ item, vendor }) => (
            <Store99DishTile
              key={item.id}
              item={item}
              vendorName={vendor.name}
              qtyInCart={getQtyInCart(item.id)}
              onQuickAdd={() => onQuickAddItem(item)}
              onOpenVendor={() => onOpenVendor(vendor.id)}
            />
          ))}
        </div>
      </section>

      {/* Filter & Sort Chips Row (F-06 fixed: Swiggy order with crisp `one` mark!) */}
      <div className="filter-row" role="group" aria-label="Filter and sort restaurants">
        <button
          type="button"
          className="filter-chip"
          aria-pressed={sortBy === 'rating'}
          onClick={() => setSortBy(prev => (prev === 'rating' ? 'relevance' : 'rating'))}
        >
          <span>Sort by</span>
          <ChevronDown size={14} aria-hidden="true" />
        </button>
        <button type="button" className="filter-chip" aria-pressed={oneOnly} onClick={() => setOneOnly(v => !v)}>
          <SwiggyOneMark variant="ink" size="sm" />
          <span>Extra Off</span>
        </button>
        <button
          type="button"
          className="filter-chip"
          aria-pressed={sortBy === 'fast'}
          onClick={() => setSortBy(prev => (prev === 'fast' ? 'relevance' : 'fast'))}
        >
          <Clock size={14} aria-hidden="true" />
          <span>Fast Delivery</span>
        </button>
        <button
          type="button"
          className="filter-chip"
          aria-pressed={subTab === 'store99'}
          onClick={() => setSubTab(prev => (prev === 'store99' ? 'all' : 'store99'))}
        >
          <SlidersHorizontal size={13} aria-hidden="true" />
          <span>99 Store</span>
        </button>
      </div>

      {/* Horizontal Featured Rail */}
      <div className="section-head">
        <h2 className="section-title">Top Offers Near You</h2>
      </div>
      <div className="featured-rail">
        {visibleVendors.slice(0, 4).map(vendor => (
          <button key={vendor.id} type="button" className="featured-card" onClick={() => onOpenVendor(vendor.id)}>
            <div className="featured-img-box">
              <img src={vendor.image} alt={`${vendor.name} featured dish`} loading="lazy" />
              {vendor.hasOneFreeDelivery && <span className="one-ribbon">one Free Delivery</span>}
              <div className="vendor-thumb-scrim" aria-hidden="true">
                {vendor.offerHeadline && <div className="vendor-offer-kicker">{vendor.offerHeadline}</div>}
                {vendor.offerSubline && <div className="vendor-offer-big">{vendor.offerSubline}</div>}
              </div>
            </div>
            <div className="featured-title">{vendor.name}</div>
            <div className="vendor-rating-line" style={{ fontSize: 12 }}>
              <StarCircle size={9} />
              <span>
                {vendor.rating.toFixed(1)} • {vendor.etaMins}
              </span>
            </div>
            <div className="vendor-meta-split" style={{ fontSize: 11.5 }}>
              <span className="vendor-meta-truncate">{vendor.cuisines.join(', ')}</span>
            </div>
          </button>
        ))}
      </div>

      {/* Main Restaurant List */}
      <div className="section-head">
        <div>
          <h2 className="section-title">Top {filteredVendors.length} restaurants to explore</h2>
          <p className="section-subtitle">Featured Restaurants</p>
        </div>
      </div>

      <div className="vendor-list">
        {filteredVendors.map(vendor => (
          <RestaurantRowCard
            key={vendor.id}
            vendor={vendor}
            isFavorite={favorites.includes(vendor.id)}
            pool={pools.find(p => p.vendorId === vendor.id)}
            onToggleFavorite={onToggleFavorite}
            onSelect={onOpenVendor}
          />
        ))}
        {filteredVendors.length === 0 && (
          <div className="grouped-card" style={{ margin: 0, textAlign: 'center', padding: 24 }}>
            <p style={{ margin: '0 0 10px', fontWeight: 700 }}>No restaurants match those filters</p>
            <button
              type="button"
              className="secondary-cta-btn"
              onClick={() => {
                setSelectedCategory('all');
                setSubTab('all');
                setOneOnly(false);
                setSortBy('relevance');
              }}
            >
              Clear filters
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
