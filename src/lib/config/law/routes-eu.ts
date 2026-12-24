/**
 * How someone who is not in its institutions changes the European Union's law:
 * a citizens' initiative (Regulation (EU) 2019/788) and a petition to the
 * Parliament (Article 227 TFEU). Both read at the Publications Office.
 */
import type { OfficialRoute } from "./route-types";

const LAW: OfficialRoute["appliesTo"] = ["regulation", "directive", "other"];

export const EU_ROUTES: readonly OfficialRoute[] = [
  {
    key: "eu-petition",
    authority: "eu",
    name: "Petition to the European Parliament",
    appliesTo: LAW,
    venue: "legislature",
    openTo: "residents",
    whoMaySign:
      "any citizen of the European Union, and anyone living or having a registered office in a member state",
    signatures: null,
    alsoRequired: [
      "It concerns a matter within the Union's fields of activity that affects whoever files it directly",
    ],
    window: null,
    outcome:
      "The petition is addressed to the European Parliament, alone or together with others. The article gives the right to file it and sets no date for an answer.",
    source: {
      title: "Treaty on the Functioning of the European Union",
      provision: "Article 227",
      url: "https://eur-lex.europa.eu/legal-content/EN/TXT/?uri=CELEX:12016E227",
      readOn: "2026-12-24",
    },
    text: {
      de: {
        name: "Petition an das Europäische Parlament",
        whoMaySign:
          "jeder Unionsbürgerin und jedem Unionsbürger sowie allen, die in einem Mitgliedstaat wohnen oder dort ihren satzungsmässigen Sitz haben",
        alsoRequired: [
          "Sie betrifft eine Angelegenheit aus den Tätigkeitsbereichen der Union, die die einreichende Person unmittelbar betrifft",
        ],
        outcome:
          "Die Petition richtet sich an das Europäische Parlament, allein oder gemeinsam mit anderen. Der Artikel gibt das Recht dazu und setzt keine Frist für eine Antwort.",
        sourceTitle: "Vertrag über die Arbeitsweise der Europäischen Union",
        provision: "Artikel 227",
      },
      fr: {
        name: "Pétition au Parlement européen",
        whoMaySign:
          "tout citoyen de l'Union européenne et toute personne résidant ou ayant son siège statutaire dans un État membre",
        alsoRequired: [
          "Elle porte sur un sujet relevant des domaines d'activité de l'Union et concernant directement la personne qui la présente",
        ],
        outcome:
          "La pétition est adressée au Parlement européen, seul ou avec d'autres. L'article donne le droit de la présenter et ne fixe aucun délai de réponse.",
        sourceTitle: "Traité sur le fonctionnement de l'Union européenne",
        provision: "Article 227",
      },
      it: {
        name: "Petizione al Parlamento europeo",
        whoMaySign:
          "qualsiasi cittadino dell'Unione europea e chiunque risieda o abbia la sede sociale in uno Stato membro",
        alsoRequired: [
          "Riguarda una materia che rientra nel campo di attività dell'Unione e che concerne direttamente chi la presenta",
        ],
        outcome:
          "La petizione è rivolta al Parlamento europeo, da soli o con altri. L'articolo dà il diritto di presentarla e non fissa un termine per la risposta.",
        sourceTitle: "Trattato sul funzionamento dell'Unione europea",
        provision: "Articolo 227",
      },
      ru: {
        name: "Петиция в Европейский парламент",
        whoMaySign:
          "граждане Европейского союза и все, кто проживает или имеет юридический адрес в государстве-члене",
        alsoRequired: [
          "Она касается вопроса из сферы деятельности Союза, который прямо затрагивает подателя",
        ],
        outcome:
          "Петицию подают в Европейский парламент самостоятельно или вместе с другими. Статья даёт право её подать и не устанавливает срока для ответа.",
        sourceTitle: "Договор о функционировании Европейского союза",
        provision: "Статья 227",
      },
      zh: {
        name: "向欧洲议会请愿",
        whoMaySign: "欧盟公民，以及在成员国居住或设有注册办事处的任何人",
        alsoRequired: ["涉及欧盟活动领域内、直接影响请愿人的事项"],
        outcome: "可单独或与他人一起向欧洲议会提出请愿。该条赋予请愿权，但没有规定答复期限。",
        sourceTitle: "《欧洲联盟运作条约》",
        provision: "第227条",
      },
      ja: {
        name: "欧州議会への請願",
        whoMaySign: "EU市民、および加盟国に居住するか登記上の事務所を置くすべての人",
        alsoRequired: ["EUの活動分野に属し、請願者に直接かかわる事項であること"],
        outcome:
          "一人でも、ほかの人と共同でも、欧州議会に請願できます。この条文は請願の権利を定めていますが、回答の期限は定めていません。",
        sourceTitle: "欧州連合の機能に関する条約",
        provision: "第227条",
      },
      ko: {
        name: "유럽의회 청원",
        whoMaySign: "유럽연합 시민, 그리고 회원국에 거주하거나 등록 사무소를 둔 모든 사람",
        alsoRequired: [
          "유럽연합의 활동 분야에 속하고 청원인에게 직접 영향을 주는 사안이어야 합니다",
        ],
        outcome:
          "혼자 또는 다른 사람과 함께 유럽의회에 청원할 수 있습니다. 이 조항은 청원할 권리를 주지만 답변 기한은 정하지 않습니다.",
        sourceTitle: "유럽연합 기능에 관한 조약",
        provision: "제227조",
      },
    },
  },
  {
    key: "eu-citizens-initiative",
    authority: "eu",
    name: "European citizens' initiative",
    appliesTo: LAW,
    venue: "authorities",
    openTo: "voters",
    whoMaySign:
      "citizens of the European Union old enough to vote for the European Parliament, or from 16 where their member state allows it",
    signatures: { count: 1_000_000 },
    alsoRequired: [
      "The signatures come from at least a quarter of the member states, each reaching its own minimum",
      "The Commission registers the initiative before the first signature, and decides on that within two months",
    ],
    cannotChange:
      "It is not registered where it manifestly falls outside the Commission's powers to propose a law (Article 6)",
    window: { months: 12 },
    outcome:
      "The Commission receives the organisers within one month. Within six months of publication, after a public hearing, it says what it will do and why; it is not obliged to propose a law (Articles 14 and 15).",
    source: {
      title: "Regulation (EU) 2019/788 on the European citizens' initiative",
      provision: "Articles 2, 3, 6, 8, 14 and 15",
      url: "https://eur-lex.europa.eu/legal-content/EN/TXT/?uri=CELEX:32019R0788",
      readOn: "2026-12-24",
    },
    text: {
      de: {
        name: "Europäische Bürgerinitiative",
        whoMaySign:
          "Unionsbürgerinnen und Unionsbürgern, die das Wahlalter für das Europäische Parlament erreicht haben, oder ab 16 Jahren, wo ihr Mitgliedstaat es erlaubt",
        alsoRequired: [
          "Die Unterschriften kommen aus mindestens einem Viertel der Mitgliedstaaten, wobei jeder seine eigene Mindestzahl erreicht",
          "Die Kommission registriert die Initiative vor der ersten Unterschrift und entscheidet darüber innert zwei Monaten",
        ],
        cannotChange:
          "Sie wird nicht registriert, wenn sie offenkundig ausserhalb der Befugnis der Kommission liegt, einen Rechtsakt vorzuschlagen (Artikel 6)",
        outcome:
          "Die Kommission empfängt die Organisatoren innert eines Monats. Innert sechs Monaten nach der Veröffentlichung und nach einer öffentlichen Anhörung erklärt sie, was sie tun will und warum; zu einem Vorschlag ist sie nicht verpflichtet (Artikel 14 und 15).",
        sourceTitle: "Verordnung (EU) 2019/788 über die Europäische Bürgerinitiative",
        provision: "Artikel 2, 3, 6, 8, 14 und 15",
      },
      fr: {
        name: "Initiative citoyenne européenne",
        whoMaySign:
          "citoyens de l'Union européenne en âge de voter aux élections au Parlement européen, ou dès 16 ans là où leur État membre le permet",
        alsoRequired: [
          "Les signatures viennent d'au moins un quart des États membres, chacun atteignant son propre minimum",
          "La Commission enregistre l'initiative avant la première signature et se prononce dans un délai de deux mois",
        ],
        cannotChange:
          "Elle n'est pas enregistrée si elle est manifestement en dehors du pouvoir de la Commission de proposer un acte (article 6)",
        outcome:
          "La Commission reçoit les organisateurs dans un délai d'un mois. Dans les six mois suivant la publication et après une audition publique, elle dit ce qu'elle fera et pourquoi ; elle n'est pas tenue de proposer un acte (articles 14 et 15).",
        sourceTitle: "Règlement (UE) 2019/788 concernant l'initiative citoyenne européenne",
        provision: "Articles 2, 3, 6, 8, 14 et 15",
      },
      it: {
        name: "Iniziativa dei cittadini europei",
        whoMaySign:
          "cittadini dell'Unione europea in età di voto per il Parlamento europeo, o dai 16 anni dove il loro Stato membro lo consente",
        alsoRequired: [
          "Le firme provengono da almeno un quarto degli Stati membri, ognuno dei quali raggiunge il proprio minimo",
          "La Commissione registra l'iniziativa prima della prima firma e decide entro due mesi",
        ],
        cannotChange:
          "Non è registrata se esula manifestamente dalla competenza della Commissione di proporre un atto (articolo 6)",
        outcome:
          "La Commissione riceve gli organizzatori entro un mese. Entro sei mesi dalla pubblicazione, dopo un'audizione pubblica, dice che cosa farà e perché; non è obbligata a proporre un atto (articoli 14 e 15).",
        sourceTitle: "Regolamento (UE) 2019/788 riguardante l'iniziativa dei cittadini europei",
        provision: "Articoli 2, 3, 6, 8, 14 e 15",
      },
      ru: {
        name: "Европейская гражданская инициатива",
        whoMaySign:
          "граждане Европейского союза, достигшие возраста голосования на выборах в Европейский парламент, или с 16 лет, где это разрешает их государство",
        alsoRequired: [
          "Подписи собраны не менее чем в четверти государств-членов, и в каждом из них достигнут свой минимум",
          "Комиссия регистрирует инициативу до первой подписи и решает об этом в течение двух месяцев",
        ],
        cannotChange:
          "Её не регистрируют, если она явно выходит за пределы права Комиссии предложить закон (статья 6)",
        outcome:
          "Комиссия принимает организаторов в течение месяца. В течение шести месяцев после публикации и после открытых слушаний она объявляет, что сделает и почему; предлагать закон она не обязана (статьи 14 и 15).",
        sourceTitle: "Регламент (ЕС) 2019/788 о европейской гражданской инициативе",
        provision: "Статьи 2, 3, 6, 8, 14 и 15",
      },
      zh: {
        name: "欧洲公民倡议",
        whoMaySign: "达到欧洲议会选举投票年龄的欧盟公民；成员国允许时，年满16岁即可",
        alsoRequired: [
          "签名须来自至少四分之一的成员国，且各国均达到各自的最低人数",
          "欧盟委员会须在收集首个签名之前登记该倡议，并在两个月内作出决定",
        ],
        cannotChange: "如明显超出欧盟委员会提出法案的权限，则不予登记（第6条）",
        outcome:
          "欧盟委员会在一个月内接见组织者。在公布后六个月内，并在公开听证之后，说明将采取什么行动及其理由；委员会没有义务提出法案（第14条和第15条）。",
        sourceTitle: "关于欧洲公民倡议的（欧盟）2019/788号条例",
        provision: "第2、3、6、8、14和15条",
      },
      ja: {
        name: "欧州市民イニシアチブ",
        whoMaySign: "欧州議会選挙の投票年齢に達したEU市民。加盟国が認める場合は16歳から",
        alsoRequired: [
          "署名は加盟国の少なくとも4分の1から集まり、それぞれの国で最低数に達していること",
          "欧州委員会は最初の署名の前にイニシアチブを登録し、2か月以内に登録の可否を決めます",
        ],
        cannotChange: "欧州委員会が法案を提案する権限を明らかに超える場合は登録されません（第6条）",
        outcome:
          "欧州委員会は1か月以内に主催者と面会します。公表から6か月以内に、公聴会を経て、何をするかとその理由を示します。法案を提案する義務はありません（第14条、第15条）。",
        sourceTitle: "欧州市民イニシアチブに関する規則（EU）2019/788",
        provision: "第2条、第3条、第6条、第8条、第14条、第15条",
      },
      ko: {
        name: "유럽 시민 발의",
        whoMaySign: "유럽의회 선거 투표 연령에 이른 유럽연합 시민, 회원국이 허용하면 16세부터",
        alsoRequired: [
          "서명은 회원국의 4분의 1 이상에서 나와야 하며, 각 나라가 정해진 최소 인원을 채워야 합니다",
          "집행위원회는 첫 서명 전에 발의를 등록하며, 등록 여부를 두 달 안에 결정합니다",
        ],
        cannotChange: "법안을 제안할 집행위원회의 권한을 명백히 벗어나면 등록되지 않습니다(제6조)",
        outcome:
          "집행위원회는 한 달 안에 주최자를 만납니다. 공개 후 여섯 달 안에, 공청회를 거쳐 무엇을 할지와 그 이유를 밝힙니다. 법안을 제안할 의무는 없습니다(제14조, 제15조).",
        sourceTitle: "유럽 시민 발의에 관한 규정 (EU) 2019/788",
        provision: "제2조, 제3조, 제6조, 제8조, 제14조, 제15조",
      },
    },
  },
];
