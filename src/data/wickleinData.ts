export type StageMode = 'inspektion' | 'explosion' | 'achsvermessung' | 'antrieb';
export type StageFinish = 'kupfer' | 'titan' | 'graphit';
export type StageLighting = 'atelier' | 'halle';
export type RimStyle = 'yspoke' | 'turbine' | 'tiefbett';
export type CameraPreset = 'atelier' | 'bremse' | 'achse' | 'getriebe';

export interface OpeningHourRow {
  days: string;
  hours: string;
  closed?: boolean;
}

export interface WorkshopService {
  id: string;
  index: string;
  title: string;
  shortSpec: string;
  summary: string;
  details: string[];
  interval: string;
  bayFocus: string;
  linkedMode: StageMode;
  linkedCamera: CameraPreset;
  diagramType: 'alignment' | 'brakes' | 'transmission' | 'inspection' | 'diagnostics';
}

export const EDITORIAL_IMAGES = {
  workshopInterior: '/src/assets/images/workshop_atelier_interior_1798233140526.jpg',
  schwarzatalRoad: '/src/assets/images/schwarzatal_winding_road_1798233142161.jpg',
  precisionMechanics: '/src/assets/images/precision_mechanics_detail_1798233140052.jpg',
} as const;

export const WICKLEIN_BUSINESS = {
  brandName: 'Kfz-Service Wicklein',
  legalName: 'Eddy Wicklein Kfz-Service',
  owner: 'Eddy Wicklein',
  street: 'Rudolstädter Str. 129',
  postalCity: '98744 Schwarzatal',
  district: 'OT Oberweißbach · Thüringer Wald',
  phoneLandlineDisplay: '036705 62142',
  phoneLandlineHref: 'tel:+493670562142',
  phoneMobileDisplay: '0151 25848139',
  phoneMobileHref: 'tel:+4915125848139',
  email: 'info@kfz-service-wicklein.de',
  googleRating: '5,0',
  googleReviewCount: '80+',
  googleMapsUrl:
    'https://www.google.com/maps/search/?api=1&query=Kfz-Service+Wicklein+Rudolst%C3%A4dter+Str.+129+98744+Schwarzatal',
  coordinates: '50°34′48″N · 11°08′54″O',
  elevation: '660 m ü. NHN',
  openingHours: [
    { days: 'Montag – Freitag', hours: '08:00 – 17:00 Uhr' },
    { days: 'Samstag', hours: '09:00 – 11:30 Uhr' },
    { days: 'Sonntag', hours: 'Geschlossen', closed: true },
  ] as OpeningHourRow[],
} as const;

