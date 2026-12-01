/**
 * Private Support Marketplace Data & Payment Provider Interface (Section 7)
 * =============================================================================
 * - All directory/finance data is synthetic DEMO DATA.
 * - Free / pro bono options ALWAYS rank before paid options.
 * - Platform fee (12% default or flat) is paid by the professional, NEVER survivor.
 * - Zero fee on pro bono slots; fee NEVER affects ranking or visibility.
 * =============================================================================
 */

import type { LanguageCode } from './directory-data';

export type ProfessionalRole = 'lawyer' | 'counsellor';
export type FeeModel = 'percent_12' | 'flat_150';

export interface MarketplaceProfessional {
  id: string;
  displayName: string;
  role: ProfessionalRole;
  licenseNumberMasked: string;
  licenseVerified: boolean;
  conductSigned: boolean;
  confidentialitySigned: boolean;
  proBonoSlotsMonthly: number;
  trustedBadge: boolean;
  languages: LanguageCode[];
  regions: string[];
  modes: ('audio' | 'video' | 'in_person')[];
  pricingTier: 'free' | 'sliding' | 'fixed';
  priceEtb: number;
  waitEstimate: string;
  privacyNote: string;
  isDemo: true;
}

export interface SponsoredVoucher {
  id: string;
  code: string;
  sponsorName: string;
  coversPlatformFee: boolean;
  maxEtb: number;
  status: 'available' | 'redeemed';
  isDemo: true;
}

export const DEMO_VOUCHERS: SponsoredVoucher[] = [
  {
    id: 'v-ngo-1',
    code: 'NGOCARE2026',
    sponsorName: 'Addis Women Solidarity Fund (DEMO)',
    coversPlatformFee: true,
    maxEtb: 1500,
    status: 'available',
    isDemo: true,
  },
  {
    id: 'v-univ-2',
    code: 'UNIVSAFE26',
    sponsorName: 'Campus Safety Equity Grant (DEMO)',
    coversPlatformFee: true,
    maxEtb: 1000,
    status: 'available',
    isDemo: true,
  },
];

export const DEMO_PROFESSIONALS: MarketplaceProfessional[] = [
  {
    id: 'pro-ewla-probono-1',
    displayName: 'Adv. Tigist Bekele — Pro Bono Legal Desk (DEMO)',
    role: 'lawyer',
    licenseNumberMasked: 'ETH-BAR-***412',
    licenseVerified: true,
    conductSigned: true,
    confidentialitySigned: true,
    proBonoSlotsMonthly: 4,
    trustedBadge: true,
    languages: ['am', 'om', 'en'],
    regions: ['Addis Ababa', 'Oromia'],
    modes: ['audio', 'in_person'],
    pricingTier: 'free',
    priceEtb: 0,
    waitEstimate: 'Same day / 24h',
    privacyNote: 'No recording · Anonymous booking code',
    isDemo: true,
  },
  {
    id: 'pro-counsellor-free-2',
    displayName: 'Dr. Meron Tadesse — Pro Bono Trauma Support (DEMO)',
    role: 'counsellor',
    licenseNumberMasked: 'EFDA-PSY-***189',
    licenseVerified: true,
    conductSigned: true,
    confidentialitySigned: true,
    proBonoSlotsMonthly: 3,
    trustedBadge: true,
    languages: ['am', 'ti', 'en'],
    regions: ['Addis Ababa', 'Tigray'],
    modes: ['audio', 'video'],
    pricingTier: 'free',
    priceEtb: 0,
    waitEstimate: 'Within 24 hours',
    privacyNote: 'Audio-first · Ephemeral link',
    isDemo: true,
  },
  {
    id: 'pro-lawyer-paid-3',
    displayName: 'Adv. Rahel Girma — Family & GBV Law (DEMO)',
    role: 'lawyer',
    licenseNumberMasked: 'ETH-BAR-***904',
    licenseVerified: true,
    conductSigned: true,
    confidentialitySigned: true,
    proBonoSlotsMonthly: 2,
    trustedBadge: true,
    languages: ['am', 'en'],
    regions: ['Addis Ababa', 'Amhara'],
    modes: ['audio', 'video', 'in_person'],
    pricingTier: 'sliding',
    priceEtb: 600,
    waitEstimate: 'Within 12 hours',
    privacyNote: 'Audio-first · Neutral invoice descriptor',
    isDemo: true,
  },
  {
    id: 'pro-psych-paid-4',
    displayName: 'Dr. Bontu Alemu — Clinical Psychiatrist (DEMO)',
    role: 'counsellor',
    licenseNumberMasked: 'EFDA-MD-***553',
    licenseVerified: true,
    conductSigned: true,
    confidentialitySigned: true,
    proBonoSlotsMonthly: 2,
    trustedBadge: true,
    languages: ['om', 'am', 'en'],
    regions: ['Addis Ababa', 'Oromia', 'Sidama'],
    modes: ['audio', 'video'],
    pricingTier: 'fixed',
    priceEtb: 900,
    waitEstimate: 'Within 12 hours',
    privacyNote: 'Audio-first · Zero diagnosis stored on platform',
    isDemo: true,
  },
];

