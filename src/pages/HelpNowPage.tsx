import React from 'react';
import { PhoneCall, MapPin, ShieldAlert } from 'lucide-react';
import { EMERGENCY_CONTACTS } from '@/config/appConfig';
import { useAppState } from '@/state/appState';
import { SpeakerButton } from '@/components/SpeakerButton';

export function HelpNowPage() {
  const { setScreen } = useAppState();
  const helpline = EMERGENCY_CONTACTS[0];
  const police = EMERGENCY_CONTACTS[1];

  return (
    <div className="space-y-4">
      <section className="rounded-3xl border border-emergency/30 bg-white p-5 shadow-sm space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2 text-emergency">
            <ShieldAlert className="h-6 w-6" aria-hidden="true" />
            <h1 className="text-lg font-bold">I Need Help Now</h1>
          </div>
          <SpeakerButton
            audioKey="help_now_tips"
            text="Your safety comes first. Tap Call 7711 or Call 991. This app does not call anyone for you."
          />
        </div>

        <p className="rounded-2xl bg-cream p-3 text-xs font-semibold text-plum">
          Honest notice: This app does NOT call anyone for you automatically. Tapping opens your phone dialer. ({helpline.verifyNotice})
        </p>

        <a
          href={helpline.telHref}
          className="touch-target flex w-full items-center justify-center gap-2 rounded-2xl bg-emergency py-4 text-base font-bold text-white shadow-sm"
        >
          <PhoneCall className="h-5 w-5" aria-hidden="true" />
          Call {helpline.number} — {helpline.label}
        </a>

        <a
          href={police.telHref}
          className="touch-target flex w-full items-center justify-center gap-2 rounded-2xl bg-emergency py-4 text-base font-bold text-white shadow-sm"
        >
          <PhoneCall className="h-5 w-5" aria-hidden="true" />
          Call {police.number} — {police.label}
        </a>

        <div className="rounded-2xl bg-sunrise/35 p-3.5 text-xs space-y-1">
          <p className="font-bold">Quick safety steps:</p>
          <p>• Move toward an open room or trusted neighbor if safe.</p>
          <p>• Within 72 hours of sexual violence, free medical care can protect your health.</p>
          <p>• Police reporting is never required to get medical or shelter help.</p>
        </div>

        <button
          type="button"
          onClick={() => setScreen('near_me')}
          className="touch-target flex w-full items-center justify-center gap-2 rounded-2xl bg-teal py-3.5 text-sm font-bold text-white"
        >
          <MapPin className="h-5 w-5" aria-hidden="true" />
          Nearest Free Help
        </button>
      </section>
    </div>
  );
}