export const WORKSHOP_SERVICES: WorkshopService[] = [
  {
    id: 'achsvermessung',
    index: '01.',
    title: '3D-Achsvermessung & Fahrwerk',
    shortSpec: 'Optische Laser-Vermessung · Spur, Sturz & Nachlauf',
    summary:
      'Hochpräzise 3D-Fahrwerksvermessung für spurtreues Handling auf kurvigen Höhenstraßen im Thüringer Wald und minimalen Reifenverschleiß.',
    details: [
      'Optische 3D-Erfassung von Einzelspur, Gesamtspur, Sturz und Fahrachswinkel',
      'Prüfung und Instandsetzung von Querlenkern, Stoßdämpfern und Federbeinen',
      'Protokollierte Vorher-Nachher-Messwerte nach Herstellervorgabe',
    ],
    interval: 'Nach Fahrwerksarbeiten, Bordsteinkontakt oder alle 20.000 km',
    bayFocus: 'Vermessungsbühne · 3D-Sensorik',
    linkedMode: 'achsvermessung',
    linkedCamera: 'achse',
    diagramType: 'alignment',
  },
  {
    id: 'bremsen',
    index: '02.',
    title: 'Bremsenservice & Sicherheit',
    shortSpec: 'Scheiben, Beläge, Sättel & Bremsflüssigkeit',
    summary:
      'Fachgerechte Instandsetzung kompletter Bremsanlagen mit exakter Drehmomentmontage, Führungspflege und Bremsflüssigkeitswechsel.',
    details: [
      'Austausch von Bremsscheiben, Belägen, Verschleißkontakten und Bremsschläuchen',
      'Siedepunkt-Prüfung und Entlüftung der Hydraulik inklusive ABS/ESP-Systemen',
      'Saubere Nabenreinigung für schlagfreien Rundlauf unter Bergab-Belastung',
    ],
    interval: 'Sichtprüfung bei jedem Radwechsel · Flüssigkeit alle 2 Jahre',
    bayFocus: 'Prüfstand & Montage',
    linkedMode: 'explosion',
    linkedCamera: 'bremse',
    diagramType: 'brakes',
  },
  {
    id: 'getriebespuelung',
    index: '03.',
    title: 'Automatik-Getriebespülung',
    shortSpec: 'Vollständiger Ölwechsel · Wandler, Kühler & Mechatronik',
    summary:
      'Schonende dynamische Spülung moderner Automatik- und Doppelkupplungsgetriebe für spürbar weichere Schaltvorgänge und lange Lebensdauer.',
    details: [
      'Nahezu 100 % Altöl-Austausch statt reinem Teilablass über die Ölwanne',
      'Ausspülen von metallischem Abrieb und Ablagerungen aus dem Steuerblock',
      'Filter- und Dichtungswechsel mit exakt freigegebenem Getriebeöl',
    ],
    interval: 'Empfohlen alle 60.000 bis 80.000 km',
    bayFocus: 'Spülstation · Antrieb',
    linkedMode: 'antrieb',
    linkedCamera: 'getriebe',
    diagramType: 'transmission',
  },
  {
    id: 'inspektion',
    index: '04.',
    title: 'Inspektion & Öl-Service',
    shortSpec: 'Markenoffen nach Herstellervorgabe · Garantieerhalt',
    summary:
      'Regelmäßige Wartung für alle gängigen Fahrzeugmarken exakt nach Werksvorschrift – inklusive digitalem oder analogem Serviceeintrag.',
    details: [
      'Motoröl- und Filterwechsel mit herstellerfreigegebenen Markenölen',
      'Umfassende Durchsicht von Motorraum, Unterboden, Beleuchtung und Flüssigkeiten',
      'Rückstellung der Serviceintervall-Anzeige und transparente Mängelbesprechung',
    ],
    interval: 'Gemäß Herstellerintervall (meist 12–24 Monate)',
    bayFocus: 'Wartungsplatz · Alle Marken',
    linkedMode: 'inspektion',
    linkedCamera: 'atelier',
    diagramType: 'inspection',
  },
  {
    id: 'hu-au',
    index: '05.',
    title: 'HU & AU im Haus',
    shortSpec: 'Vorab-Durchsicht & Hauptuntersuchung ohne Umwege',
    summary:
      'Hauptuntersuchung und Abgasuntersuchung direkt in unserer Werkstatt in Oberweißbach – auf Wunsch mit vorherigem Technik-Check.',
    details: [
      'Vorabprüfung sicherheitsrelevanter Baugruppen (Bremsen, Licht, Achsen, Abgas)',
      'Abnahme durch amtlich anerkannte Prüfingenieure direkt vor Ort',
      'Eventuelle Mängel können nach Absprache direkt und zeitsparend behoben werden',
    ],
    interval: 'Alle 24 Monate (Neuwagen erstmals nach 36 Monaten)',
    bayFocus: 'Prüfgasse · Oberweißbach',
    linkedMode: 'inspektion',
    linkedCamera: 'atelier',
    diagramType: 'inspection',
  },
  {
    id: 'diagnose',
    index: '06.',
    title: 'Computer-Diagnosetechnik',
    shortSpec: 'Steuergeräte, Sensorik & gezielte Fehlersuche',
    summary:
      'Systematische Elektronik- und Motordiagnose mit aktueller Werkstattausrüstung – statt blindem Teiletausch finden wir die echte Ursache.',
    details: [
      'Auslesen und Bewerten aller Fahrzeug-Steuergeräte (Motor, ABS, Airbag, Komfort)',
      'Live-Datenanalyse von Luftmassenmessern, Einspritzung und Abgasnachbehandlung',
      'Kalibrierung und Anlernen nach Komponenten- oder Batteriewechsel',
    ],
    interval: 'Bei Warnleuchten, Leistungsverlust oder vor längeren Fahrten',
    bayFocus: 'Diagnose-Station',
    linkedMode: 'antrieb',
    linkedCamera: 'getriebe',
    diagramType: 'diagnostics',
  },
  {
    id: 'klima',
    index: '07.',
    title: 'Klima-Service & Instandsetzung',
    shortSpec: 'Kältemittel, Dichtheitsprüfung & Desinfektion',
    summary:
      'Wartung, Neubefüllung und Reparatur von Fahrzeug-Klimaanlagen für zuverlässige Kühlleistung im Sommer und klare Scheiben im Winter.',
    details: [
      'Absaugen, Evakuieren, Dichtheitsprüfung und exakte Befüllung des Kältemittels',
      'Kompressoröl-Ergänzung zum Schutz vor kostspieligen Kompressorschäden',
      'Austausch von Innenraum- und Aktivkohlefiltern sowie Verdampfer-Hygiene',
    ],
    interval: 'Empfohlen alle 2 Jahre',
    bayFocus: 'Klimaservice-Einheit',
    linkedMode: 'inspektion',
    linkedCamera: 'atelier',
    diagramType: 'diagnostics',
  },
  {
    id: 'reifen',
    index: '08.',
    title: 'Reifenservice & Auswuchten',
    shortSpec: 'Montage, Wuchten, RDKS & Wintertauglichkeit',
    summary:
      'Saisonale Radwechsel, Neureifenmontage und elektronisches Auswuchten – abgestimmt auf die anspruchsvollen Winter im Schwarzatal.',
    details: [
      'Schonende Montage von Stahl- und Leichtmetallrädern inklusive Ventilprüfung',
      'Präzises elektronisches Auswuchten gegen Lenkradvibrationen',
      'Prüfung von Profiltiefe, Luftdruck und Reifendruckkontrollsystemen (RDKS)',
    ],
    interval: 'Saisonal (Ostern & Oktober) oder bei Profilgrenze',
    bayFocus: 'Rad- & Wuchtstation',
    linkedMode: 'achsvermessung',
    linkedCamera: 'achse',
    diagramType: 'alignment',
  },
  {
    id: 'unfall',
    index: '09.',
    title: 'Unfallinstandsetzung',
    shortSpec: 'Karosserie, Struktur & fachgerechte Wiederherstellung',
    summary:
      'Sorgfältige Instandsetzung nach Parkremplern, Wildunfällen oder Kollisionen – damit Sicherheit, Spaltmaße und Fahrzeugwert stimmen.',
    details: [
      'Bestandsaufnahme verdeckter Schäden an Tragstruktur, Fahrwerk und Sensorik',
      'Fachgerechte Karosserie- und Teileinstandsetzung nach Herstellerstandard',
      'Abschließende Achsvermessung und Funktionskontrolle aller Sicherheitsbauteile',
    ],
    interval: 'Kurzfristige Begutachtung nach Schadensereignis',
    bayFocus: 'Karosserie & Richtplatz',
    linkedMode: 'explosion',
    linkedCamera: 'bremse',
    diagramType: 'brakes',
  },
  {
    id: 'autoglas',
    index: '10.',
    title: 'Autoglas & Scheibenservice',
    shortSpec: 'Steinschlag-Reparatur & Frontscheibenaustausch',
    summary:
      'Schnelle Hilfe bei Steinschlägen und Rissen – fachgerechte Reparatur oder passgenauer Scheibentausch in Erstausrüsterqualität.',
    details: [
      'Steinschlagreparatur außerhalb des direkten Sichtfelds, bevor Risse entstehen',
      'Austausch von Front-, Seiten- und Heckscheiben inklusive sauberer Verklebung',
      'Sorgfältiger Umgang mit Regensensoren, Heizdrähten und Scheibenrahmen',
    ],
    interval: 'Sofort bei Steinschlag – vor Temperaturschwankungen',
    bayFocus: 'Glas- & Montageplatz',
    linkedMode: 'inspektion',
    linkedCamera: 'atelier',
    diagramType: 'inspection',
  },
];

