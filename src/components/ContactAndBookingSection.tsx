import { ArrowUpRight, Check, Mail, MapPin, Phone } from 'lucide-react';
import { useEffect, useState, type FormEvent } from 'react';
import {
  getWorkshopLiveStatus,
  WICKLEIN_BUSINESS,
  WORKSHOP_SERVICES,
} from '../data/wickleinData';

interface ContactAndBookingSectionProps {
  preselectedService: string;
}

interface BookingFormState {
  name: string;
  contact: string;
  vehicle: string;
  service: string;
  timeframe: string;
  notes: string;
}

function SchwarzatalTopographyCard() {
  return (
    <div className="rounded-lg border border-white/10 bg-[#12161B] overflow-hidden">
      <div className="relative h-48 bg-[#0D1014] overflow-hidden">
        <svg
          viewBox="0 0 600 220"
          className="w-full h-full"
          role="img"
          aria-label="Topografische Lagekarte von Kfz-Service Wicklein in 98744 Schwarzatal-Oberweißbach"
        >
          {/* Topographic contour lines of the Schwarzatal valley */}
          <g fill="none" stroke="#F2EFE9" strokeOpacity="0.08" strokeWidth="1">
            <path d="M -20 40 C 120 20, 190 95, 330 70 C 460 45, 530 110, 620 80" />
            <path d="M -20 75 C 110 55, 200 130, 345 100 C 470 74, 530 140, 620 115" />
            <path d="M -20 115 C 100 95, 210 165, 360 135 C 485 110, 540 175, 620 155" />
            <path d="M -20 160 C 115 140, 235 195, 385 170 C 500 152, 555 205, 620 190" />
            <path d="M 140 -10 C 210 55, 285 45, 390 12" />
            <path d="M 220 230 C 310 185, 420 195, 540 230" />
          </g>

          {/* Stylized Rudolstädter Straße (L1112 / B281 corridor) */}
          <path
            d="M 35 195 C 130 170, 215 130, 310 112 C 405 94, 480 65, 575 34"
            fill="none"
            stroke="#9CA3AF"
            strokeWidth="2.5"
            strokeLinecap="round"
          />
          <path
            d="M 35 195 C 130 170, 215 130, 310 112 C 405 94, 480 65, 575 34"
            fill="none"
            stroke="#E06D2B"
            strokeWidth="1.2"
            strokeDasharray="6 6"
          />

          {/* Subtle cross-reference grid */}
          <line x1="310" y1="0" x2="310" y2="220" stroke="#E06D2B" strokeOpacity="0.16" />
          <line x1="0" y1="112" x2="600" y2="112" stroke="#E06D2B" strokeOpacity="0.16" />

          {/* Static precision location marker (no pulsing dots) */}
          <circle cx="310" cy="112" r="18" fill="#E06D2B" fillOpacity="0.14" stroke="#E06D2B" strokeOpacity="0.55" />
          <circle cx="310" cy="112" r="5" fill="#E06D2B" stroke="#F2EFE9" strokeWidth="1.5" />

          {/* Clean map labels */}
          <text x="26" y="30" fill="#8D95A0" fontSize="10" fontFamily="monospace">
            SCHWARZATAL · THÜRINGER WALD
          </text>
          <text x="330" y="106" fill="#F2EFE9" fontSize="12" fontFamily="sans-serif" fontWeight="600">
            Kfz-Service Wicklein
          </text>
          <text x="330" y="124" fill="#9CA3AF" fontSize="10" fontFamily="monospace">
            Rudolstädter Str. 129 · 660 m
          </text>
          <text x="48" y="204" fill="#6D7580" fontSize="9.5" fontFamily="monospace">
            Richtung Neuhaus / L1112
          </text>
          <text x="456" y="26" fill="#6D7580" fontSize="9.5" fontFamily="monospace">
            Richtung Rudolstadt
          </text>
        </svg>
      </div>

      <div className="px-5 py-4 flex flex-wrap items-center justify-between gap-3 border-t border-white/8">
        <div className="text-xs text-[#A8AFB8] font-mono tabular-nums">
          {WICKLEIN_BUSINESS.coordinates}
        </div>
        <a
          href={WICKLEIN_BUSINESS.googleMapsUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1.5 text-xs font-medium text-[#E06D2B] hover:text-[#F29A63] transition-colors whitespace-nowrap shrink-0"
        >
          <span>Route in Google Maps öffnen</span>
          <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
        </a>
      </div>
    </div>
  );
}

export function ContactAndBookingSection({
  preselectedService,
}: ContactAndBookingSectionProps) {
  const [liveStatus, setLiveStatus] = useState(() => getWorkshopLiveStatus());
  const [form, setForm] = useState<BookingFormState>({
    name: '',
    contact: '',
    vehicle: '',
    service: preselectedService || WORKSHOP_SERVICES[0].title,
    timeframe: 'Nächstmöglicher Termin',
    notes: '',
  });
  const [error, setError] = useState<string | null>(null);
  const [submittedRef, setSubmittedRef] = useState<string | null>(null);

  useEffect(() => {
    if (preselectedService) {
      setForm((prev) => ({ ...prev, service: preselectedService }));
      setSubmittedRef(null);
    }
  }, [preselectedService]);

  useEffect(() => {
    const id = window.setInterval(() => {
      setLiveStatus(getWorkshopLiveStatus());
    }, 60_000);
    return () => window.clearInterval(id);
  }, []);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const trimmedName = form.name.trim();
    const trimmedContact = form.contact.trim();

    if (trimmedName.length < 2) {
      setError('Bitte geben Sie Ihren Namen an.');
      return;
    }

    const emailLike = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedContact);
    const phoneLike = /^[\d\s+\-()/]{6,}$/.test(trimmedContact);
    if (!emailLike && !phoneLike) {
      setError('Bitte geben Sie eine gültige Telefonnummer oder E-Mail-Adresse für den Rückruf an.');
      return;
    }

    setError(null);
    const refNumber = `WK-${String(Date.now()).slice(-5)}`;
    setSubmittedRef(refNumber);
  };

  const mailtoHref = `mailto:${WICKLEIN_BUSINESS.email}?subject=${encodeURIComponent(
    `Terminanfrage: ${form.service}`,
  )}&body=${encodeURIComponent(
    `Name: ${form.name}\nKontakt: ${form.contact}\nFahrzeug: ${form.vehicle || 'k. A.'}\nLeistung: ${form.service}\nWunschzeitraum: ${form.timeframe}\n\nHinweise:\n${form.notes || '-'}`,
  )}`;

  return (
    <section
      id="kontakt"
      className="py-24 lg:py-32 px-6 border-t border-white/8 bg-[#0B0D0F]"
    >
      <div className="max-w-[1400px] mx-auto">
        {/* Section Heading */}
        <div className="pb-14 border-b border-white/10 max-w-2xl">
          <p className="text-xs font-mono text-[#E06D2B] mb-3">
            03. Kontakt, Öffnungszeiten &amp; Terminanfrage
          </p>
          <h2 className="font-display text-3xl sm:text-4xl lg:text-5xl font-semibold tracking-tight text-[#F2EFE9]">
            Direkt in die Werkstatt – ohne Warteschleife.
          </h2>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 pt-12 items-start">
          {/* Left Column: Verified Google Data & Topographic Route Card */}
          <div className="lg:col-span-5 space-y-8">
            {/* Address & Direct Channels */}
            <div className="space-y-5">
              <div className="flex items-start gap-3.5">
                <MapPin className="w-4 h-4 text-[#E06D2B] mt-1 shrink-0" aria-hidden="true" />
                <div>
                  <p className="font-display text-base font-semibold text-[#F2EFE9]">
                    {WICKLEIN_BUSINESS.legalName}
                  </p>
                  <p className="text-sm text-[#B0B6BE] mt-0.5">
                    {WICKLEIN_BUSINESS.street}
                    <br />
                    {WICKLEIN_BUSINESS.postalCity} ({WICKLEIN_BUSINESS.district})
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3.5">
                <Phone className="w-4 h-4 text-[#E06D2B] mt-1 shrink-0" aria-hidden="true" />
                <div className="space-y-1">
                  <div className="flex items-baseline gap-3 text-sm">
                    <span className="text-[#8D95A0] w-16">Festnetz</span>
                    <a
                      href={WICKLEIN_BUSINESS.phoneLandlineHref}
                      className="font-mono text-[#F2EFE9] hover:text-[#E06D2B] transition-colors tabular-nums"
                    >
                      {WICKLEIN_BUSINESS.phoneLandlineDisplay}
                    </a>
                  </div>
                  <div className="flex items-baseline gap-3 text-sm">
                    <span className="text-[#8D95A0] w-16">Mobil</span>
                    <a
                      href={WICKLEIN_BUSINESS.phoneMobileHref}
                      className="font-mono text-[#F2EFE9] hover:text-[#E06D2B] transition-colors tabular-nums"
                    >
                      {WICKLEIN_BUSINESS.phoneMobileDisplay}
                    </a>
                  </div>
                </div>
              </div>

              <div className="flex items-start gap-3.5">
                <Mail className="w-4 h-4 text-[#E06D2B] mt-1 shrink-0" aria-hidden="true" />
                <div className="text-sm">
                  <a
                    href={`mailto:${WICKLEIN_BUSINESS.email}`}
                    className="font-mono text-[#F2EFE9] hover:text-[#E06D2B] transition-colors break-all"
                  >
                    {WICKLEIN_BUSINESS.email}
                  </a>
                </div>
              </div>
            </div>

            {/* Verified Tabular Opening Hours */}
            <div className="pt-6 border-t border-white/10 space-y-4">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <h3 className="font-display text-base font-semibold text-[#F2EFE9]">
                  Öffnungszeiten
                </h3>
                <span
                  className={`text-xs font-mono ${
                    liveStatus.isOpen ? 'text-[#E06D2B]' : 'text-[#9CA3AF]'
                  }`}
                >
                  {liveStatus.label} · {liveStatus.sublabel}
                </span>
              </div>

              <table className="w-full text-sm">
                <tbody className="divide-y divide-white/8">
                  {WICKLEIN_BUSINESS.openingHours.map((row) => (
                    <tr key={row.days}>
                      <td className="py-2.5 text-[#B0B6BE]">{row.days}</td>
                      <td
                        className={`py-2.5 text-right font-mono tabular-nums ${
                          row.closed ? 'text-[#6D7580]' : 'text-[#F2EFE9]'
                        }`}
                      >
                        {row.hours}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Custom Schwarzatal Topographic Map Visual */}
            <SchwarzatalTopographyCard />
          </div>

          {/* Right Column: Validated Termin- & Serviceanfrage Form */}
          <div className="lg:col-span-7 bg-[#12161B] border border-white/10 rounded-lg p-6 sm:p-8 lg:p-10">
            {submittedRef ? (
              <div className="space-y-6 py-4" role="status" aria-live="polite">
                <div className="inline-flex items-center gap-2 text-[#E06D2B] font-mono text-xs">
                  <Check className="w-4 h-4" aria-hidden="true" />
                  <span>Anfrage vorbereitet · Referenz {submittedRef}</span>
                </div>

                <div className="space-y-2">
                  <h3 className="font-display text-2xl sm:text-3xl font-semibold text-[#F2EFE9]">
                    Vielen Dank, {form.name}.
                  </h3>
                  <p className="text-sm sm:text-base text-[#B0B6BE] leading-relaxed">
                    Ihre Serviceanfrage für <strong className="text-[#F2EFE9]">{form.service}</strong>{' '}
                    wurde vollständig erfasst. Senden Sie die vorbereitete Nachricht direkt per
                    E-Mail an die Werkstatt oder rufen Sie uns kurz an.
                  </p>
                </div>

                <dl className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-4 border-t border-white/10 text-sm">
                  <div>
                    <dt className="text-xs text-[#8D95A0]">Rückruf / Kontakt</dt>
                    <dd className="mt-1 font-mono text-[#F2EFE9]">{form.contact}</dd>
                  </div>
                  <div>
                    <dt className="text-xs text-[#8D95A0]">Wunschzeitraum</dt>
                    <dd className="mt-1 text-[#F2EFE9]">{form.timeframe}</dd>
                  </div>
                  {form.vehicle && (
                    <div className="sm:col-span-2">
                      <dt className="text-xs text-[#8D95A0]">Fahrzeug</dt>
                      <dd className="mt-1 text-[#F2EFE9]">{form.vehicle}</dd>
                    </div>
                  )}
                </dl>

                <div className="pt-4 flex flex-wrap items-center gap-3">
                  <a
                    href={mailtoHref}
                    className="px-5 py-2.5 text-sm font-medium bg-[#E06D2B] text-[#0B0D0F] rounded hover:bg-[#EE7E3D] transition-colors inline-flex items-center gap-2 whitespace-nowrap shrink-0"
                  >
                    <Mail className="w-4 h-4" aria-hidden="true" />
                    <span>Per E-Mail an Werkstatt senden</span>
                  </a>
                  <a
                    href={WICKLEIN_BUSINESS.phoneLandlineHref}
                    className="px-4 py-2.5 text-sm font-medium text-[#F2EFE9] border border-white/15 rounded hover:border-white/35 transition-colors inline-flex items-center gap-2 whitespace-nowrap shrink-0"
                  >
                    <Phone className="w-4 h-4 text-[#E06D2B]" aria-hidden="true" />
                    <span className="font-mono tabular-nums">
                      {WICKLEIN_BUSINESS.phoneLandlineDisplay}
                    </span>
                  </a>
                  <button
                    type="button"
                    onClick={() => setSubmittedRef(null)}
                    className="px-3 py-2.5 text-xs font-medium text-[#9CA3AF] hover:text-[#F2EFE9] transition-colors cursor-pointer whitespace-nowrap shrink-0"
                  >
                    Angaben bearbeiten
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleSubmit} noValidate className="space-y-6">
                <div className="space-y-1.5">
                  <h3 className="font-display text-2xl font-semibold text-[#F2EFE9]">
                    Werkstatt-Termin anfragen
                  </h3>
                  <p className="text-sm text-[#9CA3AF]">
                    Schildern Sie kurz Ihr Anliegen – wir melden uns zuverlässig mit einem konkreten
                    Terminvorschlag.
                  </p>
                </div>

                {error && (
                  <div
                    role="alert"
                    className="px-4 py-3 text-sm text-[#F2EFE9] bg-[#3B1810] border border-[#E06D2B]/50 rounded"
                  >
                    Hinweis: {error}
                  </div>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                  <div className="space-y-2">
                    <label htmlFor="booking-name" className="block text-xs font-medium text-[#C8CED6]">
                      Ihr Name *
                    </label>
                    <input
                      id="booking-name"
                      type="text"
                      required
                      autoComplete="name"
                      value={form.name}
                      onChange={(e) => setForm({ ...form, name: e.target.value })}
                      placeholder="Max Mustermann"
                      className="w-full px-3.5 py-2.5 text-sm bg-[#0B0D0F] border border-white/15 rounded text-[#F2EFE9] placeholder:text-[#5E6670] focus:outline-none focus:border-[#E06D2B]"
                    />
                  </div>

                  <div className="space-y-2">
                    <label htmlFor="booking-contact" className="block text-xs font-medium text-[#C8CED6]">
                      Telefon oder E-Mail *
                    </label>
                    <input
                      id="booking-contact"
                      type="text"
                      required
                      value={form.contact}
                      onChange={(e) => setForm({ ...form, contact: e.target.value })}
                      placeholder="036705 ... oder name@beispiel.de"
                      className="w-full px-3.5 py-2.5 text-sm bg-[#0B0D0F] border border-white/15 rounded text-[#F2EFE9] placeholder:text-[#5E6670] focus:outline-none focus:border-[#E06D2B]"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                  <div className="space-y-2">
                    <label htmlFor="booking-service" className="block text-xs font-medium text-[#C8CED6]">
                      Gewünschte Leistung
                    </label>
                    <select
                      id="booking-service"
                      value={form.service}
                      onChange={(e) => setForm({ ...form, service: e.target.value })}
                      className="w-full px-3.5 py-2.5 text-sm bg-[#0B0D0F] border border-white/15 rounded text-[#F2EFE9] focus:outline-none focus:border-[#E06D2B]"
                    >
                      {WORKSHOP_SERVICES.map((s) => (
                        <option key={s.id} value={s.title}>
                          {s.title}
                        </option>
                      ))}
                      <option value="Sonstige Reparatur / Beratung">
                        Sonstige Reparatur / Beratung
                      </option>
                    </select>
                  </div>

                  <div className="space-y-2">
                    <label htmlFor="booking-timeframe" className="block text-xs font-medium text-[#C8CED6]">
                      Wunschzeitraum
                    </label>
                    <select
                      id="booking-timeframe"
                      value={form.timeframe}
                      onChange={(e) => setForm({ ...form, timeframe: e.target.value })}
                      className="w-full px-3.5 py-2.5 text-sm bg-[#0B0D0F] border border-white/15 rounded text-[#F2EFE9] focus:outline-none focus:border-[#E06D2B]"
                    >
                      <option value="Nächstmöglicher Termin">Nächstmöglicher Termin</option>
                      <option value="Diese Woche (Mo–Fr)">Diese Woche (Mo–Fr)</option>
                      <option value="Samstagvormittag (09:00–11:30)">
                        Samstagvormittag (09:00–11:30)
                      </option>
                      <option value="Nächste Woche">Nächste Woche</option>
                      <option value="Dringend / Fahrzeug nicht fahrbereit">
                        Dringend / Fahrzeug nicht fahrbereit
                      </option>
                    </select>
                  </div>
                </div>

                <div className="space-y-2">
                  <label htmlFor="booking-vehicle" className="block text-xs font-medium text-[#C8CED6]">
                    Fahrzeugmodell &amp; Baujahr (optional)
                  </label>
                  <input
                    id="booking-vehicle"
                    type="text"
                    value={form.vehicle}
                    onChange={(e) => setForm({ ...form, vehicle: e.target.value })}
                    placeholder="z. B. VW Golf VII Variant, 2019 · SLF-..."
                    className="w-full px-3.5 py-2.5 text-sm bg-[#0B0D0F] border border-white/15 rounded text-[#F2EFE9] placeholder:text-[#5E6670] focus:outline-none focus:border-[#E06D2B]"
                  />
                </div>

                <div className="space-y-2">
                  <label htmlFor="booking-notes" className="block text-xs font-medium text-[#C8CED6]">
                    Kurze Beschreibung (optional)
                  </label>
                  <textarea
                    id="booking-notes"
                    rows={3}
                    value={form.notes}
                    onChange={(e) => setForm({ ...form, notes: e.target.value })}
                    placeholder="Geräusche, Warnmeldung, fällige HU oder gewünschte Reifengröße..."
                    className="w-full px-3.5 py-2.5 text-sm bg-[#0B0D0F] border border-white/15 rounded text-[#F2EFE9] placeholder:text-[#5E6670] focus:outline-none focus:border-[#E06D2B] resize-y"
                  />
                </div>

                <div className="pt-2 flex flex-wrap items-center justify-between gap-4">
                  <p className="text-xs text-[#8D95A0]">
                    Unverbindliche Anfrage · Direkter Kontakt mit {WICKLEIN_BUSINESS.owner}
                  </p>
                  <button
                    type="submit"
                    className="px-6 py-2.5 text-sm font-medium bg-[#E06D2B] text-[#0B0D0F] rounded hover:bg-[#EE7E3D] transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F2EFE9]"
                  >
                    Terminanfrage erstellen
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
