import {
  Award,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  Clock,
  Coffee,
  Gift,
  GraduationCap,
  MapPin,
  Mic,
  Moon,
  Search,
  ShoppingBag,
  Sparkles,
  Store,
  Users,
  Utensils,
} from 'lucide-react';
import { useState } from 'react';
import { getCampus } from '../data/fixtures';
import { formatCountdown, formatRupees, getPoolParticipantCount, isPoolThresholdMet, STANDARD_DELIVERY_PAISE } from '../domain/pricing';
import type {
  CampusStudentContext,
  CartItem,
  DemoScenario,
  FriendPick,
  HostelPool,
  MenuItem,
  Vendor,
} from '../types/campus';
import { DarkCheckCircle, RestaurantRowCard, Store99DishTile, Store99LogoMark } from './SwiggyPrimitives';

interface CampusHomeViewProps {
  student: CampusStudentContext;
  scenario: DemoScenario;
  vendors: Vendor[];
  pools: HostelPool[];
  friendPicks: FriendPick[];
  rewardBalance: number;
  cart: CartItem[];
  favorites: string[];
  vegOnly: boolean;
  onToggleVegOnly: () => void;
  onToggleFriendsOptIn: () => void;
  onOpenLocation: () => void;
  onOpenSearch: () => void;
  onOpenRewards: () => void;
  onOpenReferFriends: () => void;
  onOpenPoolDetail: (poolId: string) => void;
  onOpenVendor: (vendorId: string) => void;
  onOpenInstamart: () => void;
  onOpenStudyTables: () => void;
  onToggleFavorite: (vendorId: string) => void;
  onQuickAddItem: (item: MenuItem) => void;
}

type CampusFilter = 'all' | 'pickup' | 'pool' | 'under99' | 'rated';

