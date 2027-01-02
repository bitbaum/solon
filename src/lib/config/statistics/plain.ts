/**
 * Every statistic in plain words, for the person who is not an economist:
 * what the number means (with how to read it) and the one way it is most
 * often misread. Written from each statistic's own definition and scope
 * (metrics.ts), never with figures for a particular place. A test fails when
 * a statistic has none, so a new statistic cannot ship without them.
 */
import type { LocalizedText } from "@/lib/config/places/schema";
import { NATIONAL_PLAIN } from "./plain-national";
import { MORE_NATIONAL_PLAIN } from "./plain-national-more";

export interface PlainWords {
  /** "What this means": two or three short sentences. */
  plain: LocalizedText;
  /** "Careful with": the common misreading. */
  careful: LocalizedText;
}

export const PLAIN: Readonly<Record<string, PlainWords>> = {
  ...NATIONAL_PLAIN,
  ...MORE_NATIONAL_PLAIN,
  "economy.government.consumption": {
    plain: {
      en: "What all levels of government together spend on goods and services they use, including the pay of teachers, police officers and other staff, compared with the size of the economy (GDP). If it is 20 %, then for every 100 units of money the economy produces, government spends 20 this way.",
      de: "Was der Staat auf allen Ebenen zusammen für Waren und Dienstleistungen ausgibt, einschliesslich der Löhne von Lehrpersonen, Polizei und übrigem Personal, gemessen an der Wirtschaftsleistung (BIP). Bei 20 % gibt der Staat von je 100 Franken, die die Wirtschaft erarbeitet, 20 Franken so aus.",
      fr: "Ce que l'État, tous niveaux confondus, dépense en biens et services, y compris les salaires des enseignants, des policiers et des autres employés, rapporté à la taille de l'économie (PIB). À 20 %, sur 100 unités de richesse produite, l'État en dépense 20 de cette façon.",
      it: "Quanto spende lo Stato, tutti i livelli insieme, in beni e servizi, compresi gli stipendi di insegnanti, agenti di polizia e altro personale, rispetto alla dimensione dell'economia (PIL). Se è il 20%, per ogni 100 unità di ricchezza prodotta lo Stato ne spende 20 in questo modo.",
      ru: "Сколько государство на всех уровнях тратит на товары и услуги, включая зарплаты учителей, полицейских и других сотрудников, по сравнению с размером экономики (ВВП). Если показатель 20 %, то из каждых 100 денежных единиц, которые производит экономика, государство тратит так 20.",
    },
    careful: {
      en: "This is not all government spending: pensions and other benefits paid out in cash, interest on debt and most investment are left out. As a share of GDP it also falls when the economy grows faster than this spending.",
      de: "Das sind nicht alle Staatsausgaben: Renten und andere bar ausbezahlte Leistungen, Schuldzinsen und die meisten Investitionen fehlen. Als Anteil am BIP sinkt der Wert zudem, wenn die Wirtschaft schneller wächst als diese Ausgaben.",
      fr: "Ce ne sont pas toutes les dépenses publiques: les rentes et autres prestations versées en espèces, les intérêts de la dette et la plupart des investissements n'y figurent pas. En part du PIB, le chiffre baisse aussi quand l'économie croît plus vite que ces dépenses.",
      it: "Non è tutta la spesa pubblica: rendite e altre prestazioni versate in denaro, interessi sul debito e la maggior parte degli investimenti sono esclusi. Come quota del PIL, il valore scende anche quando l'economia cresce più in fretta di questa spesa.",
      ru: "Это не все государственные расходы: пенсии и другие денежные выплаты, проценты по долгу и большая часть инвестиций сюда не входят. Как доля ВВП показатель также снижается, если экономика растёт быстрее этих расходов.",
    },
  },
  "economy.government.expense": {
    plain: {
      en: "What government pays out to run its day-to-day activities, such as wages, purchases, interest, subsidies, grants and social benefits, compared with the size of the economy (GDP). If it is 30 %, then for every 100 units of money the economy produces, government pays out 30 this way.",
      de: "Was der Staat für seinen laufenden Betrieb auszahlt, etwa Löhne, Einkäufe, Zinsen, Subventionen, Beiträge und Sozialleistungen, gemessen an der Wirtschaftsleistung (BIP). Bei 30 % zahlt der Staat von je 100 Franken, die die Wirtschaft erarbeitet, 30 Franken so aus.",
      fr: "Ce que l'État paie pour ses activités courantes, comme les salaires, les achats, les intérêts, les subventions, les transferts et les prestations sociales, rapporté à la taille de l'économie (PIB). À 30 %, sur 100 unités de richesse produite, l'État en paie 30 de cette façon.",
      it: "Quanto paga lo Stato per le sue attività correnti, come stipendi, acquisti, interessi, sussidi, trasferimenti e prestazioni sociali, rispetto alla dimensione dell'economia (PIL). Se è il 30%, per ogni 100 unità di ricchezza prodotta lo Stato ne paga 30 in questo modo.",
      ru: "Сколько государство платит на текущую деятельность: зарплаты, закупки, проценты, субсидии, трансферты и социальные пособия, по сравнению с размером экономики (ВВП). Если показатель 30 %, то из каждых 100 денежных единиц, которые производит экономика, государство так выплачивает 30.",
    },
    careful: {
      en: "Spending on long-lasting things such as roads and buildings is not counted as expense. For many countries only central government is covered, so where regions and communes spend a lot, the figure can look low.",
      de: "Ausgaben für Dauerhaftes wie Strassen und Gebäude zählen nicht dazu. Bei vielen Ländern ist nur der Zentralstaat erfasst; wo Gliedstaaten und Gemeinden viel ausgeben, kann der Wert deshalb tief wirken.",
      fr: "Les dépenses pour des biens durables comme les routes et les bâtiments n'en font pas partie. Pour beaucoup de pays, seul l'État central est couvert: là où les régions et les communes dépensent beaucoup, le chiffre peut paraître bas.",
      it: "Le spese per beni durevoli come strade ed edifici non sono comprese. Per molti Paesi è coperto solo lo Stato centrale: dove regioni e comuni spendono molto, il valore può sembrare basso.",
      ru: "Расходы на долговременные объекты, например дороги и здания, сюда не входят. Во многих странах учитывается только центральное правительство, поэтому там, где много тратят регионы и общины, показатель может казаться низким.",
    },
  },
  "tax.revenue.total": {
    plain: {
      en: "How much tax the central government collects, compared with the size of the economy (GDP). If it is 15 %, then for every 100 units of money the economy produces, the central government collects 15 in taxes. Social security contributions are not included.",
      de: "Wie viel Steuern der Zentralstaat einnimmt, gemessen an der Wirtschaftsleistung (BIP). Bei 15 % nimmt der Zentralstaat von je 100 Franken, die die Wirtschaft erarbeitet, 15 Franken an Steuern ein. Sozialversicherungsbeiträge sind nicht enthalten.",
      fr: "Les impôts que perçoit l'État central, rapportés à la taille de l'économie (PIB). À 15 %, sur 100 unités de richesse produite, l'État central en perçoit 15 en impôts. Les cotisations sociales ne sont pas comprises.",
      it: "Le imposte che incassa lo Stato centrale, rispetto alla dimensione dell'economia (PIL). Se è il 15%, per ogni 100 unità di ricchezza prodotta lo Stato centrale ne incassa 15 in imposte. I contributi sociali non sono compresi.",
      ru: "Сколько налогов собирает центральное правительство по сравнению с размером экономики (ВВП). Если показатель 15 %, то из каждых 100 денежных единиц, которые производит экономика, центральное правительство собирает 15 в виде налогов. Социальные взносы не учитываются.",
    },
    careful: {
      en: "Only central government counts. In a federal country, where states, cantons or communes raise much of the tax, the figure looks low even if the total tax burden is high. For all levels together, see total tax revenue of general government.",
      de: "Erfasst ist nur der Zentralstaat. In einem föderalen Land, wo Gliedstaaten, Kantone oder Gemeinden einen grossen Teil der Steuern erheben, wirkt der Wert tief, auch wenn die gesamte Steuerlast hoch ist.",
      fr: "Seul l'État central est compté. Dans un pays fédéral, où les États, cantons ou communes lèvent une grande partie des impôts, le chiffre paraît bas même si la charge fiscale totale est élevée.",
      it: "Conta solo lo Stato centrale. In un Paese federale, dove Stati, cantoni o comuni riscuotono gran parte delle imposte, il valore sembra basso anche se il carico fiscale totale è alto.",
      ru: "Учитывается только центральное правительство. В федеративной стране, где большую часть налогов собирают штаты, кантоны или общины, показатель выглядит низким, даже если общая налоговая нагрузка высока.",
    },
  },
  "crime.homicide.rate": {
    plain: {
      en: "How many people were killed on purpose in a year, for every 100,000 people living in the country. If it is 2, then in a town of 100,000 people about 2 would be killed in a year. A higher number means more intentional killings relative to the population.",
      de: "Wie viele Menschen in einem Jahr vorsätzlich getötet wurden, auf je 100 000 Einwohnerinnen und Einwohner. Bei 2 würden in einer Stadt mit 100 000 Menschen pro Jahr etwa 2 getötet. Ein höherer Wert heisst mehr vorsätzliche Tötungen im Verhältnis zur Bevölkerung.",
      fr: "Le nombre de personnes tuées intentionnellement en une année, pour 100 000 habitants. À 2, dans une ville de 100 000 habitants, environ 2 personnes seraient tuées par an. Un chiffre plus élevé signifie plus d'homicides par rapport à la population.",
      it: "Quante persone sono state uccise intenzionalmente in un anno, ogni 100 000 abitanti. Se è 2, in una città di 100 000 abitanti circa 2 persone verrebbero uccise in un anno. Un valore più alto significa più omicidi rispetto alla popolazione.",
      ru: "Сколько людей за год были убиты умышленно в расчёте на 100 000 жителей страны. Если показатель 2, то в городе со 100 000 жителей за год убивают примерно 2 человек. Чем выше число, тем больше умышленных убийств относительно населения.",
    },
    careful: {
      en: "Each country decides what it records as a homicide and how well it counts, so differences can partly come from recording, not from violence. In small countries a few cases can move the rate a lot from one year to the next.",
      de: "Jedes Land bestimmt selbst, was es als Tötungsdelikt erfasst und wie vollständig es zählt; Unterschiede können also teils von der Erfassung kommen, nicht von der Gewalt. In kleinen Ländern verschieben wenige Fälle die Rate von Jahr zu Jahr stark.",
      fr: "Chaque pays décide de ce qu'il enregistre comme homicide et de la qualité de son comptage: les écarts peuvent donc venir en partie de l'enregistrement, pas de la violence. Dans les petits pays, quelques cas font fortement varier le taux d'une année à l'autre.",
      it: "Ogni Paese decide che cosa registrare come omicidio e quanto accuratamente contare: le differenze possono quindi dipendere in parte dalla registrazione, non dalla violenza. Nei Paesi piccoli pochi casi fanno variare molto il tasso da un anno all'altro.",
      ru: "Каждая страна сама решает, что считать убийством и насколько полно его учитывать, поэтому различия могут отчасти объясняться учётом, а не уровнем насилия. В маленьких странах несколько случаев сильно меняют показатель от года к году.",
    },
  },
  "tax.income.top_rate": {
    plain: {
      en: "The highest income tax rate the law sets for wages, with all levels of government added together. If it is 40 %, then of each extra 100 units earned above the top threshold, 40 go in income tax. A higher number means a higher top rate.",
      de: "Der höchste Einkommenssteuersatz, den das Gesetz auf Löhne vorsieht, alle staatlichen Ebenen zusammengezählt. Bei 40 % gehen von jeden zusätzlichen 100 Franken Lohn oberhalb der obersten Schwelle 40 Franken an die Einkommenssteuer. Ein höherer Wert heisst ein höherer Spitzensatz.",
      fr: "Le taux d'impôt sur le revenu le plus élevé que la loi prévoit sur les salaires, tous niveaux de l'État additionnés. À 40 %, sur chaque tranche supplémentaire de 100 unités gagnée au-dessus du seuil le plus haut, 40 vont à l'impôt sur le revenu.",
      it: "L'aliquota più alta dell'imposta sul reddito che la legge prevede sui salari, sommando tutti i livelli dello Stato. Se è il 40%, di ogni 100 unità guadagnate in più oltre la soglia massima, 40 vanno in imposta sul reddito. Un valore più alto significa un'aliquota massima più alta.",
      ru: "Самая высокая ставка подоходного налога на зарплату, установленная законом, с учётом всех уровней власти. Если показатель 40 %, то с каждых дополнительных 100 денежных единиц сверх верхнего порога 40 уходят в подоходный налог. Чем выше число, тем выше максимальная ставка.",
    },
    careful: {
      en: "This rate applies only to the part of income above a threshold that differs widely between places, so most people pay far less on average. It also leaves out social security contributions.",
      de: "Dieser Satz gilt nur für den Teil des Einkommens über einer Schwelle, die von Ort zu Ort sehr verschieden ist; die meisten zahlen im Durchschnitt viel weniger. Sozialversicherungsbeiträge sind nicht enthalten.",
      fr: "Ce taux ne s'applique qu'à la part du revenu au-dessus d'un seuil très variable d'un endroit à l'autre: la plupart des gens paient en moyenne bien moins. Les cotisations sociales n'y sont pas comprises.",
      it: "Questa aliquota vale solo per la parte di reddito oltre una soglia che varia molto da un luogo all'altro: la maggior parte delle persone paga in media molto meno. I contributi sociali non sono compresi.",
      ru: "Эта ставка применяется только к части дохода выше порога, который сильно различается в разных местах, поэтому большинство людей в среднем платят гораздо меньше. Социальные взносы сюда не входят.",
    },
  },
  "economy.government.expenditure": {
    plain: {
      en: "Everything all levels of government spend together, including social security funds, compared with the size of the economy (GDP): wages, purchases, pensions and benefits, interest and investment. If it is 40 %, then for every 100 units of money the economy produces, government spends 40.",
      de: "Alles, was der Staat auf allen Ebenen zusammen ausgibt, Sozialversicherungen eingeschlossen, gemessen an der Wirtschaftsleistung (BIP): Löhne, Einkäufe, Renten und Leistungen, Zinsen und Investitionen. Bei 40 % gibt der Staat von je 100 Franken, die die Wirtschaft erarbeitet, 40 Franken aus.",
      fr: "Tout ce que l'État dépense, tous niveaux et assurances sociales compris, rapporté à la taille de l'économie (PIB): salaires, achats, rentes et prestations, intérêts et investissements. À 40 %, sur 100 unités de richesse produite, l'État en dépense 40.",
      it: "Tutto ciò che lo Stato spende, tutti i livelli e le assicurazioni sociali insieme, rispetto alla dimensione dell'economia (PIL): stipendi, acquisti, rendite e prestazioni, interessi e investimenti. Se è il 40%, per ogni 100 unità di ricchezza prodotta lo Stato ne spende 40.",
      ru: "Все расходы государства на всех уровнях вместе с фондами социального страхования по сравнению с размером экономики (ВВП): зарплаты, закупки, пенсии и пособия, проценты и инвестиции. Если показатель 40 %, то из каждых 100 денежных единиц, которые производит экономика, государство тратит 40.",
    },
    careful: {
      en: "As a share of GDP the figure falls when the economy grows, even if spending stays the same, and rises in a recession. A large part is money passed on to people as pensions and benefits, not services the state runs itself.",
      de: "Als Anteil am BIP sinkt der Wert, wenn die Wirtschaft wächst, auch wenn die Ausgaben gleich bleiben, und er steigt in einer Rezession. Ein grosser Teil ist Geld, das als Renten und Leistungen an Menschen weitergeht, nicht vom Staat selbst erbrachte Dienste.",
      fr: "En part du PIB, le chiffre baisse quand l'économie croît, même si les dépenses restent les mêmes, et monte en récession. Une grande partie est de l'argent reversé aux gens sous forme de rentes et de prestations, pas des services que l'État fournit lui-même.",
      it: "Come quota del PIL il valore scende quando l'economia cresce, anche se la spesa resta uguale, e sale in recessione. Una grande parte è denaro girato alle persone come rendite e prestazioni, non servizi forniti dallo Stato stesso.",
      ru: "Как доля ВВП показатель падает, когда экономика растёт, даже если расходы не меняются, и растёт в период спада. Большая часть - это деньги, которые передаются людям в виде пенсий и пособий, а не услуги, которые оказывает само государство.",
    },
  },
  "tax.revenue.general": {
    plain: {
      en: "All the taxes that every level of government collects together, social security contributions included, compared with the size of the economy (GDP). If it is 30 %, then for every 100 units of money the economy produces, 30 are collected as taxes and contributions.",
      de: "Alle Steuern, die der Staat auf allen Ebenen zusammen einnimmt, Sozialversicherungsbeiträge eingeschlossen, gemessen an der Wirtschaftsleistung (BIP). Bei 30 % fliessen von je 100 Franken, die die Wirtschaft erarbeitet, 30 Franken als Steuern und Beiträge an den Staat.",
      fr: "Tous les impôts que l'État perçoit, tous niveaux confondus, cotisations sociales comprises, rapportés à la taille de l'économie (PIB). À 30 %, sur 100 unités de richesse produite, 30 sont prélevées en impôts et cotisations.",
      it: "Tutte le imposte che lo Stato incassa, tutti i livelli insieme, contributi sociali compresi, rispetto alla dimensione dell'economia (PIL). Se è il 30%, per ogni 100 unità di ricchezza prodotta 30 vengono prelevate come imposte e contributi.",
      ru: "Все налоги, которые собирает государство на всех уровнях, включая социальные взносы, по сравнению с размером экономики (ВВП). Если показатель 30 %, то из каждых 100 денежных единиц, которые производит экономика, 30 собираются в виде налогов и взносов.",
    },
    careful: {
      en: "Compulsory payments to private funds, such as some pension or health insurance schemes, do not count as tax here. Where a country relies on them, the figure looks lower than what people are actually required to pay.",
      de: "Obligatorische Zahlungen an private Kassen, etwa für gewisse Pensionskassen oder Krankenversicherungen, gelten hier nicht als Steuern. Wo ein Land stark darauf setzt, wirkt der Wert tiefer als das, was die Menschen tatsächlich zahlen müssen.",
      fr: "Les paiements obligatoires à des caisses privées, par exemple certaines caisses de pension ou assurances maladie, ne comptent pas ici comme impôts. Là où un pays y recourt beaucoup, le chiffre paraît plus bas que ce que les gens doivent réellement payer.",
      it: "I pagamenti obbligatori a casse private, ad esempio certe casse pensioni o assicurazioni malattia, qui non contano come imposte. Dove un Paese vi ricorre molto, il valore sembra più basso di quanto le persone devono davvero pagare.",
      ru: "Обязательные платежи в частные фонды, например в некоторые пенсионные кассы или медицинские страховки, здесь не считаются налогами. Если страна сильно на них опирается, показатель выглядит ниже, чем то, что люди на самом деле обязаны платить.",
    },
  },
  "tax.revenue.central_share": {
    plain: {
      en: "Of all the tax collected in a country, the share that the central government collects. The rest goes to states or cantons, communes, social security funds and, in the EU, its institutions. If it is 60 %, then of every 100 units of tax, central government collects 60. Higher means more central collection.",
      de: "Welcher Anteil aller Steuern eines Landes vom Zentralstaat erhoben wird. Den Rest erheben Gliedstaaten oder Kantone, Gemeinden, Sozialversicherungen und in der EU deren Institutionen. Bei 60 % erhebt der Zentralstaat von je 100 Steuerfranken 60. Höher heisst zentraler erhoben.",
      fr: "La part de tous les impôts d'un pays que perçoit l'État central. Le reste va aux États ou cantons, aux communes, aux assurances sociales et, dans l'UE, à ses institutions. À 60 %, sur 100 unités d'impôt, l'État central en perçoit 60. Plus élevé signifie plus centralisé.",
      it: "La quota di tutte le imposte di un Paese incassata dallo Stato centrale. Il resto va a Stati o cantoni, comuni, assicurazioni sociali e, nell'UE, alle sue istituzioni. Se è il 60%, su 100 unità di imposte lo Stato centrale ne incassa 60. Più alto significa più centralizzato.",
      ru: "Какую долю всех налогов страны собирает центральное правительство. Остальное собирают штаты или кантоны, общины, фонды социального страхования, а в ЕС - его институты. Если показатель 60 %, то из каждых 100 единиц налогов центр собирает 60. Выше - значит более централизованно.",
    },
    careful: {
      en: "It shows who collects tax, not who spends it: a central government may hand much of it on to regions. Because social security funds count separately, a country with large funds shows a lower central share even if it is centralised.",
      de: "Der Wert zeigt, wer Steuern erhebt, nicht wer sie ausgibt: Ein Zentralstaat kann viel an Gliedstaaten weitergeben. Da Sozialversicherungen separat zählen, zeigt ein Land mit grossen Sozialversicherungen einen tieferen zentralen Anteil, auch wenn es zentralistisch ist.",
      fr: "Le chiffre montre qui perçoit l'impôt, pas qui le dépense: un État central peut en reverser beaucoup aux régions. Comme les assurances sociales comptent à part, un pays aux grandes caisses sociales affiche une part centrale plus faible, même s'il est centralisé.",
      it: "Il valore mostra chi incassa le imposte, non chi le spende: uno Stato centrale può girarne molte alle regioni. Poiché le assicurazioni sociali contano a parte, un Paese con grandi casse sociali mostra una quota centrale più bassa anche se è centralizzato.",
      ru: "Показатель говорит о том, кто собирает налоги, а не кто их тратит: центр может передавать большую часть регионам. Поскольку фонды соцстрахования считаются отдельно, у страны с крупными фондами доля центра ниже, даже если она централизована.",
    },
  },
  "tax.wedge.average": {
    plain: {
      en: "How much of what an employer pays for a worker goes to income tax and social contributions, after cash benefits, for a single person without children on the average wage. If it is 30 %, then of every 100 units the job costs the employer, 30 go to the state and 70 to the worker.",
      de: "Wie viel von dem, was ein Arbeitgeber für eine Arbeitskraft zahlt, an Einkommenssteuer und Sozialbeiträge geht, abzüglich Geldleistungen, für eine Einzelperson ohne Kinder mit Durchschnittslohn. Bei 30 % gehen von je 100 Franken Arbeitskosten 30 an den Staat und 70 an die Person.",
      fr: "La part de ce qu'un employeur paie pour un salarié qui va à l'impôt sur le revenu et aux cotisations sociales, après prestations en espèces, pour une personne seule sans enfants au salaire moyen. À 30 %, sur 100 unités de coût du travail, 30 vont à l'État et 70 au salarié.",
      it: "Quanto di ciò che un datore di lavoro paga per un dipendente va in imposta sul reddito e contributi sociali, al netto delle prestazioni in denaro, per una persona sola senza figli con salario medio. Se è il 30%, su 100 unità di costo del lavoro 30 vanno allo Stato e 70 al lavoratore.",
      ru: "Какая часть того, что работодатель платит за работника, уходит на подоходный налог и социальные взносы за вычетом денежных пособий, для одинокого человека без детей со средней зарплатой. Если показатель 30 %, то из каждых 100 единиц затрат на работника 30 получает государство, а 70 - сам работник.",
    },
    careful: {
      en: "It describes one example household only. Families with children, couples and people on lower or higher pay can face a very different wedge. It also includes employer contributions that never appear on the payslip.",
      de: "Der Wert beschreibt nur einen Beispielhaushalt. Familien mit Kindern, Paare und Personen mit tieferem oder höherem Lohn können eine ganz andere Belastung haben. Er enthält auch Arbeitgeberbeiträge, die nie auf der Lohnabrechnung erscheinen.",
      fr: "Le chiffre décrit un seul ménage type. Les familles avec enfants, les couples et les personnes aux salaires plus bas ou plus hauts peuvent avoir une charge très différente. Il comprend aussi des cotisations patronales qui n'apparaissent jamais sur la fiche de salaire.",
      it: "Il valore descrive un solo nucleo tipo. Famiglie con figli, coppie e persone con salari più bassi o più alti possono avere un carico molto diverso. Comprende anche contributi del datore di lavoro che non compaiono mai sulla busta paga.",
      ru: "Показатель описывает только один пример домохозяйства. У семей с детьми, пар и людей с меньшей или большей зарплатой нагрузка может быть совсем другой. Сюда также входят взносы работодателя, которых работник не видит в расчётном листке.",
    },
  },
  "governance.wgi.voice": {
    plain: {
      en: "A 0 to 100 score summing up how people, firms and experts rate how freely citizens can choose their government, speak their minds, form associations and have free media. Higher means a better standing among the countries covered. It comes from surveys and expert ratings, not from counting.",
      de: "Ein Wert von 0 bis 100, wie Bevölkerung, Firmen und Fachleute dies einschätzen: die Freiheit, die Regierung zu wählen, die Meinung zu äussern, sich zu organisieren und freie Medien zu haben. Höher heisst besser im Vergleich der erfassten Länder. Er beruht auf Umfragen und Expertenurteilen, nicht auf Zählungen.",
      fr: "Un score de 0 à 100 qui résume comment population, entreprises et experts jugent la liberté des citoyens de choisir leur gouvernement, de s'exprimer, de s'associer et de disposer de médias libres. Plus haut signifie mieux placé parmi les pays couverts. Il vient d'enquêtes et d'avis d'experts, pas de décomptes.",
      it: "Un punteggio da 0 a 100 che riassume come popolazione, imprese ed esperti giudicano la libertà dei cittadini di scegliere il governo, esprimersi, associarsi e avere media liberi. Più alto significa meglio piazzato tra i Paesi considerati. Viene da sondaggi e giudizi di esperti, non da conteggi.",
      ru: "Оценка от 0 до 100: как население, компании и эксперты оценивают свободу граждан выбирать власть, высказываться, объединяться и иметь свободные СМИ. Выше - значит лучше среди охваченных стран. Она основана на опросах и мнениях экспертов, а не на подсчётах.",
    },
    careful: {
      en: "The score is an estimate with a margin of error, so countries a few points apart may not really differ. It rests on perceptions, which can lag behind real changes such as reforms.",
      de: "Der Wert ist eine Schätzung mit Fehlerspanne; Länder, die wenige Punkte auseinanderliegen, unterscheiden sich womöglich gar nicht. Er beruht auf Wahrnehmungen, die tatsächlichen Veränderungen wie Reformen hinterherhinken können.",
      fr: "Le score est une estimation avec une marge d'erreur: des pays séparés de quelques points ne diffèrent peut-être pas vraiment. Il repose sur des perceptions, qui peuvent être en retard sur les changements réels, comme des réformes.",
      it: "Il punteggio è una stima con un margine di errore: Paesi distanti pochi punti potrebbero non essere davvero diversi. Si basa su percezioni, che possono restare indietro rispetto ai cambiamenti reali, come le riforme.",
      ru: "Оценка - это приближение с погрешностью, поэтому страны, разница между которыми в несколько пунктов, могут на деле не отличаться. Она основана на восприятии, которое может отставать от реальных перемен, например реформ.",
    },
  },
  "governance.wgi.stability": {
    plain: {
      en: "A 0 to 100 score summing up how people, firms and experts rate the risk that the government is destabilised or overthrown, including through political violence and terrorism. Higher means a better standing among the countries covered. It comes from surveys and expert ratings, not from counting.",
      de: "Ein Wert von 0 bis 100, wie Bevölkerung, Firmen und Fachleute dies einschätzen: das Risiko, dass die Regierung destabilisiert oder gestürzt wird, auch durch politische Gewalt und Terrorismus. Höher heisst besser im Vergleich der erfassten Länder. Er beruht auf Umfragen und Expertenurteilen, nicht auf Zählungen.",
      fr: "Un score de 0 à 100 qui résume comment population, entreprises et experts jugent le risque que le gouvernement soit déstabilisé ou renversé, y compris par la violence politique et le terrorisme. Plus haut signifie mieux placé parmi les pays couverts. Il vient d'enquêtes et d'avis d'experts, pas de décomptes.",
      it: "Un punteggio da 0 a 100 che riassume come popolazione, imprese ed esperti giudicano il rischio che il governo sia destabilizzato o rovesciato, anche con violenza politica e terrorismo. Più alto significa meglio piazzato tra i Paesi considerati. Viene da sondaggi e giudizi di esperti, non da conteggi.",
      ru: "Оценка от 0 до 100: как население, компании и эксперты оценивают риск того, что власть будет дестабилизирована или свергнута, в том числе через политическое насилие и терроризм. Выше - значит лучше среди охваченных стран. Она основана на опросах и мнениях экспертов, а не на подсчётах.",
    },
    careful: {
      en: "The score is an estimate with a margin of error, so countries a few points apart may not really differ. It rests on perceptions, which can lag behind real changes such as reforms.",
      de: "Der Wert ist eine Schätzung mit Fehlerspanne; Länder, die wenige Punkte auseinanderliegen, unterscheiden sich womöglich gar nicht. Er beruht auf Wahrnehmungen, die tatsächlichen Veränderungen wie Reformen hinterherhinken können.",
      fr: "Le score est une estimation avec une marge d'erreur: des pays séparés de quelques points ne diffèrent peut-être pas vraiment. Il repose sur des perceptions, qui peuvent être en retard sur les changements réels, comme des réformes.",
      it: "Il punteggio è una stima con un margine di errore: Paesi distanti pochi punti potrebbero non essere davvero diversi. Si basa su percezioni, che possono restare indietro rispetto ai cambiamenti reali, come le riforme.",
      ru: "Оценка - это приближение с погрешностью, поэтому страны, разница между которыми в несколько пунктов, могут на деле не отличаться. Она основана на восприятии, которое может отставать от реальных перемен, например реформ.",
    },
  },
  "governance.wgi.effectiveness": {
    plain: {
      en: "A 0 to 100 score summing up how people, firms and experts rate the quality of public services and the civil service, and how well the government makes and carries out its policies. Higher means a better standing among the countries covered. It comes from surveys and expert ratings, not from counting.",
      de: "Ein Wert von 0 bis 100, wie Bevölkerung, Firmen und Fachleute dies einschätzen: die Qualität der öffentlichen Dienste und der Verwaltung und wie gut die Regierung ihre Politik plant und umsetzt. Höher heisst besser im Vergleich der erfassten Länder. Er beruht auf Umfragen und Expertenurteilen, nicht auf Zählungen.",
      fr: "Un score de 0 à 100 qui résume comment population, entreprises et experts jugent la qualité des services publics et de l'administration, et la capacité du gouvernement à concevoir et appliquer ses politiques. Plus haut signifie mieux placé parmi les pays couverts. Il vient d'enquêtes et d'avis d'experts, pas de décomptes.",
      it: "Un punteggio da 0 a 100 che riassume come popolazione, imprese ed esperti giudicano la qualità dei servizi pubblici e dell'amministrazione e la capacità del governo di definire e attuare le sue politiche. Più alto significa meglio piazzato tra i Paesi considerati. Viene da sondaggi e giudizi di esperti, non da conteggi.",
      ru: "Оценка от 0 до 100: как население, компании и эксперты оценивают качество государственных услуг и госслужбы, а также то, насколько хорошо власть разрабатывает и проводит свою политику. Выше - значит лучше среди охваченных стран. Она основана на опросах и мнениях экспертов, а не на подсчётах.",
    },
    careful: {
      en: "The score is an estimate with a margin of error, so countries a few points apart may not really differ. It rests on perceptions, which can lag behind real changes such as reforms.",
      de: "Der Wert ist eine Schätzung mit Fehlerspanne; Länder, die wenige Punkte auseinanderliegen, unterscheiden sich womöglich gar nicht. Er beruht auf Wahrnehmungen, die tatsächlichen Veränderungen wie Reformen hinterherhinken können.",
      fr: "Le score est une estimation avec une marge d'erreur: des pays séparés de quelques points ne diffèrent peut-être pas vraiment. Il repose sur des perceptions, qui peuvent être en retard sur les changements réels, comme des réformes.",
      it: "Il punteggio è una stima con un margine di errore: Paesi distanti pochi punti potrebbero non essere davvero diversi. Si basa su percezioni, che possono restare indietro rispetto ai cambiamenti reali, come le riforme.",
      ru: "Оценка - это приближение с погрешностью, поэтому страны, разница между которыми в несколько пунктов, могут на деле не отличаться. Она основана на восприятии, которое может отставать от реальных перемен, например реформ.",
    },
  },
  "governance.wgi.regulation": {
    plain: {
      en: "A 0 to 100 score summing up how people, firms and experts rate how well the government makes and applies rules that allow and support private business. Higher means a better standing among the countries covered. It comes from surveys and expert ratings, not from counting.",
      de: "Ein Wert von 0 bis 100, wie Bevölkerung, Firmen und Fachleute dies einschätzen: wie gut die Regierung Regeln erlässt und anwendet, die private Unternehmen ermöglichen und fördern. Höher heisst besser im Vergleich der erfassten Länder. Er beruht auf Umfragen und Expertenurteilen, nicht auf Zählungen.",
      fr: "Un score de 0 à 100 qui résume comment population, entreprises et experts jugent la capacité du gouvernement à établir et appliquer des règles qui permettent et favorisent l'entreprise privée. Plus haut signifie mieux placé parmi les pays couverts. Il vient d'enquêtes et d'avis d'experts, pas de décomptes.",
      it: "Un punteggio da 0 a 100 che riassume come popolazione, imprese ed esperti giudicano la capacità del governo di creare e applicare regole che permettono e favoriscono l'impresa privata. Più alto significa meglio piazzato tra i Paesi considerati. Viene da sondaggi e giudizi di esperti, non da conteggi.",
      ru: "Оценка от 0 до 100: как население, компании и эксперты оценивают то, насколько хорошо власть создаёт и применяет правила, которые позволяют и поддерживают частный бизнес. Выше - значит лучше среди охваченных стран. Она основана на опросах и мнениях экспертов, а не на подсчётах.",
    },
    careful: {
      en: "The score is an estimate with a margin of error, so countries a few points apart may not really differ. It rests on perceptions, which can lag behind real changes such as reforms.",
      de: "Der Wert ist eine Schätzung mit Fehlerspanne; Länder, die wenige Punkte auseinanderliegen, unterscheiden sich womöglich gar nicht. Er beruht auf Wahrnehmungen, die tatsächlichen Veränderungen wie Reformen hinterherhinken können.",
      fr: "Le score est une estimation avec une marge d'erreur: des pays séparés de quelques points ne diffèrent peut-être pas vraiment. Il repose sur des perceptions, qui peuvent être en retard sur les changements réels, comme des réformes.",
      it: "Il punteggio è una stima con un margine di errore: Paesi distanti pochi punti potrebbero non essere davvero diversi. Si basa su percezioni, che possono restare indietro rispetto ai cambiamenti reali, come le riforme.",
      ru: "Оценка - это приближение с погрешностью, поэтому страны, разница между которыми в несколько пунктов, могут на деле не отличаться. Она основана на восприятии, которое может отставать от реальных перемен, например реформ.",
    },
  },
  "governance.wgi.rule_of_law": {
    plain: {
      en: "A 0 to 100 score summing up how people, firms and experts rate trust in the rules and how well they are followed: contracts, property, police, courts, and the risk of crime. Higher means a better standing among the countries covered. It comes from surveys and expert ratings, not from counting.",
      de: "Ein Wert von 0 bis 100, wie Bevölkerung, Firmen und Fachleute dies einschätzen: das Vertrauen in die Regeln und deren Einhaltung: Verträge, Eigentum, Polizei, Gerichte und das Risiko von Kriminalität. Höher heisst besser im Vergleich der erfassten Länder. Er beruht auf Umfragen und Expertenurteilen, nicht auf Zählungen.",
      fr: "Un score de 0 à 100 qui résume comment population, entreprises et experts jugent la confiance dans les règles et leur respect: contrats, propriété, police, tribunaux et risque de criminalité. Plus haut signifie mieux placé parmi les pays couverts. Il vient d'enquêtes et d'avis d'experts, pas de décomptes.",
      it: "Un punteggio da 0 a 100 che riassume come popolazione, imprese ed esperti giudicano la fiducia nelle regole e il loro rispetto: contratti, proprietà, polizia, tribunali e rischio di criminalità. Più alto significa meglio piazzato tra i Paesi considerati. Viene da sondaggi e giudizi di esperti, non da conteggi.",
      ru: "Оценка от 0 до 100: как население, компании и эксперты оценивают доверие к правилам и их соблюдение, включая договоры, право собственности, полицию и суды, а также риск преступности и насилия. Выше - значит лучше среди охваченных стран. Она основана на опросах и мнениях экспертов, а не на подсчётах.",
    },
    careful: {
      en: "The score is an estimate with a margin of error, so countries a few points apart may not really differ. It rests on perceptions, which can lag behind real changes such as reforms.",
      de: "Der Wert ist eine Schätzung mit Fehlerspanne; Länder, die wenige Punkte auseinanderliegen, unterscheiden sich womöglich gar nicht. Er beruht auf Wahrnehmungen, die tatsächlichen Veränderungen wie Reformen hinterherhinken können.",
      fr: "Le score est une estimation avec une marge d'erreur: des pays séparés de quelques points ne diffèrent peut-être pas vraiment. Il repose sur des perceptions, qui peuvent être en retard sur les changements réels, comme des réformes.",
      it: "Il punteggio è una stima con un margine di errore: Paesi distanti pochi punti potrebbero non essere davvero diversi. Si basa su percezioni, che possono restare indietro rispetto ai cambiamenti reali, come le riforme.",
      ru: "Оценка - это приближение с погрешностью, поэтому страны, разница между которыми в несколько пунктов, могут на деле не отличаться. Она основана на восприятии, которое может отставать от реальных перемен, например реформ.",
    },
  },
  "governance.wgi.corruption": {
    plain: {
      en: "A 0 to 100 score summing up how people, firms and experts rate how far public power is used for private gain, from small bribes to large-scale corruption and capture of the state by elites. Higher means a better standing among the countries covered. It comes from surveys and expert ratings, not from counting.",
      de: "Ein Wert von 0 bis 100, wie Bevölkerung, Firmen und Fachleute dies einschätzen: den Missbrauch öffentlicher Macht für private Vorteile, von kleinen Bestechungen bis zur Vereinnahmung des Staates durch Eliten. Höher heisst besser im Vergleich der erfassten Länder. Er beruht auf Umfragen und Expertenurteilen, nicht auf Zählungen.",
      fr: "Un score de 0 à 100 qui résume comment population, entreprises et experts jugent l'usage du pouvoir public à des fins privées, du petit pot-de-vin à la captation de l'État par des élites. Plus haut signifie mieux placé parmi les pays couverts. Il vient d'enquêtes et d'avis d'experts, pas de décomptes.",
      it: "Un punteggio da 0 a 100 che riassume come popolazione, imprese ed esperti giudicano l'uso del potere pubblico per vantaggi privati, dalle piccole tangenti alla cattura dello Stato da parte delle élite. Più alto significa meglio piazzato tra i Paesi considerati. Viene da sondaggi e giudizi di esperti, non da conteggi.",
      ru: "Оценка от 0 до 100: как население, компании и эксперты оценивают использование государственной власти в личных целях, от мелких взяток до крупной коррупции и захвата государства элитами. Выше - значит лучше среди охваченных стран. Она основана на опросах и мнениях экспертов, а не на подсчётах.",
    },
    careful: {
      en: "The score is an estimate with a margin of error, so countries a few points apart may not really differ. It rests on perceptions, which can lag behind real changes such as reforms.",
      de: "Der Wert ist eine Schätzung mit Fehlerspanne; Länder, die wenige Punkte auseinanderliegen, unterscheiden sich womöglich gar nicht. Er beruht auf Wahrnehmungen, die tatsächlichen Veränderungen wie Reformen hinterherhinken können.",
      fr: "Le score est une estimation avec une marge d'erreur: des pays séparés de quelques points ne diffèrent peut-être pas vraiment. Il repose sur des perceptions, qui peuvent être en retard sur les changements réels, comme des réformes.",
      it: "Il punteggio è una stima con un margine di errore: Paesi distanti pochi punti potrebbero non essere davvero diversi. Si basa su percezioni, che possono restare indietro rispetto ai cambiamenti reali, come le riforme.",
      ru: "Оценка - это приближение с погрешностью, поэтому страны, разница между которыми в несколько пунктов, могут на деле не отличаться. Она основана на восприятии, которое может отставать от реальных перемен, например реформ.",
    },
  },
  "budget.gg.expenditure.total": {
    plain: {
      en: "How much all levels of government together spend in total, compared with the size of the economy (GDP). It covers every area, from schools and hospitals to pensions, defence and interest on debt. If it is 40 %, then for every 100 units of money the economy produces, government spends 40.",
      de: "Wie viel der Staat auf allen Ebenen zusammen insgesamt ausgibt, gemessen an der Wirtschaftsleistung (BIP). Dazu gehören alle Bereiche, von Schulen und Spitälern bis zu Renten, Verteidigung und Schuldzinsen. Bei 40 % gibt der Staat von je 100 Franken, die die Wirtschaft erarbeitet, 40 Franken aus.",
      fr: "Ce que l'État, tous niveaux confondus, dépense au total, rapporté à la taille de l'économie (PIB). Cela couvre tous les domaines, des écoles et hôpitaux aux rentes, à la défense et aux intérêts de la dette. À 40 %, sur 100 unités de richesse produite, l'État en dépense 40.",
      it: "Quanto spende in totale lo Stato, tutti i livelli insieme, rispetto alla dimensione dell'economia (PIL). Comprende tutti i settori, da scuole e ospedali a rendite, difesa e interessi sul debito. Se è il 40%, per ogni 100 unità di ricchezza prodotta lo Stato ne spende 40.",
      ru: "Сколько государство на всех уровнях вместе тратит в целом по сравнению с размером экономики (ВВП). Сюда входят все сферы, от школ и больниц до пенсий, обороны и процентов по долгу. Если показатель 40 %, то из каждых 100 денежных единиц, которые производит экономика, государство тратит 40.",
    },
    careful: {
      en: "As a share of GDP the figure falls when the economy grows, even if spending stays the same, and rises in a recession. Money passed between levels of government is counted only once.",
      de: "Als Anteil am BIP sinkt der Wert, wenn die Wirtschaft wächst, auch wenn die Ausgaben gleich bleiben, und er steigt in einer Rezession. Geld, das zwischen den Staatsebenen fliesst, wird nur einmal gezählt.",
      fr: "En part du PIB, le chiffre baisse quand l'économie croît, même si les dépenses restent les mêmes, et monte en récession. L'argent transféré entre niveaux de l'État n'est compté qu'une fois.",
      it: "Come quota del PIL il valore scende quando l'economia cresce, anche se la spesa resta uguale, e sale in recessione. Il denaro trasferito tra i livelli dello Stato è contato una sola volta.",
      ru: "Как доля ВВП показатель падает, когда экономика растёт, даже если расходы не меняются, и растёт в период спада. Деньги, которые передаются между уровнями власти, считаются только один раз.",
    },
  },
  "budget.gg.expenditure.gf01": {
    plain: {
      en: "What government at all levels spends on general public services, as a share of the economy (GDP). This covers parliaments and executives, tax and finance offices, foreign affairs, aid abroad, basic research and interest on public debt. At 2 %, government spends 2 of every 100 units the economy produces on this.",
      de: "Was der Staat auf allen Ebenen für allgemeine öffentliche Verwaltung ausgibt, gemessen an der Wirtschaftsleistung (BIP). Dazu gehören Parlamente, Regierungen, Steuer- und Finanzverwaltung, Aussenbeziehungen, Auslandhilfe, Grundlagenforschung und Schuldzinsen. Bei 2 % fliessen von je 100 Franken Wirtschaftsleistung 2 Franken dorthin.",
      fr: "Ce que l'État, tous niveaux confondus, dépense pour les services généraux, en part du PIB. Cela comprend parlements et exécutifs, administration fiscale et financière, affaires étrangères, aide à l'étranger, recherche fondamentale et intérêts de la dette. À 2 %, l'État y consacre 2 unités sur 100 produites par l'économie.",
      it: "Quanto spende lo Stato, a tutti i livelli, per i servizi generali, in quota del PIL. Comprende parlamenti ed esecutivi, amministrazione fiscale e finanziaria, affari esteri, aiuti all'estero, ricerca di base e interessi sul debito. Al 2%, lo Stato vi destina 2 unità su 100 prodotte dall'economia.",
      ru: "Сколько государство на всех уровнях тратит на общегосударственные услуги, в доле ВВП. Сюда входят парламенты и органы власти, налоговые и финансовые службы, внешние связи, помощь другим странам, фундаментальная наука и проценты по госдолгу. При 2 % государство тратит на это 2 из каждых 100 единиц, произведённых экономикой.",
    },
    careful: {
      en: "Interest on public debt is part of this category, so a high figure can reflect a large debt rather than a large administration.",
      de: "Zinsen auf Staatsschulden gehören zu dieser Kategorie; ein hoher Wert kann also eine grosse Schuld statt einer grossen Verwaltung bedeuten.",
      fr: "Les intérêts de la dette font partie de cette catégorie: un chiffre élevé peut refléter une dette importante plutôt qu'une grosse administration.",
      it: "Gli interessi sul debito fanno parte di questa categoria: un valore alto può riflettere un debito elevato più che un'amministrazione grande.",
      ru: "Проценты по госдолгу входят в эту категорию, поэтому высокий показатель может отражать большой долг, а не большой аппарат управления.",
    },
  },
  "budget.gg.expenditure.gf02": {
    plain: {
      en: "What government at all levels spends on defence, as a share of the economy (GDP). This covers the armed forces, civil defence, military aid abroad and defence research. At 2 %, government spends 2 of every 100 units the economy produces on this.",
      de: "Was der Staat auf allen Ebenen für Verteidigung ausgibt, gemessen an der Wirtschaftsleistung (BIP). Dazu gehören Armee, Zivilschutz, militärische Hilfe im Ausland und Verteidigungsforschung. Bei 2 % fliessen von je 100 Franken Wirtschaftsleistung 2 Franken dorthin.",
      fr: "Ce que l'État, tous niveaux confondus, dépense pour la défense, en part du PIB. Cela comprend l'armée, la protection civile, l'aide militaire à l'étranger et la recherche en défense. À 2 %, l'État y consacre 2 unités sur 100 produites par l'économie.",
      it: "Quanto spende lo Stato, a tutti i livelli, per la difesa, in quota del PIL. Comprende le forze armate, la protezione civile, gli aiuti militari all'estero e la ricerca per la difesa. Al 2%, lo Stato vi destina 2 unità su 100 prodotte dall'economia.",
      ru: "Сколько государство на всех уровнях тратит на оборону, в доле ВВП. Сюда входят вооружённые силы, гражданская оборона, военная помощь другим странам и оборонные исследования. При 2 % государство тратит на это 2 из каждых 100 единиц, произведённых экономикой.",
    },
    careful: {
      en: "This is not the same as the defence spending figures used by alliances such as NATO, which count some items differently; military pensions, for example, are counted here under social protection.",
      de: "Das ist nicht dasselbe wie die Verteidigungsausgaben, die Bündnisse wie die NATO melden; diese zählen manches anders. Militärrenten etwa stehen hier unter soziale Sicherheit.",
      fr: "Ce n'est pas le même chiffre que les dépenses de défense publiées par des alliances comme l'OTAN, qui comptent certains postes autrement; les pensions militaires, par exemple, figurent ici sous protection sociale.",
      it: "Non è lo stesso dato della spesa per la difesa usato da alleanze come la NATO, che contano alcune voci in modo diverso; le pensioni militari, ad esempio, figurano qui sotto protezione sociale.",
      ru: "Это не то же самое, что оборонные расходы по методике союзов вроде НАТО, где часть статей считается иначе; например, военные пенсии здесь относятся к социальной защите.",
    },
  },
  "budget.gg.expenditure.gf03": {
    plain: {
      en: "What government at all levels spends on public order and safety, as a share of the economy (GDP). This covers the police, fire services, courts and prisons. At 2 %, government spends 2 of every 100 units the economy produces on this.",
      de: "Was der Staat auf allen Ebenen für öffentliche Ordnung und Sicherheit ausgibt, gemessen an der Wirtschaftsleistung (BIP). Dazu gehören Polizei, Feuerwehr, Gerichte und Gefängnisse. Bei 2 % fliessen von je 100 Franken Wirtschaftsleistung 2 Franken dorthin.",
      fr: "Ce que l'État, tous niveaux confondus, dépense pour l'ordre et la sécurité publics, en part du PIB. Cela comprend la police, les pompiers, les tribunaux et les prisons. À 2 %, l'État y consacre 2 unités sur 100 produites par l'économie.",
      it: "Quanto spende lo Stato, a tutti i livelli, per l'ordine pubblico e la sicurezza, in quota del PIL. Comprende polizia, vigili del fuoco, tribunali e carceri. Al 2%, lo Stato vi destina 2 unità su 100 prodotte dall'economia.",
      ru: "Сколько государство на всех уровнях тратит на общественный порядок и безопасность, в доле ВВП. Сюда входят полиция, пожарная охрана, суды и тюрьмы. При 2 % государство тратит на это 2 из каждых 100 единиц, произведённых экономикой.",
    },
    careful: {
      en: "More spending does not by itself mean more crime or more safety. It also depends on wages, on how services are organised and on what is left to private security firms.",
      de: "Mehr Ausgaben bedeuten für sich weder mehr Kriminalität noch mehr Sicherheit. Der Wert hängt auch von Löhnen, von der Organisation der Dienste und davon ab, was privaten Sicherheitsfirmen überlassen wird.",
      fr: "Plus de dépenses ne signifie en soi ni plus de criminalité ni plus de sécurité. Le chiffre dépend aussi des salaires, de l'organisation des services et de ce qui est laissé aux entreprises de sécurité privées.",
      it: "Più spesa non significa di per sé più criminalità né più sicurezza. Il valore dipende anche dai salari, dall'organizzazione dei servizi e da quanto è lasciato a imprese di sicurezza private.",
      ru: "Большие расходы сами по себе не означают ни больше преступности, ни больше безопасности. Показатель зависит и от зарплат, и от устройства служб, и от того, что отдано частным охранным фирмам.",
    },
  },
  "budget.gg.expenditure.gf04": {
    plain: {
      en: "What government at all levels spends on economic affairs, as a share of the economy (GDP). This covers transport such as roads and railways, agriculture, energy, support for businesses and labour market programmes. At 2 %, government spends 2 of every 100 units the economy produces on this.",
      de: "Was der Staat auf allen Ebenen für wirtschaftliche Angelegenheiten ausgibt, gemessen an der Wirtschaftsleistung (BIP). Dazu gehören Verkehr wie Strassen und Bahn, Landwirtschaft, Energie, Unterstützung von Unternehmen und Arbeitsmarktprogramme. Bei 2 % fliessen von je 100 Franken Wirtschaftsleistung 2 Franken dorthin.",
      fr: "Ce que l'État, tous niveaux confondus, dépense pour les affaires économiques, en part du PIB. Cela comprend les transports comme les routes et le rail, l'agriculture, l'énergie, le soutien aux entreprises et les programmes pour l'emploi. À 2 %, l'État y consacre 2 unités sur 100 produites par l'économie.",
      it: "Quanto spende lo Stato, a tutti i livelli, per gli affari economici, in quota del PIL. Comprende trasporti come strade e ferrovie, agricoltura, energia, sostegno alle imprese e programmi per il mercato del lavoro. Al 2%, lo Stato vi destina 2 unità su 100 prodotte dall'economia.",
      ru: "Сколько государство на всех уровнях тратит на экономическую деятельность, в доле ВВП. Сюда входят транспорт (дороги, железные дороги), сельское хозяйство, энергетика, поддержка бизнеса и программы на рынке труда. При 2 % государство тратит на это 2 из каждых 100 единиц, произведённых экономикой.",
    },
    careful: {
      en: "This is a broad mix, and large one-off items, such as support for companies in a crisis or a big transport project, can make it jump in a single year.",
      de: "Das ist eine breite Mischung; grosse einmalige Posten wie Hilfen für Firmen in einer Krise oder ein grosses Verkehrsprojekt können den Wert in einem einzelnen Jahr stark ansteigen lassen.",
      fr: "C'est un ensemble très large: de grosses opérations ponctuelles, comme une aide aux entreprises en crise ou un grand projet de transport, peuvent le faire bondir en une seule année.",
      it: "È un insieme molto ampio: grandi voci una tantum, come aiuti alle imprese in una crisi o un grande progetto di trasporto, possono farlo salire di colpo in un solo anno.",
      ru: "Это очень широкая категория, и крупные разовые расходы, например помощь компаниям в кризис или большой транспортный проект, могут резко поднять её в отдельный год.",
    },
  },
  "budget.gg.expenditure.gf05": {
    plain: {
      en: "What government at all levels spends on environmental protection, as a share of the economy (GDP). This covers waste collection, sewage treatment, reducing pollution and protecting nature and landscapes. At 2 %, government spends 2 of every 100 units the economy produces on this.",
      de: "Was der Staat auf allen Ebenen für Umweltschutz ausgibt, gemessen an der Wirtschaftsleistung (BIP). Dazu gehören Abfallentsorgung, Abwasserreinigung, Verminderung der Umweltverschmutzung und Schutz von Natur und Landschaft. Bei 2 % fliessen von je 100 Franken Wirtschaftsleistung 2 Franken dorthin.",
      fr: "Ce que l'État, tous niveaux confondus, dépense pour la protection de l'environnement, en part du PIB. Cela comprend la gestion des déchets, l'épuration des eaux usées, la lutte contre la pollution et la protection de la nature et des paysages. À 2 %, l'État y consacre 2 unités sur 100 produites par l'économie.",
      it: "Quanto spende lo Stato, a tutti i livelli, per la protezione dell'ambiente, in quota del PIL. Comprende gestione dei rifiuti, depurazione delle acque reflue, riduzione dell'inquinamento e tutela della natura e del paesaggio. Al 2%, lo Stato vi destina 2 unità su 100 prodotte dall'economia.",
      ru: "Сколько государство на всех уровнях тратит на охрану окружающей среды, в доле ВВП. Сюда входят вывоз отходов, очистка сточных вод, борьба с загрязнением и охрана природы и ландшафтов. При 2 % государство тратит на это 2 из каждых 100 единиц, произведённых экономикой.",
    },
    careful: {
      en: "Where waste or sewage services are run by companies outside government, their spending does not appear here, so a low figure does not mean the environment is neglected.",
      de: "Wo Abfall- oder Abwasserdienste von Unternehmen ausserhalb des Staates betrieben werden, erscheinen ihre Ausgaben hier nicht; ein tiefer Wert heisst also nicht, dass die Umwelt vernachlässigt wird.",
      fr: "Là où les déchets ou l'épuration sont gérés par des entreprises hors de l'État, leurs dépenses n'apparaissent pas ici: un chiffre bas ne signifie pas que l'environnement est négligé.",
      it: "Dove rifiuti o depurazione sono gestiti da imprese esterne allo Stato, la loro spesa qui non compare: un valore basso non significa che l'ambiente sia trascurato.",
      ru: "Если вывоз отходов или очистку стоков ведут компании вне государственного сектора, их расходы здесь не видны, поэтому низкий показатель не означает, что природой пренебрегают.",
    },
  },
  "budget.gg.expenditure.gf06": {
    plain: {
      en: "What government at all levels spends on housing and community amenities, as a share of the economy (GDP). This covers building and improving housing, developing towns and villages, water supply and street lighting. At 2 %, government spends 2 of every 100 units the economy produces on this.",
      de: "Was der Staat auf allen Ebenen für Wohnungswesen und kommunale Einrichtungen ausgibt, gemessen an der Wirtschaftsleistung (BIP). Dazu gehören Bau und Erneuerung von Wohnraum, Orts- und Siedlungsentwicklung, Wasserversorgung und Strassenbeleuchtung. Bei 2 % fliessen von je 100 Franken Wirtschaftsleistung 2 Franken dorthin.",
      fr: "Ce que l'État, tous niveaux confondus, dépense pour le logement et les équipements collectifs, en part du PIB. Cela comprend la construction et la rénovation de logements, l'aménagement des localités, l'approvisionnement en eau et l'éclairage public. À 2 %, l'État y consacre 2 unités sur 100 produites par l'économie.",
      it: "Quanto spende lo Stato, a tutti i livelli, per l'edilizia abitativa e i servizi collettivi, in quota del PIL. Comprende costruzione e rinnovo di alloggi, sviluppo di città e paesi, approvvigionamento idrico e illuminazione pubblica. Al 2%, lo Stato vi destina 2 unità su 100 prodotte dall'economia.",
      ru: "Сколько государство на всех уровнях тратит на жилищно-коммунальное хозяйство, в доле ВВП. Сюда входят строительство и обновление жилья, развитие населённых пунктов, водоснабжение и уличное освещение. При 2 % государство тратит на это 2 из каждых 100 единиц, произведённых экономикой.",
    },
    careful: {
      en: "Housing allowances paid to people are not counted here but under social protection, so this figure says little about how much a country helps people with rent.",
      de: "Wohnbeihilfen an Personen zählen nicht hier, sondern unter soziale Sicherheit; der Wert sagt also wenig darüber, wie stark ein Land beim Mietzins hilft.",
      fr: "Les aides au logement versées aux personnes ne sont pas comptées ici mais sous protection sociale: ce chiffre dit donc peu sur l'aide d'un pays pour payer le loyer.",
      it: "Gli aiuti per l'alloggio versati alle persone non sono contati qui ma sotto protezione sociale: questo valore dice quindi poco su quanto un Paese aiuta a pagare l'affitto.",
      ru: "Жилищные пособия людям учитываются не здесь, а в социальной защите, поэтому показатель мало говорит о том, как страна помогает платить за жильё.",
    },
  },
  "budget.gg.expenditure.gf07": {
    plain: {
      en: "What government at all levels spends on health, as a share of the economy (GDP). This covers hospitals, doctors and outpatient care, medicines and medical products, and public health services. At 2 %, government spends 2 of every 100 units the economy produces on this.",
      de: "Was der Staat auf allen Ebenen für Gesundheit ausgibt, gemessen an der Wirtschaftsleistung (BIP). Dazu gehören Spitäler, ambulante Behandlung, Medikamente und medizinische Produkte sowie öffentliche Gesundheitsdienste. Bei 2 % fliessen von je 100 Franken Wirtschaftsleistung 2 Franken dorthin.",
      fr: "Ce que l'État, tous niveaux confondus, dépense pour la santé, en part du PIB. Cela comprend les hôpitaux, les soins ambulatoires, les médicaments et produits médicaux, et les services de santé publique. À 2 %, l'État y consacre 2 unités sur 100 produites par l'économie.",
      it: "Quanto spende lo Stato, a tutti i livelli, per la sanità, in quota del PIL. Comprende ospedali, cure ambulatoriali, medicinali e prodotti medici e servizi di sanità pubblica. Al 2%, lo Stato vi destina 2 unità su 100 prodotte dall'economia.",
      ru: "Сколько государство на всех уровнях тратит на здравоохранение, в доле ВВП. Сюда входят больницы, амбулаторная помощь, лекарства и медицинские изделия, а также службы общественного здравоохранения. При 2 % государство тратит на это 2 из каждых 100 единиц, произведённых экономикой.",
    },
    careful: {
      en: "Only government spending counts. What people pay themselves or through private insurance is left out, so this is not a country's total health spending.",
      de: "Gezählt werden nur staatliche Ausgaben. Was Menschen selbst oder über private Versicherungen zahlen, fehlt; das sind also nicht die gesamten Gesundheitsausgaben eines Landes.",
      fr: "Seules les dépenses publiques comptent. Ce que les gens paient eux-mêmes ou par des assurances privées n'y figure pas: ce ne sont donc pas toutes les dépenses de santé d'un pays.",
      it: "Conta solo la spesa pubblica. Ciò che le persone pagano di tasca propria o tramite assicurazioni private è escluso: non è quindi la spesa sanitaria totale di un Paese.",
      ru: "Учитываются только государственные расходы. То, что люди платят сами или через частные страховки, сюда не входит, поэтому это не все расходы страны на здравоохранение.",
    },
  },
  "budget.gg.expenditure.gf08": {
    plain: {
      en: "What government at all levels spends on recreation, culture and religion, as a share of the economy (GDP). This covers sports facilities, museums, libraries, theatres, broadcasting and publishing, and support for religious and community groups. At 2 %, government spends 2 of every 100 units the economy produces on this.",
      de: "Was der Staat auf allen Ebenen für Freizeit, Kultur und Religion ausgibt, gemessen an der Wirtschaftsleistung (BIP). Dazu gehören Sportanlagen, Museen, Bibliotheken, Theater, Rundfunk und Verlagswesen sowie Beiträge an religiöse und andere Gemeinschaften. Bei 2 % fliessen von je 100 Franken Wirtschaftsleistung 2 Franken dorthin.",
      fr: "Ce que l'État, tous niveaux confondus, dépense pour les loisirs, la culture et le culte, en part du PIB. Cela comprend sport, musées, bibliothèques, théâtres, radiodiffusion et édition, et le soutien aux communautés religieuses et associatives. À 2 %, l'État y consacre 2 unités sur 100 produites par l'économie.",
      it: "Quanto spende lo Stato, a tutti i livelli, per le attività ricreative, la cultura e il culto, in quota del PIL. Comprende impianti sportivi, musei, biblioteche e teatri, radiotelevisione ed editoria e il sostegno a comunità religiose e associative. Al 2%, lo Stato vi destina 2 unità su 100 prodotte dall'economia.",
      ru: "Сколько государство на всех уровнях тратит на отдых, культуру и религию, в доле ВВП. Сюда входят спортивные объекты, музеи, библиотеки и театры, вещание и издательское дело, а также поддержка религиозных и общественных организаций. При 2 % государство тратит на это 2 из каждых 100 единиц, произведённых экономикой.",
    },
    careful: {
      en: "Countries organise and fund culture, broadcasting and churches in very different ways, for example through fees, church taxes or private sponsors, so the figure is hard to compare.",
      de: "Länder organisieren und finanzieren Kultur, Rundfunk und Kirchen sehr unterschiedlich, etwa über Gebühren, Kirchensteuern oder private Geldgeber; der Wert ist daher schwer vergleichbar.",
      fr: "Les pays organisent et financent la culture, la radiodiffusion et les Églises de manières très différentes, par exemple par des redevances, des impôts ecclésiastiques ou des mécènes: le chiffre se compare mal.",
      it: "I Paesi organizzano e finanziano cultura, radiotelevisione e chiese in modi molto diversi, ad esempio con canoni, imposte di culto o sponsor privati: il valore è difficile da confrontare.",
      ru: "Страны очень по-разному организуют и финансируют культуру, вещание и религиозные организации, например через сборы, церковный налог или частных спонсоров, поэтому показатель трудно сравнивать.",
    },
  },
  "budget.gg.expenditure.gf09": {
    plain: {
      en: "What government at all levels spends on education, as a share of the economy (GDP). This covers schools from pre-school onwards, vocational training, universities and support services such as school transport. At 2 %, government spends 2 of every 100 units the economy produces on this.",
      de: "Was der Staat auf allen Ebenen für Bildung ausgibt, gemessen an der Wirtschaftsleistung (BIP). Dazu gehören Schulen ab dem Kindergarten, Berufsbildung, Hochschulen und unterstützende Dienste wie Schultransporte. Bei 2 % fliessen von je 100 Franken Wirtschaftsleistung 2 Franken dorthin.",
      fr: "Ce que l'État, tous niveaux confondus, dépense pour l'enseignement, en part du PIB. Cela comprend l'école dès le préscolaire, la formation professionnelle, les hautes écoles et des services d'appui comme les transports scolaires. À 2 %, l'État y consacre 2 unités sur 100 produites par l'économie.",
      it: "Quanto spende lo Stato, a tutti i livelli, per l'istruzione, in quota del PIL. Comprende la scuola dall'infanzia in poi, la formazione professionale, le università e servizi di supporto come i trasporti scolastici. Al 2%, lo Stato vi destina 2 unità su 100 prodotte dall'economia.",
      ru: "Сколько государство на всех уровнях тратит на образование, в доле ВВП. Сюда входят школы начиная с дошкольного уровня, профессиональное обучение, вузы и вспомогательные услуги, например школьный транспорт. При 2 % государство тратит на это 2 из каждых 100 единиц, произведённых экономикой.",
    },
    careful: {
      en: "The figure also depends on how many children and young people a country has, and private spending on education, such as private school fees, is not included.",
      de: "Der Wert hängt auch davon ab, wie viele Kinder und Jugendliche ein Land hat; private Bildungsausgaben, etwa Schulgelder an Privatschulen, sind nicht enthalten.",
      fr: "Le chiffre dépend aussi du nombre d'enfants et de jeunes dans le pays, et les dépenses privées d'éducation, comme les écolages d'écoles privées, ne sont pas comprises.",
      it: "Il valore dipende anche da quanti bambini e giovani ha un Paese, e la spesa privata per l'istruzione, come le rette delle scuole private, non è compresa.",
      ru: "Показатель зависит и от того, сколько в стране детей и молодёжи, а частные расходы на образование, например плата за частные школы, не учитываются.",
    },
  },
  "budget.gg.expenditure.gf10": {
    plain: {
      en: "What government at all levels spends on social protection, as a share of the economy (GDP). This covers old-age pensions, sickness and disability benefits, family support, unemployment benefits, housing aid and help against poverty. At 2 %, government spends 2 of every 100 units the economy produces on this.",
      de: "Was der Staat auf allen Ebenen für soziale Sicherheit ausgibt, gemessen an der Wirtschaftsleistung (BIP). Dazu gehören Altersrenten, Leistungen bei Krankheit und Invalidität, Familienzulagen, Arbeitslosengeld, Wohnhilfen und Hilfe gegen Armut. Bei 2 % fliessen von je 100 Franken Wirtschaftsleistung 2 Franken dorthin.",
      fr: "Ce que l'État, tous niveaux confondus, dépense pour la protection sociale, en part du PIB. Cela comprend rentes de vieillesse, prestations maladie et invalidité, aide aux familles, chômage, aide au logement et lutte contre la pauvreté. À 2 %, l'État y consacre 2 unités sur 100 produites par l'économie.",
      it: "Quanto spende lo Stato, a tutti i livelli, per la protezione sociale, in quota del PIL. Comprende rendite di vecchiaia, prestazioni per malattia e invalidità, aiuti a famiglie e figli, indennità di disoccupazione, aiuti per l'alloggio e contro la povertà. Al 2%, lo Stato vi destina 2 unità su 100 prodotte dall'economia.",
      ru: "Сколько государство на всех уровнях тратит на социальную защиту, в доле ВВП. Сюда входят пенсии по старости, пособия по болезни и инвалидности, помощь семьям и детям, пособия по безработице, жилищная помощь и помощь бедным. При 2 % государство тратит на это 2 из каждых 100 единиц, произведённых экономикой.",
    },
    careful: {
      en: "An ageing population or a recession can raise this figure without any change in the law. Pensions paid by compulsory private funds are not counted, which makes some countries look lower.",
      de: "Eine alternde Bevölkerung oder eine Rezession kann den Wert erhöhen, ohne dass sich ein Gesetz ändert. Renten aus obligatorischen privaten Kassen zählen nicht, was manche Länder tiefer erscheinen lässt.",
      fr: "Le vieillissement de la population ou une récession peuvent faire monter ce chiffre sans changement de loi. Les rentes versées par des caisses privées obligatoires ne comptent pas, ce qui fait paraître certains pays plus bas.",
      it: "L'invecchiamento della popolazione o una recessione possono far salire il valore senza alcun cambiamento di legge. Le rendite di casse private obbligatorie non contano, il che fa sembrare più bassi alcuni Paesi.",
      ru: "Старение населения или экономический спад могут поднять показатель без изменения законов. Пенсии из обязательных частных фондов не учитываются, из-за чего у некоторых стран он ниже.",
    },
  },
  "budget.gg.revenue.total": {
    plain: {
      en: "All the money that all levels of government together receive, compared with the size of the economy (GDP): taxes, social contributions, sales and fees, property income and transfers. If it is 40 %, then for every 100 units of money the economy produces, government receives 40.",
      de: "Alles Geld, das der Staat auf allen Ebenen zusammen einnimmt, gemessen an der Wirtschaftsleistung (BIP): Steuern, Sozialbeiträge, Verkäufe und Gebühren, Vermögenserträge und Transfers. Bei 40 % nimmt der Staat von je 100 Franken, die die Wirtschaft erarbeitet, 40 Franken ein.",
      fr: "Tout l'argent que l'État, tous niveaux confondus, perçoit, rapporté à la taille de l'économie (PIB): impôts, cotisations sociales, ventes et émoluments, revenus de la propriété et transferts. À 40 %, sur 100 unités de richesse produite, l'État en perçoit 40.",
      it: "Tutto il denaro che lo Stato, tutti i livelli insieme, incassa, rispetto alla dimensione dell'economia (PIL): imposte, contributi sociali, vendite e tariffe, redditi da capitale e trasferimenti. Se è il 40%, per ogni 100 unità di ricchezza prodotta lo Stato ne incassa 40.",
      ru: "Все деньги, которые получает государство на всех уровнях вместе, по сравнению с размером экономики (ВВП): налоги, социальные взносы, продажи и сборы, доходы от собственности и трансферты. Если показатель 40 %, то из каждых 100 денежных единиц, которые производит экономика, государство получает 40.",
    },
    careful: {
      en: "This is more than tax: it also includes sales, fees and property income. Money passed between levels of government is counted only once, and compulsory payments to private funds are not included.",
      de: "Das ist mehr als Steuern: Auch Verkäufe, Gebühren und Vermögenserträge zählen dazu. Geld zwischen den Staatsebenen wird nur einmal gezählt, und obligatorische Zahlungen an private Kassen sind nicht enthalten.",
      fr: "C'est plus que les impôts: les ventes, émoluments et revenus de la propriété en font aussi partie. L'argent entre niveaux de l'État n'est compté qu'une fois, et les paiements obligatoires à des caisses privées n'y sont pas.",
      it: "È più delle sole imposte: comprende anche vendite, tariffe e redditi da capitale. Il denaro tra i livelli dello Stato è contato una volta, e i pagamenti obbligatori a casse private non sono compresi.",
      ru: "Это больше, чем налоги: сюда входят также продажи, сборы и доходы от собственности. Деньги между уровнями власти считаются один раз, а обязательные платежи в частные фонды не учитываются.",
    },
  },
  "budget.gg.revenue.d5rec": {
    plain: {
      en: "What government at all levels receives in taxes on income and wealth, as a share of the economy (GDP). This includes income tax on people, profit tax on companies and regular taxes on wealth. At 5 %, government receives 5 of every 100 units the economy produces this way.",
      de: "Was der Staat auf allen Ebenen an Steuern auf Einkommen und Vermögen einnimmt, gemessen an der Wirtschaftsleistung (BIP). Dazu gehören die Einkommenssteuer von Personen, die Gewinnsteuer von Unternehmen und laufende Vermögenssteuern. Bei 5 % fliessen von je 100 Franken Wirtschaftsleistung 5 Franken so an den Staat.",
      fr: "Ce que l'État, tous niveaux confondus, perçoit sous forme d'impôts sur le revenu et la fortune, en part du PIB. Cela comprend l'impôt sur le revenu des personnes, l'impôt sur le bénéfice des entreprises et les impôts réguliers sur la fortune. À 5 %, l'État perçoit ainsi 5 unités sur 100 produites par l'économie.",
      it: "Quanto incassa lo Stato, a tutti i livelli, come imposte sul reddito e sul patrimonio, in quota del PIL. Comprende l'imposta sul reddito delle persone, l'imposta sull'utile delle imprese e le imposte periodiche sul patrimonio. Al 5%, lo Stato incassa così 5 unità su 100 prodotte dall'economia.",
      ru: "Сколько государство на всех уровнях получает в виде налогов на доходы и имущество, в доле ВВП. Сюда входят подоходный налог с людей, налог на прибыль компаний и регулярные налоги на имущество. При 5 % государство так получает 5 из каждых 100 единиц, произведённых экономикой.",
    },
    careful: {
      en: "Social contributions taken from wages are not included, and one-off taxes such as inheritance tax are counted under capital taxes, not here.",
      de: "Sozialbeiträge auf Löhnen sind nicht enthalten, und einmalige Steuern wie die Erbschaftssteuer zählen zu den Kapitalsteuern, nicht hierher.",
      fr: "Les cotisations sociales prélevées sur les salaires n'y sont pas, et les impôts ponctuels comme l'impôt sur les successions sont comptés parmi les impôts en capital, pas ici.",
      it: "I contributi sociali sui salari non sono compresi, e le imposte una tantum come quella di successione sono contate tra le imposte in conto capitale, non qui.",
      ru: "Социальные взносы с зарплат сюда не входят, а разовые налоги, например на наследство, учитываются как налоги на капитал, а не здесь.",
    },
  },
  "budget.gg.revenue.d2rec": {
    plain: {
      en: "What government at all levels receives in taxes on sales, production and imports, as a share of the economy (GDP). This includes value added tax, duties on fuel, tobacco and alcohol, customs duties and other taxes businesses pay for producing. At 5 %, government receives 5 of every 100 units the economy produces this way.",
      de: "Was der Staat auf allen Ebenen an Steuern auf Verkäufe, Produktion und Importe einnimmt, gemessen an der Wirtschaftsleistung (BIP). Dazu gehören Mehrwertsteuer, Abgaben auf Treibstoff, Tabak und Alkohol, Zölle und andere Steuern auf die Produktion. Bei 5 % fliessen von je 100 Franken Wirtschaftsleistung 5 Franken so an den Staat.",
      fr: "Ce que l'État, tous niveaux confondus, perçoit sous forme d'impôts sur les ventes, la production et les importations, en part du PIB. Cela comprend la TVA, les taxes sur les carburants, le tabac et l'alcool, les droits de douane et d'autres impôts sur la production. À 5 %, l'État perçoit ainsi 5 unités sur 100 produites par l'économie.",
      it: "Quanto incassa lo Stato, a tutti i livelli, come imposte su vendite, produzione e importazioni, in quota del PIL. Comprende l'IVA, le imposte su carburanti, tabacco e alcol, i dazi doganali e altre imposte che le imprese pagano sulla produzione. Al 5%, lo Stato incassa così 5 unità su 100 prodotte dall'economia.",
      ru: "Сколько государство на всех уровнях получает в виде налогов на продажи, производство и импорт, в доле ВВП. Сюда входят НДС, акцизы на топливо, табак и алкоголь, таможенные пошлины и другие налоги, которые компании платят за производство. При 5 % государство так получает 5 из каждых 100 единиц, произведённых экономикой.",
    },
    careful: {
      en: "Businesses hand these taxes over, but much of the cost can end up in the prices people pay. The figure also moves with how much people buy, not only with tax rates.",
      de: "Firmen liefern diese Steuern ab, doch ein grosser Teil der Kosten kann in den Preisen landen, die Menschen zahlen. Der Wert bewegt sich auch mit dem Konsum, nicht nur mit den Steuersätzen.",
      fr: "Les entreprises versent ces impôts, mais une grande partie du coût peut se retrouver dans les prix payés par les gens. Le chiffre varie aussi avec la consommation, pas seulement avec les taux.",
      it: "Le imprese versano queste imposte, ma gran parte del costo può finire nei prezzi pagati dalle persone. Il valore varia anche con i consumi, non solo con le aliquote.",
      ru: "Эти налоги перечисляют компании, но большая часть их может оказаться в ценах, которые платят люди. Показатель меняется и вместе с объёмом покупок, а не только со ставками.",
    },
  },
  "budget.gg.revenue.d61rec": {
    plain: {
      en: "What government at all levels receives in social contributions, as a share of the economy (GDP). These are payments by employers, employees and the self-employed into public social insurance, such as pensions and unemployment insurance. At 5 %, government receives 5 of every 100 units the economy produces this way.",
      de: "Was der Staat auf allen Ebenen an Sozialbeiträgen einnimmt, gemessen an der Wirtschaftsleistung (BIP). Das sind Zahlungen von Arbeitgebern, Angestellten und Selbständigen an staatliche Sozialversicherungen, etwa für Renten oder Arbeitslosigkeit. Bei 5 % fliessen von je 100 Franken Wirtschaftsleistung 5 Franken so an den Staat.",
      fr: "Ce que l'État, tous niveaux confondus, perçoit sous forme de cotisations sociales, en part du PIB. Ce sont les versements des employeurs, des salariés et des indépendants aux assurances sociales publiques, comme les rentes et l'assurance chômage. À 5 %, l'État perçoit ainsi 5 unités sur 100 produites par l'économie.",
      it: "Quanto incassa lo Stato, a tutti i livelli, come contributi sociali, in quota del PIL. Sono i versamenti di datori di lavoro, dipendenti e indipendenti alle assicurazioni sociali pubbliche, come rendite e assicurazione contro la disoccupazione. Al 5%, lo Stato incassa così 5 unità su 100 prodotte dall'economia.",
      ru: "Сколько государство на всех уровнях получает в виде социальных взносов, в доле ВВП. Это платежи работодателей, работников и самозанятых в государственное социальное страхование, например пенсионное и на случай безработицы. При 5 % государство так получает 5 из каждых 100 единиц, произведённых экономикой.",
    },
    careful: {
      en: "It depends on how a country pays for its social system: where benefits are funded from general taxes or through compulsory private funds, this figure is lower without people paying less.",
      de: "Der Wert hängt davon ab, wie ein Land sein Sozialsystem finanziert: Wo Leistungen über allgemeine Steuern oder obligatorische private Kassen bezahlt werden, ist er tiefer, ohne dass die Menschen weniger zahlen.",
      fr: "Le chiffre dépend de la façon dont un pays finance son système social: là où les prestations passent par l'impôt ou par des caisses privées obligatoires, il est plus bas sans que les gens paient moins.",
      it: "Il valore dipende da come un Paese finanzia il suo sistema sociale: dove le prestazioni passano per le imposte o per casse private obbligatorie è più basso, senza che le persone paghino meno.",
      ru: "Показатель зависит от того, как страна финансирует социальную систему: если выплаты идут из общих налогов или через обязательные частные фонды, он ниже, хотя люди платят не меньше.",
    },
  },
  "budget.gg.revenue.p11_p12_p131": {
    plain: {
      en: "What government at all levels receives from sales, fees and charges, as a share of the economy (GDP). This is money government earns by selling or charging for goods and services, for example entry tickets or permit fees. At 5 %, government receives 5 of every 100 units the economy produces this way.",
      de: "Was der Staat auf allen Ebenen aus Verkäufen, Gebühren und Entgelten einnimmt, gemessen an der Wirtschaftsleistung (BIP). Das ist Geld, das der Staat mit Verkäufen oder Gebühren für Waren und Dienstleistungen verdient, etwa Eintritte oder Bewilligungsgebühren. Bei 5 % fliessen von je 100 Franken Wirtschaftsleistung 5 Franken so an den Staat.",
      fr: "Ce que l'État, tous niveaux confondus, perçoit grâce aux ventes, émoluments et redevances, en part du PIB. C'est l'argent que l'État gagne en vendant ou facturant des biens et services, par exemple des entrées ou des émoluments pour autorisations. À 5 %, l'État perçoit ainsi 5 unités sur 100 produites par l'économie.",
      it: "Quanto incassa lo Stato, a tutti i livelli, da vendite, tasse e tariffe, in quota del PIL. È il denaro che lo Stato guadagna vendendo beni e servizi o facendoli pagare, ad esempio biglietti d'ingresso, tasse per permessi o tariffe per servizi pubblici. Al 5%, lo Stato incassa così 5 unità su 100 prodotte dall'economia.",
      ru: "Сколько государство на всех уровнях получает от продаж, сборов и платы за услуги, в доле ВВП. Это деньги, которые государство получает, продавая товары и услуги или беря за них плату, например за входные билеты или разрешения. При 5 % государство так получает 5 из каждых 100 единиц, произведённых экономикой.",
    },
    careful: {
      en: "Where services like water, waste or transport are run by public companies outside government, their sales are not counted here, so the figure depends on how a country organises them.",
      de: "Wo Dienste wie Wasser, Abfall oder Verkehr von öffentlichen Unternehmen ausserhalb des Staatssektors erbracht werden, zählen ihre Verkäufe nicht hierher; der Wert hängt also von der Organisation ab.",
      fr: "Là où l'eau, les déchets ou les transports sont gérés par des entreprises publiques hors du secteur de l'État, leurs ventes ne sont pas comptées ici: le chiffre dépend donc de l'organisation.",
      it: "Dove acqua, rifiuti o trasporti sono gestiti da aziende pubbliche fuori dal settore statale, le loro vendite non sono contate qui: il valore dipende quindi dall'organizzazione.",
      ru: "Если вода, вывоз отходов или транспорт находятся в руках госкомпаний вне государственного сектора, их продажи здесь не учитываются, поэтому показатель зависит от устройства этих услуг.",
    },
  },
  "budget.gg.revenue.d4rec": {
    plain: {
      en: "What government at all levels receives as income from property, as a share of the economy (GDP). This includes interest on money it lends or holds, dividends from companies it owns, and rent for land and natural resources. At 5 %, government receives 5 of every 100 units the economy produces this way.",
      de: "Was der Staat auf allen Ebenen an Vermögenserträgen einnimmt, gemessen an der Wirtschaftsleistung (BIP). Dazu gehören Zinsen auf angelegtes Geld, Dividenden von Staatsbetrieben und Pachten für Land und Bodenschätze. Bei 5 % fliessen von je 100 Franken Wirtschaftsleistung 5 Franken so an den Staat.",
      fr: "Ce que l'État, tous niveaux confondus, perçoit sous forme de revenus de la propriété, en part du PIB. Cela comprend les intérêts sur l'argent placé, les dividendes des entreprises publiques et les loyers de terres et de ressources naturelles. À 5 %, l'État perçoit ainsi 5 unités sur 100 produites par l'économie.",
      it: "Quanto incassa lo Stato, a tutti i livelli, come redditi da capitale, in quota del PIL. Comprende interessi sul denaro prestato o investito, dividendi delle aziende possedute dallo Stato e canoni per terreni e risorse naturali. Al 5%, lo Stato incassa così 5 unità su 100 prodotte dall'economia.",
      ru: "Сколько государство на всех уровнях получает в виде доходов от собственности, в доле ВВП. Сюда входят проценты по выданным или размещённым средствам, дивиденды от принадлежащих государству компаний и арендная плата за землю и природные ресурсы. При 5 % государство так получает 5 из каждых 100 единиц, произведённых экономикой.",
    },
    careful: {
      en: "A high figure often reflects profitable state companies, a central bank or natural resources, and it can swing from year to year with profits and interest rates.",
      de: "Ein hoher Wert spiegelt oft gewinnstarke Staatsbetriebe, eine Zentralbank oder Bodenschätze, und er kann mit Gewinnen und Zinsen von Jahr zu Jahr stark schwanken.",
      fr: "Un chiffre élevé reflète souvent des entreprises publiques rentables, une banque centrale ou des ressources naturelles, et il peut varier fortement d'une année à l'autre avec les bénéfices et les taux.",
      it: "Un valore alto riflette spesso aziende statali redditizie, una banca centrale o risorse naturali, e può oscillare molto da un anno all'altro con utili e tassi d'interesse.",
      ru: "Высокий показатель часто связан с прибыльными госкомпаниями, центральным банком или природными ресурсами и может сильно меняться от года к году вместе с прибылью и ставками.",
    },
  },
  "budget.gg.revenue.d7rec": {
    plain: {
      en: "What government at all levels receives as other transfers, as a share of the economy (GDP). This is a mix of other regular payments, such as fines and payments from other countries or international bodies. At 5 %, government receives 5 of every 100 units the economy produces this way.",
      de: "Was der Staat auf allen Ebenen an übrigen Transfers einnimmt, gemessen an der Wirtschaftsleistung (BIP). Das ist eine Mischung weiterer laufender Zahlungen, etwa Bussen und Zahlungen anderer Länder oder internationaler Organisationen. Bei 5 % fliessen von je 100 Franken Wirtschaftsleistung 5 Franken so an den Staat.",
      fr: "Ce que l'État, tous niveaux confondus, perçoit sous forme d'autres transferts, en part du PIB. C'est un ensemble d'autres versements courants, comme les amendes et les paiements d'autres pays ou d'organisations internationales. À 5 %, l'État perçoit ainsi 5 unités sur 100 produites par l'économie.",
      it: "Quanto incassa lo Stato, a tutti i livelli, come altri trasferimenti, in quota del PIL. È un insieme di altri versamenti correnti, come multe e pagamenti di altri Paesi o di organizzazioni internazionali. Al 5%, lo Stato incassa così 5 unità su 100 prodotte dall'economia.",
      ru: "Сколько государство на всех уровнях получает в виде прочих трансфертов, в доле ВВП. Это набор других регулярных поступлений, например штрафы и платежи от других стран или международных организаций. При 5 % государство так получает 5 из каждых 100 единиц, произведённых экономикой.",
    },
    careful: {
      en: "Because it groups very different items, differences between countries often reflect accounting details rather than policy. It is not a tax.",
      de: "Weil hier sehr Verschiedenes zusammenkommt, spiegeln Unterschiede zwischen Ländern oft Buchungsdetails statt Politik. Es handelt sich nicht um eine Steuer.",
      fr: "Comme il regroupe des éléments très différents, les écarts entre pays tiennent souvent à des détails comptables plutôt qu'à la politique. Ce n'est pas un impôt.",
      it: "Poiché raggruppa voci molto diverse, le differenze tra Paesi riflettono spesso dettagli contabili più che scelte politiche. Non è un'imposta.",
      ru: "Поскольку здесь собраны очень разные статьи, различия между странами часто отражают тонкости учёта, а не политику. Это не налог.",
    },
  },
  "budget.gg.revenue.d9rec": {
    plain: {
      en: "What government at all levels receives as capital transfers and capital taxes, as a share of the economy (GDP). This includes one-off taxes such as inheritance and gift taxes, and grants for investment, for example from European Union funds. At 5 %, government receives 5 of every 100 units the economy produces this way.",
      de: "Was der Staat auf allen Ebenen an Vermögenstransfers und Kapitalsteuern einnimmt, gemessen an der Wirtschaftsleistung (BIP). Dazu gehören einmalige Steuern wie Erbschafts- und Schenkungssteuern sowie Investitionsbeiträge, etwa aus EU-Fonds. Bei 5 % fliessen von je 100 Franken Wirtschaftsleistung 5 Franken so an den Staat.",
      fr: "Ce que l'État, tous niveaux confondus, perçoit sous forme de transferts et d'impôts en capital, en part du PIB. Cela comprend des impôts ponctuels comme ceux sur les successions et donations, et des aides à l'investissement, par exemple de fonds de l'UE. À 5 %, l'État perçoit ainsi 5 unités sur 100 produites par l'économie.",
      it: "Quanto incassa lo Stato, a tutti i livelli, come trasferimenti e imposte in conto capitale, in quota del PIL. Comprende imposte una tantum come quelle su successioni e donazioni e contributi agli investimenti, ad esempio da fondi dell'Unione europea. Al 5%, lo Stato incassa così 5 unità su 100 prodotte dall'economia.",
      ru: "Сколько государство на всех уровнях получает в виде капитальных трансфертов и налогов на капитал, в доле ВВП. Сюда входят разовые налоги, например на наследство и дарение, и гранты на инвестиции, например из фондов Европейского союза. При 5 % государство так получает 5 из каждых 100 единиц, произведённых экономикой.",
    },
    careful: {
      en: "These are irregular, one-off receipts, so the figure can jump in a single year and says little about the normal tax level.",
      de: "Das sind unregelmässige, einmalige Einnahmen; der Wert kann daher in einem einzelnen Jahr springen und sagt wenig über die übliche Steuerlast.",
      fr: "Ce sont des recettes irrégulières et ponctuelles: le chiffre peut bondir en une seule année et dit peu sur le niveau habituel des impôts.",
      it: "Sono entrate irregolari e una tantum: il valore può balzare in un solo anno e dice poco sul livello abituale delle imposte.",
      ru: "Это нерегулярные разовые поступления, поэтому показатель может резко вырасти в отдельный год и мало говорит об обычном уровне налогов.",
    },
  },
  "budget.gg.revenue.d39rec": {
    plain: {
      en: "What government at all levels receives as subsidies, as a share of the economy (GDP): support paid to government bodies for what they produce. Money passed between parts of government is counted once, so this is support from outside general government.",
      de: "Was der Staat auf allen Ebenen als Subventionen erhält, als Anteil an der Wirtschaftsleistung (BIP): Unterstützung, die staatliche Stellen für das erhalten, was sie herstellen. Geld zwischen staatlichen Stellen wird nur einmal gezählt; es geht also um Unterstützung von ausserhalb des Staates.",
      fr: "Ce que les administrations publiques de tous niveaux reçoivent comme subventions, en part de l'économie (PIB) : un soutien versé à des organismes publics pour ce qu'ils produisent. L'argent passé entre administrations n'est compté qu'une fois : il s'agit donc d'un soutien venant de l'extérieur.",
      it: "Quanto le amministrazioni pubbliche di tutti i livelli ricevono come sussidi, in quota dell'economia (PIL): un sostegno versato a enti pubblici per ciò che producono. Il denaro passato tra amministrazioni è contato una sola volta: si tratta quindi di un sostegno dall'esterno.",
      ru: "Сколько органы власти всех уровней получают в виде субсидий, в доле экономики (ВВП): поддержка, которую государственные организации получают за то, что они производят. Деньги, переданные внутри государства, учитываются один раз, поэтому речь о поддержке извне.",
    },
    careful: {
      en: "This is not what government pays out as subsidies to businesses; that is spending, counted elsewhere.",
      de: "Das sind nicht die Subventionen, die der Staat an Unternehmen zahlt; das sind Ausgaben und werden anderswo gezählt.",
      fr: "Ce ne sont pas les subventions que l'État verse aux entreprises : celles-ci sont des dépenses, comptées ailleurs.",
      it: "Non sono i sussidi che lo Stato versa alle imprese: quelli sono spese, contate altrove.",
      ru: "Это не субсидии, которые государство выплачивает предприятиям: это расходы, они учитываются отдельно.",
    },
  },
  "budget.gg.balance": {
    plain: {
      en: "The difference between what all levels of government took in and what they spent in a year, compared with the size of the economy (GDP). A plus is a surplus, a minus a deficit. If it is -3 %, then for every 100 units of money the economy produced, government spent 3 more than it took in and had to borrow it.",
      de: "Der Unterschied zwischen dem, was der Staat auf allen Ebenen in einem Jahr eingenommen und ausgegeben hat, gemessen an der Wirtschaftsleistung (BIP). Plus ist ein Überschuss, minus ein Defizit. Bei -3 % gab der Staat pro 100 Franken Wirtschaftsleistung 3 Franken mehr aus, als er einnahm, und musste sie leihen.",
      fr: "La différence entre ce que l'État, tous niveaux confondus, a encaissé et dépensé en une année, rapportée à la taille de l'économie (PIB). Un plus est un excédent, un moins un déficit. À -3 %, pour 100 unités de richesse produite, l'État a dépensé 3 de plus qu'il n'a encaissé et a dû les emprunter.",
      it: "La differenza tra ciò che lo Stato, tutti i livelli insieme, ha incassato e speso in un anno, rispetto alla dimensione dell'economia (PIL). Un più è un avanzo, un meno un disavanzo. Se è -3%, per ogni 100 unità di ricchezza prodotta lo Stato ha speso 3 in più di quanto ha incassato e ha dovuto prenderle in prestito.",
      ru: "Разница между тем, что государство на всех уровнях получило и потратило за год, по сравнению с размером экономики (ВВП). Плюс - профицит, минус - дефицит. Если показатель -3 %, то на каждые 100 денежных единиц, произведённых экономикой, государство потратило на 3 больше, чем получило, и заняло их.",
    },
    careful: {
      en: "One year's balance is not the same as government debt, which is what has piled up over many years. A recession or one-off items, such as support in a crisis, can push the balance into deficit without any lasting change in policy.",
      de: "Der Saldo eines Jahres ist nicht dasselbe wie die Staatsschuld, die sich über viele Jahre angehäuft hat. Eine Rezession oder einmalige Posten, etwa Hilfen in einer Krise, können den Saldo ins Minus drücken, ohne dass sich die Politik dauerhaft ändert.",
      fr: "Le solde d'une année n'est pas la dette publique, qui s'est accumulée sur de nombreuses années. Une récession ou des opérations ponctuelles, comme une aide en temps de crise, peuvent creuser un déficit sans changement durable de politique.",
      it: "Il saldo di un anno non è il debito pubblico, che si è accumulato in molti anni. Una recessione o voci una tantum, come aiuti in una crisi, possono portare il saldo in negativo senza un cambiamento duraturo della politica.",
      ru: "Сальдо одного года - это не государственный долг, который накапливается за много лет. Спад в экономике или разовые расходы, например помощь в кризис, могут дать дефицит без устойчивого изменения политики.",
    },
  },
  "population.on_1_january": {
    plain: {
      en: "How many people live in the place on 1 January: everyone who usually lives there, whatever their nationality. A region's count is part of its country's.",
      de: "Wie viele Menschen am 1. Januar im Ort leben: alle, die üblicherweise dort wohnen, gleich welcher Staatsangehörigkeit. Die Zahl einer Region ist Teil der Zahl ihres Landes.",
      fr: "Combien de personnes vivent dans le lieu au 1er janvier : toutes celles qui y résident habituellement, quelle que soit leur nationalité. Le chiffre d'une région fait partie de celui de son pays.",
      it: "Quante persone vivono nel luogo al 1° gennaio: tutte quelle che vi abitano abitualmente, qualunque sia la loro cittadinanza. Il dato di una regione fa parte di quello del suo paese.",
      ru: "Сколько людей живёт в этом месте на 1 января: все, кто обычно там проживает, независимо от гражданства. Число жителей региона входит в число жителей его страны.",
    },
    careful: {
      en: "Another office's count for the same place and day can differ from this one. Compare figures from one publisher.",
      de: "Die Zahl eines anderen Amts für denselben Ort und Tag kann von dieser abweichen. Vergleichen Sie Zahlen desselben Herausgebers.",
      fr: "Le chiffre d'un autre office pour le même lieu et le même jour peut différer de celui-ci. Comparez des chiffres d'un même éditeur.",
      it: "Il dato di un altro ufficio per lo stesso luogo e lo stesso giorno può differire da questo. Confrontate dati di uno stesso editore.",
      ru: "Данные другой службы для того же места и дня могут отличаться от этих. Сравнивайте цифры одного издателя.",
    },
  },
  "geography.area": {
    plain: {
      en: "How large the place is, in square kilometres, lakes and rivers included. Its population divided by it is how many people live on each square kilometre.",
      de: "Wie gross der Ort ist, in Quadratkilometern, Seen und Flüsse eingeschlossen. Die Bevölkerung geteilt durch die Fläche ergibt, wie viele Menschen auf einem Quadratkilometer leben.",
      fr: "La taille du lieu, en kilomètres carrés, lacs et rivières compris. Sa population divisée par sa superficie donne le nombre d'habitants par kilomètre carré.",
      it: "Quanto è grande il luogo, in chilometri quadrati, laghi e fiumi compresi. La popolazione divisa per la superficie dà quante persone vivono su ogni chilometro quadrato.",
      ru: "Размер места в квадратных километрах, включая озёра и реки. Население, делённое на площадь, показывает, сколько людей живёт на одном квадратном километре.",
    },
    careful: {
      en: "Some publishers count land only, without lakes and rivers, and give a smaller figure for the same place.",
      de: "Manche Herausgeber zählen nur das Land, ohne Seen und Flüsse, und geben für denselben Ort eine kleinere Zahl an.",
      fr: "Certains éditeurs ne comptent que les terres, sans lacs ni rivières, et donnent un chiffre plus petit pour le même lieu.",
      it: "Alcuni editori contano solo le terre, senza laghi e fiumi, e danno un dato più piccolo per lo stesso luogo.",
      ru: "Некоторые издатели учитывают только сушу, без озёр и рек, и дают для того же места меньшую цифру.",
    },
  },
  "economy.gdp": {
    plain: {
      en: "The value of what the businesses, public bodies and other producers located in the place produce in a year, in million euro at that year's prices.",
      de: "Der Wert dessen, was die Unternehmen, öffentlichen Stellen und übrigen Produzenten im Ort in einem Jahr herstellen, in Millionen Euro zu den Preisen dieses Jahres.",
      fr: "La valeur de ce que les entreprises, organismes publics et autres producteurs situés dans le lieu produisent en une année, en millions d'euros aux prix de cette année.",
      it: "Il valore di ciò che le imprese, gli enti pubblici e gli altri produttori situati nel luogo producono in un anno, in milioni di euro ai prezzi di quell'anno.",
      ru: "Стоимость того, что предприятия, государственные организации и другие производители, расположенные в этом месте, производят за год, в млн евро в ценах этого года.",
    },
    careful: {
      en: "It is counted where the work is done, not where the workers live. At each year's prices, its growth includes the rise in prices.",
      de: "Gezählt wird, wo gearbeitet wird, nicht wo die Arbeitenden wohnen. Zu den Preisen jedes Jahres enthält sein Wachstum auch die Teuerung.",
      fr: "Il est compté là où le travail est fait, pas là où vivent ceux qui le font. Aux prix de chaque année, sa croissance comprend la hausse des prix.",
      it: "È contato dove si lavora, non dove vivono i lavoratori. Ai prezzi di ogni anno, la sua crescita comprende l'aumento dei prezzi.",
      ru: "Он учитывается там, где выполняется работа, а не там, где живут работники. В ценах каждого года его рост включает и рост цен.",
    },
  },
  "economy.gdp_per_head": {
    plain: {
      en: "GDP divided by the people who live in the place, in euro: how much is produced there for each inhabitant, not what each one earns.",
      de: "Das BIP geteilt durch die Menschen, die im Ort wohnen, in Euro: wie viel dort je Einwohner hergestellt wird, nicht was jeder verdient.",
      fr: "Le PIB divisé par les personnes qui vivent dans le lieu, en euros : ce qui y est produit par habitant, pas ce que chacun gagne.",
      it: "Il PIL diviso per le persone che vivono nel luogo, in euro: quanto vi si produce per abitante, non quanto guadagna ciascuno.",
      ru: "ВВП, делённый на число людей, живущих в этом месте, в евро: сколько там производится на одного жителя, а не сколько каждый зарабатывает.",
    },
    careful: {
      en: "Where many people work in a place but live elsewhere, the figure is high: their output is counted there, but they are not among the inhabitants it is divided by. It is not the income of the people who live there.",
      de: "Wo viele Menschen arbeiten, aber anderswo wohnen, ist der Wert hoch: Ihre Produktion wird dort gezählt, sie gehören aber nicht zu den Einwohnern, durch die geteilt wird. Er ist nicht das Einkommen der Menschen, die dort wohnen.",
      fr: "Là où beaucoup de personnes travaillent mais vivent ailleurs, le chiffre est élevé : leur production y est comptée, mais elles ne font pas partie des habitants par lesquels on divise. Ce n'est pas le revenu de ceux qui y vivent.",
      it: "Dove molte persone lavorano ma vivono altrove, il dato è alto: la loro produzione vi è contata, ma esse non sono tra gli abitanti per cui si divide. Non è il reddito di chi vi abita.",
      ru: "Там, где многие работают, но живут в другом месте, показатель высок: их продукция учитывается там, но они не входят в число жителей, на которое делят. Это не доход людей, которые там живут.",
    },
  },
  "population.mid_year": {
    plain: {
      en: "How many people live in the country, estimated for the middle of the year.",
      de: "Wie viele Menschen im Land leben, geschätzt für die Jahresmitte.",
      fr: "Combien de personnes vivent dans le pays, estimé pour le milieu de l'année.",
      it: "Quante persone vivono nel paese, stimate per la metà dell'anno.",
      ru: "Сколько людей живёт в стране, по оценке на середину года.",
    },
    careful: {
      en: "It is an estimate. A country's own statistical office counts on another day and by its own rules, so its figure differs.",
      de: "Es ist eine Schätzung. Das statistische Amt eines Landes zählt an einem anderen Tag und nach eigenen Regeln; seine Zahl weicht deshalb ab.",
      fr: "C'est une estimation. L'office statistique d'un pays compte à une autre date et selon ses propres règles ; son chiffre diffère donc.",
      it: "È una stima. L'istituto statistico di un paese conta in un altro giorno e con regole proprie, quindi il suo dato è diverso.",
      ru: "Это оценка. Статистическая служба страны считает на другую дату и по своим правилам, поэтому её цифра отличается.",
    },
  },
  "geography.surface_area": {
    plain: {
      en: "How large the country is, lakes and rivers included.",
      de: "Wie gross das Land ist, Seen und Flüsse eingeschlossen.",
      fr: "La taille du pays, lacs et rivières compris.",
      it: "Quanto è grande il paese, laghi e fiumi compresi.",
      ru: "Размер страны, включая озёра и реки.",
    },
    careful: {
      en: "A disputed border gives different areas depending on who measures. This is the figure the FAO reports.",
      de: "Bei einer umstrittenen Grenze hängt die Fläche davon ab, wer misst. Dies ist die Zahl, welche die FAO meldet.",
      fr: "Quand une frontière est contestée, la superficie dépend de qui la mesure. Ce chiffre est celui que la FAO communique.",
      it: "Con un confine conteso la superficie dipende da chi misura. Questo è il dato comunicato dalla FAO.",
      ru: "При спорной границе площадь зависит от того, кто измеряет. Это цифра, которую сообщает ФАО.",
    },
  },
  "economy.gdp_usd": {
    plain: {
      en: "How much the economy of the country produces in a year, in US dollars so that countries can be set side by side.",
      de: "Wie viel die Wirtschaft des Landes in einem Jahr herstellt, in US-Dollar, damit sich Länder nebeneinanderstellen lassen.",
      fr: "Ce que l'économie du pays produit en une année, en dollars américains pour pouvoir placer les pays côte à côte.",
      it: "Quanto produce l'economia del paese in un anno, in dollari USA per poter affiancare i paesi.",
      ru: "Сколько экономика страны производит за год, в долларах США, чтобы страны можно было сопоставить.",
    },
    careful: {
      en: "It moves with the exchange rate and with prices: a stronger currency or inflation raises it even when nothing more is produced.",
      de: "Es bewegt sich mit dem Wechselkurs und den Preisen: Eine stärkere Währung oder Teuerung erhöht es, auch wenn nicht mehr produziert wird.",
      fr: "Il varie avec le taux de change et les prix : une monnaie plus forte ou l'inflation l'augmentent même si l'on ne produit pas davantage.",
      it: "Si muove con il cambio e con i prezzi: una valuta più forte o l'inflazione lo alzano anche se non si produce di più.",
      ru: "Он меняется вместе с курсом валюты и ценами: укрепление валюты или инфляция повышают его, даже если производится не больше.",
    },
  },
  "economy.gdp_per_head_usd": {
    plain: {
      en: "How much the country produces for each person living there. It is not what each person earns.",
      de: "Wie viel das Land je Einwohner herstellt. Es ist nicht, was jeder verdient.",
      fr: "Ce que le pays produit par personne qui y vit. Ce n'est pas ce que chacun gagne.",
      it: "Quanto produce il paese per ogni persona che vi abita. Non è quanto guadagna ciascuno.",
      ru: "Сколько страна производит на каждого жителя. Это не то, сколько зарабатывает каждый.",
    },
    careful: {
      en: "Small countries where many commuters or foreign companies produce, such as Monaco or Luxembourg, stand very high. It also moves with the exchange rate.",
      de: "Kleine Länder, in denen viele Pendler oder ausländische Firmen produzieren, etwa Monaco oder Luxemburg, stehen sehr hoch. Es bewegt sich auch mit dem Wechselkurs.",
      fr: "Les petits pays où produisent beaucoup de frontaliers ou d'entreprises étrangères, comme Monaco ou le Luxembourg, se placent très haut. Il varie aussi avec le taux de change.",
      it: "I piccoli paesi dove producono molti frontalieri o imprese estere, come Monaco o il Lussemburgo, stanno molto in alto. Si muove anche con il cambio.",
      ru: "Небольшие страны, где работает много приезжающих или иностранных компаний, например Монако или Люксембург, стоят очень высоко. Показатель меняется и вместе с курсом валюты.",
    },
  },
  "economy.unemployment": {
    plain: {
      en: "Of the people who work or look for work, how many have none.",
      de: "Wie viele von denen, die arbeiten oder Arbeit suchen, keine haben.",
      fr: "Parmi les personnes qui travaillent ou cherchent du travail, la part de celles qui n'en ont pas.",
      it: "Quante persone, tra chi lavora o cerca lavoro, non ne hanno.",
      ru: "Сколько людей из тех, кто работает или ищет работу, её не имеют.",
    },
    careful: {
      en: "It is modelled so that countries compare, and differs from the rate a country announces itself. People who have stopped looking are not counted.",
      de: "Sie ist modelliert, damit sich Länder vergleichen lassen, und weicht von der Quote ab, die ein Land selbst bekannt gibt. Wer nicht mehr sucht, wird nicht gezählt.",
      fr: "Il est modélisé pour que les pays se comparent et diffère du taux qu'un pays annonce lui-même. Ceux qui ont cessé de chercher ne sont pas comptés.",
      it: "È modellata perché i paesi si possano confrontare e differisce dal tasso che un paese annuncia da sé. Chi ha smesso di cercare non è contato.",
      ru: "Она рассчитана по модели, чтобы страны можно было сравнивать, и отличается от уровня, который объявляет сама страна. Те, кто перестал искать работу, не учитываются.",
    },
  },
  "population.life_expectancy": {
    plain: {
      en: "How long people live, going by the deaths of one year.",
      de: "Wie lange Menschen leben, gemessen an den Todesfällen eines Jahres.",
      fr: "Combien de temps vivent les gens, d'après les décès d'une année.",
      it: "Quanto vivono le persone, in base ai decessi di un anno.",
      ru: "Как долго живут люди, судя по смертям одного года.",
    },
    careful: {
      en: "A war, an epidemic or many deaths of children pulls it down for that year. It does not predict how long anyone born then will live.",
      de: "Ein Krieg, eine Epidemie oder viele Todesfälle von Kindern drücken sie in dem Jahr. Sie sagt nicht voraus, wie lange jemand lebt, der dann geboren wird.",
      fr: "Une guerre, une épidémie ou de nombreux décès d'enfants la font baisser cette année-là. Elle ne prédit pas la durée de vie de ceux qui naissent alors.",
      it: "Una guerra, un'epidemia o molti decessi di bambini la abbassano in quell'anno. Non predice quanto vivrà chi nasce allora.",
      ru: "Война, эпидемия или много детских смертей снижают её в этот год. Она не предсказывает, сколько проживёт родившийся тогда человек.",
    },
  },
};
