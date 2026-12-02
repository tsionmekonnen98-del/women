import React from 'react';
import { ShieldCheck, EyeOff } from 'lucide-react';
import { SpeakerButton } from '@/components/SpeakerButton';

export function PrivacyPage() {
  return (
    <div className="space-y-4">
      <section className="rounded-3xl border border-plum/15 bg-white p-5 shadow-sm space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <ShieldCheck className="h-6 w-6 text-teal" aria-hidden="true" />
            <h1 className="text-lg font-bold">Privacy Promise</h1>
          </div>
          <SpeakerButton
            audioKey="safety_card_2"
            text="Your privacy comes first. No ads, no trackers, no names or free text collected."
          />
        </div>
        <p className="text-xs leading-relaxed">
          All safety tools are free forever. We never show ads, never run analytics or trackers, never sell data, and never collect names, free-text narratives, or alleged perpetrator identifiers.
        </p>
        <p className="text-xs leading-relaxed font-semibold text-plum">
          የግላዊነት ቃል ኪዳን፡ ሁሉም የደህንነት መሳሪያዎች ለዘላለም ነጻ ናቸው። ስም ወይም ጽሑፍ አይሰበሰብም። (needs native-speaker review)
        </p>
      </section>

      <section className="rounded-3xl border border-orange/40 bg-sunrise/30 p-5 space-y-2">
        <div className="flex items-center gap-2">
          <EyeOff className="h-5 w-5 text-plum" aria-hidden="true" />
          <h2 className="text-base font-bold">What This App Cannot Hide</h2>
        </div>
        <ul className="list-disc pl-5 text-xs space-y-1">
          <li>Browser history unless you open a Private / Incognito browser window.</li>
          <li>An installed home-screen app icon and its name (&ldquo;Mama&apos;s Kitchen&rdquo;).</li>
          <li>Shared Google/iCloud accounts or device-level backups.</li>
          <li>Mobile operator logs for SMS or USSD sessions.</li>
        </ul>
      </section>
    </div>
  );
}
