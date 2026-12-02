import type { Licence } from "./schema";

/**
 * The licence policy: which source licences the register accepts. An importer
 * whose source's licence is not listed here does not run (§8.1).
 *
 * Decided 2026-09-29 (§13): public domain, CC0 and CC BY. No share-alike source
 * (ODbL) before a Register decision admits one, which comes before any
 * OpenStreetMap-derived data.
 *
 * Swiss public bodies publish under terms of use rather than licences, because
 * raw data is mostly not protected by copyright there. The `LicenseRef-`
 * entries are those terms, each the equivalent of a class the decision admits.
 */
export const LICENCES = [
  { spdx: "CC0-1.0", requiresAttribution: false, shareAlike: false },
  { spdx: "PDDL-1.0", requiresAttribution: false, shareAlike: false },
  { spdx: "CC-BY-4.0", requiresAttribution: true, shareAlike: false },
  // Eurostat: "Reuse of statistical data, metadata, publications, and other dissemination
  // tools published on this website for commercial or non-commercial purposes is
  // authorised provided the source is acknowledged" (read 2026-11-10).
  // https://ec.europa.eu/eurostat/web/main/help/copyright-notice
  { spdx: "LicenseRef-eurostat-reuse", requiresAttribution: true, shareAlike: false },
  // Bank of Russia: "Все материалы сайта Банка России могут быть воспроизведены [...] без
  // каких-либо ограничений по объему и срокам публикации"; the one condition is a link to the
  // source ("ссылки на источник"). Read 2026-11-10. https://www.cbr.ru/about/
  { spdx: "LicenseRef-cbr-reuse", requiresAttribution: true, shareAlike: false },
  // Unicode's CLDR (country names in each language) and its permissive licence, which asks for the notice.
  // https://www.unicode.org/license.txt
  { spdx: "Unicode-3.0", requiresAttribution: true, shareAlike: false },
  // opendata.swiss "Open use" (terms_open): free use, citing the source recommended.
  // https://opendata.swiss/en/terms-of-use
  { spdx: "LicenseRef-opendata-swiss-open", requiresAttribution: false, shareAlike: false },
  // opendata.swiss "Open use. Must provide the source." (terms_by): CC BY's obligation.
  { spdx: "LicenseRef-opendata-swiss-by", requiresAttribution: true, shareAlike: false },
  // Swiss official acts, decisions and their official figures (tax tariffs, rates set
  // by a canton or commune) are not protected: Art. 5 URG, SR 231.1. Public domain.
  { spdx: "LicenseRef-ch-official-act", requiresAttribution: false, shareAlike: false },
  // Liechtenstein's laws and official acts are not protected either: URG Art. 5
  // (LR 231.1). The same class as the Swiss ones above, under its own name.
  { spdx: "LicenseRef-li-official-act", requiresAttribution: false, shareAlike: false },
  // Law a US legislature enacts is public domain under the government edicts doctrine:
  // Georgia v. Public.Resource.Org, Inc., 590 U.S. 255 (2020).
  { spdx: "LicenseRef-public-domain-edicts", requiresAttribution: false, shareAlike: false },
  // Estonian legislation and other legal acts are not protected: Autoriõiguse
  // seadus (Copyright Act) § 5 p 1. The same class as the Swiss and Liechtenstein ones.
  { spdx: "LicenseRef-ee-official-act", requiresAttribution: false, shareAlike: false },
  // Estonia's administrative units (EHAK): "the use of administrative and settlement units
  // data is not restricted, but the reference to the data source (i.e. Estonian Land Board)
  // and validity date must be made". CC BY's obligation, in the Land Board's own words.
  // https://geoportaal.maaamet.ee/eng/spatial-data/administrative-and-settlement-division-p312.html
  { spdx: "LicenseRef-ee-maaamet-by", requiresAttribution: true, shareAlike: false },
  // A work of the United States Government (its Census Bureau's codes and boundaries, the
  // IRS's revenue procedures) is not protected by copyright: 17 U.S.C. § 105. Public domain.
  { spdx: "LicenseRef-us-federal-work", requiresAttribution: false, shareAlike: false },
  // EUR-Lex content (the Official Journal and the consolidated texts): reuse is authorised,
  // for any purpose, provided the source is acknowledged ("© European Union,
  // https://eur-lex.europa.eu"), under Commission Decision 2011/833/EU of 12 December 2011 on
  // the reuse of Commission documents (OJ L 330, 14.12.2011, p. 39). CC BY's obligation.
  { spdx: "LicenseRef-eu-reuse-2011-833", requiresAttribution: true, shareAlike: false },
  // legislation.gov.uk: the Open Government Licence v3.0 (SPDX OGL-UK-3.0) lets the information be
  // copied, published, adapted and used commercially, provided the source is acknowledged with the
  // notice the licence gives. Not share-alike.
  // https://www.nationalarchives.gov.uk/doc/open-government-licence/version/3/
  { spdx: "OGL-UK-3.0", requiresAttribution: true, shareAlike: false },
  // German statutes, ordinances, official notices and other official works ("amtliche Werke")
  // are not protected by copyright: § 5 Urheberrechtsgesetz. The portal's own notice asks
  // only that the source be named; the same class as the Swiss, Liechtenstein and Estonian ones.
  { spdx: "LicenseRef-de-official-work", requiresAttribution: false, shareAlike: false },
  // South Ossetia's own acts and publications. No copyright or terms-of-use statement was found
  // on parliamentrso.org, presidentruo.org or rsogov.org (docs/research/2026-11-south-ossetia-sources.md,
  // §6), so this entry admits only what a source here states as fact (an administrative
  // structure, names, identifiers, official figures with their publisher). Admitting the full
  // text of acts is a Register decision still to be taken; no law-text source names this class yet.
  { spdx: "LicenseRef-so-official-facts", requiresAttribution: true, shareAlike: false },
  // Israel's government data portal (data.gov.il), where the Central Bureau of Statistics publishes
  // its locality file: the dataset's licence is "other-open", which the portal's own licence list
  // (api/3/action/license_list, read 2026-12-01) titles "אחר (פתוח)" (Other, open) and marks
  // `od_conformance: approved`. No further terms could be read: the portal's terms page answers
  // 404 and gov.il refuses automated readers. Attribution is kept, as for every official source.
  { spdx: "LicenseRef-il-datagov-other-open", requiresAttribution: true, shareAlike: false },
  // The President of South Ossetia's site: "Все материалы Официального сайта Президента Республики
  // Южная Осетия могут быть воспроизведены в любых средствах массовой информации, на серверах сети
  // Интернет или на любых иных носителях без каких-либо ограничений по объему и срокам публикации
  // … Единственным условием перепечатки и ретрансляции является ссылка на первоисточник."
  // Read 2026-11-10 through the site's REST API (page "Об использовании информации сайта",
  // modified 2022-01-03). CC BY's obligation, in the site's own words.
  { spdx: "LicenseRef-so-president-site-reuse", requiresAttribution: true, shareAlike: false },
  // South Ossetia's own laws and other official documents are not objects of copyright: Law of the
  // Republic "Об авторском праве и смежных правах" (adopted 12 December 2012, № 64), Art. 8: "Не
  // являются объектами авторского права: 1) официальные документы (законы, судебные решения, иные
  // тексты законодательного, административного и судебного характера), а также их официальные
  // переводы". Read 2026-11-10 at https://parliamentrso.org/node/3256. The same class as the Swiss,
  // Liechtenstein and Estonian ones.
  { spdx: "LicenseRef-so-official-act", requiresAttribution: false, shareAlike: false },
  // Russia: "Не являются объектами авторских прав: 1) официальные документы государственных органов
  // и органов местного самоуправления муниципальных образований, в том числе законы, другие
  // нормативные акты, судебные решения, иные материалы законодательного, административного и
  // судебного характера […], а также их официальные переводы" (Civil Code, Art. 1259(6)). Read
  // 2026-11-10 at https://www.consultant.ru/document/cons_doc_LAW_64629/be05678dc42ddc67aae5be9ba9beebd367fb9a3f/.
  { spdx: "LicenseRef-ru-official-act", requiresAttribution: false, shareAlike: false },
  // Ukraine: "Не охороняються авторським правом: [...] 3) акти органів державної влади, органів
  // місцевого самоврядування, офіційні документи політичного, законодавчого, адміністративного і
  // судового характеру (закони, укази, постанови, рішення, державні стандарти тощо), а також їх
  // проекти та офіційні переклади" (Law No. 2811-IX "On Copyright and Related Rights", Art. 8(1)(3)).
  // Read 2026-11-10 from WIPO Lex's copy: https://www.wipo.int/wipolex/en/legislation/details/23798
  { spdx: "LicenseRef-ua-official-act", requiresAttribution: false, shareAlike: false },
  // The Federal Tax Service of Russia's site: "Все материалы Интернет-сайта Федеральной налоговой
  // службы Российской Федерации, за исключением информации предоставляемой через Интернет - сервисы,
  // могут быть воспроизведены … на условиях ее свободного (бесплатного) использования. Обязательным
  // условием перепечатки и ретрансляции является ссылка на первоисточник". Read 2026-12-01.
  // https://www.nalog.gov.ru/rn77/copyright/
  { spdx: "LicenseRef-ru-fns-reuse", requiresAttribution: true, shareAlike: false },
  // Lithuania's administrative units as Statistics Lithuania's code lists state them. Its terms of
  // use could not be read (osp.stat.gov.lt answered 403 on 2026-12-01), so, like South Ossetia's
  // entry above, this admits only what the lists state as fact (the units, their names and codes),
  // attributed; a Register decision on Statistics Lithuania's own licence replaces it.
  { spdx: "LicenseRef-lt-official-facts", requiresAttribution: true, shareAlike: false },
  // The Republic of Korea's legal-dong code register: the public data portal's page for the same
  // list states its permitted use as "이용허락범위 제한 없음" (no restriction). Read 2026-12-01.
  // https://www.data.go.kr/data/15077871/openapi.do
  { spdx: "LicenseRef-kr-public-data-unrestricted", requiresAttribution: false, shareAlike: false },
  // Belgium's municipalities, arrondissements, provinces and regions as Statistics Belgium (Statbel)
  // nests them on be.STAT. Statbel's own terms of use could not be read (statbel.fgov.be answered
  // Solon's reader with a CAPTCHA on 2026-12-01), so, like Lithuania's entry above, this admits
  // only what is stated as fact (the units, their names, codes and nesting), attributed; a Register
  // decision on Statbel's licence replaces it.
  { spdx: "LicenseRef-be-official-facts", requiresAttribution: true, shareAlike: false },
  // Brazil's states and municipalities as IBGE's localities API lists them. IBGE's own terms of use
  // could not be read (www.ibge.gov.br and servicodados.ibge.gov.br/api/docs answered 403 on
  // 2026-12-01). Brazilian law leaves outside copyright "as informações de uso comum tais como
  // calendários, agendas, cadastros ou legendas" and "os nomes e títulos isolados" (Lei 9.610/1998,
  // Art. 8, V and VI, planalto.gov.br, read 2026-12-01), so, like Lithuania's entry above, this
  // admits only what the list states as fact (the units, their names and codes), attributed.
  { spdx: "LicenseRef-br-official-facts", requiresAttribution: true, shareAlike: false },
  // The Library of the National Congress of Chile's vector maps: "Las personas o instituciones
  // pueden usar libremente esta información, señalando como fuente a la Biblioteca del Congreso
  // Nacional de Chile" (www.bcn.cl/siit/mapas_vectoriales, read 2026-12-01). CC BY's obligation,
  // in BCN's own words.
  { spdx: "LicenseRef-cl-bcn-free-use", requiresAttribution: true, shareAlike: false },
  // The words of a country's law, wherever its own provision is not recorded yet. Laws are
  // published for everyone to be bound by them; the Berne Convention (Art. 2(4)) leaves official
  // texts to each country, and countries put them outside copyright. Decided by the owner on
  // 2026-11-10: a law's text is never held back for want of a recorded provision; where the plan
  // (data/law/plan.json) records one, it is cited instead of this entry.
  { spdx: "LicenseRef-official-law", requiresAttribution: false, shareAlike: false },
] satisfies readonly Licence[];
