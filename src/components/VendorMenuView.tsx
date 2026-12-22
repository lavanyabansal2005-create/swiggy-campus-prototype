import { ArrowLeft, Award, Check, Clock, Heart, Mic, Minus, Plus, Search, Star, Store, Truck, Users, X } from 'lucide-react';
import { useState } from 'react';
import { formatCountdown, formatRupees, getPoolParticipantCount, isPoolThresholdMet } from '../domain/pricing';
import type {
  CartItem,
  CustomizationOption,
  FulfillmentMode,
  HostelPool,
  MenuItem,
  Vendor,
} from '../types/campus';
import { AddStepper, BottomSheet, DealPrice, EatRightHeartMark, FssaiMark, OfferStarburstMark, RatingMintPill } from './SwiggyPrimitives';

interface VendorMenuViewProps {
  vendor: Vendor;
  pool?: HostelPool;
  cart: CartItem[];
  fulfillment: FulfillmentMode;
  isFavorite: boolean;
  onBack: () => void;
  onToggleFavorite: (vendorId: string) => void;
  onSelectFulfillment: (mode: FulfillmentMode) => void;
  onAddItem: (item: MenuItem, customizations?: CustomizationOption[], quantity?: number) => void;
  onDecrementItem: (item: MenuItem) => void;
  onOpenPoolDetail: (poolId: string) => void;
}

