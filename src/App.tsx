import { ArrowDownRight } from 'lucide-react';
import { useCallback, useState } from 'react';
import { ContactAndBookingSection } from './components/ContactAndBookingSection';
import { LegalModal, type LegalTab } from './components/LegalModal';
import { Navbar } from './components/Navbar';
import { PrecisionStage3D } from './components/PrecisionStage3D';
import { ServiceLedger } from './components/ServiceLedger';
import { StageControlDock } from './components/StageControlDock';
import { WorkshopStorySection } from './components/WorkshopStorySection';
import {
  WICKLEIN_BUSINESS,
  WORKSHOP_SERVICES,
  type CameraPreset,
  type RimStyle,
  type StageFinish,
  type StageLighting,
  type StageMode,
  type WorkshopService,
} from './data/wickleinData';

const MODE_DESCRIPTIONS: Record<StageMode, { title: string; caption: string }> = {
  inspektion: {
    title: 'Atelier-Ansicht',
    caption: 'Bremse, Felge, Fahrwerk & Planetengetriebe als maßhaltige Einheit.',
  },
  explosion: {
    title: 'Explosionsansicht',
    caption: 'Alle Baugruppen entlang der Achs- und Montagevektoren zerlegt.',
  },
  achsvermessung: {
    title: '3D-Achsvermessung',
    caption: 'Optische Laser-Ebenen erfassen Spur, Sturz und Radgeometrie.',
  },
  antrieb: {
    title: 'Antrieb & Getriebe',
    caption: 'Gekoppelte Planetenradsätze und Fahrwerksdämpfung in Bewegung.',
  },
};

