import {
  ArrowLeft,
  Award,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  Clock,
  Coffee,
  Copy,
  Gift,
  GraduationCap,
  Headphones,
  MapPin,
  Plug,
  RotateCcw,
  Search,
  Share2,
  ShoppingBag,
  Sparkles,
  Star,
  Ticket,
  Truck,
  Users,
  Wifi,
  Wind,
  X,
} from 'lucide-react';
import { useState } from 'react';
import { CAMPUS_OPTIONS, getCampus, GROCERY_ESSENTIALS, STUDY_CAFES } from '../data/fixtures';
import {
  formatCountdown,
  formatRupees,
  getPoolParticipantCount,
  isPoolThresholdMet,
  REFERRAL_BONUS_POINTS,
  STANDARD_DELIVERY_PAISE,
  REWARD_POINTS_PER_ORDER,
  REWARD_REDEEM_THRESHOLD,
} from '../domain/pricing';
import type {
  CampusStudentContext,
  GroceryItem,
  HostelPool,
  MenuItem,
  RewardEntry,
  StudyBooking,
  Vendor,
} from '../types/campus';
import {
  BottomSheet,
  DealPrice,
  FssaiMark,
  RatingMintPill,
  ScallopWaveDivider,
  StarCircle,
} from './SwiggyPrimitives';

/* ============================================================================
   1. Campus Verification Sheet (Matches Swiggy Student Rewards Scalloped Hero)
   ============================================================================ */

