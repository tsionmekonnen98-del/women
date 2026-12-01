import { NextResponse } from 'next/server';
import {
  evaluateCheckinDeadlines,
  getOutboxStore,
} from '@/lib/checkins-store';

export async function GET() {
  evaluateCheckinDeadlines();
  return NextResponse.json({
    outbox: getOutboxStore().slice(0, 30),
    simulated: true,
  });
}
