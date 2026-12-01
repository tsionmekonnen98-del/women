import { NextRequest, NextResponse } from 'next/server';
import { randomUUID } from 'node:crypto';
import { z } from 'zod';
import {
  calculatePlatformFee,
  DEMO_PROFESSIONALS,
  DEMO_VOUCHERS,
  SimulatedPaymentProvider,
  type FeeModel,
} from '@/lib/marketplace-data';

export interface StoredBooking {
  id: string;
  bookingCode: string;
  verifierHash: string;
  professionalId: string;
  professionalName: string;
  encryptedPacket: string;
  wrappedKey: string;
  iv: string;
  isProBono: boolean;
  voucherCode?: string;
  sessionMode: 'audio' | 'video' | 'in_person';
  status: 'requested' | 'accepted' | 'completed' | 'cancelled';
  ephemeralRoomToken: string;
  feedbackRating?: number;
  reportedProfessional: boolean;
  reportReasonCode?: string;
  createdAt: string;
}

export interface StoredLedgerEntry {
  id: string;
  bookingId: string;
  bookingCode: string;
  grossEtb: number;
  survivorFeeEtb: 0;
  platformFeeEtb: number;
  feeModel: 'percent_12' | 'flat_150' | 'pro_bono_zero' | 'voucher_sponsored';
  voucherCovered: boolean;
  paymentStatus: 'simulated';
  descriptor: string;
  createdAt: string;
}

const g = globalThis as unknown as {
  __marketplaceDb?: {
    bookings: StoredBooking[];
    ledger: StoredLedgerEntry[];
    customProfessionals: typeof DEMO_PROFESSIONALS;
  };
};

function getMarketplaceDb() {
  if (!g.__marketplaceDb) {
    g.__marketplaceDb = {
      bookings: [],
      ledger: [
        {
          id: 'led-demo-1',
          bookingId: 'bk-demo-1',
          bookingCode: 'BK-DEMO-881',
          grossEtb: 0,
          survivorFeeEtb: 0,
          platformFeeEtb: 0,
          feeModel: 'pro_bono_zero',
          voucherCovered: false,
          paymentStatus: 'simulated',
          descriptor: 'Pro Bono Slot (DEMO DATA)',
          createdAt: new Date(Date.now() - 86400_000).toISOString(),
        },
        {
          id: 'led-demo-2',
          bookingId: 'bk-demo-2',
          bookingCode: 'BK-DEMO-882',
          grossEtb: 600,
          survivorFeeEtb: 0,
          platformFeeEtb: 72,
          feeModel: 'percent_12',
          voucherCovered: false,
          paymentStatus: 'simulated',
          descriptor: 'DN Consulting (DEMO DATA)',
          createdAt: new Date(Date.now() - 43200_000).toISOString(),
        },
      ],
      customProfessionals: [],
    };
  }
  return g.__marketplaceDb;
}

const createBookingSchema = z.object({
  verifierHash: z.string().min(8),
  professionalId: z.string().min(2),
  encryptedPacket: z.string().min(8),
  wrappedKey: z.string().min(8),
  iv: z.string().min(8),
  sessionMode: z.enum(['audio', 'video', 'in_person']).default('audio'),
  paymentMethod: z.enum(['pay_at_visit', 'voucher', 'simulated_mobile_money']).default('pay_at_visit'),
  voucherCode: z.string().optional(),
  feeModel: z.enum(['percent_12', 'flat_150']).default('percent_12'),
});

const patchBookingSchema = z.object({
  id: z.string().min(2),
  status: z.enum(['accepted', 'completed', 'cancelled']).optional(),
  feedbackRating: z.number().int().min(1).max(5).optional(),
  reportedProfessional: z.boolean().optional(),
  reportReasonCode: z.string().max(64).optional(),
});