export function CampusVerificationSheet({
  open,
  onOpenChange,
  student,
  onVerify,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  student: CampusStudentContext;
  onVerify: (campusId: string, hostelZone: string, dropPoint: string) => void;
}) {
  const [selectedCampusId, setSelectedCampusId] = useState(student.campusId);
  const campus = getCampus(selectedCampusId);
  const [selectedHostelIdx, setSelectedHostelIdx] = useState(0);
  const [collegeEmail, setCollegeEmail] = useState(`aarav.rao@${campus.emailDomain.replace(/^@/, '')}`);
  const hostel = campus.hostels[selectedHostelIdx] ?? campus.hostels[0];

  return (
    <BottomSheet
      open={open}
      onOpenChange={onOpenChange}
      title="Student Rewards"
      description="Verify your college email address to unlock exclusive Swiggy Campus benefits."
      noPaddingTop
      hideHeader
    >
      <div className="sheet-flex-shell" style={{ background: '#f4f5f7' }}>
        <div className="sheet-scroll-body">
          {/* Scalloped Plum-to-Coral Hero Header (C-02 & C-15 fixed: visible scallop + seamless mask + 44x44 back btn!) */}
          <div className="rewards-hero" style={{ textAlign: 'center', paddingBottom: 22 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 4 }}>
              <button
                type="button"
                onClick={() => onOpenChange(false)}
                aria-label="Close Student Rewards verification"
                style={{
                  width: 44,
                  height: 44,
                  borderRadius: 999,
                  border: '1px solid rgba(255,255,255,0.22)',
                  background: 'rgba(255,255,255,0.12)',
                  color: '#ffffff',
                  display: 'inline-flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <ArrowLeft size={18} />
              </button>
              <span
                style={{
                  fontSize: 11,
                  fontWeight: 700,
                  padding: '4px 11px',
                  borderRadius: 999,
                  background: 'rgba(255,255,255,0.14)',
                  color: '#ffe8d9',
                }}
              >
                Swiggy Campus
              </span>
            </div>

            <h2 style={{ margin: '2px 0 0', fontFamily: 'var(--font-display)', fontSize: 21, fontWeight: 700, letterSpacing: '-0.02em' }}>
              Student Rewards
            </h2>
            <p style={{ margin: '5px auto 0', maxWidth: 280, fontSize: 12.5, lineHeight: 1.4, color: 'rgba(255,255,255,0.88)' }}>
              Verify your student email address to unlock Hostel Pool, canteen pickup &amp; Campus Rewards!
            </p>
            <div
              style={{
                margin: '6px auto 0',
                maxWidth: 260,
                WebkitMaskImage: 'radial-gradient(ellipse 84% 90% at 50% 54%, #000 58%, transparent 100%)',
                maskImage: 'radial-gradient(ellipse 84% 90% at 50% 54%, #000 58%, transparent 100%)',
              }}
            >
              <img
                src="/images/student-rewards-hero.png"
                alt="Swiggy Student Rewards campus characters"
                style={{ width: '100%', height: 122, objectFit: 'cover', objectPosition: 'center top', display: 'block' }}
              />
            </div>
          </div>
          <div style={{ marginTop: -13, position: 'relative', zIndex: 2 }}>
            <ScallopWaveDivider fill="#f4f5f7" />
          </div>

          <div style={{ padding: '4px 16px 16px' }}>
            <div className="section-rule-heading">VERIFY YOUR COLLEGE EMAIL</div>

            <div style={{ background: '#ffffff', borderRadius: 16, padding: 14, display: 'flex', flexDirection: 'column', gap: 12, boxShadow: '0 2px 8px rgba(27,30,36,0.05)' }}>
              <div>
                <label htmlFor="college-email-input" style={{ display: 'block', fontSize: 12, fontWeight: 700, color: 'var(--ink-secondary)', marginBottom: 5 }}>
                  College Email ID
                </label>
                <input
                  id="college-email-input"
                  type="email"
                  value={collegeEmail}
                  onChange={e => setCollegeEmail(e.target.value)}
                  placeholder={`name@${campus.emailDomain.replace(/^@/, '')}`}
                  style={{
                    width: '100%',
                    minHeight: 44,
                    padding: '8px 12px',
                    borderRadius: 11,
                    border: '1px solid var(--border-control)',
                    fontSize: 14,
                    fontWeight: 600,
                    color: 'var(--ink-primary)',
                    background: '#ffffff',
                  }}
                />
              </div>

              <div>
                <label htmlFor="campus-select" style={{ display: 'block', fontSize: 12, fontWeight: 700, color: 'var(--ink-secondary)', marginBottom: 5 }}>
                  Select Campus
                </label>
                <div style={{ position: 'relative' }}>
                  <select
                    id="campus-select"
                    value={selectedCampusId}
                    onChange={e => {
                      const nextId = e.target.value;
                      const nextCampus = getCampus(nextId);
                      setSelectedCampusId(nextId);
                      setSelectedHostelIdx(0);
                      setCollegeEmail(`aarav.rao@${nextCampus.emailDomain.replace(/^@/, '')}`);
                    }}
                    style={{
                      width: '100%',
                      minHeight: 44,
                      padding: '8px 36px 8px 12px',
                    borderRadius: 11,
                    border: '1px solid var(--border-control)',
                    fontSize: 14.5,
                    fontWeight: 700,
                    background: '#ffffff',
                    appearance: 'none',
                    color: 'var(--ink-primary)',
                  }}
                >
                  {CAMPUS_OPTIONS.map(c => (
                    <option key={c.id} value={c.id}>
                      {c.name} · {c.city}
                    </option>
                  ))}
                </select>
                <ChevronDown
                  size={16}
                  color="#545764"
                  aria-hidden="true"
                  style={{ position: 'absolute', right: 12, top: '50%', transform: 'translateY(-50%)', pointerEvents: 'none' }}
                />
              </div>
            </div>

            <div>
              <div style={{ fontSize: 12, fontWeight: 700, color: 'var(--ink-secondary)', marginBottom: 6 }}>
                Hostel Zone &amp; Drop Point
              </div>
              <div role="radiogroup" aria-label="Hostel zone" style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                {campus.hostels.map((h, idx) => {
                  const active = selectedHostelIdx === idx;
                  return (
                    <button
                      key={h.zone}
                      type="button"
                      role="radio"
                      aria-checked={active}
                      onClick={() => setSelectedHostelIdx(idx)}
                      style={{
                        width: '100%',
                        minHeight: 46,
                        padding: '8px 12px',
                        borderRadius: 11,
                        border: `1.5px solid ${active ? 'var(--brand-orange)' : 'var(--border-hairline)'}`,
                        background: active ? 'var(--brand-orange-tint)' : '#ffffff',
                        textAlign: 'left',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        gap: 8,
                      }}
                    >
                      <div style={{ minWidth: 0 }}>
                        <div style={{ fontSize: 13, fontWeight: 800, color: 'var(--ink-primary)' }}>{h.zone}</div>
                        <div style={{ fontSize: 11.5, color: 'var(--ink-secondary)' }}>Drop: {h.dropPoint}</div>
                      </div>
                      {active && <CheckCircle2 size={17} color="#C93E00" style={{ flexShrink: 0 }} aria-hidden="true" />}
                    </button>
                  );
                })}
              </div>
            </div>
            </div>

            {/* HOW IT WORKS 1-2-3 Connected Lavender Stepper */}
            <div className="section-rule-heading">HOW IT WORKS</div>
            <div style={{ background: '#ffffff', borderRadius: 16, padding: '12px 14px', boxShadow: '0 2px 8px rgba(27,30,36,0.04)' }}>
              <div className="timeline-step-list">
                {[
                  'Enter your college email ID & choose your hostel zone.',
                  'Instant campus verification activates Swiggy Campus Mode.',
                  'Pool with 2 hostelmates for free delivery, and earn Rewards!',
                ].map((stepText, idx) => (
                  <div key={stepText} style={{ position: 'relative', zIndex: 1, display: 'flex', alignItems: 'center', gap: 10 }}>
                    <span
                      style={{
                        width: 24,
                        height: 24,
                        borderRadius: 999,
                        background: '#ece8ff',
                        color: '#5c38b8',
                        fontSize: 11.5,
                        fontWeight: 800,
                        display: 'inline-flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        flexShrink: 0,
                      }}
                    >
                      {idx + 1}
                    </span>
                    <span style={{ fontSize: 12.5, color: '#686b78', fontWeight: 500, lineHeight: 1.35 }}>
                      {stepText}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Pinned Bottom CTA always visible above the fold (C-15 fixed!) */}
        <div className="sheet-pinned-footer">
          <button
            type="button"
            className="primary-cta-btn orange"
            style={{ width: '100%' }}
            onClick={() => onVerify(campus.id, hostel.zone, hostel.dropPoint)}
          >
            <GraduationCap size={18} aria-hidden="true" />
            <span>Verify &amp; Unlock {campus.name}</span>
          </button>
        </div>
      </div>
    </BottomSheet>
  );
}

/* ============================================================================
   2. Campus Context / Location Switcher Sheet
   ============================================================================ */

export function LocationContextSheet({
  open,
  onOpenChange,
  student,
  hasCartItems,
  onUpdateContext,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  student: CampusStudentContext;
  hasCartItems: boolean;
  onUpdateContext: (campusId: string, hostelZone: string, dropPoint: string) => void;
}) {
  const campus = getCampus(student.campusId);

  return (
    <BottomSheet
      open={open}
      onOpenChange={onOpenChange}
      title="Campus Drop Point"
      description={`${campus.name} · ${campus.city}`}
    >
      <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
        {hasCartItems && (
          <div
            style={{
              padding: '8px 12px',
              borderRadius: 10,
              background: 'var(--brand-orange-tint)',
              fontSize: 12,
              color: 'var(--brand-orange-dark)',
              marginBottom: 4,
            }}
          >
            Changing hostel drop keeps your active cart intact and updates your delivery handoff point.
          </div>
        )}
        {campus.hostels.map(h => {
          const active = student.hostelZone === h.zone;
          return (
            <button
              key={h.zone}
              type="button"
              onClick={() => {
                onUpdateContext(campus.id, h.zone, h.dropPoint);
                onOpenChange(false);
              }}
              style={{
                width: '100%',
                minHeight: 54,
                padding: '10px 14px',
                borderRadius: 14,
                border: `1.5px solid ${active ? 'var(--brand-orange)' : 'var(--border-hairline)'}`,
                background: active ? 'var(--brand-orange-tint)' : '#ffffff',
                textAlign: 'left',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: 10,
              }}
            >
              <div>
                <div style={{ fontSize: 14, fontWeight: 800, color: 'var(--ink-primary)' }}>{h.zone}</div>
                <div style={{ fontSize: 12, color: 'var(--ink-secondary)' }}>Approved drop: {h.dropPoint}</div>
              </div>
              {active && <CheckCircle2 size={18} color="#C93E00" aria-hidden="true" />}
            </button>
          );
        })}
      </div>
    </BottomSheet>
  );
}

/* ============================================================================
   3. Hostel Pool Detail Sheet (delivery is free only at 3/3)
   ============================================================================ */

export function HostelPoolDetailSheet({
  pool,
  open,
  onOpenChange,
  onJoinAndOrder,
  onOpenVendorRegular,
}: {
  pool: HostelPool | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onJoinAndOrder: (poolId: string) => void;
  onSimulatePeers?: (poolId: string) => void;
  onOpenVendorRegular: (vendorId: string) => void;
}) {
  if (!pool) return null;
  const count = getPoolParticipantCount(pool);
  const remaining = Math.max(0, pool.targetParticipants - count);
  const met = isPoolThresholdMet(pool);
  const expired = pool.status === 'expired';

  return (
    <BottomSheet
      open={open}
      onOpenChange={onOpenChange}
      title="Hostel Pool"
      description={`${pool.vendorName} → ${pool.hostelZone} gate`}
    >
      <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
        {/* Live Progress Box */}
        <div
          style={{
            padding: 13,
            borderRadius: 14,
            background: met ? 'var(--rating-mint-bg)' : 'var(--brand-orange-tint)',
            border: `1px solid ${met ? '#9de0bd' : 'var(--brand-orange-border)'}`,
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
            <span
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 5,
                fontSize: 11,
                fontWeight: 800,
                color: met ? 'var(--rating-mint-text)' : 'var(--brand-orange-dark)',
                background: '#ffffff',
                border: `1px solid ${met ? '#b5e8cb' : 'var(--brand-orange-border)'}`,
                padding: '3px 8px',
                borderRadius: 999,
              }}
            >
              {met ? <CheckCircle2 size={12} aria-hidden="true" /> : <Users size={12} aria-hidden="true" />}
              {met ? 'Free delivery unlocked' : expired ? 'Pool closed' : `Free delivery at ${pool.targetParticipants}/${pool.targetParticipants}`}
            </span>
            <span className="pool-timer-badge">
              <Clock size={12} aria-hidden="true" />
              {expired ? '00:00' : formatCountdown(pool.cutoffSecondsRemaining)}
            </span>
          </div>

          <div style={{ marginTop: 9, fontSize: 13.5, fontWeight: 800, color: 'var(--ink-primary)' }}>
            {met
              ? '3/3 joined · Delivery is free'
              : expired
                ? `Pool closed with ${count} of ${pool.targetParticipants}`
                : `${count} of ${pool.targetParticipants} joined · ${remaining} more for free delivery`}
          </div>

          <div className="pool-progress-track">
            <div
              className={`pool-progress-fill${met ? ' met' : ''}`}
              style={{ width: `${Math.min(100, Math.round((count / pool.targetParticipants) * 100))}%` }}
            />
          </div>

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginTop: 10 }}>
            {pool.peerHandles.map(handle => (
              <span
                key={handle}
                style={{
                  fontSize: 11,
                  fontWeight: 700,
                  padding: '3px 8px',
                  borderRadius: 999,
                  background: '#ffffff',
                  border: '1px solid var(--border-hairline)',
                  color: 'var(--ink-secondary)',
                }}
              >
                {handle}
              </span>
            ))}
            {pool.userJoined && (
              <span
                style={{
                  fontSize: 11,
                  fontWeight: 800,
                  padding: '3px 8px',
                  borderRadius: 999,
                  background: 'var(--action-green)',
                  color: '#ffffff',
                }}
              >
                You (Joined)
              </span>
            )}
          </div>
        </div>

        {/* Cost comparison, including the ₹10 platform fee */}
        <div style={{ borderRadius: 14, border: '1px solid var(--border-hairline)', padding: 12 }}>
          <div style={{ fontSize: 12.5, fontWeight: 800, marginBottom: 8 }}>Savings on a ₹129 item</div>
          <div className="bill-row">
            <span>Order alone (+{formatRupees(STANDARD_DELIVERY_PAISE)} delivery)</span>
            <span className="tabular" style={{ fontWeight: 700, flexShrink: 0 }}>₹159</span>
          </div>
          <div className="bill-row" style={{ color: 'var(--rating-mint-text)', fontWeight: 800 }}>
            <span>Hostel Pool at 3/3 (free delivery)</span>
            <span className="tabular" style={{ flexShrink: 0 }}>₹139</span>
          </div>
          <div style={{ fontSize: 11.5, color: '#686b78', marginTop: 6, lineHeight: 1.4 }}>
            Totals include the ₹10 platform fee. Everyone pays for their own order, and one rider brings all three to the hostel gate. If
            the pool closes short, you choose the normal fee or a free cancellation.
          </div>
        </div>

        {!expired ? (
          <button
            type="button"
            className={`primary-cta-btn${met ? '' : ' orange'}`}
            style={{ width: '100%' }}
            onClick={() => onJoinAndOrder(pool.id)}
          >
            <Users size={17} aria-hidden="true" />
            <span>{pool.userJoined ? 'Pick dishes for this pool' : 'Join pool & pick dishes'}</span>
          </button>
        ) : (
          <button
            type="button"
            className="primary-cta-btn"
            style={{ width: '100%' }}
            onClick={() => {
              onOpenChange(false);
              onOpenVendorRegular(pool.vendorId);
            }}
          >
            Order with normal {formatRupees(STANDARD_DELIVERY_PAISE)} delivery
          </button>
        )}
      </div>
    </BottomSheet>
  );
}

/* ============================================================================
   4. Redesigned Campus Rewards Dashboard + Refer Your Friends Modal
   ============================================================================ */

export function CampusRewardsSheet({
  open,
  onOpenChange,
  student,
  balance,
  entries,
  totalSavedPaise,
  referralClaimed,
  onOpenReferFriends,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  student: CampusStudentContext;
  balance: number;
  entries: RewardEntry[];
  totalSavedPaise: number;
  referralClaimed: boolean;
  onOpenReferFriends: () => void;
}) {
  const nextMilestone = balance < 100 ? 100 : balance < 250 ? 250 : 500;
  const progressPct = Math.min(100, Math.round((balance / nextMilestone) * 100));

  return (
    <BottomSheet
      open={open}
      onOpenChange={onOpenChange}
      title="Campus Rewards"
      description="Your Swiggy Student Rewards dashboard, active perks, referral bonuses & activity."
      noPaddingTop
      hideHeader
    >
      <div style={{ background: '#f4f5f7' }}>
        {/* Spacious Plum-to-Coral Scalloped Hero */}
        <div className="rewards-hero">
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 10 }}>
            <div>
              <div style={{ fontSize: 11.5, fontWeight: 700, color: '#ffd9c4' }}>
                Swiggy Student Rewards
              </div>
              <h2 style={{ margin: '2px 0 0', fontFamily: 'var(--font-display)', fontSize: 20, fontWeight: 700, letterSpacing: '-0.02em' }}>
                Campus Rewards
              </h2>
            </div>
            <button
              type="button"
              onClick={() => onOpenChange(false)}
              aria-label="Close Campus Rewards"
              style={{
                width: 44,
                height: 44,
                borderRadius: 999,
                border: '1px solid rgba(255,255,255,0.22)',
                background: 'rgba(255,255,255,0.12)',
                color: '#ffffff',
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <X size={18} />
            </button>
          </div>

          <div
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 8,
              padding: '3px 11px 3px 4px',
              borderRadius: 999,
              background: 'rgba(255,255,255,0.14)',
              fontSize: 11.5,
              fontWeight: 700,
              color: '#ffffff',
              marginBottom: 12,
            }}
          >
            <img
              src="/images/student-boy-badge.png"
              alt=""
              style={{ width: 22, height: 22, borderRadius: 999, objectFit: 'cover', objectPosition: 'top center' }}
            />
            <span>
              {student.studentName} · {student.campusName}
            </span>
          </div>

          {/* Side-by-Side Points + Total Savings Cards */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap: 10 }}>
            <div
              style={{
                padding: '12px 13px',
                borderRadius: 15,
                background: 'rgba(255,255,255,0.14)',
                border: '1px solid rgba(255,255,255,0.2)',
              }}
            >
              <div style={{ fontSize: 11, fontWeight: 700, color: '#ffe0cf' }}>Available Balance</div>
              <div className="tabular" style={{ fontSize: 26, fontWeight: 800, lineHeight: 1.15, marginTop: 3 }}>
                {balance} <span style={{ fontSize: 13, fontWeight: 700 }}>pts</span>
              </div>
              <div style={{ fontSize: 11, color: '#ffe9b0', fontWeight: 700, marginTop: 4 }}>
                {balance >= REWARD_REDEEM_THRESHOLD ? '₹10 off ready in cart' : `${REWARD_REDEEM_THRESHOLD - balance} pts to ₹10 off`}
              </div>
            </div>

            <div
              style={{
                padding: '12px 13px',
                borderRadius: 15,
                background: 'rgba(255,255,255,0.14)',
                border: '1px solid rgba(255,255,255,0.2)',
              }}
            >
              <div style={{ fontSize: 11, fontWeight: 700, color: '#d7ffe8' }}>Semester Savings</div>
              <div className="tabular" style={{ fontSize: 26, fontWeight: 800, lineHeight: 1.15, marginTop: 3 }}>
                {formatRupees(totalSavedPaise)}
              </div>
              <div style={{ fontSize: 11, color: 'rgba(255,255,255,0.86)', fontWeight: 600, marginTop: 4 }}>
                Pool, pickup &amp; deals
              </div>
            </div>
          </div>

          {/* Milestone Progress Bar */}
          <div style={{ marginTop: 12 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 11, fontWeight: 700, color: 'rgba(255,255,255,0.88)' }}>
              <span>Next reward milestone</span>
              <span className="tabular">
                {balance} / {nextMilestone} pts
              </span>
            </div>
            <div style={{ marginTop: 5, height: 7, borderRadius: 999, background: 'rgba(255,255,255,0.2)', overflow: 'hidden' }}>
              <div
                style={{
                  width: `${progressPct}%`,
                  height: '100%',
                  borderRadius: 999,
                  background: 'linear-gradient(90deg, #FFE135 0%, #FFB020 100%)',
                }}
              />
            </div>
          </div>
        </div>
        <div style={{ marginTop: -13, position: 'relative', zIndex: 2 }}>
          <ScallopWaveDivider fill="#f4f5f7" />
        </div>

        <div style={{ padding: '6px 14px 22px', display: 'flex', flexDirection: 'column', gap: 12 }}>
          {/* Active Student Benefits Strip (C-22 fixed: soft-tinted icon wells!) */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, minmax(0, 1fr))', gap: 8 }}>
            {[
              { title: '₹0 Delivery', sub: 'At 3/3 in pool', icon: Truck, color: '#127A4A', bg: '#e8f7ee' },
              { title: 'Pay alone', sub: 'Your own bill', icon: Users, color: '#C93E00', bg: '#fff2ea' },
              { title: `+${REWARD_POINTS_PER_ORDER} pts`, sub: 'Every order', icon: Award, color: '#5C38B8', bg: '#f1ecff' },
            ].map(perk => {
              const Icon = perk.icon;
              return (
                <div
                  key={perk.title}
                  style={{
                    background: '#ffffff',
                    borderRadius: 14,
                    padding: '10px 8px',
                    textAlign: 'center',
                    border: '1px solid var(--border-hairline)',
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                  }}
                >
                  <span
                    style={{
                      width: 30,
                      height: 30,
                      borderRadius: 999,
                      background: perk.bg,
                      display: 'inline-flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      marginBottom: 6,
                    }}
                  >
                    <Icon size={15} color={perk.color} aria-hidden="true" />
                  </span>
                  <div style={{ fontSize: 12.5, fontWeight: 800, color: '#16181d' }}>{perk.title}</div>
                  <div style={{ fontSize: 10.5, color: '#686b78', marginTop: 1 }}>{perk.sub}</div>
                </div>
              );
            })}
          </div>

          {/* Refer Your Friends Banner Card */}
          <button
            type="button"
            onClick={onOpenReferFriends}
            style={{
              width: '100%',
              padding: '13px 14px',
              borderRadius: 16,
              border: '1px solid #f7c9b0',
              background: 'linear-gradient(135deg, #fff5ee 0%, #ffebe0 100%)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: 12,
              textAlign: 'left',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 11, minWidth: 0 }}>
              <span
                style={{
                  width: 42,
                  height: 42,
                  borderRadius: 13,
                  background: '#FF5200',
                  color: '#ffffff',
                  display: 'inline-flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  flexShrink: 0,
                }}
              >
                <Gift size={20} aria-hidden="true" />
              </span>
              <div style={{ minWidth: 0 }}>
                <div style={{ fontSize: 14, fontWeight: 800, color: 'var(--ink-primary)' }}>
                  Refer Your Friends · +{REFERRAL_BONUS_POINTS} pts
                </div>
                <div style={{ fontSize: 12, color: 'var(--brand-orange-dark)', fontWeight: 600, marginTop: 2 }}>
                  {referralClaimed
                    ? 'Referral bonus unlocked! Invite more wingmates'
                    : 'Share your hostel code — both earn 50 bonus pts'}
                </div>
              </div>
            </div>
            <ChevronRight size={18} color="#C93E00" style={{ flexShrink: 0 }} aria-hidden="true" />
          </button>

          {/* Redeemable Campus Vouchers */}
          <div style={{ background: '#ffffff', borderRadius: 16, padding: '12px 14px', border: '1px solid var(--border-hairline)' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 13, fontWeight: 800, marginBottom: 10 }}>
              <Ticket size={15} color="#C93E00" aria-hidden="true" />
              <span>Redeemable Student Perks</span>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '9px 10px', borderRadius: 11, background: 'var(--surface-subtle)' }}>
                <div>
                  <div style={{ fontSize: 13, fontWeight: 800 }}>₹10 Instant Cart Discount</div>
                  <div style={{ fontSize: 11.5, color: 'var(--ink-secondary)' }}>100 pts · Auto-applicable at checkout</div>
                </div>
                <span
                  style={{
                    fontSize: 11,
                    fontWeight: 800,
                    padding: '4px 9px',
                    borderRadius: 999,
                    background: balance >= 100 ? 'var(--rating-mint-bg)' : '#ffffff',
                    color: balance >= 100 ? 'var(--rating-mint-text)' : 'var(--ink-secondary)',
                    border: '1px solid var(--border-hairline)',
                  }}
                >
                  {balance >= 100 ? 'Unlocked' : `${100 - balance} pts left`}
                </span>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '9px 10px', borderRadius: 11, background: 'var(--surface-subtle)' }}>
                <div>
                  <div style={{ fontSize: 13, fontWeight: 800 }}>₹30 Late-Night Feast Voucher</div>
                  <div style={{ fontSize: 11.5, color: 'var(--ink-secondary)' }}>250 pts · Valid on ANC &amp; Campus Pizza</div>
                </div>
                <span
                  style={{
                    fontSize: 11,
                    fontWeight: 800,
                    padding: '4px 9px',
                    borderRadius: 999,
                    background: balance >= 250 ? 'var(--rating-mint-bg)' : '#ffffff',
                    color: balance >= 250 ? 'var(--rating-mint-text)' : 'var(--ink-secondary)',
                    border: '1px solid var(--border-hairline)',
                  }}
                >
                  {balance >= 250 ? 'Unlocked' : `${250 - balance} pts left`}
                </span>
              </div>
            </div>
          </div>

          {/* Points Ledger */}
          <div style={{ background: '#ffffff', borderRadius: 16, padding: '12px 14px', border: '1px solid var(--border-hairline)' }}>
            <div style={{ fontSize: 13, fontWeight: 800, marginBottom: 8 }}>Recent Points Activity</div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              {entries.map(entry => (
                <div
                  key={entry.id}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: 10,
                    padding: '9px 10px',
                    borderRadius: 11,
                    background: 'var(--surface-subtle)',
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: 9, minWidth: 0 }}>
                    <span
                      style={{
                        width: 28,
                        height: 28,
                        borderRadius: 9,
                        background: entry.pointsDelta >= 0 ? 'var(--rating-mint-bg)' : 'var(--brand-orange-tint)',
                        color: entry.pointsDelta >= 0 ? 'var(--rating-mint-text)' : 'var(--brand-orange-dark)',
                        display: 'inline-flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        flexShrink: 0,
                      }}
                    >
                      {entry.pointsDelta >= 0 ? <Sparkles size={14} aria-hidden="true" /> : <Ticket size={14} aria-hidden="true" />}
                    </span>
                    <div style={{ minWidth: 0 }}>
                      <div style={{ fontSize: 12.5, fontWeight: 700, color: 'var(--ink-primary)' }}>{entry.label}</div>
                      <div style={{ fontSize: 11, color: 'var(--ink-secondary)' }}>
                        {entry.orderId} · {entry.timestampLabel}
                      </div>
                    </div>
                  </div>
                  <span
                    className="tabular"
                    style={{
                      fontSize: 13,
                      fontWeight: 800,
                      flexShrink: 0,
                      color: entry.pointsDelta >= 0 ? 'var(--rating-mint-text)' : 'var(--brand-orange-dark)',
                    }}
                  >
                    {entry.pointsDelta >= 0 ? `+${entry.pointsDelta}` : entry.pointsDelta} pts
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </BottomSheet>
  );
}

