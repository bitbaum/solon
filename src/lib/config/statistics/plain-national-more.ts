/**
 * The measures of config/places/national-metrics-more.ts in plain words: part of `PLAIN`
 * (plain.ts). A count for one district is explained in the words of the same count for a country;
 * its name and its scope say that it is one district's.
 */
import type { LocalizedText } from "@/lib/config/places/schema";

type Plain = Readonly<Record<string, { plain: LocalizedText; careful: LocalizedText }>>;

const COUNTRY: Plain = {
  "population.marriages": {
    plain: {
      en: "How many couples were officially married in the year.",
      de: "Wie viele Paare im Jahr amtlich geheiratet haben.",
      fr: "Combien de couples se sont mariés officiellement dans l'année.",
      it: "Quante coppie si sono sposate ufficialmente nell'anno.",
      ru: "Сколько пар официально вступило в брак за год.",
    },
    careful: {
      en: "Couples who live together unmarried, or married only in a religious ceremony, are not in it. Where few people live, the number moves by chance from year to year.",
      de: "Paare ohne Trauschein oder mit nur religiöser Trauung fehlen. Wo wenige Menschen leben, schwankt die Zahl von Jahr zu Jahr zufällig.",
      fr: "Les couples non mariés ou unis seulement religieusement n'y figurent pas. Là où peu de gens vivent, le nombre varie au hasard d'une année à l'autre.",
      it: "Le coppie non sposate o unite solo con rito religioso non vi figurano. Dove vivono poche persone il numero varia per caso da un anno all'altro.",
      ru: "Пары без регистрации или только с религиозным обрядом сюда не входят. Там, где живёт мало людей, число от года к году меняется случайно.",
    },
  },
  "population.divorces": {
    plain: {
      en: "How many marriages were officially ended in the year.",
      de: "Wie viele Ehen im Jahr amtlich geschieden wurden.",
      fr: "Combien de mariages ont été officiellement dissous dans l'année.",
      it: "Quanti matrimoni sono stati sciolti ufficialmente nell'anno.",
      ru: "Сколько браков официально расторгнуто за год.",
    },
    careful: {
      en: "Divorces of one year belong to marriages of many years, so dividing them by the same year's marriages does not give the share of marriages that fail.",
      de: "Die Scheidungen eines Jahres betreffen Ehen aus vielen Jahren. Geteilt durch die Eheschliessungen desselben Jahres ergeben sie nicht den Anteil gescheiterter Ehen.",
      fr: "Les divorces d'une année concernent des mariages de nombreuses années: les diviser par les mariages de la même année ne donne pas la part des mariages rompus.",
      it: "I divorzi di un anno riguardano matrimoni di molti anni: dividerli per i matrimoni dello stesso anno non dà la quota di matrimoni falliti.",
      ru: "Разводы одного года относятся к бракам разных лет, поэтому деление на число браков того же года не показывает долю распавшихся браков.",
    },
  },
  "housing.floor_space": {
    plain: {
      en: "How much living space there is in all homes together.",
      de: "Wie viel Wohnraum es in allen Wohnungen zusammen gibt.",
      fr: "Combien d'espace habitable offrent tous les logements réunis.",
      it: "Quanto spazio abitabile c'è in tutte le case insieme.",
      ru: "Сколько всего жилой площади во всех домах и квартирах вместе.",
    },
    careful: {
      en: "It does not say how many of the homes are lived in or what state they are in. Offices measure floor space by different rules, so compare it over time in one place first.",
      de: "Wie viele Wohnungen bewohnt sind und in welchem Zustand sie sind, sagt die Zahl nicht. Die Ämter messen Flächen nach unterschiedlichen Regeln; zuerst also am selben Ort über die Zeit vergleichen.",
      fr: "Il ne dit ni combien de logements sont habités ni dans quel état ils sont. Les offices mesurent les surfaces selon des règles différentes: comparer d'abord dans le temps, en un même lieu.",
      it: "Non dice quante abitazioni sono abitate né in che stato sono. Gli uffici misurano le superfici con regole diverse: confrontare prima nel tempo, nello stesso luogo.",
      ru: "Показатель не говорит, сколько жилья заселено и в каком оно состоянии. Службы измеряют площадь по разным правилам, поэтому сначала сравнивайте одно и то же место во времени.",
    },
  },
  "education.preschool_children": {
    plain: {
      en: "How many small children go to a nursery or kindergarten.",
      de: "Wie viele kleine Kinder eine Krippe oder einen Kindergarten besuchen.",
      fr: "Combien de jeunes enfants vont à la crèche ou à l'école maternelle.",
      it: "Quanti bambini piccoli vanno al nido o alla scuola dell'infanzia.",
      ru: "Сколько маленьких детей ходит в ясли или детский сад.",
    },
    careful: {
      en: "It counts children enrolled, not places available or children waiting for one. Set it against the number of children of that age.",
      de: "Gezählt werden angemeldete Kinder, nicht verfügbare Plätze oder Kinder auf der Warteliste. Die Zahl ist auf die Kinder dieses Alters zu beziehen.",
      fr: "Il compte les enfants inscrits, non les places disponibles ni les enfants en attente. À rapporter au nombre d'enfants de cet âge.",
      it: "Conta i bambini iscritti, non i posti disponibili né quelli in lista d'attesa. Va rapportato al numero di bambini di quell'età.",
      ru: "Учитываются записанные дети, а не имеющиеся места и не очередь. Число нужно соотносить с количеством детей этого возраста.",
    },
  },
  "education.schools": {
    plain: {
      en: "How many schools there are for children.",
      de: "Wie viele Schulen es für Kinder gibt.",
      fr: "Combien il y a d'écoles pour les enfants.",
      it: "Quante scuole ci sono per i bambini.",
      ru: "Сколько школ, где учатся дети.",
    },
    careful: {
      en: "A school of ten pupils and one of a thousand count alike. Fewer schools can mean closures or mergers; read it with the number of pupils.",
      de: "Eine Schule mit zehn Kindern zählt gleich viel wie eine mit tausend. Weniger Schulen können Schliessungen oder Zusammenlegungen bedeuten; die Zahl ist mit jener der Schülerinnen und Schüler zu lesen.",
      fr: "Une école de dix élèves compte autant qu'une de mille. Une baisse peut venir de fermetures ou de regroupements; à lire avec le nombre d'élèves.",
      it: "Una scuola di dieci alunni conta quanto una di mille. Un calo può dipendere da chiusure o accorpamenti; va letto insieme al numero di alunni.",
      ru: "Школа на десять учеников и школа на тысячу считаются одинаково. Уменьшение может означать закрытие или объединение; смотрите вместе с числом учеников.",
    },
  },
  "education.pupils": {
    plain: {
      en: "How many children and young people go to school.",
      de: "Wie viele Kinder und Jugendliche zur Schule gehen.",
      fr: "Combien d'enfants et de jeunes vont à l'école.",
      it: "Quanti bambini e ragazzi vanno a scuola.",
      ru: "Сколько детей и подростков учится в школе.",
    },
    careful: {
      en: "It counts who is enrolled, not who attends or what they learn. It follows the births of six to seventeen years before.",
      de: "Gezählt wird, wer angemeldet ist, nicht wer anwesend ist oder was gelernt wird. Die Zahl folgt den Geburten von vor sechs bis siebzehn Jahren.",
      fr: "Il compte les inscrits, non la présence ni les acquis. Il suit les naissances d'il y a six à dix-sept ans.",
      it: "Conta gli iscritti, non la frequenza né ciò che si impara. Segue le nascite di sei-diciassette anni prima.",
      ru: "Учитываются записанные в школу, а не посещаемость и не знания. Число следует за рождаемостью шесть–семнадцать лет назад.",
    },
  },
  "education.teachers": {
    plain: {
      en: "How many people teach in schools.",
      de: "Wie viele Menschen an Schulen unterrichten.",
      fr: "Combien de personnes enseignent dans les écoles.",
      it: "Quante persone insegnano nelle scuole.",
      ru: "Сколько человек преподаёт в школах.",
    },
    careful: {
      en: "It counts people, not full-time posts, so pupils per teacher is not the size of a class. Small rural schools need more teachers for the same number of pupils.",
      de: "Gezählt werden Personen, nicht Vollzeitstellen; Kinder pro Lehrperson ist also nicht die Klassengrösse. Kleine Schulen auf dem Land brauchen für gleich viele Kinder mehr Lehrpersonen.",
      fr: "Il compte des personnes, non des postes à plein temps: le nombre d'élèves par enseignant n'est pas la taille d'une classe. Les petites écoles rurales ont besoin de plus d'enseignants pour autant d'élèves.",
      it: "Conta le persone, non i posti a tempo pieno: gli alunni per insegnante non sono la dimensione di una classe. Le piccole scuole rurali richiedono più insegnanti a parità di alunni.",
      ru: "Учитываются люди, а не полные ставки, поэтому число учеников на учителя — это не размер класса. Малым сельским школам нужно больше учителей на то же число учеников.",
    },
  },
  "education.school_leavers": {
    plain: {
      en: "How many young people finished school in the year.",
      de: "Wie viele Jugendliche im Jahr die Schule abgeschlossen haben.",
      fr: "Combien de jeunes ont terminé l'école dans l'année.",
      it: "Quanti giovani hanno finito la scuola nell'anno.",
      ru: "Сколько молодых людей окончило школу за год.",
    },
    careful: {
      en: "It does not say what share of their age group finished, nor what they went on to do. Those who left earlier are not in it.",
      de: "Welcher Anteil des Jahrgangs abgeschlossen hat und was danach folgte, sagt die Zahl nicht. Wer früher abging, fehlt.",
      fr: "Il ne dit ni quelle part de leur classe d'âge a terminé, ni ce que ces jeunes ont fait ensuite. Ceux qui ont quitté l'école plus tôt n'y figurent pas.",
      it: "Non dice quale quota dei coetanei ha finito né che cosa ha fatto dopo. Chi ha lasciato prima non vi figura.",
      ru: "Показатель не говорит, какая доля ровесников окончила школу и чем они занялись потом. Ушедшие раньше сюда не входят.",
    },
  },
  "education.vocational_students": {
    plain: {
      en: "How many people are learning a trade or profession at a college below university.",
      de: "Wie viele Menschen an einer Schule unterhalb der Hochschule einen Beruf lernen.",
      fr: "Combien de personnes apprennent un métier dans une école de niveau inférieur à l'université.",
      it: "Quante persone imparano un mestiere in un istituto sotto il livello universitario.",
      ru: "Сколько человек получает профессию в училищах и колледжах, а не в вузе.",
    },
    careful: {
      en: "Countries draw the line between college and university differently. People who train on the job or abroad are not in it.",
      de: "Die Grenze zwischen Berufsfachschule und Hochschule ziehen die Länder verschieden. Wer im Betrieb oder im Ausland lernt, fehlt.",
      fr: "Les pays tracent différemment la limite entre école professionnelle et université. Ceux qui se forment en entreprise ou à l'étranger n'y figurent pas.",
      it: "I paesi tracciano in modo diverso il confine tra istituto professionale e università. Chi si forma sul lavoro o all'estero non vi figura.",
      ru: "Границу между колледжем и вузом страны проводят по-разному. Те, кто учится на производстве или за границей, сюда не входят.",
    },
  },
  "education.university_students": {
    plain: {
      en: "How many people are studying at a university in the country.",
      de: "Wie viele Menschen an einer Hochschule im Land studieren.",
      fr: "Combien de personnes étudient dans une université du pays.",
      it: "Quante persone studiano in un'università del paese.",
      ru: "Сколько человек учится в вузах страны.",
    },
    careful: {
      en: "Distance and part-time students count the same as full-time ones. Students who study abroad are not in it, and in a small country they can be many.",
      de: "Fern- und Teilzeitstudierende zählen gleich wie Vollzeitstudierende. Wer im Ausland studiert, fehlt; in einem kleinen Land können das viele sein.",
      fr: "Les étudiants à distance ou à temps partiel comptent autant que ceux à plein temps. Ceux qui étudient à l'étranger n'y figurent pas; dans un petit pays ils peuvent être nombreux.",
      it: "Gli studenti a distanza o a tempo parziale contano quanto quelli a tempo pieno. Chi studia all'estero non vi figura, e in un paese piccolo possono essere molti.",
      ru: "Заочники и вечерники считаются наравне с очниками. Те, кто учится за границей, сюда не входят, а в небольшой стране их может быть много.",
    },
  },
  "agriculture.cows": {
    plain: {
      en: "How many cows farms and households keep.",
      de: "Wie viele Kühe Höfe und Haushalte halten.",
      fr: "Combien de vaches les fermes et les ménages possèdent.",
      it: "Quante vacche tengono le aziende e le famiglie.",
      ru: "Сколько коров держат фермы и домохозяйства.",
    },
    careful: {
      en: "Cows are only part of the cattle: calves and bulls are counted apart. Counts of animals kept by households rest on what the households say.",
      de: "Kühe sind nur ein Teil des Rinderbestands; Kälber und Stiere werden getrennt gezählt. Die Zahl der Tiere in Haushalten beruht auf deren Angaben.",
      fr: "Les vaches ne sont qu'une partie des bovins: veaux et taureaux sont comptés à part. Le nombre d'animaux des ménages repose sur leurs déclarations.",
      it: "Le vacche sono solo una parte dei bovini: vitelli e tori sono contati a parte. Il numero di animali delle famiglie si basa su quanto dichiarano.",
      ru: "Коровы — только часть поголовья: телята и быки учитываются отдельно. Данные о скоте в хозяйствах населения основаны на их собственных сведениях.",
    },
  },
};

/** The same counts for a district or a city. */
const UNIT: Plain = {
  "population.unit.marriages": COUNTRY["population.marriages"]!,
  "population.unit.divorces": COUNTRY["population.divorces"]!,
  "housing.unit.floor_space": COUNTRY["housing.floor_space"]!,
  "education.unit.preschool_children": COUNTRY["education.preschool_children"]!,
  "education.unit.schools": COUNTRY["education.schools"]!,
  "education.unit.pupils": COUNTRY["education.pupils"]!,
  "education.unit.teachers": COUNTRY["education.teachers"]!,
  "education.unit.school_leavers": COUNTRY["education.school_leavers"]!,
  "agriculture.unit.cows": COUNTRY["agriculture.cows"]!,
};

export const MORE_NATIONAL_PLAIN: Plain = { ...COUNTRY, ...UNIT };
