import { WICKLEIN_BUSINESS } from '../data/wickleinData';

interface NavbarProps {
  onRequestAppointment: () => void;
}

export function Navbar({ onRequestAppointment }: NavbarProps) {
  return (
    <header className="fixed top-0 inset-x-0 z-40 h-16 bg-[#0B0D0F]/95 border-b border-white/10">
      <div className="max-w-[1400px] mx-auto h-full px-6 flex items-center justify-between gap-8">
        {/* Zone 1: Single text element wordmark */}
        <a
          href="#atelier"
          className="font-display text-lg font-semibold tracking-tight text-[#F2EFE9] whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E06D2B] rounded"
        >
          {WICKLEIN_BUSINESS.brandName}
        </a>

        {/* Zone 2: 4 clean single-line text navigation links */}
        <nav
          aria-label="Hauptnavigation"
          className="hidden md:flex items-center gap-7 text-sm font-medium text-[#B0B6BE]"
        >
          <a
            href="#atelier"
            className="hover:text-[#F2EFE9] underline-offset-4 hover:underline transition-colors duration-150 whitespace-nowrap shrink-0"
          >
            3D-Atelier
          </a>
          <a
            href="#leistungen"
            className="hover:text-[#F2EFE9] underline-offset-4 hover:underline transition-colors duration-150 whitespace-nowrap shrink-0"
          >
            Leistungen
          </a>
          <a
            href="#werkstatt"
            className="hover:text-[#F2EFE9] underline-offset-4 hover:underline transition-colors duration-150 whitespace-nowrap shrink-0"
          >
            Werkstatt
          </a>
          <a
            href="#kontakt"
            className="hover:text-[#F2EFE9] underline-offset-4 hover:underline transition-colors duration-150 whitespace-nowrap shrink-0"
          >
            Kontakt
          </a>
        </nav>

        {/* Zone 3: 1 primary action */}
        <div className="flex items-center shrink-0">
          <button
            type="button"
            onClick={onRequestAppointment}
            className="px-4 py-2 text-sm font-medium bg-[#E06D2B] text-[#0B0D0F] rounded hover:bg-[#EE7E3D] transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F2EFE9] focus-visible:ring-offset-2 focus-visible:ring-offset-[#0B0D0F]"
          >
            Termin anfragen
          </button>
        </div>
      </div>
    </header>
  );
}