export function ReferFriendsModal({
  open,
  onOpenChange,
  campusName,
  referralClaimed,
  onClaimReferralBonus,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  campusName: string;
  referralClaimed: boolean;
  onClaimReferralBonus: () => void;
}) {
  const [copied, setCopied] = useState(false);
  const referralCode = 'BITS-AARAV50';

  const handleCopy = () => {
    try {
      navigator.clipboard?.writeText(referralCode);
    } catch {
      // ignore clipboard restrictions
    }
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <BottomSheet
      open={open}
      onOpenChange={onOpenChange}
      title="Refer Your Friends"
      description="Invite hostelmates to Swiggy Campus and earn 50 bonus Campus Rewards points."
      floatingClose
      noPaddingTop
      hideHeader
    >
      <div style={{ borderRadius: '22px 22px 0 0', overflow: 'hidden', background: '#ffffff' }}>
        <div
          style={{
            background: 'linear-gradient(135deg, #FF5200 0%, #E03E1F 55%, #8E1B4B 100%)',
            color: '#ffffff',
            padding: '20px 18px 18px',
            textAlign: 'center',
          }}
        >
          <div
            style={{
              width: 52,
              height: 52,
              borderRadius: 16,
              margin: '0 auto 10px',
              background: 'rgba(255,255,255,0.18)',
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <Gift size={26} color="#FFE135" aria-hidden="true" />
          </div>
          <h2 style={{ margin: 0, fontSize: 20, fontWeight: 800, letterSpacing: '-0.02em' }}>
            Refer Friends, Earn +{REFERRAL_BONUS_POINTS} pts
          </h2>
          <p style={{ margin: '6px auto 0', maxWidth: 290, fontSize: 12.5, lineHeight: 1.4, color: 'rgba(255,255,255,0.9)' }}>
            Invite {campusName} wingmates to Swiggy Campus. When they verify their college ID, you both get {REFERRAL_BONUS_POINTS} Campus Rewards pts!
          </p>
        </div>

        <div style={{ padding: '16px 16px 20px', display: 'flex', flexDirection: 'column', gap: 14 }}>
          {/* Copyable Referral Code Box */}
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: 10,
              padding: '11px 14px',
              borderRadius: 14,
              border: '1.5px dashed var(--brand-orange)',
              background: 'var(--brand-orange-tint)',
            }}
          >
            <div>
              <div style={{ fontSize: 11, fontWeight: 700, color: 'var(--brand-orange-dark)' }}>
                Your campus invite code
              </div>
              <div className="tabular" style={{ fontFamily: 'var(--font-display)', fontSize: 19, fontWeight: 700, letterSpacing: '0.04em', color: '#16181d', marginTop: 2 }}>
                {referralCode}
              </div>
            </div>
            <button
              type="button"
              onClick={handleCopy}
              className="secondary-cta-btn"
              style={{ minHeight: 38, padding: '0 12px', fontSize: 12.5, borderColor: 'var(--brand-orange-border)' }}
            >
              {copied ? <Check size={14} color="#127A4A" aria-hidden="true" /> : <Copy size={14} aria-hidden="true" />}
              <span>{copied ? 'Copied' : 'Copy'}</span>
            </button>
          </div>

          {/* 1-2-3 Connected Referral Timeline (C-19 fixed!) */}
          <div className="timeline-step-list">
            {[
              'Share your invite code in your hostel WhatsApp group.',
              'Your friend verifies their college email on Swiggy Campus.',
              `You both instantly unlock +${REFERRAL_BONUS_POINTS} pts toward ₹10 & ₹30 off!`,
            ].map((line, i) => (
              <div key={line} style={{ position: 'relative', zIndex: 1, display: 'flex', alignItems: 'center', gap: 10 }}>
                <span
                  style={{
                    width: 24,
                    height: 24,
                    borderRadius: 999,
                    background: '#ece8ff',
                    color: '#5c38b8',
                    fontSize: 11.5,
                    fontWeight: 800,
                    display: 'inline-flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    flexShrink: 0,
                  }}
                >
                  {i + 1}
                </span>
                <span style={{ fontSize: 12.5, color: '#686b78', fontWeight: 500, lineHeight: 1.35 }}>
                  {line}
                </span>
              </div>
            ))}
          </div>

          {referralClaimed ? (
            <div className="savings-banner" style={{ margin: 0 }} role="status">
              <CheckCircle2 size={17} aria-hidden="true" />
              <span>Invite shared! +{REFERRAL_BONUS_POINTS} pts credited to your Campus Rewards.</span>
            </div>
          ) : (
            <button
              type="button"
              className="primary-cta-btn orange"
              style={{ width: '100%' }}
              onClick={onClaimReferralBonus}
            >
              <Share2 size={16} aria-hidden="true" />
              <span>Share Invite &amp; Earn +{REFERRAL_BONUS_POINTS} pts</span>
            </button>
          )}
        </div>
      </div>
    </BottomSheet>
  );
}

