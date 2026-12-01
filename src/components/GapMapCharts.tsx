'use client';

import React, { useEffect, useState } from 'react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
} from 'recharts';
import { MapPin, ShieldAlert } from 'lucide-react';

interface TrendRow {
  region: string;
  incidentType: string;
  setting: string;
  relationshipCategory: string;
  timeBand: string;
  count: number;
}

interface GapRow {
  region: string;
  demandCount: number;
  freeSupplyCount: number;
  suppressed: boolean;
}

export function GapMapCharts() {
  const [regionalGap, setRegionalGap] = useState<GapRow[]>([]);
  const [visibleTrends, setVisibleTrends] = useState<TrendRow[]>([]);
  const [suppressedCount, setSuppressedCount] = useState(0);

  useEffect(() => {
    fetch('/api/trends')
      .then((r) => r.json())
      .then((data) => {
        setRegionalGap(data.regionalGap ?? []);
        setVisibleTrends(data.visibleTrends ?? []);
        setSuppressedCount(data.suppressedCellCount ?? 0);
      })
      .catch(() => {});
  }, []);

  return (
    <section className="rounded-2xl border border-warm-200 bg-white p-4 shadow-sm space-y-3 text-xs">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2 text-plum-800">
          <MapPin className="h-5 w-5" aria-hidden="true" />
          <h2 className="text-sm font-bold text-warm-900">
            Anonymised Gap Map & Pattern Insight
          </h2>
        </div>
        <span className="rounded-full bg-amber-100 px-2 py-0.5 text-[10px] font-bold text-amber-900">
          DEMO DATA · MIN GROUP 5
        </span>
      </div>

      <p className="rounded-xl bg-tealcalm-50 p-2.5 text-tealcalm-700">
        <ShieldAlert className="mr-1 inline h-3.5 w-3.5" aria-hidden="true" />
        Small cells (&lt;5 reports) suppressed: <strong>{suppressedCount}</strong> groups hidden. Zero perpetrator identifiers, zero cross-report individual matching, zero free text.
      </p>

      <div className="h-52 w-full">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={regionalGap.slice(0, 6)}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="region" tick={{ fontSize: 10 }} />
            <YAxis tick={{ fontSize: 10 }} />
            <Tooltip />
            <Bar dataKey="demandCount" name="Demand (n>=5)" fill="#68438d" />
            <Bar dataKey="freeSupplyCount" name="Free Services" fill="#2d7a74" />
          </BarChart>
        </ResponsiveContainer>
      </div>

      <div className="space-y-1.5">
        <h3 className="font-bold text-warm-900">
          Insights Table (Incident Type × Region · &lt;5 Suppressed)
        </h3>
        <div className="overflow-x-auto rounded-xl border border-warm-200">
          <table className="w-full text-left text-[11px]">
            <thead className="bg-warm-100 text-warm-900">
              <tr>
                <th className="px-2.5 py-2">Region</th>
                <th className="px-2.5 py-2">Incident Type</th>
                <th className="px-2.5 py-2">Setting</th>
                <th className="px-2.5 py-2 text-right">Count</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-warm-200">
              {visibleTrends.map((row, idx) => (
                <tr key={idx}>
                  <td className="px-2.5 py-1.5 font-semibold">{row.region}</td>
                  <td className="px-2.5 py-1.5">{row.incidentType}</td>
                  <td className="px-2.5 py-1.5">{row.setting}</td>
                  <td className="px-2.5 py-1.5 text-right font-bold text-plum-800">
                    {row.count}
                  </td>
                </tr>
              ))}
              {regionalGap
                .filter((g) => g.suppressed)
                .slice(0, 3)
                .map((g) => (
                  <tr key={g.region} className="bg-warm-50 text-warm-700">
                    <td className="px-2.5 py-1.5">{g.region}</td>
                    <td className="px-2.5 py-1.5">All types</td>
                    <td className="px-2.5 py-1.5">All</td>
                    <td className="px-2.5 py-1.5 text-right font-semibold">&lt;5</td>
                  </tr>
                ))}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  );
}
