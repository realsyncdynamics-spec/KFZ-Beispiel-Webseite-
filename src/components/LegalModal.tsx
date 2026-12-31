import { X } from 'lucide-react';
import { useEffect } from 'react';
import { WICKLEIN_BUSINESS } from '../data/wickleinData';

export type LegalTab = 'impressum' | 'datenschutz' | null;

interface LegalModalProps {
  tab: LegalTab;
  onClose: () => void;
}

export function LegalModal({ tab, onClose }: LegalModalProps) {
  useEffect(() => {
    if (!tab) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [tab, onClose]);

  if (!tab) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-6"
      role="dialog"
      aria-modal="true"
      aria-labelledby="legal-modal-title"
      onClick={onClose}
    >
      <div
        className="w-full max-w-xl bg-[#12161B] border border-white/15 rounded-lg p-6 sm:p-8 space-y-5 max-h-[85vh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between gap-4 border-b border-white/10 pb-4">
          <h2 id="legal-modal-title" className="font-display text-2xl font-semibold text-[#F2EFE9]">
            {tab === 'impressum' ? 'Impressum' : 'Datenschutzhinweis'}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Fenster schließen"
            className="p-2 text-[#9CA3AF] hover:text-[#F2EFE9] rounded hover:bg-white/5 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>

        {tab === 'impressum' ? (
          <div className="space-y-4 text-sm text-[#B8BFC8] leading-relaxed">
            <div>
              <p className="font-semibold text-[#F2EFE9]">Angaben gemäß § 5 DDG</p>
              <p className="mt-1">
                {WICKLEIN_BUSINESS.legalName}
                <br />
                Inhaber: {WICKLEIN_BUSINESS.owner}
                <br />
                {WICKLEIN_BUSINESS.street}
                <br />
                {WICKLEIN_BUSINESS.postalCity} ({WICKLEIN_BUSINESS.district})
              </p>
            </div>
            <div>
              <p className="font-semibold text-[#F2EFE9]">Kontakt</p>
              <p className="mt-1 font-mono text-xs sm:text-sm tabular-nums">
                Telefon: {WICKLEIN_BUSINESS.phoneLandlineDisplay}
                <br />
                Mobil: {WICKLEIN_BUSINESS.phoneMobileDisplay}
                <br />
                E-Mail: {WICKLEIN_BUSINESS.email}
              </p>
            </div>
            <div>
              <p className="font-semibold text-[#F2EFE9]">Gewerbliche Tätigkeit</p>
              <p className="mt-1">
                Freie Kraftfahrzeugwerkstatt · Service, Reparatur, 3D-Achsvermessung, HU/AU-Stützpunkt
                sowie Unfall- und Autoglas-Instandsetzung in Schwarzatal-Oberweißbach.
              </p>
            </div>
          </div>
        ) : (
          <div className="space-y-4 text-sm text-[#B8BFC8] leading-relaxed">
            <p>
              Diese Website verarbeitet Ihre Eingaben im Anfrageformular ausschließlich lokal in
              Ihrem Browser zur Vorbereitung Ihrer Kontaktaufnahme. Es findet keine automatische
              Weitergabe an Dritte und kein Tracking zu Werbezwecken statt.
            </p>
            <p>
              Wenn Sie über die Schaltfläche eine E-Mail an{' '}
              <span className="font-mono text-[#F2EFE9]">{WICKLEIN_BUSINESS.email}</span> öffnen oder
              telefonisch Kontakt aufnehmen, werden Ihre Angaben allein zur Bearbeitung Ihrer
              Werkstatt- oder Terminanfrage verwendet.
            </p>
            <p>
              Verantwortliche Stelle im Sinne der DSGVO ist {WICKLEIN_BUSINESS.legalName},{' '}
              {WICKLEIN_BUSINESS.street}, {WICKLEIN_BUSINESS.postalCity}.
            </p>
          </div>
        )}

        <div className="pt-3 border-t border-white/10 flex justify-end">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 text-sm font-medium bg-white/10 text-[#F2EFE9] rounded hover:bg-white/15 transition-colors cursor-pointer"
          >
            Schließen
          </button>
        </div>
      </div>
    </div>
  );
}
