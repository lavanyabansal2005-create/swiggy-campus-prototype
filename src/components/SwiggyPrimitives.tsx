import * as Dialog from '@radix-ui/react-dialog';
import { Check, Heart, Leaf, Minus, MoreVertical, Percent, Plus, Sparkles, Star, X } from 'lucide-react';
import { motion, useReducedMotion } from 'motion/react';
import type { ReactNode } from 'react';
import { formatRupees, getPoolParticipantCount, isPoolThresholdMet } from '../domain/pricing';
import type { DietType, HostelPool, MenuItem, Vendor } from '../types/campus';

/* ============================================================================
   Authentic Swiggy Micro-Marks & Vector Emblems
   ============================================================================ */

export function SwiggyLocationArrow({ size = 16 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 20 20" fill="none" aria-hidden="true" style={{ flexShrink: 0, display: 'block' }}>
      <path
        d="M17.8 2.4L2.3 8.9C1.6 9.2 1.7 10.2 2.4 10.4L8.6 12.1L10.3 18.2C10.5 18.9 11.5 19 11.8 18.3L18.3 2.9C18.5 2.4 18.2 2.2 17.8 2.4Z"
        fill="#FF5200"
      />
    </svg>
  );
}

export function SwiggyOneMark({ variant = 'gradient', size = 'sm' }: { variant?: 'gradient' | 'ink' | 'white'; size?: 'sm' | 'md' }) {
  const height = size === 'md' ? 16 : 13;
  const fill = variant === 'white' ? '#FFFFFF' : variant === 'ink' ? '#1B1E24' : 'url(#swiggy-one-grad)';
  return (
    <svg width={height * 2.55} height={height} viewBox="0 0 64 24" fill="none" aria-label="Swiggy One" role="img" style={{ display: 'block', flexShrink: 0 }}>
      {variant === 'gradient' && (
        <defs>
          <linearGradient id="swiggy-one-grad" x1="0" y1="0" x2="64" y2="0" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#FF5A2C" />
            <stop offset="55%" stopColor="#F04352" />
            <stop offset="100%" stopColor="#D9386B" />
          </linearGradient>
        </defs>
      )}
      <path
        d="M11.5 5.5C6.8 5.5 3.4 8.8 3.4 13.1C3.4 17.5 6.8 20.8 11.5 20.8C16.2 20.8 19.6 17.5 19.6 13.1C19.6 8.8 16.2 5.5 11.5 5.5ZM11.5 16.5C9.6 16.5 8.1 15.1 8.1 13.1C8.1 11.2 9.6 9.8 11.5 9.8C13.4 9.8 14.9 11.2 14.9 13.1C14.9 15.1 13.4 16.5 11.5 16.5Z"
        fill={fill}
      />
      <circle cx="8.2" cy="8.2" r="2.2" fill={variant === 'white' ? '#FFE135' : variant === 'ink' ? '#1B1E24' : '#FF7A2F'} />
      <path
        d="M22.5 6.1H27.1V8.1C28.1 6.6 29.8 5.6 32.1 5.6C35.8 5.6 38.2 8.1 38.2 12V20.4H33.4V12.8C33.4 10.9 32.2 9.7 30.4 9.7C28.5 9.7 27.3 11 27.3 12.9V20.4H22.5V6.1Z"
        fill={fill}
      />
      <path
        d="M48.4 5.5C43.7 5.5 40.3 8.8 40.3 13.2C40.3 17.7 43.7 20.9 48.7 20.9C52 20.9 54.6 19.4 55.9 17.2L52.2 15.2C51.4 16.3 50.2 16.9 48.7 16.9C46.8 16.9 45.4 15.9 45 14.4H56.5C56.6 13.9 56.7 13.3 56.7 12.8C56.7 8.4 53.3 5.5 48.4 5.5ZM45.1 11.4C45.5 9.8 46.8 9 48.5 9C50.3 9 51.5 9.9 51.9 11.4H45.1Z"
        fill={fill}
      />
    </svg>
  );
}