export function VendorMenuView({
  vendor,
  pool,
  cart,
  fulfillment,
  isFavorite,
  onBack,
  onToggleFavorite,
  onSelectFulfillment,
  onAddItem,
  onDecrementItem,
  onOpenPoolDetail,
}: VendorMenuViewProps) {
  const [query, setQuery] = useState('');
  const [dietFilter, setDietFilter] = useState<'all' | 'veg' | 'non-veg'>('all');
  const [bestsellerOnly, setBestsellerOnly] = useState(false);
  const [eatRightOnly, setEatRightOnly] = useState(false);

  // Authentic Swiggy Dish Customization Sheet state (matching media_1797848036900_24ab1622.jpg!)
  const [customizingItem, setCustomizingItem] = useState<MenuItem | null>(null);
  const [singleSelections, setSingleSelections] = useState<Record<string, string>>({});
  const [multiSelections, setMultiSelections] = useState<Record<string, string[]>>({});
  const [sheetQty, setSheetQty] = useState(1);

  const poolCount = pool ? getPoolParticipantCount(pool) : 0;
  const poolTarget = pool?.targetParticipants ?? 3;
  const poolMet = pool ? isPoolThresholdMet(pool) : false;

  const getQtyInCart = (itemId: string) =>
    cart.filter(e => e.item.id === itemId).reduce((sum, e) => sum + e.quantity, 0);

  const filteredItems = vendor.items.filter(item => {
    if (dietFilter !== 'all' && item.diet !== dietFilter) return false;
    if (bestsellerOnly && !item.isBestseller) return false;
    if (eatRightOnly && !item.isEatRight) return false;
    if (query.trim()) {
      const q = query.trim().toLowerCase();
      if (!item.name.toLowerCase().includes(q) && !item.category.toLowerCase().includes(q)) return false;
    }
    return true;
  });

  const openCustomizationSheet = (item: MenuItem) => {
    if (item.customizationGroups && item.customizationGroups.length > 0) {
      const initSingle: Record<string, string> = {};
      const initMulti: Record<string, string[]> = {};
      for (const group of item.customizationGroups) {
        if (group.type === 'single' && group.options[0]) {
          initSingle[group.id] = group.options[0].id;
        } else {
          initMulti[group.id] = [];
        }
      }
      setSingleSelections(initSingle);
      setMultiSelections(initMulti);
      setSheetQty(1);
      setCustomizingItem(item);
      return;
    }
    onAddItem(item);
  };

  const getSelectedOptions = (): CustomizationOption[] => {
    if (!customizingItem?.customizationGroups) return [];
    const chosen: CustomizationOption[] = [];
    for (const group of customizingItem.customizationGroups) {
      if (group.type === 'single') {
        const opt = group.options.find(o => o.id === singleSelections[group.id]) ?? group.options[0];
        if (opt) chosen.push(opt);
      } else {
        const ids = multiSelections[group.id] ?? [];
        for (const opt of group.options) {
          if (ids.includes(opt.id)) chosen.push(opt);
        }
      }
    }
    return chosen;
  };

  const selectedCustomOpts = getSelectedOptions();
  const sheetAddonPaise = selectedCustomOpts.reduce((sum, o) => sum + o.pricePaise, 0);
  const sheetUnitPaise = (customizingItem?.pricePaise ?? 0) + sheetAddonPaise;
  const sheetTotalPaise = sheetUnitPaise * sheetQty;

  const confirmCustomization = () => {
    if (!customizingItem) return;
    onAddItem(customizingItem, selectedCustomOpts, sheetQty);
    setCustomizingItem(null);
  };

  const toggleMultiOption = (groupId: string, optId: string) => {
    setMultiSelections(prev => {
      const current = prev[groupId] ?? [];
      const next = current.includes(optId) ? current.filter(id => id !== optId) : [...current, optId];
      return { ...prev, [groupId]: next };
    });
  };

  const selectAllMulti = (groupId: string, allIds: string[]) => {
    setMultiSelections(prev => {
      const current = prev[groupId] ?? [];
      const allSelected = current.length === allIds.length;
      return { ...prev, [groupId]: allSelected ? [] : allIds };
    });
  };

  return (
    <div>
      {/* Curved Dark Header matching archive-2/11 & 19 */}
      <header className="menu-dark-header">
        <div className="menu-top-bar">
          <button type="button" className="dark-icon-btn" onClick={onBack} aria-label="Go back">
            <ArrowLeft size={19} />
          </button>
          <div style={{ display: 'flex', gap: 8 }}>
            <button
              type="button"
              className="dark-icon-btn"
              onClick={() => onToggleFavorite(vendor.id)}
              aria-label={isFavorite ? `Remove ${vendor.name} from favorites` : `Save ${vendor.name}`}
              aria-pressed={isFavorite}
            >
              <Heart size={18} fill={isFavorite ? '#FF5200' : 'none'} color={isFavorite ? '#FF5200' : '#FFFFFF'} />
            </button>
          </div>
        </div>

        <div className="menu-summary-card">
          <div className="menu-summary-top">
            <div style={{ minWidth: 0, flex: 1 }}>
              <h1 style={{ margin: 0, fontSize: 19, fontWeight: 800, letterSpacing: '-0.02em', lineHeight: 1.2 }}>
                {vendor.name}
              </h1>
              <div style={{ fontSize: 12.5, fontWeight: 600, color: 'var(--ink-secondary)', marginTop: 4 }}>
                {vendor.supportsPickup ? `Pickup ${vendor.pickupMins}` : vendor.etaMins} | {vendor.locality}
              </div>
              <div style={{ fontSize: 12, color: 'var(--ink-muted)', marginTop: 2 }}>{vendor.cuisines.join(', ')}</div>
            </div>
            <div className="menu-rating-box">
              <span className="menu-rating-green">
                <span>{vendor.rating.toFixed(1)}</span>
                <Star size={11} fill="#FFFFFF" strokeWidth={0} aria-hidden="true" />
              </span>
              <span className="menu-rating-count">{vendor.ratingCountLabel} ratings</span>
            </div>
          </div>

          <hr className="menu-offer-divider" />

          <div className="menu-offer-row">
            <OfferStarburstMark size={28} />
            <div style={{ minWidth: 0, flex: 1 }}>
              <div style={{ fontSize: 13, fontWeight: 800, color: '#16181d', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                {vendor.supportsPool ? 'Free delivery at 3/3 Hostel Pool' : vendor.offerBanner ?? 'Student deal pricing active'}
              </div>
              <div style={{ fontSize: 11.5, fontWeight: 500, color: '#686b78', marginTop: 1 }}>
                {vendor.supportsPool
                  ? 'Order together, pay alone'
                  : vendor.isFestVendor
                    ? 'Live Fest Stall · Skip counter queue'
                    : vendor.offerCode
                      ? `Use code ${vendor.offerCode} on select items`
                      : 'Campus Mode · Student pricing'}
              </div>
            </div>
            <div aria-hidden="true" style={{ display: 'inline-flex', alignItems: 'center', gap: 4, flexShrink: 0 }}>
              <span style={{ width: 6, height: 6, borderRadius: 999, background: '#FF5200' }} />
              <span style={{ width: 5, height: 5, borderRadius: 999, background: '#d4d8e0' }} />
            </div>
          </div>
        </div>

        <div className="menu-header-strip">
          {pool && pool.status !== 'expired' ? (
            <>
              <Users size={14} color="#FFE135" aria-hidden="true" />
              <span>
                Pool {poolCount}/{poolTarget} ·{' '}
                {poolMet ? 'Free delivery unlocked' : `Free delivery at ${poolTarget}/${poolTarget}`}
              </span>
              <button
                type="button"
                onClick={() => onOpenPoolDetail(pool.id)}
                style={{
                  border: 0,
                  background: 'rgba(255,255,255,0.18)',
                  color: '#FFFFFF',
                  borderRadius: 999,
                  minHeight: 30,
                  padding: '4px 12px',
                  fontSize: 11.5,
                  fontWeight: 700,
                }}
              >
                Details
              </button>
            </>
          ) : (
            <>
              <span>
                {vendor.isFestVendor
                  ? `Collect at ${vendor.pickupCounter}`
                  : vendor.hasOneFreeDelivery
                    ? 'Free delivery on orders above ₹149'
                    : 'Campus Express Pickup · ₹0 fee'}
              </span>
              {vendor.hasOneFreeDelivery && (
                <span style={{ padding: '2px 7px', borderRadius: 999, background: '#E5433B', fontSize: 10.5, fontWeight: 800 }}>
                  one
                </span>
              )}
            </>
          )}
        </div>
      </header>

      {/* Fulfillment Selector */}
      {(vendor.supportsPool || vendor.supportsPickup) && (
        <div className="fulfillment-bar" role="group" aria-label="Choose order fulfillment mode">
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
                {poolMet ? 'Free delivery' : pool.status === 'expired' ? 'Closed' : `${poolCount}/${poolTarget} joined (${formatCountdown(pool.cutoffSecondsRemaining)})`}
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
                Skip Queue
              </span>
              <span className="fulfillment-opt-sub">Pickup · ₹0</span>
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
      )}

      {/* Search within Restaurant (C-11 fixed: right search + divider + orange mic matching archive-2/11!) */}
      <div className="menu-search-bar">
        <label htmlFor="menu-dish-search" className="sr-only">
          Search dishes in {vendor.name}
        </label>
        <input
          id="menu-dish-search"
          type="search"
          className="menu-search-input"
          placeholder={`Search in ${vendor.name}`}
          value={query}
          onChange={e => setQuery(e.target.value)}
        />
        {query ? (
          <button
            type="button"
            onClick={() => setQuery('')}
            aria-label="Clear dish search"
            style={{ border: 0, background: 'transparent', padding: 4, display: 'inline-flex' }}
          >
            <X size={16} color="#545764" />
          </button>
        ) : (
          <>
            <Search size={17} color="#545764" aria-hidden="true" />
            <span className="search-mic-sep" aria-hidden="true" />
            <Mic size={17} color="#FF5200" aria-hidden="true" />
          </>
        )}
      </div>

      {/* Diet & Bestseller Filter Chips (C-11 & C-12 fixed: compact Veg/Non-Veg pill switches + EatRight heart!) */}
      <div className="filter-row" role="group" aria-label="Menu dish filters">
        <button
          type="button"
          className="filter-chip"
          aria-pressed={dietFilter === 'veg'}
          aria-label="Veg only"
          onClick={() => setDietFilter(prev => (prev === 'veg' ? 'all' : 'veg'))}
          style={{ padding: '0 10px' }}
        >
          <span
            aria-hidden="true"
            style={{
              width: 28,
              height: 16,
              borderRadius: 999,
              background: dietFilter === 'veg' ? 'var(--action-green)' : '#dfe3ea',
              display: 'inline-flex',
              alignItems: 'center',
              padding: 1,
            }}
          >
            <span style={{ display: 'inline-flex', transform: dietFilter === 'veg' ? 'translateX(12px)' : 'none', transition: 'transform 160ms var(--ease-out)' }}>
              <FssaiMark diet="veg" />
            </span>
          </span>
        </button>
        {vendor.items.some(i => i.diet === 'non-veg') && (
          <button
            type="button"
            className="filter-chip"
            aria-pressed={dietFilter === 'non-veg'}
            aria-label="Non-veg only"
            onClick={() => setDietFilter(prev => (prev === 'non-veg' ? 'all' : 'non-veg'))}
            style={{ padding: '0 10px' }}
          >
            <span
              aria-hidden="true"
              style={{
                width: 28,
                height: 16,
                borderRadius: 999,
                background: dietFilter === 'non-veg' ? '#b42318' : '#dfe3ea',
                display: 'inline-flex',
                alignItems: 'center',
                padding: 1,
              }}
            >
              <span style={{ display: 'inline-flex', transform: dietFilter === 'non-veg' ? 'translateX(12px)' : 'none', transition: 'transform 160ms var(--ease-out)' }}>
                <FssaiMark diet="non-veg" />
              </span>
            </span>
          </button>
        )}
        <button
          type="button"
          className="filter-chip"
          aria-pressed={bestsellerOnly}
          onClick={() => setBestsellerOnly(v => !v)}
        >
          <Award size={14} color="#C93E00" aria-hidden="true" />
          <span>Bestseller</span>
        </button>
        {vendor.items.some(i => i.isEatRight) && (
          <button
            type="button"
            className="filter-chip"
            aria-pressed={eatRightOnly}
            onClick={() => setEatRightOnly(v => !v)}
          >
            <EatRightHeartMark size={15} />
            <span>EatRight</span>
          </button>
        )}
      </div>

      {/* Menu Section Heading */}
      <div className="section-head">
        <h2 className="section-title">
          {query ? `Matching dishes (${filteredItems.length})` : `Recommended (${filteredItems.length})`}
        </h2>
        {vendor.supportsPickup && (
          <span style={{ fontSize: 11.5, fontWeight: 700, color: 'var(--rating-mint-text)', display: 'inline-flex', alignItems: 'center', gap: 4 }}>
            <Clock size={12} aria-hidden="true" />
            Ready in {vendor.pickupMins}
          </span>
        )}
      </div>

      {/* 2-Column Dish Grid (F-09 fixed: aligned heights + Customisable centered under ADD!) */}
      {filteredItems.length > 0 ? (
        <div className="dish-grid">
          {filteredItems.map(item => {
            const hasCustom = Boolean(item.customizationGroups && item.customizationGroups.length > 0);
            return (
              <article key={item.id} className="dish-card">
                <button
                  type="button"
                  className="dish-img-wrap"
                  onClick={() => openCustomizationSheet(item)}
                  aria-label={`Customize ${item.name}`}
                  style={{ border: 0, padding: 0, cursor: 'pointer', display: 'block' }}
                >
                  <img src={item.image} alt={item.name} loading="lazy" />
                </button>

                <div className="dish-meta-row">
                  <div style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                    <FssaiMark diet={item.diet} />
                    {item.isBestseller && <span className="bestseller-tag">★ Bestseller</span>}
                  </div>
                  <RatingMintPill rating={item.rating} count={item.ratingCount} />
                </div>

                <h3 className="dish-name">{item.name}</h3>

                <div className="dish-nutrition" style={{ minHeight: 16 }}>
                  {item.nutritionSample ?? ''}
                </div>

                <div className="dish-action-row" style={{ alignItems: 'flex-end' }}>
                  <div style={{ paddingBottom: 14 }}>
                    <DealPrice
                      pricePaise={item.pricePaise}
                      listPricePaise={item.listPricePaise}
                      highlight={item.isDealHighlight}
                    />
                  </div>
                  <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                    <AddStepper
                      quantity={getQtyInCart(item.id)}
                      itemName={item.name}
                      onAdd={() => openCustomizationSheet(item)}
                      onIncrement={() => openCustomizationSheet(item)}
                      onDecrement={() => onDecrementItem(item)}
                    />
                    <span style={{ fontSize: 10, fontWeight: 600, color: 'var(--ink-muted)', marginTop: 3, minHeight: 12 }}>
                      {hasCustom ? 'Customisable' : ''}
                    </span>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      ) : (
        <div className="grouped-card" style={{ textAlign: 'center', padding: 24 }}>
          <p style={{ margin: '0 0 10px', fontWeight: 700 }}>No dishes match &ldquo;{query || dietFilter}&rdquo;</p>
          <button
            type="button"
            className="secondary-cta-btn"
            onClick={() => {
              setQuery('');
              setDietFilter('all');
              setBestsellerOnly(false);
              setEatRightOnly(false);
            }}
          >
            Reset menu filters
          </button>
        </div>
      )}

      {/* Authentic Swiggy Dish Customization Sheet (exact match to media_1797848036900_24ab1622.jpg!) */}
      <BottomSheet
        open={Boolean(customizingItem)}
        onOpenChange={open => {
          if (!open) setCustomizingItem(null);
        }}
        title={customizingItem?.name ?? 'Customize dish'}
        description="Choose your preferred options"
        floatingClose
        hideHeader
      >
        {customizingItem?.customizationGroups && (
          <div style={{ display: 'flex', flexDirection: 'column', borderRadius: '22px 22px 0 0', overflow: 'hidden', background: '#ffffff' }}>
            {/* Top White Dish Thumbnail + Name Header */}
            <div style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '14px 16px', background: '#ffffff', borderBottom: '1px solid #eceef2' }}>
              <img
                src={customizingItem.image}
                alt={customizingItem.name}
                style={{ width: 44, height: 44, borderRadius: 10, objectFit: 'cover', flexShrink: 0, outline: '1px solid rgba(0,0,0,0.08)' }}
              />
              <div style={{ minWidth: 0, flex: 1 }}>
                <div style={{ fontSize: 16, fontWeight: 800, color: 'var(--ink-primary)', lineHeight: 1.2 }}>
                  {customizingItem.name}
                </div>
                <div style={{ fontSize: 12, color: 'var(--ink-secondary)', marginTop: 2 }}>
                  Base price {formatRupees(customizingItem.pricePaise)}
                </div>
              </div>
            </div>

            {/* Scrollable #F2F3F7 Grouped White Cards Body */}
            <div className="custom-sheet-body">
              {customizingItem.customizationGroups.map(group => {
                const allIds = group.options.map(o => o.id);
                const selectedMulti = multiSelections[group.id] ?? [];
                return (
                  <div key={group.id}>
                    <div style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', marginBottom: 8, paddingInline: 2 }}>
                      <div>
                        <div style={{ fontSize: 15, fontWeight: 800, color: 'var(--ink-primary)' }}>{group.title}</div>
                        <div style={{ fontSize: 12, color: 'var(--ink-secondary)', marginTop: 1 }}>{group.subtitle}</div>
                      </div>
                      {group.type === 'multi' && (
                        <button
                          type="button"
                          onClick={() => selectAllMulti(group.id, allIds)}
                          style={{ border: 0, background: 'transparent', padding: '4px 2px', fontSize: 12.5, fontWeight: 700, color: 'var(--brand-orange-text)' }}
                        >
                          {selectedMulti.length === allIds.length ? 'Clear All' : 'Select All'}
                        </button>
                      )}
                    </div>

                    <div className="custom-group-card">
                      {group.options.map(opt => {
                        const checked =
                          group.type === 'single'
                            ? singleSelections[group.id] === opt.id
                            : selectedMulti.includes(opt.id);
                        return (
                          <button
                            key={opt.id}
                            type="button"
                            className="custom-opt-row"
                            style={{ width: '100%', borderLeft: 0, borderRight: 0, borderTop: 0, background: 'transparent', textAlign: 'left' }}
                            role={group.type === 'single' ? 'radio' : 'checkbox'}
                            aria-checked={checked}
                            onClick={() => {
                              if (group.type === 'single') {
                                setSingleSelections(prev => ({ ...prev, [group.id]: opt.id }));
                              } else {
                                toggleMultiOption(group.id, opt.id);
                              }
                            }}
                          >
                            <span style={{ display: 'flex', alignItems: 'center', gap: 10, minWidth: 0, flex: 1 }}>
                              <FssaiMark diet={opt.diet ?? customizingItem.diet} />
                              <span style={{ fontSize: 13.5, fontWeight: 600, color: 'var(--ink-primary)' }}>{opt.label}</span>
                            </span>

                            <span style={{ display: 'inline-flex', alignItems: 'center', gap: 10, flexShrink: 0 }}>
                              {opt.pricePaise > 0 && (
                                <span className="tabular" style={{ fontSize: 13, fontWeight: 700, color: 'var(--ink-secondary)' }}>
                                  +{formatRupees(opt.pricePaise)}
                                </span>
                              )}
                              {group.type === 'single' ? (
                                <span className={`custom-radio-dot${checked ? ' checked' : ''}`} aria-hidden="true" />
                              ) : (
                                <span className={`custom-check-box${checked ? ' checked' : ''}`} aria-hidden="true">
                                  {checked && <Check size={13} strokeWidth={3} />}
                                </span>
                              )}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Sticky White Bottom Footer: Left Stepper (− 1 +) + Right Green CTA (Add Item | ₹129) */}
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 12,
                padding: '12px 14px calc(14px + env(safe-area-inset-bottom))',
                background: '#ffffff',
                borderTop: '1px solid #e4e7ec',
                boxShadow: '0 -4px 12px rgba(0,0,0,0.05)',
              }}
            >
              <div className="custom-sheet-stepper" role="group" aria-label="Dish quantity">
                <button
                  type="button"
                  className="stepper-op"
                  disabled={sheetQty <= 1}
                  style={sheetQty <= 1 ? { opacity: 0.35, cursor: 'not-allowed' } : undefined}
                  onClick={() => setSheetQty(q => Math.max(1, q - 1))}
                  aria-label="Decrease item quantity"
                >
                  <Minus size={16} strokeWidth={2.75} aria-hidden="true" />
                </button>
                <span className="stepper-qty" style={{ fontSize: 15 }}>
                  {sheetQty}
                </span>
                <button
                  type="button"
                  className="stepper-op"
                  onClick={() => setSheetQty(q => Math.min(10, q + 1))}
                  aria-label="Increase item quantity"
                >
                  <Plus size={16} strokeWidth={2.75} aria-hidden="true" />
                </button>
              </div>

              <button
                type="button"
                className="primary-cta-btn"
                style={{ flex: 1, height: 46 }}
                onClick={confirmCustomization}
              >
                <span className="tabular">Add Item | {formatRupees(sheetTotalPaise)}</span>
              </button>
            </div>
          </div>
        )}
      </BottomSheet>
    </div>
  );
}
