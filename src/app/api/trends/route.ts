import { NextResponse } from 'next/server';
import { computeAnonymisedTrends } from '@/lib/demo-backend';
import { DEMO_DIRECTORY_SERVICES } from '@/lib/directory-data';

export async function GET() {
  const trends = computeAnonymisedTrends(5);

  // Demand vs Free Service Supply by region (only regions with >= 5 aggregated reports)
  const regionDemand = new Map<string, number>();
  for (const row of trends.visible) {
    regionDemand.set(row.region, (regionDemand.get(row.region) ?? 0) + row.count);
  }

  const regionalGap = trends.regions.map((region) => {
    const demandCount = regionDemand.get(region) ?? 0;
    const freeSupplyCount = DEMO_DIRECTORY_SERVICES.filter(
      (s) => s.region === region && s.isFree
    ).length;
    return {
      region,
      demandCount, // 0 when < 5 reports (suppressed)
      freeSupplyCount,
      suppressed: demandCount === 0,
    };
  });

  return NextResponse.json({
    minGroupSize: 5,
    suppressedCellCount: trends.suppressedCellCount,
    visibleTrends: trends.visible,
    regionalGap,
    isDemoData: true,
    notice:
      'Minimum group size 5 enforced; small cells suppressed; zero free text; zero perpetrator identifiers.',
  });
}