export const GOOGLE_HIGHLIGHTS = [
  {
    title: 'Zuverlässigkeit & Termintreue',
    description:
      'Verbindliche Absprachen, realistische Zeitfenster und Fahrzeuge, die wie vereinbart wieder fahrbereit auf dem Hof stehen.',
  },
  {
    title: 'Schnelle Hilfe, wenn es zählt',
    description:
      'Ob plötzlich auftretende Störung, Steinschlag oder Bremsenproblem vor der Fahrt: unkomplizierte Diagnose und pragmatische Lösungen.',
  },
  {
    title: 'Ehrliche Meisterberatung',
    description:
      'Klare Erklärung dessen, was wirklich notwendig ist – ohne unnötige Zusatzverkäufe und direkt im Gespräch mit der Werkstatt.',
  },
  {
    title: 'Präzise handwerkliche Ausführung',
    description:
      'Saubere Arbeit vom Ölservice bis zur 3D-Achsvermessung und Automatik-Getriebespülung für alle gängigen Fahrzeugmarken.',
  },
];

export interface LiveStatus {
  isOpen: boolean;
  label: string;
  sublabel: string;
}

/**
 * Computes current workshop open/closed state in German time (Europe/Berlin).
 * Mo-Fr: 08:00-17:00, Sa: 09:00-11:30, So: Geschlossen.
 */