export function Store99LogoMark({ label = 'store' }: { label?: string }) {
  return (
    <span className="store99-logo">
      <svg width="32" height="24" viewBox="0 0 36 26" fill="none" aria-hidden="true">
        <g transform="rotate(-6 18 13)">
          <rect x="2" y="2.5" width="32" height="21" rx="7" fill="#16181D" />
          <text
            x="18"
            y="18.2"
            textAnchor="middle"
            fill="#FFE135"
            fontSize="14"
            fontWeight="800"
            fontFamily="Poppins, Plus Jakarta Sans, sans-serif"
            letterSpacing="-0.8"
          >
            99
          </text>
        </g>
      </svg>
      <span className="store99-word">{label}</span>
    </span>
  );
}

export function EatRightHeartMark({ size = 16 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true" style={{ flexShrink: 0, display: 'block' }}>
      <path
        d="M12 20.6C12 20.6 3.6 15.3 3.6 9.3C3.6 6.2 6 4 8.7 4C10.3 4 11.4 4.8 12 5.9C12.6 4.8 13.7 4 15.3 4C18 4 20.4 6.2 20.4 9.3C20.4 15.3 12 20.6 12 20.6Z"
        fill="#5C38B8"
      />
      <path d="M8.5 11.7L10.9 14.1L15.6 9.4" stroke="#FFFFFF" strokeWidth="2.3" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function OfferStarburstMark({ size = 28 }: { size?: number }) {
  return (
    <span style={{ position: 'relative', width: size, height: size, display: 'inline-flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }} aria-hidden="true">
      <svg width={size} height={size} viewBox="0 0 32 32" fill="none">
        <path
          d="M16 1.5L19.4 4.3L23.8 3.6L25.4 7.8L29.5 9.5L28.7 13.8L31.4 17.3L28.6 20.7L29.3 25.1L25.2 26.7L23.5 30.8L19.2 30L15.7 32.6L12.3 29.8L7.9 30.5L6.3 26.3L2.2 24.6L3 20.3L0.3 16.8L3.1 13.4L2.4 9L6.5 7.4L8.2 3.3L12.5 4.1L16 1.5Z"
          fill="#FF5200"
        />
      </svg>
      <Percent size={Math.round(size * 0.48)} color="#FFFFFF" strokeWidth={2.8} style={{ position: 'absolute' }} />
    </span>
  );
}

export function GoldMedalMark() {
  return (
    <svg width="16" height="16" viewBox="0 0 20 20" fill="none" aria-hidden="true" style={{ flexShrink: 0 }}>
      <path d="M6.5 2H13.5L12 7.5H8L6.5 2Z" fill="#E5433B" />
      <circle cx="10" cy="12.5" r="5.5" fill="#F5B400" stroke="#D18E00" strokeWidth="1.2" />
      <circle cx="10" cy="12.5" r="2.6" fill="#FFE169" />
    </svg>
  );
}

export function BoltOutlineMark({ size = 14 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 20 20" fill="none" aria-hidden="true" style={{ flexShrink: 0 }}>
      <path
        d="M11.4 2.2L4.8 10.8H9.8L8.6 17.8L15.2 9.2H10.2L11.4 2.2Z"
        fill="#FFF2EB"
        stroke="#FF5200"
        strokeWidth="1.8"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function ScallopWaveDivider({ fill = '#F4F5F7' }: { fill?: string }) {
  return (
    <svg viewBox="0 0 390 18" preserveAspectRatio="none" aria-hidden="true" style={{ display: 'block', width: '100%', height: 14, marginTop: -1 }}>
      <path
        d="M0 18V8C16.25 8 16.25 1 32.5 1C48.75 1 48.75 8 65 8C81.25 8 81.25 1 97.5 1C113.75 1 113.75 8 130 8C146.25 8 146.25 1 162.5 1C178.75 1 178.75 8 195 8C211.25 8 211.25 1 227.5 1C243.75 1 243.75 8 260 8C276.25 8 276.25 1 292.5 1C308.75 1 308.75 8 325 8C341.25 8 341.25 1 357.5 1C373.75 1 373.75 8 390 8V18H0Z"
        fill={fill}
      />
    </svg>
  );
}

export function FssaiMark({ diet }: { diet: DietType }) {
  return (
    <span
      role="img"
      className={`fssai-mark${diet === 'non-veg' ? ' non-veg' : ''}`}
      aria-label={diet === 'veg' ? 'Vegetarian' : 'Non-vegetarian'}
      title={diet === 'veg' ? 'Vegetarian' : 'Non-vegetarian'}
    >
      {diet === 'veg' ? <span className="fssai-dot" aria-hidden="true" /> : <span className="fssai-tri" aria-hidden="true" />}
    </span>
  );
}

export function StarCircle({ size = 10 }: { size?: number }) {
  return (
    <span className="star-circle" aria-hidden="true">
      <Star size={size} fill="currentColor" strokeWidth={0} />
    </span>
  );
}

export function RatingMintPill({ rating, count }: { rating: number; count: number }) {
  return (
    <span className="rating-mint-pill" title={`Rated ${rating.toFixed(1)} from ${count} ratings`}>
      <Star size={10} fill="currentColor" strokeWidth={0} aria-hidden="true" />
      <span>
        {rating.toFixed(1)} ({count})
      </span>
    </span>
  );
}

export function DealPrice({
  pricePaise,
  listPricePaise,
  highlight,
}: {
  pricePaise: number;
  listPricePaise: number;
  highlight?: boolean;
}) {
  const hasDiscount = listPricePaise > pricePaise;
  return (
    <div className="dish-price-col">
      {hasDiscount && <span className="price-strike">{formatRupees(listPricePaise)}</span>}
      {highlight && hasDiscount ? (
        <span className="deal-yellow-tag">{formatRupees(pricePaise)}</span>
      ) : (
        <span className="price-regular">{formatRupees(pricePaise)}</span>
      )}
    </div>
  );
}

export function AddStepper({
  quantity,
  itemName,
  compact = false,
  onAdd,
  onIncrement,
  onDecrement,
}: {
  quantity: number;
  itemName: string;
  compact?: boolean;
  onAdd: () => void;
  onIncrement: () => void;
  onDecrement: () => void;
}) {
  if (quantity <= 0) {
    return (
      <button
        type="button"
        className={`swiggy-add-btn${compact ? ' compact' : ''}`}
        onClick={onAdd}
        aria-label={`Add ${itemName}`}
      >
        ADD
      </button>
    );
  }
  const iconSize = compact ? 13 : 14;
  return (
    <div className={`swiggy-stepper${compact ? ' compact' : ''}`} role="group" aria-label={`Quantity for ${itemName}`}>
      <button type="button" className="stepper-op" onClick={onDecrement} aria-label={`Remove one ${itemName}`}>
        <Minus size={iconSize} strokeWidth={2.75} aria-hidden="true" />
      </button>
      <span className="stepper-qty" aria-live="polite">
        {quantity}
      </span>
      <button type="button" className="stepper-op" onClick={onIncrement} aria-label={`Add one more ${itemName}`}>
        <Plus size={iconSize} strokeWidth={2.75} aria-hidden="true" />
      </button>
    </div>
  );
}

export function VendorBadgeLine({ vendor }: { vendor: Vendor }) {
  if (!vendor.badge || !vendor.badgeLabel) return null;
  if (vendor.badge === 'bolt') {
    return (
      <span className="bolt-inline">
        <span className="bolt-word-wrap">
          <span className="bolt-word">Bolt</span>
          <BoltOutlineMark size={13} />
        </span>
        <span style={{ color: '#16181d', fontWeight: 700 }}>Food in 10–15 min</span>
      </span>
    );
  }
  if (vendor.badge === 'eatright') {
    return (
      <span className="eatright-inline">
        <EatRightHeartMark size={15} />
        <span>EatRight</span>
      </span>
    );
  }
  if (vendor.badge === 'pureveg') {
    return (
      <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4, fontSize: 12, fontWeight: 700, color: 'var(--action-green)' }}>
        <Leaf size={13} aria-hidden="true" />
        <span>Pure Veg</span>
      </span>
    );
  }
  if (vendor.badge === 'fest-stall') {
    return (
      <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4, fontSize: 11.5, fontWeight: 700, color: '#6d28d9' }}>
        <Sparkles size={13} color="#6d28d9" aria-hidden="true" />
        <span>{vendor.badgeLabel}</span>
      </span>
    );
  }
  return (
    <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5, fontSize: 12, fontWeight: 700, color: '#16181d' }}>
      <GoldMedalMark />
      <span>{vendor.badgeLabel}</span>
    </span>
  );
}