/**
 * HARD BUSINESS ETHICS INVARIANT (Section 2, 7, 10):
 * Free / pro bono options MUST ALWAYS rank before paid options.
 * Platform fees NEVER affect ranking or visibility.
 */
export function sortProfessionalsFreeFirst(
  list: MarketplaceProfessional[]
): MarketplaceProfessional[] {
  return [...list].sort((a, b) => {
    const aFree = a.priceEtb === 0 || a.pricingTier === 'free';
    const bFree = b.priceEtb === 0 || b.pricingTier === 'free';
    if (aFree !== bFree) return aFree ? -1 : 1;
    if (a.priceEtb !== b.priceEtb) return a.priceEtb - b.priceEtb;
    return a.displayName.localeCompare(b.displayName);
  });
}

export function calculatePlatformFee(
  priceEtb: number,
  isProBono: boolean,
  feeModel: FeeModel = 'percent_12',
  voucherCoversFee: boolean = false
): {
  survivorFeeEtb: 0;
  professionalPlatformFeeEtb: number;
  netToProfessionalEtb: number;
} {
  // Survivor NEVER pays a platform fee; pro bono NEVER incurs a platform fee
  if (isProBono || priceEtb <= 0) {
    return {
      survivorFeeEtb: 0,
      professionalPlatformFeeEtb: 0,
      netToProfessionalEtb: 0,
    };
  }
  const rawFee =
    feeModel === 'percent_12' ? Math.round(priceEtb * 0.12) : Math.min(priceEtb, 150);
  const fee = voucherCoversFee ? 0 : rawFee;
  return {
    survivorFeeEtb: 0,
    professionalPlatformFeeEtb: fee,
    netToProfessionalEtb: Math.max(0, priceEtb - fee),
  };
}

/**
 * Clean PaymentProvider interface (SIMULATED default; swappable for Telebirr/Chapa later)
 */
export interface PaymentRequest {
  bookingCode: string;
  amountEtb: number;
  method: 'pay_at_visit' | 'voucher' | 'simulated_mobile_money';
  voucherCode?: string;
}

export interface PaymentReceipt {
  transactionId: string;
  status: 'simulated';
  descriptor: string;
  smsReceiptSent: false;
}

export interface PaymentProvider {
  name: string;
  processPayment(req: PaymentRequest): Promise<PaymentReceipt>;
}

export const SimulatedPaymentProvider: PaymentProvider = {
  name: 'SIMULATED Ethiopian Gateway Adapter',
  async processPayment(_req) {
    return {
      transactionId: `SIM-TX-${Date.now().toString().slice(-6)}`,
      status: 'simulated',
      descriptor: 'DN Consulting', // Neutral descriptor; no GBV wording
      smsReceiptSent: false, // Never send unsolicited SMS receipts
    };
  },
};
