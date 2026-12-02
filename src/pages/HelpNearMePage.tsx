import React, { useEffect, useState } from 'react';
import { PhoneCall, ExternalLink, MapPin } from 'lucide-react';
import { SpeakerButton } from '@/components/SpeakerButton';

interface DirectoryService {
  id: string;
  name: string;
  organization: string;
  region: string;
  city: string;
  serviceTypes: string[];
  languages: string[];
  isFree: boolean;
  costLabel: string;
  isChildSafe: boolean;
  accessible: string[];
  phone: string;
  lat: number;
  lng: number;
  hours: string;
  isDemo: true;
}

export function HelpNearMePage() {
  const [services, setServices] = useState<DirectoryService[]>([]);
  const [region, setRegion] = useState('all');
  const [service, setService] = useState('all');
  const [freeOnly, setFreeOnly] = useState(false);

  useEffect(() => {
    const params = new URLSearchParams();
    if (region !== 'all') params.set('region', region);
    if (service !== 'all') params.set('service', service);
    if (freeOnly) params.set('freeOnly', '1');
    fetch(`/api/directory?${params.toString()}`)
      .then((r) => r.json())
      .then((data) => setServices(data.services ?? []))
      .catch(() => {});
  }, [region, service, freeOnly]);

  return (
    <div className="space-y-3.5">
      <div className="rounded-3xl border border-plum/15 bg-white p-4 shadow-sm space-y-2">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <MapPin className="h-5 w-5 text-teal" aria-hidden="true" />
            <h1 className="text-lg font-bold">Help Near Me</h1>
          </div>
          <span className="rounded-full bg-sunrise px-2.5 py-0.5 text-[10px] font-bold text-plum">
            DEMO DATA · FREE FIRST
          </span>
        </div>
        <div className="flex items-center justify-between gap-2">
          <p className="text-xs text-plum/80">
            Free public & NGO services always appear first.
          </p>
          <SpeakerButton
            audioKey="tile_near_me"
            text="Help near me. Free services always appear first."
            compact
          />
        </div>

        <div className="grid grid-cols-2 gap-2 pt-1 text-xs">
          <select
            aria-label="Filter by region"
            value={region}
            onChange={(e) => setRegion(e.target.value)}
            className="touch-target rounded-xl border border-plum/20 bg-cream px-2.5 font-semibold"
          >
            <option value="all">All Regions</option>
            <option value="Addis Ababa">Addis Ababa</option>
            <option value="Oromia">Oromia</option>
            <option value="Amhara">Amhara</option>
            <option value="Tigray">Tigray</option>
            <option value="Sidama">Sidama</option>
          </select>
          <select
            aria-label="Filter by service"
            value={service}
            onChange={(e) => setService(e.target.value)}
            className="touch-target rounded-xl border border-plum/20 bg-cream px-2.5 font-semibold"
          >
            <option value="all">All Services</option>
            <option value="medical">Medical</option>
            <option value="counsel">Psychosocial</option>
            <option value="legal">Legal</option>
            <option value="shelter">Shelter</option>
            <option value="child_protection">Child Protection</option>
          </select>
        </div>

        <label className="flex items-center gap-2 text-xs font-semibold">
          <input
            type="checkbox"
            checked={freeOnly}
            onChange={(e) => setFreeOnly(e.target.checked)}
            className="h-5 w-5 accent-teal"
          />
          Show free services only
        </label>
      </div>

      <ul className="space-y-3" aria-label="Services directory">
        {services.map((svc) => (
          <li
            key={svc.id}
            data-testid={`dir-item-${svc.id}`}
            className="rounded-3xl border border-plum/15 bg-white p-4 shadow-sm space-y-2"
          >
            <div className="flex flex-wrap gap-1.5">
              <span
                className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold ${
                  svc.isFree ? 'bg-teal text-white' : 'bg-sunrise text-plum'
                }`}
              >
                {svc.costLabel}
              </span>
              <span className="rounded-full bg-cream px-2 py-0.5 text-[10px] font-bold text-plum">
                DEMO DATA
              </span>
            </div>

            <h2 className="text-sm font-bold text-plum">{svc.name}</h2>
            <p className="text-xs text-plum/80">
              {svc.organization} · {svc.city}, {svc.region} · {svc.hours}
            </p>
            <p className="text-[11px] text-plum/75">
              Languages: {svc.languages.join(', ').toUpperCase()} · Accessible:{' '}
              {svc.accessible.join(', ') || 'standard'}
            </p>

            <div className="grid grid-cols-2 gap-2 pt-1 text-xs">
              <a
                href={`tel:${svc.phone}`}
                className="touch-target flex items-center justify-center gap-1 rounded-xl bg-teal px-3 py-2 font-bold text-white"
              >
                <PhoneCall className="h-3.5 w-3.5" aria-hidden="true" />
                Call
              </a>
              <a
                href={`https://maps.google.com/?q=${svc.lat},${svc.lng}`}
                target="_blank"
                rel="noreferrer"
                className="touch-target flex items-center justify-center gap-1 rounded-xl border border-plum/20 bg-cream px-3 py-2 font-bold text-plum"
              >
                <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                Open in Maps
              </a>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
