import type { ModelText } from "./types";

/**
 * A short template that proves the format: ten articles, ten marked
 * choices, a commentary on each article. The wording is this site's own,
 * written for it with an AI model; it copies no published model law, and no
 * lawyer has read it. The commentary says what each choice decides and what to
 * check when enacting; it states nothing about any place or about what such a
 * rule has done anywhere.
 */
export const TRIAL_PERMITS: ModelText = {
  ref: "trial-permits",
  authority: "models",
  kind: "statute",
  lang: "en",
  title: "Trial permits for new services",
  summary: {
    en: "A provider may offer a new service to a limited number of people for a limited time, so that a rule can be tested before it is changed.",
    de: "Ein Anbieter darf eine neue Dienstleistung für begrenzte Zeit einer begrenzten Zahl von Personen anbieten, damit eine Regel erprobt werden kann, bevor sie geändert wird.",
    fr: "Un prestataire peut proposer un nouveau service à un nombre limité de personnes pendant une durée limitée, afin qu’une règle puisse être mise à l’essai avant d’être modifiée.",
    it: "Un fornitore può offrire un nuovo servizio a un numero limitato di persone per un tempo limitato, così che una regola possa essere messa alla prova prima di essere cambiata.",
    ru: "Поставщик может предлагать новую услугу ограниченному числу людей в течение ограниченного срока, чтобы правило можно было испытать до его изменения.",
    zh: "提供者可以在有限的时间内向有限数量的人提供一项新服务，以便在修改规则之前先行试验。",
    ja: "提供者は、限られた期間、限られた人数に新しいサービスを提供できます。規則を改める前に試すためです。",
    ko: "제공자는 정해진 기간 동안 정해진 수의 사람에게 새로운 서비스를 제공할 수 있습니다. 규칙을 바꾸기 전에 시험해 보기 위해서입니다.",
  },
  author: {
    en: "Written for this site with an AI model, on 31 December 2026. It copies no published model law.",
    de: "Für diese Website mit einem KI-Modell geschrieben, am 31. Dezember 2026. Kein veröffentlichtes Mustergesetz wurde übernommen.",
    fr: "Rédigé pour ce site avec un modèle d’IA, le 31 décembre 2026. Il ne reprend aucune loi type publiée.",
    it: "Scritto per questo sito con un modello di IA, il 31 dicembre 2026. Non riprende alcuna legge modello pubblicata.",
    ru: "Написан для этого сайта с помощью модели ИИ 31 декабря 2026 года. Не повторяет ни одного опубликованного типового закона.",
    zh: "由一个人工智能模型为本网站撰写，日期为 2026 年 12 月 31 日。未照搬任何已公布的示范法。",
    ja: "2026年12月31日、このサイトのためにAIモデルを使って書かれました。公表されているモデル法を写したものではありません。",
    ko: "2026년 12월 31일, 이 사이트를 위해 AI 모델로 작성했습니다. 공표된 어떤 모델법도 베끼지 않았습니다.",
  },
  funding: {
    en: "Nobody paid for it, and no company or interest group asked for it.",
    de: "Niemand hat dafür bezahlt, und kein Unternehmen und kein Interessenverband hat es bestellt.",
    fr: "Personne ne l’a financé, et aucune entreprise ni aucun groupe d’intérêts ne l’a demandé.",
    it: "Nessuno lo ha finanziato e nessuna impresa o gruppo d’interesse lo ha richiesto.",
    ru: "Его никто не оплачивал, и ни одна компания или группа интересов его не заказывала.",
    zh: "无人为其付费，也没有任何公司或利益团体要求撰写。",
    ja: "誰も費用を出しておらず、企業や利益団体の依頼によるものでもありません。",
    ko: "누구도 비용을 내지 않았고, 어떤 기업이나 이익 단체도 요청하지 않았습니다.",
  },
  review: {
    en: "No lawyer has read it. Have it read before it goes anywhere official.",
    de: "Keine Juristin und kein Jurist hat es gelesen. Lassen Sie es lesen, bevor es an eine offizielle Stelle geht.",
    fr: "Aucun juriste ne l’a relu. Faites-le relire avant de l’adresser à une instance officielle.",
    it: "Nessun giurista lo ha letto. Lo faccia leggere prima di presentarlo a un organo ufficiale.",
    ru: "Ни один юрист его не читал. Дайте его прочитать, прежде чем направлять в официальный орган.",
    zh: "尚无律师审阅。在提交给任何官方机构之前，请先请人审阅。",
    ja: "法律家はまだ読んでいません。公的な機関に出す前に、読んでもらってください。",
    ko: "법률가가 읽은 적이 없습니다. 공식 기관에 내기 전에 검토를 받으십시오.",
  },
  written: "2026-12-31",
  licenceSpdx: "CC0-1.0",
  provisions: [
    {
      path: "art_1",
      heading: "Art. 1 Purpose",
      text: "This act lets a provider offer a new service to a limited number of users for a limited time under a trial permit, so that the rules the service would otherwise fall under can be tested before they are changed or confirmed.",
      commentary: {
        policy:
          "The act does not decide whether a new service is allowed for good. It decides that the question may be tested, in the open and within limits, before the legislature answers it.",
        enactment:
          "Check whether the place's constitution lets a law allow an authority to set other laws aside for one provider. Where it does not, the provisions that may be set aside have to be listed in this act itself.",
      },
    },
    {
      path: "art_2",
      heading: "Art. 2 Definitions",
      text: 'In this act:\n(a) "new service" means a service that existing law does not provide for, or provides for in a way that prevents it from being offered at all;\n(b) "provider" means a person or a company that applies for or holds a trial permit;\n(c) "the permit authority" means [[Who grants permits: the Government | the ministry the Government names by ordinance | an independent supervisory body set up by this act]].',
      commentary: {
        policy:
          "Who grants permits decides how far the decision stands from the people who make policy. A body of its own is further from them and has to be built, staffed and paid for.",
        enactment:
          "Name a body the place has. The third option needs more articles than this template holds: how the body is appointed, who pays for it and to whom it answers.",
      },
    },
    {
      path: "art_3",
      heading: "Art. 3 Trial permit",
      text: "1. The permit authority may grant a trial permit to a provider on application.\n2. A trial permit names the service, the provisions of other acts that do not apply to it during the trial, the conditions under which it is offered, and the day it ends.\n3. A trial permit may not set aside [[What a permit can never set aside: criminal law, the protection of personal data or the rules against money laundering | criminal law]].",
      commentary: {
        policy:
          "Paragraph 3 is the floor under every trial. A longer list protects more and leaves less that can be tested.",
        enactment:
          "Write the list with the names the place's own acts have. Add whatever the place is bound to by a treaty or by a union it belongs to: a permit cannot set that aside in any case, and saying so here spares a provider the surprise.",
      },
    },
    {
      path: "art_4",
      heading: "Art. 4 Limits",
      text: "1. A trial permit is granted for at most [[Longest trial, in months: 12 | 24 | 36]] months and may be renewed once for the same time.\n2. The service may be offered to at most [[Most users at one time]] users at a time.\n3. A user may hold at most [[Most one user may hold with the provider, with the currency]] with the provider at any time.",
      commentary: {
        policy:
          "The limits are what makes a trial a trial. They decide how much can go wrong before anybody has to decide anything.",
        enactment:
          "Fill in numbers the permit authority can check with the staff it has. A limit nobody can check is not a limit.",
      },
    },
    {
      path: "art_5",
      heading: "Art. 5 Users",
      text: "1. Before a user takes up the service, the provider tells them in plain words that the service runs under a trial permit, which rules do not apply to it, and what they can lose.\n2. The provider answers for damage a user suffers through the service as it would without the permit.",
      commentary: {
        policy:
          "A permit changes what the state asks of the provider. Paragraph 2 says it changes nothing about what the provider owes the people it serves.",
        enactment:
          "Check that the place's law of liability reaches a provider seated elsewhere, and say in the permit where a user can bring a claim.",
      },
    },
    {
      path: "art_6",
      heading: "Art. 6 Decision",
      text: "1. The permit authority decides on a complete application within [[Days to decide: 30 | 60 | 90]] days and gives its reasons for a refusal.\n2. [[When no decision comes in time: If no decision is given in that time, the application counts as refused and the refusal may be appealed | If no decision is given in that time, the permit counts as granted on the conditions applied for]].",
      commentary: {
        policy:
          "Paragraph 2 decides who carries the cost of a slow office: the provider, who may appeal, or the public, who get a service nobody examined.",
        enactment:
          "Say in the place's own terms which court or body hears the appeal. Where the place has no such way of appeal, the first option gives the provider nothing.",
      },
    },
    {
      path: "art_7",
      heading: "Art. 7 Reports",
      text: "1. The holder of a permit reports to the permit authority every [[Months between reports: 3 | 6]] months how many users it has, how many complaints it received and what users lost.\n2. The permit authority publishes every permit, its conditions and the figures of every report.",
      commentary: {
        policy:
          "Publication is what lets anybody other than the authority and the provider judge the trial.",
        enactment:
          "Name where it is published: the place's gazette, or a page the authority keeps.",
      },
    },
    {
      path: "art_8",
      heading: "Art. 8 Withdrawal",
      text: "The permit authority withdraws a permit when its conditions are broken or users are harmed, after hearing the provider. In urgent cases it may suspend the permit at once.",
      commentary: {
        policy: "A permit that cannot be ended quickly turns a trial into a right.",
        enactment:
          "Check that the place's rules of administrative procedure allow a suspension before a hearing, and for how long.",
      },
    },
    {
      path: "art_9",
      heading: "Art. 9 Review of the rules",
      text: "Within six months after a trial ends, the permit authority reports to [[The body that makes the law]] whether the rules that were set aside should be changed, kept or repealed, with the trial's figures.",
      commentary: {
        policy:
          "This article is the point of the act: a trial ends in a decision about the rule, taken by the body that makes the law.",
        enactment: "Name the place's legislature as its constitution names it.",
      },
    },
    {
      path: "art_10",
      heading: "Art. 10 Entry into force",
      text: "This act enters into force on [[Day it enters into force]].",
    },
  ],
};