/* ============================================================================
   5. Global Search Overlay
   ============================================================================ */

export function GlobalSearchView({
  vendors,
  onBack,
  onOpenVendor,
  onQuickAddItem,
}: {
  vendors: Vendor[];
  onBack: () => void;
  onOpenVendor: (vendorId: string) => void;
  onQuickAddItem: (item: MenuItem) => void;
}) {
  const [query, setQuery] = useState('');
  const [tab, setTab] = useState<'restaurants' | 'dishes'>('restaurants');

  const suggestions = ['Maggi', 'Pizza', 'Chai', 'Dosa', 'Protein', 'Momos'];
  const q = query.trim().toLowerCase();

  const matchingVendors = q
    ? vendors.filter(
        v =>
          v.name.toLowerCase().includes(q) ||
          v.cuisines.some(c => c.toLowerCase().includes(q)) ||
          v.items.some(i => i.name.toLowerCase().includes(q)),
      )
    : vendors;

  const matchingDishes = vendors.flatMap(vendor =>
    vendor.items
      .filter(i => (!q ? true : i.name.toLowerCase().includes(q) || i.category.toLowerCase().includes(q) || vendor.name.toLowerCase().includes(q)))
      .map(item => ({ item, vendor })),
  );

  return (
    <div style={{ minHeight: '100%', background: '#ffffff' }}>
      <header className="page-top-bar" style={{ flexDirection: 'column', alignItems: 'stretch', gap: 10 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <button type="button" className="icon-circle-btn" onClick={onBack} aria-label="Close search">
            <ArrowLeft size={18} />
          </button>
          <div className="menu-search-bar" style={{ margin: 0, flex: 1 }}>
            <Search size={17} color="#545764" aria-hidden="true" />
            <label htmlFor="global-swiggy-search" className="sr-only">
              Search restaurants and dishes
            </label>
            <input
              id="global-swiggy-search"
              type="search"
              autoFocus
              className="menu-search-input"
              placeholder="Search for dishes & restaurants"
              value={query}
              onChange={e => setQuery(e.target.value)}
            />
            {query && (
              <button type="button" onClick={() => setQuery('')} aria-label="Clear search" style={{ border: 0, background: 'transparent', padding: 4 }}>
                <X size={16} color="#545764" />
              </button>
            )}
          </div>
        </div>

        <div style={{ display: 'flex', gap: 8 }}>
          <button
            type="button"
            className="filter-chip dark-active"
            aria-pressed={tab === 'restaurants'}
            onClick={() => setTab('restaurants')}
          >
            Restaurants ({matchingVendors.length})
          </button>
          <button
            type="button"
            className="filter-chip dark-active"
            aria-pressed={tab === 'dishes'}
            onClick={() => setTab('dishes')}
          >
            Dishes ({matchingDishes.length})
          </button>
        </div>
      </header>

      {!q && (
        <div style={{ padding: '12px 14px 4px' }}>
          <div style={{ fontSize: 12.5, fontWeight: 800, color: 'var(--ink-secondary)', marginBottom: 8 }}>
            Popular campus searches
          </div>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
            {suggestions.map(term => (
              <button key={term} type="button" className="filter-chip" onClick={() => setQuery(term)}>
                {term}
              </button>
            ))}
          </div>
        </div>
      )}

      <div style={{ padding: '12px 14px 30px', display: 'flex', flexDirection: 'column', gap: 12 }}>
        {tab === 'restaurants' ? (
          matchingVendors.length > 0 ? (
            matchingVendors.map(v => (
              <button
                key={v.id}
                type="button"
                onClick={() => onOpenVendor(v.id)}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 12,
                  padding: 10,
                  borderRadius: 14,
                  border: '1px solid var(--border-hairline)',
                  background: '#ffffff',
                  textAlign: 'left',
                }}
              >
                <img src={v.image} alt={v.name} style={{ width: 64, height: 64, borderRadius: 12, objectFit: 'cover', flexShrink: 0 }} />
                <div style={{ minWidth: 0, flex: 1 }}>
                  <div style={{ fontSize: 15, fontWeight: 800, color: 'var(--ink-primary)' }}>{v.name}</div>
                  <div className="vendor-rating-line" style={{ fontSize: 12.5, marginTop: 2 }}>
                    <StarCircle size={9} />
                    <span>
                      {v.rating.toFixed(1)} • {v.etaMins}
                    </span>
                  </div>
                  <div className="vendor-meta">{v.cuisines.join(', ')}</div>
                </div>
              </button>
            ))
          ) : (
            <div className="grouped-card" style={{ margin: 0, textAlign: 'center', padding: 22 }}>
              <p style={{ margin: '0 0 10px', fontWeight: 700 }}>No restaurants found for &ldquo;{query}&rdquo;</p>
              <button type="button" className="secondary-cta-btn" onClick={() => setQuery('')}>
                Clear search
              </button>
            </div>
          )
        ) : matchingDishes.length > 0 ? (
          matchingDishes.map(({ item, vendor }) => (
            <div
              key={item.id}
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: 10,
                padding: 10,
                borderRadius: 14,
                border: '1px solid var(--border-hairline)',
              }}
            >
              <button
                type="button"
                onClick={() => onOpenVendor(vendor.id)}
                style={{ display: 'flex', alignItems: 'center', gap: 10, border: 0, background: 'transparent', padding: 0, textAlign: 'left', minWidth: 0, flex: 1 }}
              >
                <img src={item.image} alt={item.name} style={{ width: 58, height: 58, borderRadius: 12, objectFit: 'cover', flexShrink: 0 }} />
                <div style={{ minWidth: 0 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
                    <FssaiMark diet={item.diet} />
                    <RatingMintPill rating={item.rating} count={item.ratingCount} />
                  </div>
                  <div style={{ fontSize: 13.5, fontWeight: 800, marginTop: 3 }}>{item.name}</div>
                  <div style={{ fontSize: 11.5, color: 'var(--ink-secondary)' }}>{vendor.name}</div>
                </div>
              </button>
              <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: 6 }}>
                <DealPrice pricePaise={item.pricePaise} listPricePaise={item.listPricePaise} highlight={item.isDealHighlight} />
                <button
                  type="button"
                  className="swiggy-add-btn"
                  style={{ minWidth: 66, minHeight: 32 }}
                  onClick={() => onQuickAddItem(item)}
                >
                  ADD
                </button>
              </div>
            </div>
          ))
        ) : (
          <div className="grouped-card" style={{ margin: 0, textAlign: 'center', padding: 22 }}>
            <p style={{ margin: '0 0 10px', fontWeight: 700 }}>No dishes found for &ldquo;{query}&rdquo;</p>
            <button type="button" className="secondary-cta-btn" onClick={() => setQuery('')}>
              Clear search
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

/* ============================================================================
   6. Instamart Campus Essentials Sheet (Matches archive-2/22 & 23 Detail)
   ============================================================================ */

export function InstamartCampusSheet({
  open,
  onOpenChange,
  dropPoint,
  onConfirmGroceryDemo,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  dropPoint: string;
  onConfirmGroceryDemo: (label: string, totalPaise: number) => void;
}) {
  const [selectedItem, setSelectedItem] = useState<GroceryItem>(GROCERY_ESSENTIALS[0]);
  const [selectedVariantId, setSelectedVariantId] = useState<string>(GROCERY_ESSENTIALS[0].variants[0].id);
  const [infoTab, setInfoTab] = useState<'highlights' | 'description'>('highlights');
  const [confirmedMsg, setConfirmedMsg] = useState<string | null>(null);

  const variant = selectedItem.variants.find(v => v.id === selectedVariantId) ?? selectedItem.variants[0];

  const categoryLabels: Record<GroceryItem['category'], string> = {
    protein: 'Protein & Shakes',
    coffee: 'Cold Coffee',
    snacks: 'Study Snacks',
  };

  return (
    <BottomSheet
      open={open}
      onOpenChange={o => {
        if (!o) setConfirmedMsg(null);
        onOpenChange(o);
      }}
      title="Instamart · Campus 12m"
      description={`Quick-commerce essentials · Drop at ${dropPoint}`}
      noPaddingTop
      hideHeader
    >
      <div className="sheet-flex-shell">
        <div style={{ padding: '10px 16px 10px', borderBottom: '1px solid var(--border-hairline)', flexShrink: 0 }}>
          <div className="sheet-handle" aria-hidden="true" style={{ marginBottom: 8 }} />
          <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 10 }}>
            <div>
              <h2 className="sheet-title">Instamart · Campus 12m</h2>
              <p className="sheet-desc">Quick-commerce essentials · Drop at {dropPoint}</p>
            </div>
            <button type="button" className="icon-circle-btn" onClick={() => onOpenChange(false)} aria-label="Close Instamart">
              <X size={18} />
            </button>
          </div>
        </div>

        <div className="sheet-scroll-body" style={{ padding: '12px 16px 18px' }}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          {/* Category / Product Switcher Pills */}
          <div style={{ display: 'flex', gap: 8, overflowX: 'auto', paddingRight: 16 }}>
            {GROCERY_ESSENTIALS.map(g => (
              <button
                key={g.id}
                type="button"
                className="filter-chip"
                aria-pressed={selectedItem.id === g.id}
                onClick={() => {
                  setSelectedItem(g);
                  setSelectedVariantId(g.variants[0].id);
                  setConfirmedMsg(null);
                }}
              >
                <ShoppingBag size={13} aria-hidden="true" />
                <span>{categoryLabels[g.category]}</span>
              </button>
            ))}
          </div>

          {/* Pure White Studio Stage (C-03 fixed: zero white-box halo + generous bottle scale!) */}
          <div
            style={{
              borderRadius: 16,
              background: '#ffffff',
              border: '1px solid #eceef2',
              height: 196,
              padding: 8,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              overflow: 'hidden',
            }}
          >
            <img
              src={selectedItem.image}
              alt={selectedItem.name}
              style={{ maxWidth: '100%', maxHeight: '100%', objectFit: 'contain', borderRadius: 10 }}
            />
          </div>

          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 4,
                fontSize: 11.5,
                fontWeight: 700,
                color: '#5C38B8',
                background: '#f3f0ff',
                padding: '3px 9px',
                borderRadius: 8,
              }}
            >
              <Clock size={12} aria-hidden="true" />
              {selectedItem.etaMins}
            </span>
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4, fontSize: 12, fontWeight: 700, color: 'var(--action-green)' }}>
              <Star size={12} fill="currentColor" strokeWidth={0} aria-hidden="true" />
              {selectedItem.rating} ({selectedItem.ratingCountLabel})
            </span>
          </div>

          <div>
            <div style={{ fontSize: 11.5, fontWeight: 600, color: '#686b78' }}>{selectedItem.brand}</div>
            <h3 style={{ margin: '2px 0 0', fontSize: 16, fontWeight: 700, lineHeight: 1.3 }}>{selectedItem.name}</h3>
          </div>

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
            {selectedItem.tags.map(t => (
              <span key={t} style={{ padding: '3px 9px', borderRadius: 8, background: 'var(--surface-subtle)', fontSize: 11, fontWeight: 600, color: '#545764' }}>
                {t}
              </span>
            ))}
          </div>

          {/* Pack-Size Variant Cards matching archive-2/22 centered bottom-border X left knockout */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap: 10 }}>
            {selectedItem.variants.map(v => {
              const active = variant.id === v.id;
              return (
                <button
                  key={v.id}
                  type="button"
                  onClick={() => setSelectedVariantId(v.id)}
                  style={{
                    position: 'relative',
                    padding: '11px 11px 15px',
                    borderRadius: 13,
                    border: `2px solid ${active ? '#1d4ed8' : 'var(--border-hairline)'}`,
                    background: active ? '#f0f6ff' : '#ffffff',
                    textAlign: 'left',
                  }}
                >
                  <div style={{ fontSize: 13, fontWeight: 800, color: '#16181d' }}>{v.packLabel}</div>
                  <div style={{ fontSize: 11.5, fontWeight: 800, color: 'var(--rating-mint-text)', marginTop: 2 }}>
                    {v.discountPct}% OFF
                  </div>
                  <div style={{ display: 'flex', alignItems: 'baseline', gap: 5, marginTop: 4 }}>
                    <span className="tabular" style={{ fontSize: 14.5, fontWeight: 800, color: '#16181d' }}>
                      {formatRupees(v.pricePaise)}
                    </span>
                    <span className="price-strike">{formatRupees(v.listPricePaise)}</span>
                  </div>
                  <div style={{ fontSize: 11, color: '#686b78', marginTop: 2 }}>{v.unitRateLabel}</div>
                  <span
                    style={{
                      position: 'absolute',
                      left: '50%',
                      transform: 'translateX(-50%)',
                      bottom: -8,
                      padding: '0 7px',
                      background: '#ffffff',
                      color: '#7c5429',
                      fontSize: 10,
                      fontWeight: 700,
                      whiteSpace: 'nowrap',
                    }}
                  >
                    {v.stockLeft} left
                  </span>
                </button>
              );
            })}
          </div>

          {/* 3-Column Trust Strip matching archive-2/23 (dark monochrome icons + 2-line stacked labels + vertical dividers) */}
          <div
            style={{
              marginTop: 6,
              display: 'grid',
              gridTemplateColumns: 'repeat(3, minmax(0, 1fr))',
              padding: '11px 4px',
              borderRadius: 13,
              background: '#f7f8fa',
              border: '1px solid var(--border-hairline)',
              textAlign: 'center',
            }}
          >
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 3, borderRight: '1px solid #e2e5ec', paddingInline: 4 }}>
              <RotateCcw size={16} color="#16181d" strokeWidth={1.9} aria-hidden="true" />
              <span style={{ fontSize: 11, fontWeight: 800, color: '#16181d', lineHeight: 1.15 }}>48 Hours</span>
              <span style={{ fontSize: 10.5, fontWeight: 500, color: '#686b78', lineHeight: 1.1 }}>Refund*</span>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 3, borderRight: '1px solid #e2e5ec', paddingInline: 4 }}>
              <Truck size={16} color="#16181d" strokeWidth={1.9} aria-hidden="true" />
              <span style={{ fontSize: 11, fontWeight: 800, color: '#16181d', lineHeight: 1.15 }}>Fast</span>
              <span style={{ fontSize: 10.5, fontWeight: 500, color: '#686b78', lineHeight: 1.1 }}>Delivery</span>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 3, paddingInline: 4 }}>
              <Headphones size={16} color="#16181d" strokeWidth={1.9} aria-hidden="true" />
              <span style={{ fontSize: 11, fontWeight: 800, color: '#16181d', lineHeight: 1.15 }}>24/7</span>
              <span style={{ fontSize: 10.5, fontWeight: 500, color: '#686b78', lineHeight: 1.1 }}>Support</span>
            </div>
          </div>

          {/* Stateful Highlights | Description Pill Tabs */}
          <div>
            <div style={{ display: 'flex', gap: 8, marginBottom: 8 }}>
              <button
                type="button"
                className="filter-chip dark-active"
                aria-pressed={infoTab === 'highlights'}
                onClick={() => setInfoTab('highlights')}
                style={{ minHeight: 34 }}
              >
                Highlights
              </button>
              <button
                type="button"
                className="filter-chip dark-active"
                aria-pressed={infoTab === 'description'}
                onClick={() => setInfoTab('description')}
                style={{ minHeight: 34 }}
              >
                Description
              </button>
            </div>

            <div style={{ borderRadius: 12, border: '1px solid var(--border-hairline)', padding: 12, background: '#ffffff' }}>
              {infoTab === 'highlights' ? (
                Object.entries(selectedItem.highlights).map(([k, val]) => (
                  <div key={k} className="bill-row" style={{ padding: '4px 0', fontSize: 12.5 }}>
                    <span style={{ fontWeight: 600, color: '#16181d' }}>{k}</span>
                    <span style={{ textAlign: 'right' }}>{val}</span>
                  </div>
                ))
              ) : (
                <p style={{ margin: 0, fontSize: 12.5, lineHeight: 1.5, color: '#686b78' }}>
                  {selectedItem.description}
                </p>
              )}
            </div>
          </div>
          </div>
        </div>

        {/* Non-overlapping Pinned Bottom CTA (C-03 fixed!) */}
        <div className="sheet-pinned-footer">
          {confirmedMsg ? (
            <div className="savings-banner" style={{ margin: 0 }} role="status">
              <CheckCircle2 size={17} aria-hidden="true" />
              <span>{confirmedMsg}</span>
            </div>
          ) : (
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12 }}>
              <div>
                <div style={{ fontSize: 11.5, fontWeight: 700, color: '#686b78' }}>
                  {variant.packLabel} · <span style={{ color: 'var(--rating-mint-text)' }}>{variant.discountPct}% OFF</span>
                </div>
                <div style={{ display: 'flex', alignItems: 'baseline', gap: 6 }}>
                  <span className="tabular" style={{ fontSize: 16.5, fontWeight: 800 }}>
                    {formatRupees(variant.pricePaise)}
                  </span>
                  <span className="price-strike">{formatRupees(variant.listPricePaise)}</span>
                </div>
              </div>
              <button
                type="button"
                className="primary-cta-btn"
                style={{ background: '#1d4ed8', minWidth: 132 }}
                onClick={() => {
                  const label = `${selectedItem.name} (${variant.packLabel})`;
                  onConfirmGroceryDemo(label, variant.pricePaise);
                  setConfirmedMsg(`Added to Instamart 12-min drop (${formatRupees(variant.pricePaise)}) → ${dropPoint}`);
                }}
              >
                ADD
              </button>
            </div>
          )}
        </div>
      </div>
    </BottomSheet>
  );
}

