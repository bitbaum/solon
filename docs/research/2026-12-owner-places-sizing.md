# The owner's place list, sized (December 2026)

On 2026-12-24 the owner named the places a person must be able to live in and use Solon. This is
the sizing note each layer needs before it is loaded (`ROADMAP.md`, `#law-scope`). Everything was
opened on 2026-12-24 unless it says otherwise. "Refuses" means the publisher answered Solon's
plain reader with a refusal; Solon does not work around one, it asks.

## Ready to read

| Place | Publisher and form | Size | Terms | Changing the law from outside |
|---|---|---|---|---|
| Tallinn | Riigi Teataja, by issuer; XML | 172 council and 644 government regulations | Not under copyright (Autoriõiguse seadus § 5) | 1% of residents aged 16+, never fewer than 5 (KOKS § 32) |
| Narva | the same | 154 and 77 | the same | the same |
| Uruguay | IMPO, `/bases/leyes/{n}-{year}?json=true`; JSON per article | about 11,000 laws by numbering; there is no list, so they are read by number | Licencia de Datos Abiertos, commercial use allowed, credit required; one request every 10 s | Constitution Art. 79: 25% of voters, referendum within a year or initiative; Art. 331: 10% for a constitutional reform |
| Ireland | electronic Irish Statute Book; XML and HTML, plus 588 revised Acts of the Law Reform Commission | about 4,047 Acts and 42,586 statutory instruments | CC BY 4.0 | No citizens' initiative; amendments start in the Dáil and go to a referendum (Arts 46 and 47) |
| Kazakhstan | Adilet, `old.adilet.zan.kz/{rus,kaz,eng}/docs/{id}`; HTML | not counted | to be read; robots.txt closes `/archive/` | Petitions at epetition.kz; a new Constitution in force since 1 July 2026 |
| Tskhinval | the city's Charter, tskhinval.ru; HTML | one act | none stated | Residents' proposals, Charter Art. 33 |
| Vladikavkaz | the city's Charter, vladikavkaz-osetia.ru; HTML | one act | none stated | Residents' initiative (Art. 18) and local referendum (Art. 14) |

## Needs a reader of its own

- **Argentina**: the Ministry of Justice's dataset lists 431,715 norms, 27,623 of them laws (CC BY 4.0);
  the texts are read from argentina.gob.ar, because InfoLEG's own server refuses. Laws and
  decree-laws first, about 30,000. Popular initiative: Ley 24.747, 1.5% of the roll in at least six
  districts.
- **City of Buenos Aires**: the official gazette, one page an act, no licence found. Initiative by
  1.5% of the roll (Constitution of the City, Art. 64).
- **Falkland Islands**: 882 instruments in force on legislation.gov.fk, readable for any past day.
  The Government's site allows only personal, non-commercial use: ask the Statute Law Commissioner
  first.
- **Liberland**: about a dozen instruments on GitHub (CC0). Its Constitution is a draft and what is
  in force is recorded on its blockchain, so each text must say which it is.

- **Andorra**: the official gazette (BOPA) is a scripted page whose terms allow reuse, with its date
  and terms kept. The consolidated texts (Portal jurídic, 2,435 items) reserve all rights and
  forbid commercial use: ask. A tenth of the electoral roll or three Comuns may propose a law
  (Constitution, Art. 58).
- **Monaco**: Légimonaco, HTML in French with dated versions; about 1,064 laws, 12,003 regulations and
  the codes. No terms were found on it, so they are confirmed first. Anyone may petition the
  authorities (Constitution, Art. 31). The Journal de Monaco itself allows private copies only.

## The Emirates and Singapore: permission first

| Place | What was found | What it takes |
|---|---|---|
| UAE, federal | 277 laws, 75 executive regulations and 616 decisions; the platform refuses readers (403) and reserves all rights; the Arabic prevails | written permission from the Cabinet's General Secretariat |
| Dubai | 459 acts on the Legislation Portal; personal or research use only, no republishing | written permission from the Supreme Legislation Committee |
| Abu Dhabi | the gazette as PDFs; no reproduction or storage in a retrieval system | written permission |
| Sharjah | the gazette as PDF and Word, answers a reader; terms not read | its terms read, then a reader |
| Ajman, Ras Al Khaimah, Umm Al Quwain, Fujairah | refused, did not answer, or no publication found | a contact in each government |
| DIFC | 27 laws as PDF and 4,536 court judgments and orders; no electronic storage without permission (the DFSA's rulebook the same) | written permission from the DIFC Authority, the Courts and the DFSA |
| ADGM | the rulebook refuses readers; its terms forbid automated reading | written permission |
| Singapore | reuse and automated reading allowed between 3 and 7 in the morning there, but the site refused the reader outside those hours | one honest try inside the window, else the Attorney-General's Chambers |

Someone who works in the DIFC and lives in Dubai is under several layers at once: the Constitution of
the UAE; federal criminal law, which applies in the zone while federal civil and commercial law does
not (Federal Law No. 8 of 2004, as the DIFC describes it); the Dubai law that establishes the zone;
the DIFC's own laws and the DFSA's rules; and, outside the zone, ordinary Dubai and federal law. Solon's
places hold one chain today, so a zone that sets part of the law above it aside is a design question
before it is a load.

## Refuses, or its terms do

- **Montevideo**: the departmental digest answers "Acceso Restringido", all rights reserved. Ask at
  info.normativa@imm.gub.uy.
- **Vladikavkaz's republic**: its laws are read from the federal portal's register, 1,087 of them, as
  scanned PDFs; the Parliament's own site did not answer.
- **Isle of Man, Guernsey, Cyprus, Argentina's Boletín Oficial**: refuse readers.
- **Bahamas**: non-commercial use only. **Bermuda, British Virgin Islands**: all rights reserved.

## Luxembourg's routes (its law is already held)

A public petition may be signed by anyone aged 15 or over with a national identification number;
5,500 signatures within 42 days give a public debate. Under the Constitution, 125 electors may
propose a law and 12,500 carry it to the Chamber (Art. 79). Communes are bound only to post their
regulations at the town hall, so there is no central source for them.

## Other jurisdictions for international business

Hong Kong is the easiest of all (weekly XML of every ordinance, commercial use allowed), then
Delaware (HTML by section). Jersey gives an API to those who ask. Cayman and Malta publish PDFs;
Gibraltar and Bermuda scripted pages. None is on the list yet; adding one is the owner's word.

## Read before writing a reader (2026-12-24)

[Legalize](https://github.com/legalize-dev/legalize-pipeline) (Python, MIT) turns official law into Markdown files in
Git, a commit for each reform. It has readers for Uruguay (IMPO), Ireland (Irish Statute Book), Andorra (BOPA) and
Argentina (InfoLEG), all on this list. Before writing one here, read theirs for the addresses, the paging and the
publisher's oddities, and read from the publisher ourselves: a figure or an article on Solon names the official page
and the day it was read. The method is otherwise the same: fetch what is new, cut it by program, keep every version.
Neither side uses a language model to load law.

Ask the publisher whether a file changed before downloading it (`If-Modified-Since`, a 304 has no body) wherever it
answers that: of 30 German acts sampled, one had changed within the week.
