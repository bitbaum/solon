/**
 * How a person in Iran, or under the Palestinian Basic Law, reaches those who
 * make the rules: what each constitution gives everyone, and who alone may
 * propose a law. Read in the English texts at constituteproject.org; what a
 * constitution promises is not proof of what happens to those who use it.
 */
import type { OfficialRoute } from "./route-types";

const readOn = "2026-12-24";

export const MIDDLE_EAST_ROUTES: readonly OfficialRoute[] = [
  {
    key: "ir-complaint",
    authority: "ir",
    name: "A written complaint to parliament",
    appliesTo: ["statute", "ordinance", "other"],
    venue: "legislature",
    openTo: "everyone",
    whoMaySign: "anyone with a complaint about parliament, the government or the courts",
    signatures: null,
    window: null,
    outcome:
      "Parliament must investigate the complaint and give a satisfactory reply. When it is about the government or the courts, parliament demands an explanation from them and announces the result within a reasonable time. No number of signatures and no fixed date is set.",
    source: {
      title: "English text at constituteproject.org",
      provision: "Constitution, Article 90",
      url: "https://www.constituteproject.org/constitution/Iran_1989",
      readOn,
    },
    text: {
      de: {
        name: "Eine schriftliche Beschwerde an das Parlament",
        whoMaySign: "alle, die eine Beschwerde über Parlament, Regierung oder Gerichte haben",
        outcome:
          "Das Parlament muss die Beschwerde untersuchen und befriedigend antworten. Betrifft sie Regierung oder Gerichte, verlangt es von ihnen eine Erklärung und gibt das Ergebnis in angemessener Zeit bekannt. Weder eine Zahl von Unterschriften noch ein festes Datum ist vorgesehen.",
        provision: "Verfassung, Artikel 90",
      },
      fr: {
        name: "Une plainte écrite au Parlement",
        whoMaySign:
          "toute personne ayant une plainte contre le Parlement, le gouvernement ou les tribunaux",
        outcome:
          "Le Parlement doit examiner la plainte et donner une réponse satisfaisante. Si elle vise le gouvernement ou les tribunaux, il leur demande une explication et annonce le résultat dans un délai raisonnable. Ni nombre de signatures ni date fixe ne sont prévus.",
        provision: "Constitution, article 90",
      },
      it: {
        name: "Un reclamo scritto al Parlamento",
        whoMaySign: "chiunque abbia un reclamo contro il Parlamento, il governo o i tribunali",
        outcome:
          "Il Parlamento deve esaminare il reclamo e dare una risposta soddisfacente. Se riguarda il governo o i tribunali, chiede loro una spiegazione e annuncia il risultato entro un tempo ragionevole. Non sono previsti né un numero di firme né una data fissa.",
        provision: "Costituzione, articolo 90",
      },
      ru: {
        name: "Письменная жалоба в парламент",
        whoMaySign: "все, у кого есть жалоба на парламент, правительство или суды",
        outcome:
          "Парламент обязан рассмотреть жалобу и дать удовлетворительный ответ. Если она касается правительства или судов, он требует от них объяснений и объявляет итог в разумный срок. Ни число подписей, ни точная дата не установлены.",
        provision: "Конституция, статья 90",
      },
      zh: {
        name: "向议会提出书面申诉",
        whoMaySign: "对议会、政府或法院有申诉的任何人",
        outcome:
          "议会必须调查申诉并给出令人满意的答复。若涉及政府或法院，议会要求其作出解释，并在合理时间内公布结果。没有规定签名人数或固定日期。",
        provision: "《宪法》第90条",
      },
      ja: {
        name: "議会への書面による苦情",
        whoMaySign: "議会、政府、裁判所に苦情のある人",
        outcome:
          "議会は苦情を調査し、納得のいく回答をしなければなりません。政府や裁判所に関する場合は説明を求め、合理的な期間内に結果を公表します。署名の数や決まった期日はありません。",
        provision: "憲法 第90条",
      },
      ko: {
        name: "의회에 내는 서면 민원",
        whoMaySign: "의회, 정부 또는 법원에 불만이 있는 사람",
        outcome:
          "의회는 민원을 조사하고 만족할 만한 답을 해야 합니다. 정부나 법원에 관한 것이면 설명을 요구하고 합리적인 기간 안에 결과를 알립니다. 서명 수나 정해진 날짜는 없습니다.",
        provision: "헌법 제90조",
      },
    },
  },
  {
    key: "ir-court",
    authority: "ir",
    name: "Ask the Court of Administrative Justice to annul a regulation",
    appliesTo: ["ordinance", "other"],
    venue: "authorities",
    openTo: "everyone",
    whoMaySign:
      "anyone, against a government regulation that conflicts with the law or with Islamic norms",
    signatures: null,
    window: null,
    outcome:
      "The court examines complaints about officials, state bodies and their regulations, and can annul a regulation. It cannot change an act of parliament. Its procedure is set by law.",
    source: {
      title: "English text at constituteproject.org",
      provision: "Constitution, Articles 170 and 173",
      url: "https://www.constituteproject.org/constitution/Iran_1989",
      readOn,
    },
    text: {
      de: {
        name: "Beim Verwaltungsgerichtshof die Aufhebung einer Verordnung verlangen",
        whoMaySign:
          "alle, gegen eine Verordnung der Regierung, die dem Gesetz oder islamischen Normen widerspricht",
        outcome:
          "Das Gericht prüft Beschwerden über Beamte, staatliche Stellen und deren Verordnungen und kann eine Verordnung aufheben. Ein Gesetz des Parlaments kann es nicht ändern. Das Verfahren regelt ein Gesetz.",
        provision: "Verfassung, Artikel 170 und 173",
      },
      fr: {
        name: "Demander à la Cour de justice administrative d'annuler un règlement",
        whoMaySign:
          "toute personne, contre un règlement du gouvernement contraire à la loi ou aux normes islamiques",
        outcome:
          "La cour examine les plaintes visant les agents, les organes de l'État et leurs règlements, et peut annuler un règlement. Elle ne peut pas modifier une loi du Parlement. La procédure est fixée par la loi.",
        provision: "Constitution, articles 170 et 173",
      },
      it: {
        name: "Chiedere alla Corte di giustizia amministrativa di annullare un regolamento",
        whoMaySign:
          "chiunque, contro un regolamento del governo in conflitto con la legge o con le norme islamiche",
        outcome:
          "La corte esamina i reclami su funzionari, organi dello Stato e loro regolamenti e può annullare un regolamento. Non può cambiare una legge del Parlamento. La procedura è fissata dalla legge.",
        provision: "Costituzione, articoli 170 e 173",
      },
      ru: {
        name: "Просить Суд административной справедливости отменить постановление",
        whoMaySign:
          "любой человек, против постановления правительства, которое противоречит закону или исламским нормам",
        outcome:
          "Суд рассматривает жалобы на чиновников, государственные органы и их постановления и может отменить постановление. Изменить закон парламента он не может. Порядок устанавливает закон.",
        provision: "Конституция, статьи 170 и 173",
      },
      zh: {
        name: "请求行政司法法院撤销一项法规",
        whoMaySign: "任何人，针对与法律或伊斯兰规范相抵触的政府法规",
        outcome:
          "该法院审查对官员、国家机关及其法规的申诉，并可撤销法规。它不能更改议会通过的法律。程序由法律规定。",
        provision: "《宪法》第170和173条",
      },
      ja: {
        name: "行政裁判所に規則の取り消しを求める",
        whoMaySign: "法律やイスラムの規範に反する政府の規則について、だれでも",
        outcome:
          "裁判所は公務員、国の機関、その規則についての苦情を審査し、規則を取り消すことができます。議会の法律は変えられません。手続きは法律で定められています。",
        provision: "憲法 第170条、第173条",
      },
      ko: {
        name: "행정사법재판소에 규정의 취소 요청",
        whoMaySign: "법률이나 이슬람 규범에 어긋나는 정부 규정에 대해 누구나",
        outcome:
          "재판소는 공무원과 국가기관, 그 규정에 관한 불만을 심사하고 규정을 취소할 수 있습니다. 의회의 법률은 바꿀 수 없습니다. 절차는 법률로 정합니다.",
        provision: "헌법 제170조와 제173조",
      },
    },
  },
  {
    key: "ir-bill",
    authority: "ir",
    name: "A bill in parliament",
    appliesTo: ["statute"],
    venue: "legislature",
    openTo: "members",
    whoMaySign:
      "The government, or at least 15 members of parliament together, may introduce a bill. Citizens do not hold the right themselves.",
    signatures: null,
    window: null,
    outcome:
      "A law passed goes to the Guardian Council, which reviews it within 10 days against Islamic criteria and the Constitution and can send it back. A referendum needs the approval of two thirds of parliament.",
    source: {
      title: "English text at constituteproject.org",
      provision: "Constitution, Articles 59, 74, 94 and 96",
      url: "https://www.constituteproject.org/constitution/Iran_1989",
      readOn,
    },
    text: {
      de: {
        name: "Eine Gesetzesvorlage im Parlament",
        whoMaySign:
          "Die Regierung oder mindestens 15 Abgeordnete zusammen können eine Vorlage einbringen. Bürgerinnen und Bürger haben dieses Recht nicht selbst.",
        outcome:
          "Ein beschlossenes Gesetz geht an den Wächterrat, der es innert 10 Tagen an islamischen Kriterien und der Verfassung misst und zurückweisen kann. Eine Volksabstimmung braucht die Zustimmung von zwei Dritteln des Parlaments.",
        provision: "Verfassung, Artikel 59, 74, 94 und 96",
      },
      fr: {
        name: "Une proposition de loi au Parlement",
        whoMaySign:
          "Le gouvernement, ou au moins 15 députés ensemble, peut déposer un texte. Les citoyens n'ont pas eux-mêmes ce droit.",
        outcome:
          "La loi adoptée va au Conseil des gardiens, qui l'examine en 10 jours au regard des critères islamiques et de la Constitution et peut la renvoyer. Un référendum exige l'accord des deux tiers du Parlement.",
        provision: "Constitution, articles 59, 74, 94 et 96",
      },
      it: {
        name: "Un disegno di legge in Parlamento",
        whoMaySign:
          "Il governo, o almeno 15 deputati insieme, può presentare un disegno di legge. I cittadini non hanno essi stessi questo diritto.",
        outcome:
          "La legge approvata va al Consiglio dei guardiani, che la esamina entro 10 giorni secondo i criteri islamici e la Costituzione e può rinviarla. Un referendum richiede l'assenso di due terzi del Parlamento.",
        provision: "Costituzione, articoli 59, 74, 94 e 96",
      },
      ru: {
        name: "Законопроект в парламенте",
        whoMaySign:
          "Внести законопроект может правительство или не менее 15 депутатов вместе. У самих граждан такого права нет.",
        outcome:
          "Принятый закон идёт в Совет стражей, который в течение 10 дней проверяет его на соответствие исламским критериям и Конституции и может вернуть. Для референдума нужно согласие двух третей парламента.",
        provision: "Конституция, статьи 59, 74, 94 и 96",
      },
      zh: {
        name: "议会中的法案",
        whoMaySign: "政府或至少15名议员联合可提出法案。公民本身没有这项权利。",
        outcome:
          "通过的法律送交宪法监护委员会，该委员会在10天内按伊斯兰标准和宪法审查，并可退回。举行全民公决须经议会三分之二同意。",
        provision: "《宪法》第59、74、94和96条",
      },
      ja: {
        name: "議会での法案",
        whoMaySign:
          "政府、または15人以上の議員が共同で法案を提出できます。市民自身にこの権利はありません。",
        outcome:
          "可決された法律は監督者評議会に送られ、10日以内にイスラムの基準と憲法に照らして審査され、差し戻されることがあります。国民投票には議会の3分の2の承認が必要です。",
        provision: "憲法 第59条、第74条、第94条、第96条",
      },
      ko: {
        name: "의회의 법안",
        whoMaySign:
          "정부 또는 15명 이상의 의원이 함께 법안을 낼 수 있습니다. 시민에게는 이 권리가 없습니다.",
        outcome:
          "통과된 법은 헌법수호위원회로 가며, 위원회는 10일 안에 이슬람 기준과 헌법에 비추어 심사하고 돌려보낼 수 있습니다. 국민투표에는 의회 3분의 2의 승인이 필요합니다.",
        provision: "헌법 제59조, 제74조, 제94조, 제96조",
      },
    },
  },
  {
    key: "ps-court",
    authority: "ps",
    name: "Take a decision of the authorities to court",
    appliesTo: ["ordinance", "other"],
    venue: "authorities",
    openTo: "person_concerned",
    whoMaySign: "every Palestinian whose rights are affected",
    signatures: null,
    window: null,
    outcome:
      "The right to go to court is guaranteed, and no law may put an administrative decision beyond a court's review. The procedure is set by law.",
    source: {
      title: "English text at constituteproject.org",
      provision: "Amended Basic Law, Article 30",
      url: "https://www.constituteproject.org/constitution/Palestine_2005",
      readOn,
    },
    text: {
      de: {
        name: "Einen Entscheid der Behörden vor Gericht bringen",
        whoMaySign: "alle Palästinenserinnen und Palästinenser, deren Rechte betroffen sind",
        outcome:
          "Das Recht, ein Gericht anzurufen, ist garantiert, und kein Gesetz darf einen Verwaltungsentscheid der gerichtlichen Prüfung entziehen. Das Verfahren regelt ein Gesetz.",
        provision: "Geändertes Grundgesetz, Artikel 30",
      },
      fr: {
        name: "Porter une décision des autorités devant un tribunal",
        whoMaySign: "tout Palestinien dont les droits sont touchés",
        outcome:
          "Le droit de saisir un tribunal est garanti, et aucune loi ne peut soustraire une décision administrative au contrôle d'un juge. La procédure est fixée par la loi.",
        provision: "Loi fondamentale modifiée, article 30",
      },
      it: {
        name: "Portare in tribunale una decisione delle autorità",
        whoMaySign: "ogni palestinese i cui diritti sono toccati",
        outcome:
          "Il diritto di rivolgersi a un tribunale è garantito, e nessuna legge può sottrarre una decisione amministrativa al controllo di un giudice. La procedura è fissata dalla legge.",
        provision: "Legge fondamentale modificata, articolo 30",
      },
      ru: {
        name: "Обжаловать решение властей в суде",
        whoMaySign: "каждый палестинец, чьи права затронуты",
        outcome:
          "Право обратиться в суд гарантировано, и ни один закон не может вывести решение властей из-под судебной проверки. Порядок устанавливает закон.",
        provision: "Основной закон с поправками, статья 30",
      },
      zh: {
        name: "就当局的决定向法院起诉",
        whoMaySign: "权利受到影响的每一位巴勒斯坦人",
        outcome: "诉诸法院的权利受到保障，任何法律都不得使行政决定免于司法审查。程序由法律规定。",
        provision: "《基本法》修正本第30条",
      },
      ja: {
        name: "当局の決定を裁判所に訴える",
        whoMaySign: "権利に影響を受けるすべてのパレスチナ人",
        outcome:
          "裁判所に訴える権利は保障され、どの法律も行政の決定を裁判所の審査から外すことはできません。手続きは法律で定められています。",
        provision: "改正基本法 第30条",
      },
      ko: {
        name: "당국의 결정을 법원에 제소하기",
        whoMaySign: "권리에 영향을 받는 모든 팔레스타인 사람",
        outcome:
          "법원에 갈 권리는 보장되며, 어떤 법도 행정 결정을 법원의 심사에서 제외할 수 없습니다. 절차는 법률로 정합니다.",
        provision: "개정 기본법 제30조",
      },
    },
  },
  {
    key: "ps-law",
    authority: "ps",
    name: "A law by the Legislative Council, or a decree of the President",
    appliesTo: ["statute", "other"],
    venue: "legislature",
    openTo: "members",
    whoMaySign:
      "Members of the Legislative Council and the Council of Ministers may propose laws. Citizens do not hold the right themselves.",
    signatures: null,
    window: null,
    outcome:
      "While the Legislative Council is not in session, the President may issue decrees with the force of law in cases that cannot wait. The Council's work has been suspended since 2007, according to Wikipedia. Changing the Basic Law takes two thirds of its members.",
    source: {
      title: "English text at constituteproject.org",
      provision: "Amended Basic Law, Articles 43, 56, 70 and 120",
      url: "https://www.constituteproject.org/constitution/Palestine_2005",
      readOn,
    },
    text: {
      de: {
        name: "Ein Gesetz des Legislativrats oder ein Dekret des Präsidenten",
        whoMaySign:
          "Mitglieder des Legislativrats und der Ministerrat können Gesetze vorschlagen. Bürgerinnen und Bürger haben dieses Recht nicht selbst.",
        outcome:
          "Tagt der Legislativrat nicht, kann der Präsident in dringenden Fällen Dekrete mit Gesetzeskraft erlassen. Die Arbeit des Rats ruht laut Wikipedia seit 2007. Das Grundgesetz ändern können nur zwei Drittel seiner Mitglieder.",
        provision: "Geändertes Grundgesetz, Artikel 43, 56, 70 und 120",
      },
      fr: {
        name: "Une loi du Conseil législatif ou un décret du Président",
        whoMaySign:
          "Les membres du Conseil législatif et le Conseil des ministres peuvent proposer des lois. Les citoyens n'ont pas eux-mêmes ce droit.",
        outcome:
          "Quand le Conseil législatif ne siège pas, le Président peut prendre des décrets ayant force de loi dans les cas urgents. Selon Wikipédia, le travail du Conseil est suspendu depuis 2007. Modifier la Loi fondamentale exige les deux tiers de ses membres.",
        provision: "Loi fondamentale modifiée, articles 43, 56, 70 et 120",
      },
      it: {
        name: "Una legge del Consiglio legislativo o un decreto del Presidente",
        whoMaySign:
          "I membri del Consiglio legislativo e il Consiglio dei ministri possono proporre leggi. I cittadini non hanno essi stessi questo diritto.",
        outcome:
          "Quando il Consiglio legislativo non è in sessione, nei casi urgenti il Presidente può emanare decreti con forza di legge. Secondo Wikipedia, i lavori del Consiglio sono sospesi dal 2007. Per cambiare la Legge fondamentale servono due terzi dei suoi membri.",
        provision: "Legge fondamentale modificata, articoli 43, 56, 70 e 120",
      },
      ru: {
        name: "Закон Законодательного совета или указ президента",
        whoMaySign:
          "Предлагать законы могут члены Законодательного совета и Совет министров. У самих граждан такого права нет.",
        outcome:
          "Пока Законодательный совет не заседает, президент в неотложных случаях может издавать указы, имеющие силу закона. По данным Википедии, работа Совета приостановлена с 2007 года. Чтобы изменить Основной закон, нужны две трети его членов.",
        provision: "Основной закон с поправками, статьи 43, 56, 70 и 120",
      },
      zh: {
        name: "立法委员会的法律或总统的法令",
        whoMaySign: "立法委员会成员和部长会议可以提出法律。公民本身没有这项权利。",
        outcome:
          "立法委员会休会期间，总统可在紧急情况下颁布具有法律效力的法令。据维基百科，该委员会的工作自2007年起中止。修改《基本法》须经其三分之二成员同意。",
        provision: "《基本法》修正本第43、56、70和120条",
      },
      ja: {
        name: "立法評議会の法律、または大統領令",
        whoMaySign:
          "立法評議会の議員と閣僚会議が法律を提案できます。市民自身にこの権利はありません。",
        outcome:
          "立法評議会が開かれていない間、大統領は緊急の場合に法律の効力を持つ命令を出せます。ウィキペディアによると、評議会の活動は2007年から停止しています。基本法の改正には議員の3分の2が必要です。",
        provision: "改正基本法 第43条、第56条、第70条、第120条",
      },
      ko: {
        name: "입법평의회의 법률 또는 대통령령",
        whoMaySign:
          "입법평의회 의원과 각료회의가 법률을 제안할 수 있습니다. 시민에게는 이 권리가 없습니다.",
        outcome:
          "입법평의회가 열리지 않는 동안 대통령은 긴급한 경우 법률의 효력을 가진 명령을 낼 수 있습니다. 위키백과에 따르면 평의회의 활동은 2007년부터 중단되었습니다. 기본법을 바꾸려면 의원 3분의 2가 필요합니다.",
        provision: "개정 기본법 제43조, 제56조, 제70조, 제120조",
      },
    },
  },
];
