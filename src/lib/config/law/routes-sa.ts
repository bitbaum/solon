/**
 * How a person in Saudi Arabia reaches those who make its law: the open
 * councils (Basic Law, Article 43), and the Shura Council, which alone may
 * propose one. Read in the English text at constituteproject.org, which does
 * not say whether later amendments are in it.
 */
import type { OfficialRoute } from "./route-types";

const URL = "https://www.constituteproject.org/constitution/Saudi_Arabia_2013";
const readOn = "2026-12-24";

export const SAUDI_ROUTES: readonly OfficialRoute[] = [
  {
    key: "sa-councils",
    authority: "sa",
    name: "The open councils of the King and the Crown Prince",
    appliesTo: ["statute", "ordinance", "other"],
    venue: "authorities",
    openTo: "everyone",
    whoMaySign: "every citizen, and anyone with a complaint or a grievance",
    signatures: null,
    window: null,
    outcome:
      "Anyone may bring a matter to the King's or the Crown Prince's council, and may write to the public authorities about what concerns them. The article sets no form and no date for an answer.",
    source: {
      title: "Saudi Arabia, English text at constituteproject.org",
      provision: "Basic Law of Governance, Article 43",
      url: URL,
      readOn,
    },
    text: {
      de: {
        name: "Die offenen Räte des Königs und des Kronprinzen",
        whoMaySign:
          "allen Staatsangehörigen und allen, die eine Beschwerde oder ein erlittenes Unrecht vorbringen",
        outcome:
          "Jede Person kann ein Anliegen vor den Rat des Königs oder des Kronprinzen bringen und den Behörden schreiben, was sie betrifft. Der Artikel nennt weder eine Form noch eine Frist für die Antwort.",
        provision: "Grundordnung der Herrschaft, Artikel 43",
      },
      fr: {
        name: "Les conseils ouverts du Roi et du Prince héritier",
        whoMaySign: "tout citoyen et toute personne ayant une plainte ou un grief",
        outcome:
          "Chacun peut porter une affaire devant le conseil du Roi ou du Prince héritier et écrire aux autorités sur ce qui le concerne. L'article ne fixe ni forme ni délai de réponse.",
        provision: "Loi fondamentale de gouvernance, article 43",
      },
      it: {
        name: "I consigli aperti del Re e del Principe ereditario",
        whoMaySign: "ogni cittadino e chiunque abbia un reclamo o un torto subito",
        outcome:
          "Chiunque può portare una questione al consiglio del Re o del Principe ereditario e scrivere alle autorità su ciò che lo riguarda. L'articolo non fissa né forma né termine per la risposta.",
        provision: "Legge fondamentale di governo, articolo 43",
      },
      ru: {
        name: "Открытые приёмы короля и наследного принца",
        whoMaySign: "граждане и все, у кого есть жалоба или обида",
        outcome:
          "Каждый может обратиться на приём к королю или наследному принцу и написать властям о том, что его касается. Статья не устанавливает ни формы, ни срока ответа.",
        provision: "Основной закон правления, статья 43",
      },
      zh: {
        name: "国王和王储的公开接见会",
        whoMaySign: "所有公民，以及任何有投诉或冤情的人",
        outcome:
          "任何人都可以向国王或王储的接见会提出事项，也可以就与自己有关的事致函公共机关。该条没有规定形式或答复期限。",
        provision: "《治国基本法》第43条",
      },
      ja: {
        name: "国王と皇太子の公開の謁見",
        whoMaySign: "すべての市民、および苦情や不服のある人",
        outcome:
          "だれでも国王または皇太子の謁見の場に案件を持ち込み、自分にかかわることを公的機関に書面で伝えられます。条文は形式も回答の期限も定めていません。",
        provision: "統治基本法 第43条",
      },
      ko: {
        name: "국왕과 왕세자의 열린 접견",
        whoMaySign: "모든 시민, 그리고 불만이나 억울함이 있는 사람",
        outcome:
          "누구나 국왕이나 왕세자의 접견에서 사안을 말할 수 있고, 자신과 관련된 일을 공공기관에 알릴 수 있습니다. 조항은 형식이나 답변 기한을 정하지 않습니다.",
        provision: "통치기본법 제43조",
      },
    },
  },
  {
    key: "sa-shura",
    authority: "sa",
    name: "A proposal by the Shura Council",
    appliesTo: ["statute", "ordinance", "other"],
    venue: "legislature",
    openTo: "members",
    whoMaySign:
      "The Shura Council, whose members the King chooses, may propose a new law or an amendment. Citizens do not hold the right themselves.",
    signatures: null,
    window: null,
    outcome:
      "The Speaker submits the Council's resolution to the King, who decides which resolutions go to the Cabinet. Laws are issued and amended by royal decree.",
    source: {
      title: "Saudi Arabia, English text at constituteproject.org",
      provision:
        "Shura Council Law, Articles 3, 17, 18 and 23; Basic Law of Governance, Article 70",
      url: URL,
      readOn,
    },
    text: {
      de: {
        name: "Ein Vorschlag des Schura-Rates",
        whoMaySign:
          "Der Schura-Rat, dessen Mitglieder der König auswählt, kann ein neues Gesetz oder eine Änderung vorschlagen. Bürgerinnen und Bürger haben dieses Recht nicht selbst.",
        outcome:
          "Der Vorsitzende legt den Beschluss des Rates dem König vor, der entscheidet, welche Beschlüsse an das Kabinett gehen. Gesetze werden durch königliches Dekret erlassen und geändert.",
        provision:
          "Gesetz über den Schura-Rat, Artikel 3, 17, 18 und 23; Grundordnung der Herrschaft, Artikel 70",
      },
      fr: {
        name: "Une proposition du Conseil de la Choura",
        whoMaySign:
          "Le Conseil de la Choura, dont le Roi choisit les membres, peut proposer une loi ou une modification. Les citoyens n'ont pas eux-mêmes ce droit.",
        outcome:
          "Le président soumet la résolution du Conseil au Roi, qui décide lesquelles vont au Conseil des ministres. Les lois sont prises et modifiées par décret royal.",
        provision:
          "Loi sur le Conseil de la Choura, articles 3, 17, 18 et 23 ; Loi fondamentale de gouvernance, article 70",
      },
      it: {
        name: "Una proposta del Consiglio della Shura",
        whoMaySign:
          "Il Consiglio della Shura, i cui membri sono scelti dal Re, può proporre una legge o una modifica. I cittadini non hanno essi stessi questo diritto.",
        outcome:
          "Il presidente presenta la risoluzione del Consiglio al Re, che decide quali passano al Consiglio dei ministri. Le leggi sono emanate e modificate con decreto reale.",
        provision:
          "Legge sul Consiglio della Shura, articoli 3, 17, 18 e 23; Legge fondamentale di governo, articolo 70",
      },
      ru: {
        name: "Предложение Консультативного совета (Шуры)",
        whoMaySign:
          "Совет Шуры, членов которого выбирает король, может предложить новый закон или поправку. У самих граждан такого права нет.",
        outcome:
          "Председатель передаёт решение Совета королю, который определяет, какие решения направить в кабинет министров. Законы издаются и изменяются королевским указом.",
        provision:
          "Закон о Совете Шуры, статьи 3, 17, 18 и 23; Основной закон правления, статья 70",
      },
      zh: {
        name: "协商会议提出的议案",
        whoMaySign: "协商会议的成员由国王选定，可提出新法律或修正案。公民本身没有这项权利。",
        outcome:
          "议长将协商会议的决议提交国王，由国王决定哪些决议送交内阁。法律由王室法令颁布和修改。",
        provision: "《协商会议法》第3、17、18和23条；《治国基本法》第70条",
      },
      ja: {
        name: "諮問評議会による提案",
        whoMaySign:
          "国王が議員を選ぶ諮問評議会は、新しい法律や改正を提案できます。市民自身にこの権利はありません。",
        outcome:
          "議長が評議会の決議を国王に提出し、どの決議を内閣に送るかを国王が決めます。法律は勅令によって公布、改正されます。",
        provision: "諮問評議会法 第3条、第17条、第18条、第23条、統治基本法 第70条",
      },
      ko: {
        name: "슈라 의회의 제안",
        whoMaySign:
          "국왕이 의원을 고르는 슈라 의회는 새 법이나 개정안을 제안할 수 있습니다. 시민에게는 이 권리가 없습니다.",
        outcome:
          "의장이 의회의 결의를 국왕에게 제출하면, 어떤 결의를 내각에 보낼지 국왕이 정합니다. 법은 왕령으로 공포되고 개정됩니다.",
        provision: "슈라 의회법 제3조, 제17조, 제18조, 제23조, 통치기본법 제70조",
      },
    },
  },
];
