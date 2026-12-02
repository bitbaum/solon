/**
 * Who runs the City of Amsterdam: the mayor, the aldermen (wethouders) and
 * their portfolios, the council and the districts. Names, parties and seats
 * from the government's register of organisations (organisaties.overheid.nl,
 * updated 21 November 2026); portfolios from the city's own newspaper
 * "Amsterdam | september 2026" (West edition, p. 6), the district boards
 * from the same page; read 2026-12-01. The city's own pages refused
 * automated readers that day.
 */
import type { PlaceAdministration } from "./zurich-city-administration";

export const AMSTERDAM_CITY_ADMINISTRATION: PlaceAdministration = {
  path: "netherlands/noord-holland/amsterdam",
  readOn: "2026-12-01",
  source: "https://assets.amsterdam.nl/publish/pages/1085528/west_web.pdf",
  departments: [
    {
      id: "burgemeester",
      name: "Burgemeester Femke Halsema",
      summary: {
        en: "The mayor",
        nl: "De burgemeester",
      },
      head: "GroenLinks",
      url: "https://organisaties.overheid.nl/26055535/Mw_drs_F_Halsema/",
      units: [],
    },
    {
      id: "wethouder-1",
      name: "Wethouder Zita Pels",
      summary: {
        en: "Housing (including the insulation drive), Housing construction, Asylum and reception, Masterplan Zuidoost",
        nl: "Volkshuisvesting (inclusief isolatieoffensief), Woningbouw, Asiel en opvang, Masterplan Zuidoost",
      },
      head: "1e locoburgemeester · PRO",
      url: "https://organisaties.overheid.nl/30597946/Mw_Z_Pels/",
      units: [],
    },
    {
      id: "wethouder-2",
      name: "Wethouder Sofyan Mbarki",
      summary: {
        en: "Work and Income, Income security, Knowledge institutions, Sport and Exercise, Community facilities, Shareholdings, Masterplan Nieuw-West",
        nl: "Werk en Inkomen, Bestaanszekerheid, Kennisinstellingen, Sport en Bewegen, Maatschappelijke Voorzieningen, Deelnemingen, Masterplan Nieuw-West",
      },
      head: "2e locoburgemeester · PRO",
      url: "https://organisaties.overheid.nl/28706199/Dhr_S_Mbarki/",
      units: [],
    },
    {
      id: "wethouder-3",
      name: "Wethouder Melanie van der Horst",
      summary: {
        en: "Economic Affairs, Public services, City-centre programme, Digital Affairs, Noord programme",
        nl: "Economische Zaken, Dienstverlening, Aanpak Binnenstad, Digitale Zaken, Aanpak Noord",
      },
      head: "3e locoburgemeester · D66",
      url: "https://organisaties.overheid.nl/28706175/Mw_M_van_der_Horst/",
      units: [],
    },
    {
      id: "wethouder-4",
      name: "Wethouder Alexander Scholtes",
      summary: {
        en: "Spatial planning, Stimulating construction, Land and Development, Care, Seniors (including housing for seniors)",
        nl: "Ruimtelijke ordening, Bouwstimulering, Grond en Ontwikkeling, Zorg, Senioren (inclusief seniorenhuisvesting)",
      },
      head: "4e locoburgemeester · D66",
      url: "https://organisaties.overheid.nl/29021542/Dhr_A_Scholtes/",
      units: [],
    },
    {
      id: "wethouder-5",
      name: "Wethouder Esmah Lahlah",
      summary: {
        en: "Education (including libraries), Youth care, Youth work, Prospects for young people",
        nl: "Onderwijs (inclusief bibliotheken), Jeugdzorg, Jongerenwerk, Jeugdperspectief",
      },
      head: "5e locoburgemeester · PRO",
      url: "https://organisaties.overheid.nl/30597978/Mw_A_Lahlah/",
      units: [],
    },
    {
      id: "wethouder-6",
      name: "Wethouder Hendrik Jan Biemond",
      summary: {
        en: "Finance, Arts and Culture, coordinator Personnel & Organisation (including operations) and Animal welfare",
        nl: "Financiën, Kunst en Cultuur, coördinator Personeel & Organisatie (inclusief bedrijfsvoering) en Dierenwelzijn",
      },
      head: "6e locoburgemeester · PRO",
      url: "https://organisaties.overheid.nl/30597962/Dhr_H_Biemond/",
      units: [],
    },
    {
      id: "wethouder-7",
      name: "Wethouder Elise Moeskops",
      summary: {
        en: "Mobility, Public space, Boating, Municipal real estate, Events",
        nl: "Mobiliteit, Openbare Ruimte, Varen, Gemeentelijk Vastgoed, Evenementen",
      },
      head: "7e locoburgemeester · D66",
      url: "https://organisaties.overheid.nl/30597954/Mw_E_Moeskops/",
      units: [],
    },
    {
      id: "wethouder-8",
      name: "Wethouder Araya Sumter",
      summary: {
        en: "Social justice (poverty & debt relief), Redress for parents in the childcare-benefits affair, Diversity and Inclusion, Inclusive organisation, coordination of unequal investment",
        nl: "Sociale rechtvaardigheid (armoede & schuldhulpverlening), herstel toeslagenouders, Diversiteit en Inclusie, Inclusieve Organisatie, coördinatie ongelijk investeren",
      },
      head: "8e locoburgemeester · PRO",
      url: "https://organisaties.overheid.nl/30597986/Mw_A_Sumter/",
      units: [],
    },
    {
      id: "wethouder-9",
      name: "Wethouder Lian Heinhuis",
      summary: {
        en: "Sustainability and Energy transition, Green space & outdoor play, Water, Heritage, Food strategy, Waste",
        nl: "Duurzaamheid en Energietransitie, Groen & buitenspelen, Water, Erfgoed, Voedselstrategie, Afval",
      },
      head: "9e locoburgemeester · PRO",
      url: "https://organisaties.overheid.nl/30597970/Mw_L_Heinhuis/",
      units: [],
    },
    {
      id: "gemeenteraad",
      name: "Gemeenteraad",
      summary: {
        en: "The city council: 45 seats, elected 2026-03-18",
        nl: "De gemeenteraad: 45 zetels, gekozen op 2026-03-18",
      },
      head: "PRO Amsterdam 17 · D66 8 · VVD 6 · Partij voor de Dieren 3 · BIJ1 2 · JA21 2 · DENK 2 · Volt 2 · CDA 1 · Forum voor Democratie 1 · SP 1",
      url: "https://organisaties.overheid.nl/25698/Gemeente_Amsterdam",
      units: [],
    },
    {
      id: "stadsdelen",
      name: "Stadsdelen",
      summary: {
        en: "The districts, each with a daily board the council appoints",
        nl: "De stadsdelen, elk met een dagelijks bestuur dat de gemeenteraad benoemt",
      },
      head: "Centrum: Amélie Strens (voorzitter), Nienke van Renssen; Noord: Yassmine el Ksaihi (voorzitter), Ester Fabriek, Talitha Koek; Oost: Emre Ünver (voorzitter), Zeeger Ernsting; West: Carolien de Heer (voorzitter), Daniëlle de Jager; Nieuw-West: Lotte Terwel (voorzitter), Loubna El Fahim, Nazmi Türkköl; Zuid: Thomas Hermans (voorzitter), Jelmer Peter; Zuidoost: Vincent de Kom (voorzitter), Rosamunde Dors, Tyas Bijholt; Stadsgebied Weesp: Esther Overweter (voorzitter), Gerben Hiemstra, Katinka Hilders-van de Wetering",
      url: "https://www.amsterdam.nl/stadsdelen/",
      units: [
        {
          name: "West",
          url: "https://www.amsterdam.nl/bestuurwest",
        },
      ],
    },
  ],
};
