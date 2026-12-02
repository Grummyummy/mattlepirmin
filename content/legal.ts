import type { Locale } from "@/lib/i18n/config";

/**
 * LEGAL PAGES — DRAFTS.
 *
 * Austrian sites need an Impressum (§ 5 ECG, § 25 MedienG) and a privacy notice (GDPR/DSGVO).
 * Everything in [brackets] must be filled in by Pirmin. The privacy text describes how THIS
 * codebase actually works (no analytics, no tracking cookies, self-hosted fonts, Vercel hosting)
 * — update it whenever that changes, and have it checked before launch. Not legal advice.
 *
 * While `draft` is true the pages are noindex and show a visible draft banner.
 */

export type LegalBlock = { heading: string; body: string[] };
export type LegalPage = { title: string; draftNote: string; blocks: LegalBlock[] };

export const legalDraft = true;

export const imprint: Record<Locale, LegalPage> = {
  de: {
    title: "Impressum",
    draftNote: "Entwurf — Angaben in [eckigen Klammern] sind Platzhalter und müssen ergänzt werden.",
    blocks: [
      {
        heading: "Medieninhaber & Herausgeber",
        body: ["Pirmin Mattle", "[Straße und Hausnummer]", "[PLZ Ort]", "[Land]"],
      },
      { heading: "Kontakt", body: ["E-Mail: [E-Mail-Adresse]"] },
      {
        heading: "Unternehmensgegenstand",
        body: ["[z. B. Persönliches Portfolio / Gestaltung digitaler Medien — bitte angeben]"],
      },
      {
        heading: "Grundlegende Richtung",
        body: ["Persönliches Portfolio mit Arbeiten und Experimenten aus Design, Technologie und visuellem Storytelling."],
      },
      {
        heading: "Haftung für Links",
        body: ["Für die Inhalte verlinkter externer Seiten sind ausschließlich deren Betreiber verantwortlich."],
      },
    ],
  },
  en: {
    title: "Imprint",
    draftNote: "Draft — details in [square brackets] are placeholders and must be completed.",
    blocks: [
      { heading: "Owner & publisher", body: ["Pirmin Mattle", "[Street and number]", "[Postcode City]", "[Country]"] },
      { heading: "Contact", body: ["Email: [email address]"] },
      { heading: "Purpose", body: ["[e.g. Personal portfolio / design of digital media — please specify]"] },
      {
        heading: "Editorial line",
        body: ["Personal portfolio presenting work and experiments in design, technology and visual storytelling."],
      },
      {
        heading: "External links",
        body: ["The operators of linked external sites are solely responsible for their content."],
      },
    ],
  },
};

export const privacy: Record<Locale, LegalPage> = {
  de: {
    title: "Datenschutz",
    draftNote: "Entwurf — vor Veröffentlichung prüfen und Platzhalter in [eckigen Klammern] ergänzen.",
    blocks: [
      { heading: "Verantwortlicher", body: ["Pirmin Mattle, [Anschrift], [E-Mail-Adresse]"] },
      {
        heading: "Hosting",
        body: [
          "Diese Website wird bei Vercel Inc. gehostet. Beim Aufruf verarbeitet der Hosting-Anbieter technisch notwendige Daten (z. B. IP-Adresse, Zeitpunkt, aufgerufene Seite, Browser) in Server-Logs, um die Seite auszuliefern und abzusichern.",
          "Rechtsgrundlage ist unser berechtigtes Interesse an einem sicheren und stabilen Betrieb (Art. 6 Abs. 1 lit. f DSGVO). [Details zu Speicherdauer und Datenübermittlung gemäß Vertrag mit Vercel ergänzen.]",
        ],
      },
      {
        heading: "Cookies & Speicher",
        body: [
          "Es werden keine Tracking- oder Analyse-Cookies verwendet.",
          "Wenn du die Sprache manuell wechselst, wird ein technisch notwendiges Cookie („NEXT_LOCALE“) gesetzt, das sich deine Sprachwahl für ein Jahr merkt.",
          "Wählst du hell oder dunkel, wird diese Einstellung im Speicher deines Browsers (localStorage, „pm-theme“) abgelegt. Für die Dauer einer Browser-Sitzung merkt sich die Seite außerdem (sessionStorage, „pm-loaded“), dass der Ladebildschirm bereits gezeigt wurde. Beides verlässt dein Gerät nicht.",
        ],
      },
      {
        heading: "Schriften",
        body: ["Alle Schriften werden von dieser Website selbst ausgeliefert. Es wird keine Verbindung zu Google Fonts oder anderen Schrift-Anbietern aufgebaut."],
      },
      {
        heading: "Kontakt per E-Mail",
        body: ["Wenn du per E-Mail Kontakt aufnimmst, werden deine Angaben nur zur Bearbeitung der Anfrage verwendet."],
      },
      {
        heading: "Deine Rechte",
        body: [
          "Du hast das Recht auf Auskunft, Berichtigung, Löschung, Einschränkung der Verarbeitung, Datenübertragbarkeit und Widerspruch. Beschwerden kannst du bei der Österreichischen Datenschutzbehörde einbringen.",
        ],
      },
    ],
  },
  en: {
    title: "Privacy",
    draftNote: "Draft — review before launch and complete the placeholders in [square brackets].",
    blocks: [
      { heading: "Controller", body: ["Pirmin Mattle, [address], [email address]"] },
      {
        heading: "Hosting",
        body: [
          "This website is hosted by Vercel Inc. When you visit, the host processes technically necessary data (e.g. IP address, time, requested page, browser) in server logs to deliver and secure the site.",
          "The legal basis is our legitimate interest in secure and stable operation (Art. 6(1)(f) GDPR). [Add retention and data transfer details according to the Vercel agreement.]",
        ],
      },
      {
        heading: "Cookies & storage",
        body: [
          "No tracking or analytics cookies are used.",
          "If you switch the language manually, a technically necessary cookie (“NEXT_LOCALE”) remembers your choice for one year.",
          "If you choose light or dark mode, that setting is kept in your browser’s storage (localStorage, “pm-theme”). For the length of a browser session the site also remembers (sessionStorage, “pm-loaded”) that the loading screen has already been shown. Neither leaves your device.",
        ],
      },
      {
        heading: "Fonts",
        body: ["All fonts are served by this website itself. No connection is made to Google Fonts or any other font provider."],
      },
      {
        heading: "Contact by email",
        body: ["If you contact us by email, your details are used only to handle your enquiry."],
      },
      {
        heading: "Your rights",
        body: [
          "You have the right to access, rectification, erasure, restriction of processing, data portability and objection. You may lodge a complaint with the Austrian Data Protection Authority.",
        ],
      },
    ],
  },
};
