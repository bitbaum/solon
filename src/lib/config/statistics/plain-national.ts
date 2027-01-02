/**
 * The measures national statistical offices publish (config/places/national-metrics.ts) in plain
 * words: part of `PLAIN` (plain.ts), in a file of its own for its length.
 */
import type { LocalizedText } from "@/lib/config/places/schema";

export const NATIONAL_PLAIN: Readonly<
  Record<string, { plain: LocalizedText; careful: LocalizedText }>
> = {
  "population.on_31_december": {
    plain: {
      en: "How many people live in the country, counted on the last day of the year.",
      de: "Wie viele Menschen im Land wohnen, gezählt am letzten Tag des Jahres.",
      fr: "Combien de personnes vivent dans le pays, comptées le dernier jour de l'année.",
      it: "Quante persone vivono nel paese, contate l'ultimo giorno dell'anno.",
      ru: "Сколько людей живёт в стране на последний день года.",
    },
    careful: {
      en: "People who work here but live abroad are not in it, and who counts as living here is each office's own rule. It differs from the mid-year estimate used to compare countries.",
      de: "Wer hier arbeitet, aber im Ausland wohnt, zählt nicht dazu, und wer als wohnhaft gilt, regelt jedes Amt selbst. Die Zahl weicht von der Schätzung zur Jahresmitte ab, mit der Länder verglichen werden.",
      fr: "Les personnes qui travaillent ici mais vivent à l'étranger n'y figurent pas, et chaque office a sa règle pour dire qui réside ici. Le chiffre diffère de l'estimation de mi-année qui sert à comparer les pays.",
      it: "Chi lavora qui ma vive all'estero non è compreso, e ogni ufficio ha la sua regola per dire chi risiede qui. La cifra differisce dalla stima di metà anno usata per confrontare i paesi.",
      ru: "Те, кто работает здесь, но живёт за границей, не входят, а кого считать жителем, каждая служба решает по своим правилам. Число отличается от оценки на середину года, по которой сравнивают страны.",
    },
  },
  "population.births": {
    plain: {
      en: "How many children were born alive in the year to people who live in the country.",
      de: "Wie viele Kinder im Jahr lebend geboren wurden, deren Eltern im Land wohnen.",
      fr: "Combien d'enfants sont nés vivants dans l'année de parents qui vivent dans le pays.",
      it: "Quanti bambini sono nati vivi nell'anno da genitori che vivono nel paese.",
      ru: "Сколько детей родилось живыми за год у жителей страны.",
    },
    careful: {
      en: "It is a number of births, not a rate: a bigger country has more. In a small country it moves by chance from year to year.",
      de: "Es ist eine Anzahl, keine Rate: Ein grösseres Land hat mehr Geburten. In einem kleinen Land schwankt sie zufällig von Jahr zu Jahr.",
      fr: "C'est un nombre, pas un taux: un pays plus grand en a davantage. Dans un petit pays, il varie au hasard d'une année à l'autre.",
      it: "È un numero, non un tasso: un paese più grande ne ha di più. In un paese piccolo varia per caso da un anno all'altro.",
      ru: "Это количество, а не коэффициент: в большой стране рождений больше. В маленькой стране оно случайно меняется от года к году.",
    },
  },
  "population.deaths": {
    plain: {
      en: "How many people who lived in the country died in the year.",
      de: "Wie viele Menschen, die im Land wohnten, im Jahr gestorben sind.",
      fr: "Combien de personnes qui vivaient dans le pays sont mortes dans l'année.",
      it: "Quante persone che vivevano nel paese sono morte nell'anno.",
      ru: "Сколько жителей страны умерло за год.",
    },
    careful: {
      en: "More deaths need not mean worse health: a country with many old people has more of them. It is a number, not a rate.",
      de: "Mehr Todesfälle heissen nicht unbedingt schlechtere Gesundheit: Wo viele alte Menschen leben, sterben mehr. Es ist eine Anzahl, keine Rate.",
      fr: "Plus de décès ne signifie pas forcément une moins bonne santé: un pays où vivent beaucoup de personnes âgées en compte davantage. C'est un nombre, pas un taux.",
      it: "Più decessi non vogliono dire per forza salute peggiore: dove vivono molti anziani ce ne sono di più. È un numero, non un tasso.",
      ru: "Больше смертей не обязательно значит хуже здоровье: где много пожилых, там их больше. Это количество, а не коэффициент.",
    },
  },
  "population.net_migration": {
    plain: {
      en: "How many more people moved to the country in the year than left it. Below zero, more left than came.",
      de: "Wie viele Menschen im Jahr mehr zugezogen als weggezogen sind. Unter null sind mehr weggezogen als gekommen.",
      fr: "De combien les arrivées dans le pays ont dépassé les départs dans l'année. En dessous de zéro, il y a eu plus de départs.",
      it: "Di quanto gli arrivi nel paese hanno superato le partenze nell'anno. Sotto zero, le partenze sono state di più.",
      ru: "На сколько больше людей приехало в страну за год, чем уехало. Ниже нуля: уехало больше.",
    },
    careful: {
      en: "It is only the difference: a small number can hide many people coming and many going. Citizens who return are counted as well.",
      de: "Es ist nur die Differenz: Hinter einer kleinen Zahl können viele Zuzüge und viele Wegzüge stehen. Auch heimkehrende Staatsangehörige zählen.",
      fr: "Ce n'est que la différence: un petit nombre peut cacher beaucoup d'arrivées et beaucoup de départs. Les nationaux qui reviennent sont aussi comptés.",
      it: "È solo la differenza: un numero piccolo può nascondere molti arrivi e molte partenze. Sono contati anche i cittadini che ritornano.",
      ru: "Это только разница: за малым числом могут стоять много приездов и много отъездов. Вернувшиеся граждане тоже учитываются.",
    },
  },
  "population.naturalisations": {
    plain: {
      en: "How many people were given the country's citizenship in the year.",
      de: "Wie viele Personen im Jahr das Bürgerrecht des Landes erhalten haben.",
      fr: "Combien de personnes ont reçu la nationalité du pays dans l'année.",
      it: "Quante persone hanno ricevuto la cittadinanza del paese nell'anno.",
      ru: "Сколько человек получили гражданство страны за год.",
    },
    careful: {
      en: "A jump often follows a change of law, not a change in how many people want it. It does not say how many asked and were refused.",
      de: "Ein Sprung folgt oft auf eine Gesetzesänderung, nicht auf mehr Interesse. Wie viele Gesuche abgelehnt wurden, sagt die Zahl nicht.",
      fr: "Un saut suit souvent un changement de loi, pas un changement du nombre de personnes intéressées. Le chiffre ne dit pas combien de demandes ont été refusées.",
      it: "Un salto segue spesso una modifica di legge, non un maggiore interesse. La cifra non dice quante domande sono state respinte.",
      ru: "Скачок часто следует за изменением закона, а не за ростом желающих. Сколько заявлений отклонено, число не показывает.",
    },
  },
  "work.employed": {
    plain: {
      en: "How many people work in the country, wherever they live.",
      de: "Wie viele Menschen im Land arbeiten, egal wo sie wohnen.",
      fr: "Combien de personnes travaillent dans le pays, où qu'elles habitent.",
      it: "Quante persone lavorano nel paese, ovunque abitino.",
      ru: "Сколько людей работает в стране, где бы они ни жили.",
    },
    careful: {
      en: "It can be larger than the population when many commute from abroad. A part-time job counts the same as a full-time one.",
      de: "Sie kann grösser sein als die Bevölkerung, wenn viele aus dem Ausland pendeln. Eine Teilzeitstelle zählt gleich wie eine Vollzeitstelle.",
      fr: "Il peut dépasser la population quand beaucoup viennent chaque jour de l'étranger. Un temps partiel compte autant qu'un plein temps.",
      it: "Può superare la popolazione quando molti arrivano ogni giorno dall'estero. Un tempo parziale conta come un tempo pieno.",
      ru: "Их может быть больше, чем жителей, если многие ездят на работу из-за границы. Неполный день считается так же, как полный.",
    },
  },
  "work.commuters_from_abroad": {
    plain: {
      en: "Of every 100 people who work in the country, how many live abroad and commute.",
      de: "Wie viele von 100 Beschäftigten im Land im Ausland wohnen und pendeln.",
      fr: "Sur 100 personnes qui travaillent dans le pays, combien vivent à l'étranger et font la navette.",
      it: "Su 100 persone che lavorano nel paese, quante vivono all'estero e fanno i pendolari.",
      ru: "Сколько из каждых 100 работающих в стране живут за границей и ездят на работу.",
    },
    careful: {
      en: "It does not count residents who travel the other way to work abroad. It is a share of jobs, not of residents.",
      de: "Wer im Land wohnt und im Ausland arbeitet, ist nicht enthalten. Es ist ein Anteil an den Beschäftigten, nicht an der Bevölkerung.",
      fr: "Les résidents qui font le trajet inverse pour travailler à l'étranger n'y figurent pas. C'est une part des emplois, pas de la population.",
      it: "Chi risiede nel paese e lavora all'estero non è compreso. È una quota degli occupati, non della popolazione.",
      ru: "Жители, которые ездят работать за границу, не входят. Это доля работающих, а не населения.",
    },
  },
  "work.registered_unemployment": {
    plain: {
      en: "Of every 100 residents who work or are registered as out of work, how many are registered as out of work.",
      de: "Wie viele von 100 Personen im Land, die arbeiten oder arbeitslos gemeldet sind, arbeitslos gemeldet sind.",
      fr: "Sur 100 résidents qui travaillent ou sont inscrits au chômage, combien sont inscrits au chômage.",
      it: "Su 100 residenti che lavorano o sono iscritti come disoccupati, quanti sono iscritti come disoccupati.",
      ru: "Сколько из каждых 100 жителей, которые работают или зарегистрированы безработными, зарегистрированы безработными.",
    },
    careful: {
      en: "People who look for work without registering are missing, so it is usually lower than a rate from a survey. Do not compare it with another country's survey rate.",
      de: "Wer Arbeit sucht, ohne sich zu melden, fehlt; die Quote ist deshalb meist tiefer als eine aus einer Befragung. Nicht mit der Befragungsquote eines anderen Landes vergleichen.",
      fr: "Ceux qui cherchent sans s'inscrire manquent; le taux est donc en général plus bas que celui d'une enquête. Ne le comparez pas au taux d'enquête d'un autre pays.",
      it: "Chi cerca lavoro senza iscriversi manca, perciò il tasso è di solito più basso di quello di un'indagine. Non va confrontato con il tasso di indagine di un altro paese.",
      ru: "Те, кто ищет работу без регистрации, не учтены, поэтому показатель обычно ниже, чем по опросу. Не сравнивайте его с данными опросов в других странах.",
    },
  },
  "work.median_wage_chf": {
    plain: {
      en: "Line up everyone who works by their gross monthly wage: this is the wage in the middle. Half earn more, half earn less.",
      de: "Alle Beschäftigten nach ihrem monatlichen Bruttolohn aufgereiht: Das ist der Lohn in der Mitte. Die Hälfte verdient mehr, die Hälfte weniger.",
      fr: "Rangez tous ceux qui travaillent selon leur salaire mensuel brut: voici celui du milieu. La moitié gagne plus, la moitié moins.",
      it: "Mettete in fila chi lavora secondo il salario lordo mensile: questo è quello nel mezzo. Metà guadagna di più, metà di meno.",
      ru: "Выстройте всех работающих по месячной зарплате до вычетов: это зарплата посередине. Половина получает больше, половина меньше.",
    },
    careful: {
      en: "It is before tax and contributions, and part-time wages are converted to full-time, so many people are paid less than it suggests. Prices rise too.",
      de: "Er versteht sich vor Steuern und Abgaben, und Teilzeitlöhne sind auf Vollzeit umgerechnet: Viele erhalten deshalb weniger, als die Zahl vermuten lässt. Auch die Preise steigen.",
      fr: "Il s'entend avant impôts et cotisations, et les temps partiels sont ramenés à un plein temps: beaucoup touchent donc moins. Les prix montent aussi.",
      it: "È prima di imposte e contributi, e i tempi parziali sono riportati al tempo pieno: molti ricevono quindi meno. Anche i prezzi salgono.",
      ru: "Она указана до налогов и взносов, а неполная занятость пересчитана в полную, поэтому многие получают меньше. Цены тоже растут.",
    },
  },
  "economy.gdp_chf": {
    plain: {
      en: "The value of everything the country's economy produced in a year, in millions of Swiss francs.",
      de: "Der Wert von allem, was die Wirtschaft des Landes in einem Jahr erarbeitet hat, in Millionen Schweizer Franken.",
      fr: "La valeur de tout ce que l'économie du pays a produit en une année, en millions de francs suisses.",
      it: "Il valore di tutto ciò che l'economia del paese ha prodotto in un anno, in milioni di franchi svizzeri.",
      ru: "Стоимость всего, что экономика страны произвела за год, в миллионах швейцарских франков.",
    },
    careful: {
      en: "Prices are not taken out, so part of a rise is only higher prices. Divided by residents it looks very high where many workers live abroad.",
      de: "Die Teuerung ist nicht herausgerechnet; ein Teil eines Anstiegs sind nur höhere Preise. Pro Kopf der Bevölkerung wirkt der Wert sehr hoch, wo viele Beschäftigte im Ausland wohnen.",
      fr: "Les prix ne sont pas corrigés: une partie d'une hausse n'est que de l'inflation. Par habitant, il paraît très élevé là où beaucoup de travailleurs vivent à l'étranger.",
      it: "I prezzi non sono corretti: parte di un aumento è solo rincaro. Per abitante appare molto alto dove molti lavoratori vivono all'estero.",
      ru: "Рост цен не исключён, поэтому часть прироста объясняется только им. На жителя показатель кажется очень высоким там, где многие работники живут за границей.",
    },
  },
  "trade.goods_exports_chf": {
    plain: {
      en: "What the goods sold to other countries in a year were worth, in millions of Swiss francs.",
      de: "Wie viel die in andere Länder verkauften Waren in einem Jahr wert waren, in Millionen Schweizer Franken.",
      fr: "Ce que valaient les biens vendus à d'autres pays en une année, en millions de francs suisses.",
      it: "Quanto valevano i beni venduti ad altri paesi in un anno, in milioni di franchi svizzeri.",
      ru: "Сколько стоили товары, проданные другим странам за год, в миллионах швейцарских франков.",
    },
    careful: {
      en: "Services such as banking are not in it. Trade with a country in the same customs area may be missing, because no customs declaration is made.",
      de: "Dienstleistungen wie Bankgeschäfte sind nicht enthalten. Der Handel mit einem Land im selben Zollgebiet kann fehlen, weil dafür keine Zollanmeldung nötig ist.",
      fr: "Les services, comme la banque, n'y figurent pas. Le commerce avec un pays de la même zone douanière peut manquer, faute de déclaration en douane.",
      it: "I servizi, come quelli bancari, non sono compresi. Il commercio con un paese della stessa area doganale può mancare, perché non richiede una dichiarazione.",
      ru: "Услуги, например банковские, не входят. Торговля со страной той же таможенной территории может отсутствовать, так как декларации на неё нет.",
    },
  },
  "trade.goods_imports_chf": {
    plain: {
      en: "What the goods bought from other countries in a year were worth, in millions of Swiss francs.",
      de: "Wie viel die aus anderen Ländern gekauften Waren in einem Jahr wert waren, in Millionen Schweizer Franken.",
      fr: "Ce que valaient les biens achetés à d'autres pays en une année, en millions de francs suisses.",
      it: "Quanto valevano i beni acquistati da altri paesi in un anno, in milioni di franchi svizzeri.",
      ru: "Сколько стоили товары, купленные у других стран за год, в миллионах швейцарских франков.",
    },
    careful: {
      en: "Services are not in it. Goods that come through a country in the same customs area may be missing, so exports minus imports is not the whole trade balance.",
      de: "Dienstleistungen sind nicht enthalten. Waren, die über ein Land im selben Zollgebiet kommen, können fehlen: Exporte minus Importe ergibt nicht die ganze Handelsbilanz.",
      fr: "Les services n'y figurent pas. Les biens qui passent par un pays de la même zone douanière peuvent manquer: exportations moins importations ne donne pas toute la balance commerciale.",
      it: "I servizi non sono compresi. I beni che passano da un paese della stessa area doganale possono mancare: esportazioni meno importazioni non è l'intera bilancia commerciale.",
      ru: "Услуги не входят. Товары, идущие через страну той же таможенной территории, могут отсутствовать: экспорт минус импорт не равен всему торговому балансу.",
    },
  },
  "health.spending_per_person_chf": {
    plain: {
      en: "What was spent on health care in a year for each resident, whoever paid: the state, the insurers or people themselves.",
      de: "Was in einem Jahr pro Einwohnerin und Einwohner für die Gesundheit ausgegeben wurde, egal wer zahlte: Staat, Versicherungen oder die Menschen selbst.",
      fr: "Ce qui a été dépensé en une année pour la santé de chaque habitant, quel que soit le payeur: l'État, les assureurs ou les gens eux-mêmes.",
      it: "Quanto è stato speso in un anno per la salute di ogni abitante, chiunque abbia pagato: Stato, assicuratori o le persone stesse.",
      ru: "Сколько за год потрачено на медицину в расчёте на жителя, кто бы ни платил: государство, страховщики или сами люди.",
    },
    careful: {
      en: "It is an average: a few very ill people account for much of it. Higher spending does not by itself mean better health.",
      de: "Es ist ein Durchschnitt: Ein grosser Teil entfällt auf wenige schwer kranke Menschen. Höhere Ausgaben bedeuten für sich allein keine bessere Gesundheit.",
      fr: "C'est une moyenne: quelques personnes très malades en représentent une grande part. Dépenser plus ne signifie pas en soi être en meilleure santé.",
      it: "È una media: poche persone molto malate ne assorbono gran parte. Spendere di più non significa di per sé avere una salute migliore.",
      ru: "Это среднее: большая часть приходится на немногих тяжело больных. Более высокие расходы сами по себе не означают лучшего здоровья.",
    },
  },
  "income.gini": {
    plain: {
      en: "How unevenly income is spread, from 0 to 1. At 0 everyone has the same; at 1 one person has it all.",
      de: "Wie ungleich die Einkommen verteilt sind, von 0 bis 1. Bei 0 haben alle gleich viel, bei 1 hat eine Person alles.",
      fr: "À quel point les revenus sont inégaux, de 0 à 1. À 0, tous ont autant; à 1, une seule personne a tout.",
      it: "Quanto sono diseguali i redditi, da 0 a 1. A 0 tutti hanno lo stesso; a 1 una sola persona ha tutto.",
      ru: "Насколько неравномерно распределены доходы, от 0 до 1. При 0 у всех поровну; при 1 всё у одного человека.",
    },
    careful: {
      en: "It says nothing of how much people have: a rich and a poor country can share one value. It is about income in a year, not wealth.",
      de: "Wie viel die Menschen haben, sagt der Wert nicht: Ein reiches und ein armes Land können denselben haben. Es geht um Jahreseinkommen, nicht um Vermögen.",
      fr: "Il ne dit rien du niveau de vie: un pays riche et un pays pauvre peuvent avoir la même valeur. Il porte sur le revenu d'une année, pas sur la fortune.",
      it: "Non dice quanto hanno le persone: un paese ricco e uno povero possono avere lo stesso valore. Riguarda il reddito di un anno, non il patrimonio.",
      ru: "Он не показывает, сколько у людей денег: у богатой и бедной страны может быть одно значение. Речь о доходе за год, а не о состоянии.",
    },
  },
  "income.median_disposable_chf": {
    plain: {
      en: "Line up all residents by what they have to live on in a year after tax and contributions: this is the one in the middle.",
      de: "Alle Menschen im Land danach aufgereiht, was ihnen im Jahr nach Steuern und Abgaben zum Leben bleibt: Das ist der Wert in der Mitte.",
      fr: "Rangez tous les habitants selon ce qu'il leur reste pour vivre en une année après impôts et cotisations: voici celui du milieu.",
      it: "Mettete in fila tutti gli abitanti secondo quanto resta loro per vivere in un anno dopo imposte e contributi: questo è quello nel mezzo.",
      ru: "Выстройте всех жителей по тому, что остаётся им на жизнь за год после налогов и взносов: это значение посередине.",
    },
    careful: {
      en: "It is adjusted for how many people share a household, so it is not what one person is paid. Rents and prices differ between countries.",
      de: "Er ist an die Grösse des Haushalts angepasst und deshalb nicht das, was eine Person verdient. Mieten und Preise unterscheiden sich zwischen Ländern.",
      fr: "Il est ajusté au nombre de personnes du ménage: ce n'est donc pas ce que gagne une personne. Les loyers et les prix diffèrent d'un pays à l'autre.",
      it: "È adattato al numero di persone dell'economia domestica, quindi non è quanto guadagna una persona. Affitti e prezzi variano da paese a paese.",
      ru: "Он пересчитан с учётом размера домохозяйства, поэтому это не заработок одного человека. Аренда и цены в странах разные.",
    },
  },
  "environment.greenhouse_gases": {
    plain: {
      en: "How much climate-warming gas the country itself gave off in a year, less what its forests and soils took up, in thousand tonnes of carbon dioxide.",
      de: "Wie viel klimaerwärmendes Gas im Land selbst in einem Jahr entstand, abzüglich dessen, was Wald und Böden aufnahmen, in Tausend Tonnen Kohlendioxid.",
      fr: "Combien de gaz qui réchauffent le climat le pays a lui-même émis en une année, moins ce que ses forêts et ses sols ont absorbé, en milliers de tonnes de dioxyde de carbone.",
      it: "Quanto gas che riscalda il clima il paese ha emesso in un anno, meno quanto hanno assorbito boschi e suoli, in migliaia di tonnellate di anidride carbonica.",
      ru: "Сколько парниковых газов страна выбросила за год за вычетом поглощённого лесами и почвами, в тысячах тонн углекислого газа.",
    },
    careful: {
      en: "What was released abroad to make the goods people here buy is not in it. Many published totals leave forests and soils out and are higher or lower than this one.",
      de: "Was im Ausland für hier gekaufte Waren ausgestossen wurde, ist nicht enthalten. Viele veröffentlichte Totale lassen Wald und Böden weg und liegen höher oder tiefer.",
      fr: "Ce qui a été émis à l'étranger pour produire les biens achetés ici n'y figure pas. Beaucoup de totaux publiés excluent forêts et sols et sont plus hauts ou plus bas.",
      it: "Quanto è stato emesso all'estero per i beni acquistati qui non è compreso. Molti totali pubblicati escludono boschi e suoli e sono più alti o più bassi.",
      ru: "Выбросы за границей при производстве купленных здесь товаров не входят. Многие публикуемые итоги не учитывают леса и почвы и бывают выше или ниже.",
    },
  },
  "environment.municipal_waste_per_person": {
    plain: {
      en: "How many kilograms of household and similar waste were collected in a year for each resident, recycling included.",
      de: "Wie viele Kilogramm Abfall aus Haushalten und Ähnliches pro Einwohnerin und Einwohner in einem Jahr gesammelt wurden, Verwertetes eingeschlossen.",
      fr: "Combien de kilos de déchets ménagers et assimilés ont été collectés en une année par habitant, recyclage compris.",
      it: "Quanti chili di rifiuti domestici e simili sono stati raccolti in un anno per abitante, riciclaggio compreso.",
      ru: "Сколько килограммов бытовых и подобных отходов собрано за год на жителя, включая переработанные.",
    },
    careful: {
      en: "Shops and offices add to it, so it is not what one person throws away at home. More collected can also mean more is recycled.",
      de: "Auch Läden und Büros tragen dazu bei; es ist nicht das, was eine Person zu Hause wegwirft. Mehr Gesammeltes kann auch mehr Verwertung heissen.",
      fr: "Les commerces et les bureaux y contribuent: ce n'est pas ce qu'une personne jette chez elle. En collecter plus peut aussi vouloir dire recycler plus.",
      it: "Vi contribuiscono anche negozi e uffici: non è quanto una persona butta in casa. Raccoglierne di più può anche voler dire riciclare di più.",
      ru: "Сюда входят отходы магазинов и офисов, поэтому это не то, что человек выбрасывает дома. Больше собрано может значить и больше переработано.",
    },
  },
  "energy.use_per_person": {
    plain: {
      en: "All energy used in a year, for heating, driving, light and machines, divided by the number of residents, in megawatt hours.",
      de: "Alle in einem Jahr genutzte Energie, für Heizen, Fahren, Licht und Maschinen, geteilt durch die Einwohnerzahl, in Megawattstunden.",
      fr: "Toute l'énergie utilisée en une année pour chauffer, rouler, éclairer et faire tourner les machines, divisée par le nombre d'habitants, en mégawattheures.",
      it: "Tutta l'energia usata in un anno per riscaldare, guidare, illuminare e far funzionare macchine, divisa per il numero di abitanti, in megawattora.",
      ru: "Вся энергия, использованная за год на отопление, езду, свет и машины, делённая на число жителей, в мегаватт-часах.",
    },
    careful: {
      en: "Factories and drivers passing through are included, so it is not one person's own use. A cold winter raises it.",
      de: "Fabriken und Durchreisende, die hier tanken, sind enthalten; es ist nicht der eigene Verbrauch einer Person. Ein kalter Winter erhöht den Wert.",
      fr: "Les usines et les automobilistes de passage y sont compris: ce n'est pas la consommation propre d'une personne. Un hiver froid la fait monter.",
      it: "Sono comprese le fabbriche e chi fa rifornimento di passaggio: non è il consumo di una singola persona. Un inverno freddo la fa salire.",
      ru: "Сюда входят заводы и проезжающие водители, поэтому это не личное потребление человека. Холодная зима его повышает.",
    },
  },
  "transport.cars": {
    plain: {
      en: "How many passenger cars are registered in the country on the day of the count.",
      de: "Wie viele Personenwagen am Zähltag im Land zugelassen sind.",
      fr: "Combien de voitures de tourisme sont immatriculées dans le pays le jour du comptage.",
      it: "Quante automobili sono immatricolate nel paese il giorno del conteggio.",
      ru: "Сколько легковых автомобилей зарегистрировано в стране в день подсчёта.",
    },
    careful: {
      en: "Company cars are in it, also those driven by people who live abroad. It does not say how much the cars are driven.",
      de: "Firmenwagen sind enthalten, auch solche, die von Personen aus dem Ausland gefahren werden. Wie viel gefahren wird, sagt die Zahl nicht.",
      fr: "Les voitures d'entreprise y figurent, y compris celles que conduisent des personnes vivant à l'étranger. Le chiffre ne dit pas combien elles roulent.",
      it: "Sono comprese le auto aziendali, anche quelle guidate da chi vive all'estero. La cifra non dice quanto circolano.",
      ru: "Сюда входят и служебные машины, в том числе тех, кто живёт за границей. Сколько на них ездят, число не показывает.",
    },
  },
  "transport.electric_car_share": {
    plain: {
      en: "Of every 100 passenger cars registered in the country, how many run on a battery alone.",
      de: "Wie viele von 100 im Land zugelassenen Personenwagen rein mit Batterie fahren.",
      fr: "Sur 100 voitures immatriculées dans le pays, combien roulent uniquement sur batterie.",
      it: "Su 100 automobili immatricolate nel paese, quante vanno solo a batteria.",
      ru: "Сколько из каждых 100 зарегистрированных в стране легковых машин ездят только на батарее.",
    },
    careful: {
      en: "This is all cars on the road, old ones included. The share among new cars is a different figure; hybrids are not counted.",
      de: "Das sind alle zugelassenen Autos, auch alte. Der Anteil bei den Neuwagen ist eine andere Zahl; Hybridautos zählen nicht.",
      fr: "Il s'agit de toutes les voitures en circulation, anciennes comprises. La part parmi les voitures neuves est un autre chiffre; les hybrides ne comptent pas.",
      it: "Sono tutte le auto in circolazione, anche le vecchie. La quota tra le auto nuove è un'altra cifra; le ibride non contano.",
      ru: "Это все машины на дорогах, включая старые. Доля среди новых машин это другой показатель; гибриды не учитываются.",
    },
  },

  "work.registered_unemployed": {
    plain: {
      en: "How many people were on the employment service's list of the unemployed when the year ended.",
      de: "Wie viele Menschen am Jahresende bei der Arbeitsvermittlung als arbeitslos gemeldet waren.",
      fr: "Combien de personnes étaient inscrites au chômage auprès du service de l'emploi à la fin de l'année.",
      it: "Quante persone erano iscritte come disoccupate presso il servizio per l'impiego alla fine dell'anno.",
      ru: "Сколько людей состояло на учёте в службе занятости как безработные на конец года.",
    },
    careful: {
      en: "It counts who registered, not who is without work: where registering brings little, few do. A change in the rules moves the figure without anyone finding a job.",
      de: "Gezählt wird, wer sich gemeldet hat, nicht wer ohne Arbeit ist: Wo die Meldung wenig bringt, melden sich wenige. Eine Regeländerung verschiebt die Zahl, ohne dass jemand Arbeit findet.",
      fr: "Il compte les inscrits, non les personnes sans travail: là où l'inscription apporte peu, peu s'inscrivent. Un changement de règles déplace le chiffre sans que personne ne trouve un emploi.",
      it: "Conta chi si è iscritto, non chi è senza lavoro: dove iscriversi serve a poco, pochi lo fanno. Un cambio di regole sposta la cifra senza che nessuno trovi lavoro.",
      ru: "Учитываются те, кто встал на учёт, а не все, кто без работы: где учёт мало что даёт, встают немногие. Изменение правил сдвигает число, хотя работу никто не нашёл.",
    },
  },
  "work.mean_wage_rub": {
    plain: {
      en: "What an employee earns in a month on average, before deductions, in roubles.",
      de: "Was Beschäftigte im Durchschnitt pro Monat verdienen, vor Abzügen, in Rubel.",
      fr: "Ce qu'un salarié gagne en moyenne par mois, avant retenues, en roubles.",
      it: "Quanto guadagna in media un dipendente al mese, prima delle trattenute, in rubli.",
      ru: "Сколько в среднем получает работник в месяц до вычетов, в рублях.",
    },
    careful: {
      en: "An average is pulled up by a few high wages; most people earn less than it. It covers employers that report, so informal work is left out.",
      de: "Ein Durchschnitt wird von wenigen hohen Löhnen nach oben gezogen; die meisten verdienen weniger. Erfasst sind Arbeitgeber, die melden; informelle Arbeit fehlt.",
      fr: "Une moyenne est tirée vers le haut par quelques hauts salaires; la plupart gagnent moins. Elle couvre les employeurs qui déclarent; le travail informel n'y figure pas.",
      it: "Una media è spinta in alto da pochi salari elevati; la maggior parte guadagna meno. Copre i datori di lavoro che dichiarano; il lavoro informale resta fuori.",
      ru: "Среднее завышают немногие высокие зарплаты; большинство получает меньше. Учтены работодатели, которые отчитываются; неформальная занятость не входит.",
    },
  },
  "economy.gdp_rub": {
    plain: {
      en: "The value of everything produced in the country in a year, in roubles.",
      de: "Der Wert von allem, was im Land in einem Jahr hergestellt wurde, in Rubel.",
      fr: "La valeur de tout ce qui est produit dans le pays en une année, en roubles.",
      it: "Il valore di tutto ciò che è prodotto nel paese in un anno, in rubli.",
      ru: "Стоимость всего произведённого в стране за год, в рублях.",
    },
    careful: {
      en: "It is at each year's prices, so part of any rise is inflation. How complete it is depends on the data the office has; read its own note.",
      de: "Es ist zu den Preisen des jeweiligen Jahres gerechnet, ein Teil jedes Anstiegs ist also Teuerung. Wie vollständig es ist, hängt von den Daten des Amtes ab; siehe dessen eigenen Hinweis.",
      fr: "Il est aux prix de chaque année: une partie de toute hausse est de l'inflation. Son exhaustivité dépend des données dont dispose l'office; voir sa propre note.",
      it: "È ai prezzi di ciascun anno: parte di ogni aumento è inflazione. Quanto sia completo dipende dai dati di cui dispone l'ufficio; si veda la sua nota.",
      ru: "Показатель в ценах каждого года, поэтому часть роста составляет инфляция. Насколько он полон, зависит от данных, которыми располагает служба; см. её собственное примечание.",
    },
  },
  "economy.government.revenue_rub": {
    plain: {
      en: "How much money came into the public budget in the year, from every source, in roubles.",
      de: "Wie viel Geld im Jahr in den öffentlichen Haushalt geflossen ist, aus allen Quellen, in Rubel.",
      fr: "Combien d'argent est entré dans le budget public dans l'année, toutes sources confondues, en roubles.",
      it: "Quanto denaro è entrato nel bilancio pubblico nell'anno, da tutte le fonti, in rubli.",
      ru: "Сколько денег поступило в государственный бюджет за год из всех источников, в рублях.",
    },
    careful: {
      en: "It includes what another government gave, so it is not what the place raises itself. Which budgets are counted (central, local, funds) is each place's own rule.",
      de: "Enthalten ist auch, was eine andere Regierung überwiesen hat; es ist also nicht das, was der Ort selbst einnimmt. Welche Haushalte zählen (zentral, lokal, Fonds), regelt jeder Ort selbst.",
      fr: "Il inclut ce qu'un autre gouvernement a versé: ce n'est donc pas ce que le lieu lève lui-même. Les budgets comptés (central, locaux, fonds) relèvent de la règle de chaque lieu.",
      it: "Comprende quanto versato da un altro governo: non è dunque ciò che il luogo raccoglie da sé. Quali bilanci siano contati (centrale, locali, fondi) dipende dalla regola di ciascun luogo.",
      ru: "Сюда входит и то, что передало другое правительство, так что это не собственные сборы. Какие бюджеты учтены (центральный, местные, фонды), каждое место определяет само.",
    },
  },
  "economy.government.aid_received_rub": {
    plain: {
      en: "How much of the public budget's money was given by another government, in roubles.",
      de: "Wie viel vom Geld des öffentlichen Haushalts von einer anderen Regierung stammt, in Rubel.",
      fr: "Quelle part de l'argent du budget public a été donnée par un autre gouvernement, en roubles.",
      it: "Quanta parte del denaro del bilancio pubblico è stata data da un altro governo, in rubli.",
      ru: "Сколько денег государственного бюджета передано другим правительством, в рублях.",
    },
    careful: {
      en: "It is what passed through the budget. What the giver spends directly (its own programmes, pensions it pays, troops it keeps) is not in it.",
      de: "Es ist, was durch den Haushalt geflossen ist. Was der Geber direkt ausgibt (eigene Programme, von ihm bezahlte Renten, eigene Truppen), ist nicht enthalten.",
      fr: "C'est ce qui est passé par le budget. Ce que le donateur dépense directement (ses propres programmes, les pensions qu'il verse, ses troupes) n'y figure pas.",
      it: "È ciò che è passato dal bilancio. Quanto il donatore spende direttamente (programmi propri, pensioni che paga, truppe) non è compreso.",
      ru: "Это то, что прошло через бюджет. То, что дающая сторона тратит напрямую (свои программы, выплачиваемые ею пенсии, содержание войск), сюда не входит.",
    },
  },
  "economy.government.expenditure_rub": {
    plain: {
      en: "How much the public budget spent in the year, on everything, in roubles.",
      de: "Wie viel der öffentliche Haushalt im Jahr ausgegeben hat, für alles, in Rubel.",
      fr: "Combien le budget public a dépensé dans l'année, pour tout, en roubles.",
      it: "Quanto ha speso il bilancio pubblico nell'anno, per tutto, in rubli.",
      ru: "Сколько государственный бюджет израсходовал за год на всё, в рублях.",
    },
    careful: {
      en: "It is at each year's prices. Which budgets are counted is each place's own rule, so compare a place with itself over time before comparing it with another.",
      de: "Es ist zu den Preisen des jeweiligen Jahres gerechnet. Welche Haushalte zählen, regelt jeder Ort selbst; man vergleiche einen Ort zuerst mit sich selbst über die Zeit, dann mit anderen.",
      fr: "Il est aux prix de chaque année. Les budgets comptés relèvent de la règle de chaque lieu: comparer un lieu avec lui-même dans le temps avant de le comparer à un autre.",
      it: "È ai prezzi di ciascun anno. Quali bilanci siano contati dipende dalla regola di ciascun luogo: confrontare un luogo con se stesso nel tempo prima che con un altro.",
      ru: "Показатель в ценах каждого года. Какие бюджеты учтены, каждое место определяет само, поэтому сначала стоит сравнивать место с самим собой во времени, а потом с другими.",
    },
  },
  "crime.registered_offences": {
    plain: {
      en: "How many crimes the police took on record in the year.",
      de: "Wie viele Straftaten die Polizei im Jahr erfasst hat.",
      fr: "Combien d'infractions la police a enregistrées dans l'année.",
      it: "Quanti reati la polizia ha registrato nell'anno.",
      ru: "Сколько преступлений полиция взяла на учёт за год.",
    },
    careful: {
      en: "It counts what was reported and recorded, not what happened: it moves with how willing people are to report and how the police record. What is a crime differs from one law to another.",
      de: "Gezählt wird, was angezeigt und erfasst wurde, nicht was geschah: Die Zahl hängt davon ab, wie oft Menschen Anzeige erstatten und wie die Polizei erfasst. Was eine Straftat ist, unterscheidet sich von Recht zu Recht.",
      fr: "Il compte ce qui a été signalé et enregistré, non ce qui s'est produit: il varie avec la propension à porter plainte et la manière d'enregistrer. Ce qui constitue une infraction diffère d'un droit à l'autre.",
      it: "Conta ciò che è stato denunciato e registrato, non ciò che è accaduto: varia con la propensione a denunciare e con il modo di registrare. Che cosa sia un reato differisce da un diritto all'altro.",
      ru: "Учитывается то, о чём заявили и что зарегистрировали, а не то, что произошло: число зависит от готовности заявлять и от практики учёта. Что считается преступлением, в разных законах определено по-разному.",
    },
  },
  "health.physicians": {
    plain: {
      en: "How many physicians work in the country's health services.",
      de: "Wie viele Ärztinnen und Ärzte im Gesundheitswesen des Landes arbeiten.",
      fr: "Combien de médecins travaillent dans les services de santé du pays.",
      it: "Quanti medici lavorano nei servizi sanitari del paese.",
      ru: "Сколько врачей работает в здравоохранении страны.",
    },
    careful: {
      en: "It is a head count, not full-time posts, and each office decides who counts (dentists, administrators). Set it against the population before comparing places.",
      de: "Es ist eine Kopfzahl, keine Vollzeitstellen, und jedes Amt bestimmt, wer zählt (Zahnärzte, Verwaltung). Vor einem Vergleich von Orten ist sie auf die Bevölkerung zu beziehen.",
      fr: "C'est un nombre de personnes, non d'équivalents plein temps, et chaque office décide qui compte (dentistes, administration). À rapporter à la population avant de comparer des lieux.",
      it: "È un numero di persone, non di posti a tempo pieno, e ogni ufficio decide chi contare (dentisti, amministrativi). Va rapportato alla popolazione prima di confrontare i luoghi.",
      ru: "Это число людей, а не ставок, и каждая служба сама решает, кого считать (стоматологи, администрация). Перед сравнением мест его нужно соотнести с населением.",
    },
  },
  "income.pensioners": {
    plain: {
      en: "How many people are paid a pension by the country's own pension system.",
      de: "Wie viele Menschen eine Rente aus dem eigenen Rentensystem des Landes erhalten.",
      fr: "Combien de personnes reçoivent une pension du système de pensions propre au pays.",
      it: "Quante persone ricevono una pensione dal sistema pensionistico proprio del paese.",
      ru: "Сколько людей получает пенсию из собственной пенсионной системы страны.",
    },
    careful: {
      en: "It counts pensions paid, not old people: someone with a pension from another state alone is not in it, and a pension can be for disability or the loss of a provider. Set it against the population of pension age.",
      de: "Gezählt werden ausbezahlte Renten, nicht alte Menschen: Wer nur von einem anderen Staat eine Rente bezieht, fehlt, und eine Rente kann auch wegen Invalidität oder des Verlusts der versorgenden Person fliessen. Sie ist auf die Bevölkerung im Rentenalter zu beziehen.",
      fr: "Il compte les pensions versées, non les personnes âgées: qui ne reçoit qu'une pension d'un autre État n'y figure pas, et une pension peut être d'invalidité ou de survivant. À rapporter à la population en âge de la retraite.",
      it: "Conta le pensioni pagate, non gli anziani: chi riceve solo una pensione da un altro Stato non vi figura, e una pensione può essere di invalidità o ai superstiti. Va rapportato alla popolazione in età pensionabile.",
      ru: "Учитываются выплачиваемые пенсии, а не пожилые люди: тот, кто получает пенсию только от другого государства, сюда не входит, а пенсия может быть по инвалидности или по потере кормильца. Число нужно соотносить с населением пенсионного возраста.",
    },
  },
  "income.mean_pension_rub": {
    plain: {
      en: "What a pensioner is paid in a month on average by the country's own pension system, in roubles.",
      de: "Was eine Rentnerin oder ein Rentner im Durchschnitt pro Monat aus dem eigenen Rentensystem des Landes erhält, in Rubel.",
      fr: "Ce qu'un pensionné reçoit en moyenne par mois du système de pensions propre au pays, en roubles.",
      it: "Quanto riceve in media un pensionato al mese dal sistema pensionistico proprio del paese, in rubli.",
      ru: "Сколько в среднем получает пенсионер в месяц из собственной пенсионной системы страны, в рублях.",
    },
    careful: {
      en: "An average over every kind of pension, not what a typical pensioner lives on: a second pension from another state is not in it. Not adjusted for prices; compare it with the subsistence minimum of the same year.",
      de: "Ein Durchschnitt über alle Rentenarten, nicht das, wovon eine typische Rentnerin lebt: Eine zweite Rente eines anderen Staates ist nicht enthalten. Nicht preisbereinigt; zu vergleichen mit dem Existenzminimum desselben Jahres.",
      fr: "Une moyenne sur toutes les sortes de pensions, non ce dont vit un pensionné typique: une seconde pension d'un autre État n'y figure pas. Non corrigée des prix; à comparer au minimum vital de la même année.",
      it: "Una media su ogni tipo di pensione, non ciò di cui vive un pensionato tipico: una seconda pensione di un altro Stato non vi è compresa. Non corretta per i prezzi; da confrontare con il minimo vitale dello stesso anno.",
      ru: "Среднее по всем видам пенсий, а не то, на что живёт типичный пенсионер: вторая пенсия от другого государства не учитывается. Без поправки на цены; сравнивать следует с прожиточным минимумом того же года.",
    },
  },
  "health.hospital_beds": {
    plain: {
      en: "How many beds the country's hospitals have for patients who stay overnight.",
      de: "Wie viele Betten die Spitäler des Landes für Patientinnen und Patienten haben, die über Nacht bleiben.",
      fr: "Combien de lits les hôpitaux du pays ont pour les patients qui y passent la nuit.",
      it: "Quanti posti letto hanno gli ospedali del paese per i pazienti che vi pernottano.",
      ru: "Сколько коек в больницах страны для пациентов, которые остаются на ночь.",
    },
    careful: {
      en: "A bed says nothing about staff, equipment or whether it is in use, and each office decides which beds count (psychiatric, care for the old). Set it against the population before comparing places.",
      de: "Ein Bett sagt nichts über Personal, Ausstattung oder Belegung, und jedes Amt bestimmt, welche Betten zählen (Psychiatrie, Alterspflege). Vor einem Vergleich von Orten ist die Zahl auf die Bevölkerung zu beziehen.",
      fr: "Un lit ne dit rien du personnel, de l'équipement ni de son occupation, et chaque office décide quels lits comptent (psychiatrie, soins aux personnes âgées). À rapporter à la population avant de comparer des lieux.",
      it: "Un posto letto non dice nulla del personale, delle attrezzature o dell'occupazione, e ogni ufficio decide quali letti contare (psichiatria, assistenza agli anziani). Va rapportato alla popolazione prima di confrontare i luoghi.",
      ru: "Койка ничего не говорит о персонале, оборудовании и о том, занята ли она, и каждая служба сама решает, какие койки считать (психиатрические, для престарелых). Перед сравнением мест число нужно соотнести с населением.",
    },
  },
  "population.unit.residents": {
    plain: {
      en: "How many people the statistical office counts in one district or city at the end of the year.",
      de: "Wie viele Menschen das Statistikamt am Jahresende in einem Bezirk oder einer Stadt zählt.",
      fr: "Combien de personnes l'office statistique compte dans un district ou une ville en fin d'année.",
      it: "Quante persone l'ufficio di statistica conta in un distretto o in una città a fine anno.",
      ru: "Сколько людей статистическая служба учитывает в одном районе или городе на конец года.",
    },
    careful: {
      en: "Who counts as living in a unit is each office's own rule, and a small unit's figure moves with a few families. Compare units of one place with each other, not with units of another place.",
      de: "Wer als in einer Einheit wohnhaft gilt, regelt jedes Amt selbst, und in einer kleinen Einheit verändern wenige Familien die Zahl. Einheiten eines Ortes sind untereinander zu vergleichen, nicht mit Einheiten eines anderen Ortes.",
      fr: "Chaque office a sa règle pour dire qui réside dans une unité, et dans une petite unité quelques familles suffisent à changer le chiffre. Comparer les unités d'un même lieu entre elles, non avec celles d'un autre lieu.",
      it: "Ogni ufficio ha la sua regola per dire chi risiede in un'unità, e in un'unità piccola bastano poche famiglie a cambiare la cifra. Confrontare le unità di uno stesso luogo fra loro, non con quelle di un altro luogo.",
      ru: "Кого считать жителем единицы, каждая служба решает по своим правилам, а в небольшой единице число меняют несколько семей. Сравнивать следует единицы одного места между собой, а не с единицами другого места.",
    },
  },
  "population.unit.births": {
    plain: {
      en: "How many children were born alive in the year and counted for one district or city.",
      de: "Wie viele Kinder im Jahr lebend geboren und einem Bezirk oder einer Stadt zugerechnet wurden.",
      fr: "Combien d'enfants sont nés vivants dans l'année et ont été comptés pour un district ou une ville.",
      it: "Quanti bambini sono nati vivi nell'anno e sono stati attribuiti a un distretto o a una città.",
      ru: "Сколько детей родилось живыми за год и отнесено к одному району или городу.",
    },
    careful: {
      en: "A birth may be counted where the hospital is, not where the parents live, so a city with the maternity hospital has more. With a few dozen a year it moves by chance.",
      de: "Eine Geburt kann dort gezählt werden, wo das Spital steht, nicht wo die Eltern wohnen; eine Stadt mit der Geburtsklinik hat darum mehr. Bei wenigen Dutzend pro Jahr schwankt die Zahl zufällig.",
      fr: "Une naissance peut être comptée là où se trouve l'hôpital, non là où vivent les parents: une ville qui a la maternité en compte donc davantage. Avec quelques dizaines par an, le chiffre varie au hasard.",
      it: "Una nascita può essere contata dove si trova l'ospedale, non dove vivono i genitori: una città con il reparto maternità ne ha quindi di più. Con poche decine all'anno la cifra varia per caso.",
      ru: "Рождение может учитываться там, где находится больница, а не там, где живут родители, поэтому в городе с роддомом их больше. При нескольких десятках в год число меняется случайно.",
    },
  },
  "population.unit.deaths": {
    plain: {
      en: "How many deaths in the year were counted for one district or city.",
      de: "Wie viele Todesfälle im Jahr einem Bezirk oder einer Stadt zugerechnet wurden.",
      fr: "Combien de décès de l'année ont été comptés pour un district ou une ville.",
      it: "Quanti decessi dell'anno sono stati attribuiti a un distretto o a una città.",
      ru: "Сколько смертей за год отнесено к одному району или городу.",
    },
    careful: {
      en: "A unit where many old people live has more deaths without worse health. With a few dozen a year it moves by chance, and it is a number, not a rate.",
      de: "Wo viele alte Menschen leben, gibt es mehr Todesfälle ohne schlechtere Gesundheit. Bei wenigen Dutzend pro Jahr schwankt die Zahl zufällig, und es ist eine Anzahl, keine Rate.",
      fr: "Une unité où vivent beaucoup de personnes âgées compte plus de décès sans que la santé y soit moins bonne. Avec quelques dizaines par an, le chiffre varie au hasard, et c'est un nombre, pas un taux.",
      it: "Un'unità dove vivono molti anziani ha più decessi senza una salute peggiore. Con poche decine all'anno la cifra varia per caso, ed è un numero, non un tasso.",
      ru: "В единице, где живёт много пожилых, смертей больше и без худшего здоровья. При нескольких десятках в год число меняется случайно, и это количество, а не коэффициент.",
    },
  },
  "population.unit.net_migration": {
    plain: {
      en: "How many more people moved to one district or city in the year than left it. Below zero, more left than came.",
      de: "Wie viele Menschen im Jahr mehr in einen Bezirk oder eine Stadt gezogen als weggezogen sind. Unter null sind mehr weggezogen als gekommen.",
      fr: "De combien les arrivées dans un district ou une ville ont dépassé les départs dans l'année. En dessous de zéro, il y a eu plus de départs.",
      it: "Di quanto gli arrivi in un distretto o in una città hanno superato le partenze nell'anno. Sotto zero, le partenze sono state di più.",
      ru: "На сколько больше людей приехало в район или город за год, чем уехало. Ниже нуля: уехало больше.",
    },
    careful: {
      en: "It is only the difference, and it counts what was registered: a move nobody registered is not in it. Whether moves between units of the same place are included differs by office.",
      de: "Es ist nur die Differenz, und gezählt wird, was gemeldet wurde: Ein nicht gemeldeter Umzug fehlt. Ob Umzüge zwischen Einheiten desselben Ortes mitzählen, ist je nach Amt verschieden.",
      fr: "Ce n'est que la différence, et il compte ce qui a été enregistré: un déménagement non déclaré n'y figure pas. L'inclusion des déménagements entre unités d'un même lieu varie selon l'office.",
      it: "È solo la differenza, e conta ciò che è stato registrato: un trasferimento non registrato non vi figura. Se i trasferimenti fra unità dello stesso luogo siano compresi varia da ufficio a ufficio.",
      ru: "Это только разница, и учитывается лишь зарегистрированное: переезд без регистрации сюда не попадает. Входят ли переезды между единицами одного места, зависит от службы.",
    },
  },
  "income.unit.pensioners": {
    plain: {
      en: "How many people in one district or city are paid a pension.",
      de: "Wie viele Menschen in einem Bezirk oder einer Stadt eine Rente erhalten.",
      fr: "Combien de personnes d'un district ou d'une ville reçoivent une pension.",
      it: "Quante persone di un distretto o di una città ricevono una pensione.",
      ru: "Сколько людей в одном районе или городе получает пенсию.",
    },
    careful: {
      en: "It counts pensions paid by one pension system where they are paid out, which need not be where the person lives. Set it against the unit's population before comparing units.",
      de: "Gezählt werden die Renten eines Rentensystems dort, wo sie ausbezahlt werden; das muss nicht der Wohnort sein. Vor einem Vergleich ist die Zahl auf die Bevölkerung der Einheit zu beziehen.",
      fr: "Il compte les pensions d'un système de pensions là où elles sont versées, ce qui n'est pas forcément le lieu de résidence. À rapporter à la population de l'unité avant de comparer.",
      it: "Conta le pensioni di un sistema pensionistico dove vengono pagate, che non è per forza dove la persona vive. Va rapportato alla popolazione dell'unità prima di confrontare.",
      ru: "Учитываются пенсии одной пенсионной системы там, где они выплачиваются, а это не обязательно место жительства. Перед сравнением число нужно соотнести с населением единицы.",
    },
  },
};
