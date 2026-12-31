import { Star } from 'lucide-react';
import { useState } from 'react';
import {
  EDITORIAL_IMAGES,
  GOOGLE_HIGHLIGHTS,
  WICKLEIN_BUSINESS,
} from '../data/wickleinData';

export function WorkshopStorySection() {
  const [roadImgFailed, setRoadImgFailed] = useState(false);
  const [atelierImgFailed, setAtelierImgFailed] = useState(false);

  return (
    <section
      id="werkstatt"
      className="py-24 lg:py-32 px-6 border-t border-white/8 bg-[#0E1115]"
    >
      <div className="max-w-[1400px] mx-auto space-y-20">
        {/* Editorial Spread 1: Schwarzatal Atmosphere & Workshop Philosophy */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-stretch">
          <div className="lg:col-span-5 flex flex-col justify-between space-y-8">
            <div className="space-y-4">
              <p className="text-xs font-mono text-[#E06D2B]">
                02. Der Meisterbetrieb · {WICKLEIN_BUSINESS.district}
              </p>
              <h2 className="font-display text-3xl sm:text-4xl lg:text-5xl font-semibold tracking-tight text-[#F2EFE9]">
                Gebaut für die Straßen des Thüringer Waldes.
              </h2>
              <p className="text-base text-[#B0B6BE] leading-relaxed">
                Steile Anstiege, enge Kehren im Schwarzatal und lange Winter stellen besondere
                Anforderungen an Bremsen, Fahrwerk, Licht und Antrieb. Bei{' '}
                <strong className="text-[#F2EFE9] font-medium">
                  {WICKLEIN_BUSINESS.legalName}
                </strong>{' '}
                in Oberweißbach treffen persönliche Meisterbetreuung und moderne Messtechnik direkt
                aufeinander – ohne Umweg über anonyme Annahmestellen.
              </p>
            </div>

            {/* Verified Tabular Facts */}
            <dl className="grid grid-cols-2 gap-6 pt-6 border-t border-white/10">
              <div>
                <dt className="text-xs text-[#8D95A0]">Google-Bewertung</dt>
                <dd className="mt-1.5 font-display text-3xl font-semibold text-[#F2EFE9] tabular-nums flex items-baseline gap-2">
                  <span>{WICKLEIN_BUSINESS.googleRating}</span>
                  <span className="text-sm font-sans font-normal text-[#9CA3AF]">/ 5,0</span>
                </dd>
                <p className="text-xs text-[#8D95A0] mt-1 tabular-nums">
                  {WICKLEIN_BUSINESS.googleReviewCount} verifizierte Bewertungen
                </p>
              </div>
              <div>
                <dt className="text-xs text-[#8D95A0]">Höhenlage &amp; Standort</dt>
                <dd className="mt-1.5 font-display text-2xl sm:text-3xl font-semibold text-[#F2EFE9] tabular-nums">
                  {WICKLEIN_BUSINESS.elevation}
                </dd>
                <p className="text-xs text-[#8D95A0] mt-1">
                  Oberweißbach · Rudolstädter Str. 129
                </p>
              </div>
            </dl>
          </div>

          <figure className="lg:col-span-7 relative rounded-lg overflow-hidden border border-white/10 min-h-[340px] lg:h-full bg-[#12161B]">
            {!roadImgFailed ? (
              <img
                src={EDITORIAL_IMAGES.schwarzatalRoad}
                alt="Kurvige Bergstraße im nebligen Schwarzatal im Thüringer Wald bei Dämmerung"
                referrerPolicy="no-referrer"
                onError={() => setRoadImgFailed(true)}
                className="w-full h-full object-cover"
              />
            ) : (
              <div className="w-full h-full min-h-[340px] bg-gradient-to-br from-[#161C24] to-[#0B0D0F] flex items-center justify-center p-8">
                <span className="font-display text-xl text-[#9CA3AF]">
                  Schwarzatal · Thüringer Wald
                </span>
              </div>
            )}
            <div className="absolute inset-0 bg-gradient-to-t from-[#0B0D0F]/85 via-[#0B0D0F]/20 to-transparent pointer-events-none" />
            <figcaption className="absolute bottom-5 left-6 right-6 flex flex-wrap items-center justify-between gap-2 text-xs text-[#E5E2DC]">
              <span>Schwarzatal · Thüringer Schiefergebirge</span>
              <span className="font-mono text-[#E06D2B] tabular-nums">
                {WICKLEIN_BUSINESS.coordinates}
              </span>
            </figcaption>
          </figure>
        </div>

        {/* Editorial Spread 2: Workshop Hall + Claim-to-Proof Google Reputation */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-stretch pt-12 border-t border-white/10">
          <figure className="lg:col-span-6 relative rounded-lg overflow-hidden border border-white/10 min-h-[320px] lg:h-full bg-[#12161B]">
            {!atelierImgFailed ? (
              <img
                src={EDITORIAL_IMAGES.workshopInterior}
                alt="Moderne Kfz-Meisterwerkstatt mit Hebebühne und 3D-Achsvermessung im Thüringer Wald"
                referrerPolicy="no-referrer"
                onError={() => setAtelierImgFailed(true)}
                className="w-full h-full object-cover"
              />
            ) : (
              <div className="w-full h-full min-h-[320px] bg-gradient-to-br from-[#181D24] to-[#0B0D0F] flex items-center justify-center p-8">
                <span className="font-display text-xl text-[#9CA3AF]">
                  Werkstatthalle · Kfz-Service Wicklein
                </span>
              </div>
            )}
            <div className="absolute inset-0 bg-gradient-to-t from-[#0B0D0F]/85 via-[#0B0D0F]/15 to-transparent pointer-events-none" />
            <figcaption className="absolute bottom-5 left-6 right-6 flex items-center justify-between text-xs text-[#E5E2DC]">
              <span>Inhaber: {WICKLEIN_BUSINESS.owner} · Markenoffener Service</span>
              <span className="font-mono text-[#E06D2B]">HU · AU · 3D-ACHSE</span>
            </figcaption>
          </figure>

          <div className="lg:col-span-6 flex flex-col justify-between space-y-8">
            <div className="space-y-3">
              <div className="flex items-center gap-3">
                <div className="flex items-center gap-1 text-[#E06D2B]" aria-label="5 von 5 Sternen auf Google">
                  {[0, 1, 2, 3, 4].map((i) => (
                    <Star key={i} className="w-4 h-4 fill-[#E06D2B]" aria-hidden="true" />
                  ))}
                </div>
                <span className="text-xs font-mono text-[#B0B6BE] tabular-nums">
                  {WICKLEIN_BUSINESS.googleRating} Sterne · {WICKLEIN_BUSINESS.googleReviewCount}{' '}
                  Google-Rezensionen
                </span>
              </div>
              <h3 className="font-display text-2xl sm:text-3xl font-semibold text-[#F2EFE9] tracking-tight">
                Was Fahrerinnen und Fahrer aus dem Schwarzatal besonders schätzen.
              </h3>
            </div>

            <div className="divide-y divide-white/8">
              {GOOGLE_HIGHLIGHTS.map((item, index) => (
                <div key={item.title} className="py-4 first:pt-0 last:pb-0 flex gap-4">
                  <span className="font-mono text-xs text-[#E06D2B] tabular-nums pt-1 shrink-0">
                    0{index + 1}.
                  </span>
                  <div>
                    <h4 className="font-display text-base font-semibold text-[#F2EFE9]">
                      {item.title}
                    </h4>
                    <p className="text-sm text-[#A8AFB8] leading-relaxed mt-1">
                      {item.description}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