export function RestaurantRowCard({
  vendor,
  isFavorite,
  pool,
  onToggleFavorite,
  onSelect,
}: {
  vendor: Vendor;
  isFavorite: boolean;
  pool?: HostelPool;
  onToggleFavorite: (vendorId: string) => void;
  onSelect: (vendorId: string) => void;
}) {
  const poolCount = pool ? getPoolParticipantCount(pool) : 0;
  const poolMet = pool ? isPoolThresholdMet(pool) : false;

  return (
    <article className="vendor-row" style={{ position: 'relative' }}>
      <div className="vendor-thumb" onClick={() => onSelect(vendor.id)}>
        <img src={vendor.image} alt={`${vendor.name} signature dish`} loading="lazy" />
        <button
          type="button"
          className="heart-overlay-btn"
          aria-label={isFavorite ? `Remove ${vendor.name} from favorites` : `Save ${vendor.name} to favorites`}
          aria-pressed={isFavorite}
          onClick={e => {
            e.stopPropagation();
            onToggleFavorite(vendor.id);
          }}
        >
          <Heart size={16} fill={isFavorite ? '#FF5200' : 'none'} color={isFavorite ? '#FF5200' : '#FFFFFF'} />
        </button>
        {(vendor.offerHeadline || vendor.offerSubline) && (
          <div className="vendor-thumb-scrim" aria-hidden="true">
            {vendor.offerHeadline && <div className="vendor-offer-kicker">{vendor.offerHeadline}</div>}
            {vendor.offerSubline && <div className="vendor-offer-big">{vendor.offerSubline}</div>}
          </div>
        )}
      </div>

      <button type="button" className="vendor-info" onClick={() => onSelect(vendor.id)} style={{ border: 0, background: 'transparent', padding: 0, textAlign: 'left' }}>
        <div className="vendor-badge-line">
          <VendorBadgeLine vendor={vendor} />
          <MoreVertical size={15} color="#9397A3" style={{ flexShrink: 0, marginLeft: 'auto' }} aria-hidden="true" />
        </div>
        <h3 className="vendor-name">{vendor.name}</h3>
        <div className="vendor-rating-line">
          <StarCircle />
          <span>
            {vendor.rating.toFixed(1)} ({vendor.ratingCountLabel}) • {vendor.supportsPickup ? `Pickup ${vendor.pickupMins}` : vendor.etaMins}
          </span>
        </div>
        <div className="vendor-meta-split">
          <span className="vendor-meta-truncate">{vendor.cuisines.join(', ')}</span>
        </div>
        <div className="vendor-meta-split">
          <span className="vendor-meta-truncate">{vendor.locality}</span>
          <span className="vendor-meta-dist">• {vendor.distanceKm}</span>
        </div>

        {pool && pool.status !== 'expired' ? (
          <div className="pool-benefit-strip">
            <span className="pool-benefit-left">
              {poolMet ? 'Free delivery' : `Free delivery at ${pool.targetParticipants}/${pool.targetParticipants}`}
            </span>
            <span className="pool-benefit-right">
              {`Pool ${poolCount}/${pool.targetParticipants}`}
            </span>
          </div>
        ) : vendor.hasOneFreeDelivery ? (
          <div className="one-benefit-strip">
            <span className="one-benefit-left">FREE DELIVERY</span>
            <span className="one-benefit-right">
              <SwiggyOneMark variant="gradient" size="sm" />
              <span className="one-benefits-sub">BENEFITS</span>
            </span>
          </div>
        ) : vendor.supportsPickup ? (
          <div className="pool-benefit-strip">
            <span className="pool-benefit-left">Skip queue pickup</span>
            <span className="pool-benefit-right">₹0 fee</span>
          </div>
        ) : null}
      </button>
    </article>
  );
}