export default function App() {
  const [stageMode, setStageMode] = useState<StageMode>('inspektion');
  const [exploded, setExploded] = useState<number>(0);
  const [finish, setFinish] = useState<StageFinish>('kupfer');
  const [rimStyle, setRimStyle] = useState<RimStyle>('yspoke');
  const [lighting, setLighting] = useState<StageLighting>('atelier');
  const [cameraPreset, setCameraPreset] = useState<CameraPreset>('atelier');
  const [cameraTrigger, setCameraTrigger] = useState<number>(0);
  const [autoRotate, setAutoRotate] = useState<boolean>(true);
  const [dockCollapsed, setDockCollapsed] = useState<boolean>(false);
  const [selectedBookingService, setSelectedBookingService] = useState<string>(
    WORKSHOP_SERVICES[0].title,
  );
  const [legalTab, setLegalTab] = useState<LegalTab>(null);

  const handleModeChange = useCallback((nextMode: StageMode) => {
    setStageMode(nextMode);
    if (nextMode === 'explosion') {
      setExploded(0.85);
      setCameraPreset('bremse');
      setCameraTrigger((t) => t + 1);
    } else if (nextMode === 'achsvermessung') {
      setExploded(0.08);
      setCameraPreset('achse');
      setCameraTrigger((t) => t + 1);
    } else if (nextMode === 'antrieb') {
      setExploded(0.55);
      setCameraPreset('getriebe');
      setCameraTrigger((t) => t + 1);
    } else {
      setExploded(0);
      setCameraPreset('atelier');
      setCameraTrigger((t) => t + 1);
    }
  }, []);

  const handleExplodedChange = useCallback((val: number) => {
    setExploded(val);
    if (val > 0.35 && stageMode === 'inspektion') {
      setStageMode('explosion');
    } else if (val <= 0.12 && stageMode === 'explosion') {
      setStageMode('inspektion');
    }
  }, [stageMode]);

  const handleCameraPresetChange = useCallback((preset: CameraPreset) => {
    setCameraPreset(preset);
    setCameraTrigger((t) => t + 1);
  }, []);

  const handleToggleCollapse = useCallback(() => {
    setDockCollapsed((prev) => !prev);
  }, []);

  const scrollToSection = useCallback((id: string) => {
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }, []);

  const handleInspectServiceIn3D = useCallback(
    (service: WorkshopService) => {
      setStageMode(service.linkedMode);
      setExploded(
        service.linkedMode === 'explosion'
          ? 0.85
          : service.linkedMode === 'antrieb'
            ? 0.55
            : 0.12,
      );
      setCameraPreset(service.linkedCamera);
      setCameraTrigger((t) => t + 1);
      setDockCollapsed(false);
      scrollToSection('atelier');
    },
    [scrollToSection],
  );

  const handleSelectForBooking = useCallback(
    (serviceTitle: string) => {
      setSelectedBookingService(serviceTitle);
      scrollToSection('kontakt');
    },
    [scrollToSection],
  );

  const activeModeCopy = MODE_DESCRIPTIONS[stageMode];

  return (
    <div className="min-h-screen bg-[#0B0D0F] text-[#F2EFE9]">
      {/* Strict 3-Zone Top Bar */}
      <Navbar onRequestAppointment={() => scrollToSection('kontakt')} />

      <main>
        {/* ================================================================
            FULL-VIEWPORT INTERACTIVE 3D MOTION GRAPHIC STAGE (HERO)
            Center 3D Viewport stays 100% unobstructed; controls sit in the
            collapsible bottom dock.
           ================================================================ */}
        <section
          id="atelier"
          className="relative w-full h-[100dvh] min-h-[420px] max-h-[960px] pt-16 overflow-hidden bg-[#090B0E]"
        >
          {/* Full-bleed WebGL 3D Scene */}
          <div className="absolute inset-0 top-16">
            <PrecisionStage3D
              mode={stageMode}
              exploded={exploded}
              finish={finish}
              rimStyle={rimStyle}
              lighting={lighting}
              cameraPreset={cameraPreset}
              cameraTrigger={cameraTrigger}
              autoRotate={autoRotate}
            />
          </div>

          {/* Measured left-side & bottom contrast scrims for crisp text legibility without obscuring the 3D sculpture */}
          <div
            className="pointer-events-none absolute inset-y-0 left-0 w-[min(640px,82vw)] bg-gradient-to-r from-[#090B0E]/92 via-[#090B0E]/58 to-transparent z-10"
            aria-hidden="true"
          />
          <div
            className="pointer-events-none absolute inset-x-0 bottom-0 h-36 bg-gradient-to-t from-[#090B0E] via-[#090B0E]/55 to-transparent z-10"
            aria-hidden="true"
          />

          {/* Minimal Top-Left Editorial Headline & Local Proof (never covers center/right 3D sculpture) */}
          <div className="pointer-events-none relative z-20 max-w-[1400px] mx-auto px-6 pt-5 sm:pt-9 flex flex-col justify-between h-[calc(100%-64px)]">
            <div className="max-w-md space-y-3">
              <div className="flex flex-wrap items-center gap-2 text-xs text-[#C2C8D0]">
                <span className="text-[#E06D2B] font-mono">98744 Schwarzatal</span>
                <span aria-hidden="true">·</span>
                <span>OT Oberweißbach</span>
                <span aria-hidden="true">·</span>
                <span className="tabular-nums">
                  {WICKLEIN_BUSINESS.googleRating} Sterne auf Google
                </span>
              </div>

              <h1
                className="font-display font-semibold tracking-tight text-[#F2EFE9] leading-[1.06]"
                style={{ fontSize: 'clamp(2.25rem, 3.8vw, 3.6rem)' }}
              >
                Präzision aus dem Schwarzatal.
              </h1>

              <p className="text-sm sm:text-base text-[#D2D7DE] leading-relaxed max-w-sm">
                {WICKLEIN_BUSINESS.legalName} — markenoffene Meisterwerkstatt für 3D-Achsvermessung,
                Bremsen, Getriebespülung und Diagnose. Ziehen Sie das 3D-Modell oder nutzen Sie die
                Werkbank-Steuerung.
              </p>

              <div className="pointer-events-auto pt-1 flex flex-wrap items-center gap-5">
                <button
                  type="button"
                  onClick={() => scrollToSection('leistungen')}
                  className="inline-flex items-center gap-2 text-sm font-medium text-[#F2EFE9] hover:text-[#E06D2B] transition-colors duration-150 cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E06D2B] rounded"
                >
                  <span>Leistungen entdecken</span>
                  <ArrowDownRight className="w-4 h-4 text-[#E06D2B]" aria-hidden="true" />
                </button>
                <a
                  href={WICKLEIN_BUSINESS.phoneLandlineHref}
                  className="font-mono text-xs text-[#B8BFC8] hover:text-[#F2EFE9] transition-colors tabular-nums whitespace-nowrap shrink-0"
                >
                  Direktwahl {WICKLEIN_BUSINESS.phoneLandlineDisplay}
                </a>
              </div>
            </div>

            {/* Quiet Active Mode Context above dock on larger screens */}
            <div className="hidden xl:flex justify-end pb-24 pointer-events-none">
              <div className="max-w-xs text-right space-y-1">
                <p className="font-mono text-xs text-[#E06D2B]">{activeModeCopy.title}</p>
                <p className="text-xs text-[#B0B6BE] leading-relaxed">{activeModeCopy.caption}</p>
              </div>
            </div>
          </div>

          {/* Unified Collapsible Bottom 3D Control Dock */}
          <StageControlDock
            mode={stageMode}
            onModeChange={handleModeChange}
            exploded={exploded}
            onExplodedChange={handleExplodedChange}
            finish={finish}
            onFinishChange={setFinish}
            rimStyle={rimStyle}
            onRimStyleChange={setRimStyle}
            lighting={lighting}
            onLightingChange={setLighting}
            cameraPreset={cameraPreset}
            onCameraPresetChange={handleCameraPresetChange}
            autoRotate={autoRotate}
            onAutoRotateChange={setAutoRotate}
            collapsed={dockCollapsed}
            onToggleCollapse={handleToggleCollapse}
          />
        </section>

        {/* Chapter 01: Interactive Architectural Service Ledger */}
        <ServiceLedger
          onInspectIn3D={handleInspectServiceIn3D}
          onSelectForBooking={handleSelectForBooking}
        />

        {/* Chapter 02: Schwarzatal Master Workshop & Verified Google 5.0 Proof */}
        <WorkshopStorySection />

        {/* Chapter 03: Verified Google Business Data, Topography & Booking */}
        <ContactAndBookingSection preselectedService={selectedBookingService} />
      </main>

      {/* Quiet Architectural Footer */}
      <footer className="border-t border-white/10 bg-[#080A0C] py-12 px-6">
        <div className="max-w-[1400px] mx-auto flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div className="space-y-1">
            <p className="font-display text-base font-semibold text-[#F2EFE9]">
              {WICKLEIN_BUSINESS.legalName}
            </p>
            <p className="text-xs text-[#8D95A0]">
              {WICKLEIN_BUSINESS.street} · {WICKLEIN_BUSINESS.postalCity} ·{' '}
              {WICKLEIN_BUSINESS.district}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-6 text-xs text-[#9CA3AF]">
            <a href="#atelier" className="hover:text-[#F2EFE9] transition-colors whitespace-nowrap">
              3D-Atelier
            </a>
            <a
              href="#leistungen"
              className="hover:text-[#F2EFE9] transition-colors whitespace-nowrap"
            >
              Leistungen
            </a>
            <a
              href="#werkstatt"
              className="hover:text-[#F2EFE9] transition-colors whitespace-nowrap"
            >
              Werkstatt
            </a>
            <a href="#kontakt" className="hover:text-[#F2EFE9] transition-colors whitespace-nowrap">
              Kontakt
            </a>
            <button
              type="button"
              onClick={() => setLegalTab('impressum')}
              className="hover:text-[#F2EFE9] transition-colors cursor-pointer whitespace-nowrap"
            >
              Impressum
            </button>
            <button
              type="button"
              onClick={() => setLegalTab('datenschutz')}
              className="hover:text-[#F2EFE9] transition-colors cursor-pointer whitespace-nowrap"
            >
              Datenschutz
            </button>
          </div>
        </div>
      </footer>

      <LegalModal tab={legalTab} onClose={() => setLegalTab(null)} />
    </div>
  );
}