export async function GET() {
  const db = getMarketplaceDb();
  return NextResponse.json({
    professionals: [...DEMO_PROFESSIONALS, ...db.customProfessionals],
    bookings: db.bookings,
    ledger: db.ledger,
    vouchers: DEMO_VOUCHERS,
    isDemoData: true,
  });
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const db = getMarketplaceDb();

    // Handle demo professional application / verification
    if (body.action === 'apply_professional') {
      const displayName = String(body.displayName || '').trim();
      if (!displayName) {
        return NextResponse.json({ error: 'Name required' }, { status: 400 });
      }
      const newPro = {
        id: `pro-custom-${Date.now()}`,
        displayName: `${displayName} (DEMO)`,
        role: body.role === 'counsellor' ? ('counsellor' as const) : ('lawyer' as const),
        licenseNumberMasked: String(body.licenseMasked || 'ETH-LIC-***001'),
        licenseVerified: Boolean(body.licenseVerified),
        conductSigned: Boolean(body.conductSigned),
        confidentialitySigned: Boolean(body.confidentialitySigned),
        proBonoSlotsMonthly: Number(body.proBonoSlotsMonthly ?? 2),
        trustedBadge:
          Boolean(body.licenseVerified) &&
          Boolean(body.conductSigned) &&
          Boolean(body.confidentialitySigned) &&
          Number(body.proBonoSlotsMonthly ?? 2) >= 2,
        languages: ['am', 'en'] as ('am' | 'en')[],
        regions: [String(body.region || 'Addis Ababa')],
        modes: ['audio'] as ('audio')[],
        pricingTier: Number(body.priceEtb || 0) === 0 ? ('free' as const) : ('sliding' as const),
        priceEtb: Number(body.priceEtb || 0),
        waitEstimate: 'Within 24 hours',
        privacyNote: 'Audio-first · No recording',
        isDemo: true as const,
      };
      db.customProfessionals.push(newPro);
      return NextResponse.json({ professional: newPro }, { status: 201 });
    }

    const parsed = createBookingSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: 'Invalid booking payload' }, { status: 400 });
    }

    const pro = [...DEMO_PROFESSIONALS, ...db.customProfessionals].find(
      (p) => p.id === parsed.data.professionalId
    );
    if (!pro) {
      return NextResponse.json({ error: 'Professional not found' }, { status: 404 });
    }

    const isProBono = pro.priceEtb === 0 || pro.pricingTier === 'free';
    const matchedVoucher = parsed.data.voucherCode
      ? DEMO_VOUCHERS.find(
          (v) => v.code.toUpperCase() === parsed.data.voucherCode!.trim().toUpperCase()
        )
      : undefined;

    const feeCalc = calculatePlatformFee(
      pro.priceEtb,
      isProBono,
      parsed.data.feeModel as FeeModel,
      Boolean(matchedVoucher?.coversPlatformFee)
    );

    const bookingCode = `BK-${Math.random().toString(36).slice(2, 6).toUpperCase()}-${Math.floor(100 + Math.random() * 900)}`;
    const paymentReceipt = await SimulatedPaymentProvider.processPayment({
      bookingCode,
      amountEtb: matchedVoucher ? 0 : pro.priceEtb,
      method: parsed.data.paymentMethod,
      voucherCode: matchedVoucher?.code,
    });

    const booking: StoredBooking = {
      id: randomUUID(),
      bookingCode,
      verifierHash: parsed.data.verifierHash,
      professionalId: pro.id,
      professionalName: pro.displayName,
      encryptedPacket: parsed.data.encryptedPacket,
      wrappedKey: parsed.data.wrappedKey,
      iv: parsed.data.iv,
      isProBono,
      voucherCode: matchedVoucher?.code,
      sessionMode: parsed.data.sessionMode,
      status: 'requested',
      ephemeralRoomToken: `ephem-${randomUUID().slice(0, 12)}`,
      reportedProfessional: false,
      createdAt: new Date().toISOString(),
    };

    const ledgerEntry: StoredLedgerEntry = {
      id: randomUUID(),
      bookingId: booking.id,
      bookingCode,
      grossEtb: pro.priceEtb,
      survivorFeeEtb: 0,
      platformFeeEtb: feeCalc.professionalPlatformFeeEtb,
      feeModel: isProBono
        ? 'pro_bono_zero'
        : matchedVoucher
        ? 'voucher_sponsored'
        : parsed.data.feeModel,
      voucherCovered: Boolean(matchedVoucher),
      paymentStatus: paymentReceipt.status,
      descriptor: paymentReceipt.descriptor,
      createdAt: new Date().toISOString(),
    };

    db.bookings.unshift(booking);
    db.ledger.unshift(ledgerEntry);

    return NextResponse.json(
      { booking, ledgerEntry, paymentReceipt },
      { status: 201 }
    );
  } catch {
    return NextResponse.json({ error: 'Malformed booking request' }, { status: 400 });
  }
}

export async function PATCH(req: NextRequest) {
  try {
    const body = await req.json();
    const parsed = patchBookingSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: 'Invalid update' }, { status: 400 });
    }
    const db = getMarketplaceDb();
    const idx = db.bookings.findIndex((b) => b.id === parsed.data.id);
    if (idx === -1) {
      return NextResponse.json({ error: 'Booking not found' }, { status: 404 });
    }
    const cur = db.bookings[idx];
    const updated: StoredBooking = {
      ...cur,
      status: parsed.data.status ?? cur.status,
      feedbackRating: parsed.data.feedbackRating ?? cur.feedbackRating,
      reportedProfessional:
        parsed.data.reportedProfessional ?? cur.reportedProfessional,
      reportReasonCode: parsed.data.reportReasonCode ?? cur.reportReasonCode,
    };
    db.bookings[idx] = updated;
    return NextResponse.json({ booking: updated });
  } catch {
    return NextResponse.json({ error: 'Malformed update' }, { status: 400 });
  }
}