export function LargeEatRightCard({
  vendor,
  heroImage,
  onSelect,
}: {
  vendor: Vendor;
  heroImage?: string;
  onSelect: (vendorId: string) => void;
}) {
  return (
    <button type="button" className="large-card" onClick={() => onSelect(vendor.id)}>
      <div className="large-card-media">
        <img src={heroImage ?? vendor.image} alt={`${vendor.name} EatRight meal`} loading="lazy" />
        {(vendor.offerHeadline || vendor.offerBanner) && (
          <div className="large-card-offer">
            <OfferStarburstMark size={19} />
            <span>
              {vendor.offerSubline
                ? `${vendor.offerHeadline ? `${vendor.offerHeadline.charAt(0)}${vendor.offerHeadline.slice(1).toLowerCase()} ` : ''}${vendor.offerSubline.toLowerCase()}`
                : vendor.offerBanner}
            </span>
          </div>
        )}
        <div className="eta-notch">{vendor.etaMins}</div>
      </div>
      <div className="large-card-body">
        <div style={{ minWidth: 0, flex: 1 }}>
          <span className="eatright-inline">
            <EatRightHeartMark size={15} />
            <span>EatRight</span>
          </span>
          <h3 className="vendor-name" style={{ fontSize: 16.5, marginTop: 3 }}>
            {vendor.name}
          </h3>
          <div style={{ display: 'flex', alignItems: 'center', gap: 5, marginTop: 3, minWidth: 0 }}>
            <StarCircle />
            <span style={{ fontSize: 13, fontWeight: 700, color: '#16181d', flexShrink: 0 }}>
              {vendor.rating.toFixed(1)} ({vendor.ratingCountLabel})
            </span>
            <span style={{ fontSize: 12.5, fontWeight: 400, color: '#686b78', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', minWidth: 0 }}>
              • {vendor.locality}, {vendor.distanceKm}
            </span>
          </div>
          <div className="vendor-meta-split" style={{ marginTop: 2 }}>
            <span className="vendor-meta-truncate">
              {vendor.cuisines.join(', ')} • ₹{vendor.costForTwo} for two
            </span>
          </div>
        </div>
        {vendor.hasOneFreeDelivery && (
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', flexShrink: 0, borderTop: '1px solid #eceef2', paddingTop: 4, marginTop: -4 }}>
            <span style={{ fontSize: 10.5, fontWeight: 800, color: 'var(--brand-orange-text)', whiteSpace: 'nowrap' }}>
              FREE DELIVERY
            </span>
          </div>
        )}
      </div>
    </button>
  );
}

export function Store99DishTile({
  item,
  vendorName,
  qtyInCart,
  onQuickAdd,
  onOpenVendor,
}: {
  item: MenuItem;
  vendorName: string;
  qtyInCart: number;
  onQuickAdd: () => void;
  onOpenVendor: () => void;
}) {
  return (
    <div className="store99-card">
      <div className="store99-img-box">
        <img src={item.image} alt={item.name} loading="lazy" onClick={onOpenVendor} style={{ cursor: 'pointer' }} />
        <button
          type="button"
          className={`mini-plus-btn${qtyInCart > 0 ? ' in-cart' : ''}`}
          onClick={onQuickAdd}
          aria-label={qtyInCart > 0 ? `${qtyInCart} ${item.name} in cart, add another` : `Add ${item.name} to cart`}
        >
          {qtyInCart > 0 ? <span className="tabular">{qtyInCart}</span> : <Plus size={15} strokeWidth={2.75} aria-hidden="true" />}
        </button>
      </div>
      <button
        type="button"
        onClick={onOpenVendor}
        style={{ border: 0, background: 'transparent', padding: 0, textAlign: 'left', display: 'flex', flexDirection: 'column', width: '100%' }}
      >
        <div className="store99-title-row">
          <FssaiMark diet={item.diet} />
          <span className="store99-title">{item.name}</span>
        </div>
        <div className="store99-price-row">
          {item.listPricePaise > item.pricePaise && <span className="price-strike">{formatRupees(item.listPricePaise)}</span>}
          <span className="deal-yellow-tag" style={{ fontSize: 12 }}>
            {formatRupees(item.pricePaise)}
          </span>
        </div>
        <div style={{ marginTop: 5 }}>
          <RatingMintPill rating={item.rating} count={item.ratingCount} />
        </div>
        <div className="store99-vendor">{vendorName}</div>
      </button>
    </div>
  );
}

export function DarkCheckCircle() {
  return (
    <span
      aria-hidden="true"
      style={{
        width: 15,
        height: 15,
        borderRadius: 999,
        background: '#1B1E24',
        color: '#FFFFFF',
        display: 'inline-flex',
        alignItems: 'center',
        justifyContent: 'center',
        flexShrink: 0,
      }}
    >
      <Check size={10} strokeWidth={3} />
    </span>
  );
}

export function BottomSheet({
  open,
  onOpenChange,
  title,
  description,
  floatingClose = false,
  noPaddingTop = false,
  hideHeader = false,
  children,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  description?: string;
  floatingClose?: boolean;
  noPaddingTop?: boolean;
  hideHeader?: boolean;
  children: ReactNode;
}) {
  const reduced = useReducedMotion();
  const container =
    typeof document !== 'undefined' ? document.getElementById('phone-sheet-portal') ?? undefined : undefined;

  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <Dialog.Portal container={container}>
        <Dialog.Overlay className="sheet-overlay" />
        <Dialog.Content className={`sheet-content${noPaddingTop ? ' sheet-bleed' : ''}${floatingClose ? ' sheet-has-floating-close' : ''}`} asChild>
          <motion.div
            initial={reduced ? { opacity: 1 } : { y: 36 }}
            animate={{ y: 0, opacity: 1 }}
            transition={reduced ? { duration: 0.01 } : { type: 'spring', duration: 0.28, bounce: 0 }}
          >
            {floatingClose && (
              <Dialog.Close asChild>
                <button type="button" className="sheet-floating-close" aria-label={`Close ${title}`}>
                  <X size={20} strokeWidth={2.5} />
                </button>
              </Dialog.Close>
            )}
            {!hideHeader ? (
              <>
                {!floatingClose && <div className="sheet-handle" aria-hidden="true" />}
                <div className="sheet-header">
                  <div>
                    <Dialog.Title className="sheet-title">{title}</Dialog.Title>
                    {description && <Dialog.Description className="sheet-desc">{description}</Dialog.Description>}
                  </div>
                  {!floatingClose && (
                    <Dialog.Close asChild>
                      <button type="button" className="icon-circle-btn" aria-label={`Close ${title}`}>
                        <X size={18} />
                      </button>
                    </Dialog.Close>
                  )}
                </div>
              </>
            ) : (
              <>
                <Dialog.Title className="sr-only">{title}</Dialog.Title>
                {description && <Dialog.Description className="sr-only">{description}</Dialog.Description>}
              </>
            )}
            {children}
          </motion.div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
