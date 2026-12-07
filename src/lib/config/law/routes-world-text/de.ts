/**
 * The world routes (../routes-world.ts) and the places that took a local-say
 * route, in German: each route's words by its key, each example's by its
 * place and year. Machine-translated from the English fields on 2026-12-02 and
 * not yet read by a native speaker (AGENTS.md, "Language"); where a route's
 * provision is quoted in this language, its own terms were used. Every number
 * in the English is kept as written; the signature bar, window, sources and
 * links live on the route and are not repeated here. Generated once; edit
 * here, the file is the record.
 */
import type { LocalSayText, RouteText } from "../route-types";

export const ROUTES: Readonly<Record<string, RouteText>> = {
  "kp-bill": {
    name: "Der Obersten Volksversammlung vorgelegte Vorlagen (Gesetzentwürfe)",
    whoMaySign:
      "Der Vorsitzende der Kommission für Staatsangelegenheiten, die Kommission für Staatsangelegenheiten, das Präsidium der Obersten Volksversammlung, das Kabinett und die Ausschüsse der Obersten Volksversammlung; auch Abgeordnete können Vorlagen einbringen. Die Bürgerinnen und Bürger selbst haben dieses Recht nicht.",
    outcome:
      "Gesetze, Verordnungen und Beschlüsse der Obersten Volksversammlung sind angenommen, wenn mehr als die Hälfte der anwesenden Abgeordneten durch Handzeichen zustimmt (Art. 97). Zwischen den Tagungen berät und beschliesst das Präsidium neue Gesetzentwürfe und holt für wichtige Gesetze die Zustimmung der nächsten Tagung ein (Art. 116).",
  },
  "kp-constitution-amendment": {
    name: "Änderung der Verfassung durch die Oberste Volksversammlung",
    whoMaySign:
      "Die Abgeordneten der Obersten Volksversammlung stimmen ab; wer eine Änderung vorschlagen kann, nennt diese Quelle über die allgemeine Regel zu den Vorlagen an die Versammlung (Art. 95) hinaus nicht gesondert. Eine Volksabstimmung ist nicht vorgesehen. Die Bürgerinnen und Bürger selbst haben dieses Recht nicht.",
    outcome:
      "Die Verfassung wird mit Zustimmung von mehr als zwei Dritteln aller Abgeordneten der Obersten Volksversammlung geändert oder ergänzt.",
  },
  "kp-complaints-petitions": {
    name: "Beschwerden und Eingaben",
    whoMaySign: "Bürgerinnen und Bürger",
    outcome:
      "Der Staat untersucht und behandelt Beschwerden und Eingaben unparteiisch, wie es das Gesetz bestimmt. Zuständiges Organ, Verfahren und Frist nennt diese Quelle nicht.",
  },
  "cn-bill-npc": {
    name: "Gesetzentwurf an den Nationalen Volkskongress",
    whoMaySign: "gemeinsam handelnden Abgeordneten des NVK (oder einer Delegation)",
    alsoBy:
      "das Präsidium des NVK, den Ständigen Ausschuss des NVK, den Staatsrat, die Zentrale Militärkommission, die Nationale Aufsichtskommission, das Oberste Volksgericht, die Oberste Volksstaatsanwaltschaft und die Fachausschüsse des NVK",
    alsoRequired: ["die Bürgerinnen und Bürger selbst haben dieses Recht nicht"],
    outcome:
      "Gesetzentwurf einer Delegation oder von 30 oder mehr Abgeordneten: Das Präsidium entscheidet, ob er auf die Tagesordnung der Tagung gesetzt wird, oder überweist ihn zuerst dem zuständigen Fachausschuss zur Stellungnahme darüber. Gesetze werden von mehr als der Hälfte aller Abgeordneten angenommen (Verfassung Art. 64).",
  },
  "cn-bill-npcsc": {
    name: "Gesetzentwurf an den Ständigen Ausschuss des NVK",
    whoMaySign: "gemeinsam handelnden Mitgliedern des Ständigen Ausschusses des NVK",
    alsoBy:
      "die Vorsitzendenkonferenz, den Staatsrat, die Zentrale Militärkommission, die Nationale Aufsichtskommission, das Oberste Volksgericht, die Oberste Volksstaatsanwaltschaft und die Fachausschüsse des NVK",
    alsoRequired: ["die Bürgerinnen und Bürger selbst haben dieses Recht nicht"],
    outcome:
      "Über einen Gesetzentwurf von 10 oder mehr Mitgliedern entscheidet die Vorsitzendenkonferenz, ob er auf die Tagesordnung kommt (oder sie überweist ihn zuerst einem Fachausschuss); kommt er nicht auf die Tagesordnung, wird dies der Sitzung des Ständigen Ausschusses berichtet oder den Einbringenden erklärt.",
  },
  "cn-constitution-amendment": {
    name: "Änderung der Verfassung",
    whoMaySign: "Abgeordneten des Nationalen Volkskongresses",
    alsoBy: "den Ständigen Ausschuss des NVK",
    signatureBase: "allen Abgeordneten (mehr als ein Fünftel ist nötig)",
    alsoRequired: [
      "eine Volksabstimmung ist nicht vorgesehen",
      "die Bürgerinnen und Bürger selbst haben dieses Recht nicht",
    ],
    outcome:
      "Angenommen mit einer Mehrheit von mehr als zwei Dritteln aller Abgeordneten des Kongresses.",
  },
  "cn-criticism-complaint": {
    name: "Kritik, Vorschläge, Beschwerden, Anklagen und Anzeigen an Staatsorgane",
    whoMaySign: "Bürgerinnen und Bürger der Volksrepublik China",
    cannotChange:
      "Erfundene oder entstellte Tatsachen zum Zweck der Verleumdung oder falschen Beschuldigung sind verboten.",
    outcome:
      "Bei Beschwerden, Anklagen oder Anzeigen muss das betroffene Staatsorgan sie nach Klärung des Sachverhalts verantwortungsvoll behandeln; niemand darf sie unterdrücken oder Vergeltung üben. Eine Frist nennt diese Quelle nicht.",
  },
  "cn-review-suggestion": {
    name: "Schriftlicher Vorschlag an den Ständigen Ausschuss des NVK, eine Vorschrift auf ihre Vereinbarkeit mit Verfassung und Gesetzen zu prüfen",
    whoMaySign:
      "Andere als die in Abs. 1 genannten Staatsorgane, gesellschaftliche Organisationen, Unternehmen und öffentliche Einrichtungen sowie Bürgerinnen und Bürger (Abs. 2: 审查建议). Der Staatsrat, die ZMK, die Nationale Aufsichtskommission, das Oberste Volksgericht, die Oberste Volksstaatsanwaltschaft und die Ständigen Ausschüsse der Volkskongresse der Provinzen stellen stattdessen ein verbindliches Prüfungsersuchen (Abs. 1: 审查要求).",
    alsoRequired: ["Schriftlich eingereicht"],
    cannotChange:
      "Erfasst Verwaltungsvorschriften, lokale Vorschriften, Autonomievorschriften und Sondervorschriften; nationale Gesetze selbst sind nicht aufgeführt.",
    outcome:
      "Die Arbeitsorgane des Ständigen Ausschusses prüfen ihn und leiten ihn wo nötig an den zuständigen Fachausschuss weiter. Wird ein Widerspruch festgestellt, geht eine schriftliche Prüfungsstellungnahme an das erlassende Organ, das innert zwei Monaten erklären muss, ob es die Vorschrift ändert oder aufhebt; weigert es sich, geht ein Antrag auf Aufhebung an die Vorsitzendenkonferenz, damit der Ständige Ausschuss entscheidet (Art. 112). Die prüfenden Organe melden das Ergebnis der Bürgerin, dem Bürger oder der Organisation, die den Vorschlag gemacht hat, und können es veröffentlichen (Art. 113).",
  },
  "kr-bill": {
    name: "Einen Gesetzentwurf einbringen (Gesetzesinitiative)",
    whoMaySign:
      "Mitglieder der Nationalversammlung (ein Mitglied mit Zustimmung von mindestens 10 Mitgliedern) oder die Exekutive; die Bürgerinnen und Bürger selbst haben dieses Recht nicht",
    alsoRequired: [
      "Gesetz über die Nationalversammlung Art. 79(1): Ein Mitglied kann einen Gesetzentwurf nur 'mit Zustimmung von mindestens 10 Mitgliedern der Nationalversammlung' einbringen (KLRI-Englisch, Gesetz Nr. 16325 von 2019; ebenso im geltenden koreanischen Text, Kopie von nepla.ai, in Kraft 2026-10-02: '의원은 10명 이상의 찬성으로 의안을 발의할 수 있다')",
    ],
    outcome:
      "Ein von der Nationalversammlung verabschiedeter Gesetzentwurf geht an die Exekutive, und der Präsident verkündet ihn innert fünfzehn Tagen (Verfassung Art. 53(1)), sofern er ihn nicht zur erneuten Beratung zurückgibt.",
  },
  "kr-constitution-amendment": {
    name: "Die Verfassung ändern (mit obligatorischer Volksabstimmung)",
    whoMaySign:
      "Eine Mehrheit aller Mitglieder der Nationalversammlung oder der Präsident; die Bürgerinnen und Bürger selbst haben dieses Recht nicht",
    alsoRequired: [
      "Der Präsident macht den Vorschlag zwanzig Tage oder länger öffentlich bekannt (Art. 129)",
      "Die Nationalversammlung entscheidet innert sechzig Tagen nach der Bekanntmachung mit zwei Dritteln oder mehr aller Mitglieder (Art. 130(1))",
      "Volksabstimmung spätestens dreissig Tage nach der Annahme; angenommen mit mehr als der Hälfte der abgegebenen Stimmen bei einer Beteiligung von mehr als der Hälfte der Stimmberechtigten (Art. 130(2))",
    ],
    cannotChange:
      "Änderungen, die die Amtszeit des Präsidenten verlängern oder eine Wiederwahl erlauben, 'gelten nicht für den zur Zeit des Vorschlags amtierenden Präsidenten' (Art. 128(2))",
    outcome:
      'Erhalten die Änderungen die Zustimmung in der Volksabstimmung, "sind die Änderungen der Verfassung endgültig, und der Präsident verkündet sie unverzüglich" (Art. 130(3)).',
  },
  "kr-assembly-e-petition": {
    name: "Zustimmungspetition an die Nationalversammlung (E-Petition)",
    whoMaySign: "allen („dem Volk“, 국민), über das E-Petitionssystem der Nationalversammlung",
    alsoRequired: [
      "Stufe 1: mindestens 100 Unterstützende innert 30 Tagen nach der Registrierung, und der Parlamentspräsident befindet sie (innert 7 Tagen) nicht für unzulässig, bevor sie veröffentlicht wird (Regel Art. 2-2(2))",
      "Stufe 2: 50 000 Zustimmungen innert 30 Tagen nach der Veröffentlichung (Regel Art. 2-2(3), geändert 2021-12-09)",
      "Ausfallzeiten des E-Petitionssystems werden nicht in die Fristen eingerechnet (Regel Art. 2-2(4), eingefügt 2023-06-21)",
      "Nicht angenommen, wenn sie in ein Gerichtsverfahren eingreift, ein Staatsorgan verunglimpft oder Staatsgeheimnisse betrifft (Gesetz über die Nationalversammlung Art. 123(4))",
      "Hinweis zur Quelle: law.go.kr antwortete aus dieser Sitzung nicht; der koreanische Text der Regel wurde auf nepla.ai gelesen (privater juristischer Verlag; zeigt 국회규칙 제239호, in Kraft 2024-06-22). Der Text des Gesetzes über die Nationalversammlung wurde bei KLRI (Englisch, 2019) und auf nepla.ai (Koreanisch, in Kraft 2026-10-02) gelesen.",
    ],
    outcome:
      "Gilt als eingegangene Zustimmungspetition; der Parlamentspräsident überweist sie dem zuständigen Ausschuss (Gesetz Art. 124(1)), der innert 90 Tagen berichten muss (eine Verlängerung um bis zu 60 Tage; Art. 125(5)); beschliesst der Ausschuss, sie nicht dem Plenum vorzulegen, können 30 oder mehr Mitglieder innert 7 Tagen die Vorlage verlangen (Art. 125(8)); eine angenommene, für die Regierung geeignete Petition wird ihr überwiesen, und die Regierung 'erledigt die Petition ... und meldet das Ergebnis unverzüglich' (Art. 126).",
  },
  "kr-assembly-member-petition": {
    name: "Von einem Mitglied eingebrachte Petition an die Nationalversammlung",
    whoMaySign:
      "Jede Person, die eine Petition an die Nationalversammlung richten will, mit der Einführung durch ein Mitglied der Nationalversammlung",
    alsoRequired: [
      "Schriftliche Petition (Papier oder elektronisches Dokument) mit Wohnsitz und Namen der Petentin oder des Petenten, unterzeichnet (Gesetz Art. 123(2))",
      "Das einführende Mitglied legt eine unterzeichnete und gesiegelte Einführungsstellungnahme bei (Regel Art. 2(1))",
    ],
    outcome:
      "Überwiesen an den zuständigen Ausschuss; Bericht innert 90 Tagen; 30 Mitglieder können innert 7 Tagen die Vorlage ans Plenum erzwingen; angenommene Petitionen für die Regierung werden ihr überwiesen, und die Regierung muss sie erledigen und Bericht erstatten (Gesetz Art. 124-126).",
  },
  "kr-petition-agencies": {
    name: "Petition an eine beliebige Staatsbehörde, ein Gesetz, ein Dekret oder eine Verordnung zu erlassen, zu ändern oder aufzuheben",
    whoMaySign:
      "국민 (Bürgerinnen und Bürger); Verfassung Art. 26: 'Alle Bürger haben das Recht, sich schriftlich mit Petitionen an jede staatliche Behörde zu wenden'",
    alsoRequired: [
      "Eingereicht bei der zuständigen Behörde: Nationalversammlung, Gerichte, Verfassungsgericht, Nationale Wahlkommission, zentrale Verwaltungsbehörden, lokale Gebietskörperschaften und Stellen mit übertragener Verwaltungsbefugnis (Petitionsgesetz Art. 4)",
      "Bei einer Petition zu Gesetzen oder öffentlichen Einrichtungen kann die Petentin oder der Petent eine öffentliche Petition (공개청원) verlangen: Entscheid über die Veröffentlichung innert 15 Tagen, danach hört die Behörde die Öffentlichkeit 30 Tage lang an (Art. 11(2), 13)",
    ],
    outcome:
      "'Der Staat ist verpflichtet, alle solchen Petitionen zu prüfen' (Verfassung Art. 26(2)); die Behörde muss das Ergebnis innert 90 Tagen mitteilen, einmal um bis zu 60 Tage verlängerbar; die Ergebnisse öffentlicher Petitionen werden online veröffentlicht (Petitionsgesetz Art. 21).",
  },
  "kr-constitutional-complaint": {
    name: "Verfassungsbeschwerde gegen ein Gesetz oder einen Akt der öffentlichen Gewalt",
    whoMaySign:
      "Eine Person, deren verfassungsmässig garantierte Grundrechte durch die Ausübung oder Nichtausübung öffentlicher Gewalt verletzt werden; oder eine Partei, deren Antrag, ein Gesetz zur Verfassungsprüfung vorzulegen, vom Gericht abgewiesen wurde",
    alsoRequired: [
      "Beschwerde nach Art. 68(1): innert 90 Tagen, nachdem der Grund bekannt wurde, und innert 1 Jahr nach seinem Eintritt; nach einem anderen Rechtsbehelf innert 30 Tagen nach dessen endgültigem Entscheid (Verfassungsgerichtsgesetz Art. 69(1))",
      "Beschwerde nach Art. 68(2): innert 30 Tagen nach Mitteilung der Abweisung (Art. 69(2))",
      "Andere gesetzliche Rechtsbehelfe müssen zuerst ausgeschöpft sein (Art. 68(1))",
    ],
    outcome:
      "Das Verfassungsgericht entscheidet über die Beschwerde (Verfassung Art. 111(1) Ziff. 5: 'Verfassungsbeschwerde nach Massgabe des Gesetzes').",
  },
  "kr-legislative-notice-comment": {
    name: "Stellungnahme zu einem vorab angekündigten Regierungsentwurf (Gesetzgebungsankündigung)",
    whoMaySign: "Alle (누구든지)",
    alsoRequired: [
      "Die Ankündigungsfrist wird bei der Bekanntmachung festgelegt; ohne besondere Umstände mindestens 40 Tage (20 Tage für lokale Autonomievorschriften) (Verwaltungsverfahrensgesetz Art. 43)",
    ],
    outcome:
      "Die Behörde 'respektiert und behandelt' eingereichte Stellungnahmen, sofern kein besonderer Grund entgegensteht, und muss der einreichenden Person mitteilen, wie die Stellungnahme behandelt wurde (Art. 44(3)-(4)).",
  },
  "kr-local-ordinance-initiative": {
    name: "Einwohnerinitiative für eine lokale Verordnung",
    whoMaySign:
      "In der Gebietskörperschaft gemeldete Einwohnerinnen und Einwohner ab 18 Jahren (und dort gemeldete Ausländerinnen und Ausländer mit Daueraufenthalt nach 3 Jahren), ausser Personen ohne Wahlrecht nach dem Gesetz über die Wahl öffentlicher Amtsträger",
    alsoRequired: [
      "Unterschriften: mindestens die durch lokale Verordnung festgelegte Zahl, innerhalb einer Obergrenze von 1/200 (Seoul und Grossstädte/Provinzen mit 8 Millionen oder mehr), 1/150, 1/100, 1/70, 1/50 oder 1/20 (unter 50 000 Einwohnern) der Stimmberechtigten, je nach Bevölkerungsstufe (Art. 5(1))",
      "Frist: 6 Monate für Grossstädte und Provinzen, 3 Monate für Städte, Landkreise und Bezirke, ab der öffentlichen Bekanntmachung; Wahlperioden werden nicht eingerechnet (Art. 8(1))",
    ],
    cannotChange:
      "Angelegenheiten, die gegen Gesetze verstossen; lokale Steuern, Gebühren, Abgaben; Errichtung oder Änderung von Verwaltungsorganen; Widerstand gegen die Errichtung öffentlicher Einrichtungen (Art. 4)",
    outcome:
      "Der Gemeinderat muss innert 1 Jahr nach der Annahme über den Entwurf der Einwohner abstimmen (einmal um bis zu 1 Jahr verlängerbar); der Entwurf verfällt nicht mit dem Ende der Amtszeit des Rates (Art. 13).",
  },
  "jp-bill": {
    name: "Einen Gesetzentwurf einbringen (Gesetzesinitiative)",
    whoMaySign:
      "Das Kabinett (durch den Premierminister); Abgeordnete mit Unterstützung von 20 oder mehr Mitgliedern im Repräsentantenhaus oder 10 oder mehr im Haus der Räte (50+/20+ bei Gesetzentwürfen mit Haushaltsfolgen); Ausschüsse des Parlaments; die Bürgerinnen und Bürger selbst haben dieses Recht nicht",
    alsoRequired: [
      "Parlamentsgesetz Art. 56(1): Gesetzentwürfe von Abgeordneten brauchen 20 / 10 unterstützende Mitglieder (50 / 20, wenn der Entwurf einen Haushalt erfordert)",
      "Parlamentsgesetz Art. 50-2: ein Ausschuss kann Gesetzentwürfe zu Angelegenheiten seiner Zuständigkeit einbringen",
      "Kabinettsgesetz Art. 5: der Premierminister bringt als Vertreter des Kabinetts dessen Gesetzentwürfe ein",
    ],
    outcome:
      "Der Präsident der Kammer überweist den Entwurf dem zuständigen Ausschuss und nach dessen Prüfung dem Plenum (Parlamentsgesetz Art. 56(2)).",
  },
  "jp-constitution-amendment": {
    name: "Die Verfassung ändern (mit obligatorischer Volksabstimmung)",
    whoMaySign:
      "Vom Parlament eingeleitet; einen ursprünglichen Entwurf können Abgeordnete mit 100 oder mehr unterstützenden Mitgliedern (Repräsentantenhaus) oder 50 oder mehr (Haus der Räte) oder die Verfassungskommission einer Kammer einbringen; die Bürgerinnen und Bürger selbst haben dieses Recht nicht",
    alsoRequired: [
      "Zwei Drittel oder mehr aller Mitglieder jeder Kammer (Verfassung Art. 96(1))",
      "Ursprünglicher Entwurf: 100 / 50 unterstützende Mitglieder (Parlamentsgesetz Art. 68-2), nach zusammenhängenden Gegenständen getrennt (Art. 68-3); die Verfassungskommission kann Entwürfe einbringen (Art. 102-7)",
      "Volksabstimmung zwischen 60 und 180 Tagen nach der Einleitung durch das Parlament, an einem vom Parlament bestimmten Tag (Gesetz über das Verfahren zur Änderung der Verfassung Art. 2)",
      "Abstimmen dürfen japanische Staatsangehörige ab 18 Jahren (dasselbe Gesetz Art. 3); angenommen, wenn die Ja-Stimmen mehr als die Hälfte der gültigen Stimmen ausmachen (Art. 126)",
    ],
    outcome:
      "So ratifizierte Änderungen werden vom Kaiser im Namen des Volkes sofort verkündet (Art. 96(2)); der Premierminister muss unverzüglich die Schritte zur Verkündung einleiten (Abstimmungsgesetz Art. 126(2)).",
  },
  "jp-diet-petition": {
    name: "Petition an eine Kammer des Parlaments (durch ein Mitglied eingebracht)",
    whoMaySign:
      "Jede Person (Verfassung Art. 16); die Petition muss von einem Abgeordneten eingebracht werden (Parlamentsgesetz Art. 79)",
    alsoRequired: [
      "Einbringung durch ein Mitglied der angerufenen Kammer (Parlamentsgesetz Art. 79)",
      "Jede Kammer nimmt Petitionen gesondert entgegen (Art. 82)",
    ],
    outcome:
      "Jede Kammer entscheidet nach Prüfung im Ausschuss über die Petition; eine vom Ausschuss abgelehnte geht ans Plenum, wenn 20 oder mehr Mitglieder es verlangen (Parlamentsgesetz Art. 80). Angenommene Petitionen, die die Kammer für das Kabinett als geeignet ansieht, gehen an dieses, und das Kabinett muss jedes Jahr über ihre Behandlung berichten (Art. 81).",
  },
  "jp-petition-authorities": {
    name: "Petition an eine Behörde (Petitionsgesetz)",
    whoMaySign: "Jede Person ('何人も', Verfassung Art. 16)",
    alsoRequired: [
      "Schriftlich, mit Name und Adresse der Petentin oder des Petenten (Petitionsgesetz Art. 2)",
      "Eingereicht bei der zuständigen Behörde; beim Kabinett, wenn unklar (Art. 3)",
    ],
    outcome:
      "Eine dem Gesetz entsprechende Petition 'wird entgegengenommen und nach Treu und Glauben behandelt' (Art. 5); niemand darf wegen einer Petition benachteiligt werden (Art. 6).",
  },
  "jp-public-comment": {
    name: "Öffentliche Stellungnahme zu einem Entwurf einer Kabinetts- oder Ministerialverordnung",
    whoMaySign: "Die breite Öffentlichkeit ('広く一般')",
    alsoRequired: [
      "Frist für Stellungnahmen von mindestens 30 Tagen ab Veröffentlichung (Verwaltungsverfahrensgesetz Art. 39(3)), mit Ausnahmen etwa bei Dringlichkeit (Art. 39(4))",
    ],
    outcome:
      "Die Behörde muss den Entwurf und zugehörige Unterlagen vorab veröffentlichen und breit Stellungnahmen einholen, bevor sie die Verordnung erlässt (Art. 39(1)).",
  },
  "jp-local-ordinance-demand": {
    name: "Direktes Begehren um eine lokale Verordnung",
    whoMaySign:
      "Personen, die für das lokale Parlament und das Oberhaupt wahlberechtigt sind (選挙権を有する者)",
    signatureBase: "den in der Gebietskörperschaft Wahlberechtigten (ein Fünfzigstel)",
    alsoRequired: [
      "Frist für die Unterschriftensammlung: nicht in Art. 74 des Gesetzes über die lokale Selbstverwaltung geregelt (einer Kabinettsverordnung überlassen, '政令で定めるところにより')",
      "Keine Unterschriftensammlung während bestimmter Wahlperioden (Art. 74(7))",
    ],
    cannotChange:
      "Verordnungen über die Festsetzung und Erhebung lokaler Steuern sowie über Abgaben, Benutzungsgebühren und Gebühren (Art. 74(1))",
    outcome:
      "Das Oberhaupt veröffentlicht sofort den wesentlichen Inhalt, beruft das Parlament innert 20 Tagen nach Eingang ein, legt das Begehren mit einer Stellungnahme vor und gibt das Ergebnis bekannt; das Parlament muss der Vertretung Gelegenheit zur Stellungnahme geben (Art. 74(2)-(4)).",
  },
  "sg-bill": {
    name: "Einen Gesetzentwurf einbringen (Gesetzesinitiative)",
    whoMaySign:
      "Jedes Mitglied des Parlaments; die Bürgerinnen und Bürger selbst haben dieses Recht nicht",
    alsoRequired: [
      "Finanzvorlagen (Steuern, Kreditaufnahme, Consolidated Fund) nur auf Empfehlung des Präsidenten, die ein Minister bekundet (Art. 59(2))",
    ],
    outcome:
      "Beraten und erledigt nach der Geschäftsordnung des Parlaments (Art. 59(1)); ein Gesetzentwurf wird mit der Zustimmung des Präsidenten zum Gesetz (Art. 58).",
  },
  "sg-constitution-amendment": {
    name: "Die Verfassung ändern",
    whoMaySign:
      "Mitglieder des Parlaments (durch Gesetzentwurf); die Bürgerinnen und Bürger selbst haben dieses Recht nicht",
    alsoRequired: [
      "Zwei Drittel aller gewählten Mitglieder in zweiter und dritter Lesung (Art. 5(2))",
      "Teil III (Souveränität, Kontrolle über Polizei und Streitkräfte) kann nur mit zwei Dritteln der in einer nationalen Volksabstimmung abgegebenen Stimmen geändert werden (Art. 8) – siehe sg-referendum-sovereignty",
    ],
    outcome: "Änderung durch ein von der Legislative erlassenes Gesetz (Art. 5(1)).",
  },
  "sg-referendum-sovereignty": {
    name: "Obligatorische Volksabstimmung über Souveränität und Streitkräfte (Teil III)",
    whoMaySign:
      "Ausgelöst durch einen Gesetzentwurf des Parlaments oder die vorgeschlagene Preisgabe/Aufgabe; abstimmen dürfen die nach dem Parliamentary Elections Act 1954 eingetragenen Wählerinnen und Wähler; die Bürgerinnen und Bürger können sie nicht verlangen",
    outcome:
      "Keine Preisgabe der Souveränität, keine Aufgabe der Kontrolle über Polizei oder Streitkräfte und keine Änderung von Teil III, es sei denn mit mindestens zwei Dritteln der in einer nationalen Volksabstimmung abgegebenen Stimmen (Art. 6, 8).",
  },
  "sg-public-petition": {
    name: "Öffentliche Petition an das Parlament (von einem Mitglied vorgelegt)",
    whoMaySign:
      "Jede Person oder Körperschaft, unterzeichnet von mindestens einer Person; vorgelegt von einem Mitglied, das nicht unterzeichnet hat",
    alsoRequired: [
      "Vorgelegt von einem Mitglied, das Namen und Unterschrift am Anfang anbringt und nicht Unterzeichner ist (SO 18(1), (4))",
      "Vom Clerk als ordnungsgemäss bestätigt: beginnt mit 'To the Honourable the Members of Parliament, Singapore, in meeting assembled', endet mit einem Antrag, Original gedruckt/maschinengeschrieben, handschriftliche Unterschriften mit Adressen, auf Englisch, in respektvoller Sprache (SO 18(5))",
      "Gelesene Fassung: Geschäftsordnung, Nachdruck 2017 (in der Fassung vom 8. Mai 2017) auf parliament.gov.sg",
    ],
    outcome:
      "Die Petition wird auf den Tisch des Hauses gelegt und gilt als an den Ausschuss für öffentliche Petitionen (Parlamentspräsident und sieben Mitglieder) überwiesen, der Petitionen prüft, einordnet, zusammenfasst und dem Parlament berichtet; eine Petition zu einem im Parlament hängigen Antrag oder Gesetzentwurf kann mit diesem behandelt werden (SO 18(3), (6); SO 100(6)).",
  },
  "by-bill-initiative": {
    name: "Gesetzesinitiative der Bürgerinnen und Bürger (und wer sonst einen Gesetzentwurf einbringen kann)",
    whoMaySign: "stimmberechtigten Bürgerinnen und Bürgern",
    alsoBy:
      "den Präsidenten, die Allbelarussische Volksversammlung, Abgeordnete des Repräsentantenhauses, den Rat der Republik und die Regierung",
    alsoRequired: [
      "Gesetzentwürfe, die staatliche Mittel verringern oder Ausgaben schaffen oder erhöhen können, werden nur mit einer Stellungnahme der Regierung eingebracht",
      "Frist für die Unterschriftensammlung: in der Verfassung nicht geregelt",
    ],
    outcome:
      "Die Initiative wird im Repräsentantenhaus ausgeübt (der Gesetzentwurf wird dort eingebracht).",
  },
  "by-referendum-demand": {
    name: "Vorschlag der Bürgerinnen und Bürger für ein republikweites Referendum",
    whoMaySign: "stimmberechtigten Bürgerinnen und Bürgern",
    alsoBy:
      "den Präsidenten, aus eigener Initiative oder auf Vorschlag der Allbelarussischen Volksversammlung oder beider Kammern des Parlaments",
    alsoRequired: [
      "Mindestens 30 000 Unterschriften aus jedem Gebiet und aus der Stadt Minsk",
      "Die zur Abstimmung gestellten Fragen werden auf ihre Vereinbarkeit mit der Verfassung geprüft",
      "Frist für die Unterschriftensammlung: in der Verfassung nicht geregelt",
    ],
    outcome:
      "Nachdem ihm der Vorschlag der Bürgerinnen und Bürger gesetzmässig vorgelegt wurde, setzt der Präsident das republikweite Referendum an; es findet spätestens drei Monate nach dem Tag des Präsidialdekrets statt; die angenommenen Beschlüsse unterzeichnet der Präsident.",
  },
  "by-constitution-amendment": {
    name: "Initiative zur Änderung der Verfassung (die Bürgerinnen und Bürger können sie ergreifen)",
    whoMaySign: "stimmberechtigten Bürgerinnen und Bürgern der Republik Belarus",
    alsoBy:
      "den Präsidenten, die Allbelarussische Volksversammlung oder ein Drittel der gesetzlichen Mitglieder jeder Kammer des Parlaments",
    alsoRequired: [
      "Zwei Beratungen und Annahmen durch das Parlament im Abstand von mindestens drei Monaten (Art. 139)",
      "Angenommen mit mindestens zwei Dritteln der gesetzlichen Mitglieder jeder Kammer (Art. 140); oder durch Referendum: mehr als die Hälfte der Abstimmenden bei einer Beteiligung von mehr als der Hälfte der eingetragenen Stimmberechtigten",
      "Keine Änderung durch das Parlament während eines Ausnahme- oder Kriegszustands oder in den letzten sechs Monaten der Amtszeit des Repräsentantenhauses",
      "Frist für die Unterschriftensammlung: in der Verfassung nicht geregelt",
    ],
    cannotChange:
      "Die Abschnitte I, II, IV und VIII können nur durch Referendum geändert werden (Art. 140).",
    outcome:
      "Die Kammern des Parlaments beraten über die Änderung der Verfassung; Änderungen treten zehn Tage nach der amtlichen Veröffentlichung in Kraft, sofern nichts anderes bestimmt ist (Art. 141).",
  },
  "by-appeal-proposal": {
    name: "Eingabe oder Vorschlag an staatliche Stellen (auch zur Verbesserung der rechtlichen Regelung)",
    whoMaySign:
      "Alle (Verfassung Art. 40); nach dem Gesetz über Eingaben Bürgerinnen und Bürger und juristische Personen von Belarus sowie Ausländerinnen, Ausländer und Staatenlose in Belarus gleichberechtigt, sofern nichts anderes bestimmt ist",
    alsoRequired: [
      "Schriftlich, elektronisch (über das staatliche System für Eingaben) oder mündlich in einer persönlichen Sprechstunde",
      "Einzeln oder gemeinsam",
    ],
    outcome:
      "Staatliche Stellen und Amtsträger müssen die Eingabe prüfen und innert der gesetzlichen Frist in der Sache antworten; eine Ablehnung ist schriftlich zu begründen. Schriftliche Eingaben werden innert fünfzehn Tagen geprüft, oder innert eines Monats, wenn weitere Abklärungen nötig sind, sofern Gesetzgebungsakte keine andere Frist bestimmen (Gesetz Nr. 300-Z, Art. 17(3)). Ein 'Vorschlag' ist definiert als Empfehlung unter anderem zur Verbesserung der rechtlichen Regelung (Art. 1).",
  },
  "by-constitutional-complaint": {
    name: "Beschwerde von Bürgerinnen und Bürgern beim Verfassungsgericht gegen ein in ihrem Fall angewandtes Gesetz",
    whoMaySign:
      "Bürgerinnen und Bürger, deren verfassungsmässige Rechte und Freiheiten verletzt wurden (die Quelle sagt 'Beschwerden von Bürgern')",
    alsoRequired: [
      "Alle anderen Mittel des gerichtlichen Rechtsschutzes müssen ausgeschöpft sein",
      "Geprüft wird nur die Verfassungsmässigkeit der im konkreten Fall angewandten Gesetze",
      "Verfahren durch Gesetz geregelt (hier nicht geöffnet)",
    ],
    outcome:
      "Das Verfassungsgericht entscheidet über die Verfassungsmässigkeit des angewandten Gesetzes; seine Entscheidungen sind endgültig und nicht anfechtbar.",
  },
  "de-bill-initiative": {
    name: "Wer einen Bundesgesetzentwurf einbringen kann (die Bürgerinnen und Bürger selbst haben dieses Recht nicht)",
    whoMaySign:
      "Die Bundesregierung, Mitglieder aus der Mitte des Bundestages oder der Bundesrat; die Bürgerinnen und Bürger selbst haben dieses Recht nicht – Art. 76 Abs. 1 gibt es nur diesen Organen, es gibt also keine Volksinitiative für Bundesgesetze; die einzige Volksinitiative im Grundgesetz betrifft die Neugliederung des Bundesgebiets (Art. 29 Abs. 4, siehe de-laender-reorganisation-initiative)",
    outcome:
      "Gesetzesvorlagen werden beim Bundestag eingebracht; über Vorlagen des Bundesrates hat der Bundestag in angemessener Frist zu beraten und Beschluss zu fassen (Art. 76 Abs. 3).",
  },
  "de-constitution-amendment": {
    name: "Änderung des Grundgesetzes",
    whoMaySign:
      "Als Gesetzentwurf von den in Art. 76 Abs. 1 genannten Organen vorgeschlagen; eine Volksabstimmung ist nicht vorgesehen",
    alsoRequired: [
      "Ein Gesetz, das den Wortlaut des Grundgesetzes ausdrücklich ändert oder ergänzt",
      "Zustimmung von zwei Dritteln der Mitglieder des Bundestages und zwei Dritteln der Stimmen des Bundesrates",
    ],
    cannotChange:
      "Die Gliederung des Bundes in Länder, die grundsätzliche Mitwirkung der Länder bei der Gesetzgebung und die in den Artikeln 1 und 20 niedergelegten Grundsätze (Art. 79 Abs. 3).",
    outcome: "Das Grundgesetz wird durch das ändernde Gesetz geändert.",
  },
  "de-petition": {
    name: "Petition an den Bundestag oder die zuständigen Stellen",
    whoMaySign: "Jedermann, einzeln oder in Gemeinschaft mit anderen",
    alsoRequired: [
      "Schriftlich (Art. 17); an den Bundestag über das Webformular auf epetitionen.bundestag.de oder per Post",
      "Der Petitionsausschuss des Bundestages behandelt Angelegenheiten in Bundeszuständigkeit (Bundesgesetzgebung, Bundesbehörden)",
    ],
    outcome:
      "Der Petitionsausschuss des Bundestages behandelt die an den Bundestag gerichteten Bitten und Beschwerden (Art. 45c).",
  },
  "de-public-petition": {
    name: "Öffentliche E-Petition an den Bundestag (30 000 Mitzeichnungen für eine öffentliche Anhörung)",
    whoMaySign: "jedermann, online mit einer gültigen E-Mail-Adresse oder per Post",
    alsoRequired: [
      "Muss ein Anliegen von allgemeinem Interesse im Zuständigkeitsbereich des Ausschusses betreffen und vor der Veröffentlichung die Zulassungsprüfung des Ausschusses bestehen",
      "Mit der Veröffentlichung beginnt die sechswöchige Mitzeichnungsfrist",
      "Kein Rechtsanspruch darauf, dass eine Petition als öffentliche Petition zugelassen wird",
    ],
    outcome:
      "Erreicht die Petition innerhalb der Mitzeichnungsfrist das Quorum von 30 000 Unterstützungen, wird die Petentin bzw. der Petent regelmässig in öffentlicher Ausschusssitzung angehört (Verfahrensgrundsätze 8.4.4); alle Petitionen werden unabhängig von der Zahl der Unterschriften nach den Verfahrensgrundsätzen des Ausschusses geprüft, und das Ergebnis wird online bekanntgegeben.",
  },
  "de-constitutional-complaint": {
    name: "Verfassungsbeschwerde beim Bundesverfassungsgericht (auch gegen ein Gesetz)",
    whoMaySign:
      "Jedermann, der behauptet, durch die öffentliche Gewalt in einem seiner Grundrechte oder in einem seiner in Art. 20 Abs. 4, 33, 38, 101, 103 oder 104 enthaltenen Rechte verletzt zu sein",
    alsoRequired: [
      "Ist der Rechtsweg zulässig, muss er zuerst erschöpft werden (§ 90 Abs. 2 BVerfGG), es sei denn, das Gericht entscheidet bei allgemeiner Bedeutung sofort",
      "Ein Monat ab der angegriffenen Entscheidung; gegen ein Gesetz oder einen Hoheitsakt, gegen den kein Rechtsweg offensteht: binnen eines Jahres seit dem Inkrafttreten (§ 93 Abs. 1, 3 BVerfGG)",
    ],
    outcome:
      "Das Bundesverfassungsgericht entscheidet; seine Entscheidungen binden die Verfassungsorgane des Bundes und der Länder sowie alle Gerichte und Behörden (Art. 94 Abs. 4).",
  },
  "de-laender-reorganisation-initiative": {
    name: "Volksbegehren zur einheitlichen Landeszugehörigkeit eines Gebiets",
    whoMaySign:
      "den zum Bundestag Wahlberechtigten in einem zusammenhängenden, abgegrenzten Siedlungs- und Wirtschaftsraum, dessen Teile in mehreren Ländern liegen und der mindestens eine Million Einwohner hat",
    signatureBase: "den in diesem Raum zum Bundestag Wahlberechtigten",
    alsoRequired: [
      "Nur zur Frage einer einheitlichen Landeszugehörigkeit dieses Raums",
      "Das Nähere regelt ein Bundesgesetz, das die Wiederholung eines Volksbegehrens innerhalb von fünf Jahren ausschliessen kann (Art. 29 Abs. 6)",
      "Frist für die Unterschriftensammlung: im Grundgesetz nicht geregelt",
    ],
    outcome:
      "Innerhalb von zwei Jahren ist durch Bundesgesetz entweder zu bestimmen, ob die Landeszugehörigkeit gemäss Art. 29 Abs. 2 geändert wird, oder dass in den betroffenen Ländern eine Volksbefragung stattfindet.",
  },
  "il-bill-initiative": {
    name: "Wer der Knesset einen Gesetzentwurf vorlegen kann (die Bürgerinnen und Bürger selbst haben dieses Recht nicht)",
    whoMaySign:
      "Ein Mitglied der Knesset, das weder Minister noch Vizeminister ist (Abgeordnetenentwurf), die Regierung (Regierungsentwurf) oder, zu den Themen von Regel 80, ein Knesset-Ausschuss; die Bürgerinnen und Bürger selbst haben dieses Recht nicht",
    alsoRequired: [
      "Ein Abgeordnetenentwurf braucht die Zustimmung des Knesset-Präsidiums und hat vor den drei Lesungen eine Vorberatung",
      "Ausschussentwürfe nur vom Hausausschuss, vom Ausschuss für Verfassung, Recht und Justiz und vom Staatskontrollausschuss, zu Grundgesetzen, der Knesset, ihren Mitgliedern, Wahlen, Parteien, Parteienfinanzierung und dem Staatskontrolleur",
    ],
    outcome:
      "Ein Gesetzentwurf wird in drei Lesungen beraten (ein Abgeordnetenentwurf zusätzlich in einer Vorberatung); ein Gesetz wird in der dritten Lesung angenommen; eingebrachte Entwürfe werden auf der Website der Knesset veröffentlicht.",
  },
  "il-basic-law-amendment": {
    name: "Ein Grundgesetz erlassen oder ändern (verankerte Bestimmungen)",
    whoMaySign:
      "Dieselben Initianten wie bei jedem Gesetzentwurf (Regel 74(b)); Grundgesetze durchlaufen dieselben drei Lesungen (Regel 74(a))",
    alsoRequired: [
      "Keine allgemeine Änderungsklausel; die Verankerung ist Bestimmung für Bestimmung festgelegt",
      "Grundgesetz: Die Knesset Art. 4 (Wahlsystem) und Art. 34 (Auflösung): Mehrheit der Knesset-Mitglieder",
      "Grundgesetz: Die Knesset Art. 9a(a), 44, 45: Mehrheit von achtzig Mitgliedern; nach Art. 46 ist die besondere Mehrheit in erster, zweiter und dritter Lesung erforderlich",
      "Grundgesetz: Berufsfreiheit Art. 7: nur durch ein Grundgesetz, das mit der Mehrheit der Knesset-Mitglieder angenommen wurde",
    ],
    outcome:
      "Das Grundgesetz wird durch ein Gesetz geändert, das in dritter Lesung mit der Mehrheit angenommen wird, die die verankerte Bestimmung verlangt.",
  },
  "il-public-petition-knesset": {
    name: "Petition aus der Öffentlichkeit an die Knesset",
    whoMaySign: "Die Öffentlichkeit (der Begriff der Quelle)",
    alsoRequired: ["Schwelle, Form und Frist: in Regel 100 nicht geregelt"],
    outcome:
      "Der Hausausschuss leitet Petitionen, die die Öffentlichkeit der Knesset vorlegt, an den Knesset-Präsidenten oder an die zuständigen Ausschüsse weiter.",
  },
  "il-hcj-petition": {
    name: "Petition an den Obersten Gerichtshof als High Court of Justice gegen staatliche Stellen",
    whoMaySign:
      "Im geöffneten Text nicht eingeschränkt; das Gericht befasst sich mit Sachen, in denen es Abhilfe um der Gerechtigkeit willen für nötig hält",
    alsoRequired: [
      "Die Sache fällt nicht in die Zuständigkeit eines anderen Gerichts oder Tribunals",
      "Regeln zur Klagebefugnis und Fristen: im Grundgesetz: Die Rechtsprechung nicht geregelt",
    ],
    outcome:
      "Der Oberste Gerichtshof als High Court of Justice kann staatlichen Stellen, lokalen Behörden, ihren Amtsträgern und anderen Inhabern öffentlicher Ämter anordnen, zu handeln oder etwas zu unterlassen, und Verfahren oder Entscheidungen aufheben, die Tribunale und quasigerichtliche Stellen rechtswidrig geführt oder getroffen haben.",
  },
  "nl-bill": {
    name: "Gesetzentwurf (Gesetzesinitiative)",
    whoMaySign:
      "Der König (die Regierung) oder die Zweite Kammer (Tweede Kamer), eingebracht von einem oder mehreren Mitgliedern; die Bürgerinnen und Bürger selbst haben dieses Recht nicht",
    outcome:
      "Gesetzentwürfe der Zweiten Kammer werden in der Kammer von einem oder mehreren Mitgliedern eingebracht.",
  },
  "nl-constitution-amendment": {
    name: "Verfassungsänderung (zwei Lesungen)",
    whoMaySign:
      "Durch Parlamentsgesetz vorgeschlagen (Regierung oder Mitglieder der Zweiten Kammer); die Bürgerinnen und Bürger selbst haben dieses Recht nicht; keine Volksabstimmung",
    alsoRequired: [
      "Zweite Lesung durch die Zweite Kammer, die nach Veröffentlichung des Gesetzes der ersten Lesung gewählt wird, danach durch die Erste Kammer, jeweils mit mindestens zwei Dritteln der abgegebenen Stimmen",
      "Ein Vorschlag verfällt, wenn diese Zweite Kammer nicht darüber beschliesst",
    ],
    outcome:
      "Ein Gesetz erklärt, dass die Änderung in Betracht gezogen wird; die nach seiner Veröffentlichung gewählte Tweede Kamer berät sie in zweiter Lesung, danach die Eerste Kamer; jede kann sie nur mit mindestens zwei Dritteln der abgegebenen Stimmen annehmen.",
  },
  "nl-petition": {
    name: "Petition an die zuständigen Behörden",
    whoMaySign: "Alle",
    alsoRequired: ["schriftlich", "Sprache: in der Verfassung nicht geregelt"],
    outcome:
      "In der Verfassung nicht geregelt (der Artikel gewährt das Recht, eine Petition einzureichen).",
  },
  "nl-tk-burgerinitiatief": {
    name: "Bürgerinitiative an die Tweede Kamer (burgerinitiatief)",
    whoMaySign:
      "natürlichen Personen, die bei den Wahlen zur Tweede Kamer wahlberechtigt sind (Initianten und Unterstützende)",
    alsoRequired: [
      "von den Initianten mit Name, Geburtsdatum, Staatsangehörigkeit und Adresse unterzeichnet",
      "jede unterstützende Person gibt Name, Adresse, Geburtsdatum, Staatsangehörigkeit und Datum der Unterstützung an",
      "eine genaue Beschreibung und Begründung des Vorschlags",
      "darf nicht betreffen: eine Angelegenheit einer dezentralen Behörde; eine Frage, Beschwerde oder Einwendung gegen die Regierungspolitik; einen Gegenstand, über den die Kammer vor weniger als zwei Jahren beschlossen hat (ausser bei hinreichend konkreten neuen Tatsachen); Steuern und Haushalte; Angelegenheiten, die gegen die Verfassung oder die guten Sitten verstossen",
      "Sprache: in der Regeling nicht geregelt",
    ],
    cannotChange:
      "Steuern und Haushalte; Angelegenheiten, die gegen die Verfassung verstossen; Angelegenheiten dezentraler Behörden",
    outcome:
      "Der Ausschuss für Petitionen und Bürgerinitiativen prüft, ob die Anforderungen erfüllt sind, und berichtet der Kammer mit einer klaren Schlussfolgerung oder einem Vorschlag zur Behandlung; nach der eigenen Seite der Tweede Kamer führt die Kammer eine Debatte über den Vorschlag, wenn er die Bedingungen erfüllt.",
  },
  "nl-tk-verzoekschrift": {
    name: "Petition an die Tweede Kamer über das Handeln der Regierung (verzoekschrift)",
    whoMaySign:
      "Die Petentin bzw. der Petent (oder eine bevollmächtigte Vertretung) mit persönlichem Interesse",
    alsoRequired: [
      "Name und Adresse, Gründe und das persönliche Interesse der Petentin bzw. des Petenten",
      "nicht über eine dezentrale Behörde, eine Angelegenheit, gegen die Einspruch/Beschwerde offensteht oder über die ein Gericht entschieden hat, oder eine, die der Nationale Ombudsmann untersucht",
      "Sprache: in der Regeling nicht geregelt",
    ],
    outcome:
      "Ist die Petition zulässig, schickt der Ausschuss eine Kopie an den am stärksten betroffenen Minister mit der Bitte um Auskunft, leitet die Antwort an die Petentin bzw. den Petenten weiter und lässt beide Seiten Stellung nehmen; er berichtet mit einer klaren Schlussfolgerung.",
  },
  "nl-gm0363-burgerinitiatief": {
    name: "Amsterdam: Bürgerinitiative zur Traktandierung im Gemeinderat (burgerinitiatief)",
    whoMaySign: "den für den Amsterdamer Gemeinderat Wahlberechtigten (kiesgerechtigden)",
    alsoRequired: [
      "vollständiger Name, Adresse, Geburtsdatum und Unterschrift der Initiantin bzw. des Initianten und jeder unterstützenden Person, auf einer Liste oder Website",
      "ausgeschlossen: Ratsbeschlüsse, die weniger als zwei Jahre alt sind und wesentlich berührt würden, bereits traktandierte Gegenstände, Einsprachen/Rechtsstreitigkeiten, einzelne Ernennungen, Budget und Rechnung, Gemeindeabgaben und -steuern, Zonenpläne, Angelegenheiten ohne Ermessen des Rates",
      "Sprache: nicht geregelt",
      "Quelle ist die Änderung der Geschäftsordnung des Rates von 2022; spätere Änderungen nicht geprüft (lokaleregelgeving.overheid.nl durch eine Browser-Prüfung gesperrt)",
    ],
    outcome:
      "Der Rat entscheidet an seiner nächsten Sitzung (frühestens zwei Wochen nach Einreichung), ob er sie traktandiert; wenn ja, kommt sie an die nächste Sitzung, an der die Initiantin bzw. der Initiant sie mündlich erläutern kann; der Entscheid wird ihr bzw. ihm mitgeteilt.",
  },
  "nl-gm0363-referendum": {
    name: "Amsterdam: Referendum über einen Beschlussentwurf des Rates oder einen beabsichtigten Beschluss der Exekutive (mit fakultativem alternativem Bürgervorschlag)",
    whoMaySign:
      "den für den Amsterdamer Gemeinderat Wahlberechtigten, 3 bis 7 von ihnen als Initianten",
    alsoRequired: [
      "Einleitendes Begehren mit mindestens 1000 Unterstützungserklärungen, schriftlich eingereicht spätestens sieben Tage vor der Ratssitzung, die den Beschlussentwurf berät",
      "danach ein definitives Begehren mit mindestens 10 000 Unterstützungserklärungen innert zehn Wochen (die Unterschriften des einleitenden Begehrens zählen nicht)",
      "Unterstützung auf Papier oder digital über die Website der Gemeinde",
      "ausgeschlossen: Einspracheentscheide, Ernennungen, Budget/Rechnung, Abgaben und Steuern, Zonenpläne, Beschlüsse ohne Ermessen und weitere, die der Rat ausnimmt",
      "für einen alternativen Bürgervorschlag: Titel, Zusammenfassung von höchstens 200 Wörtern, begründeter Vorschlag von höchstens 2500 Wörtern, ein Gegenstand",
      "Sprache: nicht geregelt",
    ],
    cannotChange: "Budget, Gemeindeabgaben und -steuern, Zonenpläne (Art. 3)",
    outcome:
      "Die Gutheissung des einleitenden Begehrens schiebt den Beschluss auf; bei einem ausreichenden definitiven Begehren entscheidet der Rat über die Durchführung eines Referendums, das 5-10 Monate später stattfindet; der Rat fasst einen Beschluss zum Gegenstand möglichst zusammen mit dem Ergebnis und spätestens zwei Monate nach dem Referendum (die Verordnung macht das Ergebnis nicht verbindlich).",
  },
  "nl-gm0363-volksinitiatief": {
    name: "Amsterdam: Volksinitiative (volksinitiatief), mit Referendum, wenn der Rat sie ablehnt",
    whoMaySign:
      "den für den Amsterdamer Gemeinderat Wahlberechtigten, 3 bis 7 von ihnen als Initianten",
    alsoRequired: [
      "Titel, Zusammenfassung von höchstens 200 Wörtern, begründeter Vorschlag von höchstens 2500 Wörtern, ein Gegenstand, nicht über einen weniger als fünf Jahre alten Ratsbeschluss",
      "für das nachfolgende Referendum: definitives Begehren mit mindestens 10 000 Unterstützungserklärungen innert zehn Wochen",
      "Unterstützung auf Papier oder digital",
      "Sprache: nicht geregelt",
    ],
    cannotChange: "Budget, Gemeindeabgaben und -steuern, Zonenpläne (Art. 3)",
    outcome:
      "Der Rat traktandiert sie innert zwei Monaten und hört die Initianten an; wird sie angenommen, endet das Verfahren; wird sie nicht angenommen (und kein Kompromiss gefunden), können die Initianten ein definitives Begehren (10 000) für ein Referendum einreichen, allenfalls gegen eine Alternative des Rates; der Rat entscheidet spätestens zwei Monate nach der Abstimmung über den Gegenstand.",
  },
  "be-bill": {
    name: "Gesetzentwurf (Gesetzesinitiative)",
    whoMaySign:
      "Jeder Zweig der föderalen gesetzgebenden Gewalt (der König, die Kammer, der Senat für Angelegenheiten nach Art. 77); die Bürgerinnen und Bürger selbst haben dieses Recht nicht",
    outcome:
      "Gesetzentwürfe der Regierung zu Angelegenheiten nach Art. 78 werden in der Abgeordnetenkammer eingebracht und danach dem Senat übermittelt.",
  },
  "be-constitution-revision": {
    name: "Verfassungsrevision (Erklärung, Auflösung, Zweidrittelmehrheit)",
    whoMaySign:
      "Die föderale gesetzgebende Gewalt erklärt, welche Bestimmungen zur Revision offenstehen; die Bürgerinnen und Bürger selbst haben dieses Recht nicht; keine Volksabstimmung",
    alsoRequired: [
      "beide Kammern werden nach der Erklärung aufgelöst; die neuen Kammern entscheiden zusammen mit dem König",
      "Quorum von zwei Dritteln der anwesenden Mitglieder und zwei Dritteln der abgegebenen Stimmen",
      "eine Übergangsbestimmung erlaubt den am 9. Juni 2024 gewählten Kammern, die Art. 36, 74, 100(2), 143(2) und 198 nur in der von ihr genannten Richtung zu revidieren",
    ],
    outcome:
      "Die neuen Kammern entscheiden im Einvernehmen mit dem König über die zur Revision gestellten Punkte; keine Änderung wird ohne mindestens zwei Drittel der abgegebenen Stimmen angenommen.",
  },
  "be-language-areas": {
    name: "Änderung der Grenzen der Sprachgebiete (Gesetz mit besonderer Mehrheit)",
    whoMaySign:
      "Mitglieder der föderalen Kammern; die Bürgerinnen und Bürger selbst haben dieses Recht nicht",
    alsoRequired: [
      "Mehrheit der Stimmen in jeder Sprachgruppe jeder Kammer, bei Anwesenheit der Mehrheit der Mitglieder jeder Gruppe, und die Ja-Stimmen in beiden Sprachgruppen zusammen mindestens zwei Drittel der abgegebenen Stimmen",
    ],
    outcome:
      "Die Grenzen der vier Sprachgebiete können nur durch ein solches Gesetz geändert oder berichtigt werden.",
  },
  "be-petition": {
    name: "Petition an öffentliche Behörden",
    whoMaySign:
      "Alle; nur konstituierte Behörden dürfen Petitionen im Namen einer Gesamtheit einreichen",
    alsoRequired: [
      "von einer oder mehreren Personen unterzeichnet",
      "Sprache: in der Verfassung nicht geregelt",
    ],
    outcome: "In Art. 28 nicht geregelt (der Artikel gewährt das Recht, Petitionen einzureichen).",
  },
  "be-chamber-petition-hearing": {
    name: "Petition an die Abgeordnetenkammer mit Recht auf Anhörung",
    whoMaySign:
      "natürlichen Personen mit Wohnsitz in Belgien ab 16 Jahren (und Belgierinnen und Belgiern ab 16 Jahren, die bei belgischen Konsularposten eingetragen sind)",
    alsoRequired: [
      "mindestens 14 500 aus der Flämischen Region, 2500 aus Brüssel-Hauptstadt und 8000 aus der Wallonischen Region",
      "schriftlich (Formulare der Kammer) oder elektronisch per eID eingereicht, mit den Nationalregisternummern der Unterzeichnenden",
      "eine konkrete Frage, vereinbar mit der EMRK, in föderaler Zuständigkeit oder auf föderale Interessen gerichtet",
      "Name, Vornamen, Geburtsdatum und Wohnort jeder Petentin bzw. jedes Petenten",
      "Sprache: im Gesetz vom 2. Mai 2019 und in der Geschäftsordnung der Kammer nicht geregelt",
    ],
    outcome:
      "Der Petitionsausschuss prüft die Voraussetzungen; sind sie erfüllt, leitet er die Petition an den zuständigen Ausschuss weiter, der eine Anhörung der Hauptpetentin bzw. des Hauptpetenten (oder einer von ihr bzw. ihm bestimmten Person) ansetzt und berichtet; die Kammer kann den Bericht im Plenum beraten. Sind sie nicht erfüllt, kann der Ausschuss sie an den Minister (schriftliche Erklärung innert sechs Wochen), die föderalen Ombudsleute oder einen Ausschuss weiterleiten, sie auf den Tisch legen oder ablegen.",
  },
  "be-vlg-petition": {
    name: "Flämisches Parlament: Petition (verzoekschrift)",
    whoMaySign:
      "Alle; keine Anforderungen an Alter oder Staatsangehörigkeit; jede Petentin bzw. jeder Petent unterschreibt mit Name und Vorname; nicht im Namen einer Gesamtheit",
    alsoRequired: [
      "echte Unterschriften: Internetpetitionen sind nicht gültig",
      "ein konkretes Anliegen zur flämischen Politik oder zu einem Dekret; nicht zu einem Gerichtsurteil oder einer föderalen Zuständigkeit",
      "Schwelle für eine Anhörung: in der geöffneten Quelle nicht genannt (die Geschäftsordnung des Flämischen Parlaments auf vlaamsparlement.be war durch eine Cloudflare-Sperre blockiert)",
      "Sprache: in der geöffneten Quelle nicht genannt",
    ],
    outcome:
      "In der geöffneten Quelle nicht genannt, ausser dass die Petition an den Präsidenten des Flämischen Parlaments gerichtet wird.",
  },
  "be-wal-petition-hearing": {
    name: "Wallonisches Parlament: Petition mit Recht auf Anhörung",
    whoMaySign:
      "Personen ab 16 Jahren, die Name, Vorname, Geburtsdatum und Wohnsitz angeben (ein Wohnsitz in Wallonien wird nicht genannt)",
    alsoRequired: [
      "eine konkrete Frage zu einem Gegenstand in der Zuständigkeit der Region (Angelegenheiten nach Art. 138 der Verfassung durch ein gesondertes Dekret)",
      "nicht im Widerspruch zu den Menschenrechten und Grundfreiheiten",
      "Sprache: im Dekret nicht geregelt",
    ],
    outcome:
      "Die Autorin bzw. der Autor (erste Unterzeichnende) oder eine von ihr bzw. ihm bestimmte mitunterzeichnende Person wird vom Parlament angehört; die Autorin bzw. der Autor hat Anspruch auf eine Antwort innert sechs Monaten nach Einreichung; das Parlament kann Petitionen an die Regierung weiterleiten, die auf Verlangen deren Inhalt erläutern muss.",
  },
  "be-bru-petition-hearing": {
    name: "Brüsseler Parlament: Petition mit Recht auf Anhörung",
    whoMaySign:
      "Personen ab 16 Jahren mit Wohnsitz in der Region Brüssel-Hauptstadt (für die Schwelle der Anhörung)",
    alsoRequired: [
      "mindestens von der Petentin bzw. dem Petenten unterzeichnet, mit lesbarem vollständigem Namen, Wohnsitz und Geburtsdatum",
      "Rechtsgrundlage über Art. 28 der Verfassung hinaus auf der Seite nicht genannt",
      "Sprache: auf der Seite nicht genannt",
    ],
    outcome:
      "Die Autorin bzw. der Autor hat das Recht, angehört zu werden; der zuständige Ausschuss entscheidet über die Zulässigkeit und darüber, ob das Anliegen in einer Debatte nicht beantwortet werden kann oder schon beantwortet wurde, zur Erläuterung an die Regierung oder das Vereinigte Kollegium geht und/oder als Petition behandelt wird; die Autorin bzw. der Autor hat Anspruch auf eine Antwort spätestens innert sechs Monaten.",
  },
  "br-bill": {
    name: "Einen Gesetzentwurf einbringen (Gesetzesinitiative)",
    whoMaySign:
      "Jedes Mitglied und jeder Ausschuss der Abgeordnetenkammer, des Bundessenats oder des Nationalkongresses; der Präsident der Republik; das Oberste Bundesgericht; die Obersten Gerichte; der Generalstaatsanwalt der Republik; und die Bürgerinnen und Bürger, in der Form und den Fällen, die die Verfassung vorsieht",
    cannotChange:
      "Art. 61 §1 behält bestimmte Gesetzentwürfe (Stärke der Streitkräfte, Schaffung öffentlicher Ämter, Verwaltungsorganisation usw.) der ausschliesslichen Initiative des Präsidenten vor",
    outcome: "Der Gesetzentwurf durchläuft das Gesetzgebungsverfahren der Art. 61–69",
  },
  "br-popular-bill": {
    name: "Volksinitiative für einen Gesetzentwurf (iniciativa popular)",
    whoMaySign: "der nationalen Wählerschaft (eleitorado nacional)",
    signatureBase:
      "der nationalen Wählerschaft, verteilt auf mindestens fünf Bundesstaaten mit nicht weniger als 0,3 % der Wählerinnen und Wähler jedes von ihnen",
    alsoRequired: [
      "der Entwurf muss sich auf einen einzigen Gegenstand beschränken (Lei 9.709 Art. 13 §1)",
      "bei der Abgeordnetenkammer eingereicht",
    ],
    outcome:
      "Der Entwurf darf nicht wegen eines Formfehlers abgelehnt werden; die Abgeordnetenkammer behebt Redaktionsfehler und gibt ihm nach Prüfung der Voraussetzungen gemäss ihrer Geschäftsordnung Fortgang (Lei 9.709 Art. 13 §2 und 14). Eine Frist für die Unterschriftensammlung nennen weder die Verfassung noch Lei 9.709.",
  },
  "br-constitution-amendment": {
    name: "Änderung der Verfassung",
    whoMaySign:
      "Mindestens ein Drittel der Mitglieder der Abgeordnetenkammer oder des Bundessenats; der Präsident der Republik; mehr als die Hälfte der gesetzgebenden Versammlungen der Gliedstaaten, jede mit relativer Mehrheit ihrer Mitglieder. Die Bürgerinnen und Bürger selbst haben dieses Recht nicht.",
    alsoRequired: [
      "in jeder Kammer des Nationalkongresses in zwei Durchgängen beraten und abgestimmt, angenommen mit drei Fünfteln der Stimmen der Mitglieder in beiden",
      "keine Änderung während einer Bundesintervention, eines Verteidigungs- oder Belagerungszustands",
    ],
    cannotChange:
      "Kein Vorschlag, der abschaffen will: die bundesstaatliche Staatsform; die direkte, geheime, allgemeine und periodische Wahl; die Gewaltenteilung; die individuellen Rechte und Garantien (Art. 60 §4)",
    outcome:
      "Verkündet von den Präsidien der Abgeordnetenkammer und des Bundessenats; Art. 60 verlangt keine Volksabstimmung",
  },
  "br-plebiscite-referendum": {
    name: "Nationales Plebiszit oder Referendum",
    whoMaySign:
      "Vorschlag von mindestens einem Drittel der Mitglieder einer der Kammern des Nationalkongresses; einberufen durch Legislativdekret (der Kongress ist ausschliesslich zuständig, Referenden zu genehmigen und Plebiszite einzuberufen)",
    alsoRequired: [
      "ein Referendum kann innert dreissig Tagen nach der Verkündung des betreffenden Gesetzes oder der Verwaltungsmassnahme einberufen werden (Lei 9.709 Art. 11)",
    ],
    outcome:
      "Angenommen oder abgelehnt mit einfacher Mehrheit, nach dem vom Obersten Wahlgericht bestätigten Ergebnis (Lei 9.709 Art. 10); ist ein Plebiszit einberufen, wird der Gesetzentwurf oder die Massnahme zu dieser Frage bis zur Verkündung des Ergebnisses ausgesetzt (Art. 9)",
  },
  "br-petition": {
    name: "Petitionsrecht gegenüber öffentlichen Behörden",
    whoMaySign: "Alle (são a todos assegurados), gebührenfrei",
    outcome:
      "In der Bestimmung nicht geregelt; Ausschüsse des Kongresses sind zuständig, Petitionen, Beschwerden und Eingaben jeder Person gegen Handlungen oder Unterlassungen von Behörden entgegenzunehmen (Art. 58 §2 IV)",
  },
  "br-acao-popular": {
    name: "Popularklage zur Aufhebung schädlicher öffentlicher Akte (ação popular)",
    whoMaySign: "Jede Bürgerin und jeder Bürger (qualquer cidadão)",
    outcome:
      "Eine Klage auf Aufhebung eines Aktes, der öffentliches Vermögen, die Verwaltungsmoral, die Umwelt oder das historische und kulturelle Erbe schädigt; die klagende Person ist von Gerichtskosten befreit, ausser bei nachgewiesener Bösgläubigkeit",
  },
  "br-tcu-complaint": {
    name: "Meldung von Unregelmässigkeiten an den Bundesrechnungshof",
    whoMaySign:
      "Jede Bürgerin und jeder Bürger, jede politische Partei, Vereinigung oder Gewerkschaft",
    outcome:
      "Der Tribunal de Contas da União nimmt die Meldung in der gesetzlich vorgesehenen Form entgegen",
  },
  "br-constitutional-review": {
    name: "Direkte Verfassungswidrigkeitsklage (ADI/ADC)",
    whoMaySign:
      "Der Präsident; die Präsidien des Senats, der Kammer, einer gesetzgebenden Versammlung eines Bundesstaats oder der gesetzgebenden Kammer des Bundesdistrikts; ein Gouverneur eines Bundesstaats oder des Bundesdistrikts; der Generalstaatsanwalt; der Bundesrat der brasilianischen Anwaltskammer; eine im Kongress vertretene politische Partei; ein nationaler Gewerkschaftsbund oder eine nationale Berufsvereinigung. Die Bürgerinnen und Bürger selbst haben dieses Recht nicht.",
    outcome: "Das Oberste Bundesgericht entscheidet über die Klage",
  },
  "br-local-states-merge-split": {
    name: "Wie Bundesstaaten sich zusammenschliessen, teilen oder neue Bundesstaaten oder Bundesterritorien bilden können",
    whoMaySign:
      "Die unmittelbar betroffene Bevölkerung stimmt in einem Plebiszit ab; das Plebiszit wird durch Legislativdekret auf Vorschlag von mindestens einem Drittel der Mitglieder einer der Kammern des Kongresses einberufen (Lei 9.709 Art. 3)",
    alsoRequired: [
      "Plebiszit am selben Tag und zur selben Zeit in jedem betroffenen Bundesstaat (Lei 9.709 Art. 4)",
      "Genehmigung durch den Nationalkongress mit Ergänzungsgesetz, nach Anhörung der gesetzgebenden Versammlungen, deren Stellungnahme nicht bindend ist (Lei 9.709 Art. 4 §§1–3)",
      "'unmittelbar betroffene Bevölkerung' bedeutet sowohl die Bevölkerung des abzutrennenden Gebiets als auch die des Gebiets, das es verliert (Lei 9.709 Art. 7)",
    ],
    outcome:
      "Fällt das Plebiszit positiv aus, wird in einer der Kammern des Kongresses ein Entwurf für ein Ergänzungsgesetz eingebracht; der Kongress entscheidet durch Ergänzungsgesetz",
    concerns: "jeder Bundesstaat",
  },
  "br-local-municipalities": {
    name: "Wie Gemeinden geschaffen, zusammengelegt, eingegliedert oder teilweise einer Nachbargemeinde übertragen werden",
    whoMaySign:
      "Die gesetzgebende Versammlung des Bundesstaats beruft das Plebiszit ein (Lei 9.709 Art. 5); für die Übertragung eines Gemeindeteils an eine angrenzende Gemeinde liegt die Initiative bei der gesetzgebenden Versammlung (LC 230/2026 Art. 2 I)",
    alsoRequired: [
      "Studien zur Lebensfähigkeit der Gemeinde vorab veröffentlicht (CF Art. 18 §4)",
      "nur innerhalb der durch Bundesergänzungsgesetz festgelegten Frist: LC 230/2026 setzt 15 Jahre ab seiner Veröffentlichung für die Abtrennung (desmembramento) zugunsten einer Nachbargemeinde und bestimmt, dass dieses Verfahren nie eine neue Gemeinde schaffen kann",
      "gemeinsames einziges Plebiszit in den beiden Gemeinden (LC 230/2026 Art. 2, einziger Absatz)",
      "Gesetz des Bundesstaats, das bei positivem Ergebnis die neuen Grenzen festlegt (LC 230/2026 Art. 2 IV)",
    ],
    outcome:
      "Gesetz des Bundesstaats nach einem vorgängigen Plebiszit der Bevölkerung der beteiligten Gemeinden",
    concerns: "jede Gemeinde",
  },
  "br-local-state-popular-initiative": {
    name: "Volksinitiative in der Gesetzgebung der Bundesstaaten",
    whoMaySign:
      "Die Wählerinnen und Wähler des Bundesstaats, wie es das Gesetz des Bundesstaats vorsieht",
    outcome:
      "Das Gesetz (jedes Bundesstaats) regelt die Volksinitiative im Gesetzgebungsverfahren des Bundesstaats",
    concerns: "jeder Bundesstaat",
  },
  "br-local-municipal-popular-initiative": {
    name: "Volksinitiative für Gemeindeerlasse",
    whoMaySign: "der Wählerschaft der Gemeinde",
    signatureBase: "der Wählerschaft der Gemeinde",
    outcome:
      "Entwürfe von besonderem Interesse für die Gemeinde, die Stadt oder Stadtviertel werden der Gemeindelegislative vorgelegt",
    concerns: "jede Gemeinde",
  },
  "br-local-state-municipal-votes": {
    name: "Plebiszite und Referenden der Bundesstaaten und Gemeinden",
    whoMaySign: "Wie es die Verfassung des Bundesstaats oder das Organgesetz der Gemeinde vorsieht",
    outcome: "Einberufen nach der Verfassung des Bundesstaats bzw. dem Organgesetz",
    concerns: "jeder Bundesstaat oder jede Gemeinde",
  },
  "br-local-sc-popular-bill": {
    name: "Santa Catarina: Volksinitiative für Gesetze des Bundesstaats",
    whoMaySign: "Wählerinnen und Wählern des Bundesstaats",
    signatureBase:
      "den Wählerinnen und Wählern des Bundesstaats, verteilt auf mindestens zwanzig Gemeinden, mit nicht weniger als einem Prozent der Wählerinnen und Wähler jeder Gemeinde",
    outcome: "Der Entwurf wird der gesetzgebenden Versammlung vorgelegt",
    concerns: "Santa Catarina",
  },
  "br-local-sc-amendment": {
    name: "Santa Catarina: Änderung der Verfassung des Bundesstaats, auch durch Volksinitiative",
    whoMaySign: "den Wählerinnen und Wählern des Bundesstaats",
    alsoBy:
      "ein Drittel der Mitglieder der gesetzgebenden Versammlung, den Gouverneur oder mehr als die Hälfte der Gemeindekammern",
    signatureBase:
      "der Wählerschaft des Bundesstaats, verteilt auf mindestens vierzig Gemeinden, mit nicht weniger als einem Prozent der Wählerinnen und Wähler jeder Gemeinde",
    alsoRequired: [
      "von der Versammlung in zwei Durchgängen beraten und abgestimmt, angenommen mit drei Fünfteln ihrer Mitglieder in beiden",
    ],
    cannotChange:
      "kein Vorschlag, der das bundesstaatliche Prinzip verletzt oder die Gewaltenteilung angreift (Art. 49 §4)",
    outcome: "Verkündet vom Präsidium der gesetzgebenden Versammlung",
    concerns: "Santa Catarina",
  },
  "br-local-sc-plebiscite-referendum": {
    name: "Santa Catarina: Referendum und Plebiszit des Bundesstaats",
    whoMaySign:
      "Ein Antrag, unterzeichnet von mindestens zwei Dritteln der Mitglieder der gesetzgebenden Versammlung",
    outcome:
      "Die Versammlung genehmigt das Referendum oder beruft das Plebiszit ein; ein Referendum ist nach gesetzlicher Ermächtigung obligatorisch für die Übertragung der Kontrolle über Celesc oder von mehr als 49 % der Stammaktien von Casan (Art. 13 §§4–5)",
    concerns: "Santa Catarina",
  },
  "br-local-sc-municipal-initiative": {
    name: "Santa Catarina: kommunale Volksinitiative",
    whoMaySign: "der Wählerschaft der Gemeinde",
    signatureBase: "der Wählerschaft der Gemeinde",
    outcome:
      "Das Organgesetz der Gemeinde muss die Volksinitiative für Entwürfe von besonderem Interesse für die Gemeinde vorsehen",
    concerns: "Gemeinden von Santa Catarina",
  },
  "ar-bill": {
    name: "Einen Gesetzentwurf einbringen (Gesetzesinitiative)",
    whoMaySign:
      "Mitglieder einer der beiden Kammern des Kongresses oder die Exekutive; die Bürgerinnen und Bürger über die Volksinitiative nach Art. 39",
    outcome:
      "Der Entwurf kann in jeder der beiden Kammern seinen Ursprung haben und geht zur Beratung an die andere (Art. 77–78)",
  },
  "ar-popular-initiative": {
    name: "Volksgesetzesinitiative",
    whoMaySign: "Bürgerinnen und Bürgern (ciudadanos)",
    signatureBase:
      "dem bei der letzten Wahl der nationalen Abgeordneten verwendeten Wählerverzeichnis, aus mindestens sechs Wahlbezirken (bei einer regionalen Angelegenheit nur das Verzeichnis der Provinzen dieser Region, ohne Bezirkserfordernis); die Verfassung begrenzt die Anforderung auf 3 % des nationalen Verzeichnisses",
    alsoRequired: [
      "schriftlicher Entwurf, Begründung, Namen und Adressen der Initianten, Aufstellung der Ausgaben und der Finanzierung, Unterschriftenbögen (Ley 24.747 Art. 5)",
      "jeder Sammelbogen trägt eine Zusammenfassung, die der Defensor del Pueblo innert 10 Tagen vor der Sammlung prüft (Art. 6)",
      "die nationale Wahljustiz prüft innert 20 Tagen eine Stichprobe von mindestens 0,5 % der Unterschriften; sind 5 % oder mehr falsch, wird die Initiative verworfen (Art. 7)",
      "der Ausschuss für Verfassungsfragen entscheidet innert 20 Arbeitstagen über die formelle Zulässigkeit (Art. 8)",
    ],
    cannotChange: "Verfassungsreform, internationale Verträge, Steuern, Haushalt und Strafsachen",
    outcome:
      "Der Kongress muss sie innert zwölf Monaten ausdrücklich behandeln (Verfassung Art. 39; Ley 24.747 Art. 11); gegen die Ablehnung der Initiative gibt es kein Rechtsmittel (Ley 24.747 Art. 9). Eine Frist für die Unterschriftensammlung nennt Ley 24.747 nicht.",
  },
  "ar-binding-consultation": {
    name: "Verbindliche Volksbefragung über einen Gesetzentwurf",
    whoMaySign:
      "Der Kongress, auf Initiative der Abgeordnetenkammer; das einberufende Gesetz braucht in jeder Kammer die absolute Mehrheit der anwesenden Mitglieder, in einer besonderen Sitzung (Ley 25.432 Art. 2)",
    alsoRequired: [
      "die Stimmabgabe ist Pflicht (Ley 25.432 Art. 3)",
      "gültig nur, wenn mindestens 35 % der eingetragenen Bürgerinnen und Bürger abstimmen (Art. 4)",
      "durchgeführt 60–120 Tage nach Veröffentlichung des einberufenden Gesetzes (Art. 12)",
    ],
    cannotChange:
      "Gesetzentwürfe, deren Erlassverfahren die Verfassung über die Ursprungskammer oder eine qualifizierte Mehrheit besonders regelt (Ley 25.432 Art. 1)",
    outcome:
      "Eine Zustimmung macht den Entwurf zum Gesetz, das automatisch verkündet wird; gegen das einberufende Gesetz ist kein Veto möglich; ein abgelehnter Entwurf kann zwei Jahre lang nicht erneut eingebracht werden (Ley 25.432 Art. 5)",
  },
  "ar-nonbinding-consultation": {
    name: "Unverbindliche Volksbefragung",
    whoMaySign:
      "Der Kongress (jede Kammer, mit absoluter Mehrheit der anwesenden Mitglieder in jeder) oder der Präsident (Dekret im Einvernehmen aller Minister), im Rahmen ihrer jeweiligen Zuständigkeiten",
    outcome:
      "Die Stimmabgabe ist keine Pflicht; erhält ein Gesetzentwurf die absolute Mehrheit der gültigen Stimmen, muss der Kongress ihn behandeln, und er wird auf die Tagesordnung der nächsten Sitzung der Abgeordnetenkammer gesetzt (Ley 25.432 Art. 6–8)",
  },
  "ar-constitution-reform": {
    name: "Reform der Verfassung",
    whoMaySign:
      "Der Kongress erklärt die Notwendigkeit der Reform mit mindestens zwei Dritteln seiner Mitglieder. Die Bürgerinnen und Bürger selbst haben dieses Recht nicht (die Volksinitiative kann keine Verfassungsreform betreffen, Art. 39).",
    outcome: "Die Reform wird nur von einem zu diesem Zweck einberufenen Konvent durchgeführt",
  },
  "ar-petition": {
    name: "Recht, Petitionen an die Behörden zu richten",
    whoMaySign:
      "Alle Einwohnerinnen und Einwohner der Nation, nach den Gesetzen, die seine Ausübung regeln",
    outcome: "In der Quelle nicht geregelt",
  },
  "ar-amparo": {
    name: "Amparo-Klage, mit möglicher Feststellung der Verfassungswidrigkeit",
    whoMaySign: "Jede Person (toda persona)",
    outcome:
      "Das Gericht kann die Norm, auf der die schädigende Handlung oder Unterlassung beruht, für verfassungswidrig erklären",
  },
  "ar-local-new-province": {
    name: "Wie neue Provinzen aufgenommen oder Provinzen zusammengelegt oder geteilt werden",
    whoMaySign: "Die Legislativen der betroffenen Provinzen und der nationale Kongress",
    outcome:
      "Der Kongress legt die Grenzen der Provinzen fest und schafft neue (Art. 75 inc. 15); keine Provinz darf innerhalb einer anderen errichtet oder aus mehreren gebildet werden ohne Zustimmung der betroffenen Provinzlegislativen und des Kongresses",
    concerns: "jede Provinz",
  },
  "ar-local-provincial-powers": {
    name: "Vorbehaltene Befugnisse und eigene Verfassungen der Provinzen",
    whoMaySign: "Jede Provinz, durch ihre eigenen Institutionen",
    outcome:
      "Die Provinzen behalten alle Gewalt, die nicht dem Bundesstaat übertragen ist, geben sich ihre eigenen Institutionen und Verfassung und müssen die Gemeindeautonomie gewährleisten",
    concerns: "jede Provinz",
  },
  "ar-local-regions": {
    name: "Wie Provinzen Regionen bilden können",
    whoMaySign: "Die Provinzen",
    outcome:
      "Die Provinzen können Regionen für die wirtschaftliche und soziale Entwicklung bilden und Organe mit Befugnissen zur Erfüllung ihrer Zwecke einrichten sowie, mit Kenntnis des Kongresses, internationale Abkommen schliessen, die mit der Aussenpolitik der Nation vereinbar sind",
    concerns: "jede Provinz",
  },
  "ar-local-buenos-aires-city": {
    name: "Autonomes Regime der Stadt Buenos Aires",
    whoMaySign:
      "Die Einwohnerinnen und Einwohner der Stadt wählen Vertreterinnen und Vertreter, die das Organisationsstatut erlassen",
    outcome:
      "Die Stadt hat eine autonome Regierung mit eigenen Gesetzgebungs- und Rechtsprechungsbefugnissen; ihr Regierungschef wird direkt von ihrer Bevölkerung gewählt",
    concerns: "Stadt Buenos Aires",
  },
  "ar-local-cordoba-initiative": {
    name: "Córdoba: Volksinitiative für Provinzgesetze",
    whoMaySign: "Bürgerinnen und Bürger",
    cannotChange:
      "Verfassungsreformen, Genehmigung von Verträgen, Steuern, Haushalte, Schaffung und Zuständigkeit von Gerichten",
    outcome:
      "Die Legislative berät den Entwurf; der Prozentsatz der Wählerinnen und Wähler wird durch Gesetz festgelegt (die Zahl steht nicht im Verfassungstext)",
    concerns: "Córdoba",
  },
  "ar-local-cordoba-consultation": {
    name: "Córdoba: Volksbefragung und Referendum",
    whoMaySign: "Wie das Gesetz bestimmt (im Verfassungstext nicht genannt)",
    outcome:
      "Jede Angelegenheit von allgemeinem Interesse kann einer Volksbefragung unterbreitet werden; ein Referendum in den von der Verfassung vorgesehenen Fällen, darunter ein Gesetz über eine Gebietsabtretung, die die Provinz zerstückelt (Art. 104 inc. 8), und die Fusion von Gemeinden (Art. 104 inc. 10)",
    concerns: "Córdoba",
  },
  "ar-local-cordoba-municipal-rights": {
    name: "Córdoba: Gemeindechartas mit Initiative, Referendum und Abberufung",
    whoMaySign:
      "Wählerinnen und Wähler von Städten, die eine Organische Charta annehmen (gesetzlich anerkannte Städte können ihre Chartas erlassen, Art. 181)",
    outcome:
      "Die Organischen Chartas müssen die Rechte auf Initiative, Referendum und Abberufung gewährleisten",
    concerns: "Gemeinden von Córdoba",
  },
  "ar-local-cordoba-reform": {
    name: "Córdoba: Reform der Provinzverfassung",
    whoMaySign:
      "Die Legislative, mit zwei Dritteln aller ihrer Mitglieder; die Exekutive kann sie weder einleiten noch mit einem Veto belegen. Die Bürgerinnen und Bürger selbst haben dieses Recht nicht (die Volksinitiative schliesst Verfassungsreformen aus, Art. 31).",
    outcome:
      "Ein direkt vom Volk im Verhältniswahlrecht gewählter Konvent führt die Reform in den bezeichneten Punkten durch",
    concerns: "Córdoba",
  },
  "cl-bill": {
    name: "Einen Gesetzentwurf einbringen (Gesetzesinitiative)",
    whoMaySign:
      "Der Präsident der Republik (mensaje) oder jedes Mitglied einer der beiden Kammern (moción; höchstens zehn Abgeordnete oder fünf Senatorinnen und Senatoren dürfen unterzeichnen). Die Bürgerinnen und Bürger selbst haben dieses Recht nicht.",
    cannotChange:
      "Gesetzentwürfe, die die politische oder administrative Gliederung des Landes, die Finanz- oder Haushaltsverwaltung und andere aufgezählte Angelegenheiten ändern, sind der ausschliesslichen Initiative des Präsidenten vorbehalten",
    outcome: "Der Entwurf durchläuft das Gesetzgebungsverfahren der Art. 65–75",
  },
  "cl-constitution-reform": {
    name: "Reform der Verfassung",
    whoMaySign:
      "Der Präsident der Republik oder jedes Mitglied des Nationalkongresses. Die Bürgerinnen und Bürger selbst haben dieses Recht nicht.",
    alsoRequired: [
      "vier Siebtel der amtierenden Abgeordneten und Senatorinnen und Senatoren in jeder Kammer (Art. 127)",
    ],
    outcome:
      "Lehnt der Präsident die gesamte Reform ab und bestehen beide Kammern mit zwei Dritteln darauf, muss der Präsident sie verkünden, es sei denn, er befragt die Bürgerschaft in einem Plebiszit; das Plebiszit findet 120 Tage nach dem Einberufungsdekret statt, und der angenommene Text wird innert fünf Tagen verkündet (Art. 128–129). Volksabstimmungen dürfen nur für Wahlen und Plebiszite stattfinden, die die Verfassung ausdrücklich vorsieht (Art. 15).",
  },
  "cl-petition": {
    name: "Recht, Petitionen an die Behörde zu richten",
    whoMaySign: "Alle Personen (die Verfassung gewährleistet es allen Personen, Art. 19)",
    outcome: "In der Quelle nicht geregelt",
  },
  "cl-constitutional-review": {
    name: "Unanwendbarkeit und Verfassungswidrigkeit einer gesetzlichen Bestimmung",
    whoMaySign:
      "Unanwendbarkeit: jede Partei eines hängigen Verfahrens oder das damit befasste Gericht; Verfassungswidrigkeit: Popularklage (jedermann), sobald die Bestimmung für unanwendbar erklärt wurde",
    outcome:
      "Das Verfassungsgericht kann eine Bestimmung im Einzelfall für unanwendbar erklären (Mehrheit der Mitglieder) und danach für verfassungswidrig (vier Fünftel seiner Mitglieder)",
  },
  "cl-local-regions-communes": {
    name: "Wie Regionen, Provinzen und Gemeinden geschaffen, aufgehoben oder neu abgegrenzt werden",
    whoMaySign:
      "Der Präsident der Republik hat die ausschliessliche Initiative für Gesetzentwürfe, die die politische oder administrative Gliederung ändern (Art. 65)",
    outcome:
      "Schaffung, Aufhebung und Benennung von Regionen, Provinzen und Gemeinden, Änderungen ihrer Grenzen und die Bestimmung der Hauptorte sind Gegenstand eines verfassungsausführenden Organgesetzes",
    concerns: "jede Region",
  },
  "cl-local-regional-government": {
    name: "Wahl des Regionalgouverneurs und des Regionalrats",
    whoMaySign: "Die Wählerinnen und Wähler der Region",
    outcome:
      "Der Regionalgouverneur wird in allgemeiner direkter Wahl gewählt und braucht mindestens 40 % der gültigen Stimmen, sonst folgt eine Stichwahl; Amtszeit vier Jahre, einmal unmittelbar wiederwählbar; auch die Ratsmitglieder werden direkt gewählt (Art. 113)",
    concerns: "jede Region",
  },
  "cl-local-competence-transfer": {
    name: "Wie eine Region übertragene Zuständigkeiten erhalten kann",
    whoMaySign:
      "Der Präsident der Republik, von Amtes wegen oder auf Antrag einer Regionalregierung",
    cannotChange:
      "Nur Zuständigkeiten in Raumordnung, Förderung produktiver Tätigkeiten sowie sozialer und kultureller Entwicklung; Anträge ausserhalb dieser Bereiche werden für unzulässig erklärt (Ley 19.175 Art. 21 ter, eingefügt durch Ley 21.074)",
    outcome:
      "Der Präsident überträgt einer oder mehreren Regionalregierungen vorübergehend oder endgültig eine oder mehrere Zuständigkeiten von Ministerien und öffentlichen Diensten",
    concerns: "jede Region",
  },
  "cl-local-special-territories": {
    name: "Sondergebiete: Osterinsel und Juan Fernández",
    whoMaySign: "Der Kongress, durch verfassungsausführendes Organgesetz",
    outcome:
      "Ihre Regierung und Verwaltung richten sich nach Sonderstatuten, die durch verfassungsausführende Organgesetze festgelegt werden",
    concerns: "Rapa Nui (Osterinsel) und Juan-Fernández-Archipel",
  },
  "cl-local-municipal-plebiscite": {
    name: "Gemeindeplebiszit, auch auf Verlangen der Bürgerinnen und Bürger",
    whoMaySign: "in der Gemeinde stimmberechtigten Bürgerinnen und Bürgern",
    alsoBy:
      "den Bürgermeister mit Zustimmung des Rates, zwei Drittel der Ratsmitglieder oder den Rat der Zivilgesellschaft mit Bestätigung durch zwei Drittel der Ratsmitglieder",
    signatureBase:
      "den Bürgerinnen und Bürgern, die bei der letzten Gemeindewahl gewählt haben (Stand 31. Dezember des Vorjahres)",
    alsoRequired: [
      "die Unterschriften werden vor einem Notar oder einer Amtsperson des Zivilstandsregisters geleistet",
      "Angelegenheiten der lokalen Verwaltung in kommunaler Zuständigkeit: bestimmte Investitionen, der kommunale Entwicklungsplan, der Bebauungsplan oder andere von lokalem Interesse (Art. 99)",
      "der Bürgermeister erlässt das Einberufungsdekret innert zehn Tagen; die Abstimmung findet 120 Tage nach dessen Veröffentlichung statt (Art. 101)",
      "nicht in den 8 Monaten vor oder 2 Monaten nach einer Volkswahl, nicht in einem Jahr mit Gemeindewahlen und nicht zweimal zur selben Frage in einer Amtszeit des Bürgermeisters (Art. 102)",
    ],
    outcome:
      "Das Ergebnis bindet die Gemeindebehörde, wenn mehr als 50 % der in der Gemeinde stimmberechtigten Bürgerinnen und Bürger teilnehmen",
    concerns: "jede Gemeinde",
  },
  "fr-bill": {
    name: "Einen Gesetzentwurf einbringen",
    whoMaySign:
      "Der Premierminister und die Mitglieder des Parlaments; die Bürgerinnen und Bürger selbst haben dieses Recht nicht",
    outcome:
      "Regierungsentwürfe werden nach Stellungnahme des Conseil d'État im Ministerrat beraten und in einer der beiden Kammern eingebracht.",
  },
  "fr-shared-initiative-referendum": {
    name: "Referendum mit geteilter Initiative (RIP)",
    whoMaySign: "in die Wählerlisten eingetragenen Wählerinnen und Wählern",
    signatureBase: "den in die Wählerlisten eingetragenen Wählerinnen und Wählern",
    alsoRequired: [
      "ein Fünftel der Mitglieder des Parlaments muss es einleiten, als Gesetzesvorschlag aus dem Parlament (proposition de loi)",
      "der Gegenstand muss in Art. 11 Abs. 1 aufgeführt sein: Organisation der öffentlichen Gewalten, Reformen der Wirtschafts-, Sozial- oder Umweltpolitik der Nation und der dazu beitragenden öffentlichen Dienste, oder Ratifikation eines Vertrags, der das Funktionieren der Institutionen berührt",
      "der Conseil constitutionnel prüft die Voraussetzungen und legt die Zahl der Unterstützenden fest; für den Gesetzesvorschlag zu Aéroports de Paris 2019 legte er 4 717 396 fest (Décision n° 2019-1 RIP, https://www.conseil-constitutionnel.fr/decision/2019/20191RIP.htm)",
      "Sammelfrist: in der Verfassung nicht geregelt; sie wird durch das Organgesetz festgelegt (legifrance.gouv.fr lehnte die Anfrage ab, daher nicht gelesen)",
    ],
    cannotChange:
      "Es darf keine gesetzliche Bestimmung aufheben, die vor weniger als einem Jahr verkündet wurde; nach einer Ablehnung durch das Volk zwei Jahre lang kein neuer Vorschlag zum selben Gegenstand.",
    outcome:
      "Hat das Parlament den Vorschlag nicht innert der durch Organgesetz festgelegten Frist in beiden Kammern behandelt, unterbreitet ihn der Präsident der Republik dem Referendum; wird er angenommen, verkündet der Präsident das Gesetz innert fünfzehn Tagen.",
  },
  "fr-constitution": {
    name: "Änderung der Verfassung",
    whoMaySign:
      "Der Präsident der Republik auf Vorschlag des Premierministers und die Mitglieder des Parlaments; die Bürgerinnen und Bürger selbst haben dieses Recht nicht",
    alsoRequired: [
      "von beiden Kammern gleichlautend beschlossen",
      "danach durch Referendum angenommen, es sei denn, der Präsident unterbreitet einen Regierungsentwurf dem als Kongress versammelten Parlament, wo drei Fünftel der abgegebenen Stimmen nötig sind",
    ],
    cannotChange:
      "Keine Revision darf eingeleitet oder fortgesetzt werden, wenn die Integrität des Staatsgebiets angegriffen wird; die republikanische Regierungsform kann nicht Gegenstand einer Revision sein.",
    outcome:
      "Die Revision ist nach Annahme durch Referendum oder mit drei Fünfteln der abgegebenen Stimmen im Kongress endgültig.",
  },
  "fr-cese-petition": {
    name: "Petition an den Wirtschafts-, Sozial- und Umweltrat",
    whoMaySign: "allen, unter den Bedingungen eines Organgesetzes (nicht gelesen)",
    alsoRequired: [
      "die Petition muss auf seiner Plattform (petitions.lecese.fr) an den CESE gerichtet werden; die Zahl 150 000 stammt von der Seite des CESE selbst, Frist und Bedingungen für die Unterzeichnenden legt das Organgesetz fest, das nicht gelesen wurde",
    ],
    outcome:
      "Nach Prüfung der Petition teilt der Rat Regierung und Parlament mit, welche Folge er ihr vorschlägt.",
  },
  "fr-senate-petition": {
    name: "E-Petition an den Senat",
    whoMaySign: "über FranceConnect identifizierten Unterzeichnenden",
    outcome:
      "Erreicht eine Petition 100 000 Unterschriften, prüft sie die Konferenz der Präsidenten; sie kann über eine Folge entscheiden (z. B. eine Informationsmission, eine Debatte oder einen Gesetzesvorschlag) oder auf eine Massnahme verzichten. Petitionen verfallen sechs Monate nach ihrer Veröffentlichung.",
  },
  "fr-assembly-petition": {
    name: "Petition an die Nationalversammlung",
    whoMaySign:
      "Alle; Petitionen sind schriftliche Anliegen oder Anregungen, auf Französisch, mit einem Titel",
    alsoRequired: [
      "Rechtsgrundlage: Art. 4 der Ordonnance 58-1100 vom 17. November 1958 und Art. 147–151 des Règlement der Versammlung (das Règlement selbst konnte nicht geöffnet werden; in der gelesenen Quelle sind keine Schwellen genannt)",
    ],
    outcome:
      "In der gelesenen Quelle nicht geregelt (das Règlement regelt die Überweisung an einen Ausschuss und eine allfällige Debatte).",
  },
  "fr-qpc": {
    name: "Vorrangige Frage der Verfassungsmässigkeit (QPC)",
    whoMaySign: "Eine Partei eines vor einem Gericht hängigen Verfahrens",
    alsoRequired: ["die Frage wird vom Conseil d'État oder von der Cour de cassation übermittelt"],
    outcome:
      "Der Conseil constitutionnel entscheidet, ob die gesetzliche Bestimmung die von der Verfassung garantierten Rechte und Freiheiten verletzt.",
  },
  "fr-local-petition-consultation": {
    name: "Petition der Wählerinnen und Wähler für eine lokale Befragung oder ein Traktandum",
    whoMaySign: "in die Wählerlisten eingetragenen Wählerinnen und Wählern",
    signatureBase:
      "den Wählerinnen und Wählern einer Gemeinde (5 %, ein Zwanzigstel, in den anderen Gebietskörperschaften)",
    alsoRequired: [
      "die Angelegenheit muss in die Entscheidungsbefugnis der Versammlung fallen",
      "pro Quartal darf eine wählende Person nur ein Begehren für eine Befragung durch dieselbe Gebietskörperschaft unterzeichnen",
      "die Petition kann die Versammlung auch auffordern, über jede Angelegenheit in ihrer Zuständigkeit in einem bestimmten Sinn zu beraten (L1112-16 II)",
    ],
    outcome:
      "Der Bürgermeister oder Präsident informiert die Versammlung an ihrer nächsten Sitzung; der Entscheid, die Befragung durchzuführen oder zu beraten, liegt bei der Versammlung. Eine Befragung ist nur beratend (L1112-17), danach entscheidet die zuständige Behörde (L1112-20).",
    concerns: "jede Gemeinde, jedes Département, jede Region oder andere collectivité territoriale",
  },
  "fr-local-decision-referendum": {
    name: "Lokales Entscheidungsreferendum",
    whoMaySign:
      "Von der beratenden Versammlung der collectivité angesetzt (oder auf Vorschlag der Exekutive für deren eigene Akte); die Bürgerinnen und Bürger können es nicht selbst einleiten",
    alsoRequired: [
      "die Abstimmung findet frühestens zwei Monate nach Übermittlung des Beschlusses an den Vertreter des Staates statt, der ihn innert zehn Tagen dem Verwaltungsgericht vorlegen kann",
    ],
    outcome:
      "Der Entwurf ist angenommen, wenn mindestens die Hälfte der eingetragenen Wählerinnen und Wähler teilgenommen hat und er die Mehrheit der abgegebenen Stimmen erhält; er hat dann die Wirkung eines Beschlusses der Versammlung oder eines Akts ihrer Exekutive.",
    concerns: "jede collectivité territoriale",
  },
  "fr-local-special-status-consultation": {
    name: "Befragung der Wählerinnen und Wähler zur Schaffung einer collectivité mit Sonderstatus oder zu Grenzänderungen",
    whoMaySign:
      "Durch Gesetz (Parlament) beschlossen; die Bürgerinnen und Bürger können sie nicht einleiten",
    outcome:
      "Die Wählerinnen und Wähler der betroffenen collectivités können befragt werden; die Schaffung oder Neugliederung erfolgt durch Gesetz.",
    concerns: "jede collectivité territoriale",
  },
  "fr-local-experimentation": {
    name: "Versuchsweise Abweichung einer collectivité von Gesetzen",
    whoMaySign:
      "Die collectivités territoriales oder ihre Zusammenschlüsse, wo ein Gesetz oder eine Verordnung es vorsieht",
    cannotChange:
      "Nicht, wo die wesentlichen Voraussetzungen für die Ausübung einer öffentlichen Freiheit oder eines verfassungsmässig garantierten Rechts betroffen sind.",
    outcome:
      "Die collectivité kann versuchsweise, für einen begrenzten Zweck und eine begrenzte Dauer, von den Gesetzen oder Verordnungen abweichen, die die Ausübung ihrer Zuständigkeiten regeln.",
    concerns: "jede collectivité territoriale",
  },
  "fr-local-overseas-status-change": {
    name: "Überseeische collectivité wechselt zwischen Status nach Art. 73 und Art. 74",
    whoMaySign:
      "Befragung, angeordnet vom Präsidenten der Republik auf Vorschlag der Regierung oder auf gemeinsamen Vorschlag beider Kammern",
    alsoRequired: [
      "der Wechsel wird nach Zustimmung der Wählerinnen und Wähler durch ein Organgesetz beschlossen",
    ],
    outcome:
      "Kein Wechsel von einem Regime zum anderen ohne vorherige Zustimmung der Wählerinnen und Wähler der betroffenen collectivité oder des betroffenen Teils.",
    concerns:
      "Guadeloupe, Guyane, Martinique, La Réunion, Mayotte, Saint-Barthélemy, Saint-Martin, Saint-Pierre-et-Miquelon, Wallis-et-Futuna, Französisch-Polynesien",
  },
  "fr-local-overseas-single-assembly": {
    name: "Überseedépartement und -region schliessen sich zu einer collectivité oder einer Versammlung zusammen",
    whoMaySign:
      "Befragung in den Formen von Art. 72-4 Abs. 2 (Präsident der Republik, auf Vorschlag der Regierung oder beider Kammern)",
    outcome:
      "Die Schaffung einer collectivité anstelle eines Départements und einer Region durch Gesetz, oder einer einzigen beratenden Versammlung für beide, erfordert die Zustimmung der dort eingetragenen Wählerinnen und Wähler.",
    concerns: "Überseedépartements und -regionen (Art. 73)",
  },
  "fr-local-overseas-own-rules": {
    name: "Überseeregion oder -département wird ermächtigt, eigene Regeln zu setzen",
    whoMaySign:
      "Die betroffene collectivité stellt den Antrag; die Ermächtigung erfolgt durch Gesetz oder Verordnung",
    cannotChange:
      "Staatsangehörigkeit, Bürgerrechte, Garantien der öffentlichen Freiheiten, Personenstand und Handlungsfähigkeit, Organisation der Justiz, Strafrecht und Strafverfahren, Aussenpolitik, Verteidigung, öffentliche Sicherheit und Ordnung, Währung, Kredit und Devisen, Wahlrecht.",
    outcome:
      "Die collectivité kann Gesetze anpassen oder in einer begrenzten Zahl von Bereichen eigene Regeln setzen.",
    concerns: "Überseedépartements und -regionen (Art. 73), für Abs. 3 ausser La Réunion",
  },
  "fr-local-corsica-proposals": {
    name: "Die Korsische Versammlung schlägt Änderungen von Gesetzen und Verordnungen vor",
    whoMaySign:
      "Die Assemblée de Corse, aus eigener Initiative, auf Ersuchen des Exekutivrats oder des Premierministers",
    alsoRequired: [
      "Status Korsikas: Seit dem 1. Januar 2018 ist die Collectivité de Corse eine collectivité mit Sonderstatus nach Art. 72 der Verfassung; sie ersetzt die frühere collectivité territoriale de Corse und die beiden Départements (CGCT L4421-1)",
      "die Collectivité kann auch durch begründeten Beschluss verlangen, vom Gesetzgeber zum Erlass von auf die Insel zugeschnittenen Regeln ermächtigt zu werden (L4422-16 II)",
      "ein Verfassungsgesetzentwurf «pour une Corse autonome au sein de la République» (neuer Art. 72-5) wurde von der Nationalversammlung am 23. Juni 2026 in erster Lesung angenommen, vom Senat in erster Lesung abgelehnt (26. Oktober 2026) und am 28. Oktober 2026 zur zweiten Lesung in der Versammlung eingereicht (n° 3423) und dem Rechtsausschuss überwiesen — siehe Beispiele",
    ],
    outcome:
      "Die Vorschläge gehen an den Premierminister, den Vertreter des Staates und (bei Gesetzesvorschlägen) an die Präsidenten der Nationalversammlung und des Senats; der Premierminister bestätigt den Eingang, und ein jährlicher öffentlicher Bericht nennt die gegebene Folge; die Vorschläge werden im Journal officiel veröffentlicht (L4422-17).",
    concerns: "Korsika",
  },
  "it-bill": {
    name: "Einen Gesetzentwurf einbringen",
    whoMaySign:
      "Die Regierung, jedes Mitglied der Kammern, die durch Verfassungsgesetz ermächtigten Organe (u. a. die Regionalräte, Art. 121) und das Volk (siehe it-popular-bill)",
    outcome: "Der Entwurf geht an die Kammern.",
  },
  "it-popular-bill": {
    name: "Volksgesetzentwurf (iniziativa popolare)",
    whoMaySign: "in die Wählerlisten eingetragenen Bürgerinnen und Bürgern",
    alsoRequired: [
      "ein in Artikel gegliederter Entwurf mit erläuterndem Bericht",
      "Unterschriftenbogen, die höchstens sechs Monate vor Einreichung des Vorschlags beglaubigt wurden (Gesetz 352/1970 Art. 49)",
      "beim Präsidenten einer der beiden Kammern eingereicht, der die Unterschriften prüft (Gesetz 352/1970 Art. 48)",
    ],
    outcome:
      "Die Kammer, bei der er eingeht, prüft und zählt die Unterschriften; danach liegt der Entwurf dem Parlament vor.",
  },
  "it-abrogative-referendum": {
    name: "Aufhebendes Referendum",
    whoMaySign: "Stimmberechtigten",
    alsoBy: "fünf Regionalräte",
    alsoRequired: [
      "Unterschriften innert drei Monaten nach Beglaubigung der Bogen beim Kassationsgerichtshof hinterlegt (Gesetz 352/1970 Art. 28)",
      "Begehren jedes Jahr zwischen dem 1. Januar und dem 30. September hinterlegt (Gesetz 352/1970 Art. 32)",
      "über die Zulässigkeit entscheidet der Verfassungsgerichtshof",
    ],
    cannotChange:
      "Steuer- und Haushaltsgesetze, Amnestie und Begnadigung, Ermächtigung zur Ratifikation internationaler Verträge.",
    outcome:
      "Ein Referendum wird angesetzt; der Vorschlag ist angenommen, wenn die Mehrheit der Stimmberechtigten teilgenommen hat und die Mehrheit der gültigen Stimmen erreicht ist.",
  },
  "it-petition": {
    name: "Petition an die Kammern",
    whoMaySign: "Alle Bürgerinnen und Bürger",
    outcome: "In der Verfassung nicht geregelt (behandelt nach der Geschäftsordnung jeder Kammer).",
  },
  "it-constitution": {
    name: "Änderung der Verfassung (und bestätigendes Referendum)",
    whoMaySign: "Stimmberechtigten, innert drei Monaten nach der Veröffentlichung",
    alsoBy: "ein Fünftel der Mitglieder einer Kammer oder fünf Regionalräte",
    alsoRequired: [
      "zwei aufeinanderfolgende Beratungen in jeder Kammer im Abstand von mindestens drei Monaten, absolute Mehrheit der Mitglieder in der zweiten Abstimmung",
    ],
    outcome:
      "Wird ein Referendum verlangt, wird das Gesetz nur verkündet, wenn es mit der Mehrheit der gültigen Stimmen angenommen wird; kein Referendum, wenn jede Kammer es in der zweiten Abstimmung mit zwei Dritteln angenommen hat.",
  },
  "it-local-special-statute": {
    name: "Autonomie mit Sonderstatut (fünf Regionen)",
    whoMaySign:
      "Statute durch Verfassungsgesetz erlassen (wer Änderungen vorschlagen kann, steht im jeweiligen Statut)",
    outcome:
      "Diese Regionen haben nach ihren Sonderstatuten besondere Formen und Bedingungen der Autonomie.",
    concerns:
      "Friaul-Julisch Venetien, Sardinien, Sizilien, Trentino-Alto Adige/Südtirol (Provinzen Trient und Bozen), Valle d'Aosta/Vallée d'Aoste",
  },
  "it-local-differentiated-autonomy": {
    name: "Wie eine Region mit ordentlichem Statut weitere Formen der Autonomie erhalten kann (differenzierte Autonomie)",
    whoMaySign:
      "Die betroffene Region ergreift die Initiative, nach Anhörung der lokalen Körperschaften",
    alsoRequired: [
      "eine Vereinbarung (intesa) zwischen Staat und Region, von den Kammern mit absoluter Mehrheit der Mitglieder gebilligt",
      "nur Bereiche von Art. 117 Abs. 3 sowie aus Abs. 2 die Buchstaben l) (Organisation der Friedensgerichte), n) und s)",
      "Verfahren nach Gesetz 86/2024 Art. 2: Der Initiativakt der Region geht an den Ministerpräsidenten und den Minister für regionale Angelegenheiten; Verhandlung, vom Ministerrat gebilligte Vorvereinbarung, Stellungnahme der Conferenza unificata (60 Tage), parlamentarische Leitlinien (90 Tage), von der Region gebilligte Schlussvereinbarung, dann ein Regierungsentwurf an die Kammern",
      "das Urteil 192/2024 des Verfassungsgerichtshofs hob Teile des Gesetzes 86/2024 auf: Übertragungen müssen bestimmte Funktionen betreffen, nicht ganze Bereiche, und die regionale Initiative muss im Licht des Subsidiaritätsprinzips begründet sein (Anmerkungen von Normattiva; Urteilsseite des Gerichtshofs https://www.cortecostituzionale.it/scheda-pronuncia/2024/192)",
    ],
    outcome:
      "Der Region können durch Staatsgesetz weitere besondere Formen und Bedingungen der Autonomie zuerkannt werden.",
    concerns: "jede Region mit ordentlichem Statut (z. B. Ligurien, Lombardei, Venetien)",
  },
  "it-local-regional-statute-referendum": {
    name: "Referendum über das Statut einer Region mit ordentlichem Statut",
    whoMaySign: "Stimmberechtigten der Region",
    alsoBy: "ein Fünftel des Regionalrats",
    signatureBase: "den Stimmberechtigten der Region (ein Fünfzigstel)",
    alsoRequired: [
      "das Statut wird vom Regionalrat mit absoluter Mehrheit in zwei Beratungen im Abstand von mindestens zwei Monaten beschlossen",
    ],
    outcome:
      "Das Statut wird nur verkündet, wenn es mit der Mehrheit der gültigen Stimmen angenommen wird. Jedes Statut regelt das Initiativ- und Referendumsrecht zu regionalen Gesetzen und Verwaltungsmassnahmen.",
    concerns: "jede Region mit ordentlichem Statut",
  },
  "it-local-new-region": {
    name: "Regionen zusammenlegen oder eine neue Region schaffen",
    whoMaySign:
      "Gemeinderäte, die mindestens ein Drittel der betroffenen Bevölkerung vertreten, verlangen es",
    alsoRequired: [
      "die neue Region muss mindestens eine Million Einwohnerinnen und Einwohner haben",
      "der Vorschlag muss in einem Referendum von der Mehrheit der betroffenen Bevölkerung angenommen werden",
      "ein Verfassungsgesetz, nach Anhörung der Regionalräte",
    ],
    outcome: "Die Zusammenlegung oder Schaffung erfolgt durch Verfassungsgesetz.",
    concerns: "jede Region",
  },
  "it-local-move-province-commune": {
    name: "Eine Provinz oder Gemeinde wechselt von einer Region in eine andere",
    whoMaySign: "Die Provinzen oder Gemeinden, die es verlangen",
    alsoRequired: [
      "Zustimmung der Mehrheit der Bevölkerung der betroffenen Provinz(en) und Gemeinde(n) in einem Referendum",
      "ein Gesetz der Republik, nach Anhörung der Regionalräte",
    ],
    outcome:
      "Die Provinz oder Gemeinde wird durch Gesetz von einer Region abgetrennt und einer anderen angegliedert.",
    concerns: "jede Provinz oder Gemeinde",
  },
  "it-local-provinces-communes": {
    name: "Neue Provinzen, neue Gemeinden und Grenzänderungen innerhalb einer Region",
    whoMaySign:
      "Provinzen: auf Initiative der Gemeinden; Gemeinden: die Region, nach Anhörung der betroffenen Bevölkerung",
    outcome:
      "Änderungen bei den Provinzen durch Gesetz der Republik; neue Gemeinden und Gemeindegrenzen durch Regionalgesetz.",
    concerns: "jede Region",
  },
  "it-local-liguria-popular-initiative": {
    name: "Ligurien: Volksinitiative für ein Regionalgesetz",
    whoMaySign: "Stimmberechtigten der Region",
    alsoBy:
      "mindestens zehn Gemeinden oder Gemeinden mit mindestens 50 000 Einwohnerinnen und Einwohnern, eine Provinz oder die Metropolitanstadt",
    cannotChange:
      "Organisation der regionalen Organe und Ämter, Status der Regionalratsmitglieder, Haushalt, Steuern, Finanzen, Landschafts- und Umweltschutzauflagen, internationale Abkommen der Region und Umsetzung von EU-Recht (Art. 10).",
    outcome:
      "Die Gesetzgebende Versammlung muss innert eines Jahres nach Einreichung endgültig entscheiden; die Initiative verfällt nicht mit dem Ende der Legislaturperiode.",
    concerns: "Ligurien",
  },
  "it-local-liguria-abrogative-referendum": {
    name: "Ligurien: regionales aufhebendes Referendum",
    whoMaySign: "in die Wählerlisten der letzten Regionalwahl eingetragenen Personen",
    signatureBase: "den in die Wählerlisten der letzten Regionalwahl Eingetragenen",
    alsoRequired: [
      "über die Zulässigkeit entscheidet das Ufficio di Presidenza des Regionalrats vor Beginn der Unterschriftensammlung, innert zwanzig Tagen (Art. 10)",
      "kein Begehren im Jahr vor dem Ende der Amtszeit der Versammlung oder in den sechs Monaten nach der Ansetzung von Wahlen",
      "höchstens drei Fragen pro Runde",
    ],
    cannotChange: "Die in Art. 10 Abs. 1 ausgeschlossenen Bereiche und Bestimmungen des Statuts.",
    outcome:
      "Der Präsident der Regionalregierung setzt das Referendum an; der Vorschlag ist angenommen, wenn die Mehrheit der Stimmberechtigten teilgenommen hat und die Mehrheit der gültigen Stimmen erreicht ist; bei Ablehnung kann dasselbe Begehren fünf Jahre lang nicht erneut eingereicht werden.",
    concerns: "Ligurien",
  },
  "it-local-liguria-consultative-referendum": {
    name: "Ligurien: konsultatives Referendum (obligatorisch für neue Gemeinden und Grenzänderungen)",
    whoMaySign:
      "Von der Gesetzgebenden Versammlung mit absoluter Mehrheit ihrer Mitglieder angesetzt; die Bürgerinnen und Bürger können es nicht selbst einleiten",
    outcome:
      "Das Referendum muss innert sechs Monaten nach dem Beschluss der Versammlung angesetzt werden; Gesetzesentwürfe über neue Gemeinden oder Änderungen von Gemeindegrenzen oder -namen werden immer der betroffenen Bevölkerung vorgelegt.",
    concerns: "Ligurien",
  },
  "it-local-sardinia-popular-initiative": {
    name: "Sardinien: Volksinitiative und regionale Referenden",
    whoMaySign: "Stimmberechtigten der Region",
    alsoBy: "ein Fünftel des Regionalrats",
    signatureBase:
      "den Stimmberechtigten der Region (ein Fünfzigstel), für ein Referendum über das Gesetz zur Regierungsform",
    alsoRequired: [
      "das Recht der Gesetzesinitiative steht auch dem sardischen Volk zu (Statut Art. 28)",
      "das Gesetz über die Regierungsform («statutarisches» Gesetz) regelt die Volksinitiative sowie das regionale aufhebende, vorschlagende und konsultative Referendum",
      "wurde dieses Gesetz mit zwei Dritteln des Rats angenommen, braucht das Referendum ein Dreissigstel der Stimmberechtigten",
    ],
    outcome:
      "Ein dem Referendum unterstelltes Gesetz zur Regierungsform wird nur verkündet, wenn es mit der Mehrheit der gültigen Stimmen angenommen wird.",
    concerns: "Sardinien",
  },
  "it-local-sardinia-statute-change": {
    name: "Sardinien: sein Sonderstatut (und seine Zuständigkeiten) ändern",
    whoMaySign: "Stimmberechtigten",
    alsoBy: "den Regionalrat",
    alsoRequired: [
      "es gilt das Verfahren für Verfassungsgesetze nach Art. 138",
      "Vorschläge von Regierung oder Parlament gehen zur Stellungnahme innert zwei Monaten an den Regionalrat; ist dessen Stellungnahme nach der ersten Annahme durch eine Kammer ablehnend, kann der Präsident der Region ein konsultatives Referendum ansetzen",
      "die Gesetzgebungszuständigkeiten der Region sind in Art. 3 aufgezählt (z. B. lokale Körperschaften, Land- und Forstwirtschaft, Raumplanung, Jagd und Fischerei, Tourismus)",
    ],
    cannotChange: "Angenommene Änderungen werden nie einem nationalen Referendum unterstellt.",
    outcome: "Das Statut wird durch Verfassungsgesetz der Republik geändert.",
    concerns: "Sardinien",
  },
  "it-local-trentino-suedtirol-statute-change": {
    name: "Trentino-Alto Adige/Südtirol: das Autonomiestatut ändern",
    whoMaySign:
      "Auch der Regionalrat, auf Vorschlag der Landtage der autonomen Provinzen Trient und Bozen; die Bürgerinnen und Bürger selbst haben dieses Recht nicht",
    alsoRequired: [
      "Änderungsentwürfe werden dem Regionalrat und den Landtagen zum Einvernehmen (intesa) mit absoluter Mehrheit über den in erster Beratung angenommenen Text vorgelegt; ohne Einvernehmen innert sechzig Tagen können die Kammern sie in der zweiten Abstimmung mit absoluter Mehrheit annehmen, ohne die bereits anerkannte Autonomie zu schmälern (Fassung in Kraft seit 23. Juni 2026, nach dem Verfassungsgesetz vom 18. Mai 2026 Nr. 2)",
    ],
    cannotChange: "Angenommene Änderungen werden nie einem nationalen Referendum unterstellt.",
    outcome: "Das Statut wird durch Verfassungsgesetz geändert.",
    concerns: "Trentino-Alto Adige/Südtirol (autonome Provinzen Trient und Bozen)",
  },
  "it-local-bolzano-trento-provincial-initiative-referendum": {
    name: "Bozen/Trient: Volksinitiative und Referenden auf Landesebene",
    whoMaySign: "Stimmberechtigten der Provinz",
    alsoBy: "ein Fünftel des Landtags",
    signatureBase: "den Stimmberechtigten der Provinz (ein Fünfzigstel)",
    alsoRequired: [
      "das Landesgesetz über die Regierungsform regelt die Volksinitiative für Landesgesetze sowie das aufhebende, vorschlagende und konsultative Landesreferendum",
      "wurde es mit zwei Dritteln des Landtags angenommen, braucht das Begehren ein Fünfzehntel der Stimmberechtigten",
    ],
    outcome:
      "Ein dem Referendum unterstelltes Gesetz wird nur verkündet, wenn es mit der Mehrheit der gültigen Stimmen angenommen wird.",
    concerns: "Autonome Provinzen Bozen/Südtirol und Trient",
  },
  "at-bill": {
    name: "Einen Gesetzesvorschlag einbringen",
    whoMaySign:
      "Mitglieder des Nationalrats, der Bundesrat oder ein Drittel seiner Mitglieder, die Bundesregierung; die Bürgerinnen und Bürger handeln über ein Volksbegehren (siehe at-volksbegehren)",
    outcome: "Der Vorschlag gelangt an den Nationalrat.",
  },
  "at-volksbegehren": {
    name: "Volksbegehren",
    whoMaySign:
      "Personen, die am letzten Tag des Eintragungszeitraums für den Nationalrat wahlberechtigt sind",
    alsoRequired: [
      "oder von je einem Sechstel der Stimmberechtigten dreier Länder",
      "zur Einleitung: Unterstützungserklärungen von Stimmberechtigten im Umfang von einem Promille der Wohnbevölkerung Österreichs laut letzter Volkszählung (VoBeG § 3 Abs. 2)",
      "Eintragungszeitraum von in der Regel acht aufeinanderfolgenden Tagen (VoBeG § 6 Abs. 3); vorher abgegebene Unterstützungserklärungen gelten als Eintragungen (VoBeG § 5 Abs. 4)",
      "muss eine durch Bundesgesetz zu regelnde Angelegenheit betreffen; kann als Gesetzesantrag gestellt werden",
    ],
    outcome:
      "Die Bundeswahlbehörde legt es dem Nationalrat vor; Volksbegehren haben auf der Tagesordnung Vorrang, die Ausschussberatung muss innert eines Monats nach Zuweisung beginnen und nach weiteren vier Monaten ist Bericht zu erstatten (GOG-NR § 24).",
  },
  "at-volksabstimmung": {
    name: "Volksabstimmung über ein vom Nationalrat beschlossenes Gesetz",
    whoMaySign:
      "Der Nationalrat durch Beschluss oder die Mehrheit seiner Mitglieder; die Bürgerinnen und Bürger können sie nicht verlangen",
    outcome: "Es entscheidet die unbedingte Mehrheit der gültigen Stimmen (Art. 45).",
  },
  "at-constitution": {
    name: "Änderung der Bundesverfassung",
    whoMaySign:
      "Der Nationalrat (zwei Drittel, bei Anwesenheit der Hälfte der Mitglieder); die Bürgerinnen und Bürger selbst haben dieses Recht nicht (ein Volksbegehren kann es vorschlagen)",
    alsoRequired: [
      "der Bundesrat muss mit zwei Dritteln zustimmen, wo die Gesetzgebungs- oder Vollziehungszuständigkeit der Länder eingeschränkt wird",
      "eine Gesamtänderung geht immer an eine Volksabstimmung des gesamten Bundesvolkes; eine Teiländerung nur, wenn ein Drittel der Mitglieder des Nationalrats oder des Bundesrats es verlangt",
    ],
    outcome:
      "Als Verfassungsgesetz beschlossen, nach einer allenfalls erforderlichen Volksabstimmung.",
  },
  "at-volksbefragung": {
    name: "Volksbefragung",
    whoMaySign:
      "Der Nationalrat, auf Antrag seiner Mitglieder oder der Bundesregierung nach Vorberatung im Hauptausschuss; die Bürgerinnen und Bürger können sie nicht verlangen",
    cannotChange:
      "Wahlen und Angelegenheiten, über die ein Gericht oder eine Verwaltungsbehörde zu entscheiden hat.",
    outcome: "Die Bundeswahlbehörde legt das Ergebnis dem Nationalrat und der Bundesregierung vor.",
  },
  "at-buergerinitiative": {
    name: "Parlamentarische Bürgerinitiative und Petition",
    whoMaySign:
      "österreichischen Staatsbürgerinnen und Staatsbürgern ab 16 Jahren (die erste unterzeichnende Person im Wählerverzeichnis)",
    alsoBy: "ein Mitglied des Nationalrats, als Petition",
    alsoRequired: [
      "muss schriftlich vorgelegt werden und eine Angelegenheit betreffen, die in Gesetzgebung oder Vollziehung Bundessache ist",
    ],
    outcome: "Der Präsident weist sie dem Ausschuss für Petitionen und Bürgerinitiativen zu.",
  },
  "at-individualantrag": {
    name: "Individualantrag an den Verfassungsgerichtshof gegen ein Gesetz",
    whoMaySign:
      "Eine Person, die behauptet, durch die Verfassungswidrigkeit unmittelbar in ihren Rechten verletzt zu sein, wenn das Gesetz ohne Gerichtsentscheidung oder Bescheid für sie wirksam geworden ist; auch eine Partei eines erstinstanzlichen Verfahrens im Rechtsmittelverfahren",
    outcome: "Der Verfassungsgerichtshof entscheidet über die Verfassungswidrigkeit des Gesetzes.",
  },
  "at-local-land-powers": {
    name: "Zuständigkeiten, die bei den Ländern bleiben, und die eigene Landesverfassung",
    whoMaySign:
      "Der Landtag (ein Landesverfassungsgesetz braucht in Tirol zwei Drittel der abgegebenen Stimmen, Tiroler Landesordnung Art. 38 Abs. 2)",
    cannotChange:
      "Eine Landesverfassung kann nur geändert werden, soweit die Bundesverfassung nicht berührt wird (Art. 99).",
    outcome:
      "Angelegenheiten, die nicht ausdrücklich dem Bund übertragen sind, verbleiben im selbständigen Wirkungsbereich der Länder; jedes Land kann seine Verfassung durch Landesverfassungsgesetz ändern.",
    concerns: "jedes Land",
  },
  "at-local-boundary-change": {
    name: "Grenzen zwischen den Ländern ändern",
    whoMaySign: "Der Bund und die betroffenen Länder, durch übereinstimmende Gesetze",
    alsoRequired: [
      "der Beschluss des Nationalrats braucht die Anwesenheit der Hälfte der Mitglieder und zwei Drittel der abgegebenen Stimmen, ausser bei Grenzbereinigungen",
      "Staatsverträge, die die Bundesgrenze ändern, brauchen die Zustimmung der betroffenen Länder",
    ],
    outcome:
      "Die Grenze ändert sich, sobald übereinstimmende Bundes- und Landesgesetze in Kraft sind.",
    concerns: "jedes Land",
  },
  "at-local-tirol-volksbegehren": {
    name: "Tirol: Volksbegehren auf Landesebene",
    whoMaySign: "zum Landtag Wahlberechtigten",
    alsoBy:
      "mindestens 40 Gemeinden oder die Stadt Innsbruck, auf Grund von Gemeinderatsbeschlüssen",
    alsoRequired: [
      "kann ein Gesetzesentwurf oder eine einfache Anregung sein; muss begründet sein",
      "Verfahren durch Landesgesetz geregelt (Frist in der Landesordnung nicht genannt)",
    ],
    outcome:
      "Die Landesregierung muss es unverzüglich dem Landtag vorlegen; wurde ein darauf beruhendes Gesetz in einer Volksabstimmung abgelehnt, darf dieselbe Angelegenheit fünf Jahre lang nicht erneut aufgeworfen werden.",
    concerns: "Tirol",
  },
  "at-local-tirol-volksabstimmung": {
    name: "Tirol: Volksabstimmung über ein vom Landtag beschlossenes Gesetz",
    whoMaySign: "zum Landtag Wahlberechtigten",
    alsoBy: "den Landtag oder mindestens 40 Gemeinden auf Grund von Gemeinderatsbeschlüssen",
    cannotChange:
      "Gesetze zur Abwendung eines offenkundigen, nicht wiedergutzumachenden Schadens, Gesetze zur Umsetzung von EU-Rechtsakten, Staatsverträgen oder Bundesvorschriften und Gesetze, die wegen einer Frist des Verfassungsgerichtshofs fällig sind.",
    outcome:
      "Das Gesetz ist abgelehnt, wenn mehr als 50 % der Stimmberechtigten teilgenommen haben und die Mehrheit der gültigen Stimmen dagegen ist; ein abgelehntes Gesetz darf nicht kundgemacht werden.",
    concerns: "Tirol",
  },
  "at-local-tirol-volksbefragung": {
    name: "Tirol: Volksbefragung, im ganzen Land oder in einem Teil des Landes",
    whoMaySign: "zum Landtag Wahlberechtigten",
    alsoBy:
      "den Landtag oder mindestens 40 Gemeinden; für einen Teil des Landes 25 % der dort mit Hauptwohnsitz Wahlberechtigten oder dessen Gemeinden",
    alsoRequired: [
      "für eine Befragung in einem Teil des Landes (mindestens eine Gemeinde): 25 Prozent der zum Landtag Wahlberechtigten mit Hauptwohnsitz in diesem Teil",
    ],
    cannotChange:
      "Angelegenheiten des eigenen Wirkungsbereichs einer Gemeinde und Angelegenheiten, die bestimmte Personen betreffen.",
    outcome: "Die Landesregierung muss die Volksbefragung durchführen.",
    concerns: "Tirol",
  },
  "gb-bill": {
    name: "Einen Gesetzentwurf einbringen (auch Private Members' Bills)",
    whoMaySign:
      "Regierungsmitglieder (Regierungsentwürfe); Abgeordnete und Peers, die nicht Minister sind (Private Members' Bills): 20 im Losverfahren gezogene Abgeordnete, jede und jeder Abgeordnete nach der Ten Minute Rule, jede und jeder Abgeordnete durch Vorlage (Standing Order No. 57). Die Bürgerinnen und Bürger selbst haben dieses Recht nicht.",
    outcome:
      "Wie Regierungsentwürfe müssen PMBs beide Kammern des Parlaments durchlaufen, um Gesetz zu werden; ausgeloste Entwürfe haben Vorrang an den für PMBs reservierten Freitagssitzungen.",
  },
  "gb-e-petition": {
    name: "E-Petition an die britische Regierung und das Parlament",
    whoMaySign:
      "britischen Staatsangehörigen und Einwohnerinnen und Einwohnern des Vereinigten Königreichs (erstellen und unterzeichnen); vor der Prüfung braucht die Petition fünf Unterstützende",
    alsoRequired: [
      "Muss eine klare Massnahme der britischen Regierung oder des Parlaments zu etwas verlangen, wofür sie zuständig sind",
      "Muss die Petitionsstandards erfüllen",
      "5 Unterstützende vor der Veröffentlichung",
    ],
    outcome:
      "10 000 Unterschriften: eine Antwort der britischen Regierung. 100 000 Unterschriften: vom Petitionsausschuss für eine Debatte geprüft und meist debattiert (eine allgemeine Debatte, keine Abstimmung über das Anliegen).",
  },
  "gb-recall": {
    name: "Abberufungspetition gegen ein Mitglied des Unterhauses",
    whoMaySign:
      "im Register der Parlamentswählerinnen und -wähler des Wahlkreises eingetragenen Personen (am letzten Tag der Unterzeichnungsfrist mindestens 18 Jahre alt)",
    signatureBase: "den wahlberechtigten eingetragenen Wählerinnen und Wählern im Wahlkreis",
    alsoRequired: [
      "Wird erst eröffnet, wenn eine Abberufungsbedingung erfüllt ist: eine Freiheitsstrafe nach Verurteilung, eine Suspendierung durch das Unterhaus von mindestens 10 Sitzungstagen / 14 Tagen nach einem Bericht des Committee on Standards oder eine Verurteilung wegen falscher Spesenabrechnungen; der Speaker macht dies bekannt",
    ],
    outcome:
      "Unterzeichnen mindestens 10 % gültig, verliert das Mitglied seinen Sitz und es findet eine Nachwahl statt (bei der es kandidieren kann).",
  },
  "gb-local-scotland-referendum-lock": {
    name: "Schottisches Parlament und Regierung: Abschaffung nur nach einem Referendum in Schottland",
    whoMaySign: "Das schottische Volk in einem Referendum",
    outcome:
      "Das Schottische Parlament und die Schottische Regierung dürfen nur auf Grund eines Entscheids des schottischen Volkes in einem Referendum abgeschafft werden.",
    concerns: "Schottland",
  },
  "gb-local-scotland-s30-order": {
    name: "Ändern, was dem Schottischen Parlament vorbehalten ist (section 30 order)",
    whoMaySign:
      "Seine Majestät durch Order in Council (Schedule 5 bestimmt die vorbehaltenen Angelegenheiten). Die Bürgerinnen und Bürger selbst haben dieses Recht nicht.",
    outcome:
      "Schedules 4 und 5 (geschützte Erlasse und vorbehaltene Angelegenheiten) können geändert werden, wodurch sich ändert, worüber das Schottische Parlament Gesetze erlassen darf; ein Act des Schottischen Parlaments verliert seine Wirkung nicht schon deshalb, weil eine spätere Änderung die Angelegenheit aus seiner Zuständigkeit nimmt.",
    concerns: "Schottland",
  },
  "gb-local-scotland-petition": {
    name: "Petition an das Schottische Parlament",
    whoMaySign:
      "Jede Person oder Organisation (keine Alters- oder Wohnsitzvoraussetzung); Mitglieder des Schottischen Parlaments können keine einreichen, aber unterstützen",
    alsoRequired: [
      "Muss eine übertragene (devolved) Angelegenheit betreffen, die für das ganze Land relevant ist",
      "Die petitionierende Person sollte zuerst mindestens 1 Mitglied des Schottischen Parlaments oder die Schottische Regierung kontaktieren",
      "Angaben nach Standing Orders Regel 15.4.2",
    ],
    outcome:
      "Vom Public Petitions Committee geprüft, ob sie Unterschriften sammelt oder nicht; der Ausschuss kann Beweise erheben, sie an einen anderen Ausschuss überweisen, der Schottischen Regierung Massnahmen empfehlen, eine Debatte im Plenum verlangen oder sie abschliessen.",
    concerns: "Schottland",
  },
  "gb-local-wales-referendum-lock": {
    name: "Senedd und walisische Regierung: Abschaffung nur nach einem Referendum in Wales",
    whoMaySign: "Das walisische Volk in einem Referendum",
    outcome:
      "Der Senedd und die walisische Regierung dürfen nur auf Grund eines Entscheids des walisischen Volkes in einem Referendum abgeschafft werden.",
    concerns: "Wales",
  },
  "gb-local-wales-petition": {
    name: "Petition an den Senedd",
    whoMaySign:
      "allen, je einmal (eine Person oder Organisation mit Adresse in Wales erstellt sie, mit 2 Unterstützenden)",
    alsoRequired: [
      "Muss eine bestimmte Massnahme des Senedd oder der walisischen Regierung zu etwas verlangen, wofür sie zuständig sind",
    ],
    outcome:
      "Über 250 Unterschriften: vom Petitionsausschuss geprüft. Über 10 000: Der Ausschuss erwägt, eine Debatte im Plenarsaal des Senedd zu verlangen.",
    concerns: "Wales",
  },
  "gb-local-ni-poll": {
    name: "Abstimmung über den Status Nordirlands (Northern Ireland Act 1998, s. 1 und Sch. 1)",
    whoMaySign:
      "Die in der Verordnung des Secretary of State bestimmten Stimmberechtigten; die Abstimmung wird vom Secretary of State angeordnet",
    alsoRequired: [
      "Nicht früher als sieben Jahre nach einer früheren Abstimmung nach dem Schedule",
    ],
    outcome:
      "Nordirland bleibt Teil des Vereinigten Königreichs und hört nicht ohne die Zustimmung einer Mehrheit der Abstimmenden in einer solchen Abstimmung auf, es zu sein; wünscht die Mehrheit, Teil eines vereinigten Irlands zu werden, legt der Secretary of State dem Parlament zwischen den beiden Regierungen vereinbarte Vorschläge vor.",
    concerns: "Nordirland",
  },
  "gb-local-england-combined-authority": {
    name: "Lokal getragener Vorschlag für eine Combined Authority (englische Devolution)",
    whoMaySign:
      "Die lokale(n) Behörde(n), die den Vorschlag ausarbeiten (constituent councils), nach Anhörung der zuständigen Stellen; oder ein Vorschlag, dem die constituent councils grundsätzlich zugestimmt haben. Die Einwohnerinnen und Einwohner selbst haben dieses Recht nicht.",
    alsoRequired: [
      "Der Secretary of State hält den gesetzlichen Test für erfüllt: angemessen im Hinblick auf die Notwendigkeit einer wirksamen und zweckmässigen Kommunalverwaltung in den Zuständigkeitsbereichen",
      "Anhörungspflicht",
    ],
    outcome:
      "Der Secretary of State kann durch Verordnung eine Combined Authority errichten, die den Vorschlag mit oder ohne Änderungen umsetzt.",
    concerns: "jedes Gebiet Englands",
  },
  "gb-local-england-mayor-request": {
    name: "Anträge von Bürgermeistern auf Gesetzesänderungen (englische Devolution)",
    whoMaySign:
      "Eine oder mehrere Bürgermeisterinnen oder Bürgermeister etablierter mayoral strategic authorities (EMSAs). Die Einwohnerinnen und Einwohner selbst haben dieses Recht nicht.",
    outcome:
      "Der Secretary of State muss innert sechs Monaten entscheiden, wie er antwortet, und den Bürgermeistern den Entscheid und die Gründe mitteilen.",
    concerns: "etablierte mayoral strategic authorities in England",
  },
  "es-bill": {
    name: "Gesetzesinitiative",
    whoMaySign:
      "Die Regierung, der Kongress und der Senat; die Parlamente der Autonomen Gemeinschaften können die Regierung um einen Gesetzentwurf ersuchen oder dem Präsidium des Kongresses einen Entwurf übermitteln. (Bürgerinnen und Bürger: siehe Volksinitiative.)",
    outcome:
      "Der Entwurf wird nach der Verfassung und den Geschäftsordnungen der Kammern behandelt.",
  },
  "es-popular-initiative": {
    name: "Volksgesetzesinitiative (iniciativa legislativa popular)",
    whoMaySign: "volljährigen spanischen Staatsangehörigen im Wählerverzeichnis (Censo Electoral)",
    alsoRequired: [
      "eine Promotorenkommission (Comisión Promotora) reicht den Text ein",
      "Zulassung durch das Präsidium des Kongresses (15 Tage) vor der Sammlung",
      "Frist kann bei höherer Gewalt um 3 Monate verlängert werden",
      "Unterschriften können auch elektronisch gesammelt werden",
    ],
    cannotChange:
      "Bereiche des Organgesetzes, Steuern, internationale Angelegenheiten, das Begnadigungsrecht sowie die Bereiche der Art. 131 und 134.1 der Verfassung (Wirtschaftsplanung; Staatshaushalt)",
    outcome:
      "Sind die Unterschriften bescheinigt, ordnet das Präsidium die Veröffentlichung an, und der Entwurf muss innert sechs Monaten zur Beratung (toma en consideración) auf die Tagesordnung des Plenums; eine von der Promotorenkommission bestimmte Person wird zuerst im Ausschuss angehört. Gegen die Nichtzulassung kann mit recurso de amparo beim Verfassungsgericht vorgegangen werden. Die Initiative verfällt nicht bei Auflösung der Kammern.",
  },
  "es-consultative-referendum": {
    name: "Konsultatives Referendum",
    whoMaySign:
      "Vom König auf Vorschlag des Regierungspräsidenten angesetzt, nach vorheriger Ermächtigung durch den Kongress. Die Bürgerinnen und Bürger können es nicht selbst verlangen.",
    outcome:
      "Politische Entscheidungen von besonderer Tragweite werden allen Bürgerinnen und Bürgern in einem konsultativen Referendum vorgelegt.",
  },
  "es-constitution": {
    name: "Verfassungsänderung (ordentliches Verfahren)",
    whoMaySign:
      "Initiative nach Art. 87.1–2 (Regierung, Kongress, Senat, Parlamente der Autonomen Gemeinschaften); die Volksinitiative (Art. 87.3) gehört nicht zu den genannten Wegen. Die Bürgerinnen und Bürger selbst haben dieses Recht nicht.",
    outcome:
      "Drei Fünftel jeder Kammer (oder ersatzweise absolute Mehrheit des Senats und zwei Drittel des Kongresses); danach ein Ratifikationsreferendum, wenn ein Zehntel der Mitglieder einer Kammer es innert fünfzehn Tagen verlangt.",
  },
  "es-constitution-total": {
    name: "Gesamtrevision oder Revision von Kernteilen der Verfassung",
    whoMaySign:
      "Initiative nach Art. 166; Zustimmung beider Kammern, Auflösung, neu gewählte Kammern, dann alle Stimmberechtigten in einem obligatorischen Referendum",
    outcome:
      "Zwei Drittel jeder Kammer billigen den Grundsatz; die Cortes werden aufgelöst; die neuen Kammern bestätigen und beschliessen den Text mit zwei Dritteln; danach wird er einem Ratifikationsreferendum unterbreitet.",
  },
  "es-petition": {
    name: "Petitionsrecht",
    whoMaySign:
      "Jede natürliche oder juristische Person, unabhängig von der Staatsangehörigkeit, einzeln oder gemeinsam (Verfassung: alle Spanierinnen und Spanier; Angehörige der Streitkräfte nur einzeln)",
    alsoRequired: [
      "Schriftlich, mit Angabe der petitionierenden Person, des Gegenstands und des Adressaten; gemeinsame Petitionen von allen Petitionierenden mit Vor- und Nachnamen unterzeichnet",
    ],
    cannotChange: "Anliegen, für die die Rechtsordnung ein besonderes anderes Verfahren vorsieht",
    outcome:
      "Nach der Zulassung muss die Behörde innert drei Monaten antworten und die Antwort mitteilen; ist die Petition begründet, muss sie handeln, gegebenenfalls auch durch Einleitung von Verfahren zum Erlass einer allgemeinen Bestimmung.",
  },
  "es-unconstitutionality-appeal": {
    name: "Verfassungswidrigkeitsbeschwerde gegen ein Gesetz",
    whoMaySign: "Mitgliedern des Kongresses (oder 50 Senatorinnen und Senatoren)",
    alsoBy:
      "den Regierungspräsidenten, den Bürgerbeauftragten (Defensor del Pueblo) sowie das Exekutivorgan einer Autonomen Gemeinschaft und gegebenenfalls deren Parlament",
    alsoRequired: [
      "Einzelpersonen können für ihre eigenen Rechte einen recurso de amparo einlegen, nicht diese Beschwerde",
    ],
    outcome:
      "Das Verfassungsgericht entscheidet; eine Erklärung der Verfassungswidrigkeit betrifft das Gesetz (Art. 161.1.a).",
  },
  "es-local-autonomy-access-143": {
    name: "Zugang zur Selbstregierung als Autonome Gemeinschaft (ordentlicher Weg)",
    whoMaySign:
      "Alle betroffenen Provinzräte (oder das inselübergreifende Organ) und zwei Drittel der Gemeinden, deren Bevölkerung mindestens die Mehrheit der Wählerschaft jeder Provinz oder Insel ausmacht",
    alsoRequired: ["Bei Misserfolg erst nach fünf Jahren wiederholbar"],
    outcome:
      "Das Gebiet kann zur Selbstregierung gelangen und nach Titel VIII und seinem Statut eine Autonome Gemeinschaft bilden.",
    concerns:
      "jede Gruppe von Provinzen, jedes Inselgebiet oder jede Provinz mit historischer regionaler Identität",
  },
  "es-local-autonomy-access-151": {
    name: "Zugang zur vollen Selbstregierung mit Referenden (Weg nach Art. 151)",
    whoMaySign:
      "Provinzräte (oder inselübergreifende Organe) und drei Viertel der Gemeinden jeder Provinz (Mehrheit der jeweiligen Wählerschaft), bestätigt durch die Wählerinnen und Wähler jeder Provinz",
    alsoRequired: [
      "Initiative in einem Referendum mit absoluter Mehrheit der Wählerinnen und Wähler jeder Provinz bestätigt",
      "Statutsentwurf in einem weiteren Referendum in jeder Provinz angenommen",
    ],
    outcome:
      "Eine Versammlung der Abgeordneten und Senatorinnen und Senatoren des Gebiets arbeitet das Statut aus, im Einvernehmen mit dem Verfassungsausschuss des Kongresses; es geht in den Provinzen zum Referendum und danach zur Ratifikationsabstimmung beider Kammern; der König sanktioniert und verkündet es als Gesetz.",
    concerns: "jede Gruppe von Provinzen",
  },
  "es-local-statute-reform": {
    name: "Reform eines Autonomiestatuts (allgemeine Regel)",
    whoMaySign: "Wie im jeweiligen Statut festgelegt",
    outcome:
      "Die Reform folgt dem Verfahren des Statuts selbst und erfordert in jedem Fall die Zustimmung der Cortes Generales durch ein Organgesetz.",
    concerns: "jede Autonome Gemeinschaft",
  },
  "es-local-catalonia-statute-reform": {
    name: "Reform des Autonomiestatuts von Katalonien (auch Vorschläge von Bürgerinnen und Bürgern und Gemeinden)",
    whoMaySign:
      "wahlberechtigten Bürgerinnen und Bürgern Kataloniens, die das Parlament auffordern, die Initiative zu ergreifen",
    alsoBy:
      "ein Fünftel der Abgeordneten des Parlaments von Katalonien, die Regierung der Generalitat oder 20 % der Gemeindeplenen, die 20 % der Bevölkerung vertreten (und, für andere Titel als I und II, die Cortes Generales)",
    alsoRequired: [
      "Zwei Drittel der Mitglieder des Parlaments von Katalonien",
      "Ratifikation/Zustimmung der Cortes Generales durch ein Organgesetz",
      "Positives Referendum der Wählerinnen und Wähler Kataloniens (für andere Titel als I und II innert höchstens sechs Monaten angesetzt)",
    ],
    outcome:
      "Titel I und II: zwei Drittel des Parlaments, Konsultation der Cortes Generales, Ratifikation durch Organgesetz und ein Referendum; erklären sich die Cortes innert 30 Tagen für betroffen, gilt das Verfahren nach Art. 223. Ein abgelehnter Vorschlag kann ein Jahr lang nicht erneut beraten werden.",
    concerns: "Katalonien",
  },
  "es-local-municipal-initiative": {
    name: "Kommunale Volksinitiative",
    whoMaySign: "bei Gemeindewahlen stimmberechtigten Einwohnerinnen und Einwohnern (vecinos)",
    signatureBase:
      "den Einwohnerinnen und Einwohnern der Gemeinde (20 % bis 5000 Einwohner; 15 % von 5001 bis 20 000; 10 % ab 20 001)",
    alsoRequired: [
      "Rechtmässigkeitsbericht des Gemeindesekretärs (und des Rechnungsprüfers, wo die Finanzen betroffen sind)",
      "Unbeschadet der regionalen Gesetzgebung",
    ],
    outcome:
      "Die Initiative muss im Gemeindeplenum beraten und abgestimmt werden; sie kann einen Vorschlag für eine lokale Volksbefragung nach Art. 71 enthalten.",
    concerns: "jede Gemeinde",
  },
  "es-local-popular-consultation": {
    name: "Lokale Volksbefragung (consulta popular)",
    whoMaySign:
      "Die Bürgermeisterin oder der Bürgermeister, nach einem Beschluss des Plenums mit absoluter Mehrheit und Genehmigung der Landesregierung",
    cannotChange: "Kommunalfinanzen (Hacienda local)",
    outcome:
      "Angelegenheiten in der eigenen Zuständigkeit der Gemeinde und von lokalem Charakter, die besonders bedeutsam sind, werden einer Volksbefragung unterbreitet.",
    concerns: "jede Gemeinde",
  },
  "dk-bill": {
    name: "Gesetzesinitiative",
    whoMaySign:
      "Jedes Mitglied des Folketing; der König (die Regierung) kann Gesetzentwürfe einbringen lassen. Die Bürgerinnen und Bürger selbst haben dieses Recht nicht (siehe Bürgervorschlag).",
    outcome:
      "Ein Gesetzentwurf kann erst nach drei Lesungen im Folketing endgültig angenommen werden; nicht endgültig angenommene Entwürfe verfallen bei einer Neuwahl oder am Ende des Parlamentsjahres.",
  },
  "dk-citizens-proposal": {
    name: "Bürgervorschlag (borgerforslag)",
    whoMaySign: "Personen, die bei Folketing-Wahlen stimmberechtigt sind (mit MitID identifiziert)",
    alsoRequired: [
      "3 bis 10 stimmberechtigte Mitinitiantinnen und Mitinitianten müssen innert 14 Tagen bestätigen",
      "Ein Vorschlag, dessen Vereinbarkeit mit der Verfassung unklar ist, wird mit einem Hinweis versehen und darf selbst mit 50 000 Unterstützenden nicht eingebracht werden",
    ],
    outcome:
      "Mit 50 000 Unterstützenden innert 180 Tagen kann er als Entschliessungsantrag (beslutningsforslag) eingebracht werden und wird behandelt und meist abgestimmt; er wird nicht automatisch eingebracht: Eine Partei im Folketing muss ihn vorlegen, weil nur Mitglieder und Ministerinnen und Minister Vorschläge einbringen können. Das Folketing kann die Behandlung stattdessen mit einem Ausschussbericht (beretning) abschliessen.",
  },
  "dk-minority-referendum": {
    name: "Referendum über ein angenommenes Gesetz auf Verlangen eines Drittels des Folketing",
    whoMaySign:
      "Ein Drittel der Mitglieder des Folketing, schriftlich, innert drei Werktagen nach der endgültigen Annahme",
    cannotChange:
      "Finanz- und Bewilligungsgesetze, Staatsanleihen, Personal-, Besoldungs- und Pensionsgesetze, Einbürgerung, Enteignung, direkte und indirekte Steuern, Gesetze zur Erfüllung bestehender vertraglicher Verpflichtungen sowie Gesetze nach §§ 8–11 und § 19 (sofern nicht ein besonderes Gesetz es vorsieht); Verfassungsänderungen folgen § 88",
    outcome:
      "Zieht das Folketing den Entwurf nicht innert fünf Werktagen zurück, findet 12–18 Werktage nach der Verkündung ein Referendum statt; der Entwurf fällt, wenn eine Mehrheit der Abstimmenden und mindestens 30 Prozent aller Stimmberechtigten dagegen stimmen.",
  },
  "dk-constitution": {
    name: "Verfassungsänderung",
    whoMaySign:
      "Das Folketing nimmt den Vorschlag an und die Regierung beschliesst, ihn weiterzuverfolgen; nach allgemeinen Wahlen nimmt das neue Folketing ihn unverändert an; danach stimmen alle Folketing-Wählerinnen und -Wähler ab",
    outcome:
      "Angenommen, wenn eine Mehrheit der Abstimmenden und mindestens 40 Prozent aller Stimmberechtigten dafür stimmen und der König zustimmt.",
  },
  "dk-local-greenland-takeover": {
    name: "Grönland übernimmt Zuständigkeitsbereiche",
    whoMaySign:
      "Die grönländische Selbstregierung (Inatsisartut / Naalakkersuisut); für Bereiche, die nicht im Anhang stehen, durch Vereinbarung von Naalakkersuisut und der dänischen Regierung",
    outcome:
      "Bereiche der Liste I gehen zu von der Selbstregierung festgelegten Zeitpunkten an sie über; Liste II zu von ihr nach Verhandlung mit den Reichsbehörden festgelegten Zeitpunkten; die Selbstregierung hat dann in den übernommenen Bereichen die gesetzgebende und vollziehende Gewalt und finanziert sie.",
    concerns: "Grönland",
  },
  "dk-local-greenland-art21": {
    name: "Entscheid über die Unabhängigkeit Grönlands (Selbstregierungsgesetz § 21)",
    whoMaySign:
      "Das grönländische Volk; eine Vereinbarung zwischen Naalakkersuisut und der dänischen Regierung mit Zustimmung von Inatsisartut, in einem Referendum in Grönland angenommen und mit Zustimmung des Folketing",
    outcome:
      "Es werden Verhandlungen zwischen der Regierung und Naalakkersuisut aufgenommen; eine Vereinbarung braucht die Zustimmung von Inatsisartut, die Annahme in einem Referendum in Grönland und die Zustimmung des Folketing.",
    concerns: "Grönland",
  },
  "dk-local-faroe-home-rule": {
    name: "Färöische Selbstverwaltung: Übernahme besonderer färöischer Angelegenheiten (Gesetz von 1948)",
    whoMaySign: "Die färöische Selbstverwaltung (das Løgting und das Landsstyre)",
    outcome:
      "Angelegenheiten der Liste A können sofort oder später, nach ihrem Entscheid, samt den zugehörigen Ausgaben an die Selbstverwaltung übergehen; Angelegenheiten der Liste B werden durch Verhandlung geregelt.",
    concerns: "Färöer",
  },
  "dk-local-faroe-takeover": {
    name: "Färöische Behörden übernehmen Angelegenheiten und Bereiche (Übernahmegesetz 2005)",
    whoMaySign: "Die färöischen Behörden",
    cannotChange:
      "Die Verfassung, die Staatsangehörigkeit, das Oberste Gericht, Aussen-, Sicherheits- und Verteidigungspolitik, Währungs- und Geldpolitik",
    outcome:
      "Angelegenheiten und Bereiche gehen zu von den färöischen Behörden festgelegten Zeitpunkten an sie über (Liste I: nach Verhandlung mit den dänischen Behörden); die färöischen Behörden haben dann darin die gesetzgebende und vollziehende Gewalt und übernehmen die zugehörigen Ausgaben.",
    concerns: "Färöer",
  },
  "fi-bill": {
    name: "Einbringung von Gesetzentwürfen",
    whoMaySign:
      "Die Regierung (Regierungsvorlagen) und die Abgeordneten (Gesetzesinitiativen); die Bürgerinnen und Bürger über die Bürgerinitiative (§ 53)",
    outcome: "In einem Ausschuss vorbereitet, bevor das Plenum abschliessend berät (§ 40).",
  },
  "fi-citizens-initiative": {
    name: "Bürgerinitiative an das Parlament",
    whoMaySign: "stimmberechtigten finnischen Staatsangehörigen",
    alsoRequired: [
      "von mindestens fünf solchen Staatsangehörigen (den Verantwortlichen) gestartet",
      "Enthält einen Gesetzentwurf oder einen Vorschlag, die Ausarbeitung eines Gesetzes zu beginnen, mit Begründung; nur ein Gegenstand",
      "Unterschriften von der Behörde für digitale Dienste und Bevölkerungsdaten geprüft",
      "Innert eines Jahres nach dem Entscheid der Behörde dem Parlament eingereicht, sonst verfällt sie",
    ],
    outcome:
      "Das Parlament behandelt die Initiative (die Verfassung gibt das Recht, sie einzureichen; das Parlament entscheidet).",
  },
  "fi-consultative-referendum": {
    name: "Konsultatives Referendum",
    whoMaySign:
      "Vom Parlament durch Erlass eines Gesetzes beschlossen. Die Bürgerinnen und Bürger können es nicht selbst verlangen.",
    outcome:
      "Das Gesetz legt den Zeitpunkt des Referendums und die Antwortmöglichkeiten fest; das Referendum ist konsultativ.",
  },
  "fi-constitution": {
    name: "Verfassungsänderung",
    whoMaySign: "Wie bei Gesetzentwürfen (Regierung, Abgeordnete)",
    outcome:
      "Bis nach den nächsten Parlamentswahlen zurückgestellt und dann mit zwei Dritteln angenommen; oder mit fünf Sechsteln für dringlich erklärt und mit zwei Dritteln angenommen. Ein Referendum ist nicht vorgesehen.",
  },
  "fi-local-aland-autonomy-amendment": {
    name: "Änderung des Gesetzes über die Selbstverwaltung Ålands",
    whoMaySign:
      "Das finnische Parlament und das åländische Parlament (Lagting), durch übereinstimmende Beschlüsse",
    alsoRequired: [
      "Finnisches Parlament: das Verfahren für Verfassungsänderungen",
      "Åländisches Parlament: mindestens zwei Drittel der abgegebenen Stimmen",
    ],
    outcome:
      "Das Selbstverwaltungsgesetz wird nur mit Zustimmung beider Parlamente geändert, aufgehoben oder davon abgewichen.",
    concerns: "Åland",
  },
  "fi-local-aland-delegation": {
    name: "Übertragung weiterer Gesetzgebungsbefugnisse an Åland",
    whoMaySign: "Das finnische Parlament durch Gesetz, mit Zustimmung des åländischen Parlaments",
    outcome:
      "Die Gesetzgebungsbefugnis für die in § 29 Abs. 1 aufgezählten Angelegenheiten (Bevölkerungsregister; Handels-, Vereins- und Schiffsregister; bestimmte Renten und Sozialversicherungen; übrige Alkoholgesetzgebung; Bank- und Kreditwesen; Arbeitsverträge) kann ganz oder teilweise an Åland übertragen werden.",
    concerns: "Åland",
  },
  "fi-local-aland-initiative": {
    name: "Initiative des åländischen Parlaments zur Staatsgesetzgebung",
    whoMaySign: "Das åländische Parlament; die Regierung Ålands für Verordnungen und Vorschriften",
    outcome:
      "Die finnische Regierung legt die Initiative dem finnischen Parlament zur Beratung vor.",
    concerns: "Åland",
  },
  "fi-local-municipal-initiative": {
    name: "Initiativrecht in der Gemeinde",
    whoMaySign:
      "Einwohnerinnen und Einwohner der Gemeinde, dort tätige Körperschaften und Stiftungen, Eigentümer oder Besitzer von Grundstücken dort; Nutzerinnen und Nutzer einer Dienstleistung zu dieser Dienstleistung",
    outcome:
      "Die getroffenen Massnahmen werden den Initiantinnen und Initianten mitgeteilt; der Rat wird mindestens einmal jährlich über alle Initiativen und die getroffenen Massnahmen informiert.",
    concerns: "jede Gemeinde",
  },
  "fi-local-referendum-initiative": {
    name: "Initiative für eine Gemeindeabstimmung",
    whoMaySign: "Einwohnerinnen und Einwohnern der Gemeinde ab 15 Jahren",
    signatureBase: "den Einwohnerinnen und Einwohnern der Gemeinde ab 15 Jahren",
    outcome:
      "Der Gemeinderat entscheidet unverzüglich, ob die Abstimmung durchgeführt wird; Gemeindeabstimmungen sind nicht bindend und richtungweisend.",
    concerns: "jede Gemeinde",
  },
  "se-bill": {
    name: "Recht, im Reichstag Vorschläge einzubringen",
    whoMaySign:
      "Die Regierung und jedes Mitglied des Reichstags. Die Bürgerinnen und Bürger selbst haben dieses Recht nicht.",
    outcome: "Vorschläge werden nach dem Reichstagsgesetz behandelt.",
  },
  "se-consultative-referendum": {
    name: "Landesweites konsultatives Referendum",
    whoMaySign:
      "Der Reichstag, durch Gesetz. Die Bürgerinnen und Bürger können es nicht selbst verlangen.",
    outcome:
      "Bestimmungen über die Durchführung eines landesweiten konsultativen Referendums werden durch Gesetz erlassen (das in der Vorlage genannte «Kap. 8 Art. 4» entspricht im geltenden Text Kap. 8 Art. 2 Ziff. 5).",
  },
  "se-constitution": {
    name: "Erlass von Grundgesetzen",
    whoMaySign: "Wie bei Vorschlägen (Regierung, Mitglieder)",
    outcome:
      "Zwei gleichlautende Beschlüsse mit einer allgemeinen Wahl dazwischen (mindestens neun Monate zwischen der ersten Vorlage und der Wahl, es sei denn, der Verfassungsausschuss gewährt mit fünf Sechsteln eine Ausnahme).",
  },
  "se-constitution-referendum": {
    name: "Verbindliches Referendum über einen ruhenden Grundgesetzvorschlag",
    whoMaySign:
      "Ein Antrag von mindestens einem Zehntel der Mitglieder, unterstützt von mindestens einem Drittel der Mitglieder, innert fünfzehn Tagen",
    outcome:
      "Findet zusammen mit der allgemeinen Wahl statt; der Vorschlag ist abgelehnt, wenn eine Mehrheit dagegen stimmt und die Nein-Stimmen mehr als die Hälfte der gültigen Stimmen bei der Wahl ausmachen; andernfalls nimmt der Reichstag ihn zur abschliessenden Beratung auf.",
  },
  "se-local-citizens-proposal": {
    name: "Bürgervorschlag an den Gemeinde- oder Regionalrat (medborgarförslag)",
    whoMaySign:
      "Alle, die in der Gemeinde (oder einer Gemeinde der Region) als wohnhaft gemeldet sind, und EU-Bürgerinnen und -Bürger nach Kap. 1 § 5, wo der Rat dies zugelassen hat",
    alsoRequired: [
      "Der Rat (fullmäktige) muss beschlossen haben, Bürgervorschläge zuzulassen; seine Geschäftsordnung regelt die Behandlung",
    ],
    outcome: "Die Angelegenheit wird im Rat (fullmäktige) aufgegriffen.",
    concerns: "jede Gemeinde oder Region",
  },
  "se-local-referendum-initiative": {
    name: "Volksinitiative für ein beratendes Gemeinde- oder Regionalreferendum (folkinitiativ)",
    whoMaySign:
      "stimmberechtigten Mitgliedern der Gemeinde oder Region (Gesetz über kommunale Referenden 1994:692)",
    signatureBase: "den stimmberechtigten Mitgliedern der Gemeinde oder Region",
    alsoRequired: ["handschriftliche Unterschriften mit Name, Personennummer und Adresse"],
    outcome:
      "Der Rat muss ein Referendum beschliessen, wenn er über die Frage entscheiden kann und nicht mindestens zwei Drittel der anwesenden Mitglieder gegen den Vorschlag stimmen.",
    concerns: "jede Gemeinde oder Region",
  },
  "se-local-boundary-change": {
    name: "Antrag auf Änderung von Gemeinde- oder Regionsgrenzen (Teilung, Zusammenschluss, Übertragung)",
    whoMaySign:
      "Eine Gemeinde oder ein Mitglied einer von der Änderung betroffenen Gemeinde (für Regionen: eine Region oder ein Mitglied einer Region; Anträge an das Kammarkollegiet)",
    outcome:
      "Die Regierung kann die Änderung beschliessen, wenn davon auszugehen ist, dass sie dauerhafte Vorteile bringt; das Kammarkollegiet entscheidet über kleinere Änderungen oder kann den Antrag ablehnen; wenn Anlass besteht, wird eine besondere Erhebung der Meinung der Bevölkerung durchgeführt.",
    concerns: "jede Gemeinde oder Region",
  },
  "no-bill": {
    name: "Einen Gesetzentwurf vorschlagen",
    whoMaySign:
      "Mitglieder des Storting oder die Regierung durch ein Mitglied des Staatsrats. Die Bürgerinnen und Bürger selbst haben dieses Recht nicht.",
    outcome:
      "Zwei Beratungen im Abstand von mindestens drei Tagen; wird er vom Storting in zwei aufeinanderfolgenden Sitzungen angenommen, geht er zur königlichen Sanktion an den König.",
  },
  "no-constitution": {
    name: "Verfassungsänderung",
    whoMaySign:
      "Ein Vorschlag, der dem ersten, zweiten oder dritten Storting nach einer Wahl vorgelegt wird (von Mitgliedern; der Text nennt keine anderen Antragstellenden)",
    cannotChange: "Die in der Verfassung verkörperten Grundsätze und ihr Geist",
    outcome:
      "Vom ersten, zweiten oder dritten Storting nach der folgenden Wahl mit Zustimmung von zwei Dritteln beschlossen; ein Referendum ist nicht vorgesehen.",
  },
  "no-local-inhabitant-initiative": {
    name: "Einwohnerinitiative (innbyggerforslag)",
    whoMaySign: "Einwohnerinnen und Einwohnern der Gemeinde oder des Fylke",
    signatureBase:
      "den Einwohnerinnen und Einwohnern (300 Unterschriften in einer Gemeinde oder 500 in einem Fylke genügen immer)",
    cannotChange:
      "Ein Vorschlag mit demselben Inhalt wie eine frühere Einwohnerinitiative oder wie eine bereits vom Rat behandelte Angelegenheit in derselben Wahlperiode",
    outcome:
      "Der Gemeinde- oder Fylkesrat muss den Vorschlag spätestens sechs Monate nach seiner Einreichung selbst behandeln und die Initiantinnen und Initianten über Beschlüsse und Massnahmen informieren.",
    concerns: "jede Gemeinde oder jedes Fylke",
  },
  "no-local-advisory-referendum": {
    name: "Beratendes Referendum in Gemeinde oder Fylke",
    whoMaySign: "Vom Gemeinderat oder Fylkesrat selbst beschlossen",
    outcome:
      "Über Vorschläge zu Angelegenheiten der Gemeinde oder des Fylke wird ein beratendes Referendum durchgeführt.",
    concerns: "jede Gemeinde oder jedes Fylke",
  },
  "us-local-new-state": {
    name: "Wie aus einem Teil eines bestehenden Staates ein neuer Staat gebildet werden kann",
    whoMaySign: "das Parlament jedes betroffenen Staates und der Kongress",
    alsoRequired: [
      "die Zustimmung des Parlaments jedes Staates, der Gebiet verlieren würde",
      "ein Gesetz des Kongresses, das den neuen Staat aufnimmt",
    ],
    outcome:
      "Mit Zustimmung des Parlaments jedes betroffenen Staates und des Kongresses kann ein neuer Staat gebildet und in die Union aufgenommen werden.",
    concerns: "jeder Teil eines Staates (z. B. Nordkalifornien und Südoregon)",
  },
};