export function getWorkshopLiveStatus(now: Date = new Date()): LiveStatus {
  try {
    const formatter = new Intl.DateTimeFormat('de-DE', {
      timeZone: 'Europe/Berlin',
      weekday: 'short',
      hour: '2-digit',
      minute: '2-digit',
      hour12: false,
    });
    const parts = formatter.formatToParts(now);
    const weekday = parts.find((p) => p.type === 'weekday')?.value ?? '';
    const hour = Number(parts.find((p) => p.type === 'hour')?.value ?? '0');
    const minute = Number(parts.find((p) => p.type === 'minute')?.value ?? '0');
    const totalMin = hour * 60 + minute;

    const isSun = weekday.startsWith('So');
    const isSat = weekday.startsWith('Sa');

    if (isSun) {
      return {
        isOpen: false,
        label: 'Derzeit geschlossen',
        sublabel: 'Montag wieder ab 08:00 Uhr geöffnet',
      };
    }

    if (isSat) {
      if (totalMin >= 9 * 60 && totalMin < 11 * 60 + 30) {
        return {
          isOpen: true,
          label: 'Heute geöffnet',
          sublabel: 'Samstag bis 11:30 Uhr erreichbar',
        };
      }
      return {
        isOpen: false,
        label: 'Derzeit geschlossen',
        sublabel: totalMin < 9 * 60 ? 'Samstag ab 09:00 Uhr geöffnet' : 'Montag ab 08:00 Uhr geöffnet',
      };
    }

    if (totalMin >= 8 * 60 && totalMin < 17 * 60) {
      return {
        isOpen: true,
        label: 'Jetzt geöffnet',
        sublabel: 'Werkstatt bis 17:00 Uhr besetzt',
      };
    }

    return {
      isOpen: false,
      label: 'Derzeit geschlossen',
      sublabel: totalMin < 8 * 60 ? 'Heute ab 08:00 Uhr geöffnet' : 'Nächster Werktag ab 08:00 Uhr',
    };
  } catch {
    return {
      isOpen: false,
      label: 'Mo–Fr 08:00–17:00 · Sa 09:00–11:30',
      sublabel: 'Telefonische Terminabsprache möglich',
    };
  }
}
