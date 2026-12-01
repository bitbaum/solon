/**
 * The City of Amsterdam: what its residents most often need from the
 * authorities, in the order of the "Direct naar" list on the city's homepage.
 * On 2026-12-01 www.amsterdam.nl answered automated readers with a bot check
 * on every page but its homepages, so the facts are from the national rules
 * on rijksoverheid.nl and government.nl, the city's own regulations on
 * lokaleregelgeving.overheid.nl, kvk.nl and the city's open data (each
 * task's `source`); the amsterdam.nl links are the homepage's own links to
 * where each thing is done. Places inside the city show this list too.
 */
import type { PlaceTasks } from "./types";

export const AMSTERDAM_CITY: PlaceTasks = {
  path: "netherlands/noord-holland/amsterdam",
  readOn: "2026-12-01",
  tasks: [
    {
      id: "move-within-or-to-amsterdam",
      title: {
        en: "Report your move (to Amsterdam or within the city)",
        nl: "Verhuizing doorgeven",
      },
      office: "Gemeente Amsterdam",
      body: {
        en: "Report your new address to the municipality you are moving to: at the earliest 4 weeks before the move and at the latest 5 days after it; if you report later, the date you report counts as the moving date. If you move within the same municipality you can do it online. Have a valid ID (passport, driving licence, Dutch identity card or residence document) and proof of occupancy (rental contract, deed of purchase or a consent statement from the main occupant).",
        nl: "Doe dit uiterlijk 5 dagen nadat u bent verhuisd; het kan ook maximaal 4 weken voor de datum van verhuizing. Een verhuizing kunt u doorgeven per post, aan de balie of online. Neem mee: een geldig legitimatiebewijs (paspoort, rijbewijs, Nederlandse identiteitskaart of vreemdelingendocument) en een bewijs van bewoning (huurcontract, koopakte of toestemmingsverklaring van de hoofdbewoner).",
      },
      time: {
        en: "Between 4 weeks before and 5 days after the move. Municipalities may fine up to EUR 325 for important changes not reported in time.",
        nl: "Uiterlijk 5 dagen na de verhuizing, of maximaal 4 weken ervoor. Gemeenten mogen een boete geven van maximaal € 325 als u belangrijke aanpassingen niet op tijd doorgeeft.",
      },
      links: [
        {
          label: {
            en: "Report a move within Amsterdam",
            nl: "Verhuizing doorgeven",
          },
          url: "https://www.amsterdam.nl/burgerzaken/verhuizen-inschrijving-briefadres/verhuizing-binnen-amsterdam-doorgeven/",
        },
      ],
      source:
        "https://www.rijksoverheid.nl/vraag-en-antwoord/gemeenten/hoe-kan-ik-mijn-verhuizing-doorgeven-aan-de-gemeente",
    },
    {
      id: "register-from-abroad",
      title: {
        en: "Register in Amsterdam when moving from abroad (BRP, BSN)",
        nl: "Inschrijven in de BRP bij verhuizing vanuit het buitenland",
      },
      office: "Gemeente Amsterdam",
      body: {
        en: "If you will live in the Netherlands for more than 4 months, register as a resident in the Personal Records Database (BRP) with the municipality of your permanent address, within 5 days of arriving. A partner and children who came with you must come along. You receive a citizen service number (BSN) when you register; registering is free.",
        nl: "Komt u langer dan 4 maanden in Nederland wonen, dan moet u zich als ingezetene laten inschrijven in de Basisregistratie Personen (BRP), bij de gemeente op uw vaste woonadres. U moet zich binnen 5 dagen na uw aankomst in Nederland inschrijven; partner en kinderen die meekwamen moeten meekomen naar het gemeentehuis. Bij inschrijving krijgt u een burgerservicenummer (BSN).",
      },
      fee: {
        en: "Free",
        nl: "Inschrijven is gratis.",
      },
      time: {
        en: "Within 5 days of arrival (not required within 5 days while you are waiting for a residence permit).",
        nl: "Binnen 5 dagen na aankomst (wie op een verblijfsvergunning wacht hoeft zich niet binnen die 5 dagen in te schrijven).",
      },
      links: [
        {
          label: {
            en: "Moving from abroad (City of Amsterdam)",
            nl: "Verhuizen naar Amsterdam vanuit het buitenland",
          },
          url: "https://www.amsterdam.nl/en/civil-affairs/first-registration/",
        },
      ],
      source:
        "https://rijksoverheid.nl/wetten-en-regelingen/productbeschrijvingen/inschrijven-in-basisregistratie-personen-brp",
    },
    {
      id: "passport-id-card",
      title: {
        en: "Passport and ID card",
        nl: "Paspoort en identiteitskaart aanvragen",
      },
      office: "Gemeente Amsterdam",
      body: {
        en: "Apply to the municipality for a passport or Dutch identity card. Amsterdam's 2026 fee ordinance charges the national rate (rijkstarief) set in the Besluit paspoortgelden, which for 2026 is the national maximum. Urgent delivery and home delivery carry a surcharge.",
        nl: "U vraagt een paspoort of Nederlandse identiteitskaart aan bij de gemeente. Voor paspoort en identiteitskaart 'volgt' de Algemene legesverordening Amsterdam 2026 het 'rijkstarief' uit artikel 6 van het Besluit paspoortgelden. Bij een spoedlevering en voor thuisbezorgen geldt een toeslag.",
      },
      fee: {
        en: "2026: passport EUR 88.65 (18 and over), EUR 67.05 (under 18); identity card EUR 80.10 (18 and over), EUR 43.20 (under 18).",
        nl: "2026: paspoort € 88,65 (18 jaar of ouder), € 67,05 (jonger dan 18); identiteitskaart € 80,10 (18 jaar of ouder), € 43,20 (jonger dan 18).",
      },
      links: [
        {
          label: {
            en: "Passport, ID card and driving licence",
            nl: "Paspoort, ID-kaart en rijbewijs",
          },
          url: "https://www.amsterdam.nl/burgerzaken/paspoort-id-kaart-rijbewijs/",
        },
      ],
      source:
        "https://www.rijksoverheid.nl/onderwerpen/paspoort-en-identiteitskaart/vraag-en-antwoord/wat-zijn-de-kosten-van-paspoorten-en-identiteitskaarten",
    },
    {
      id: "parking-permit",
      title: {
        en: "Resident parking permit",
        nl: "Bewonersvergunning parkeren",
      },
      office: "Gemeente Amsterdam",
      body: {
        en: "A resident can apply for a permit for the permit area where they live if they are the holder (houder) of the vehicle and it meets the emission standard (not required in Weesp). The city sets 0, 1 or 2 permits per address; a private parking space counts as a permit. If no permit is available in your area, a first-permit application goes on that area's waiting list and permits are issued in order of the date and time of the complete application.",
        nl: "Een bewoner kan een bewonersvergunning aanvragen voor het vergunninggebied waar hij woont, als het motorvoertuig ten minste de emissiestandaard heeft en de bewoner houder is van het motorvoertuig. Het aantal vergunningen per woonadres wordt op nul, één of twee gesteld. Is in het vergunninggebied geen vergunning beschikbaar, dan wordt de aanvraag van een eerste vergunning voor bewoners op de wachtlijst geplaatst; de vergunning wordt verleend op volgorde van de plaats op de wachtlijst naar de datum en het tijdstip van de aanvraag.",
      },
      fee: {
        en: "Per six months, by area (version in force since 1 July 2026): first resident permit from EUR 18.47 (Nieuw-West-6) to EUR 338.70 (Centrum-1, -2, -3); second permit from EUR 45.16 (Weesp) to EUR 846.75. Weesp first permit EUR 28.22. Oost-1 to Oost-18, Centrum-4 and Haven: EUR 199.93 / EUR 499.81.",
        nl: "Per zes maanden, per gebied (geldend vanaf 1 juli 2026): eerste bewonersvergunning van € 18,47 (Nieuw-West-6) tot € 338,70 (Centrum-1, -2, -3); tweede of volgende vergunning van € 45,16 (stadsgebied Weesp) tot € 846,75. Stadsgebied Weesp eerste vergunning € 28,22. Oost-1 t/m Oost-18, Centrum-4 en Haven: € 199,93 / € 499,81.",
      },
      time: {
        en: "Waiting list where the area is full; no waiting time is stated.",
        nl: "Wachtlijst als het vergunninggebied vol is; er wordt geen wachttijd genoemd.",
      },
      links: [
        {
          label: {
            en: "Parking",
            nl: "Parkeren",
          },
          url: "https://www.amsterdam.nl/parkeren/",
        },
      ],
      source: "https://lokaleregelgeving.overheid.nl/CVDR732612",
    },
    {
      id: "bulky-waste",
      title: {
        en: "Bulky waste (grofvuil)",
        nl: "Grof afval",
      },
      office: "Gemeente Amsterdam",
      body: {
        en: "What applies depends on your address. Most homes have a fixed day: put bulky waste at the edge of the pavement or the fixed spot only in the set window (for example Monday from 21.00 to Tuesday 07.00), or take it to a Recyclepunt. In some areas it is collected by appointment only: make an appointment online or call 14 020.",
        nl: "Wat geldt hangt af van uw adres. Bij 'Grof afval vaste dag': breng uw grof afval naar een Recyclepunt of zet het buiten, aan de rand van de stoep of op de vaste plek, binnen de buitenzettijden van uw adres (bijvoorbeeld maandag vanaf 21.00 tot dinsdag 07.00 uur). Bij 'Grofvuil Route op afspraak': maak een afspraak of bel 14020, of breng het naar een Recyclepunt.",
      },
      links: [
        {
          label: {
            en: "Make an appointment for bulky waste",
            nl: "Maak een afspraak",
          },
          url: "https://formulieren.amsterdam.nl/TriplEforms/DirectRegelen/formulier/nl-NL/evAmsterdam/Grofafval.aspx",
        },
        {
          label: {
            en: "Recyclepunten map",
            nl: "Recyclepunten",
          },
          url: "https://kaart.amsterdam.nl/recyclepunten",
        },
      ],
      source:
        "https://api.data.amsterdam.nl/v1/afvalwijzer/afvalwijzer/?afvalwijzerFractieCode=GA&gebruiksdoelWoonfunctie=true",
    },
    {
      id: "waste-levy",
      title: {
        en: "Waste levy (afvalstoffenheffing)",
        nl: "Afvalstoffenheffing",
      },
      office: "Gemeente Amsterdam",
      body: {
        en: "The user (feitelijk gebruiker) of a home pays a yearly waste levy per property, by assessment, often on one combined tax bill. The rate depends on whether one person or more people use the property on 1 January (or when liability starts). Pay in two equal instalments, or in eight monthly instalments with direct debit.",
        nl: "De afvalstoffenheffing wordt geheven ter zake van het feitelijk gebruik van een perceel, per perceel per kalenderjaar, bij wege van aanslag; de aanslag kan op een combi-aanslagbiljet staan. Het tarief hangt af van of het perceel op 1 januari door één persoon of door meer personen wordt gebruikt. De aanslag wordt betaald in twee gelijke termijnen, of met automatische incasso in acht gelijke termijnen.",
      },
      fee: {
        en: "2026: EUR 352 (one person), EUR 469 (more people). 2027 (adopted): EUR 365 / EUR 486.",
        nl: "2026: € 352,- (één persoon), € 469,- (meer personen). 2027 (vastgesteld): € 365,- / € 486,-.",
      },
      links: [
        {
          label: {
            en: "Municipal taxes",
            nl: "Belastingen",
          },
          url: "https://www.amsterdam.nl/belastingen/",
        },
      ],
      source: "https://lokaleregelgeving.overheid.nl/CVDR747200",
    },
    {
      id: "municipal-taxes",
      title: {
        en: "Municipal taxes: OZB, sewer charge, payment",
        nl: "Gemeentelijke belastingen: OZB en rioolheffing",
      },
      office: "Gemeente Amsterdam",
      body: {
        en: "Owners of a home pay property tax (OZB) as a percentage of the WOZ value, and the owner's part of the sewer charge (rioolheffing) per property; there is no OZB below a value of EUR 11,344. Assessments can come on one combined bill and are paid in two equal instalments, or in eight monthly instalments by direct debit.",
        nl: "De eigenarenbelasting (OZB) is een percentage van de heffingsmaatstaf; geen belasting wordt geheven als de heffingsmaatstaf beneden € 11.344,- blijft. De rioolheffing kent een eigenarendeel en een gebruikersdeel. De aanslagen kunnen op een combi-aanslagbiljet worden verenigd en worden betaald in twee gelijke termijnen, of met een machtiging tot automatische incasso in acht gelijke termijnen.",
      },
      fee: {
        en: "2026: OZB for owners of homes 0.0527% of the WOZ value (2027: 0.0530%, value date 1 Jan 2026); sewer charge, owner's part, EUR 192.04 (2027: EUR 199.00). The user's sewer charge applies only above 300 m3 of water.",
        nl: "2026: OZB eigenaren woningen 0,0527% (2027: 0,0530%, waardepeildatum 1 januari 2026); rioolheffing eigenarendeel € 192,04 (2027: € 199,00). Het gebruikersdeel begint bij 301 m3.",
      },
      links: [
        {
          label: {
            en: "Municipal taxes",
            nl: "Belastingen",
          },
          url: "https://www.amsterdam.nl/belastingen/",
        },
      ],
      source: "https://lokaleregelgeving.overheid.nl/CVDR72876/20",
    },
    {
      id: "tax-remission",
      title: {
        en: "Remission of municipal taxes (kwijtschelding)",
        nl: "Kwijtschelding gemeentelijke belastingen",
      },
      office: "Gemeente Amsterdam",
      body: {
        en: "If you cannot pay, the city can waive the waste levy, owners' OZB, the owners' tax on moveable property (roerende ruimte), the users' sewer charge and users' mooring dues; no other levies. Amsterdam sets the cost of living at 100% of the social assistance norm (net state pension for pensioners) and lets you keep EUR 2,000 more in savings for a couple, 75% of that for a single person and 90% for a single parent.",
        nl: "De gemeente verleent kwijtschelding voor belastingaanslagen: afvalstoffenheffing; onroerende zaakbelasting eigenaren; roerende ruimte belasting eigenaren; rioolheffing gebruikers; precario liggeld gebruikers. De kosten van bestaan worden gesteld op 100 procent; het bedrag aan financiële middelen wordt verhoogd met € 2.000 voor de belastingschuldige en zijn echtgenoot, 75% daarvan voor een alleenstaande en 90% voor een alleenstaande ouder.",
      },
      links: [
        {
          label: {
            en: "Municipal taxes",
            nl: "Belastingen",
          },
          url: "https://www.amsterdam.nl/belastingen/",
        },
      ],
      source: "https://lokaleregelgeving.overheid.nl/CVDR757744",
    },
    {
      id: "holiday-rental",
      title: {
        en: "Holiday rental of your home (registration number, permit, 30 nights)",
        nl: "Vakantieverhuur: registratienummer, vergunning en melding",
      },
      office: "Gemeente Amsterdam",
      body: {
        en: "To offer your home to tourists you need a registration number, which must appear in every listing, and a holiday rental permit. You may rent for at most 30 nights per calendar year (the city can set 15 or 0 nights in designated areas), and must report each rental's nights electronically to the city in advance. The number, the report and the permit are applied for through the city's electronic form.",
        nl: "Het is verboden om een woonruimte voor toeristische verhuur aan te bieden zonder het registratienummer te vermelden bij iedere aanbieding, en om deze zonder vergunning in gebruik te geven voor vakantieverhuur. Het is verboden een woonruimte voor meer dan dertig nachten per kalenderjaar in gebruik te geven voor vakantieverhuur, of zonder voorafgaande elektronische melding van de nachten bij burgemeester en wethouders. Burgemeester en wethouders kunnen gebieden aanwijzen met een maximum van vijftien nachten of nul nachten.",
      },
      fee: {
        en: "Holiday rental permit 2026: EUR 76.00 per application.",
        nl: "Vergunning vakantieverhuur 2026: € 76,00 per aanvraag.",
      },
      time: {
        en: "Max. 30 nights per calendar year; report before each rental.",
        nl: "Maximaal dertig nachten per kalenderjaar; vooraf melden.",
      },
      links: [
        {
          label: {
            en: "The rules: Huisvestingsverordening Amsterdam 2024",
            nl: "De regels: Huisvestingsverordening Amsterdam 2024",
          },
          url: "https://lokaleregelgeving.overheid.nl/CVDR706038",
        },
      ],
      source: "https://lokaleregelgeving.overheid.nl/CVDR706038",
    },
    {
      id: "register-business-kvk",
      title: {
        en: "Register a business (KVK, not the city)",
        nl: "Bedrijf inschrijven bij KVK",
      },
      office: "Kamer van Koophandel (KVK)",
      body: {
        en: "If you start your own business, register it in the KVK Trade Register; you do not register separately with the Tax Administration, which happens automatically. For a sole proprietorship (eenmanszaak) you start online and then make an appointment at a KVK office. You can register no later than 1 week after starting, 1 week before starting, or earlier.",
        nl: "Start u een eigen bedrijf, dan moet u zich inschrijven in het Handelsregister van KVK. U hoeft zich niet apart in te schrijven bij de Belastingdienst; dat gebeurt automatisch. U kunt zich op 3 momenten inschrijven bij een KVK-kantoor: uiterlijk 1 week nadat u gestart bent, 1 week voordat u start, of eerder.",
      },
      fee: {
        en: "EUR 85.15 one-off registration fee (adjusted yearly for inflation; amount as stated on 2026-12-01). Invoiced by e-mail; cash payment is not possible.",
        nl: "Eenmalige inschrijfvergoeding van € 85,15 (wordt jaarlijks aangepast aan de inflatie; bedrag zoals vermeld op 1 december 2026). U ontvangt de factuur per e-mail; contant betalen kan niet.",
      },
      time: {
        en: "No later than 1 week after starting.",
        nl: "Uiterlijk 1 week nadat u gestart bent.",
      },
      links: [
        {
          label: {
            en: "Register a sole proprietorship and book an appointment",
            nl: "Inschrijven en afspraak maken eenmanszaak",
          },
          url: "https://www.kvk.nl/inschrijven/inschrijven-en-afspraak-maken-eenmanszaak/",
        },
      ],
      source: "https://ondernemersplein.kvk.nl/inschrijven-bij-kvk/",
    },
  ],
};
