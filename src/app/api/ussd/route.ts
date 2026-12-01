import { NextRequest, NextResponse } from 'next/server';
import {
  createInitialUssdSession,
  handleSmsFallbackKeyword,
  processUssdInput,
  type UssdSessionState,
} from '@/lib/ussd/engine';
import { hmacPhoneNumber } from '@/lib/demo-backend';

const globalSessions = globalThis as unknown as {
  __ussdSessions?: Map<string, UssdSessionState>;
};

function getSessionMap(): Map<string, UssdSessionState> {
  if (!globalSessions.__ussdSessions) {
    globalSessions.__ussdSessions = new Map();
  }
  return globalSessions.__ussdSessions;
}

/**
 * Gateway Adapter Endpoint (POST { sessionId, phoneNumber, text })
 * Compatible with operator USSD gateways; hashes phoneNumber with HMAC-SHA256.
 */
export async function POST(req: NextRequest) {
  try {
    const body = (await req.json()) as {
      sessionId?: string;
      phoneNumber?: string;
      text?: string;
      smsKeyword?: string;
    };

    if (body.smsKeyword) {
      return NextResponse.json({
        mode: 'SIMULATED_SMS',
        reply: handleSmsFallbackKeyword(body.smsKeyword),
      });
    }

    const sessionId = body.sessionId || `ussd-${Date.now()}`;
    const phoneHmac = hmacPhoneNumber(body.phoneNumber || '0911000000');
    const text = body.text ?? '';

    const sessions = getSessionMap();
    const existing =
      sessions.get(sessionId) ?? createInitialUssdSession(sessionId, phoneHmac);

    const res = processUssdInput(existing, text);
    if (res.action === 'END') {
      sessions.delete(sessionId);
    } else {
      sessions.set(sessionId, res.session);
    }

    return NextResponse.json({
      action: res.action,
      message: res.message,
      charCount: res.message.length,
      phoneStoredRaw: false,
      simulated: true,
    });
  } catch {
    return NextResponse.json({ error: 'Invalid USSD request' }, { status: 400 });
  }
}