export const EXAMPLES: Readonly<Record<string, LocalSayText>> = {
  "Tocantins|1988": {
    what: "Bundesstaat Tocantins durch Abtrennung von Goiás geschaffen, durch die Übergangsbestimmungen der Verfassung (eingerichtet frühestens am 1. Januar 1989)",
  },
  "Roraima and Amapá|1988": {
    place: "Roraima und Amapá",
    what: "Die Bundesterritorien Roraima und Amapá in Bundesstaaten umgewandelt, unter Beibehaltung ihrer Grenzen; eingerichtet mit den 1990 gewählten Gouverneuren",
  },
  "Pará (proposed Tapajós and Carajás)|2011": {
    place: "Pará (vorgeschlagen: Tapajós und Carajás)",
    what: "Plebiszit nach CF Art. 18 §3 über die Schaffung von Tapajós und Carajás: abgelehnt, Tapajós 66,08 % dagegen / 33,92 % dafür, Carajás 66,6 % dagegen / 33,4 % dafür; Stimmenthaltung 25,71 %",
  },
  "Tierra del Fuego, Antártida e Islas del Atlántico Sur|1990": {
    what: "Nationalterritorium nach Art. 13 und 67 Ziff. 14 (heute 75 Ziff. 15) der Verfassung durch Ley 23.775, sanktioniert am 26. April 1990, zur Provinz erklärt; ein Konvent sollte die Provinzverfassung erlassen",
  },
  "Ñuble|2017": {
    what: "Ley 21.033 schuf die XVI Región de Ñuble (Hauptstadt Chillán) mit den Provinzen Diguillín, Punilla und Itata; veröffentlicht am 5. Sept. 2017, in Kraft ein Jahr nach der Veröffentlichung (Art. 16)",
  },
  "Corsica|2018": {
    place: "Korsika",
    what: "Die Collectivité de Corse wurde ab dem 1. Januar 2018 eine einheitliche collectivité mit Sonderstatus nach Art. 72 der Verfassung und ersetzte die collectivité territoriale de Corse und die Départements Corse-du-Sud und Haute-Corse (Ordonnance n° 2016-1562).",
  },
  "Corsica|2026": {
    place: "Korsika",
    what: "Verfassungsgesetzentwurf «pour une Corse autonome au sein de la République» (neuer Art. 72-5: Autonomiestatus, Befugnis Korsikas, in durch Organgesetz bestimmten Bereichen Regeln zu setzen, Befragung der korsischen Wählerinnen und Wähler zum Statutsentwurf). Am 30. Juli 2025 im Senat eingereicht (n° 869); am 27. April 2026 in der Nationalversammlung eingereicht (n° 2697); der Rechtsausschuss machte die Befragung der Wählerinnen und Wähler obligatorisch und nahm hoheitliche Bereiche aus; von der Versammlung am 23. Juni 2026 in erster Lesung angenommen (T.A. n° 318; öffentliche Abstimmung n° 7454: 271 dafür, 202 dagegen, 64 Enthaltungen); im Senat in erster Lesung abgelehnt (das Dossier führt «Texte rejeté», 26. Oktober 2026); am 28. Oktober 2026 zur zweiten Lesung in der Versammlung eingereicht (n° 3423) und dem Rechtsausschuss überwiesen. Stand 2026-12-01 nicht angenommen; eine Revision braucht gleichlautende Texte beider Kammern, danach ein Referendum oder drei Fünftel im Kongress (Art. 89).",
  },
  "France|2019": {
    place: "Frankreich",
    what: "Erstes Verfahren des Referendums mit geteilter Initiative: Der Gesetzesvorschlag über den Status der Aéroports de Paris erfüllte Art. 11; der Conseil constitutionnel legte die Zahl der zu sammelnden Unterstützenden auf 4 717 396 eingetragene Wählerinnen und Wähler fest. (Das Endergebnis wurde auf keiner amtlichen Seite gelesen.)",
  },
  "Lombardy|2017": {
    place: "Lombardei",
    what: "Konsultatives Referendum (22. Oktober 2017) darüber, vom Staat weitere Formen der Autonomie nach Art. 116 Abs. 3 zu verlangen: 3 030 748 Abstimmende, 38,74 % der Stimmberechtigten (kein Quorum erforderlich), 95,1 % dafür; Beschluss n. 97 des Regionalrats vom 7. November 2017 erteilte das Verhandlungsmandat; Vorvereinbarung mit der Regierung am 28. Februar 2018 unterzeichnet (Arbeit, Bildung, Gesundheit, Umwelt, internationale und EU-Beziehungen).",
  },
  "Veneto|2017": {
    place: "Venetien",
    what: "Regionales konsultatives Referendum über die Autonomie (angesetzt durch Dekret n. 50 vom 24. April 2017 gestützt auf das Regionalgesetz 15/2014; durchgeführt am 22. Oktober 2017): Beteiligung 57,2 % der Stimmberechtigten, 98,1 % Ja, 1,9 % Nein.",
  },
  "Sappada|2017": {
    what: "Nach einem zustimmenden Referendum vom 21. Dezember 2007 trennte das Gesetz 182/2017 die Gemeinde Sappada von der Region Venetien ab und gliederte sie Friaul-Julisch Venetien an, in der Provinz Udine.",
  },
  "Trentino-Alto Adige/Südtirol (South Tyrol)|1972": {
    place: "Trentino-Alto Adige/Südtirol",
    what: "Das D.P.R. vom 31. August 1972 n. 670 genehmigte den Einheitstext der Verfassungsgesetze über das Sonderstatut für Trentino-Alto Adige (das «zweite Autonomiestatut»).",
  },
  "Trentino-Alto Adige/Südtirol (South Tyrol)|2026": {
    place: "Trentino-Alto Adige/Südtirol",
    what: "Verfassungsgesetz vom 18. Mai 2026 n. 2, «Modifiche allo statuto speciale per il Trentino-Alto Adige/Südtirol», in Kraft seit 23. Juni 2026: Unter anderem verlangt Art. 103 nun ein Einvernehmen (intesa) des Regionalrats und der Landtage zu Statutsänderungen, und die Wörter «province»/«provincia» für die autonomen Provinzen werden durch «province autonome»/«provincia autonoma» ersetzt (Art. 1 Abs. 1 Bst. b, laut den Anmerkungen von Normattiva).",
  },
  "Italy (ordinary regions)|2024": {
    place: "Italien (Regionen mit ordentlichem Statut)",
    what: "Das Gesetz vom 26. Juni 2024 n. 86 regelte das Verfahren der differenzierten Autonomie; der Verfassungsgerichtshof (Urteil 192/2024, 14. November – 3. Dezember 2024, auf Klagen der Toskana, Kampaniens, Apuliens und Sardiniens) erklärte Teile für verfassungswidrig: Übertragungen müssen bestimmte, durch Subsidiarität begründete Funktionen betreffen, nicht ganze Bereiche.",
  },
  "Scotland|1997": {
    place: "Schottland",
    what: "Referendum in Schottland am 11. September 1997 über die Errichtung eines Schottischen Parlaments und dessen Befugnis, Steuern zu verändern, nach dem Referendums (Scotland and Wales) Act 1997.",
  },
  "Scotland|1998": {
    place: "Schottland",
    what: "Scotland Act 1998 erlassen (19. November 1998), «to provide for the establishment of a Scottish Parliament and Administration and other changes in the government of Scotland».",
  },
  "Scotland|2016": {
    place: "Schottland",
    what: "Der Scotland Act 2016 fügte s. 63A ein (in Kraft 23.3.2016): Das Schottische Parlament und die Schottische Regierung sind ein dauerhafter Teil der verfassungsmässigen Ordnung des Vereinigten Königreichs und dürfen nur auf Grund eines Entscheids des schottischen Volkes in einem Referendum abgeschafft werden.",
  },
  "Wales|1997": {
    what: "Referendum in Wales am 18. September 1997 über die Errichtung einer walisischen Versammlung, nach dem Referendums (Scotland and Wales) Act 1997.",
  },
  "Wales|2017": {
    what: "Der Wales Act 2017 fügte Part A1 in den Government of Wales Act 2006 ein (in Kraft 31.3.2017): Dauerhaftigkeit der Versammlung (durch den Senedd and Elections (Wales) Act 2020 ab 6.5.2020 in Senedd umbenannt) und der walisischen Regierung, die nur auf Grund eines Entscheids des walisischen Volkes in einem Referendum abgeschafft werden dürfen.",
  },
  "England (strategic authorities)|2026": {
    place: "England (strategic authorities)",
    what: "English Devolution and Community Empowerment Act 2026 (c. 23): bestimmt strategic authorities und Zuständigkeitsbereiche, gibt den Bürgermeistern etablierter mayoral strategic authorities ein Recht, Gesetzesänderungen zu verlangen, mit einer Antwortpflicht innert sechs Monaten (s. 53, in Kraft 29.6.2026), und gestaltet lokal getragene Vorschläge für combined authorities neu (Sch. 1); zudem strich es ab 29.6.2026 s. 9N des Local Government Act 2000 (Referendum über den Wechsel zu einer Exekutive mit Bürgermeister und Kabinett).",
  },
  "Catalonia|2006": {
    place: "Katalonien",
    what: "Autonomiestatut von Katalonien durch das Organgesetz 6/2006 vom 19. Juli reformiert, von den Cortes Generales angenommen und von den Bürgerinnen und Bürgern Kataloniens in einem Referendum ratifiziert (Verkündungsformel); Teile später durch das Urteil 31/2010 des Verfassungsgerichts ausgelegt.",
  },
  "Greenland|2009": {
    place: "Grönland",
    what: "Gesetz über die grönländische Selbstregierung (Gesetz Nr. 473 vom 12. Juni 2009), in Kraft seit 21. Juni 2009, ersetzt das Home-Rule-Gesetz von 1978; erlaubt der Selbstregierung, die Zuständigkeitsbereiche ihres Anhangs zu übernehmen, anerkennt das grönländische Volk als Volk im Sinne des Völkerrechts mit Selbstbestimmungsrecht und bestimmt (§ 21), dass über die Unabhängigkeit das grönländische Volk entscheidet.",
  },
  "Faroe Islands|1948": {
    place: "Färöer",
    what: "Gesetz über die färöische Selbstverwaltung (Gesetz Nr. 137 vom 23. März 1948), in Kraft seit 1. April 1948: Die Färöer sind eine sich selbst verwaltende Gemeinschaft im dänischen Reich, die besondere färöische Angelegenheiten der Liste A übernehmen kann.",
  },
  "Faroe Islands|2005": {
    place: "Färöer",
    what: "Übernahmegesetz (Gesetz Nr. 578 vom 24. Juni 2005), beruhend auf einer Vereinbarung zwischen dem färöischen Landsstyre und der dänischen Regierung als gleichberechtigten Partnern: Alle Angelegenheiten ausser Verfassung, Staatsangehörigkeit, Oberstem Gericht, Aussen-/Sicherheits-/Verteidigungspolitik und Währungs-/Geldpolitik können zu von den färöischen Behörden festgelegten Zeitpunkten an sie übergehen.",
  },
  "Åland|1993": {
    what: "Gesetz über die Selbstverwaltung Ålands (1144/1991), in Kraft seit 1. Januar 1993, hebt das Selbstverwaltungsgesetz von 1951 auf; nur durch übereinstimmende Beschlüsse des finnischen Parlaments und des åländischen Parlaments (zwei Drittel) änderbar.",
  },
};
