/**
 * How a person in Saudi Arabia reaches those who make its law: the public
 * consultation on every draft about the economy and development (Istitlaa, read
 * in its own words), the open councils (Basic Law, Article 43), and the Shura
 * Council, which may propose one. The Basic Law and the Shura Council Law: read in the English text at constituteproject.org, which does
 * not say whether later amendments are in it.
 */
import type { OfficialRoute } from "./route-types";

const URL = "https://www.constituteproject.org/constitution/Saudi_Arabia_2013";
const readOn = "2026-12-24";
const ISTITLAA = "https://istitlaa.scbc.gov.sa/en";

export const SAUDI_ROUTES: readonly OfficialRoute[] = [
  {
    key: "sa-istitlaa",
    authority: "sa",
    name: "Comment on a draft law on Istitlaa",
    appliesTo: ["statute", "ordinance", "other"],
    venue: "authorities",
    openTo: "everyone",
    whoMaySign: "everyone: individuals, companies and government bodies",
    signatures: null,
    cannotChange:
      "Only drafts a government body has published. It must publish every draft on the economy and development, and may publish others.",
    window: null,
    outcome:
      "A draft is open for at least 30 days. The government body then studies the comments and publishes a summary of the most important ones. You can also comment as a guest, without your name being shown.",
    source: {
      title: "Istitlaa, Saudi Arabia's public consultation platform",
      provision:
        "Frequently asked questions; Cabinet Resolutions No. 713 (2017) and No. 476 (2020)",
      url: `${ISTITLAA}/FAQs/Pages/default.aspx`,
      readOn: "2026-12-26",
    },
    online: { name: "Istitlaa", url: `${ISTITLAA}/Pages/projects.aspx` },
    text: {
      de: {
        name: "Eine Stellungnahme zu einem Entwurf auf Istitlaa",
        whoMaySign: "allen, Einzelpersonen, Unternehmen und Behörden",
        cannotChange:
          "Nur Entwürfe, die eine Behörde veröffentlicht hat. Zu Wirtschaft und Entwicklung muss sie jeden Entwurf veröffentlichen, zu anderen Themen kann sie es.",
        outcome:
          "Ein Entwurf ist mindestens 30 Tage offen. Danach prüft die Behörde die Stellungnahmen und veröffentlicht eine Zusammenfassung der wichtigsten. Stellungnahmen sind auch als Gast möglich, ohne dass ein Name erscheint.",
        sourceTitle: "Istitlaa, Saudi-Arabiens Plattform für öffentliche Konsultationen",
        provision: "Häufige Fragen; Beschlüsse des Ministerrats Nr. 713 (2017) und Nr. 476 (2020)",
      },
      fr: {
        name: "Un avis sur un projet de texte, sur Istitlaa",
        whoMaySign: "toute personne, entreprise ou administration",
        cannotChange:
          "Seulement les projets qu'une administration a publiés. Pour l'économie et le développement, elle doit les publier tous ; pour les autres sujets, elle le peut.",
        outcome:
          "Un projet reste ouvert au moins 30 jours. L'administration étudie ensuite les avis et publie un résumé des plus importants. On peut aussi écrire en tant que visiteur, sans que le nom apparaisse.",
        sourceTitle: "Istitlaa, la plateforme saoudienne de consultation publique",
        provision:
          "Questions fréquentes ; décisions du Conseil des ministres n° 713 (2017) et n° 476 (2020)",
      },
      it: {
        name: "Un parere su un progetto di legge, su Istitlaa",
        whoMaySign: "ogni persona, impresa o ente pubblico",
        cannotChange:
          "Solo i progetti che un ente ha pubblicato. Per l'economia e lo sviluppo deve pubblicarli tutti; per gli altri temi può farlo.",
        outcome:
          "Un progetto resta aperto almeno 30 giorni. Poi l'ente esamina i pareri e pubblica un riassunto dei più importanti. Si può scrivere anche come visitatore, senza che appaia il nome.",
        sourceTitle: "Istitlaa, la piattaforma saudita di consultazione pubblica",
        provision:
          "Domande frequenti; delibere del Consiglio dei ministri n. 713 (2017) e n. 476 (2020)",
      },
      ru: {
        name: "Отзыв на проект закона на платформе Istitlaa",
        whoMaySign: "все: частные лица, компании и ведомства",
        cannotChange:
          "Только проекты, которые опубликовало ведомство. По экономике и развитию оно обязано публиковать все проекты, по другим темам может.",
        outcome:
          "Проект открыт не менее 30 дней. Затем ведомство изучает отзывы и публикует сводку главных. Можно писать и как гость, тогда имя не показывается.",
        sourceTitle: "Istitlaa, саудовская платформа общественных консультаций",
        provision: "Частые вопросы; решения Совета министров № 713 (2017) и № 476 (2020)",
      },
      zh: {
        name: "在 Istitlaa 平台上对法律草案提出意见",
        whoMaySign: "所有人，包括个人、企业和政府机构",
        cannotChange:
          "只限政府机构已公布的草案。涉及经济和发展的草案必须全部公布，其他事项可自行决定是否公布。",
        outcome:
          "草案至少开放30天。之后政府机构研究所收到的意见，并公布主要意见的摘要。也可以以访客身份留言，不显示姓名。",
        sourceTitle: "Istitlaa，沙特阿拉伯公众咨询平台",
        provision: "常见问题；内阁第713号（2017年）和第476号（2020年）决议",
      },
      ja: {
        name: "Istitlaa で法案に意見を出す",
        whoMaySign: "個人、企業、行政機関を問わずすべての人",
        cannotChange:
          "行政機関が公開した案に限られます。経済と開発に関する案はすべて公開する義務があり、ほかの分野は任意です。",
        outcome:
          "案は少なくとも30日間公開されます。その後、行政機関が意見を検討し、主な意見の要約を公表します。名前を表示せずにゲストとして書くこともできます。",
        sourceTitle: "Istitlaa、サウジアラビアの意見公募プラットフォーム",
        provision: "よくある質問、閣議決定 第713号（2017年）と第476号（2020年）",
      },
      ko: {
        name: "Istitlaa에서 법안에 의견 내기",
        whoMaySign: "개인, 기업, 정부 기관 누구나",
        cannotChange:
          "정부 기관이 공개한 안에만 해당합니다. 경제와 개발에 관한 안은 모두 공개해야 하며, 다른 분야는 공개할 수 있습니다.",
        outcome:
          "안은 최소 30일 동안 열려 있습니다. 그 뒤 기관이 의견을 검토하고 주요 의견의 요약을 공개합니다. 이름을 표시하지 않고 손님으로 쓸 수도 있습니다.",
        sourceTitle: "Istitlaa, 사우디아라비아의 공공 의견 수렴 플랫폼",
        provision: "자주 묻는 질문, 내각 결의 제713호(2017년)와 제476호(2020년)",
      },
    },
  },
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
  {
    key: "sa-local-special-zone",
    authority: "sa",
    name: "Found a special economic zone",
    appliesTo: ["statute", "ordinance", "other"],
    venue: "authorities",
    openTo: "everyone",
    local: true,
    whoMaySign: "anyone with a plan for one",
    signatures: null,
    alsoRequired: [
      "a business case in three phases: feasibility, rationale and readiness",
      "a relevant government body as sponsor, when the applicant is private",
      "a credible plan for the money, and confirmed rights to the land",
    ],
    window: null,
    outcome:
      "It starts with a talk with the Economic Cities and Special Zones Authority and a letter of intent. The Authority reviews each phase and makes a recommendation. The Council of Ministers gives the final approval by resolution; the zone then needs its licence.",
    source: {
      title: "Economic Cities and Special Zones Authority (ECZA)",
      provision: "How to establish a special economic zone",
      url: "https://ecza.gov.sa/en/special-economic-zones/how-to-establish",
      readOn: "2026-12-26",
    },
    text: {
      de: {
        name: "Eine Sonderwirtschaftszone gründen",
        whoMaySign: "allen mit einem Vorhaben dafür",
        alsoRequired: [
          "ein Geschäftsplan in drei Phasen: Machbarkeit, Begründung und Bereitschaft",
          "eine zuständige Behörde als Trägerin, wenn eine private Stelle den Antrag stellt",
          "ein glaubwürdiger Finanzierungsplan und gesicherte Rechte am Land",
        ],
        outcome:
          "Am Anfang steht ein Gespräch mit der Behörde für Wirtschaftsstädte und Sonderzonen und eine Absichtserklärung. Die Behörde prüft jede Phase und gibt eine Empfehlung ab. Den letzten Entscheid trifft der Ministerrat mit einem Beschluss; danach braucht die Zone eine Lizenz.",
        sourceTitle: "Behörde für Wirtschaftsstädte und Sonderzonen (ECZA)",
        provision: "Gründung einer Sonderwirtschaftszone",
      },
      fr: {
        name: "Fonder une zone économique spéciale",
        whoMaySign: "toute personne ayant un projet de zone",
        alsoRequired: [
          "un dossier en trois phases : faisabilité, justification et préparation",
          "le parrainage d'une administration compétente si le demandeur est privé",
          "un plan de financement crédible et des droits assurés sur le terrain",
        ],
        outcome:
          "On commence par un échange avec l'Autorité des villes économiques et des zones spéciales et une lettre d'intention. L'Autorité examine chaque phase et fait une recommandation. Le Conseil des ministres décide par une résolution ; la zone doit ensuite obtenir sa licence.",
        sourceTitle: "Autorité des villes économiques et des zones spéciales (ECZA)",
        provision: "Créer une zone économique spéciale",
      },
      it: {
        name: "Fondare una zona economica speciale",
        whoMaySign: "chiunque abbia un progetto di zona",
        alsoRequired: [
          "un piano in tre fasi: fattibilità, motivazione e preparazione",
          "il sostegno di un ente pubblico competente se il richiedente è privato",
          "un piano di finanziamento credibile e diritti sicuri sul terreno",
        ],
        outcome:
          "Si comincia con un colloquio con l'Autorità per le città economiche e le zone speciali e una lettera d'intenti. L'Autorità esamina ogni fase e formula una raccomandazione. Decide il Consiglio dei ministri con una delibera; poi la zona deve ottenere la licenza.",
        sourceTitle: "Autorità per le città economiche e le zone speciali (ECZA)",
        provision: "Come istituire una zona economica speciale",
      },
      ru: {
        name: "Основать особую экономическую зону",
        whoMaySign: "все, у кого есть проект зоны",
        alsoRequired: [
          "обоснование в три этапа: осуществимость, необходимость и готовность",
          "поддержка профильного ведомства, если заявитель частный",
          "убедительный план финансирования и подтверждённые права на землю",
        ],
        outcome:
          "Начинают с обсуждения с Управлением экономических городов и особых зон и письма о намерениях. Управление проверяет каждый этап и даёт рекомендацию. Окончательное решение принимает Совет министров постановлением, после чего зона должна получить лицензию.",
        sourceTitle: "Управление экономических городов и особых зон (ECZA)",
        provision: "Как создать особую экономическую зону",
      },
      zh: {
        name: "设立经济特区",
        whoMaySign: "任何有特区方案的人",
        alsoRequired: [
          "分三个阶段的商业论证：可行性、必要性和准备情况",
          "私营申请者须由相关政府机构支持",
          "可信的资金计划，以及已确认的土地权利",
        ],
        outcome:
          "先与经济城和特区管理局讨论，并提交意向书。管理局审查每个阶段并提出建议。最终由内阁以决议批准，之后特区须取得许可证。",
        sourceTitle: "经济城和特区管理局（ECZA）",
        provision: "如何设立经济特区",
      },
      ja: {
        name: "経済特区をつくる",
        whoMaySign: "特区の計画を持つすべての人",
        alsoRequired: [
          "実現可能性、必要性、準備状況の三段階の事業計画",
          "民間の申請者の場合は、関係する政府機関の後ろ盾",
          "信頼できる資金計画と、確保された土地の権利",
        ],
        outcome:
          "まず経済都市・特区庁と話し合い、意向書を提出します。同庁が各段階を審査して勧告を出します。最終的な承認は閣議決定によって行われ、その後、特区は免許を取得する必要があります。",
        sourceTitle: "経済都市・特区庁（ECZA）",
        provision: "経済特区の設立方法",
      },
      ko: {
        name: "경제특구 세우기",
        whoMaySign: "특구 계획이 있는 누구나",
        alsoRequired: [
          "타당성, 필요성, 준비 상태의 세 단계 사업 계획",
          "민간 신청자의 경우 관련 정부 기관의 후원",
          "믿을 만한 자금 계획과 확보된 토지 권리",
        ],
        outcome:
          "먼저 경제도시·특구청과 논의하고 의향서를 냅니다. 특구청이 각 단계를 심사하고 권고안을 냅니다. 최종 승인은 내각 결의로 이루어지며, 그 뒤 특구는 허가를 받아야 합니다.",
        sourceTitle: "경제도시·특구청(ECZA)",
        provision: "경제특구 설립 방법",
      },
    },
  },
];
