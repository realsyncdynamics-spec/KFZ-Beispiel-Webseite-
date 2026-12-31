import { ArrowUpRight, Box, ChevronRight } from 'lucide-react';
import { useState } from 'react';
import {
  EDITORIAL_IMAGES,
  WORKSHOP_SERVICES,
  type WorkshopService,
} from '../data/wickleinData';

interface ServiceLedgerProps {
  onInspectIn3D: (service: WorkshopService) => void;
  onSelectForBooking: (serviceTitle: string) => void;
}

function TechnicalBlueprintSvg({ type }: { type: WorkshopService['diagramType'] }) {
  if (type === 'alignment') {
    return (
      <svg viewBox="0 0 360 150" className="w-full h-36" aria-hidden="true">
        <rect width="360" height="150" fill="#0B0D0F" />
        {/* Reference axis grid */}
        <line x1="24" y1="75" x2="336" y2="75" stroke="#F2EFE9" strokeOpacity="0.14" strokeDasharray="4 4" />
        <line x1="180" y1="16" x2="180" y2="134" stroke="#F2EFE9" strokeOpacity="0.12" strokeDasharray="3 3" />
        {/* Chassis frame */}
        <rect x="115" y="42" width="130" height="66" rx="4" fill="none" stroke="#9CA3AF" strokeWidth="1.2" />
        {/* 4 wheels with subtle toe/camber laser vectors */}
        {[
          { x: 96, y: 34, rot: -3 },
          { x: 96, y: 92, rot: 3 },
          { x: 248, y: 34, rot: 1.5 },
          { x: 248, y: 92, rot: -1.5 },
        ].map((w, idx) => (
          <g key={idx} transform={`translate(${w.x}, ${w.y}) rotate(${w.rot} 8 12)`}>
            <rect width="16" height="24" rx="2.5" fill="#1C2229" stroke="#F2EFE9" strokeWidth="1.4" />
          </g>
        ))}
        {/* Laser measurement beams */}
        <line x1="40" y1="46" x2="320" y2="46" stroke="#E06D2B" strokeWidth="1.25" strokeOpacity="0.85" />
        <line x1="40" y1="104" x2="320" y2="104" stroke="#E06D2B" strokeWidth="1.25" strokeOpacity="0.85" />
        <circle cx="104" cy="46" r="3" fill="#E06D2B" />
        <circle cx="256" cy="46" r="3" fill="#E06D2B" />
        <circle cx="104" cy="104" r="3" fill="#E06D2B" />
        <circle cx="256" cy="104" r="3" fill="#E06D2B" />
        <text x="26" y="34" fill="#9CA3AF" fontSize="9" fontFamily="monospace">
          SPUR +0°08′
        </text>
        <text x="266" y="132" fill="#E06D2B" fontSize="9" fontFamily="monospace">
          STURZ -0°45′
        </text>
      </svg>
    );
  }

  if (type === 'brakes') {
    return (
      <svg viewBox="0 0 360 150" className="w-full h-36" aria-hidden="true">
        <rect width="360" height="150" fill="#0B0D0F" />
        {/* Rotor rings */}
        <circle cx="180" cy="75" r="54" fill="none" stroke="#9CA3AF" strokeWidth="1.4" />
        <circle cx="180" cy="75" r="42" fill="none" stroke="#F2EFE9" strokeOpacity="0.2" strokeDasharray="3 5" />
        <circle cx="180" cy="75" r="24" fill="#15191E" stroke="#F2EFE9" strokeOpacity="0.45" strokeWidth="1.2" />
        {/* 5 hub lugs */}
        {[0, 72, 144, 216, 288].map((deg) => {
          const rad = (deg * Math.PI) / 180;
          return (
            <circle
              key={deg}
              cx={180 + Math.cos(rad) * 14}
              cy={75 + Math.sin(rad) * 14}
              r="2.4"
              fill="#F2EFE9"
              fillOpacity="0.65"
            />
          );
        })}
        {/* Caliper arc */}
        <path
          d="M 218 35 A 56 56 0 0 1 218 115 L 204 103 A 39 39 0 0 0 204 47 Z"
          fill="#E06D2B"
          fillOpacity="0.22"
          stroke="#E06D2B"
          strokeWidth="1.6"
        />
        <line x1="234" y1="75" x2="310" y2="75" stroke="#E06D2B" strokeWidth="1" strokeDasharray="2 3" />
        <text x="24" y="34" fill="#9CA3AF" fontSize="9" fontFamily="monospace">
          SCHLAG &lt; 0,03 mm
        </text>
        <text x="246" y="68" fill="#E06D2B" fontSize="9" fontFamily="monospace">
          6-KOLBEN / HYDRAULIK
        </text>
      </svg>
    );
  }

  if (type === 'transmission') {
    return (
      <svg viewBox="0 0 360 150" className="w-full h-36" aria-hidden="true">
        <rect width="360" height="150" fill="#0B0D0F" />
        {/* Sun and planetary gears schematic */}
        <circle cx="180" cy="75" r="52" fill="none" stroke="#9CA3AF" strokeWidth="1.2" strokeDasharray="5 3" />
        <circle cx="180" cy="75" r="16" fill="#E06D2B" fillOpacity="0.2" stroke="#E06D2B" strokeWidth="1.5" />
        {[0, 120, 240].map((deg) => {
          const rad = ((deg - 30) * Math.PI) / 180;
          return (
            <g key={deg}>
              <circle
                cx={180 + Math.cos(rad) * 33}
                cy={75 + Math.sin(rad) * 33}
                r="14"
                fill="#15191E"
                stroke="#F2EFE9"
                strokeOpacity="0.55"
                strokeWidth="1.2"
              />
              <circle
                cx={180 + Math.cos(rad) * 33}
                cy={75 + Math.sin(rad) * 33}
                r="3.5"
                fill="#E06D2B"
              />
            </g>
          );
        })}
        {/* Fluid loop lines */}
        <path d="M 42 52 L 116 52" stroke="#E06D2B" strokeWidth="1.3" />
        <path d="M 244 98 L 318 98" stroke="#9CA3AF" strokeWidth="1.3" />
        <text x="26" y="42" fill="#E06D2B" fontSize="9" fontFamily="monospace">
          FRISCHÖL-ZULAUF
        </text>
        <text x="242" y="116" fill="#9CA3AF" fontSize="9" fontFamily="monospace">
          ALTÖL-AUSTAUSCH
        </text>
      </svg>
    );
  }

  if (type === 'diagnostics') {
    return (
      <svg viewBox="0 0 360 150" className="w-full h-36" aria-hidden="true">
        <rect width="360" height="150" fill="#0B0D0F" />
        {[35, 75, 115].map((y) => (
          <line key={y} x1="24" y1={y} x2="336" y2={y} stroke="#F2EFE9" strokeOpacity="0.09" />
        ))}
        {/* Calibrated OBD / Sensor waveform */}
        <path
          d="M 24 88 L 62 88 L 74 42 L 88 106 L 102 74 L 144 74 L 158 34 L 172 112 L 188 74 L 236 74 L 248 48 L 262 100 L 278 75 L 336 75"
          fill="none"
          stroke="#E06D2B"
          strokeWidth="1.75"
          strokeLinejoin="round"
        />
        <text x="26" y="26" fill="#9CA3AF" fontSize="9" fontFamily="monospace">
          OBD-II · LIVE-SENSORIK
        </text>
        <text x="244" y="132" fill="#E06D2B" fontSize="9" fontFamily="monospace">
          CAN-BUS · STEUERGERÄTE
        </text>
      </svg>
    );
  }

  return (
    <svg viewBox="0 0 360 150" className="w-full h-36" aria-hidden="true">
      <rect width="360" height="150" fill="#0B0D0F" />
      <rect x="44" y="34" width="272" height="82" rx="4" fill="none" stroke="#F2EFE9" strokeOpacity="0.16" />
      {[84, 148, 212, 276].map((x, idx) => (
        <g key={x}>
          <line x1={x} y1="34" x2={x} y2="116" stroke="#F2EFE9" strokeOpacity="0.1" />
          <circle
            cx={x}
            cy="75"
            r="9"
            fill={idx === 1 ? '#E06D2B' : '#15191E'}
            fillOpacity={idx === 1 ? 0.25 : 1}
            stroke={idx === 1 ? '#E06D2B' : '#9CA3AF'}
            strokeWidth="1.4"
          />
        </g>
      ))}
      <text x="44" y="24" fill="#9CA3AF" fontSize="9" fontFamily="monospace">
        HERSTELLERVORGABE · PRÜFPUNKTE
      </text>
      <text x="220" y="134" fill="#E06D2B" fontSize="9" fontFamily="monospace">
        HU / AU · MEISTERABNAHME
      </text>
    </svg>
  );
}