/* ============================================================================
   7. Study Tables (Dineout Campus) — 1-Hr Off-Peak Slots & 2/3/4/6 Group Sizes
   ============================================================================ */

export function StudyTablesSheet({
  open,
  onOpenChange,
  bookings,
  onBookTable,
  onCancelBooking,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  bookings: StudyBooking[];
  onBookTable: (
    cafeId: string,
    dayLabel: string,
    slot: string,
    guests: number,
    seatingStyle: string,
    withCoffee: boolean,
  ) => void;
  onCancelBooking: (bookingId: string) => void;
}) {
  const [selectedCafeId, setSelectedCafeId] = useState(STUDY_CAFES[0].id);
  const cafe = STUDY_CAFES.find(c => c.id === selectedCafeId) ?? STUDY_CAFES[0];
  const [dayLabel, setDayLabel] = useState<'Today' | 'Tomorrow'>('Today');
  const [slotId, setSlotId] = useState(cafe.slots[0].id);
  const [guests, setGuests] = useState<number>(2);
  const [seatingStyle, setSeatingStyle] = useState<string>(cafe.seatingStyles[0]);
  const [withCoffee, setWithCoffee] = useState(true);

  const selectedSlot = cafe.slots.find(s => s.id === slotId) ?? cafe.slots[0];
  const morningSlots = cafe.slots.filter(s => s.period === 'Morning');
  const afternoonSlots = cafe.slots.filter(s => s.period === 'Afternoon');
  const activeBookings = bookings.filter(b => b.status === 'confirmed');

  return (
    <BottomSheet
      open={open}
      onOpenChange={onOpenChange}
      title="Study Tables · Dineout Campus"
      description="Reserve 1-hour cafe tables (11 AM – 6 PM) with Wi-Fi & power sockets"
      noPaddingTop
      hideHeader
    >
      <div className="sheet-flex-shell">
        <div style={{ padding: '10px 16px 10px', borderBottom: '1px solid var(--border-hairline)', flexShrink: 0 }}>
          <div className="sheet-handle" aria-hidden="true" style={{ marginBottom: 8 }} />
          <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 10 }}>
            <div>
              <h2 className="sheet-title">Study Tables · Dineout Campus</h2>
              <p className="sheet-desc">Reserve 1-hour cafe tables (11 AM – 6 PM) with Wi-Fi &amp; power sockets</p>
            </div>
            <button type="button" className="icon-circle-btn" onClick={() => onOpenChange(false)} aria-label="Close Study Tables">
              <X size={18} />
            </button>
          </div>
        </div>

        <div className="sheet-scroll-body" style={{ padding: '12px 16px 16px' }}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          {/* Cafe Selector Rail */}
          <div style={{ display: 'flex', gap: 8, overflowX: 'auto', paddingRight: 16 }}>
            {STUDY_CAFES.map(c => (
              <button
                key={c.id}
                type="button"
                className="filter-chip"
                aria-pressed={cafe.id === c.id}
                onClick={() => {
                  setSelectedCafeId(c.id);
                  setSlotId(c.slots[0].id);
                  setSeatingStyle(c.seatingStyles[0]);
                }}
              >
                <Coffee size={13} aria-hidden="true" />
                <span>{c.name}</span>
              </button>
            ))}
          </div>

          {/* Cafe Card + Accurately Icon-Mapped Amenities (C-06 & C-17 fixed!) */}
          <div style={{ borderRadius: 15, border: '1px solid var(--border-hairline)', overflow: 'hidden', background: '#ffffff' }}>
            <img src={cafe.image} alt={cafe.name} style={{ width: '100%', height: 104, objectFit: 'cover', display: 'block' }} />
            <div style={{ padding: 11 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
                <h3 style={{ margin: 0, fontSize: 15.5, fontWeight: 700 }}>{cafe.name}</h3>
                <span className="rating-mint-pill">
                  ★ {cafe.rating} ({cafe.ratingCountLabel})
                </span>
              </div>
              <div style={{ fontSize: 12, color: '#686b78', marginTop: 3 }}>
                <MapPin size={12} style={{ verticalAlign: 'middle' }} aria-hidden="true" /> {cafe.locality}
              </div>
              <div style={{ fontSize: 12, fontWeight: 700, color: 'var(--brand-orange-dark)', marginTop: 4 }}>{cafe.offerLabel}</div>
              <div style={{ fontSize: 11.5, color: '#686b78', marginTop: 2 }}>{cafe.minSpendLabel}</div>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginTop: 7 }}>
                {cafe.amenities.map(a => {
                  const low = a.toLowerCase();
                  return (
                    <span
                      key={a}
                      style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: 4,
                        padding: '3px 8px',
                        borderRadius: 8,
                        background: 'var(--surface-subtle)',
                        fontSize: 11,
                        fontWeight: 600,
                        color: '#545764',
                      }}
                    >
                      {low.includes('wi-fi') ? (
                        <Wifi size={11} aria-hidden="true" />
                      ) : low.includes('ac') ? (
                        <Wind size={11} aria-hidden="true" />
                      ) : low.includes('whiteboard') ? (
                        <Sparkles size={11} aria-hidden="true" />
                      ) : (
                        <Plug size={11} aria-hidden="true" />
                      )}
                      {a}
                    </span>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Unified Day + Table For Controls (C-17 fixed: consistent dark-active pills!) */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 9 }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
              <span style={{ fontSize: 12.5, fontWeight: 700, color: '#16181d' }}>Day</span>
              <div style={{ display: 'flex', gap: 6 }}>
                {(['Today', 'Tomorrow'] as const).map(d => (
                  <button
                    key={d}
                    type="button"
                    className="filter-chip dark-active"
                    style={{ minHeight: 34, padding: '0 13px' }}
                    aria-pressed={dayLabel === d}
                    onClick={() => setDayLabel(d)}
                  >
                    {d}
                  </button>
                ))}
              </div>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
              <span style={{ fontSize: 12.5, fontWeight: 700, color: '#16181d' }}>Table for</span>
              <div style={{ display: 'flex', gap: 6 }}>
                {[2, 3, 4, 6].map(n => (
                  <button
                    key={n}
                    type="button"
                    className="filter-chip dark-active tabular"
                    style={{ minWidth: 38, height: 34, minHeight: 34, padding: 0, justifyContent: 'center' }}
                    aria-pressed={guests === n}
                    onClick={() => setGuests(n)}
                  >
                    {n}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* 1-Hour Slots (Morning & Afternoon) */}
          <div>
            <div style={{ fontSize: 12.5, fontWeight: 700, color: '#16181d', marginBottom: 6 }}>Select 1-hour slot</div>

            {morningSlots.length > 0 && (
              <div style={{ marginBottom: 8 }}>
                <div style={{ fontSize: 11.5, fontWeight: 600, color: '#686b78', marginBottom: 5 }}>Morning</div>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap: 7 }}>
                  {morningSlots.map(s => {
                    const active = selectedSlot.id === s.id;
                    return (
                      <button
                        key={s.id}
                        type="button"
                        onClick={() => setSlotId(s.id)}
                        aria-pressed={active}
                        style={{
                          padding: '8px 10px',
                          borderRadius: 11,
                          border: `1.5px solid ${active ? 'var(--brand-orange)' : 'var(--border-hairline)'}`,
                          background: active ? 'var(--brand-orange-tint)' : '#ffffff',
                          textAlign: 'left',
                        }}
                      >
                        <div style={{ fontSize: 11.5, fontWeight: 700, color: '#16181d' }}>{s.label}</div>
                        <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 3, fontSize: 10.5, fontWeight: 700 }}>
                          <span style={{ color: 'var(--rating-mint-text)' }}>{s.discountLabel}</span>
                          <span style={{ color: '#686b78' }}>{s.tablesLeft} left</span>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {afternoonSlots.length > 0 && (
              <div>
                <div style={{ fontSize: 11.5, fontWeight: 600, color: '#686b78', marginBottom: 5 }}>Afternoon</div>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap: 7 }}>
                  {afternoonSlots.map(s => {
                    const active = selectedSlot.id === s.id;
                    return (
                      <button
                        key={s.id}
                        type="button"
                        onClick={() => setSlotId(s.id)}
                        aria-pressed={active}
                        style={{
                          padding: '8px 10px',
                          borderRadius: 11,
                          border: `1.5px solid ${active ? 'var(--brand-orange)' : 'var(--border-hairline)'}`,
                          background: active ? 'var(--brand-orange-tint)' : '#ffffff',
                          textAlign: 'left',
                        }}
                      >
                        <div style={{ fontSize: 11.5, fontWeight: 700, color: '#16181d' }}>{s.label}</div>
                        <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 3, fontSize: 10.5, fontWeight: 700 }}>
                          <span style={{ color: 'var(--rating-mint-text)' }}>{s.discountLabel}</span>
                          <span style={{ color: '#686b78' }}>{s.tablesLeft} left</span>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
          </div>

          {activeBookings.length > 0 && (
            <div style={{ borderTop: '1px solid var(--border-hairline)', paddingTop: 10 }}>
              <div style={{ fontSize: 12.5, fontWeight: 800, marginBottom: 8 }}>Your table reservations</div>
              {activeBookings.map(b => (
                <div
                  key={b.id}
                  style={{
                    padding: 11,
                    borderRadius: 12,
                    background: 'var(--rating-mint-bg)',
                    border: '1px solid #b5e8cb',
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    gap: 8,
                    marginBottom: 8,
                  }}
                >
                  <div>
                    <div style={{ fontSize: 13, fontWeight: 800 }}>
                      {b.cafeName} · Code {b.bookingCode}
                    </div>
                    <div style={{ fontSize: 11.5, color: '#686b78' }}>
                      {b.dayLabel} · {b.slot} · Table for {b.guests}
                      {b.withCoffeePreorder ? ' · Coffee pre-ordered' : ''}
                    </div>
                  </div>
                  <button
                    type="button"
                    className="secondary-cta-btn"
                    style={{ minHeight: 32, padding: '0 10px', fontSize: 11.5 }}
                    onClick={() => onCancelBooking(b.id)}
                  >
                    Cancel
                  </button>
                </div>
              ))}
            </div>
          )}
          </div>
        </div>

        {/* Pinned Study Tables Footer with Pre-Order Toggle + Reserve CTA always visible (C-06 fixed!) */}
        <div className="sheet-pinned-footer" style={{ display: 'flex', flexDirection: 'column', gap: 9 }}>
          <label style={{ display: 'flex', alignItems: 'center', gap: 9, fontSize: 12.5, fontWeight: 600, color: '#16181d', cursor: 'pointer' }}>
            <input type="checkbox" checked={withCoffee} onChange={e => setWithCoffee(e.target.checked)} />
            <span>Add {cafe.preorderCoffeeLabel}</span>
          </label>
          <button
            type="button"
            className="primary-cta-btn"
            style={{ width: '100%' }}
            onClick={() => onBookTable(cafe.id, dayLabel, selectedSlot.label, guests, seatingStyle, withCoffee)}
          >
            Reserve table for {guests} · {dayLabel}
          </button>
        </div>
      </div>
    </BottomSheet>
  );
}