export function CampusHomeView({
  student,
  scenario,
  vendors,
  pools,
  friendPicks,
  rewardBalance,
  cart,
  favorites,
  vegOnly,
  onToggleVegOnly,
  onToggleFriendsOptIn,
  onOpenLocation,
  onOpenSearch,
  onOpenRewards,
  onOpenReferFriends,
  onOpenPoolDetail,
  onOpenVendor,
  onOpenInstamart,
  onOpenStudyTables,
  onToggleFavorite,
  onQuickAddItem,
}: CampusHomeViewProps) {
  const [activeFilter, setActiveFilter] = useState<CampusFilter>('all');

  const primaryPool = pools[0];
  const poolCount = primaryPool ? getPoolParticipantCount(primaryPool) : 0;
  const poolTarget = primaryPool?.targetParticipants ?? 3;
  const poolMet = primaryPool ? isPoolThresholdMet(primaryPool) : false;
  const poolPct = primaryPool ? Math.min(100, Math.round((poolCount / poolTarget) * 100)) : 0;
  const remainingToFill = Math.max(0, poolTarget - poolCount);

  const festVendors = scenario === 'fest' ? vendors.filter(v => v.isFestVendor) : [];
  const campusVendors = vendors
    .filter(v => v.isCampusVendor && !v.isFestVendor)
    .filter(v => {
      if (scenario === 'late-night' && !v.isOpenLateNight) return false;
      if (vegOnly && !v.items.some(i => i.diet === 'veg')) return false;
      if (activeFilter === 'pickup' && !v.supportsPickup) return false;
      if (activeFilter === 'pool' && !v.supportsPool) return false;
      if (activeFilter === 'under99' && !v.items.some(i => i.pricePaise <= 9900)) return false;
      if (activeFilter === 'rated' && v.rating < 4.5) return false;
      return true;
    });

  const campusUnder99 = vendors
    .filter(v => v.isCampusVendor && (scenario === 'fest' || !v.isFestVendor))
    .flatMap(vendor =>
      vendor.items
        .filter(i => i.pricePaise <= 9900 && (!vegOnly || i.diet === 'veg'))
        .map(item => ({ item, vendor })),
    );

  const getQtyInCart = (itemId: string) =>
    cart.filter(entry => entry.item.id === itemId).reduce((sum, e) => sum + e.quantity, 0);

  const festName = getCampus(student.campusId).festName;

  return (
    <div>
      <header className="swiggy-header">
        <div className="location-row">
          <button type="button" className="location-trigger" onClick={onOpenLocation}>
            <span className="location-primary">
              <GraduationCap size={17} color="#FF5200" aria-hidden="true" />
              <span>{student.campusName}</span>
              <ChevronDown size={15} color="#1B1E24" aria-hidden="true" />
            </span>
            <span className="location-sub">
              {student.hostelZone} · {student.dropPoint}
            </span>
          </button>

          <div className="header-actions">
            <button
              type="button"
              className="one-pill-mini tabular"
              onClick={onOpenRewards}
              aria-label={`${rewardBalance} pts, open Campus Rewards`}
            >
              <Award size={14} aria-hidden="true" />
              <span>{rewardBalance} pts</span>
            </button>
          </div>
        </div>

        <div className="search-veg-row">
          <button type="button" className="search-pill-trigger" onClick={onOpenSearch}>
            <Search size={17} color="#545764" aria-hidden="true" />
            <span className="search-pill-text">Search campus eateries, Maggi, Pizza</span>
            <span className="search-mic-sep" aria-hidden="true" />
            <Mic size={17} color="#FF5200" aria-hidden="true" />
          </button>

          <button
            type="button"
            className="veg-switch-box"
            aria-pressed={vegOnly}
            aria-label="Veg only filter"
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

      {/* Quick Campus Utility Rail */}
      <div className="quick-campus-pills" aria-label="Campus quick modes">
        <button
          type="button"
          className={`campus-utility-pill${activeFilter === 'pool' ? ' active' : ''}`}
          onClick={() => (primaryPool ? onOpenPoolDetail(primaryPool.id) : setActiveFilter('pool'))}
        >
          <Users size={14} color="#C93E00" aria-hidden="true" />
          <span>
            Hostel Pool ({poolCount}/{poolTarget})
          </span>
        </button>
        <button
          type="button"
          className={`campus-utility-pill${activeFilter === 'pickup' ? ' active' : ''}`}
          onClick={() => setActiveFilter(prev => (prev === 'pickup' ? 'all' : 'pickup'))}
        >
          <Store size={14} color="#127A4A" aria-hidden="true" />
          <span>Skip Queue</span>
        </button>
        <button type="button" className="campus-utility-pill" onClick={onOpenInstamart}>
          <ShoppingBag size={14} color="#5C38B8" aria-hidden="true" />
          <span>Instamart 12m</span>
        </button>
        <button type="button" className="campus-utility-pill" onClick={onOpenStudyTables}>
          <Coffee size={14} color="#1B1E24" aria-hidden="true" />
          <span>Study Tables</span>
        </button>
      </div>

      {/* Contextual Fest Mode Banner + Immediate Live Fest Stalls (C-20 fixed: stalls directly under Fest banner!) */}
      {scenario === 'fest' && (
        <>
          <section className="fest-banner" aria-label="Live Campus Fest Mode">
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
              <span
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 5,
                  padding: '3px 9px',
                  borderRadius: 999,
                  background: 'rgba(255,225,53,0.18)',
                  color: '#FFE135',
                  fontSize: 11,
                  fontWeight: 800,
                }}
              >
                <Sparkles size={12} aria-hidden="true" />
                {festName} Fest Mode · Live
              </span>
              <span style={{ fontSize: 11.5, color: 'rgba(255,255,255,0.85)', fontWeight: 600 }}>
                Main Stage
              </span>
            </div>
            <h1 style={{ margin: '2px 0 0', fontSize: 18, fontWeight: 700, letterSpacing: '-0.02em' }}>
              Skip the stall queue at {festName}
            </h1>
            <p style={{ margin: 0, fontSize: 12.5, color: 'rgba(255,255,255,0.88)', lineHeight: 1.4 }}>
              Order ahead from {festVendors.length} live pop-up stalls and collect with your counter code.
            </p>
          </section>

          {festVendors.length > 0 && (
            <section aria-label="Fest pop-up stalls">
              <div className="section-head">
                <div>
                  <h2 className="section-title">Live Fest Stalls · Order Ahead</h2>
                  <p className="section-subtitle">Timed pickup slots · Zero counter queue</p>
                </div>
              </div>
              <div className="vendor-list">
                {festVendors.map(vendor => (
                  <RestaurantRowCard
                    key={vendor.id}
                    vendor={vendor}
                    isFavorite={favorites.includes(vendor.id)}
                    onToggleFavorite={onToggleFavorite}
                    onSelect={onOpenVendor}
                  />
                ))}
              </div>
            </section>
          )}
        </>
      )}

      {/* Contextual AfterDark Banner */}
      {scenario === 'late-night' && (
        <section className="afterdark-banner" aria-label="AfterDark Late Night Campus Offers">
          <div>
            <div style={{ display: 'inline-flex', alignItems: 'center', gap: 5, fontSize: 11, fontWeight: 800, color: '#FFE135' }}>
              <Moon size={12} aria-hidden="true" />
              AfterDark · 11 PM – 3 AM
            </div>
            <div style={{ fontSize: 16, fontWeight: 800, marginTop: 3 }}>Late-night study kitchens open</div>
            <div style={{ fontSize: 12, color: 'rgba(255,255,255,0.84)', marginTop: 2 }}>
              {campusVendors.length} campus kitchens open · Hostel gate drop active
            </div>
          </div>
        </section>
      )}

      {/* ABOVE-THE-FOLD HERO MOMENT: Swiggy-Native Hostel Pool Card */}
      {primaryPool && (
        <section
          className={`campus-hero-strip${poolMet ? ' threshold-met' : ''}${primaryPool.status === 'expired' ? ' expired' : ''}`}
          aria-label="Active Hostel Pool"
        >
          <div className="pool-card-topbar">
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5, fontSize: 12, fontWeight: 700, color: poolMet ? 'var(--rating-mint-text)' : 'var(--brand-orange-dark)' }}>
              {poolMet ? <CheckCircle2 size={14} aria-hidden="true" /> : <Users size={14} aria-hidden="true" />}
              {primaryPool.status === 'expired'
                ? 'Pool closed'
                : poolMet
                  ? 'Free delivery unlocked'
                  : `Free delivery at ${poolTarget}/${poolTarget}`}
            </span>
            <span className="pool-timer-badge" title={`Pool closes in ${formatCountdown(primaryPool.cutoffSecondsRemaining)}`}>
              <Clock size={11} aria-hidden="true" />
              <span>{primaryPool.status === 'expired' ? '00:00' : formatCountdown(primaryPool.cutoffSecondsRemaining)}</span>
            </span>
          </div>

          <div className="pool-card-body">
            <h2 className="pool-title">
              {primaryPool.vendorName} → {student.hostelZone} gate
            </h2>
            <p className="pool-sub">
              {primaryPool.status === 'expired'
                ? `Closed with ${poolCount} of ${poolTarget}. Normal ${formatRupees(STANDARD_DELIVERY_PAISE)} delivery applies.`
                : poolMet
                  ? `All ${poolTarget} students joined · ₹0 delivery, everyone pays for their own order.`
                  : `Order together, pay alone. Delivery is free when ${poolTarget} hostelmates join.`}
            </p>

            <div
              className="pool-progress-track"
              role="progressbar"
              aria-valuenow={poolCount}
              aria-valuemin={0}
              aria-valuemax={poolTarget}
              aria-label="Hostel Pool progress"
            >
              <div className={`pool-progress-fill${poolMet ? ' met' : ''}`} style={{ width: `${poolPct}%` }} />
            </div>

            <div className="pool-foot-row">
              <div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 7 }}>
                  <span className="pool-count-text">
                    {poolCount}/{poolTarget} pooled{primaryPool.userJoined ? ' · You joined' : ''}
                  </span>
                  <span className="pool-seat-dots" style={{ marginTop: 0 }} aria-hidden="true">
                    {Array.from({ length: poolTarget }).map((_, i) => (
                      <span
                        key={i}
                        className={`pool-seat-dot${i < poolCount ? ' filled' : ''}${poolMet ? ' met' : ''}`}
                      />
                    ))}
                  </span>
                </div>
                <div style={{ fontSize: 11.5, fontWeight: 600, color: poolMet ? 'var(--rating-mint-text)' : 'var(--brand-orange-dark)', marginTop: 2 }}>
                  {poolMet
                    ? 'One shared rider to the hostel gate'
                    : primaryPool.status === 'expired'
                      ? 'This pool did not fill'
                      : `${remainingToFill} more ${remainingToFill === 1 ? 'person' : 'people'} for free delivery`}
                </div>
              </div>

              <button
                type="button"
                className={`pool-cta-btn${poolMet ? ' green' : ''}`}
                onClick={() => onOpenPoolDetail(primaryPool.id)}
              >
                {primaryPool.status === 'expired'
                  ? 'Order now'
                  : primaryPool.userJoined
                    ? 'Order in pool'
                    : 'Join pool'}
              </button>
            </div>
          </div>
        </section>
      )}

      {/* Fest stalls rendered above Hostel Pool when scenario === 'fest' */}

      {/* Campus Eats Discovery Filters */}
      <div className="section-head">
        <div>
          <h2 className="section-title">Campus Eats · {student.campusName}</h2>
          <p className="section-subtitle">
            {scenario === 'late-night' ? 'Open now for late-night study' : 'Pickup counters & approved hostel gate drops'}
          </p>
        </div>
      </div>

      <div className="filter-row" role="group" aria-label="Filter campus eateries">
        {(
          [
            { id: 'all', label: 'All open' },
            { id: 'pickup', label: 'Skip queue' },
            { id: 'pool', label: 'Hostel Pool' },
            { id: 'under99', label: 'Under ₹99' },
            { id: 'rated', label: 'Top rated 4.5+' },
          ] as Array<{ id: CampusFilter; label: string }>
        ).map(chip => (
          <button
            key={chip.id}
            type="button"
            className="filter-chip"
            aria-pressed={activeFilter === chip.id}
            onClick={() => setActiveFilter(chip.id)}
          >
            {chip.label}
          </button>
        ))}
      </div>

      {/* Campus Eateries List */}
      <div className="vendor-list">
        {campusVendors.map(vendor => (
          <RestaurantRowCard
            key={vendor.id}
            vendor={vendor}
            isFavorite={favorites.includes(vendor.id)}
            pool={pools.find(p => p.vendorId === vendor.id)}
            onToggleFavorite={onToggleFavorite}
            onSelect={onOpenVendor}
          />
        ))}
        {campusVendors.length === 0 && (
          <div className="grouped-card" style={{ margin: 0, textAlign: 'center', padding: 20 }}>
            <p style={{ margin: '0 0 10px', fontWeight: 700 }}>No campus eateries match this filter right now</p>
            <button type="button" className="secondary-cta-btn" onClick={() => setActiveFilter('all')}>
              Show all campus eateries
            </button>
          </div>
        )}
      </div>

      {/* Campus 99 Store Value Rail */}
      <section className="store99-panel" aria-label="Campus deals under 99 rupees">
        <div className="store99-header">
          <div>
            <Store99LogoMark label="Campus Value" />
            <div className="store99-sub">
              <DarkCheckCircle />
              <span>
                Student staples at ₹49–₹99 · <strong>Zero queue pickup</strong>
              </span>
            </div>
          </div>
        </div>
        <div className="store99-rail">
          {campusUnder99.slice(0, 6).map(({ item, vendor }) => (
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

      {/* Campus Picks — Opt-in Friends & Trends */}
      <section aria-label="Campus Picks from opted-in friends">
        <div className="section-head">
          <div>
            <h2 className="section-title">Campus Picks &amp; Trends</h2>
            <p className="section-subtitle">
              {student.friendsOptIn ? 'Opted-in campus friends' : 'Popular orders across hostels this week'}
            </p>
          </div>
          <button type="button" className="text-link-btn" onClick={onToggleFriendsOptIn}>
            {student.friendsOptIn ? 'Friends: On' : 'Friends: Off'}
          </button>
        </div>

        <div className="picks-rail">
          {friendPicks.map(pick => {
            const vendor = vendors.find(v => v.id === pick.vendorId);
            const item = vendor?.items.find(i => i.id === pick.itemId);
            if (!vendor || !item) return null;
            return (
              <button
                key={pick.id}
                type="button"
                className="pick-card"
                onClick={() => onOpenVendor(vendor.id)}
              >
                <div className="pick-friend-row">
                  <span className="avatar-stack" aria-hidden="true">
                    {pick.initials.map(init => (
                      <span key={init} className="avatar-dot">
                        {init}
                      </span>
                    ))}
                  </span>
                  <span style={{ fontSize: 12, fontWeight: 700, color: 'var(--ink-primary)' }}>
                    {student.friendsOptIn ? `Recommended by ${pick.friendNames}` : `Trending at ${student.campusName}`}
                  </span>
                </div>
                <p style={{ margin: 0, fontSize: 12, color: 'var(--ink-secondary)', lineHeight: 1.38 }}>
                  &ldquo;{pick.note}&rdquo;
                </p>
                <div className="pick-dish-row">
                  <img src={item.image} alt={item.name} className="pick-dish-img" loading="lazy" />
                  <div style={{ minWidth: 0, flex: 1 }}>
                    <div style={{ fontSize: 13, fontWeight: 800, color: 'var(--ink-primary)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                      {item.name}
                    </div>
                    <div style={{ fontSize: 11.5, color: 'var(--ink-secondary)' }}>
                      {vendor.name} · {formatRupees(item.pricePaise)}
                    </div>
                    <div style={{ fontSize: 11, fontWeight: 700, color: 'var(--rating-mint-text)', marginTop: 2 }}>
                      {pick.orderedThisWeek} hostel orders this week
                    </div>
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* Also in Campus Mode: Instamart, Study Tables, Rewards Dashboard & Refer Friends */}
      <section aria-label="More on Swiggy Campus" style={{ padding: '4px 14px 20px' }}>
        <h2 className="section-title" style={{ marginBottom: 10 }}>
          Also in Campus Mode
        </h2>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap: 10 }}>
          <button
            type="button"
            className="grouped-card"
            onClick={onOpenInstamart}
            style={{ margin: 0, textAlign: 'left', display: 'flex', flexDirection: 'column', gap: 6, padding: 12 }}
          >
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5, fontSize: 11.5, fontWeight: 700, color: '#5C38B8' }}>
              <ShoppingBag size={14} aria-hidden="true" />
              Instamart · 12m
            </span>
            <span style={{ fontSize: 14, fontWeight: 800, color: 'var(--ink-primary)' }}>Hostel Essentials</span>
            <span style={{ fontSize: 11.5, color: 'var(--ink-secondary)', lineHeight: 1.35 }}>
              Protein shakes, study snacks &amp; coffee to parcel desk
            </span>
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: 2, fontSize: 12, fontWeight: 700, color: 'var(--brand-orange-text)', marginTop: 'auto' }}>
              Browse <ChevronRight size={14} aria-hidden="true" />
            </span>
          </button>

          <button
            type="button"
            className="grouped-card"
            onClick={onOpenStudyTables}
            style={{ margin: 0, textAlign: 'left', display: 'flex', flexDirection: 'column', gap: 6, padding: 12 }}
          >
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5, fontSize: 11.5, fontWeight: 700, color: 'var(--action-green)' }}>
              <Utensils size={14} aria-hidden="true" />
              Dineout Campus
            </span>
            <span style={{ fontFamily: 'var(--font-display)', fontSize: 14, fontWeight: 700, color: 'var(--ink-primary)' }}>Study Tables</span>
            <span style={{ fontSize: 11.5, color: '#686b78', lineHeight: 1.35 }}>
              1-hr cafe tables for 2–6 with Wi-Fi
            </span>
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: 2, fontSize: 12, fontWeight: 700, color: 'var(--brand-orange-text)', marginTop: 'auto' }}>
              Reserve <ChevronRight size={14} aria-hidden="true" />
            </span>
          </button>
        </div>

        {/* Rich Campus Rewards Dashboard Entry */}
        <button
          type="button"
          className="grouped-card"
          onClick={onOpenRewards}
          style={{
            margin: '10px 0 0',
            width: '100%',
            textAlign: 'left',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 10,
            background: 'linear-gradient(125deg, #2a0d38 0%, #6d1f57 62%, #d9522e 100%)',
            borderColor: 'transparent',
            color: '#ffffff',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 11 }}>
            <img
              src="/images/student-boy-badge.png"
              alt=""
              style={{
                width: 44,
                height: 44,
                borderRadius: 12,
                objectFit: 'cover',
                objectPosition: 'top center',
                border: '1.5px solid rgba(255,255,255,0.28)',
                flexShrink: 0,
              }}
            />
            <div>
              <div style={{ fontFamily: 'var(--font-display)', fontSize: 14.5, fontWeight: 700 }}>
                Campus Rewards · {rewardBalance} pts
              </div>
              <div style={{ fontSize: 12, color: 'rgba(255,255,255,0.86)', marginTop: 2 }}>
                View savings dashboard, perks &amp; earn +50 referral pts
              </div>
            </div>
          </div>
          <ChevronRight size={18} color="#FFE135" aria-hidden="true" />
        </button>

        {/* Refer Your Friends Quick Strip */}
        <button
          type="button"
          className="grouped-card"
          onClick={onOpenReferFriends}
          style={{
            margin: '10px 0 0',
            width: '100%',
            textAlign: 'left',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 10,
            background: 'var(--brand-orange-tint)',
            borderColor: 'var(--brand-orange-border)',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <Gift size={20} color="#C93E00" style={{ flexShrink: 0 }} aria-hidden="true" />
            <div>
              <div style={{ fontSize: 13.5, fontWeight: 800, color: 'var(--ink-primary)' }}>
                Refer hostelmates · Earn +50 pts each
              </div>
              <div style={{ fontSize: 11.5, color: 'var(--brand-orange-dark)' }}>
                Share your {student.campusName} invite code &amp; unlock bonus rewards
              </div>
            </div>
          </div>
          <ChevronRight size={17} color="#C93E00" aria-hidden="true" />
        </button>

        <div
          style={{
            marginTop: 10,
            padding: '9px 12px',
            borderRadius: 12,
            background: 'var(--surface-subtle)',
            fontSize: 11.5,
            color: 'var(--ink-secondary)',
            display: 'flex',
            alignItems: 'center',
            gap: 7,
          }}
        >
          <MapPin size={14} color="#545764" aria-hidden="true" />
          <span>Deliveries hand off at approved gate &amp; hostel parcel points</span>
        </div>
      </section>
    </div>
  );
}