export function ServiceLedger({ onInspectIn3D, onSelectForBooking }: ServiceLedgerProps) {
  const [activeId, setActiveId] = useState<string>(WORKSHOP_SERVICES[0].id);
  const [imgFailed, setImgFailed] = useState(false);

  const activeService =
    WORKSHOP_SERVICES.find((s) => s.id === activeId) ?? WORKSHOP_SERVICES[0];

  return (
    <section
      id="leistungen"
      className="relative py-24 lg:py-32 px-6 border-t border-white/8 bg-[#0B0D0F]"
    >
      <div className="max-w-[1400px] mx-auto">
        {/* Section Header */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 pb-14 border-b border-white/10">
          <div className="lg:col-span-7">
            <p className="text-xs font-mono text-[#E06D2B] mb-3">
              01. Leistungsspektrum · Markenoffene Meisterwerkstatt
            </p>
            <h2 className="font-display text-3xl sm:text-4xl lg:text-5xl font-semibold tracking-tight text-[#F2EFE9] max-w-2xl">
              Zehn Disziplinen unter einem Dach in Oberweißbach.
            </h2>
          </div>
          <div className="lg:col-span-5 flex items-end">
            <p className="text-base text-[#A8AFB8] leading-relaxed max-w-prose">
              Wählen Sie eine Arbeitsstation aus unserem Werkbank-Verzeichnis, um den technischen Ablauf
              einzusehen – oder schalten Sie die Baugruppe direkt oben im 3D-Atelier frei.
            </p>
          </div>
        </div>

        {/* Asymmetric Editorial Split: Left Numbered Ledger / Right Technical Inspector */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 pt-10 items-start">
          {/* Left Column: Clean Editorial Index */}
          <div className="lg:col-span-6 divide-y divide-white/8" role="listbox" aria-label="Werkstattleistungen">
            {WORKSHOP_SERVICES.map((service) => {
              const isSelected = service.id === activeService.id;
              return (
                <button
                  key={service.id}
                  type="button"
                  role="option"
                  aria-selected={isSelected}
                  onClick={() => setActiveId(service.id)}
                  className={`w-full text-left py-5 px-4 transition-colors duration-150 flex items-baseline justify-between gap-4 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E06D2B] ${
                    isSelected
                      ? 'bg-[#14181D] text-[#F2EFE9]'
                      : 'hover:bg-[#111419] text-[#C8CED6]'
                  }`}
                >
                  <div className="flex items-baseline gap-4 min-w-0">
                    <span
                      className={`font-mono text-xs tabular-nums shrink-0 ${
                        isSelected ? 'text-[#E06D2B]' : 'text-[#6D7580]'
                      }`}
                    >
                      {service.index}
                    </span>
                    <div className="min-w-0">
                      <div className="font-display text-lg sm:text-xl font-medium tracking-tight truncate">
                        {service.title}
                      </div>
                      <div className="text-xs text-[#8D95A0] mt-1 truncate">
                        {service.shortSpec}
                      </div>
                    </div>
                  </div>
                  <ChevronRight
                    className={`w-4 h-4 shrink-0 transition-transform duration-150 ${
                      isSelected ? 'text-[#E06D2B] translate-x-0.5' : 'text-[#5A626D]'
                    }`}
                    aria-hidden="true"
                  />
                </button>
              );
            })}
          </div>

          {/* Right Column: Sticky Technical Blueprint & Detail Sheet */}
          <div className="lg:col-span-6 lg:sticky lg:top-24 space-y-6">
            <div className="bg-[#12161B] border border-white/10 rounded-lg overflow-hidden">
              {/* Technical Schematic Header */}
              <div className="border-b border-white/8">
                <TechnicalBlueprintSvg type={activeService.diagramType} />
              </div>

              {/* Detail Body */}
              <div className="p-6 sm:p-8 space-y-6">
                <div className="flex flex-wrap items-center gap-2 text-xs text-[#9CA3AF]">
                  <span className="font-mono text-[#E06D2B] tabular-nums">{activeService.index}</span>
                  <span aria-hidden="true">·</span>
                  <span>{activeService.bayFocus}</span>
                </div>

                <div>
                  <h3 className="font-display text-2xl sm:text-3xl font-semibold text-[#F2EFE9] tracking-tight">
                    {activeService.title}
                  </h3>
                  <p className="mt-3 text-sm sm:text-base text-[#B6BDC6] leading-relaxed">
                    {activeService.summary}
                  </p>
                </div>

                {/* Structured Scope List */}
                <ul className="space-y-2.5 pt-2 border-t border-white/8">
                  {activeService.details.map((line) => (
                    <li key={line} className="text-sm text-[#D6D9DF] leading-relaxed flex gap-3">
                      <span className="font-mono text-[#E06D2B] shrink-0" aria-hidden="true">
                        —
                      </span>
                      <span>{line}</span>
                    </li>
                  ))}
                </ul>

                {/* Recommended Interval */}
                <div className="pt-4 border-t border-white/8 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 text-xs">
                  <span className="text-[#8D95A0]">Empfohlenes Intervall</span>
                  <span className="font-mono text-[#F2EFE9] tabular-nums">
                    {activeService.interval}
                  </span>
                </div>

                {/* Action Row */}
                <div className="pt-2 flex flex-wrap items-center gap-3">
                  <button
                    type="button"
                    onClick={() => onSelectForBooking(activeService.title)}
                    className="px-5 py-2.5 text-sm font-medium bg-[#E06D2B] text-[#0B0D0F] rounded hover:bg-[#EE7E3D] transition-colors duration-150 inline-flex items-center gap-2 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F2EFE9]"
                  >
                    <span>Service anfragen</span>
                    <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    onClick={() => onInspectIn3D(activeService)}
                    className="px-4 py-2.5 text-sm font-medium text-[#F2EFE9] border border-white/15 rounded hover:border-white/35 hover:bg-white/5 transition-colors duration-150 inline-flex items-center gap-2 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E06D2B]"
                  >
                    <Box className="w-4 h-4 text-[#E06D2B]" aria-hidden="true" />
                    <span>Im 3D-Atelier ansehen</span>
                  </button>
                </div>
              </div>
            </div>

            {/* Editorial Documentary Detail Photograph */}
            <figure className="relative rounded-lg overflow-hidden border border-white/10 bg-[#12161B]">
              {!imgFailed ? (
                <img
                  src={EDITORIAL_IMAGES.precisionMechanics}
                  alt="Präzisions-Drehmomentschlüssel, gelochte Bremsscheibe und Bremssattel auf der Werkbank"
                  referrerPolicy="no-referrer"
                  onError={() => setImgFailed(true)}
                  className="w-full h-56 object-cover"
                />
              ) : (
                <div className="w-full h-56 bg-gradient-to-br from-[#171C22] to-[#0D1014] flex items-center justify-center p-6 text-center">
                  <span className="font-display text-lg text-[#9CA3AF]">
                    Präzisionswerkzeug &amp; Bremsenmontage · Oberweißbach
                  </span>
                </div>
              )}
              <div className="absolute inset-0 bg-gradient-to-t from-[#0B0D0F]/85 via-transparent to-transparent pointer-events-none" />
              <figcaption className="absolute bottom-3.5 left-4 right-4 flex items-center justify-between text-xs text-[#D6D3CD]">
                <span>Drehmomentgenaue Montage · Marken-Ersatzteile</span>
                <span className="font-mono text-[#E06D2B] tabular-nums">98744</span>
              </figcaption>
            </figure>
          </div>
        </div>
      </div>
    </section>
  );
}
