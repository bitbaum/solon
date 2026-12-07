/**
 * Official routes to change the law in the countries beyond the ones read by
 * hand in ./routes.ts, and the routes by which a part of a country (a state,
 * region, island or commune) obtains more say over its own affairs, each in the
 * terms of the country's own text. Researched 2026-12-01 from the pages each
 * route cites (the official publisher where it answered; constituteproject.org's
 * English translation otherwise, said in the source title), with the
 * provision's words in `quote`. Where an English quote is Solon's own
 * translation of the original, the original stands beside it.
 *
 * Generated from the research notes by a script kept outside the repository;
 * edit here, the file is the record. Owner, 2026-12-01: "Doing the legit things
 * the legit way. Helping people organize and support each other and govern
 * together." A local route is how a place gains powers under its country's
 * law, never a way out of it.
 *
 * The English fields here are the record; the other languages live in
 * ./routes-world-text/<locale>.ts, by route key and by an example's place and
 * year, and are joined onto `text` below.
 */
import type { LocalSayText, OfficialRoute, RouteText } from "./route-types";
import * as de from "./routes-world-text/de";
import * as fr from "./routes-world-text/fr";
import * as it from "./routes-world-text/it";
import * as ja from "./routes-world-text/ja";
import * as ko from "./routes-world-text/ko";
import * as ru from "./routes-world-text/ru";
import * as zh from "./routes-world-text/zh";

/** Each other language's words, by route key and by example. */
const TEXT = { de, fr, it, ru, zh, ja, ko } as const;
type OtherLocale = keyof typeof TEXT;

/** A place that has taken a local-say route: when, what changed, where it is written. */
export interface LocalSayExample {
  /** Key in LAW_AUTHORITIES of the country. */
  country: string;
  place: string;
  year: number;
  what: string;
  url: string;
  /** The route it took, when it is one of these. */
  route?: string;
  /** Its place and what changed in other languages; English is the fallback. */
  text?: Partial<Record<OtherLocale, LocalSayText>>;
}

/** The text of one thing in every language that has it. */
function inLanguages<T>(
  pick: (words: (typeof TEXT)[OtherLocale]) => T | undefined,
): Partial<Record<OtherLocale, T>> {
  const out: Partial<Record<OtherLocale, T>> = {};
  for (const locale of Object.keys(TEXT) as OtherLocale[]) {
    const found = pick(TEXT[locale]);
    if (found) out[locale] = found;
  }
  return out;
}

const ROUTES_IN_ENGLISH: readonly OfficialRoute[] = [
  {
    key: "kp-bill",
    authority: "kp",
    name: "Items (bills) submitted to the Supreme People's Assembly",
    appliesTo: ["statute"],
    venue: "legislature",
    openTo: "members",
    whoMaySign:
      "The Chairman of the State Affairs Commission, the State Affairs Commission, the Presidium of the Supreme People's Assembly, the Cabinet and the Committees of the Supreme People's Assembly; deputies may also present items. Citizens do not hold the right themselves.",
    signatures: null,
    window: null,
    outcome:
      "Laws, ordinances and decisions of the Supreme People's Assembly are adopted when more than half of the deputies attending signify approval by a show of hands (Art. 97). Between sessions the Presidium deliberates and adopts new draft bills and obtains the approval of the next session for major laws (Art. 116).",
    source: {
      title:
        "Socialist Constitution of the DPRK, 1972 (rev. 2016), English translation by constituteproject.org; the text there is marked 'Subsequently amended' and the later amended text could not be opened (naenara.com.kp answered 503)",
      provision: "Art. 95; Art. 97; Art. 116",
      url: "https://www.constituteproject.org/constitution/Peoples_Republic_of_Korea_2016?lang=en",
      readOn: "2026-12-01",
    },
    quote: {
      text: "Items to be considered at the Supreme People's Assembly are submitted by the Chairman of the State Affairs Commission, the State Affairs Commission, the Presidium of the Supreme People's Assembly, the Cabinet and the Committees of the Supreme People's Assembly of the Democratic People's Republic of Korea. Items can also be presented by deputies.",
    },
  },
  {
    key: "kp-constitution-amendment",
    authority: "kp",
    name: "Amendment of the Constitution by the Supreme People's Assembly",
    appliesTo: ["constitution"],
    venue: "legislature",
    openTo: "members",
    whoMaySign:
      "Deputies of the Supreme People's Assembly vote; who may propose an amendment is not stated separately in this source beyond the general rule on items submitted to the Assembly (Art. 95). No referendum is provided. Citizens do not hold the right themselves.",
    signatures: null,
    window: null,
    outcome:
      "The Constitution is amended or supplemented with the approval of more than two-thirds of the total number of deputies to the Supreme People's Assembly.",
    source: {
      title:
        "Socialist Constitution of the DPRK, 1972 (rev. 2016), English translation by constituteproject.org (marked 'Subsequently amended')",
      provision: "Art. 91; Art. 97",
      url: "https://www.constituteproject.org/constitution/Peoples_Republic_of_Korea_2016?lang=en",
      readOn: "2026-12-01",
    },
    quote: {
      text: "The Supreme People's Assembly has the authority to: amend or supplement the Constitution; adopt, amend or supplement laws; ... The Constitution is amended or supplemented with the approval of more than two-thirds of the total number of deputies to the Supreme People's Assembly.",
    },
  },
  {
    key: "kp-complaints-petitions",
    authority: "kp",
    name: "Complaints and petitions",
    appliesTo: ["statute", "ordinance", "other"],
    venue: "authorities",
    openTo: "everyone",
    whoMaySign: "Citizens",
    signatures: null,
    window: null,
    outcome:
      "The State shall investigate and deal with complaints and petitions impartially as stipulated by law. The organ, procedure and time limit are not stated in this source.",
    source: {
      title:
        "Socialist Constitution of the DPRK, 1972 (rev. 2016), English translation by constituteproject.org (marked 'Subsequently amended')",
      provision: "Art. 69",
      url: "https://www.constituteproject.org/constitution/Peoples_Republic_of_Korea_2016?lang=en",
      readOn: "2026-12-01",
    },
    quote: {
      text: "Citizens are entitled to submit complaints and petitions. The State shall investigate and deal with complaints and petitions impartially as stipulated by law.",
    },
  },
  {
    key: "cn-bill-npc",
    authority: "cn",
    name: "Bill to the National People's Congress",
    appliesTo: ["statute"],
    venue: "legislature",
    openTo: "members",
    whoMaySign: "NPC deputies jointly (or one delegation)",
    alsoBy:
      "the NPC Presidium, the NPC Standing Committee, the State Council, the Central Military Commission, the National Supervisory Commission, the Supreme People's Court, the Supreme People's Procuratorate and the NPC special committees",
    signatures: {
      count: 30,
    },
    window: null,
    outcome:
      "A bill from a delegation or 30+ deputies: the Presidium decides whether to place it on the session agenda, or first refers it to the relevant special committee for an opinion on whether to place it on the agenda. Laws are adopted by more than half of all deputies (Constitution Art. 64).",
    source: {
      title:
        "Legislation Law of the PRC (中华人民共和国立法法), as amended 13 March 2023, full text published by Xinhua on the central government portal gov.cn",
      provision: "Art. 17; Art. 18",
      url: "https://www.gov.cn/xinwen/2023-03/14/content_5746569.htm",
      readOn: "2026-12-01",
    },
    alsoRequired: ["citizens do not hold this right themselves"],
    quote: {
      text: "(Unofficial English rendering of the Chinese text read.) Art. 17: The Presidium of the NPC may submit bills to the NPC for deliberation at the session. The NPC Standing Committee, the State Council, the Central Military Commission, the National Supervisory Commission, the Supreme People's Court, the Supreme People's Procuratorate and the special committees of the NPC may submit bills to the NPC, and the Presidium decides to place them on the session agenda. Art. 18: A delegation or thirty or more deputies jointly may submit a bill to the NPC; the Presidium decides whether to place it on the agenda, or first refers it to the relevant special committee for deliberation and an opinion on whether to place it on the agenda, and then decides.",
      original:
        "第十七条 全国人民代表大会主席团可以向全国人民代表大会提出法律案，由全国人民代表大会会议审议。全国人民代表大会常务委员会、国务院、中央军事委员会、国家监察委员会、最高人民法院、最高人民检察院、全国人民代表大会各专门委员会，可以向全国人民代表大会提出法律案，由主席团决定列入会议议程。第十八条 一个代表团或者三十名以上的代表联名，可以向全国人民代表大会提出法律案，由主席团决定是否列入会议议程，或者先交有关的专门委员会审议、提出是否列入会议议程的意见，再决定是否列入会议议程。",
    },
  },
  {
    key: "cn-bill-npcsc",
    authority: "cn",
    name: "Bill to the NPC Standing Committee",
    appliesTo: ["statute"],
    venue: "legislature",
    openTo: "members",
    whoMaySign: "members of the NPC Standing Committee jointly",
    alsoBy:
      "the Council of Chairpersons, the State Council, the Central Military Commission, the National Supervisory Commission, the Supreme People's Court, the Supreme People's Procuratorate and the NPC special committees",
    signatures: {
      count: 10,
    },
    window: null,
    outcome:
      "For a bill from 10+ members, the Council of Chairpersons decides whether to place it on the agenda (or first refers it to a special committee); if it is not placed on the agenda, this shall be reported to the Standing Committee meeting or explained to the proposers.",
    source: {
      title: "Legislation Law of the PRC (中华人民共和国立法法), as amended 13 March 2023, gov.cn",
      provision: "Art. 29; Art. 30",
      url: "https://www.gov.cn/xinwen/2023-03/14/content_5746569.htm",
      readOn: "2026-12-01",
    },
    alsoRequired: ["citizens do not hold this right themselves"],
    quote: {
      text: "(Unofficial English rendering of the Chinese text read.) Art. 29: The Council of Chairpersons may submit bills to the Standing Committee ... The State Council, the Central Military Commission, the National Supervisory Commission, the Supreme People's Court, the Supreme People's Procuratorate and the special committees of the NPC may submit bills to the Standing Committee ... Art. 30: Ten or more members of the Standing Committee jointly may submit a bill to the Standing Committee; the Council of Chairpersons decides whether to place it on the agenda ... If it is not placed on the agenda, this shall be reported to the Standing Committee meeting or explained to the proposers.",
      original:
        "第二十九条 委员长会议可以向常务委员会提出法律案，由常务委员会会议审议。国务院、中央军事委员会、国家监察委员会、最高人民法院、最高人民检察院、全国人民代表大会各专门委员会，可以向常务委员会提出法律案…… 第三十条 常务委员会组成人员十人以上联名，可以向常务委员会提出法律案，由委员长会议决定是否列入常务委员会会议议程，或者先交有关的专门委员会审议、提出是否列入会议议程的意见，再决定是否列入常务委员会会议议程。不列入常务委员会会议议程的，应当向常务委员会会议报告或者向提案人说明。",
    },
  },
  {
    key: "cn-constitution-amendment",
    authority: "cn",
    name: "Amendment of the Constitution",
    appliesTo: ["constitution"],
    venue: "legislature",
    openTo: "members",
    whoMaySign: "deputies to the National People's Congress",
    alsoBy: "the NPC Standing Committee",
    signatures: {
      percent: 20,
      of: "all deputies (more than one fifth is needed)",
    },
    alsoRequired: ["no referendum is provided", "citizens do not hold this right themselves"],
    window: null,
    outcome:
      "Adopted by a majority vote of more than two-thirds of all the deputies to the Congress.",
    source: {
      title:
        "Constitution of the PRC (1982, rev. 2018); Chinese text on gov.cn, English translation by constituteproject.org (https://www.constituteproject.org/constitution/China_2018?lang=en)",
      provision: "Art. 64",
      url: "https://www.gov.cn/guoqing/2018-03/22/content_5276318.htm",
      readOn: "2026-12-01",
    },
    quote: {
      text: "Amendments to the Constitution are to be proposed by the Standing Committee of the National People's Congress or by more than one-fifth of the deputies to the National People's Congress and adopted by a majority vote of more than two-thirds of all the deputies to the Congress.",
      original:
        "宪法的修改，由全国人民代表大会常务委员会或者五分之一以上的全国人民代表大会代表提议，并由全国人民代表大会以全体代表的三分之二以上的多数通过。",
    },
  },
  {
    key: "cn-criticism-complaint",
    authority: "cn",
    name: "Criticisms, suggestions, complaints, charges and exposures to state organs",
    appliesTo: ["statute", "ordinance", "other"],
    venue: "authorities",
    openTo: "everyone",
    whoMaySign: "Citizens of the People's Republic of China",
    signatures: null,
    window: null,
    outcome:
      "In case of complaints, charges or exposures, the state organ concerned must deal with them in a responsible manner after ascertaining the facts; no one may suppress them or retaliate. A time limit is not stated in this source.",
    source: {
      title:
        "Constitution of the PRC (1982, rev. 2018); Chinese text on gov.cn, English translation by constituteproject.org (https://www.constituteproject.org/constitution/China_2018?lang=en)",
      provision: "Art. 41",
      url: "https://www.gov.cn/guoqing/2018-03/22/content_5276318.htm",
      readOn: "2026-12-01",
    },
    cannotChange:
      "Fabrication or distortion of facts with the intention of libel or frame-up is prohibited.",
    quote: {
      text: "Citizens of the People's Republic of China have the right to criticize and make suggestions to any state organ or functionary. Citizens have the right to make to relevant state organs complaints and charges against, or exposures of, violation of the law or dereliction of duty by any state organ or functionary; but fabrication or distortion of facts with the intention of libel or frame-up is prohibited. In case of complaints, charges or exposures made by citizens, the state organ concerned must deal with them in a responsible manner after ascertaining the facts. No one may suppress such complaints, charges and exposures, or retaliate against the citizens making them.",
      original:
        "中华人民共和国公民对于任何国家机关和国家工作人员，有提出批评和建议的权利；对于任何国家机关和国家工作人员的违法失职行为，有向有关国家机关提出申诉、控告或者检举的权利，但是不得捏造或者歪曲事实进行诬告陷害。对于公民的申诉、控告或者检举，有关国家机关必须查清事实，负责处理。任何人不得压制和打击报复。",
    },
  },
  {
    key: "cn-review-suggestion",
    authority: "cn",
    name: "Written suggestion to the NPC Standing Committee to review a regulation against the Constitution or laws",
    appliesTo: ["other"],
    venue: "legislature",
    openTo: "everyone",
    whoMaySign:
      "State organs other than those listed in para. 1, social organisations, enterprises and public institutions, and citizens (para. 2: 审查建议). The State Council, CMC, National Supervisory Commission, Supreme People's Court, Supreme People's Procuratorate and provincial people's congress standing committees file a binding review request instead (para. 1: 审查要求).",
    signatures: null,
    window: null,
    outcome:
      "The Standing Committee's working bodies review it, sending it to the relevant special committee where necessary. If found in conflict, a written review opinion goes to the enacting body, which must within two months say whether it will amend or repeal; if it refuses, a proposal to annul goes to the Council of Chairpersons for the Standing Committee to decide (Art. 112). The reviewing bodies shall report the result back to the citizen or organisation that made the suggestion and may make it public (Art. 113).",
    source: {
      title: "Legislation Law of the PRC (中华人民共和国立法法), as amended 13 March 2023, gov.cn",
      provision: "Art. 110 para. 2; Art. 112; Art. 113",
      url: "https://www.gov.cn/xinwen/2023-03/14/content_5746569.htm",
      readOn: "2026-12-01",
    },
    alsoRequired: ["Submitted in writing"],
    cannotChange:
      "Covers administrative regulations, local regulations, autonomous regulations and separate regulations; national laws themselves are not listed.",
    quote: {
      text: "(Unofficial English rendering of the Chinese text read.) Art. 110 para. 2: State organs other than those provided for in the preceding paragraph, as well as social organisations, enterprises and public institutions and citizens, who consider that an administrative regulation, local regulation, autonomous regulation or separate regulation conflicts with the Constitution or laws, may submit in writing to the NPC Standing Committee a suggestion for review, which the working bodies of the Standing Committee shall review, sending it where necessary to the relevant special committee for review and opinions. Art. 113: The relevant special committees and working bodies of the Standing Committee shall, as required, give feedback on the review to the state organs, social organisations, enterprises and public institutions and citizens that submitted the review suggestion, and may make it public.",
      original:
        "第一百一十条第二款 前款规定以外的其他国家机关和社会团体、企业事业组织以及公民认为行政法规、地方性法规、自治条例和单行条例同宪法或者法律相抵触的，可以向全国人民代表大会常务委员会书面提出进行审查的建议，由常务委员会工作机构进行审查；必要时，送有关的专门委员会进行审查、提出意见。第一百一十三条 全国人民代表大会有关的专门委员会、常务委员会工作机构应当按照规定要求，将审查情况向提出审查建议的国家机关、社会团体、企业事业组织以及公民反馈，并可以向社会公开。",
    },
  },
  {
    key: "kr-bill",
    authority: "kr",
    name: "Introduce a bill (legislative initiative)",
    appliesTo: ["statute"],
    venue: "legislature",
    openTo: "members",
    whoMaySign:
      "Members of the National Assembly (a member with the concurrence of at least 10 members) or the Executive; citizens do not hold the right themselves",
    signatures: null,
    window: null,
    outcome:
      "Bill passed by the National Assembly is sent to the Executive and the President shall promulgate it within fifteen days (Constitution Art. 53(1)), unless returned for reconsideration.",
    source: {
      title:
        "Constitution of the Republic of Korea (KLRI English translation, Korea Legislation Research Institute)",
      provision: "Art. 52; National Assembly Act Art. 79(1)",
      url: "https://elaw.klri.re.kr/eng_service/lawViewContent.do?hseq=1",
      readOn: "2026-12-01",
    },
    alsoRequired: [
      "National Assembly Act Art. 79(1): a member may propose a bill only 'with the concurrence of at least 10 National Assembly members' (KLRI English, Act No. 16325 of 2019; same in the current Korean text, nepla.ai copy in force 2026-10-02: '의원은 10명 이상의 찬성으로 의안을 발의할 수 있다')",
    ],
    quote: {
      text: "Bills may be introduced by members of the National Assembly or by the Executive.",
    },
  },
  {
    key: "kr-constitution-amendment",
    authority: "kr",
    name: "Amend the Constitution (with mandatory national referendum)",
    appliesTo: ["constitution"],
    venue: "legislature",
    openTo: "members",
    whoMaySign:
      "A majority of the total members of the National Assembly, or the President; citizens do not hold the right themselves",
    signatures: null,
    window: null,
    outcome:
      'When the proposed amendments receive the referendum concurrence, "the amendments to the Constitution shall be finalized, and the President shall promulgate it without delay" (Art. 130(3)).',
    source: {
      title: "Constitution of the Republic of Korea (KLRI English translation)",
      provision: "Arts. 128-130",
      url: "https://elaw.klri.re.kr/eng_service/lawViewContent.do?hseq=1",
      readOn: "2026-12-01",
    },
    alsoRequired: [
      "Proposal put before the public by the President for twenty days or more (Art. 129)",
      "National Assembly decides within sixty days of the public announcement, by two thirds or more of the total members (Art. 130(1))",
      "National referendum not later than thirty days after passage; carried by more than one half of all votes cast by more than one half of eligible voters (Art. 130(2))",
    ],
    cannotChange:
      "Amendments extending the President's term or allowing re-election 'shall not be effective for the President in office at the time of the proposal' (Art. 128(2))",
    quote: {
      text: "Article 128 (1) A proposal to amend the Constitution shall be introduced either by a majority of the total members of the National Assembly or by the President. ... Article 129 Proposed amendments to the Constitution shall be put before the public by the President for twenty days or more. Article 130 (1) The National Assembly shall decide upon the proposed amendments within sixty days of the public announcement, and passage by the National Assembly shall require the concurrent vote of two thirds or more of the total members of the National Assembly. (2) The proposed amendments to the Constitution shall be submitted to a national referendum not later than thirty days after passage by the National Assembly, and shall be determined by more than one half of all votes cast by more than one half of voters eligible to vote in elections for members of the National Assembly.",
    },
  },
  {
    key: "kr-assembly-e-petition",
    authority: "kr",
    name: "National consent petition to the National Assembly (e-petition)",
    appliesTo: ["statute", "constitution", "ordinance"],
    venue: "legislature",
    openTo: "everyone",
    whoMaySign: "anyone (“the people”, 국민), on the National Assembly's e-petition system",
    signatures: {
      count: 50000,
    },
    window: {
      days: 30,
    },
    outcome:
      "Deemed received as a national consent petition; the Speaker refers it to the competent committee (Act Art. 124(1)), which must report within 90 days (one extension up to 60 days; Art. 125(5)); if the committee decides not to refer it to the plenary, 30 or more members may require referral within 7 days (Art. 125(8)); a petition adopted and deemed proper for the Government is transferred and the Government 'shall settle the petition ... and report without delay the result' (Art. 126).",
    source: {
      title:
        "국회청원심사규칙 (National Assembly Petition Examination Rules), copy on nepla.ai; National Assembly Act (KLRI English)",
      provision: "Rules Art. 2-2; National Assembly Act Arts. 123-126",
      url: "https://www.nepla.ai/law/%EA%B5%AD%ED%9A%8C%EC%B2%AD%EC%9B%90%EC%8B%AC%EC%82%AC%EA%B7%9C%EC%B9%99",
      readOn: "2026-12-01",
    },
    alsoRequired: [
      "Stage 1: at least 100 supporters within 30 days of registration, and the Speaker finds it not inadmissible (within 7 days) before it is made public (Rule Art. 2-2(2))",
      "Stage 2: 50,000 consents within 30 days of publication (Rule Art. 2-2(3), amended 2021-12-09)",
      "Downtime of the e-petition system is not counted in the periods (Rule Art. 2-2(4), added 2023-06-21)",
      "Not accepted if it interferes with a trial, profanes a State organ, or concerns national secrets (National Assembly Act Art. 123(4))",
      "Source note: law.go.kr did not answer from this session; the Rule's Korean text was read on nepla.ai (private legal publisher; shows 국회규칙 제239호, in force 2024-06-22). The National Assembly Act text was read on KLRI (English, 2019) and nepla.ai (Korean, in force 2026-10-02).",
    ],
    quote: {
      text: "[unofficial English rendering of the Korean text] Rules Art. 2-2(3): A petition made public under paragraph (2) is deemed received as a national consent petition if it obtains the consent of 50,000 or more persons within 30 days from the date it is made public. -- National Assembly Act Art. 123(1) (KLRI English): Any person who desires to make a petition to the National Assembly shall present a written petition along with the introduction of an assemblyman or the consent of the people in the number prescribed by the National Assembly Regulations obtained during the period prescribed by the National Assembly Regulations.",
      original:
        "② 제1항에 따른 청원서가 등록일부터 30일 이내에 100명 이상의 찬성을 받고 제3조에 따른 불수리사항이 아닌 것으로 결정된 경우 의장은 제3항에 따른 동의절차를 위하여 해당 청원서를 지체 없이 일반인에게 공개한다. ③ 제2항에 따라 공개된 청원서는 공개된 날부터 30일 이내에 5만 명 이상의 동의를 받은 경우 국민동의청원으로 접수된 것으로 본다. / 국회법 제123조 ① 국회에 청원을 하려는 자는 의원의 소개를 받거나 국회규칙으로 정하는 기간 동안 국회규칙으로 정하는 일정한 수 이상의 국민의 동의를 받아 청원서를 제출하여야 한다.",
    },
  },
  {
    key: "kr-assembly-member-petition",
    authority: "kr",
    name: "Petition to the National Assembly introduced by a member",
    appliesTo: ["statute", "constitution", "ordinance"],
    venue: "legislature",
    openTo: "everyone",
    whoMaySign:
      "Any person who desires to petition the National Assembly, with the introduction of a National Assembly member",
    signatures: null,
    window: null,
    outcome:
      "Referred to the competent committee; report within 90 days; 30 members may force plenary referral within 7 days; adopted petitions for the Government are transferred and the Government must settle them and report (Act Arts. 124-126).",
    source: {
      title: "National Assembly Act (KLRI English translation, Act No. 16325, Apr. 16, 2019)",
      provision: "Art. 123(1)",
      url: "https://elaw.klri.re.kr/eng_service/lawViewContent.do?hseq=50740",
      readOn: "2026-12-01",
    },
    alsoRequired: [
      "Written petition (paper or electronic document) with the petitioner's domicile and name, signed (Act Art. 123(2))",
      "Introducing member attaches a signed and sealed opinion of introduction (Rule Art. 2(1))",
    ],
    quote: {
      text: "Any person who desires to make a petition to the National Assembly shall present a written petition along with the introduction of an assemblyman or the consent of the people in the number prescribed by the National Assembly Regulations obtained during the period prescribed by the National Assembly Regulations.",
    },
  },
  {
    key: "kr-petition-agencies",
    authority: "kr",
    name: "Petition to any state agency to enact, amend or repeal a law, decree or ordinance",
    appliesTo: ["statute", "decree", "ordinance"],
    venue: "authorities",
    openTo: "everyone",
    whoMaySign:
      "국민 (citizens); Constitution Art. 26: 'All citizens shall have the right to petition in writing to any governmental agency'",
    signatures: null,
    window: null,
    outcome:
      "'The State shall be obligated to examine all such petitions' (Constitution Art. 26(2)); the agency must notify the result within 90 days, extendable once by up to 60 days; public-petition results are published online (Petition Act Art. 21).",
    source: {
      title:
        "청원법 (Petition Act), Act No. 17701 of 2020-12-22, copy on nepla.ai; Constitution Art. 26 (KLRI English)",
      provision: "Petition Act Art. 5; Constitution Art. 26",
      url: "https://www.nepla.ai/law/%EC%B2%AD%EC%9B%90%EB%B2%95",
      readOn: "2026-12-01",
    },
    alsoRequired: [
      "Filed with the agency in charge: National Assembly, courts, Constitutional Court, National Election Commission, central administrative agencies, local governments, and bodies holding delegated administrative authority (Petition Act Art. 4)",
      "For a petition on laws or public institutions the petitioner may ask for a public petition (공개청원): decision on publication within 15 days, then the agency hears the public for 30 days (Arts. 11(2), 13)",
    ],
    quote: {
      text: "[unofficial English rendering of the Korean text] Petition Act Art. 5: Citizens may petition a petition agency on any of the following: 1. relief from damage; 2. correction of, or discipline for, unlawful or unjust acts of public officials; 3. the enactment, amendment or repeal of acts, orders, ordinances, rules, etc.; 4. the operation of public systems or facilities; 5. other matters within the agency's authority. -- Constitution Art. 26 (KLRI): (1) All citizens shall have the right to petition in writing to any governmental agency under the conditions as prescribed by Act. (2) The State shall be obligated to examine all such petitions.",
      original:
        "제5조 (청원사항) 국민은 다음 각 호의 어느 하나에 해당하는 사항에 대하여 청원기관에 청원할 수 있다. 1. 피해의 구제 2. 공무원의 위법ㆍ부당한 행위에 대한 시정이나 징계의 요구 3. 법률ㆍ명령ㆍ조례ㆍ규칙 등의 제정ㆍ개정 또는 폐지 4. 공공의 제도 또는 시설의 운영 5. 그 밖에 청원기관의 권한에 속하는 사항",
    },
  },
  {
    key: "kr-constitutional-complaint",
    authority: "kr",
    name: "Constitutional complaint against a law or act of public power",
    appliesTo: ["statute", "decree", "ordinance"],
    venue: "authorities",
    openTo: "everyone",
    whoMaySign:
      "A person whose constitutionally guaranteed basic rights are infringed by the exercise or non-exercise of public power; or a party whose motion to refer a law for constitutional review was dismissed by the court",
    signatures: null,
    window: {
      days: 90,
    },
    outcome:
      "The Constitutional Court rules on the complaint (Constitution Art. 111(1) item 5: 'Constitutional complaint as prescribed by Act').",
    source: {
      title: "헌법재판소법 (Constitutional Court Act), in force 2026-03-12, copy on nepla.ai",
      provision: "Arts. 68-69",
      url: "https://www.nepla.ai/law/%ED%97%8C%EB%B2%95%EC%9E%AC%ED%8C%90%EC%86%8C%EB%B2%95",
      readOn: "2026-12-01",
    },
    alsoRequired: [
      "Art. 68(1) complaint: within 90 days of learning of the cause and within 1 year of its occurrence; after another remedy, within 30 days of its final decision (Constitutional Court Act Art. 69(1))",
      "Art. 68(2) complaint: within 30 days of notice of the dismissal (Art. 69(2))",
      "Other statutory remedies must first be exhausted (Art. 68(1))",
    ],
    quote: {
      text: "[unofficial English rendering of the Korean text] Art. 68(1) Any person whose basic rights guaranteed by the Constitution are infringed by the exercise or non-exercise of public power may file a constitutional complaint with the Constitutional Court; where another Act provides a remedy, only after exhausting it. (2) When a motion for a referral of a law for review of its constitutionality under Article 41(1) is dismissed, the party who made the motion may file a constitutional complaint with the Constitutional Court.",
      original:
        "제68조 ① 공권력의 행사 또는 불행사(不行使)로 인하여 헌법상 보장된 기본권을 침해받은 자는 헌법재판소에 헌법소원심판을 청구할 수 있다. 다만, 다른 법률에 구제절차가 있는 경우에는 그 절차를 모두 거친 후에 청구할 수 있다. ② 제41조제1항에 따른 법률의 위헌 여부 심판의 제청신청이 기각된 때에는 그 신청을 한 당사자는 헌법재판소에 헌법소원심판을 청구할 수 있다.",
    },
  },
  {
    key: "kr-legislative-notice-comment",
    authority: "kr",
    name: "Comment on a pre-announced government draft (legislative notice)",
    appliesTo: ["statute", "decree", "ordinance"],
    venue: "authorities",
    openTo: "everyone",
    whoMaySign: "Anyone (누구든지)",
    signatures: null,
    window: {
      days: 40,
    },
    outcome:
      "The agency 'shall respect and handle' submitted opinions unless there is a special reason, and must notify the submitter of how the opinion was handled (Art. 44(3)-(4)).",
    source: {
      title: "행정절차법 (Administrative Procedures Act), in force 2023-03-24, copy on nepla.ai",
      provision: "Arts. 41, 43, 44",
      url: "https://www.nepla.ai/law/%ED%96%89%EC%A0%95%EC%A0%88%EC%B0%A8%EB%B2%95",
      readOn: "2026-12-01",
    },
    alsoRequired: [
      "Notice period set when announced; unless special circumstances, at least 40 days (20 days for local autonomous regulations) (Administrative Procedures Act Art. 43)",
    ],
    quote: {
      text: "[unofficial English rendering of the Korean text] Art. 44(1) Anyone may submit an opinion on a draft legislation that has been pre-announced. ... (3) Where opinions are submitted on the draft, the administrative agency shall respect and handle them unless there is a special reason. (4) The administrative agency shall notify the person who submitted the opinion of the result of its handling.",
      original:
        "제44조 ① 누구든지 예고된 입법안에 대하여 의견을 제출할 수 있다. ③ 행정청은 해당 입법안에 대한 의견이 제출된 경우 특별한 사유가 없으면 이를 존중하여 처리하여야 한다. ④ 행정청은 의견을 제출한 자에게 그 제출된 의견의 처리결과를 통지하여야 한다. / 제43조 입법예고기간은 예고할 때 정하되, 특별한 사정이 없으면 40일(자치법규는 20일) 이상으로 한다.",
    },
  },
  {
    key: "kr-local-ordinance-initiative",
    authority: "kr",
    name: "Residents' initiative for a local ordinance",
    appliesTo: ["ordinance"],
    venue: "legislature",
    openTo: "voters",
    whoMaySign:
      "Residents aged 18 or over registered in the local government (and foreign permanent-residence holders after 3 years, registered there), excluding those without the right to vote under the Public Official Election Act",
    signatures: null,
    window: {
      months: 6,
    },
    outcome:
      "The local council must vote on the residents' draft within 1 year of acceptance (extendable once by up to 1 year); the draft does not lapse at the end of the council's term (Art. 13).",
    source: {
      title:
        "주민조례발안에 관한 법률 (Act on Residents' Initiative for Ordinances), in force 2024-02-17, copy on nepla.ai",
      provision: "Arts. 2, 4, 5, 8, 13",
      url: "https://www.nepla.ai/law/%EC%A3%BC%EB%AF%BC%EC%A1%B0%EB%A1%80%EB%B0%9C%EC%95%88%EC%97%90%20%EA%B4%80%ED%95%9C%20%EB%B2%95%EB%A5%A0",
      readOn: "2026-12-01",
    },
    alsoRequired: [
      "Signatures: at least the number set by local ordinance within a ceiling of 1/200 (Seoul and metropolitan cities/provinces of 8 million+), 1/150, 1/100, 1/70, 1/50, or 1/20 (under 50,000 inhabitants) of the eligible total, by population tier (Art. 5(1))",
      "Window: 6 months for metropolitan/provincial governments, 3 months for cities, counties and districts, from the public notice; election periods not counted (Art. 8(1))",
    ],
    cannotChange:
      "Matters violating statutes; local taxes, fees, charges; setting up or changing administrative organs; opposing installation of public facilities (Art. 4)",
    local: true,
    quote: {
      text: "[unofficial English rendering of the Korean text] Art. 2: Residents aged 18 or over who fall under either item (excluding persons without voting rights under Article 18 of the Public Official Election Act) may request the council of the local government to enact, amend or repeal an ordinance.",
      original:
        "제2조 18세 이상의 주민으로서 다음 각 호의 어느 하나에 해당하는 사람(「공직선거법」 제18조에 따른 선거권이 없는 사람은 제외한다. 이하 “청구권자”라 한다)은 해당 지방자치단체의 의회(이하 “지방의회”라 한다)에 조례를 제정하거나 개정 또는 폐지할 것을 청구(이하 “주민조례청구”라 한다)할 수 있다. / 제8조 ① ... 시ㆍ도의 경우에는 6개월 이내에, 시ㆍ군 및 자치구의 경우에는 3개월 이내에 ...",
    },
  },
  {
    key: "jp-bill",
    authority: "jp",
    name: "Introduce a bill (legislative initiative)",
    appliesTo: ["statute"],
    venue: "legislature",
    openTo: "members",
    whoMaySign:
      "The Cabinet (through the Prime Minister); Diet members with the support of 20+ members in the House of Representatives or 10+ in the House of Councillors (50+/20+ for bills involving a budget); Diet committees; citizens do not hold the right themselves",
    signatures: null,
    window: null,
    outcome:
      "The Speaker/President refers the bill to the appropriate committee and, after examination, to the plenary (Diet Act Art. 56(2)).",
    source: {
      title:
        "Constitution of Japan (Japanese Law Translation, Ministry of Justice); Diet Act (国会法) and Cabinet Act (内閣法) on e-Gov",
      provision: "Constitution Art. 72; Diet Act Art. 56; Cabinet Act Art. 5",
      url: "https://www.japaneselawtranslation.go.jp/en/laws/view/174",
      readOn: "2026-12-01",
    },
    alsoRequired: [
      "Diet Act Art. 56(1): member bills need 20 / 10 supporting members (50 / 20 if the bill entails a budget)",
      "Diet Act Art. 50-2: a committee may submit bills on matters within its jurisdiction",
      "Cabinet Act Art. 5: the Prime Minister, representing the Cabinet, submits Cabinet bills",
    ],
    quote: {
      text: "Constitution Art. 72: The Prime Minister, representing the Cabinet, submits bills, reports on general national affairs and foreign relations to the Diet and exercises control and supervision over various administrative branches. -- [unofficial English rendering of the Japanese text read on e-Gov] Diet Act Art. 56(1): For a member to initiate a bill, the support of 20 or more members is required in the House of Representatives and 10 or more in the House of Councillors; for a bill involving a budget, 50 or more and 20 or more respectively.",
      original:
        "第七十二条 内閣総理大臣は、内閣を代表して議案を国会に提出し… / 国会法第五十六条 議員が議案を発議するには、衆議院においては議員二十人以上、参議院においては議員十人以上の賛成を要する。但し、予算を伴う法律案を発議するには、衆議院においては議員五十人以上、参議院においては議員二十人以上の賛成を要する。",
    },
  },
  {
    key: "jp-constitution-amendment",
    authority: "jp",
    name: "Amend the Constitution (with mandatory national referendum)",
    appliesTo: ["constitution"],
    venue: "legislature",
    openTo: "members",
    whoMaySign:
      "Initiated by the Diet; an original draft may be moved by Diet members with 100+ supporting members (House of Representatives) or 50+ (House of Councillors), or by a house's Commission on the Constitution; citizens do not hold the right themselves",
    signatures: null,
    window: null,
    outcome:
      "Amendments when so ratified shall immediately be promulgated by the Emperor in the name of the people (Art. 96(2)); the Prime Minister must at once take the steps for promulgation (Referendum Act Art. 126(2)).",
    source: {
      title:
        "Constitution of Japan (Japanese Law Translation); 日本国憲法の改正手続に関する法律 and 国会法 on e-Gov",
      provision: "Constitution Art. 96; Diet Act Art. 68-2; Act No. 51 of 2007 Arts. 2, 3, 126",
      url: "https://www.japaneselawtranslation.go.jp/en/laws/view/174",
      readOn: "2026-12-01",
    },
    alsoRequired: [
      "Two-thirds or more of all members of each House (Constitution Art. 96(1))",
      "Original draft: 100 / 50 supporting members (Diet Act Art. 68-2), divided by related subject (Art. 68-3); Commission on the Constitution may submit drafts (Art. 102-7)",
      "Referendum held between 60 and 180 days after the Diet's initiation, on a day fixed by the Diet (Act on Procedures for Amendment of the Constitution Art. 2)",
      "Japanese nationals aged 18 or over vote (same Act Art. 3); approved when yes votes exceed one half of the total valid votes (Art. 126)",
    ],
    quote: {
      text: "Amendments to this Constitution shall be initiated by the Diet, through a concurring vote of two-thirds or more of all the members of each House and shall thereupon be submitted to the people for ratification, which shall require the affirmative vote of a majority of all votes cast thereon, at a special referendum or at such election as the Diet shall specify.",
      original:
        "第九十六条 この憲法の改正は、各議院の総議員の三分の二以上の賛成で、国会が、これを発議し、国民に提案してその承認を経なければならない。この承認には、特別の国民投票又は国会の定める選挙の際行はれる投票において、その過半数の賛成を必要とする。 / 国会法第六十八条の二 議員が日本国憲法の改正案…の原案…を発議するには、第五十六条第一項の規定にかかわらず、衆議院においては議員百人以上、参議院においては議員五十人以上の賛成を要する。 / 改正手続法第百二十六条 国民投票において、憲法改正案に対する賛成の投票の数が第九十八条第二項に規定する投票総数の二分の一を超えた場合は、当該憲法改正について日本国憲法第九十六条第一項の国民の承認があったものとする。",
    },
  },
  {
    key: "jp-diet-petition",
    authority: "jp",
    name: "Petition to a House of the Diet (introduced by a member)",
    appliesTo: ["statute", "constitution", "ordinance"],
    venue: "legislature",
    openTo: "everyone",
    whoMaySign:
      "Every person (Constitution Art. 16); the petition must be introduced by a Diet member (Diet Act Art. 79)",
    signatures: null,
    window: null,
    outcome:
      "Each House decides on the petition after committee examination; one the committee declines goes to the plenary if 20+ members demand it (Diet Act Art. 80). Adopted petitions the House deems proper for the Cabinet are sent to it, and the Cabinet must report each year on how they were handled (Art. 81).",
    source: {
      title:
        "国会法 (Diet Act, Act No. 79 of 1947), e-Gov law data; Constitution of Japan Art. 16 (Japanese Law Translation)",
      provision: "Diet Act Arts. 79-82; Constitution Art. 16",
      url: "https://laws.e-gov.go.jp/law/322AC1000000079",
      readOn: "2026-12-01",
    },
    alsoRequired: [
      "Introduction by a member of the House petitioned (Diet Act Art. 79)",
      "Each House receives petitions separately (Art. 82)",
    ],
    quote: {
      text: "[unofficial English rendering of the Japanese text read on e-Gov] Diet Act Art. 79: A person who wishes to petition either House shall submit a written petition through the introduction of a member. -- Constitution Art. 16 (official translation): Every person shall have the right of peaceful petition for the redress of damage, for the removal of public officials, for the enactment, repeal or amendment of laws, ordinances or regulations and for other matters; nor shall any person be in any way discriminated against for sponsoring such a petition.",
      original:
        "第七十九条 各議院に請願しようとする者は、議員の紹介により請願書を提出しなければならない。 / 第八十一条 各議院において採択した請願で、内閣において措置するを適当と認めたものは、これを内閣に送付する。内閣は、前項の請願の処理の経過を毎年議院に報告しなければならない。",
    },
  },
  {
    key: "jp-petition-authorities",
    authority: "jp",
    name: "Petition to a government office (Petition Act)",
    appliesTo: ["statute", "ordinance", "regulation"],
    venue: "authorities",
    openTo: "everyone",
    whoMaySign: "Every person ('何人も', Constitution Art. 16)",
    signatures: null,
    window: null,
    outcome:
      "A petition conforming to the Act 'shall be received and handled in good faith' by the government office (Art. 5); no discrimination for petitioning (Art. 6).",
    source: {
      title: "請願法 (Petition Act, Act No. 13 of 1947), e-Gov law data",
      provision: "Arts. 2, 3, 5",
      url: "https://laws.e-gov.go.jp/law/322AC0000000013",
      readOn: "2026-12-01",
    },
    alsoRequired: [
      "In writing, with the petitioner's name and address (Petition Act Art. 2)",
      "Filed with the government office in charge; to the Cabinet if unclear (Art. 3)",
    ],
    quote: {
      text: "[unofficial English rendering of the Japanese text read on e-Gov] Art. 5: A petition that conforms to this Act shall be received by the government office and handled in good faith.",
      original:
        "第五条 この法律に適合する請願は、官公署において、これを受理し誠実に処理しなければならない。 / 第十六条（憲法）何人も、損害の救済、公務員の罷免、法律、命令又は規則の制定、廃止又は改正その他の事項に関し、平穏に請願する権利を有し…",
    },
  },
  {
    key: "jp-public-comment",
    authority: "jp",
    name: "Public comment on a draft cabinet/ministerial order",
    appliesTo: ["ordinance", "regulation"],
    venue: "authorities",
    openTo: "everyone",
    whoMaySign: "The general public ('広く一般')",
    signatures: null,
    window: {
      days: 30,
    },
    outcome:
      "The agency must publish the draft and related materials in advance and seek opinions widely before making the order (Art. 39(1)).",
    source: {
      title: "行政手続法 (Administrative Procedure Act), e-Gov law data",
      provision: "Art. 39",
      url: "https://laws.e-gov.go.jp/law/405AC0000000088",
      readOn: "2026-12-01",
    },
    alsoRequired: [
      "Comment period of at least 30 days from publication (Administrative Procedure Act Art. 39(3)), with exceptions such as urgency (Art. 39(4))",
    ],
    quote: {
      text: "[unofficial English rendering of the Japanese text read on e-Gov] Art. 39(1): When an organ intends to establish an order etc., it shall publish in advance the draft and related materials, and widely seek the opinions of the general public, specifying where and by when opinions are to be submitted. (3) The period for submitting opinions shall be 30 days or more from the date of publication.",
      original:
        "第三十九条 命令等制定機関は、命令等を定めようとする場合には、当該命令等の案…及びこれに関連する資料をあらかじめ公示し、意見…の提出先及び意見の提出のための期間…を定めて広く一般の意見を求めなければならない。３ 第一項の規定により定める意見提出期間は、同項の公示の日から起算して三十日以上でなければならない。",
    },
  },
  {
    key: "jp-local-ordinance-demand",
    authority: "jp",
    name: "Direct demand for a local ordinance",
    appliesTo: ["ordinance"],
    venue: "legislature",
    openTo: "voters",
    whoMaySign: "persons entitled to vote for the local assembly and head (選挙権を有する者)",
    signatures: {
      percent: 2,
      of: "persons entitled to vote in the local government (one fiftieth)",
    },
    window: null,
    outcome:
      "The head publishes the gist at once, convenes the assembly within 20 days of receipt, submits the demand with an opinion, and notifies and publishes the result; the assembly must give the representative a chance to state views (Art. 74(2)-(4)).",
    source: {
      title: "地方自治法 (Local Autonomy Act), e-Gov law data",
      provision: "Art. 74",
      url: "https://laws.e-gov.go.jp/law/322AC0000000067",
      readOn: "2026-12-01",
    },
    alsoRequired: [
      "Signature-collection period: not stated in Local Autonomy Act Art. 74 (left to cabinet order, '政令で定めるところにより')",
      "No signature collection during certain election periods (Art. 74(7))",
    ],
    cannotChange:
      "Ordinances on local tax assessment and collection, and on charges, usage fees and fees (Art. 74(1))",
    local: true,
    quote: {
      text: "[unofficial English rendering of the Japanese text read on e-Gov] Art. 74(1): Persons entitled to vote for members of the assembly and the head of an ordinary local public entity may, as provided by Cabinet Order, with the joint signatures of one fiftieth or more of their total number, through their representative, demand that the head enact, amend or abolish an ordinance (excluding those on local tax assessment and collection and on charges, usage fees and fees).",
      original:
        "第七十四条 普通地方公共団体の議会の議員及び長の選挙権を有する者…は、政令で定めるところにより、その総数の五十分の一以上の者の連署をもつて、その代表者から、普通地方公共団体の長に対し、条例（地方税の賦課徴収並びに分担金、使用料及び手数料の徴収に関するものを除く。）の制定又は改廃の請求をすることができる。…普通地方公共団体の長は、第一項の請求を受理した日から二十日以内に議会を招集し、意見を付けてこれを議会に付議し…",
    },
  },
  {
    key: "sg-bill",
    authority: "sgp",
    name: "Introduce a bill (legislative initiative)",
    appliesTo: ["statute"],
    venue: "legislature",
    openTo: "members",
    whoMaySign: "Any Member of Parliament; citizens do not hold the right themselves",
    signatures: null,
    window: null,
    outcome:
      "Debated and disposed of according to the Standing Orders of Parliament (Art. 59(1)); a Bill becomes law on being assented to by the President (Art. 58).",
    source: {
      title:
        "Constitution of the Republic of Singapore, Singapore Statutes Online (Attorney-General's Chambers)",
      provision: "Art. 59(1)",
      url: "https://sso.agc.gov.sg/Act/CONS1963?ProvIds=pr59-",
      readOn: "2026-12-01",
    },
    alsoRequired: [
      "Money bills (tax, borrowing, Consolidated Fund) only on the recommendation of the President signified by a Minister (Art. 59(2))",
    ],
    quote: {
      text: "Subject to the provisions of this Constitution and of Standing Orders of Parliament, any Member may introduce any Bill or propose any motion for debate in, or may present any petition to, Parliament, and the same shall be debated and disposed of according to the Standing Orders of Parliament.",
    },
  },
  {
    key: "sg-constitution-amendment",
    authority: "sgp",
    name: "Amend the Constitution",
    appliesTo: ["constitution"],
    venue: "legislature",
    openTo: "members",
    whoMaySign: "Members of Parliament (by Bill); citizens do not hold the right themselves",
    signatures: null,
    window: null,
    outcome: "Amendment by a law enacted by the Legislature (Art. 5(1)).",
    source: {
      title: "Constitution of the Republic of Singapore, Singapore Statutes Online",
      provision: "Art. 5",
      url: "https://sso.agc.gov.sg/Act/CONS1963?ProvIds=pr5-",
      readOn: "2026-12-01",
    },
    alsoRequired: [
      "Two-thirds of the total number of elected Members on Second and Third Readings (Art. 5(2))",
      "Part III (sovereignty, control of the Police and Armed Forces) can only be amended with two-thirds of votes cast at a national referendum (Art. 8) - see sg-referendum-sovereignty",
    ],
    quote: {
      text: '5.-(1) Subject to this Article and Article 8, the provisions of this Constitution may be amended by a law enacted by the Legislature. (2) A Bill seeking to amend any provision in this Constitution shall not be passed by Parliament unless it has been supported on Second and Third Readings by the votes of not less than two-thirds of the total number of Members of Parliament (excluding nominated Members). [28/2016] (3) In this Article, "amendment" includes addition and repeal.',
    },
  },
  {
    key: "sg-referendum-sovereignty",
    authority: "sgp",
    name: "Mandatory referendum on sovereignty and the armed forces (Part III)",
    appliesTo: ["constitution"],
    venue: "voters",
    openTo: "voters",
    whoMaySign:
      "Triggered by Parliament's Bill or by the proposed surrender/relinquishment; electors registered under the Parliamentary Elections Act 1954 vote; citizens cannot call it",
    signatures: null,
    window: null,
    outcome:
      "No surrender of sovereignty, relinquishment of control over the Police or Armed Forces, or amendment of Part III unless supported by not less than two-thirds of the total votes cast at a national referendum (Arts. 6, 8).",
    source: {
      title: "Constitution of the Republic of Singapore, Singapore Statutes Online",
      provision: "Arts. 6, 8",
      url: "https://sso.agc.gov.sg/Act/CONS1963?ProvIds=pr8-",
      readOn: "2026-12-01",
    },
    quote: {
      text: "8.-(1) A Bill for making an amendment to this Part shall not be passed by Parliament unless it has been supported, at a national referendum, by not less than two-thirds of the total number of votes cast by the electors registered under the Parliamentary Elections Act 1954.",
    },
  },
  {
    key: "sg-public-petition",
    authority: "sgp",
    name: "Public petition to Parliament (presented by a Member)",
    appliesTo: ["statute", "constitution"],
    venue: "legislature",
    openTo: "everyone",
    whoMaySign:
      "Any person or corporation, signed by at least one person; presented by a Member who is not a signatory",
    signatures: null,
    window: null,
    outcome:
      "The petition is laid upon the Table and stands referred to the Public Petitions Committee (Speaker and seven Members), which considers, classifies and abstracts petitions and reports to Parliament; a petition touching a motion or Bill before Parliament may be considered with it (SO 18(3), (6); SO 100(6)).",
    source: {
      title:
        "Standing Orders of the Parliament of Singapore (2017 reprint), Parliament of Singapore",
      provision: "SO 18; SO 100(6); Constitution Art. 59(1)",
      url: "https://www.parliament.gov.sg/api/media/3fd430db-cb5f-64e2-b198-ff00006af031/standing-orders-of-the-parliament-of-singapore43d430dbcb5f64e2b198ff00006af031.pdf",
      readOn: "2026-12-01",
    },
    alsoRequired: [
      "Presented by a Member who affixes his name and signature at the beginning and is not a signatory (SO 18(1), (4))",
      "Endorsed by the Clerk as compliant: begins 'To the Honourable the Members of Parliament, Singapore, in meeting assembled', ends with a prayer, original printed/typewritten, handwritten signatures with addresses, in English, respectful language (SO 18(5))",
      "Edition read: Standing Orders 2017 reprint (as amended 8 May 2017) on parliament.gov.sg",
    ],
    quote: {
      text: "18.-(1) A Petition may only be presented to Parliament at the time appointed by Standing Order No. 10 [Order of business] by a Member, who shall affix his name and signature at the beginning thereof. The Member shall not thereby be regarded as a signatory to the Petition. ... (6) After a Petition is presented to Parliament under this Standing Order, it shall stand referred to the Public Petitions Committee, unless it is a Petition against a private or hybrid Bill, in which case, it shall stand referred to the Select Committee on the Bill.",
    },
  },
  {
    key: "by-bill-initiative",
    authority: "by",
    name: "Citizens' legislative initiative (and who else may introduce a bill)",
    appliesTo: ["statute"],
    venue: "legislature",
    openTo: "voters",
    whoMaySign: "citizens having the right to vote",
    alsoBy:
      "the President, the All-Belarusian People's Assembly, deputies of the House of Representatives, the Council of the Republic and the Government",
    signatures: {
      count: 50000,
    },
    window: null,
    outcome:
      "The initiative is exercised in the House of Representatives (the bill is introduced there).",
    source: {
      title:
        "Constitution of the Republic of Belarus (as amended 2022), official Russian text on pravo.by; English is our translation",
      provision: "Art. 99",
      url: "https://pravo.by/pravovaya-informatsiya/normativnye-dokumenty/konstitutsiya-respubliki-belarus/",
      readOn: "2026-12-01",
    },
    alsoRequired: [
      "Bills that may reduce state funds or create or increase expenditure are introduced only with an opinion of the Government",
      "Time to collect signatures: not stated in the Constitution",
    ],
    quote: {
      text: "The right of legislative initiative belongs to the President, the All-Belarusian People's Assembly, deputies of the House of Representatives, the Council of the Republic, the Government, and also to citizens having the right to vote, in a number of not fewer than 50 thousand persons, and is exercised in the House of Representatives. Bills whose adoption may result in a reduction of state funds, or the creation or increase of expenditure, are introduced into the House of Representatives with an opinion of the Government.",
      original:
        "Право законодательной инициативы принадлежит Президенту, Всебелорусскому народному собранию, депутатам Палаты представителей, Совету Республики, Правительству, а также гражданам, обладающим избирательным правом, в количестве не менее 50 тысяч человек и реализуется в Палате представителей. Законопроекты, следствием принятия которых может быть сокращение государственных средств, создание или увеличение расходов, вносятся в Палату представителей при наличии заключения Правительства.",
    },
  },
  {
    key: "by-referendum-demand",
    authority: "by",
    name: "Citizens' proposal for a republican referendum",
    appliesTo: ["statute", "constitution"],
    venue: "voters",
    openTo: "voters",
    whoMaySign: "citizens having the right to vote",
    alsoBy:
      "the President, on his own initiative or on the proposal of the All-Belarusian People's Assembly or of both chambers of Parliament",
    signatures: {
      count: 450000,
    },
    window: null,
    outcome:
      "After the citizens' proposal is submitted to him in accordance with law, the President calls the republican referendum; it is held not later than three months from the day of the President's decree; decisions adopted are signed by the President.",
    source: {
      title:
        "Constitution of the Republic of Belarus (as amended 2022), official Russian text on pravo.by; English is our translation",
      provision: "Art. 74",
      url: "https://pravo.by/pravovaya-informatsiya/normativnye-dokumenty/konstitutsiya-respubliki-belarus/",
      readOn: "2026-12-01",
    },
    alsoRequired: [
      "At least 30,000 signatures from each region and from the city of Minsk",
      "Questions put to the referendum are checked for conformity with the Constitution",
      "Time to collect signatures: not stated in the Constitution",
    ],
    quote: {
      text: "Republican referendums are called by the President of the Republic of Belarus on his own initiative, on the proposal of the All-Belarusian People's Assembly, and also on the proposal of the House of Representatives and the Council of the Republic, adopted at their separate sittings by a majority of votes of the full membership of each chamber, or on the proposal of not fewer than 450 thousand citizens having the right to vote, including not fewer than 30 thousand citizens from each of the regions and the city of Minsk. Questions put to a republican referendum are subject to review for conformity with the Constitution. The President, after proposals ... of citizens to hold a referendum have been submitted to him in accordance with law, calls the republican referendum. The date of the republican referendum is set not later than three months from the day of issue of the President's decree calling the referendum.",
      original:
        "Республиканские референдумы назначаются Президентом Республики Беларусь по собственной инициативе, по предложению Всебелорусского народного собрания, а также по предложению Палаты представителей и Совета Республики, которое принимается на их раздельных заседаниях большинством голосов от установленного Конституцией состава (полного состава) каждой из палат, либо по предложению не менее 450 тысяч граждан, обладающих избирательным правом, в том числе не менее 30 тысяч граждан от каждой из областей и города Минска. Вопросы, выносимые на республиканский референдум, подлежат проверке на соответствие Конституции. Президент после внесения на его рассмотрение в соответствии с законом предложений Всебелорусского народного собрания, Палаты представителей и Совета Республики либо граждан о проведении референдума назначает республиканский референдум. Дата проведения республиканского референдума устанавливается не позднее трех месяцев со дня издания указа Президента о назначении референдума.",
    },
  },
  {
    key: "by-constitution-amendment",
    authority: "by",
    name: "Initiative to amend the Constitution (citizens may start it)",
    appliesTo: ["constitution"],
    venue: "legislature",
    openTo: "voters",
    whoMaySign: "citizens of the Republic of Belarus having the right to vote",
    alsoBy:
      "the President, the All-Belarusian People's Assembly, or one third of the full membership of each chamber of Parliament",
    signatures: {
      count: 150000,
    },
    window: null,
    outcome:
      "The chambers of Parliament consider the question of amending the Constitution; amendments enter into force ten days after official publication unless otherwise stated (Art. 141).",
    source: {
      title:
        "Constitution of the Republic of Belarus (as amended 2022), official Russian text on pravo.by; English is our translation",
      provision: "Arts. 138-140",
      url: "https://pravo.by/pravovaya-informatsiya/normativnye-dokumenty/konstitutsiya-respubliki-belarus/",
      readOn: "2026-12-01",
    },
    alsoRequired: [
      "Two debates and approvals by Parliament at least three months apart (Art. 139)",
      "Adopted by at least two thirds of the full membership of each chamber (Art. 140); or by referendum: more than half of those voting, with turnout above half of registered voters",
      "No amendment by Parliament during a state of emergency or martial law, or in the last six months of the House of Representatives' term",
      "Time to collect signatures: not stated in the Constitution",
    ],
    cannotChange: "Sections I, II, IV and VIII may be changed only by referendum (Art. 140).",
    quote: {
      text: "Art. 138. The question of amending and supplementing the Constitution is considered by the chambers of Parliament on the initiative of the President, the All-Belarusian People's Assembly, not fewer than one third of the full membership of each of the chambers of Parliament, or not fewer than 150 thousand citizens of the Republic of Belarus having the right to vote. Art. 139. A law amending and supplementing the Constitution may be adopted after two debates and approvals by Parliament with an interval of not less than three months. ... Art. 140. ... Amendments and additions to the Constitution may be carried out by referendum. ... Sections I, II, IV, VIII of the Constitution may be changed only by referendum.",
      original:
        "Статья 138. Вопрос об изменении и дополнении Конституции рассматривается палатами Парламента по инициативе Президента, Всебелорусского народного собрания, не менее одной трети от полного состава каждой из палат Парламента либо не менее 150 тысяч граждан Республики Беларусь, обладающих избирательным правом. Статья 139. Закон об изменении и дополнении Конституции может быть принят после двух обсуждений и одобрений Парламентом с промежутком не менее трех месяцев. Изменения и дополнения Конституции Парламентом не производятся в период чрезвычайного или военного положения, а также в последние шесть месяцев полномочий Палаты представителей. Статья 140. Законы о внесении изменений и дополнений в Конституцию, о введении в действие указанных законов считаются принятыми, если за них проголосовало не менее двух третей от полного состава каждой из палат Парламента. Изменения и дополнения Конституции могут быть проведены через референдум. Решение об изменении и дополнении Конституции путем референдума считается принятым, если за него проголосовало более половины граждан, принявших участие в голосовании. Считается, что референдум состоялся, если в нем приняло участие более половины граждан, внесенных в списки для голосования. Разделы I, II, IV, VIII Конституции могут быть изменены только путем референдума.",
    },
  },
  {
    key: "by-appeal-proposal",
    authority: "by",
    name: "Appeal or proposal to state bodies (incl. on improving legal regulation)",
    appliesTo: ["statute", "ordinance"],
    venue: "authorities",
    openTo: "everyone",
    whoMaySign:
      "everyone (Constitution Art. 40); under the Law on Appeals, citizens and legal entities of Belarus, and foreigners and stateless persons in Belarus on an equal footing unless otherwise provided",
    signatures: null,
    window: null,
    outcome:
      "State bodies and officials must consider the appeal and give an answer on the merits within the term set by law; a refusal must be reasoned in writing. Written appeals are considered within fifteen days, or within one month if further study and checking is needed, unless legislative acts set another term (Law No. 300-Z, Art. 17(3)). A 'proposal' is defined as a recommendation on, among other things, improving legal regulation (Art. 1).",
    source: {
      title:
        "Constitution of the Republic of Belarus (Art. 40) and Law of the Republic of Belarus No. 300-Z of 18 July 2011 'On appeals of citizens and legal entities' (as amended to 16 March 2026), official Russian text on pravo.by; English is our translation",
      provision: "Constitution Art. 40; Law No. 300-Z Arts. 1, 3, 17",
      url: "https://pravo.by/document/?guid=3871&p0=H11100300",
      readOn: "2026-12-01",
    },
    alsoRequired: [
      "Written, electronic (via the state system for appeals) or oral at a personal reception",
      "Individual or collective",
    ],
    quote: {
      text: "Constitution Art. 40: Everyone has the right to send personal or collective appeals to state bodies. State bodies and officials are obliged to consider the appeal and give an answer on the merits within the term determined by law. Refusal to consider a submitted application must be reasoned in writing. Law No. 300-Z Art. 1: proposal – a recommendation on improving the activity of organisations, individual entrepreneurs, improving the legal regulation of relations in state and public life ... Art. 17(3): Written appeals must be considered not later than fifteen days, and appeals requiring additional study and checking – not later than one month, unless another term is established by legislative acts.",
      original:
        "Конституция, ст. 40: Каждый имеет право направлять личные или коллективные обращения в государственные органы. Государственные органы, а также должностные лица обязаны рассмотреть обращение и дать ответ по существу в определенный законом срок. Отказ от рассмотрения поданного заявления должен быть письменно мотивированным. Закон № 300-З, ст. 1: предложение – рекомендация по улучшению деятельности организаций, индивидуальных предпринимателей, совершенствованию правового регулирования отношений в государственной и общественной жизни ... Ст. 17 п. 3: Письменные обращения должны быть рассмотрены не позднее пятнадцати дней, а обращения, требующие дополнительного изучения и проверки, – не позднее одного месяца, если иной срок не установлен законодательными актами.",
    },
  },
  {
    key: "by-constitutional-complaint",
    authority: "by",
    name: "Citizen's complaint to the Constitutional Court against a law applied in their case",
    appliesTo: ["statute"],
    venue: "authorities",
    openTo: "everyone",
    whoMaySign:
      "citizens whose constitutional rights and freedoms were violated (the source says 'complaints of citizens')",
    signatures: null,
    window: null,
    outcome:
      "The Constitutional Court issues a decision checking the constitutionality of the law applied; its decisions are final and not subject to appeal.",
    source: {
      title:
        "Constitution of the Republic of Belarus (as amended 2022), official Russian text on pravo.by; English is our translation",
      provision: "Art. 116^1",
      url: "https://pravo.by/pravovaya-informatsiya/normativnye-dokumenty/konstitutsiya-respubliki-belarus/",
      readOn: "2026-12-01",
    },
    alsoRequired: [
      "All other means of judicial protection must be exhausted",
      "Only the constitutionality of laws applied in the specific case is checked",
      "Procedure set by law (not opened here)",
    ],
    quote: {
      text: "The Constitutional Court, in the procedure established by law, issues decisions: on complaints of citizens about violations of their constitutional rights and freedoms, checking the constitutionality of laws applied in a specific case, if all other means of judicial protection have been exhausted ... Opinions and decisions of the Constitutional Court are final and are not subject to appeal or protest.",
      original:
        "Конституционный Суд в порядке, установленном законом, выносит решения: по жалобам граждан на нарушения их конституционных прав и свобод, проверяя конституционность законов, примененных в конкретном деле, если исчерпаны все другие средства судебной защиты ... Заключения и решения Конституционного Суда являются окончательными, обжалованию и опротестованию не подлежат.",
    },
  },
  {
    key: "de-bill-initiative",
    authority: "de",
    name: "Who may introduce a federal bill (citizens do not hold the right themselves)",
    appliesTo: ["statute"],
    venue: "legislature",
    openTo: "members",
    whoMaySign:
      "the Federal Government, members from the midst of the Bundestag, or the Bundesrat; citizens do not hold the right themselves — Art. 76(1) gives the right only to these organs, so there is no federal citizens' initiative for bills; the one popular initiative found in the Basic Law concerns reorganising Länder territory (Art. 29(4), see de-laender-reorganisation-initiative)",
    signatures: null,
    window: null,
    outcome:
      "Bills are introduced in the Bundestag; the Bundestag must debate and decide on Bundesrat bills within a reasonable period (Art. 76(3)).",
    source: {
      title:
        "Grundgesetz für die Bundesrepublik Deutschland (gesetze-im-internet.de, Federal Ministry of Justice); English is our translation",
      provision: "Art. 76(1)",
      url: "https://www.gesetze-im-internet.de/gg/art_76.html",
      readOn: "2026-12-01",
    },
    quote: {
      text: "Bills are introduced in the Bundestag by the Federal Government, from the midst of the Bundestag or by the Bundesrat.",
      original:
        "Gesetzesvorlagen werden beim Bundestage durch die Bundesregierung, aus der Mitte des Bundestages oder durch den Bundesrat eingebracht.",
    },
  },
  {
    key: "de-constitution-amendment",
    authority: "de",
    name: "Amending the Basic Law",
    appliesTo: ["constitution"],
    venue: "legislature",
    openTo: "members",
    whoMaySign: "proposed as a bill by the bodies in Art. 76(1); no referendum is provided",
    signatures: null,
    window: null,
    outcome: "The Basic Law is changed by the amending law.",
    source: {
      title:
        "Grundgesetz für die Bundesrepublik Deutschland (gesetze-im-internet.de, Federal Ministry of Justice); English is our translation",
      provision: "Art. 79",
      url: "https://www.gesetze-im-internet.de/gg/art_79.html",
      readOn: "2026-12-01",
    },
    alsoRequired: [
      "A law that expressly amends or supplements the wording of the Basic Law",
      "Consent of two thirds of the members of the Bundestag and two thirds of the votes of the Bundesrat",
    ],
    cannotChange:
      "The division of the Federation into Länder, the participation in principle of the Länder in legislation, and the principles laid down in Articles 1 and 20 (Art. 79(3)).",
    quote: {
      text: "(1) The Basic Law may be amended only by a law that expressly amends or supplements its text. ... (2) Such a law requires the consent of two thirds of the members of the Bundestag and two thirds of the votes of the Bundesrat. (3) An amendment of this Basic Law affecting the division of the Federation into Länder, the participation in principle of the Länder in legislation, or the principles laid down in Articles 1 and 20 is inadmissible.",
      original:
        "(1) Das Grundgesetz kann nur durch ein Gesetz geändert werden, das den Wortlaut des Grundgesetzes ausdrücklich ändert oder ergänzt. ... (2) Ein solches Gesetz bedarf der Zustimmung von zwei Dritteln der Mitglieder des Bundestages und zwei Dritteln der Stimmen des Bundesrates. (3) Eine Änderung dieses Grundgesetzes, durch welche die Gliederung des Bundes in Länder, die grundsätzliche Mitwirkung der Länder bei der Gesetzgebung oder die in den Artikeln 1 und 20 niedergelegten Grundsätze berührt werden, ist unzulässig.",
    },
  },
  {
    key: "de-petition",
    authority: "de",
    name: "Petition to the Bundestag or the competent authorities",
    appliesTo: ["statute", "ordinance"],
    venue: "legislature",
    openTo: "everyone",
    whoMaySign: "everyone (jedermann), individually or jointly with others",
    signatures: null,
    window: null,
    outcome:
      "The Bundestag's Petitions Committee deals with requests and complaints addressed to the Bundestag (Art. 45c).",
    source: {
      title:
        "Grundgesetz für die Bundesrepublik Deutschland (gesetze-im-internet.de, Federal Ministry of Justice); English is our translation",
      provision: "Art. 17; Art. 45c(1)",
      url: "https://www.gesetze-im-internet.de/gg/art_17.html",
      readOn: "2026-12-01",
    },
    alsoRequired: [
      "In writing (Art. 17); to the Bundestag via the web form on epetitionen.bundestag.de or by post",
      "The Bundestag's Petitions Committee handles matters within federal competence (federal legislation, federal authorities)",
    ],
    quote: {
      text: "Art. 17: Everyone has the right, individually or jointly with others, to address written requests or complaints to the competent authorities and to the legislature. Art. 45c(1): The Bundestag appoints a Petitions Committee, which is responsible for dealing with the requests and complaints addressed to the Bundestag under Article 17.",
      original:
        "Art. 17: Jedermann hat das Recht, sich einzeln oder in Gemeinschaft mit anderen schriftlich mit Bitten oder Beschwerden an die zuständigen Stellen und an die Volksvertretung zu wenden. Art. 45c (1): Der Bundestag bestellt einen Petitionsausschuß, dem die Behandlung der nach Artikel 17 an den Bundestag gerichteten Bitten und Beschwerden obliegt.",
    },
  },
  {
    key: "de-public-petition",
    authority: "de",
    name: "Public e-petition to the Bundestag (30,000 co-signatures for a public hearing)",
    appliesTo: ["statute"],
    venue: "legislature",
    openTo: "everyone",
    whoMaySign: "anyone (jedermann), online with a valid e-mail address or by post",
    signatures: {
      count: 30000,
    },
    window: {
      days: 42,
    },
    outcome:
      "If the petition reaches the quorum of 30,000 supporters within the co-signing period, the petitioner is regularly heard at a public committee sitting (Procedural Principles 8.4.4); all petitions are examined under the Committee's Procedural Principles regardless of signatures, and the public is told the result online.",
    source: {
      title:
        "Petitions Committee of the German Bundestag: 'Öffentliche Petitionen, Mitzeichnung und Quorum' and 'Richtlinie für die Behandlung von öffentlichen Petitionen'; English is our translation",
      provision: "Quorum page; Guideline items 1, 8, 11, 12",
      url: "https://epetitionen.bundestag.de/epet/service.$$$.rubrik.oeffentlichePetition.html",
      readOn: "2026-12-01",
    },
    alsoRequired: [
      "Must concern a matter of general interest within the Committee's competence and pass the Committee's admission check before publication",
      "The six-week co-signing period starts with publication",
      "No legal right to have a petition accepted as a public petition",
    ],
    quote: {
      text: "Publication starts the six-week co-signing period (cf. 8.2.1 of the Procedural Principles). ... Quorum: If a petition has reached the quorum of 30,000 supporters within the co-signing period, the petitioner is regularly heard in a public committee sitting (cf. 8.4.4 of the Procedural Principles). Guideline: 1. Public petitions may be submitted by anyone, individually or jointly with others, using the electronic form provided ... 8. The co-signing period ... is six weeks.",
      original:
        "Mit der Veröffentlichung beginnt die sechswöchige Mitzeichnungsfrist (vgl. 8.2.1 der Verfahrensgrundsätze). ... Hat eine Petition innerhalb der Mitzeichnungsfrist das Quorum von 30.000 Unterstützungen erreicht, so wird die Petentin bzw. der Petent regelmäßig in öffentlicher Ausschusssitzung angehört (vgl. 8.4.4 der Verfahrensgrundsätze). Richtlinie: 1. Öffentliche Petitionen können von jedermann einzeln oder in Gemeinschaft mit anderen unter Verwendung des hierfür vorgesehenen elektronischen Formulars an den Petitionsausschuss eingereicht werden. ... 8. Die Mitzeichnungsfrist, in der weitere Personen die öffentliche Petition mitzeichnen oder Diskussionsbeiträge abgeben können, beträgt sechs Wochen.",
    },
  },
  {
    key: "de-constitutional-complaint",
    authority: "de",
    name: "Constitutional complaint to the Federal Constitutional Court (also against a law)",
    appliesTo: ["statute", "ordinance"],
    venue: "authorities",
    openTo: "everyone",
    whoMaySign:
      "everyone (jedermann) who claims that public authority has violated one of their fundamental rights or rights under Art. 20(4), 33, 38, 101, 103 or 104",
    signatures: null,
    window: {
      months: 1,
    },
    outcome:
      "The Federal Constitutional Court decides; its decisions bind the constitutional organs of the Federation and the Länder and all courts and authorities (Art. 94(4)).",
    source: {
      title:
        "Grundgesetz für die Bundesrepublik Deutschland (gesetze-im-internet.de, Federal Ministry of Justice); English is our translation; Bundesverfassungsgerichtsgesetz §§90, 93",
      provision:
        "GG Art. 94(1) no. 4a (numbering as published on gesetze-im-internet.de on 2026-12-01); BVerfGG §90(1), §93",
      url: "https://www.gesetze-im-internet.de/gg/art_94.html",
      readOn: "2026-12-01",
    },
    alsoRequired: [
      "Where legal recourse exists, it must first be exhausted (BVerfGG §90(2)), unless the Court decides at once for matters of general importance",
      "One month from the decision complained of; against a law or an act with no legal recourse: within one year of its entry into force (BVerfGG §93(1),(3))",
    ],
    quote: {
      text: "GG Art. 94(1): The Federal Constitutional Court decides ... 4a. on constitutional complaints, which may be lodged by anyone claiming that public authority has violated one of their fundamental rights or one of their rights under Article 20(4), 33, 38, 101, 103 and 104. BVerfGG §93(1): The constitutional complaint must be lodged and substantiated within one month. ... (3) If the complaint is directed against a law or another act of sovereign power against which no legal recourse is open, it may be lodged only within one year of the law's entry into force or the act's issue.",
      original:
        "Art. 94 (1) Das Bundesverfassungsgericht entscheidet: ... 4a. über Verfassungsbeschwerden, die von jedermann mit der Behauptung erhoben werden können, durch die öffentliche Gewalt in einem seiner Grundrechte oder in einem seiner in Artikel 20 Absatz 4, 33, 38, 101, 103 und 104 enthaltenen Rechte verletzt zu sein; § 93 BVerfGG (1) Die Verfassungsbeschwerde ist binnen eines Monats zu erheben und zu begründen. ... (3) Richtet sich die Verfassungsbeschwerde gegen ein Gesetz oder gegen einen sonstigen Hoheitsakt, gegen den ein Rechtsweg nicht offensteht, so kann die Verfassungsbeschwerde nur binnen eines Jahres seit dem Inkrafttreten des Gesetzes oder dem Erlaß des Hoheitsaktes erhoben werden.",
    },
  },
  {
    key: "de-laender-reorganisation-initiative",
    authority: "de",
    name: "Popular initiative (Volksbegehren) to unify a region's Land membership",
    appliesTo: ["statute"],
    venue: "voters",
    openTo: "voters",
    whoMaySign:
      "persons entitled to vote for the Bundestag in a contiguous, delimited settlement and economic area lying in several Länder with at least one million inhabitants",
    signatures: {
      percent: 10,
      of: "persons in that area entitled to vote for the Bundestag",
    },
    window: null,
    outcome:
      "Within two years a federal law must determine either whether Land membership is changed under Art. 29(2), or that a consultative vote (Volksbefragung) is held in the Länder concerned.",
    source: {
      title:
        "Grundgesetz für die Bundesrepublik Deutschland (gesetze-im-internet.de, Federal Ministry of Justice); English is our translation",
      provision: "Art. 29(4)",
      url: "https://www.gesetze-im-internet.de/gg/art_29.html",
      readOn: "2026-12-01",
    },
    alsoRequired: [
      "Only on the question of a uniform Land membership for that area",
      "Details set by a federal law, which may bar repeating a Volksbegehren within five years (Art. 29(6))",
      "Time to collect signatures: not stated in the Basic Law",
    ],
    quote: {
      text: "If, in a contiguous, delimited settlement and economic area whose parts lie in several Länder and which has at least one million inhabitants, one tenth of those in it entitled to vote for the Bundestag demand by popular initiative that a uniform Land membership be brought about for that area, a federal law shall within two years determine either whether Land membership is changed in accordance with paragraph (2), or that a consultative referendum be held in the Länder concerned.",
      original:
        "Wird in einem zusammenhängenden, abgegrenzten Siedlungs- und Wirtschaftsraum, dessen Teile in mehreren Ländern liegen und der mindestens eine Million Einwohner hat, von einem Zehntel der in ihm zum Bundestag Wahlberechtigten durch Volksbegehren gefordert, daß für diesen Raum eine einheitliche Landeszugehörigkeit herbeigeführt werde, so ist durch Bundesgesetz innerhalb von zwei Jahren entweder zu bestimmen, ob die Landeszugehörigkeit gemäß Absatz 2 geändert wird, oder daß in den betroffenen Ländern eine Volksbefragung stattfindet.",
    },
  },
  {
    key: "il-bill-initiative",
    authority: "il",
    name: "Who may submit a bill to the Knesset (citizens do not hold the right themselves)",
    appliesTo: ["statute", "constitution"],
    venue: "legislature",
    openTo: "members",
    whoMaySign:
      "a Member of the Knesset who is not a minister or deputy minister (private members' bill), the Government (government bill), or, on the topics in Rule 80, a Knesset committee; citizens do not hold the right themselves",
    signatures: null,
    window: null,
    outcome:
      "A bill is debated in three readings (a private members' bill also in a preliminary debate); a law is adopted in the third reading; bills laid on the table are published on the Knesset website.",
    source: {
      title: "Knesset Rules of Procedure, official English translation on knesset.gov.il",
      provision: "Rules 74, 75(a), 80(a)",
      url: "https://main.knesset.gov.il/EN/activity/Documents/RulesOfProcedure/ChapterG1.pdf",
      readOn: "2026-12-01",
    },
    alsoRequired: [
      "A private members' bill needs the approval of the Knesset Presidium and has a preliminary debate before the three readings",
      "Committee bills only from the House Committee, the Constitution, Law and Justice Committee and the State Control Committee, on Basic Laws, the Knesset, its members, elections, parties, party financing and the State Comptroller",
    ],
    quote: {
      text: "74(a) A bill shall be debated in the Knesset in three readings, and a private members' bill – in the preliminary debate as well. A law shall be adopted in the third reading. The provisions of this section shall apply to basic laws as well. (b) A bill shall be presented to the Knesset by a Member of the Knesset (... a private members' bill), or by the Government (... a government bill), and on issues as elaborated in article 80 – by a committee of the Knesset as well (... a bill on behalf of a committee). 75(a) A Member of the Knesset, who is not a minister or a deputy minister, is entitled to submit a private members' bill. 80(a) The House Committee, the Constitution, Law and Justice Committee, and the State Control Committee are entitled to initiate bills in the spheres of their competence ... on the following topics ...: Basic Laws, ... the Knesset, Members of the Knesset, the elections to the Knesset, political parties, party financing, and the State Comptroller.",
    },
  },
  {
    key: "il-basic-law-amendment",
    authority: "il",
    name: "Enacting or changing a Basic Law (entrenched provisions)",
    appliesTo: ["constitution"],
    venue: "legislature",
    openTo: "members",
    whoMaySign:
      "same initiators as any bill (Rule 74(b)); Basic Laws pass the same three readings (Rule 74(a))",
    signatures: null,
    window: null,
    outcome:
      "The Basic Law is changed by a law adopted in the third reading with the majority the entrenched provision requires.",
    source: {
      title:
        "Basic-Law: The Knesset, unofficial English translation on knesset.gov.il (amendments through 24 Jan 2023)",
      provision: "Arts. 4, 45, 46",
      url: "https://main.knesset.gov.il/EN/activity/Documents/BasicLawsPDF/BasicLawTheKnesset.pdf",
      readOn: "2026-12-01",
    },
    alsoRequired: [
      "No general amendment clause; entrenchment is stated provision by provision",
      "Basic Law: The Knesset art. 4 (electoral system) and art. 34 (dissolution): majority of the Knesset Members",
      "Basic Law: The Knesset arts. 9a(a), 44, 45: majority of eighty Members; per art. 46 the special majority is required in first, second and third reading",
      "Basic Law: Freedom of Occupation art. 7: only by a basic-law adopted by a majority of the Knesset Members",
    ],
    quote: {
      text: '4. The Knesset shall be elected in general, national, direct, equal, secret, and proportional elections, in accordance with the Knesset Election Law. This article may not be changed save by a majority of the Knesset Members. ... 45. Article 44, or this article, may not be changed, save by a majority of eighty Members of the Knesset. ... 46. Under this law the majority required to change articles 4, 9a, 34, 44, or 45 shall be required for decisions in the Knesset plenum in first reading, second reading, and third reading. Regarding this article "change" – whether explicit or implicit. [Basic-Law: Freedom of Occupation, 7.] This Basic Law is not to be changed save by a basic-law that was adopted by a majority of the Knesset Members.',
    },
  },
  {
    key: "il-public-petition-knesset",
    authority: "il",
    name: "Petition from the public to the Knesset",
    appliesTo: ["statute"],
    venue: "legislature",
    openTo: "everyone",
    whoMaySign: "the public (the source's term)",
    signatures: null,
    window: null,
    outcome:
      "The House Committee refers petitions presented to the Knesset by the public to the Speaker of the Knesset or to the appropriate committees.",
    source: {
      title: "Knesset Rules of Procedure, official English translation on knesset.gov.il",
      provision: "Rule 100(1)",
      url: "https://main.knesset.gov.il/EN/activity/Documents/RulesOfProcedure/ChapterH1.pdf",
      readOn: "2026-12-01",
    },
    alsoRequired: ["Threshold, form and deadline: not stated in Rule 100"],
    quote: {
      text: "100. These are the Permanent Committees and their Spheres of interest (1) The House Committee: ... referral of petitions presented to the Knesset by the public to the Speaker of the Knesset, or to the appropriate committees; ...",
    },
  },
  {
    key: "il-hcj-petition",
    authority: "il",
    name: "Petition to the High Court of Justice against state authorities",
    appliesTo: ["statute", "ordinance"],
    venue: "authorities",
    openTo: "everyone",
    whoMaySign:
      "not limited in the text opened; the Court deliberates matters where it deems relief necessary for the sake of justice",
    signatures: null,
    window: null,
    outcome:
      "The Supreme Court sitting as High Court of Justice may grant orders to state authorities, local authorities, their officials and other public office holders to act or refrain from acting, and cancel proceedings or rulings given unlawfully by tribunals and quasi-judicial bodies.",
    source: {
      title:
        "Basic-Law: The Judiciary, unofficial English translation on knesset.gov.il (amendments through 1 May 2022)",
      provision: "Art. 15(c), (d)(2)",
      url: "https://main.knesset.gov.il/EN/activity/Documents/BasicLawsPDF/BasicLawTheJudiciary.pdf",
      readOn: "2026-12-01",
    },
    alsoRequired: [
      "Matter not under the jurisdiction of another court or tribunal",
      "Standing rules and deadlines: not stated in Basic-Law: The Judiciary",
    ],
    quote: {
      text: "15(c) The Supreme Court shall also sit as a High Court of Justice. When so sitting it shall deliberate matters, in which it deems it necessary to provide relief for the sake of justice, and are not under the jurisdiction of another court or tribunal. (d) Without prejudice to the generalness of the provisions in clause (c), the Supreme Court sitting as High Court of Justice, is authorized - ... (2) To grant orders to state authorities, to local authorities, to their officials, and to other bodies and persons holding public office under the law, to act or refrain from acting while lawfully exercising their duties, and if they were unlawfully elected or appointed - to refrain from acting;",
    },
  },
  {
    key: "nl-bill",
    authority: "nl",
    name: "Bill (legislative initiative)",
    appliesTo: ["statute"],
    venue: "legislature",
    openTo: "members",
    whoMaySign:
      "the King (government) or the Lower House (Tweede Kamer), introduced by one or more members; citizens do not hold the right themselves",
    signatures: null,
    window: null,
    outcome:
      "Bills presented by the Lower House are introduced in the House by one or more members.",
    source: {
      title:
        "The Constitution of the Kingdom of the Netherlands 2018 (English translation, government.nl)",
      provision: "Art. 82",
      url: "https://www.government.nl/site/binaries/site-content/collections/documents/2019/02/28/the-constitution-of-the-kingdom-of-the-netherlands/WEB_119406_Grondwet_Koninkrijk_ENG.pdf",
      readOn: "2026-12-01",
    },
    quote: {
      text: "1. Bills may be presented by or on behalf of the King or by the Lower House of the States General. ... 3. Bills to be presented by the Lower House or by a joint session of the States General shall be introduced in the House or the joint session as the case may be by one or more members.",
    },
  },
  {
    key: "nl-constitution-amendment",
    authority: "nl",
    name: "Constitutional amendment (two readings)",
    appliesTo: ["constitution"],
    venue: "legislature",
    openTo: "members",
    whoMaySign:
      "proposed by Act of Parliament (government or members of the Lower House); citizens do not hold the right themselves; no referendum",
    signatures: null,
    window: null,
    outcome:
      "An Act declares the amendment will be considered; the Tweede Kamer elected after its publication considers it in second reading, then the Eerste Kamer; each may adopt it only with at least two thirds of the votes cast.",
    source: {
      title:
        "Staatsblad 2022, 335 (Wet van 6 juli 2022, herijking Grondwetsherzieningsprocedure), amending Art. 137 Grondwet; Art. 137(1) from the government.nl English translation (2018)",
      provision: "Art. 137",
      url: "https://zoek.officielebekendmakingen.nl/stb-2022-335.pdf",
      readOn: "2026-12-01",
    },
    alsoRequired: [
      "second reading by the Lower House elected after the first-reading Act is published, then by the Senate, each with at least two thirds of the votes cast",
      "a proposal lapses if that Lower House takes no decision on it",
    ],
    quote: {
      text: "1. An Act of Parliament shall be passed stating that an amendment to the Constitution in the form proposed shall be considered. [para. 3 as amended 2022:] The Lower House elected after publication of the Act referred to in paragraph 1 considers the proposal in second reading. If this Lower House takes no decision on the proposal, it lapses by operation of law. Once it has adopted the proposal, the Senate considers it in second reading. Both Houses may adopt the proposal only with at least two thirds of the votes cast.",
      original:
        "3. De Tweede Kamer die wordt gekozen na de bekendmaking van de wet, bedoeld in het eerste lid, overweegt in tweede lezing het voorstel tot verandering, bedoeld in het eerste lid. Indien deze Tweede Kamer geen besluit neemt over het voorstel, vervalt dit van rechtswege. Zodra zij het voorstel heeft aangenomen, overweegt de Eerste Kamer dit in tweede lezing. De beide kamers kunnen het voorstel tot verandering alleen aannemen met ten minste twee derden van het aantal uitgebrachte stemmen.",
    },
  },
  {
    key: "nl-petition",
    authority: "nl",
    name: "Petition to the competent authorities",
    appliesTo: ["statute", "ordinance", "decree"],
    venue: "authorities",
    openTo: "everyone",
    whoMaySign: "everyone",
    signatures: null,
    window: null,
    outcome: "Not stated in the Constitution (the article grants the right to submit).",
    source: {
      title:
        "The Constitution of the Kingdom of the Netherlands 2018 (English translation, government.nl)",
      provision: "Art. 5",
      url: "https://www.government.nl/site/binaries/site-content/collections/documents/2019/02/28/the-constitution-of-the-kingdom-of-the-netherlands/WEB_119406_Grondwet_Koninkrijk_ENG.pdf",
      readOn: "2026-12-01",
    },
    alsoRequired: ["in writing", "language: not stated in the Constitution"],
    quote: {
      text: "Everyone shall have the right to submit petitions in writing to the competent authorities.",
    },
  },
  {
    key: "nl-tk-burgerinitiatief",
    authority: "nl",
    name: "Citizens' initiative to the Tweede Kamer (burgerinitiatief)",
    appliesTo: ["statute", "other"],
    venue: "legislature",
    openTo: "voters",
    whoMaySign:
      "natural persons entitled to vote in Tweede Kamer elections (initiators and supporters)",
    signatures: {
      count: 40000,
    },
    window: {
      months: 12,
    },
    outcome:
      "The Committee on Petitions and Citizens' Initiatives examines whether it meets the requirements and reports to the House with a clear conclusion or proposal for handling; per the Tweede Kamer's own page, if it meets the conditions the House holds a debate on the proposal.",
    source: {
      title:
        "Regeling van de commissie voor de Verzoekschriften en de Burgerinitiatieven (Tweede Kamer, 31 March 2021); Tweede Kamer page 'Een burgerinitiatief starten'",
      provision: "Arts. 1, 4, 5, 8",
      url: "https://tweedekamer.nl/sites/default/files/2024-07/rvo_regeling_commissie_verzoekschriften_en_burgerinitiatieven_31_maart_2021.pdf",
      readOn: "2026-12-01",
    },
    alsoRequired: [
      "signed by the initiators with name, date of birth, nationality and address",
      "each supporter gives name, address, date of birth, nationality and date of support",
      "a precise description and reasoning of the proposal",
      "may not concern: a matter of a decentralised government; a question, complaint or objection about government policy; a subject the House decided less than two years earlier (unless sufficiently concrete new facts); taxes and budgets; matters contrary to the Constitution or good morals",
      "language: not stated in the Regeling",
    ],
    cannotChange:
      "taxes and budgets; matters contrary to the Constitution; decentralised-government matters",
    quote: {
      text: "A citizens' initiative may only be submitted or supported by natural persons entitled to vote for the members of the Tweede Kamer. ... an annex showing that at least 40,000 other persons, in the year preceding the date on which the committee received the citizens' initiative, gave their support to the proposal ... The committee examines whether a citizens' initiative meets the requirements set for it and reports on this to the House. [tweedekamer.nl:] If so, the Tweede Kamer will hold a debate on your proposal.",
      original:
        "1. Een burgerinitiatief kan slechts worden ingediend of ondersteund door natuurlijke personen die gerechtigd zijn tot verkiezing van de leden van de Tweede Kamer. 2. ... b. een bijlage waaruit blijkt dat ten minste 40.000 andere personen in het jaar voorafgaand aan de datum waarop het burgerinitiatief door de commissie ontvangen is hun steun aan het voorstel hebben gegeven onder vermelding van hun naam, adres, geboortedatum en nationaliteit, alsmede de datum waarop zij hun steun hebben gegeven; ... 3. Een burgerinitiatief kan niet betrekking hebben op: a. een aangelegenheid van een decentrale overheid; b. een vraag over, klacht over, of bezwaar tegen het regeringsbeleid; c. een onderwerp waarover korter dan twee jaar voor de indiening van het burgerinitiatief door de Kamer een besluit is genomen, tenzij er voldoende concrete nieuwe feiten en omstandigheden zijn ...; d. belastingen en begrotingen; e. zaken die in strijd zijn met de Grondwet of de goede zeden. [Art. 5(1)] De commissie onderzoekt of een burgerinitiatief voldoet aan de daaraan gestelde vereisten en brengt daarover verslag uit aan de Kamer. [tweedekamer.nl] Als dat zo is, dan gaat de Tweede Kamer een debat houden over uw voorstel.",
    },
  },
  {
    key: "nl-tk-verzoekschrift",
    authority: "nl",
    name: "Petition to the Tweede Kamer on government conduct (verzoekschrift)",
    appliesTo: ["decree", "other"],
    venue: "legislature",
    openTo: "everyone",
    whoMaySign: "the petitioner (or an authorised representative) with a personal interest",
    signatures: null,
    window: null,
    outcome:
      "If admissible, the committee sends a copy to the most concerned minister asking for information, forwards it to the petitioner and lets both respond; it reports with a clear conclusion.",
    source: {
      title:
        "Regeling van de commissie voor de Verzoekschriften en de Burgerinitiatieven (Tweede Kamer, 31 March 2021)",
      provision: "Arts. 1-3, 8",
      url: "https://tweedekamer.nl/sites/default/files/2024-07/rvo_regeling_commissie_verzoekschriften_en_burgerinitiatieven_31_maart_2021.pdf",
      readOn: "2026-12-01",
    },
    alsoRequired: [
      "name and address, reasons, and the petitioner's personal interest",
      "not about a decentralised government, a matter open to objection/appeal or decided by a court, or one the National Ombudsman is investigating",
      "language: not stated in the Regeling",
    ],
    quote: {
      text: "If the committee considers that a petition qualifies for handling, it sends a copy to the most concerned minister, asking him to provide the committee with information.",
      original:
        "5. Indien de commissie van oordeel is dat een verzoekschrift voor behandeling in aanmerking komt, zendt zij een afschrift daarvan aan de meest betrokken minister, met het verzoek om de commissie inlichtingen te verstrekken.",
    },
  },
  {
    key: "nl-gm0363-burgerinitiatief",
    authority: "nl",
    name: "Amsterdam: citizens' agenda initiative to the city council (burgerinitiatief)",
    appliesTo: ["ordinance", "other"],
    venue: "legislature",
    openTo: "voters",
    whoMaySign: "people entitled to vote for the Amsterdam council (kiesgerechtigden)",
    signatures: {
      count: 200,
    },
    window: null,
    outcome:
      "The council decides at its next meeting (at least two weeks after submission) whether to put it on the agenda; if granted it is scheduled for the next meeting, where the initiator may explain it orally; the decision is announced to the initiator.",
    source: {
      title:
        "Gemeenteblad Amsterdam 2022, 103030 (amendment of the Reglement van orde gemeenteraad en raadscommissies Amsterdam)",
      provision: "Reglement van orde arts. 87-91",
      url: "https://zoek.officielebekendmakingen.nl/gmb-2022-103030.pdf",
      readOn: "2026-12-01",
    },
    alsoRequired: [
      "full name, address, date of birth and signature of the initiator and of each supporter, on a list or website",
      "excluded: council decisions under two years old it would substantially affect, items already on the agenda, objections/litigation, individual appointments, budget and accounts, municipal rates and taxes, zoning plans, matters without council discretion",
      "language: not stated",
      "source is the 2022 amendment of the council's rules of procedure; later amendments not checked (lokaleregelgeving.overheid.nl blocked by a browser challenge)",
    ],
    quote: {
      text: "A voter may submit a citizens' initiative on a matter within the council's competence. ... A citizens' initiative is supported by at least 200 voters. ... If the council grants the request, it places the citizens' initiative proposal on the agenda of the next council meeting.",
      original:
        "1. Een kiesgerechtigde kan een burgerinitiatief indienen over een aangelegenheid die onder de bevoegdheid van de raad valt. ... Artikel 89: 1. Een burgerinitiatief wordt ondersteund door ten minste 200 kiesgerechtigden. ... Artikel 91: 3. Indien de raad het verzoek toewijst, dan agendeert hij het burgerinitiatiefvoorstel voor de eerstvolgende vergadering van de raad. 4. ... De verzoeker of zijn plaatsvervanger heeft tijdens deze vergadering de gelegenheid om zijn burgerinitiatiefvoorstel mondeling nader toe te lichten.",
    },
  },
  {
    key: "nl-gm0363-referendum",
    authority: "nl",
    name: "Amsterdam: referendum on a draft council or intended executive decision (with optional alternative citizens' proposal)",
    appliesTo: ["ordinance", "other"],
    venue: "voters",
    openTo: "voters",
    whoMaySign: "people entitled to vote for the Amsterdam council, 3 to 7 of them as initiators",
    signatures: {
      count: 10000,
    },
    window: {
      days: 70,
    },
    outcome:
      "Granting the introductory request suspends the decision; on a sufficient definitive request the council decides on holding a referendum, held 5-10 months later; the council takes a decision on the subject if possible with the result, and at the latest two months after the referendum (the ordinance does not make the result binding).",
    source: {
      title: "Referendumverordening Amsterdam, Gemeenteblad 2025, 279301 (30 June 2025)",
      provision: "Arts. 2-3, 7-15, 16-18, 38",
      url: "https://zoek.officielebekendmakingen.nl/gmb-2025-279301.pdf",
      readOn: "2026-12-01",
    },
    alsoRequired: [
      "introductory request with at least 1,000 supporting statements, filed in writing at least seven days before the council meeting that discusses the draft decision",
      "then a definitive request with at least 10,000 supporting statements within ten weeks (introductory signatures do not count)",
      "support on paper or digitally via the municipal website",
      "excluded: objection decisions, appointments, budget/accounts, rates and taxes, zoning plans, decisions without discretion, and others the council exempts",
      "for an alternative citizens' proposal: title, summary of at most 200 words, reasoned proposal of at most 2,500 words, one subject",
      "language: not stated",
    ],
    cannotChange: "budget, municipal rates and taxes, zoning plans (Art. 3)",
    quote: {
      text: "An introductory request is supported by at least 1,000 supporting statements from persons entitled to vote ... A definitive request is submitted to the chair of the council within ten weeks. ... A definitive request is supported by at least 10,000 supporting statements ... If possible the council, at the same time ..., but no later than two months after the referendum has been held, takes a decision on the subject of the referendum.",
      original:
        "Artikel 8: 1. Een inleidend verzoek wordt ondersteund door ten minste 1.000 ondersteuningsverklaringen van personen die kiesgerechtigd zijn ... Artikel 11: 2. Een definitief verzoek wordt binnen tien weken ingediend bij de voorzitter van de raad. Artikel 12: 1. Een definitief verzoek wordt ondersteund door ten minste 10.000 ondersteuningsverklaringen ... Artikel 15: 5. Zo mogelijk neemt de raad tegelijkertijd met de uitspraak als bedoeld in het derde lid, maar niet later dan twee maanden nadat het referendum is gehouden, een besluit over het onderwerp van het referendum.",
    },
  },
  {
    key: "nl-gm0363-volksinitiatief",
    authority: "nl",
    name: "Amsterdam: popular initiative (volksinitiatief), with referendum if the council rejects it",
    appliesTo: ["ordinance", "other"],
    venue: "voters",
    openTo: "voters",
    whoMaySign: "people entitled to vote for the Amsterdam council, 3 to 7 of them as initiators",
    signatures: {
      count: 1000,
    },
    window: null,
    outcome:
      "The council puts it on its agenda within two months and hears the initiators; if adopted the procedure ends; if not adopted (and no compromise), initiators may file a definitive request (10,000) for a referendum, possibly against a council alternative; the council decides on the subject no later than two months after the vote.",
    source: {
      title: "Referendumverordening Amsterdam, Gemeenteblad 2025, 279301 (30 June 2025)",
      provision: "Arts. 29-37",
      url: "https://zoek.officielebekendmakingen.nl/gmb-2025-279301.pdf",
      readOn: "2026-12-01",
    },
    alsoRequired: [
      "title, summary of at most 200 words, reasoned proposal of at most 2,500 words, one subject, not about a council decision under five years old",
      "for the follow-up referendum: definitive request with at least 10,000 supporting statements within ten weeks",
      "support on paper or digitally",
      "language: not stated",
    ],
    cannotChange: "budget, municipal rates and taxes, zoning plans (Art. 3)",
    quote: {
      text: "The council places a popular initiative for which an introductory request has been granted on the agenda of its meeting within two months. At that meeting the initiators are heard. ... If the council does not adopt the popular initiative, or does not reach agreement with the initiators, the initiators may submit a definitive request for holding a referendum.",
      original:
        "Artikel 30: 1. Een inleidend verzoek wordt ondersteund door ten minste 1.000 ondersteuningsverklaringen ... Artikel 31: 4. De raad plaatst een volksinitiatief waarvoor een inleidend verzoek is ingewilligd binnen twee maanden op de agenda van zijn vergadering. Tijdens deze vergadering worden de initiatiefnemers als bedoeld in artikel 29 gehoord. ... 6. Indien de raad het volksinitiatief niet aanneemt, dan wel niet tot overeenstemming komt met de initiatiefnemers, dan kunnen de initiatiefnemers een definitief verzoek tot het houden van een referendum indienen. Artikel 34: 1. Een definitief verzoek wordt ondersteund door ten minste 10.000 ondersteuningsverklaringen ...",
    },
  },
  {
    key: "be-bill",
    authority: "bel",
    name: "Bill (legislative initiative)",
    appliesTo: ["statute"],
    venue: "legislature",
    openTo: "members",
    whoMaySign:
      "each branch of the federal legislative power (the King, the Chamber, the Senate for Art. 77 matters); citizens do not hold the right themselves",
    signatures: null,
    window: null,
    outcome:
      "Government bills on Art. 78 matters are tabled in the Chamber of Representatives and then sent to the Senate.",
    source: {
      title:
        "Constitution coordonnée du 17 février 1994 (Justel, ejustice.just.fgov.be); English from constituteproject.org",
      provision: "Art. 75",
      url: "https://www.ejustice.just.fgov.be/cgi_loi/change_lg.pl?language=fr&la=F&cn=1994021730&table_name=loi",
      readOn: "2026-12-01",
    },
    quote: {
      text: "Each branch of the federal legislative power has the right to propose legislation. However, the Senate can only exercise this right with respect to the matters described in Article 77.",
      original:
        "Le droit d'initiative appartient à chacune des branches du pouvoir législatif fédéral. Le droit d'initiative du Sénat est cependant limité aux matières visées à l'article 77. Pour les matières visées à l'article 78, les projets de loi soumis aux Chambres à l'initiative du Roi, sont déposés à la Chambre des représentants et transmis ensuite au Sénat.",
    },
  },
  {
    key: "be-constitution-revision",
    authority: "bel",
    name: "Constitutional revision (declaration, dissolution, two-thirds)",
    appliesTo: ["constitution"],
    venue: "legislature",
    openTo: "members",
    whoMaySign:
      "the federal legislative power declares which provisions are open to revision; citizens do not hold the right themselves; no referendum",
    signatures: null,
    window: null,
    outcome:
      "The new Houses decide, in common accord with the King, on the points submitted for revision; no change is adopted without at least two thirds of the votes cast.",
    source: {
      title:
        "Constitution coordonnée du 17 février 1994 (Justel, ejustice.just.fgov.be); English from constituteproject.org",
      provision: "Art. 195",
      url: "https://www.ejustice.just.fgov.be/cgi_loi/change_lg.pl?language=fr&la=F&cn=1994021730&table_name=loi",
      readOn: "2026-12-01",
    },
    alsoRequired: [
      "both Houses are dissolved after the declaration; the new Houses decide with the King",
      "quorum of two thirds of members present and two thirds of votes cast",
      "a transitional provision lets the Houses elected on 9 June 2024 revise Arts. 36, 74, 100(2), 143(2) and 198 only in the direction it states",
    ],
    quote: {
      text: "The federal legislative power has the right to declare that there are reasons to revise such constitutional provision as it determines. Following such a declaration, the two Houses are automatically dissolved. Two new Houses are then convened, in accordance with Article 46. These Houses make decisions, in common accord with the King, on the points submitted for revision. In this case, the Houses can only debate provided that at least two thirds of the members who make up each House are present; and no change is adopted unless it is supported by at least two thirds of the votes cast.",
      original:
        "Le pouvoir législatif fédéral a le droit de déclarer qu'il y a lieu à la révision de telle disposition constitutionnelle qu'il désigne. Après cette déclaration, les deux Chambres sont dissoutes de plein droit. Il en sera convoqué deux nouvelles, conformément à l'article 46. Ces Chambres statuent, d'un commun accord avec le Roi, sur les points soumis à la révision. Dans ce cas, les Chambres ne pourront délibérer si deux tiers au moins des membres qui composent chacune d'elles ne sont présents; et nul changement ne sera adopté s'il ne réunit au moins les deux tiers des suffrages.",
    },
  },
  {
    key: "be-language-areas",
    authority: "bel",
    name: "Changing the boundaries of the language areas (special-majority law)",
    appliesTo: ["statute"],
    venue: "legislature",
    openTo: "members",
    whoMaySign: "members of the federal Houses; citizens do not hold the right themselves",
    signatures: null,
    window: null,
    outcome:
      "The boundaries of the four language areas may be changed or corrected only by such a law.",
    source: {
      title:
        "Constitution coordonnée du 17 février 1994 (Justel, ejustice.just.fgov.be); English from constituteproject.org",
      provision: "Art. 4",
      url: "https://www.ejustice.just.fgov.be/cgi_loi/change_lg.pl?language=fr&la=F&cn=1994021730&table_name=loi",
      readOn: "2026-12-01",
    },
    alsoRequired: [
      "majority of votes in each linguistic group of each House, with a majority of each group's members present, and total yes votes in the two groups at least two thirds of votes cast",
    ],
    quote: {
      text: "The boundaries of the four linguistic regions can only be changed or corrected by a law passed by a majority of the votes cast in each linguistic group in each House, on condition that a majority of the members of each group is present and provided that the total number of votes in favour that are cast in the two linguistic groups is equal to at least two thirds of the votes cast.",
      original:
        "Les limites des quatre régions linguistiques ne peuvent être changées ou rectifiées que par une loi adoptée à la majorité des suffrages dans chaque groupe linguistique de chacune des Chambres, à la condition que la majorité des membres de chaque groupe se trouve réunie et pour autant que le total des votes positifs émis dans les deux groupes linguistiques atteigne les deux tiers des suffrages exprimés.",
    },
  },
  {
    key: "be-petition",
    authority: "bel",
    name: "Petition to public authorities",
    appliesTo: ["statute", "ordinance", "decree"],
    venue: "authorities",
    openTo: "everyone",
    whoMaySign: "everyone; only constituted authorities may petition in a collective name",
    signatures: null,
    window: null,
    outcome: "Not stated in Art. 28 (the article grants the right to address petitions).",
    source: {
      title:
        "Constitution coordonnée du 17 février 1994 (Justel, ejustice.just.fgov.be); English from constituteproject.org",
      provision: "Art. 28",
      url: "https://www.ejustice.just.fgov.be/cgi_loi/change_lg.pl?language=fr&la=F&cn=1994021730&table_name=loi",
      readOn: "2026-12-01",
    },
    alsoRequired: ["signed by one or more persons", "language: not stated in the Constitution"],
    quote: {
      text: "Everyone has the right to address petitions signed by one or more persons to the public authorities.",
      original:
        "Chacun a le droit d'adresser aux autorités publiques des pétitions signées par une ou plusieurs personnes. Les autorités constituées ont seules le droit d'adresser des pétitions en nom collectif.",
    },
  },
  {
    key: "be-chamber-petition-hearing",
    authority: "bel",
    name: "Petition to the Chamber of Representatives with right to be heard",
    appliesTo: ["statute", "other"],
    venue: "legislature",
    openTo: "everyone",
    whoMaySign:
      "natural persons domiciled in Belgium aged 16 or over (and Belgians aged 16+ registered at Belgian consular posts)",
    signatures: {
      count: 25000,
    },
    window: null,
    outcome:
      "The Committee on Petitions checks the conditions; if met it sends the petition to the competent committee, which fixes a hearing of the main petitioner (or one he designates) and reports; the Chamber may debate the report in plenary. If not met, the committee may refer it to the minister (written explanation within six weeks), the federal Ombudsmen or a committee, table it, or file it.",
    source: {
      title:
        "Loi du 2 mai 2019 relative aux pétitions adressées à la Chambre des représentants (annex to the Chamber Rules, update MB 17 Feb 2023); Règlement de la Chambre (June 2026 edition)",
      provision: "Law Arts. 3, 4, 4/1; Rules Arts. 142-143",
      url: "https://www.lachambre.be/kvvcr/pdf_sections/publications/reglement/p%C3%A9titions_02_loi_2_mai_2019_vmb20230217.pdf",
      readOn: "2026-12-01",
    },
    alsoRequired: [
      "at least 14,500 from the Flemish Region, 2,500 from Brussels-Capital and 8,000 from the Walloon Region",
      "submitted in writing (Chamber forms) or electronically via eID, with signers' national register numbers",
      "a concrete question, consistent with the ECHR, within federal competence or aimed at federal interests",
      "name, first names, date of birth and residence of each petitioner",
      "language: not stated in the law of 2 May 2019 or the Chamber Rules",
    ],
    quote: {
      text: "The main petitioner, or any other petitioner designated by him, has the right to be heard by the Chamber of Representatives, in accordance with its Rules, if the petition: 1° is sufficiently supported, namely sent by at least 25,000 natural persons domiciled in Belgium and aged 16, of whom at least 14,500 domiciled in the Flemish Region, 2,500 in the Brussels-Capital Region and 8,000 in the Walloon Region; ... 3° formulates a concrete question; 4° complies with the European Convention ...; 5° falls within the competence of the federal State or concerns its interests.",
      original:
        "Le pétitionnaire principal ou tout autre pétitionnaire désigné à cette fin par lui a le droit d'être entendu par la Chambre des représentants, selon les modalités déterminées par son règlement, si la pétition: 1° est suffisamment soutenue, à savoir adressée par au moins 25 000 personnes physiques domiciliées en Belgique et âgées de 16 ans accomplis, dont au moins 14 500 domiciliées dans la Région flamande, 2 500 dans la Région de Bruxelles-Capitale et 8 000 dans la Région wallonne; ... 3° formule une question concrète; 4° est conforme à la Convention européenne de sauvegarde des droits de l'homme et des libertés fondamentales; 5° relève de la compétence de l'État fédéral ou vise ses intérêts. [Règlement art. 143.2] Lorsque les conditions pour être entendu comme pétitionnaire sont réunies, la commission des Pétitions renvoie la pétition à la commission compétente pour la matière à laquelle la pétition se rapporte. ... La commission compétente fixe la date, l'heure et le lieu de l'audition ...",
    },
  },
  {
    key: "be-vlg-petition",
    authority: "bel",
    name: "Flemish Parliament: petition (verzoekschrift)",
    appliesTo: ["decree", "other"],
    venue: "legislature",
    openTo: "everyone",
    whoMaySign:
      "anyone; no age or nationality requirements; each petitioner signs with name and first name; not in a collective name",
    signatures: null,
    window: null,
    outcome:
      "Not stated in the source opened beyond that the petition is addressed to the President of the Flemish Parliament.",
    source: {
      title: "Vlaanderen.be: Een verzoekschrift indienen bij het Vlaams Parlement",
      provision: "web page",
      url: "https://www.vlaanderen.be/vlaams-parlement/een-verzoekschrift-indienen-bij-het-vlaams-parlement",
      readOn: "2026-12-01",
    },
    alsoRequired: [
      "authentic signatures: internet petitions are not valid",
      "a concrete request on Flemish policy or a decree; not about a court ruling or a federal competence",
      "hearing threshold: not stated in the source opened (the Flemish Parliament's Rules at vlaamsparlement.be were behind a Cloudflare block)",
      "language: not stated in the source opened",
    ],
    quote: {
      text: "Anyone can submit a petition. There are no requirements as to age or nationality. Internet petitions are not valid because they do not contain authentic signatures.",
      original:
        "Iedereen kan een verzoekschrift indienen. Er zijn geen vereisten over leeftijd of nationaliteit. Internetpetities zijn niet geldig omdat ze geen authentieke handtekeningen bevatten.",
    },
  },
  {
    key: "be-wal-petition-hearing",
    authority: "bel",
    name: "Walloon Parliament: petition with right to be heard",
    appliesTo: ["decree", "other"],
    venue: "legislature",
    openTo: "everyone",
    whoMaySign:
      "people aged 16 or over giving name, first name, date of birth and domicile (residence in Wallonia not stated)",
    signatures: {
      count: 1000,
    },
    window: null,
    outcome:
      "The author (first signatory) or a co-signer he designates is heard by Parliament; the author has a right to a reply within six months of filing; Parliament may refer petitions to the Government, which must explain their content when asked.",
    source: {
      title:
        "Décret du 3 septembre 2020 précisant les modalités du droit pour l'auteur d'une pétition d'être entendu (Wallex, version from 24/12/2021); Décret spécial du 3 septembre 2020 modifiant l'article 41 de la loi spéciale du 8 août 1980",
      provision: "Decree Art. 2; special law Art. 41",
      url: "https://wallex.wallonie.be/sites/wallex/contents/acts/35/35324.html",
      readOn: "2026-12-01",
    },
    alsoRequired: [
      "a concrete question on a subject within the Region's competence (Art. 138 Constitution matters by a separate decree)",
      "not contrary to human rights and fundamental freedoms",
      "language: not stated in the decree",
    ],
    quote: {
      text: "To open the right to be heard by Parliament, a petition must be signed by at least one thousand signatories aged sixteen or over, having given their name, first name, date of birth and domicile. [special law Art. 41, via https://wallex.wallonie.be/sites/wallex/contents/acts/35/35407.html:] The author of a petition has the right to a reply within six months following the filing of the petition.",
      original:
        "Pour ouvrir le droit à être entendu par le Parlement, une pétition doit être signée par au moins mille signataires âgés de seize ans accomplis (ayant indiqué leurs nom, prénom, date de naissance et domicile). ... L'auteur d'une pétition a droit à une réponse dans les six mois suivant l'introduction de la pétition.",
    },
  },
  {
    key: "be-bru-petition-hearing",
    authority: "bel",
    name: "Brussels Parliament: petition with right to be heard",
    appliesTo: ["ordinance", "other"],
    venue: "legislature",
    openTo: "everyone",
    whoMaySign:
      "persons aged 16 or over domiciled in the Brussels-Capital Region (for the hearing threshold)",
    signatures: {
      count: 1000,
    },
    window: null,
    outcome:
      "The author has the right to be heard; the competent committee rules on admissibility and decides whether the request cannot be or has been answered in debate, is referred to the Government or Collège réuni for explanations, and/or is handled as a petition; the author is entitled to a reply within six months at the latest.",
    source: {
      title: "Parlement bruxellois: Pétitions",
      provision: "web page",
      url: "https://www.parlement.brussels/petitions/",
      readOn: "2026-12-01",
    },
    alsoRequired: [
      "signed at least by the petitioner, with legible full name, domicile and date of birth",
      "legal basis beyond Art. 28 of the Constitution not named on the page",
      "language: not stated on the page",
    ],
    quote: {
      text: "[The petition] reaches the number of 1,000 signatures of persons domiciled on the territory of the Brussels-Capital Region, aged sixteen or over ... [the author is entitled to a reply] at the latest within 6 months.",
      original:
        "atteint le nombre de 1.000 signatures de personnes domiciliées sur le territoire de la Région de Bruxelles-capitale ... âgées de seize ans accomplis ... au plus tard dans les 6 mois",
    },
  },
  {
    key: "br-bill",
    authority: "br",
    name: "Introducing a bill (legislative initiative)",
    appliesTo: ["statute"],
    venue: "legislature",
    openTo: "members",
    whoMaySign:
      "any member or committee of the Chamber of Deputies, the Federal Senate or the National Congress; the President of the Republic; the Supreme Federal Court; the Higher Courts; the Prosecutor-General of the Republic; and citizens, in the form and cases the Constitution provides",
    signatures: null,
    window: null,
    outcome: "the bill follows the legislative process of Arts. 61–69",
    source: {
      title: "Constituição da República Federativa do Brasil de 1988 (Planalto, texto compilado)",
      provision: "Art. 61, caput and §1",
      url: "https://www.planalto.gov.br/ccivil_03/constituicao/constituicao.htm",
      readOn: "2026-12-01",
    },
    cannotChange:
      "Art. 61 §1 reserves certain bills (armed forces strength, creation of public posts, administrative organisation, etc.) to the private initiative of the President",
    quote: {
      text: "The initiative of complementary and ordinary laws belongs to any member or Committee of the Chamber of Deputies, of the Federal Senate or of the National Congress, to the President of the Republic, to the Supreme Federal Court, to the Higher Courts, to the Prosecutor-General of the Republic and to citizens, in the form and cases provided in this Constitution.",
      original:
        "A iniciativa das leis complementares e ordinárias cabe a qualquer membro ou Comissão da Câmara dos Deputados, do Senado Federal ou do Congresso Nacional, ao Presidente da República, ao Supremo Tribunal Federal, aos Tribunais Superiores, ao Procurador-Geral da República e aos cidadãos, na forma e nos casos previstos nesta Constituição.",
    },
  },
  {
    key: "br-popular-bill",
    authority: "br",
    name: "Popular bill initiative (iniciativa popular)",
    appliesTo: ["statute"],
    venue: "legislature",
    openTo: "voters",
    whoMaySign: "the national electorate (eleitorado nacional)",
    signatures: {
      percent: 1,
      of: "national electorate, spread over at least five States with no less than 0.3% of the electors of each of them",
    },
    window: null,
    outcome:
      "The bill may not be rejected for a defect of form; the Chamber of Deputies corrects drafting defects and, having verified the requirements, gives it course under its Internal Rules (Lei 9.709 Arts. 13 §2 and 14). A time limit for collecting signatures is not stated in the Constitution or in Lei 9.709.",
    source: {
      title:
        "Constituição da República Federativa do Brasil de 1988 (Planalto, texto compilado); Lei nº 9.709, de 18 de novembro de 1998 (Planalto)",
      provision: "CF Art. 61 §2; Lei 9.709 Arts. 13–14",
      url: "https://www.planalto.gov.br/ccivil_03/constituicao/constituicao.htm",
      readOn: "2026-12-01",
    },
    alsoRequired: [
      "the bill must be confined to a single subject (Lei 9.709 Art. 13 §1)",
      "presented to the Chamber of Deputies",
    ],
    quote: {
      text: "Popular initiative may be exercised by presenting to the Chamber of Deputies a bill signed by at least one per cent of the national electorate, distributed over at least five States, with no less than three tenths of one per cent of the electors of each of them.",
      original:
        "A iniciativa popular pode ser exercida pela apresentação à Câmara dos Deputados de projeto de lei subscrito por, no mínimo, um por cento do eleitorado nacional, distribuído pelo menos por cinco Estados, com não menos de três décimos por cento dos eleitores de cada um deles. (CF art. 61 §2) — O projeto de lei de iniciativa popular não poderá ser rejeitado por vício de forma, cabendo à Câmara dos Deputados, por seu órgão competente, providenciar a correção de eventuais impropriedades de técnica legislativa ou de redação. (Lei 9.709 art. 13 §2)",
    },
  },
  {
    key: "br-constitution-amendment",
    authority: "br",
    name: "Amending the Constitution",
    appliesTo: ["constitution"],
    venue: "legislature",
    openTo: "members",
    whoMaySign:
      "one third, at least, of the members of the Chamber of Deputies or of the Federal Senate; the President of the Republic; more than half of the Legislative Assemblies of the units of the Federation, each by a relative majority of its members. Citizens do not hold the right themselves.",
    signatures: null,
    window: null,
    outcome:
      "promulgated by the Boards of the Chamber of Deputies and the Federal Senate; no referendum is required by Art. 60",
    source: {
      title: "Constituição da República Federativa do Brasil de 1988 (Planalto, texto compilado)",
      provision: "Art. 60",
      url: "https://www.planalto.gov.br/ccivil_03/constituicao/constituicao.htm",
      readOn: "2026-12-01",
    },
    alsoRequired: [
      "discussed and voted in each House of the National Congress in two rounds, approved if it obtains three fifths of the votes of the members in both",
      "no amendment during federal intervention, state of defence or state of siege",
    ],
    cannotChange:
      "No proposal tending to abolish: the federative form of State; direct, secret, universal and periodic vote; the separation of Powers; individual rights and guarantees (Art. 60 §4)",
    quote: {
      text: "The Constitution may be amended on the proposal of: I – one third, at least, of the members of the Chamber of Deputies or of the Federal Senate; II – the President of the Republic; III – more than half of the Legislative Assemblies of the units of the Federation, each of them expressing itself by the relative majority of its members.",
      original:
        "A Constituição poderá ser emendada mediante proposta: I - de um terço, no mínimo, dos membros da Câmara dos Deputados ou do Senado Federal; II - do Presidente da República; III - de mais da metade das Assembléias Legislativas das unidades da Federação, manifestando-se, cada uma delas, pela maioria relativa de seus membros.",
    },
  },
  {
    key: "br-plebiscite-referendum",
    authority: "br",
    name: "National plebiscite or referendum",
    appliesTo: ["statute", "constitution", "decree"],
    venue: "voters",
    openTo: "members",
    whoMaySign:
      "proposal of at least one third of the members of either House of the National Congress; convened by legislative decree (Congress has exclusive competence to authorise referendums and convene plebiscites)",
    signatures: null,
    window: {
      days: 30,
    },
    outcome:
      "approved or rejected by simple majority, according to the result certified by the Superior Electoral Court (Lei 9.709 Art. 10); once a plebiscite is convened, the bill or measure on that matter is suspended until the result is proclaimed (Art. 9)",
    source: {
      title: "Lei nº 9.709, de 18 de novembro de 1998 (Planalto)",
      provision: "Arts. 2, 3, 9, 10, 11; CF Arts. 14 I–II and 49 XV",
      url: "https://www.planalto.gov.br/ccivil_03/leis/l9709.htm",
      readOn: "2026-12-01",
    },
    alsoRequired: [
      "a referendum may be convened within thirty days of the promulgation of the law or administrative measure concerned (Lei 9.709 Art. 11)",
    ],
    quote: {
      text: "On questions of national relevance, within the competence of the Legislative or Executive Power, and in the case of §3 of Art. 18 of the Federal Constitution, the plebiscite and the referendum are convened by legislative decree, on the proposal of at least one third of the members of either House of the National Congress.",
      original:
        "Nas questões de relevância nacional, de competência do Poder Legislativo ou do Poder Executivo, e no caso do § 3o do art. 18 da Constituição Federal, o plebiscito e o referendo são convocados mediante decreto legislativo, por proposta de um terço, no mínimo, dos membros que compõem qualquer das Casas do Congresso Nacional, de conformidade com esta Lei.",
    },
  },
  {
    key: "br-petition",
    authority: "br",
    name: "Right of petition to public authorities",
    appliesTo: ["statute", "ordinance", "decree"],
    venue: "authorities",
    openTo: "everyone",
    whoMaySign: "all (são a todos assegurados), free of fees",
    signatures: null,
    window: null,
    outcome:
      "not stated in the provision; committees of Congress have competence to receive petitions, complaints and representations from any person against acts or omissions of authorities (Art. 58 §2 IV)",
    source: {
      title: "Constituição da República Federativa do Brasil de 1988 (Planalto, texto compilado)",
      provision: "Art. 5 XXXIV(a); Art. 58 §2 IV",
      url: "https://www.planalto.gov.br/ccivil_03/constituicao/constituicao.htm",
      readOn: "2026-12-01",
    },
    quote: {
      text: "All are assured, independently of payment of fees: a) the right of petition to the Public Authorities in defence of rights or against illegality or abuse of power. [Committees have competence] to receive petitions, complaints, representations or grievances from any person against acts or omissions of public authorities or entities.",
      original:
        "XXXIV - são a todos assegurados, independentemente do pagamento de taxas: a) o direito de petição aos Poderes Públicos em defesa de direitos ou contra ilegalidade ou abuso de poder; [...] IV - receber petições, reclamações, representações ou queixas de qualquer pessoa contra atos ou omissões das autoridades ou entidades públicas;",
    },
  },
  {
    key: "br-acao-popular",
    authority: "br",
    name: "Popular action to annul harmful public acts (ação popular)",
    appliesTo: ["decree"],
    venue: "authorities",
    openTo: "voters",
    whoMaySign: "any citizen (qualquer cidadão)",
    signatures: null,
    window: null,
    outcome:
      "a court action seeking to annul an act harmful to public property, administrative morality, the environment or historic and cultural heritage; the author is exempt from court costs save proven bad faith",
    source: {
      title: "Constituição da República Federativa do Brasil de 1988 (Planalto, texto compilado)",
      provision: "Art. 5 LXXIII",
      url: "https://www.planalto.gov.br/ccivil_03/constituicao/constituicao.htm",
      readOn: "2026-12-01",
    },
    quote: {
      text: "Any citizen has standing to bring a popular action seeking to annul an act harmful to public property or to that of an entity in which the State participates, to administrative morality, to the environment and to historic and cultural heritage, the author being, save proven bad faith, exempt from court costs and the burden of loss.",
      original:
        "qualquer cidadão é parte legítima para propor ação popular que vise a anular ato lesivo ao patrimônio público ou de entidade de que o Estado participe, à moralidade administrativa, ao meio ambiente e ao patrimônio histórico e cultural, ficando o autor, salvo comprovada má-fé, isento de custas judiciais e do ônus da sucumbência;",
    },
  },
  {
    key: "br-tcu-complaint",
    authority: "br",
    name: "Reporting irregularities to the Federal Court of Accounts",
    appliesTo: ["decree"],
    venue: "authorities",
    openTo: "voters",
    whoMaySign: "any citizen, political party, association or trade union",
    signatures: null,
    window: null,
    outcome: "the Tribunal de Contas da União receives the report, in the form of the law",
    source: {
      title: "Constituição da República Federativa do Brasil de 1988 (Planalto, texto compilado)",
      provision: "Art. 74 §2",
      url: "https://www.planalto.gov.br/ccivil_03/constituicao/constituicao.htm",
      readOn: "2026-12-01",
    },
    quote: {
      text: "Any citizen, political party, association or trade union has standing, in the form of the law, to report irregularities or illegalities to the Federal Court of Accounts.",
      original:
        "Qualquer cidadão, partido político, associação ou sindicato é parte legítima para, na forma da lei, denunciar irregularidades ou ilegalidades perante o Tribunal de Contas da União.",
    },
  },
  {
    key: "br-constitutional-review",
    authority: "br",
    name: "Direct action of unconstitutionality (ADI/ADC)",
    appliesTo: ["statute", "ordinance"],
    venue: "authorities",
    openTo: "members",
    whoMaySign:
      "the President; the Boards of the Senate, the Chamber, a State Legislative Assembly or the Federal District Legislative Chamber; a State or DF Governor; the Prosecutor-General; the Federal Council of the Brazilian Bar Association; a political party represented in Congress; a national trade-union confederation or national class entity. Citizens do not hold the right themselves.",
    signatures: null,
    window: null,
    outcome: "the Supreme Federal Court decides the action",
    source: {
      title: "Constituição da República Federativa do Brasil de 1988 (Planalto, texto compilado)",
      provision: "Art. 103",
      url: "https://www.planalto.gov.br/ccivil_03/constituicao/constituicao.htm",
      readOn: "2026-12-01",
    },
    quote: {
      text: "May bring the direct action of unconstitutionality and the declaratory action of constitutionality: I – the President of the Republic; II – the Board of the Federal Senate; III – the Board of the Chamber of Deputies; IV – the Board of a Legislative Assembly or of the Federal District Legislative Chamber; V – the Governor of a State or of the Federal District; VI – the Prosecutor-General of the Republic; VII – the Federal Council of the Brazilian Bar Association; VIII – a political party represented in the National Congress; IX – a trade-union confederation or class entity of national scope.",
      original:
        "Podem propor a ação direta de inconstitucionalidade e a ação declaratória de constitucionalidade: I - o Presidente da República; II - a Mesa do Senado Federal; III - a Mesa da Câmara dos Deputados; IV - a Mesa de Assembléia Legislativa ou da Câmara Legislativa do Distrito Federal; V - o Governador de Estado ou do Distrito Federal; VI - o Procurador-Geral da República; VII - o Conselho Federal da Ordem dos Advogados do Brasil; VIII - partido político com representação no Congresso Nacional; IX - confederação sindical ou entidade de classe de âmbito nacional.",
    },
  },
  {
    key: "br-local-states-merge-split",
    authority: "br",
    name: "How States may merge, subdivide, or form new States or Federal Territories",
    appliesTo: ["constitution", "statute"],
    venue: "voters",
    openTo: "voters",
    whoMaySign:
      "the population directly concerned votes in a plebiscite; the plebiscite is convened by legislative decree on the proposal of at least one third of the members of either House of Congress (Lei 9.709 Art. 3)",
    signatures: null,
    window: null,
    outcome:
      "if the plebiscite is favourable, a complementary bill is introduced in either House of Congress; Congress decides by complementary law",
    source: {
      title: "Constituição da República Federativa do Brasil de 1988 (Planalto, texto compilado)",
      provision: "Art. 18 §3",
      url: "https://www.planalto.gov.br/ccivil_03/constituicao/constituicao.htm",
      readOn: "2026-12-01",
    },
    alsoRequired: [
      "plebiscite held on the same date and time in each State concerned (Lei 9.709 Art. 4)",
      "approval by the National Congress by complementary law, after hearing the Legislative Assemblies, whose opinion is not binding (Lei 9.709 Art. 4 §§1–3)",
      "'population directly concerned' means both the population of the territory to be separated and that of the territory that loses it (Lei 9.709 Art. 7)",
    ],
    local: true,
    concerns: "any state",
    quote: {
      text: "The States may merge with each other, subdivide or dismember themselves to be annexed to others, or form new States or Federal Territories, upon approval of the population directly concerned, through a plebiscite, and of the National Congress, by complementary law.",
      original:
        "Os Estados podem incorporar-se entre si, subdividir-se ou desmembrar-se para se anexarem a outros, ou formarem novos Estados ou Territórios Federais, mediante aprovação da população diretamente interessada, através de plebiscito, e do Congresso Nacional, por lei complementar.",
    },
  },
  {
    key: "br-local-municipalities",
    authority: "br",
    name: "How municipalities are created, merged, incorporated or partly transferred to a neighbour",
    appliesTo: ["statute"],
    venue: "voters",
    openTo: "voters",
    whoMaySign:
      "the State Legislative Assembly convenes the plebiscite (Lei 9.709 Art. 5); for transferring part of a municipality to a bordering one, the initiative belongs to the Legislative Assembly (LC 230/2026 Art. 2 I)",
    signatures: null,
    window: null,
    outcome:
      "state law, after a prior plebiscite of the populations of the municipalities involved",
    source: {
      title: "Constituição da República Federativa do Brasil de 1988 (Planalto, texto compilado)",
      provision: "Art. 18 §4",
      url: "https://www.planalto.gov.br/ccivil_03/constituicao/constituicao.htm",
      readOn: "2026-12-01",
    },
    alsoRequired: [
      "Municipal Viability Studies published beforehand (CF Art. 18 §4)",
      "only within the period set by federal complementary law: LC 230/2026 sets 15 years from its publication for desmembramento into a neighbouring municipality, and says that procedure can never create a new municipality",
      "joint single plebiscite in the two municipalities (LC 230/2026 Art. 2, sole paragraph)",
      "state law fixing the new limits if the result is favourable (LC 230/2026 Art. 2 IV)",
    ],
    local: true,
    concerns: "any municipality",
    quote: {
      text: "The creation, incorporation, merger and dismemberment of Municipalities shall be made by state law, within the period determined by Federal Complementary Law, and shall depend on prior consultation, by plebiscite, of the populations of the Municipalities involved, after publication of the Municipal Viability Studies, presented and published in the form of the law.",
      original:
        "A criação, a incorporação, a fusão e o desmembramento de Municípios, far-se-ão por lei estadual, dentro do período determinado por Lei Complementar Federal, e dependerão de consulta prévia, mediante plebiscito, às populações dos Municípios envolvidos, após divulgação dos Estudos de Viabilidade Municipal, apresentados e publicados na forma da lei.",
    },
  },
  {
    key: "br-local-state-popular-initiative",
    authority: "br",
    name: "Popular initiative in state legislation",
    appliesTo: ["statute"],
    venue: "legislature",
    openTo: "voters",
    whoMaySign: "electors of the State, as state law provides",
    signatures: null,
    window: null,
    outcome:
      "the law (of each State) regulates popular initiative in the state legislative process",
    source: {
      title: "Constituição da República Federativa do Brasil de 1988 (Planalto, texto compilado)",
      provision: "Art. 27 §4",
      url: "https://www.planalto.gov.br/ccivil_03/constituicao/constituicao.htm",
      readOn: "2026-12-01",
    },
    local: true,
    concerns: "any state",
    quote: {
      text: "The law shall provide for popular initiative in the state legislative process.",
      original: "A lei disporá sobre a iniciativa popular no processo legislativo estadual.",
    },
  },
  {
    key: "br-local-municipal-popular-initiative",
    authority: "br",
    name: "Popular initiative of municipal bills",
    appliesTo: ["ordinance"],
    venue: "legislature",
    openTo: "voters",
    whoMaySign: "the municipal electorate",
    signatures: {
      percent: 5,
      of: "electorate of the municipality",
    },
    window: null,
    outcome:
      "bills of specific interest to the municipality, the city or neighbourhoods are presented to the municipal legislature",
    source: {
      title: "Constituição da República Federativa do Brasil de 1988 (Planalto, texto compilado)",
      provision: "Art. 29 XIII",
      url: "https://www.planalto.gov.br/ccivil_03/constituicao/constituicao.htm",
      readOn: "2026-12-01",
    },
    local: true,
    concerns: "any municipality",
    quote: {
      text: "Popular initiative of bills of specific interest to the Municipality, the city or neighbourhoods, through the manifestation of at least five per cent of the electorate.",
      original:
        "XIII - iniciativa popular de projetos de lei de interesse específico do Município, da cidade ou de bairros, através de manifestação de, pelo menos, cinco por cento do eleitorado;",
    },
  },
  {
    key: "br-local-state-municipal-votes",
    authority: "br",
    name: "State and municipal plebiscites and referendums",
    appliesTo: ["statute", "ordinance", "decree"],
    venue: "voters",
    openTo: "members",
    whoMaySign: "as the State Constitution or the municipal Organic Law provides",
    signatures: null,
    window: null,
    outcome: "convened in accordance with the State Constitution and the Organic Law respectively",
    source: {
      title: "Lei nº 9.709, de 18 de novembro de 1998 (Planalto)",
      provision: "Art. 6",
      url: "https://www.planalto.gov.br/ccivil_03/leis/l9709.htm",
      readOn: "2026-12-01",
    },
    local: true,
    concerns: "any state or municipality",
    quote: {
      text: "In other matters within the competence of the States, the Federal District and the Municipalities, the plebiscite and the referendum shall be convened in accordance, respectively, with the State Constitution and with the Organic Law.",
      original:
        "Nas demais questões, de competência dos Estados, do Distrito Federal e dos Municípios, o plebiscito e o referendo serão convocados de conformidade, respectivamente, com a Constituição Estadual e com a Lei Orgânica.",
    },
  },
  {
    key: "br-local-sc-popular-bill",
    authority: "br",
    name: "Santa Catarina: popular initiative of state laws",
    appliesTo: ["statute"],
    venue: "legislature",
    openTo: "voters",
    whoMaySign: "electors of the State",
    signatures: {
      percent: 1,
      of: "electors of the State, distributed over at least twenty Municipalities, with no less than one per cent of the electors of each",
    },
    window: null,
    outcome: "the bill is presented to the Legislative Assembly",
    source: {
      title:
        "Constituição do Estado de Santa Catarina, edição atualizada (ALESC, set. 2026, EC 1/1999 a 101/2026)",
      provision: "Art. 50 caput and §1",
      url: "https://leis.alesc.sc.gov.br/anexo-documento/101",
      readOn: "2026-12-01",
    },
    local: true,
    concerns: "Santa Catarina",
    quote: {
      text: "Popular initiative of laws shall be exercised before the Legislative Assembly by presenting a bill signed by at least one per cent of the electors of the State, distributed over at least twenty Municipalities, with no less than one per cent of the electors of each of them.",
      original:
        "A iniciativa popular de leis será exercida junto à Assembleia Legislativa pela apresentação de projeto de lei subscrito por no mínimo um por cento dos eleitores do Estado, distribuídos por pelo menos vinte Municípios, com não menos de um por cento dos eleitores de cada um deles.",
    },
  },
  {
    key: "br-local-sc-amendment",
    authority: "br",
    name: "Santa Catarina: amending the state constitution, including by popular initiative",
    appliesTo: ["constitution"],
    venue: "legislature",
    openTo: "voters",
    whoMaySign: "the State's electors",
    alsoBy:
      "one third of the members of the Legislative Assembly, the Governor, or more than half of the Municipal Chambers",
    signatures: {
      percent: 2.5,
      of: "the state electorate, distributed over at least forty municipalities, with no less than one per cent of the electors of each",
    },
    window: null,
    outcome: "promulgated by the Board of the Legislative Assembly",
    source: {
      title:
        "Constituição do Estado de Santa Catarina, edição atualizada (ALESC, set. 2026, EC 1/1999 a 101/2026)",
      provision: "Art. 49",
      url: "https://leis.alesc.sc.gov.br/anexo-documento/101",
      readOn: "2026-12-01",
    },
    alsoRequired: [
      "discussed and voted by the Assembly in two rounds, approved with three fifths of its members in both",
    ],
    cannotChange:
      "no proposal that offends the federative principle or attacks the separation of Powers (Art. 49 §4)",
    local: true,
    concerns: "Santa Catarina",
    quote: {
      text: "The Constitution may be amended on the proposal: I – of one third, at least, of the members of the Legislative Assembly; II – of the Governor of the State; III – of more than half of the Municipal Chambers of the State, each by the relative majority of its members; IV – of at least two and a half per cent of the state electorate, distributed over at least forty Municipalities, with no less than one per cent of the electors of each of them.",
      original:
        "A Constituição poderá ser emendada mediante proposta: I - de um terço, no mínimo, dos membros da Assembleia Legislativa; II - do Governador do Estado; III - de mais da metade das Câmaras Municipais do Estado, manifestando-se, cada uma delas, pela maioria relativa de seus membros; IV - de pelo menos dois e meio por cento do eleitorado estadual, distribuído por no mínimo quarenta Municípios, com não menos de um por cento dos eleitores de cada um deles.",
    },
  },
  {
    key: "br-local-sc-plebiscite-referendum",
    authority: "br",
    name: "Santa Catarina: state referendum and plebiscite",
    appliesTo: ["statute", "decree"],
    venue: "voters",
    openTo: "members",
    whoMaySign:
      "a request signed by at least two thirds of the members of the Legislative Assembly",
    signatures: null,
    window: null,
    outcome:
      "the Assembly authorises the referendum or convenes the plebiscite; a referendum is mandatory after legislative authorisation for transferring control of Celesc or more than 49% of Casan's ordinary shares (Art. 13 §§4–5)",
    source: {
      title:
        "Constituição do Estado de Santa Catarina, edição atualizada (ALESC, set. 2026, EC 1/1999 a 101/2026)",
      provision: "Art. 40 II; Art. 13 §§4–5",
      url: "https://leis.alesc.sc.gov.br/anexo-documento/101",
      readOn: "2026-12-01",
    },
    local: true,
    concerns: "Santa Catarina",
    quote: {
      text: "It is the exclusive competence of the Legislative Assembly: [...] II – to authorise a referendum and convene a plebiscite, upon a request signed by at least two thirds of its members.",
      original:
        "É da competência exclusiva da Assembleia Legislativa: [...] II - autorizar referendo e convocar plebiscito, mediante solicitação subscrita por no mínimo dois terços de seus membros;",
    },
  },
  {
    key: "br-local-sc-municipal-initiative",
    authority: "br",
    name: "Santa Catarina: municipal popular initiative",
    appliesTo: ["ordinance"],
    venue: "legislature",
    openTo: "voters",
    whoMaySign: "the municipal electorate",
    signatures: {
      percent: 5,
      of: "electorate of the municipality",
    },
    window: null,
    outcome:
      "the municipal organic law must provide for popular initiative of bills of specific interest to the Municipality",
    source: {
      title:
        "Constituição do Estado de Santa Catarina, edição atualizada (ALESC, set. 2026, EC 1/1999 a 101/2026)",
      provision: "Art. 111 XIII",
      url: "https://leis.alesc.sc.gov.br/anexo-documento/101",
      readOn: "2026-12-01",
    },
    local: true,
    concerns: "Santa Catarina municipalities",
    quote: {
      text: "Popular initiative of bills of specific interest to the Municipality, through the manifestation of at least five per cent of the electorate.",
      original:
        "XIII - iniciativa popular de projetos de lei de interesse específico do Município, através de manifestação de, pelo menos, cinco por cento do eleitorado;",
    },
  },
  {
    key: "ar-bill",
    authority: "arg",
    name: "Introducing a bill (legislative initiative)",
    appliesTo: ["statute"],
    venue: "legislature",
    openTo: "members",
    whoMaySign:
      "members of either Chamber of Congress or the Executive Power; citizens through the popular initiative of Art. 39",
    signatures: null,
    window: null,
    outcome:
      "the bill may originate in either Chamber and passes to the other for discussion (Arts. 77–78)",
    source: {
      title: "Constitución de la Nación Argentina (InfoLEG, Ministerio de Justicia)",
      provision: "Art. 77",
      url: "https://servicios.infoleg.gob.ar/infolegInternet/anexos/0-4999/804/norma.htm",
      readOn: "2026-12-01",
    },
    quote: {
      text: "Laws may originate in either Chamber of Congress, through bills presented by its members or by the Executive Power, save the exceptions established by this Constitution.",
      original:
        "Las leyes pueden tener principio en cualquiera de las Cámaras del Congreso, por proyectos presentados por sus miembros o por el Poder Ejecutivo, salvo las excepciones que establece esta Constitución.",
    },
  },
  {
    key: "ar-popular-initiative",
    authority: "arg",
    name: "Popular legislative initiative",
    appliesTo: ["statute"],
    venue: "legislature",
    openTo: "voters",
    whoMaySign: "citizens (ciudadanos)",
    signatures: {
      percent: 1.5,
      of: "electoral roll used for the last election of national deputies, representing at least six electoral districts (for a regional matter, only the roll of the provinces of that region, without the district requirement); the Constitution caps the requirement at 3% of the national roll",
    },
    window: null,
    outcome:
      "Congress must give it express treatment within twelve months (Constitution Art. 39; Ley 24.747 Art. 11); rejection of the initiative admits no appeal (Ley 24.747 Art. 9). A time limit for collecting signatures is not stated in Ley 24.747.",
    source: {
      title: "Constitución de la Nación Argentina (InfoLEG, Ministerio de Justicia)",
      provision: "Art. 39",
      url: "https://servicios.infoleg.gob.ar/infolegInternet/anexos/0-4999/804/norma.htm",
      readOn: "2026-12-01",
    },
    alsoRequired: [
      "written bill, statement of reasons, promoters' names and addresses, statement of expenses and funding, signature sheets (Ley 24.747 Art. 5)",
      "each collection sheet carries a summary verified by the Defensor del Pueblo within 10 days before collection (Art. 6)",
      "national electoral justice checks a sample of at least 0.5% of signatures within 20 days; if 5% or more are false the initiative is dismissed (Art. 7)",
      "Constitutional Affairs Committee rules on formal admissibility within 20 working days (Art. 8)",
    ],
    cannotChange:
      "constitutional reform, international treaties, taxes, budget and criminal matters",
    quote: {
      text: "Citizens have the right of initiative to present bills in the Chamber of Deputies. Congress must give them express treatment within twelve months. [...] a regulatory law which may not require more than three per cent of the national electoral roll, within which it must provide an adequate territorial distribution for signing the initiative. Bills concerning constitutional reform, international treaties, taxes, budget and criminal matters shall not be the subject of popular initiative. — Ley 24.747 Art. 4: The popular initiative shall require the signature of a number of citizens not less than one and a half per cent (1.5%) of the electoral roll used for the last election of national deputies and must represent at least six (6) electoral districts.",
      original:
        "Los ciudadanos tienen el derecho de iniciativa para presentar proyectos de ley en la Cámara de Diputados. El Congreso deberá darles expreso tratamiento dentro del término de doce meses. [...] No serán objeto de iniciativa popular los proyectos referidos a reforma constitucional, tratados internacionales, tributos, presupuesto y materia penal. — Ley 24.747 Art. 4: La iniciativa popular requerirá la firma de un número de ciudadanos no inferior al uno y medio por ciento (1,5 %) del padrón electoral utilizado para la última elección de diputados nacionales y deberá representar por lo menos a seis (6) distritos electorales.",
    },
  },
  {
    key: "ar-binding-consultation",
    authority: "arg",
    name: "Binding popular consultation on a bill",
    appliesTo: ["statute"],
    venue: "voters",
    openTo: "members",
    whoMaySign:
      "Congress, on the initiative of the Chamber of Deputies; the convening law needs an absolute majority of members present in each Chamber, in a special session (Ley 25.432 Art. 2)",
    signatures: null,
    window: null,
    outcome:
      "an affirmative vote turns the bill into law, promulgated automatically; the convening law cannot be vetoed; a rejected bill cannot be reintroduced for two years (Ley 25.432 Art. 5)",
    source: {
      title: "Constitución de la Nación Argentina (InfoLEG, Ministerio de Justicia)",
      provision: "Art. 40",
      url: "https://servicios.infoleg.gob.ar/infolegInternet/anexos/0-4999/804/norma.htm",
      readOn: "2026-12-01",
    },
    alsoRequired: [
      "voting is compulsory (Ley 25.432 Art. 3)",
      "valid only if at least 35% of registered citizens vote (Art. 4)",
      "held 60–120 days after publication of the convening law (Art. 12)",
    ],
    cannotChange:
      "bills whose enactment procedure is specially regulated by the Constitution through the chamber of origin or a qualified majority (Ley 25.432 Art. 1)",
    quote: {
      text: "Congress, on the initiative of the Chamber of Deputies, may submit a bill to popular consultation. The law of convocation cannot be vetoed. The affirmative vote of the people of the Nation on the bill shall turn it into law and its promulgation shall be automatic.",
      original:
        "El Congreso, a iniciativa de la Cámara de Diputados, podrá someter a consulta popular un proyecto de ley. La ley de convocatoria no podrá ser vetada. El voto afirmativo del proyecto por el pueblo de la Nación lo convertirá en ley y su promulgación será automática.",
    },
  },
  {
    key: "ar-nonbinding-consultation",
    authority: "arg",
    name: "Non-binding popular consultation",
    appliesTo: ["statute", "other"],
    venue: "voters",
    openTo: "members",
    whoMaySign:
      "Congress (either Chamber, absolute majority of members present in each) or the President (decree in general agreement of ministers), within their respective competences",
    signatures: null,
    window: null,
    outcome:
      "voting is not compulsory; if a bill obtains an absolute majority of valid votes, Congress must treat it and it is placed on the Chamber of Deputies' agenda for the next session (Ley 25.432 Arts. 6–8)",
    source: {
      title: "Constitución de la Nación Argentina (InfoLEG, Ministerio de Justicia)",
      provision: "Art. 40",
      url: "https://servicios.infoleg.gob.ar/infolegInternet/anexos/0-4999/804/norma.htm",
      readOn: "2026-12-01",
    },
    quote: {
      text: "Congress or the President of the Nation, within their respective competences, may convene a non-binding popular consultation. In this case the vote shall not be compulsory.",
      original:
        "El Congreso o el presidente de la Nación, dentro de sus respectivas competencias, podrán convocar a consulta popular no vinculante. En este caso el voto no será obligatorio.",
    },
  },
  {
    key: "ar-constitution-reform",
    authority: "arg",
    name: "Reforming the Constitution",
    appliesTo: ["constitution"],
    venue: "legislature",
    openTo: "members",
    whoMaySign:
      "Congress declares the need for reform by at least two thirds of its members. Citizens do not hold the right themselves (popular initiative cannot concern constitutional reform, Art. 39).",
    signatures: null,
    window: null,
    outcome: "the reform is carried out only by a Convention convened for that purpose",
    source: {
      title: "Constitución de la Nación Argentina (InfoLEG, Ministerio de Justicia)",
      provision: "Art. 30",
      url: "https://servicios.infoleg.gob.ar/infolegInternet/anexos/0-4999/804/norma.htm",
      readOn: "2026-12-01",
    },
    quote: {
      text: "The Constitution may be reformed in whole or in any of its parts. The need for reform must be declared by Congress with the vote of at least two thirds of its members; but it shall not be carried out except by a Convention convened for that purpose.",
      original:
        "La Constitución puede reformarse en el todo o en cualquiera de sus partes. La necesidad de reforma debe ser declarada por el Congreso con el voto de dos terceras partes, al menos, de sus miembros; pero no se efectuará sino por una Convención convocada al efecto.",
    },
  },
  {
    key: "ar-petition",
    authority: "arg",
    name: "Right to petition the authorities",
    appliesTo: ["statute", "ordinance", "decree"],
    venue: "authorities",
    openTo: "everyone",
    whoMaySign: "all inhabitants of the Nation, according to the laws regulating its exercise",
    signatures: null,
    window: null,
    outcome: "not stated in source",
    source: {
      title: "Constitución de la Nación Argentina (InfoLEG, Ministerio de Justicia)",
      provision: "Art. 14",
      url: "https://servicios.infoleg.gob.ar/infolegInternet/anexos/0-4999/804/norma.htm",
      readOn: "2026-12-01",
    },
    quote: {
      text: "All inhabitants of the Nation enjoy the following rights according to the laws that regulate their exercise; namely: [...] to petition the authorities.",
      original:
        "Todos los habitantes de la Nación gozan de los siguientes derechos conforme a las leyes que reglamenten su ejercicio; a saber: [...] de peticionar a las autoridades;",
    },
  },
  {
    key: "ar-amparo",
    authority: "arg",
    name: "Amparo action, with possible declaration of unconstitutionality",
    appliesTo: ["statute", "ordinance", "decree"],
    venue: "authorities",
    openTo: "everyone",
    whoMaySign: "any person (toda persona)",
    signatures: null,
    window: null,
    outcome:
      "the judge may declare unconstitutional the norm on which the harmful act or omission is based",
    source: {
      title: "Constitución de la Nación Argentina (InfoLEG, Ministerio de Justicia)",
      provision: "Art. 43",
      url: "https://servicios.infoleg.gob.ar/infolegInternet/anexos/0-4999/804/norma.htm",
      readOn: "2026-12-01",
    },
    quote: {
      text: "Any person may bring an expeditious and rapid action of amparo, provided there is no more suitable judicial means, against any act or omission of public authorities or private persons which currently or imminently harms, restricts, alters or threatens, with manifest arbitrariness or illegality, rights and guarantees recognised by this Constitution, a treaty or a law. In the case, the judge may declare the unconstitutionality of the norm on which the harmful act or omission is based.",
      original:
        "Toda persona puede interponer acción expedita y rápida de amparo [...]. En el caso, el juez podrá declarar la inconstitucionalidad de la norma en que se funde el acto u omisión lesiva.",
    },
  },
  {
    key: "ar-local-new-province",
    authority: "arg",
    name: "How new provinces are admitted or provinces combined or divided",
    appliesTo: ["statute"],
    venue: "legislature",
    openTo: "members",
    whoMaySign: "the Legislatures of the provinces concerned and the national Congress",
    signatures: null,
    window: null,
    outcome:
      "Congress fixes the limits of the provinces and creates new ones (Art. 75 inc. 15); no province may be erected within another or formed from several without the consent of the provincial Legislatures concerned and of Congress",
    source: {
      title: "Constitución de la Nación Argentina (InfoLEG, Ministerio de Justicia)",
      provision: "Art. 13; Art. 75 inc. 15",
      url: "https://servicios.infoleg.gob.ar/infolegInternet/anexos/0-4999/804/norma.htm",
      readOn: "2026-12-01",
    },
    local: true,
    concerns: "any province",
    quote: {
      text: "New provinces may be admitted into the Nation; but no province may be erected in the territory of another or others, nor may one be formed from several, without the consent of the Legislature of the provinces concerned and of Congress. — [Congress shall] settle definitively the limits of the territory of the Nation, fix those of the provinces, create new ones.",
      original:
        "Podrán admitirse nuevas provincias en la Nación; pero no podrá erigirse una provincia en el territorio de otra u otras, ni de varias formarse una sola, sin el consentimiento de la Legislatura de las provincias interesadas y del Congreso. — Arreglar definitivamente los límites del territorio de la Nación, fijar los de las provincias, crear otras nuevas",
    },
  },
  {
    key: "ar-local-provincial-powers",
    authority: "arg",
    name: "Provinces' reserved powers and own constitutions",
    appliesTo: ["constitution", "statute"],
    venue: "legislature",
    openTo: "members",
    whoMaySign: "each province, through its own institutions",
    signatures: null,
    window: null,
    outcome:
      "provinces keep all power not delegated to the federal government, give themselves their own institutions and constitution, and must ensure municipal autonomy",
    source: {
      title: "Constitución de la Nación Argentina (InfoLEG, Ministerio de Justicia)",
      provision: "Arts. 121–123",
      url: "https://servicios.infoleg.gob.ar/infolegInternet/anexos/0-4999/804/norma.htm",
      readOn: "2026-12-01",
    },
    local: true,
    concerns: "any province",
    quote: {
      text: "The provinces retain all power not delegated by this Constitution to the federal Government [...]. They give themselves their own local institutions and are governed by them. [...] Each province dictates its own constitution [...] ensuring municipal autonomy and regulating its scope and content in the institutional, political, administrative, economic and financial order.",
      original:
        "Las provincias conservan todo el poder no delegado por esta Constitución al Gobierno federal [...]. Se dan sus propias instituciones locales y se rigen por ellas. [...] Cada provincia dicta su propia constitución, conforme a lo dispuesto por el Artículo 5° asegurando la autonomía municipal y reglando su alcance y contenido en el orden institucional, político, administrativo, económico y financiero.",
    },
  },
  {
    key: "ar-local-regions",
    authority: "arg",
    name: "How provinces may create regions",
    appliesTo: ["statute", "treaty"],
    venue: "legislature",
    openTo: "members",
    whoMaySign: "the provinces",
    signatures: null,
    window: null,
    outcome:
      "provinces may create regions for economic and social development and set up bodies with powers to fulfil their aims, and conclude international agreements compatible with national foreign policy, with the knowledge of Congress",
    source: {
      title: "Constitución de la Nación Argentina (InfoLEG, Ministerio de Justicia)",
      provision: "Art. 124",
      url: "https://servicios.infoleg.gob.ar/infolegInternet/anexos/0-4999/804/norma.htm",
      readOn: "2026-12-01",
    },
    local: true,
    concerns: "any province",
    quote: {
      text: "The provinces may create regions for economic and social development and establish bodies with powers for the fulfilment of their aims, and may also conclude international agreements insofar as they are not incompatible with the foreign policy of the Nation and do not affect the powers delegated to the federal Government or the public credit of the Nation; with the knowledge of the National Congress.",
      original:
        "Las provincias podrán crear regiones para el desarrollo económico y social y establecer órganos con facultades para el cumplimiento de sus fines y podrán también celebrar convenios internacionales en tanto no sean incompatibles con la política exterior de la Nación y no afecten las facultades delegadas al Gobierno federal o el crédito público de la Nación; con conocimiento del Congreso Nacional.",
    },
  },
  {
    key: "ar-local-buenos-aires-city",
    authority: "arg",
    name: "Autonomous regime of the City of Buenos Aires",
    appliesTo: ["constitution"],
    venue: "voters",
    openTo: "voters",
    whoMaySign:
      "the inhabitants of the city elect representatives who enact the Organisational Statute",
    signatures: null,
    window: null,
    outcome:
      "the city has autonomous government with its own powers of legislation and jurisdiction; its head of government is elected directly by its people",
    source: {
      title: "Constitución de la Nación Argentina (InfoLEG, Ministerio de Justicia)",
      provision: "Art. 129",
      url: "https://servicios.infoleg.gob.ar/infolegInternet/anexos/0-4999/804/norma.htm",
      readOn: "2026-12-01",
    },
    local: true,
    concerns: "City of Buenos Aires",
    quote: {
      text: "The city of Buenos Aires shall have an autonomous regime of government with its own powers of legislation and jurisdiction, and its head of government shall be elected directly by the people of the city. [...] Congress shall convene the inhabitants of the city of Buenos Aires so that, through representatives they elect for that purpose, they enact the Organisational Statute of its institutions.",
      original:
        "La ciudad de Buenos Aires tendrá un régimen de Gobierno autónomo con facultades propias de legislación y jurisdicción, y su jefe de gobierno será elegido directamente por el pueblo de la ciudad. [...] el Congreso de la Nación convocará a los habitantes de la ciudad de Buenos Aires para que, mediante los representantes que elijan a ese efecto, dicten el Estatuto Organizativo de sus instituciones.",
    },
  },
  {
    key: "ar-local-cordoba-initiative",
    authority: "arg",
    name: "Córdoba: popular initiative of provincial laws",
    appliesTo: ["statute"],
    venue: "legislature",
    openTo: "voters",
    whoMaySign: "citizens",
    signatures: null,
    window: null,
    outcome:
      "the Legislature considers the bill; the percentage of electors is set by law (number not stated in the constitution's text)",
    source: {
      title:
        "Constitución de la Provincia de Córdoba de 1987 (T.O. 2001), in 'Digesto Constitucional de la Provincia de Córdoba' published by the Legislatura de Córdoba",
      provision: "Art. 31; Art. 105",
      url: "https://legislaturacba.gob.ar/wp-content/uploads/2020/07/Digesto-Constitucional-de-la-Provincia-de-Cordoba.pdf",
      readOn: "2026-12-01",
    },
    cannotChange:
      "constitutional reforms, approval of treaties, taxes, budgets, creation and competence of courts",
    local: true,
    concerns: "Córdoba",
    quote: {
      text: "Citizens may propose to the Legislature bills of laws and of repeal of those in force for its consideration; the request must be signed by the percentage of electors that the law determines. Bills concerning reforms of the Constitution, approval of treaties, taxes, budgets, creation and competence of courts cannot be submitted to this procedure.",
      original:
        "Los ciudadanos pueden proponer a la Legislatura proyectos de leyes y de derogación de las vigentes para su consideración; la solicitud debe estar suscripta por el porcentaje de electores que la ley determine. No pueden ser sometidos a este procedimiento los proyectos de leyes concernientes a reformas de la Constitución, aprobación de tratados, tributos, presupuestos, creación y competencia de tribunales.",
    },
  },
  {
    key: "ar-local-cordoba-consultation",
    authority: "arg",
    name: "Córdoba: popular consultation and referendum",
    appliesTo: ["statute", "other"],
    venue: "voters",
    openTo: "members",
    whoMaySign: "as the law determines (not stated in the constitution's text)",
    signatures: null,
    window: null,
    outcome:
      "any matter of general interest may be put to popular consultation; referendum in the cases the Constitution provides, including a law ceding territory that dismembers the province (Art. 104 inc. 8) and the merger of municipalities (Art. 104 inc. 10)",
    source: {
      title:
        "Constitución de la Provincia de Córdoba de 1987 (T.O. 2001), in 'Digesto Constitucional de la Provincia de Córdoba' published by the Legislatura de Córdoba",
      provision: "Art. 32; Art. 104 incs. 8 and 10",
      url: "https://legislaturacba.gob.ar/wp-content/uploads/2020/07/Digesto-Constitucional-de-la-Provincia-de-Cordoba.pdf",
      readOn: "2026-12-01",
    },
    local: true,
    concerns: "Córdoba",
    quote: {
      text: "Any matter of general interest for the Province may be submitted to popular consultation, in accordance with what the law determines. The referendum is authorised for the cases provided in this Constitution. — [Art. 104 inc. 8] When the cession implies dismemberment of the territory, the law so providing must be submitted to a referendum of the citizenry. [inc. 10] In case of merger, call a referendum of the electors of the Municipalities involved.",
      original:
        "Todo asunto de interés general para la Provincia puede ser sometido a consulta popular, de acuerdo con lo que determine la ley. Se autoriza el referéndum para los casos previstos en esta Constitución. — Cuando la cesión importe desmembramiento del territorio, la ley que así lo disponga debe ser sometida a referéndum de la ciudadanía. — En caso de fusión llamar a referéndum a los electores de los Municipios involucrados.",
    },
  },
  {
    key: "ar-local-cordoba-municipal-rights",
    authority: "arg",
    name: "Córdoba: municipal charters with initiative, referendum and recall",
    appliesTo: ["ordinance"],
    venue: "voters",
    openTo: "voters",
    whoMaySign:
      "electors of cities that adopt an Organic Charter (cities recognised by law may dictate their charters, Art. 181)",
    signatures: null,
    window: null,
    outcome: "the Organic Charters must ensure the rights of initiative, referendum and recall",
    source: {
      title:
        "Constitución de la Provincia de Córdoba de 1987 (T.O. 2001), in 'Digesto Constitucional de la Provincia de Córdoba' published by the Legislatura de Córdoba",
      provision: "Arts. 181–183",
      url: "https://legislaturacba.gob.ar/wp-content/uploads/2020/07/Digesto-Constitucional-de-la-Provincia-de-Cordoba.pdf",
      readOn: "2026-12-01",
    },
    local: true,
    concerns: "Córdoba municipalities",
    quote: {
      text: "The Organic Charters must ensure: [...] 4. The rights of initiative, referendum and recall.",
      original:
        "Las Cartas Orgánicas deben asegurar: [...] 4. Los derechos de iniciativa, referéndum y revocatoria.",
    },
  },
  {
    key: "ar-local-cordoba-reform",
    authority: "arg",
    name: "Córdoba: reforming the provincial constitution",
    appliesTo: ["constitution"],
    venue: "legislature",
    openTo: "members",
    whoMaySign:
      "the Legislature, by two thirds of all its members; it cannot be initiated or vetoed by the Executive. Citizens do not hold the right themselves (popular initiative excludes constitutional reform, Art. 31).",
    signatures: null,
    window: null,
    outcome:
      "a Convention elected directly by the people, by proportional representation, carries out the reform on the points designated",
    source: {
      title:
        "Constitución de la Provincia de Córdoba de 1987 (T.O. 2001), in 'Digesto Constitucional de la Provincia de Córdoba' published by the Legislatura de Córdoba",
      provision: "Arts. 195–198",
      url: "https://legislaturacba.gob.ar/wp-content/uploads/2020/07/Digesto-Constitucional-de-la-Provincia-de-Cordoba.pdf",
      readOn: "2026-12-01",
    },
    local: true,
    concerns: "Córdoba",
    quote: {
      text: "The declaration of the need for reform and the convocation of the Constituent Convention that carries it out must be approved by the vote of two thirds of all the members of the Legislature. The point or points that are to be its subject must be designated precisely; the Convention cannot pronounce on others.",
      original:
        "La declaración de la necesidad de la reforma y la convocatoria a la Convención Constituyente que la lleva a cabo, debe ser aprobada con el voto de dos terceras partes del total de los miembros de la Legislatura. Debe designarse con precisión el punto o puntos que han de ser materia de aquélla; no puede la Convención pronunciarse sobre otros.",
    },
  },
  {
    key: "cl-bill",
    authority: "cl",
    name: "Introducing a bill (legislative initiative)",
    appliesTo: ["statute"],
    venue: "legislature",
    openTo: "members",
    whoMaySign:
      "the President of the Republic (mensaje) or any member of either Chamber (moción; no more than ten deputies or five senators may sign). Citizens do not hold the right themselves.",
    signatures: null,
    window: null,
    outcome: "the bill follows the law-making process of Arts. 65–75",
    source: {
      title:
        "Constitución Política de la República de Chile (DS 100/2005, texto refundido; BCN LeyChile, read via the LeyChile XML service obtxml?opt=7&idNorma=242302)",
      provision: "Art. 65",
      url: "https://www.bcn.cl/leychile/navegar?idNorma=242302",
      readOn: "2026-12-01",
    },
    cannotChange:
      "bills altering the political or administrative division of the country, financial or budget administration and other listed matters are of the President's exclusive initiative",
    quote: {
      text: "Laws may originate in the Chamber of Deputies or in the Senate, by message addressed by the President of the Republic or by motion of any of their members. Motions may not be signed by more than ten deputies or more than five senators. [...] The President of the Republic shall have the exclusive initiative of bills relating to the alteration of the political or administrative division of the country, or to the financial or budgetary administration of the State.",
      original:
        "Las leyes pueden tener origen en la Cámara de Diputados o en el Senado, por mensaje que dirija el Presidente de la República o por moción de cualquiera de sus miembros. Las mociones no pueden ser firmadas por más de diez diputados ni por más de cinco senadores. [...] Corresponderá al Presidente de la República la iniciativa exclusiva de los proyectos de ley que tengan relación con la alteración de la división política o administrativa del país, o con la administración financiera o presupuestaria del Estado",
    },
  },
  {
    key: "cl-constitution-reform",
    authority: "cl",
    name: "Reforming the Constitution",
    appliesTo: ["constitution"],
    venue: "legislature",
    openTo: "members",
    whoMaySign:
      "the President of the Republic or any member of the National Congress. Citizens do not hold the right themselves.",
    signatures: null,
    window: null,
    outcome:
      "if the President rejects the whole reform and both Chambers insist by two thirds, the President must promulgate it unless he consults the citizenry by plebiscite; the plebiscite is held 120 days after the convening decree and its approved text is promulgated within five days (Arts. 128–129). Popular votes may be called only for elections and plebiscites expressly provided in the Constitution (Art. 15).",
    source: {
      title:
        "Constitución Política de la República de Chile (DS 100/2005, texto refundido; BCN LeyChile, read via the LeyChile XML service obtxml?opt=7&idNorma=242302)",
      provision: "Arts. 127–129; Art. 15",
      url: "https://www.bcn.cl/leychile/navegar?idNorma=242302",
      readOn: "2026-12-01",
    },
    alsoRequired: ["four sevenths of deputies and senators in office in each Chamber (Art. 127)"],
    quote: {
      text: "Bills to reform the Constitution may be initiated by message of the President of the Republic or by motion of any member of the National Congress, with the limitations set in the first paragraph of Article 65. The reform bill shall require for its approval in each Chamber the affirmative vote of four sevenths of the deputies and senators in office.",
      original:
        "Los proyectos de reforma de la Constitución podrán ser iniciados por mensaje del Presidente de la República o por moción de cualquiera de los miembros del Congreso Nacional, con las limitaciones señaladas en el inciso primero del artículo 65. El proyecto de reforma necesitará para ser aprobado en cada Cámara el voto conforme de las cuatro séptimas partes de los diputados y senadores en ejercicio.",
    },
  },
  {
    key: "cl-petition",
    authority: "cl",
    name: "Right to present petitions to the authority",
    appliesTo: ["statute", "ordinance", "decree"],
    venue: "authorities",
    openTo: "everyone",
    whoMaySign: "all persons (the Constitution assures it to all persons, Art. 19)",
    signatures: null,
    window: null,
    outcome: "not stated in source",
    source: {
      title:
        "Constitución Política de la República de Chile (DS 100/2005, texto refundido; BCN LeyChile, read via the LeyChile XML service obtxml?opt=7&idNorma=242302)",
      provision: "Art. 19 Nº 14",
      url: "https://www.bcn.cl/leychile/navegar?idNorma=242302",
      readOn: "2026-12-01",
    },
    quote: {
      text: "The right to present petitions to the authority, on any matter of public or private interest, with no limitation other than proceeding in respectful and appropriate terms.",
      original:
        "El derecho de presentar peticiones a la autoridad, sobre cualquier asunto de interés público o privado, sin otra limitación que la de proceder en términos respetuosos y convenientes;",
    },
  },
  {
    key: "cl-constitutional-review",
    authority: "cl",
    name: "Inapplicability and unconstitutionality of a legal provision",
    appliesTo: ["statute"],
    venue: "authorities",
    openTo: "everyone",
    whoMaySign:
      "inapplicability: any party to a pending case or the judge hearing it; unconstitutionality: public action (anyone) once the provision has been declared inapplicable",
    signatures: null,
    window: null,
    outcome:
      "the Constitutional Tribunal may declare a provision inapplicable in the case (majority of members) and, after that, unconstitutional (four fifths of its members)",
    source: {
      title:
        "Constitución Política de la República de Chile (DS 100/2005, texto refundido; BCN LeyChile, read via the LeyChile XML service obtxml?opt=7&idNorma=242302)",
      provision: "Art. 93 Nº 6 and 7 and following paragraphs",
      url: "https://www.bcn.cl/leychile/navegar?idNorma=242302",
      readOn: "2026-12-01",
    },
    quote: {
      text: "In the case of number 6, the question may be raised by any of the parties or by the judge hearing the matter. [...] In the case of number 7, once the declaration of inapplicability of a legal provision has been resolved in a prior judgment, in accordance with number 6 of this article, there shall be a public action to request the Tribunal to declare its unconstitutionality, without prejudice to its power to declare it ex officio.",
      original:
        "En el caso del número 6º, la cuestión podrá ser planteada por cualquiera de las partes o por el juez que conoce del asunto. [...] En el caso del número 7°, una vez resuelta en sentencia previa la declaración de inaplicabilidad de un precepto legal, conforme al número 6° de este artículo, habrá acción pública para requerir al Tribunal la declaración de inconstitucionalidad, sin perjuicio de la facultad de éste para declararla de oficio.",
    },
  },
  {
    key: "cl-local-regions-communes",
    authority: "cl",
    name: "How regions, provinces and communes are created, abolished or re-bounded",
    appliesTo: ["statute"],
    venue: "legislature",
    openTo: "members",
    whoMaySign:
      "the President of the Republic holds the exclusive initiative for bills altering the political or administrative division (Art. 65)",
    signatures: null,
    window: null,
    outcome:
      "creation, abolition and naming of regions, provinces and communes, changes to their limits and fixing of capitals are matters of constitutional organic law",
    source: {
      title:
        "Constitución Política de la República de Chile (DS 100/2005, texto refundido; BCN LeyChile, read via the LeyChile XML service obtxml?opt=7&idNorma=242302)",
      provision: "Art. 110; Art. 65",
      url: "https://www.bcn.cl/leychile/navegar?idNorma=242302",
      readOn: "2026-12-01",
    },
    local: true,
    concerns: "any region",
    quote: {
      text: "The creation, abolition and naming of regions, provinces and communes; the modification of their limits, as well as the fixing of the capitals of the regions and provinces, shall be a matter of constitutional organic law.",
      original:
        "La creación, supresión y denominación de regiones, provincias y comunas; la modificación de sus límites, así como la fijación de las capitales de las regiones y provincias, serán materia de ley orgánica constitucional.",
    },
  },
  {
    key: "cl-local-regional-government",
    authority: "cl",
    name: "Electing the regional governor and regional council",
    appliesTo: ["statute"],
    venue: "voters",
    openTo: "voters",
    whoMaySign: "voters of the region",
    signatures: null,
    window: null,
    outcome:
      "the regional governor is elected by direct universal suffrage, needing at least 40% of valid votes or else a run-off; four-year term, re-electable once consecutively; councillors also elected directly (Art. 113)",
    source: {
      title:
        "Constitución Política de la República de Chile (DS 100/2005, texto refundido; BCN LeyChile, read via the LeyChile XML service obtxml?opt=7&idNorma=242302)",
      provision: "Arts. 111, 113",
      url: "https://www.bcn.cl/leychile/navegar?idNorma=242302",
      readOn: "2026-12-01",
    },
    local: true,
    concerns: "any region",
    quote: {
      text: "The higher administration of each region resides in a regional government [...] constituted by a regional governor and the regional council. [...] The regional governor shall be elected by universal suffrage in direct vote. The candidate who obtains the majority of validly cast votes shall be elected, provided that majority is equivalent to at least forty per cent of validly cast votes.",
      original:
        "La administración superior de cada región reside en un gobierno regional [...] El gobierno regional estará constituido por un gobernador regional y el consejo regional. [...] El gobernador regional será elegido por sufragio universal en votación directa. Será electo el candidato a gobernador regional que obtuviere la mayoría de los sufragios válidamente emitidos y siempre que dicha mayoría sea equivalente, al menos, al cuarenta por ciento de los votos válidamente emitidos",
    },
  },
  {
    key: "cl-local-competence-transfer",
    authority: "cl",
    name: "How a region may obtain transferred competences",
    appliesTo: ["other"],
    venue: "authorities",
    openTo: "members",
    whoMaySign:
      "the President of the Republic, ex officio or at the request of a regional government",
    signatures: null,
    window: null,
    outcome:
      "the President transfers, temporarily or definitively, one or more competences of ministries and public services to one or more regional governments",
    source: {
      title:
        "Constitución Política de la República de Chile (DS 100/2005, texto refundido; BCN LeyChile, read via the LeyChile XML service obtxml?opt=7&idNorma=242302)",
      provision: "Art. 114",
      url: "https://www.bcn.cl/leychile/navegar?idNorma=242302",
      readOn: "2026-12-01",
    },
    cannotChange:
      "only competences in territorial planning, promotion of productive activities and social and cultural development; requests outside these areas are declared inadmissible (Ley 19.175 Art. 21 ter, inserted by Ley 21.074)",
    local: true,
    concerns: "any region",
    quote: {
      text: "The respective constitutional organic law shall determine the form and manner in which the President of the Republic shall transfer to one or more regional governments, temporarily or definitively, one or more competences of the ministries and public services [...] in matters of territorial planning, promotion of productive activities and social and cultural development. — Ley 19.175 Art. 21 bis (as inserted): Such transfers may be made ex officio or at the request of a regional government.",
      original:
        "La ley orgánica constitucional respectiva determinará la forma y el modo en que el Presidente de la República transferirá a uno o más gobiernos regionales, en carácter temporal o definitivo, una o más competencias de los ministerios y servicios públicos creados para el cumplimiento de la función administrativa, en materias de ordenamiento territorial, fomento de las actividades productivas y desarrollo social y cultural. — Tales transferencias podrán realizarse de oficio o a solicitud de un gobierno regional.",
    },
  },
  {
    key: "cl-local-special-territories",
    authority: "cl",
    name: "Special territories: Easter Island and Juan Fernández",
    appliesTo: ["statute"],
    venue: "legislature",
    openTo: "members",
    whoMaySign: "Congress, by constitutional organic law",
    signatures: null,
    window: null,
    outcome:
      "their government and administration are governed by special statutes set by constitutional organic laws",
    source: {
      title:
        "Constitución Política de la República de Chile (DS 100/2005, texto refundido; BCN LeyChile, read via the LeyChile XML service obtxml?opt=7&idNorma=242302)",
      provision: "Art. 126 bis",
      url: "https://www.bcn.cl/leychile/navegar?idNorma=242302",
      readOn: "2026-12-01",
    },
    local: true,
    concerns: "Rapa Nui (Isla de Pascua) and Juan Fernández Archipelago",
    quote: {
      text: "The territories of Easter Island and the Juan Fernández Archipelago are special territories. The government and administration of these territories shall be governed by the special statutes established by the respective constitutional organic laws.",
      original:
        "Son territorios especiales los correspondientes a Isla de Pascua y al Archipiélago Juan Fernández. El Gobierno y Administración de estos territorios se regirá por los estatutos especiales que establezcan las leyes orgánicas constitucionales respectivas.",
    },
  },
  {
    key: "cl-local-municipal-plebiscite",
    authority: "cl",
    name: "Communal plebiscite, including at citizens' request",
    appliesTo: ["ordinance", "other"],
    venue: "voters",
    openTo: "voters",
    whoMaySign: "citizens entitled to vote in the commune",
    alsoBy:
      "the mayor with the council's agreement, two thirds of the councillors, or the civil-society council ratified by two thirds of the councillors",
    signatures: {
      percent: 10,
      of: "citizens who voted in the last municipal election (as of 31 December of the previous year)",
    },
    window: null,
    outcome:
      "the result binds the municipal authority if more than 50% of the citizens entitled to vote in the commune take part",
    source: {
      title:
        "DFL 1/2006, texto refundido de la Ley 18.695 Orgánica Constitucional de Municipalidades (BCN LeyChile, read via obtxml idNorma=251693)",
      provision: "Arts. 99–102",
      url: "https://www.bcn.cl/leychile/navegar?idNorma=251693",
      readOn: "2026-12-01",
    },
    alsoRequired: [
      "signatures are given before a notary or Civil Registry officer",
      "matters of local administration within municipal competence: specific investments, the communal development plan, the regulatory plan, or others of local interest (Art. 99)",
      "the mayor issues the convening decree within ten days; the vote is held 120 days after its publication (Art. 101)",
      "not in the 8 months before or 2 months after any popular election, nor in a municipal-election year, nor on the same matter twice in a mayoral term (Art. 102)",
    ],
    local: true,
    concerns: "any commune",
    quote: {
      text: "For a plebiscite at the request of the citizenry to proceed, at least 10% of the citizens who voted in the last municipal election as of 31 December of the previous year must sign before a notary public or Civil Registry officer [...]. The results of the plebiscite shall bind the municipal authority, provided more than 50% of the citizens entitled to vote in the commune vote in it.",
      original:
        "Para la procedencia del plebiscito a requerimiento de la ciudadanía, deberá concurrir con su firma, ante notario público u oficial del Registro Civil, a lo menos el 10% de los ciudadanos que sufragaron en la última elección municipal al 31 de diciembre del año anterior [...]. Los resultados del plebiscito serán vinculantes para la autoridad municipal, siempre que vote en él más del 50% de los ciudadanos habilitados para votar en la comuna.",
    },
  },
  {
    key: "fr-bill",
    authority: "fra",
    name: "Introducing a bill",
    appliesTo: ["statute"],
    venue: "legislature",
    openTo: "members",
    whoMaySign:
      "The Prime Minister and members of Parliament; citizens do not hold the right themselves",
    signatures: null,
    window: null,
    outcome:
      "Government bills are deliberated in the Council of Ministers after the Conseil d'État's opinion and tabled in one of the two assemblies.",
    source: {
      title: "Constitution du 4 octobre 1958 (texte intégral en vigueur, Conseil constitutionnel)",
      provision: "Art. 39",
      url: "https://www.conseil-constitutionnel.fr/le-bloc-de-constitutionnalite/texte-integral-de-la-constitution-du-4-octobre-1958-en-vigueur",
      readOn: "2026-12-01",
    },
    quote: {
      text: "The initiative of laws belongs concurrently to the Prime Minister and to the members of Parliament.",
      original:
        "L'initiative des lois appartient concurremment au Premier ministre et aux membres du Parlement.",
    },
  },
  {
    key: "fr-shared-initiative-referendum",
    authority: "fra",
    name: "Shared-initiative referendum (RIP)",
    appliesTo: ["statute"],
    venue: "voters",
    openTo: "voters",
    whoMaySign: "voters registered on the electoral lists",
    signatures: {
      percent: 10,
      of: "voters registered on the electoral lists",
    },
    window: null,
    outcome:
      "If the bill has not been examined by both assemblies within the period fixed by organic law, the President of the Republic submits it to referendum; if adopted, the President promulgates the law within fifteen days.",
    source: {
      title: "Constitution du 4 octobre 1958 (texte intégral en vigueur, Conseil constitutionnel)",
      provision: "Art. 11",
      url: "https://www.conseil-constitutionnel.fr/le-bloc-de-constitutionnalite/texte-integral-de-la-constitution-du-4-octobre-1958-en-vigueur",
      readOn: "2026-12-01",
    },
    alsoRequired: [
      "one fifth of the members of Parliament must start it, as a private member's bill (proposition de loi)",
      "the subject must be one listed in Art. 11 para. 1: organisation of the public authorities, reforms of the nation's economic, social or environmental policy and the public services contributing to it, or ratification of a treaty affecting the functioning of the institutions",
      "the Conseil constitutionnel checks the conditions and fixes the number of supporters; for the 2019 Aéroports de Paris bill it fixed 4,717,396 (Décision n° 2019-1 RIP, https://www.conseil-constitutionnel.fr/decision/2019/20191RIP.htm)",
      "collection period: not stated in the Constitution; it is set by the organic law (legifrance.gouv.fr refused the request, so not read)",
    ],
    cannotChange:
      "It may not repeal a statutory provision promulgated less than one year earlier; after a rejection by the people, no new proposal on the same subject for two years.",
    quote: {
      text: "A referendum on a subject mentioned in the first paragraph may be organised on the initiative of one fifth of the members of Parliament, supported by one tenth of the voters registered on the electoral lists. This initiative takes the form of a private member's bill and may not have as its object the repeal of a legislative provision promulgated less than one year earlier. ... If the bill has not been examined by the two assemblies within a period fixed by the organic law, the President of the Republic submits it to referendum.",
      original:
        "Un référendum portant sur un objet mentionné au premier alinéa peut être organisé à l'initiative d'un cinquième des membres du Parlement, soutenue par un dixième des électeurs inscrits sur les listes électorales. Cette initiative prend la forme d'une proposition de loi et ne peut avoir pour objet l'abrogation d'une disposition législative promulguée depuis moins d'un an. [...] Si la proposition de loi n'a pas été examinée par les deux assemblées dans un délai fixé par la loi organique, le Président de la République la soumet au référendum.",
    },
  },
  {
    key: "fr-constitution",
    authority: "fra",
    name: "Amending the Constitution",
    appliesTo: ["constitution"],
    venue: "legislature",
    openTo: "members",
    whoMaySign:
      "The President of the Republic on the Prime Minister's proposal, and members of Parliament; citizens do not hold the right themselves",
    signatures: null,
    window: null,
    outcome:
      "The revision is final after approval by referendum, or by three fifths of the votes cast in Congress.",
    source: {
      title: "Constitution du 4 octobre 1958 (texte intégral en vigueur, Conseil constitutionnel)",
      provision: "Art. 89",
      url: "https://www.conseil-constitutionnel.fr/le-bloc-de-constitutionnalite/texte-integral-de-la-constitution-du-4-octobre-1958-en-vigueur",
      readOn: "2026-12-01",
    },
    alsoRequired: [
      "voted by both assemblies in identical terms",
      "then approved by referendum, unless the President submits a government bill to Parliament convened in Congress, where three fifths of votes cast are required",
    ],
    cannotChange:
      "No revision may be started or pursued when the integrity of the territory is under attack; the republican form of government may not be revised.",
    quote: {
      text: "The initiative for revising the Constitution belongs concurrently to the President of the Republic on the proposal of the Prime Minister and to the members of Parliament. The government or private member's revision bill must ... be voted by the two assemblies in identical terms. The revision is final after being approved by referendum. However, the government revision bill is not submitted to referendum when the President of the Republic decides to submit it to Parliament convened in Congress; in that case it is approved only if it obtains a three-fifths majority of the votes cast.",
      original:
        "L'initiative de la révision de la Constitution appartient concurremment au Président de la République sur proposition du Premier ministre et aux membres du Parlement. Le projet ou la proposition de révision doit être examiné dans les conditions de délai fixées au troisième alinéa de l'article 42 et voté par les deux assemblées en termes identiques. La révision est définitive après avoir été approuvée par référendum. Toutefois, le projet de révision n'est pas présenté au référendum lorsque le Président de la République décide de le soumettre au Parlement convoqué en Congrès ; dans ce cas, le projet de révision n'est approuvé que s'il réunit la majorité des trois cinquièmes des suffrages exprimés.",
    },
  },
  {
    key: "fr-cese-petition",
    authority: "fra",
    name: "Petition to the Economic, Social and Environmental Council",
    appliesTo: ["statute", "ordinance"],
    venue: "authorities",
    openTo: "everyone",
    whoMaySign: "anyone, under the conditions of an organic law (not read)",
    signatures: {
      count: 150000,
    },
    window: null,
    outcome:
      "After examining the petition, the Council informs the Government and Parliament of the follow-up it proposes.",
    source: {
      title: "Constitution (Conseil constitutionnel) and CESE, 'Participation citoyenne'",
      provision: "Art. 69 para. 3; CESE page",
      url: "https://www.lecese.fr/participation-citoyenne",
      readOn: "2026-12-01",
    },
    alsoRequired: [
      "the petition must be addressed to the CESE on its platform (petitions.lecese.fr); the 150,000 figure is from the CESE's own page, the time window and signer conditions are set by the organic law, which was not read",
    ],
    quote: {
      text: "Art. 69: The Economic, Social and Environmental Council may be seized by way of petition under the conditions fixed by an organic law. After examining the petition, it informs the Government and Parliament of the follow-up it proposes. CESE page: The CESE may be seized by way of petition once a petition addressed to it on the platform gathers 150,000 signatures.",
      original:
        "Le Conseil économique, social et environnemental peut être saisi par voie de pétition dans les conditions fixées par une loi organique. Après examen de la pétition, il fait connaître au Gouvernement et au Parlement les suites qu'il propose d'y donner. / Le CESE peut être saisi par voie de pétition, dès lors qu'une pétition qui lui est adressée sur la plateforme recueille 150 000 signatures.",
    },
  },
  {
    key: "fr-senate-petition",
    authority: "fra",
    name: "E-petition to the Senate",
    appliesTo: ["statute"],
    venue: "legislature",
    openTo: "everyone",
    whoMaySign: "signatories identified through FranceConnect",
    signatures: {
      count: 100000,
    },
    window: {
      months: 6,
    },
    outcome:
      "Once a petition reaches 100,000 signatures the Conference of Presidents examines it; it may decide on a follow-up (e.g. a fact-finding mission, a debate or a bill) or no action. Petitions lapse six months after publication.",
    source: {
      title: "Sénat, plateforme des pétitions — Aide",
      provision: "Aide, sections 5–7",
      url: "https://petitions.senat.fr/pages/aide",
      readOn: "2026-12-01",
    },
    quote: {
      text: "It must then gather a minimum of 100,000 signatures within 6 months at most to be examined by the Conference of Presidents. ... As soon as a petition has reached the threshold of 100,000 signatures, the Conference of Presidents examines it.",
      original:
        "Elle doit alors recueillir un minimum de 100 000 signatures en 6 mois maximum [pour être examinée par la Conférence des Présidents]. [...] Dès qu'une pétition a atteint le seuil de 100 000 signatures, la Conférence des Présidents l'examine.",
    },
  },
  {
    key: "fr-assembly-petition",
    authority: "fra",
    name: "Petition to the National Assembly",
    appliesTo: ["statute"],
    venue: "legislature",
    openTo: "everyone",
    whoMaySign: "Anyone; petitions are written requests or suggestions, in French, with a title",
    signatures: null,
    window: null,
    outcome:
      "Not stated in the source read (the Règlement governs referral to a committee and any debate).",
    source: {
      title: "Assemblée nationale, plateforme des pétitions — Définition",
      provision: "Définition de la pétition",
      url: "https://petitions.assemblee-nationale.fr/pages/definition_petition",
      readOn: "2026-12-01",
    },
    alsoRequired: [
      "legal basis: Art. 4 of Ordonnance 58-1100 of 17 November 1958 and Arts. 147–151 of the Assembly's Règlement (the Règlement itself could not be opened; thresholds not stated in the source read)",
    ],
    quote: {
      text: "Petitions are written requests or suggestions.",
    },
  },
  {
    key: "fr-qpc",
    authority: "fra",
    name: "Priority question of constitutionality (QPC)",
    appliesTo: ["statute"],
    venue: "authorities",
    openTo: "everyone",
    whoMaySign: "A party to proceedings pending before a court",
    signatures: null,
    window: null,
    outcome:
      "The Conseil constitutionnel rules on whether the statutory provision infringes the rights and freedoms the Constitution guarantees.",
    source: {
      title: "Constitution du 4 octobre 1958 (texte intégral en vigueur, Conseil constitutionnel)",
      provision: "Art. 61-1",
      url: "https://www.conseil-constitutionnel.fr/le-bloc-de-constitutionnalite/texte-integral-de-la-constitution-du-4-octobre-1958-en-vigueur",
      readOn: "2026-12-01",
    },
    alsoRequired: ["the question is transmitted by the Conseil d'État or the Cour de cassation"],
    quote: {
      text: "When, in proceedings pending before a court, it is argued that a statutory provision infringes the rights and freedoms guaranteed by the Constitution, the Conseil constitutionnel may be seized of this question on referral from the Conseil d'État or the Cour de cassation, which rules within a set period.",
      original:
        "Lorsque, à l'occasion d'une instance en cours devant une juridiction, il est soutenu qu'une disposition législative porte atteinte aux droits et libertés que la Constitution garantit, le Conseil constitutionnel peut être saisi de cette question sur renvoi du Conseil d'État ou de la Cour de cassation qui se prononce dans un délai déterminé.",
    },
  },
  {
    key: "fr-local-petition-consultation",
    authority: "fra",
    name: "Voters' petition for a local consultation or an agenda item",
    appliesTo: ["ordinance"],
    venue: "authorities",
    openTo: "voters",
    whoMaySign: "voters registered on the electoral lists",
    signatures: {
      percent: 10,
      of: "the voters of a commune (5%, one twentieth, in the other collectivités territoriales)",
    },
    window: null,
    outcome:
      "The mayor or president informs the assembly at its next sitting; the decision to hold the consultation, or to deliberate, belongs to the assembly. A consultation is advisory only (L1112-17), after which the competent authority decides (L1112-20).",
    source: {
      title:
        "Code général des collectivités territoriales, consolidated edition of 2026-12-01 published by codes.droit.org from the Légifrance API (not the official publisher: legifrance.gouv.fr refused the request with 403); Constitution Art. 72-1 para. 1",
      provision: "CGCT L1112-16 (implementing Const. Art. 72-1 para. 1)",
      url: "https://codes.droit.org/PDF/Code%20g%C3%A9n%C3%A9ral%20des%20collectivit%C3%A9s%20territoriales.pdf",
      readOn: "2026-12-01",
    },
    alsoRequired: [
      "the matter must fall within the assembly's decision",
      "each quarter a voter may sign only one request for a consultation by the same collectivité",
      "the petition can also ask the assembly to deliberate on any matter within its competence in a given direction (L1112-16 II)",
    ],
    local: true,
    concerns: "any commune, département, région or other collectivité territoriale",
    quote: {
      text: "I. In a commune, one tenth of the voters registered on the electoral lists and, in the other collectivités territoriales, one twentieth of the voters, may ask that the organisation of a consultation on any matter within that assembly's decision be put on the agenda of the deliberative assembly. Each quarter, a voter may sign only one request for a consultation by the same collectivité territoriale. ... The decision to organise the consultation belongs to the deliberative assembly of the collectivité territoriale.",
      original:
        "I.-Dans une commune, un dixième des électeurs inscrits sur les listes électorales et, dans les autres collectivités territoriales, un vingtième des électeurs, peuvent demander à ce que soit inscrite à l'ordre du jour de l'assemblée délibérante de la collectivité l'organisation d'une consultation sur toute affaire relevant de la décision de cette assemblée. Chaque trimestre, un électeur ne peut signer qu'une seule demande tendant à l'organisation d'une consultation par une même collectivité territoriale. [...] La décision d'organiser la consultation appartient à l'assemblée délibérante de la collectivité territoriale.",
    },
  },
  {
    key: "fr-local-decision-referendum",
    authority: "fra",
    name: "Local decision referendum",
    appliesTo: ["ordinance"],
    venue: "voters",
    openTo: "voters",
    whoMaySign:
      "Called by the deliberative assembly of the collectivité (or on the executive's proposal for its own acts); citizens do not hold the right to start it themselves",
    signatures: null,
    window: null,
    outcome:
      "The draft is adopted if at least half of the registered voters took part and it obtains a majority of votes cast; it then has the force of a deliberation of the assembly or an act of its executive.",
    source: {
      title:
        "Code général des collectivités territoriales, consolidated edition of 2026-12-01 published by codes.droit.org from the Légifrance API (not the official publisher: legifrance.gouv.fr refused the request with 403); Constitution Art. 72-1 para. 2",
      provision: "CGCT LO1112-1, LO1112-3, LO1112-7",
      url: "https://codes.droit.org/PDF/Code%20g%C3%A9n%C3%A9ral%20des%20collectivit%C3%A9s%20territoriales.pdf",
      readOn: "2026-12-01",
    },
    alsoRequired: [
      "the vote is at least two months after the decision is sent to the State's representative, who may refer it to the administrative court within ten days",
    ],
    local: true,
    concerns: "any collectivité territoriale",
    quote: {
      text: "LO1112-1: The deliberative assembly of a collectivité territoriale may submit to local referendum any draft deliberation to settle a matter within the competence of that collectivité. LO1112-7: The draft submitted to local referendum is adopted if at least half of the registered voters took part in the vote and if it obtains the majority of votes cast.",
      original:
        "L'assemblée délibérante d'une collectivité territoriale peut soumettre à référendum local tout projet de délibération tendant à régler une affaire de la compétence de cette collectivité. / Le projet soumis à référendum local est adopté si la moitié au moins des électeurs inscrits a pris part au scrutin et s'il réunit la majorité des suffrages exprimés.",
    },
  },
  {
    key: "fr-local-special-status-consultation",
    authority: "fra",
    name: "Consulting voters on creating a special-status collectivité or changing boundaries",
    appliesTo: ["statute"],
    venue: "voters",
    openTo: "voters",
    whoMaySign: "Decided by statute (Parliament); citizens do not hold the right to start it",
    signatures: null,
    window: null,
    outcome:
      "The voters of the collectivités concerned may be consulted; the creation or reorganisation is made by statute.",
    source: {
      title: "Constitution du 4 octobre 1958 (texte intégral en vigueur, Conseil constitutionnel)",
      provision: "Art. 72-1 para. 3; Art. 72 para. 1",
      url: "https://www.conseil-constitutionnel.fr/le-bloc-de-constitutionnalite/texte-integral-de-la-constitution-du-4-octobre-1958-en-vigueur",
      readOn: "2026-12-01",
    },
    local: true,
    concerns: "any collectivité territoriale",
    quote: {
      text: "Where it is envisaged to create a collectivité territoriale with special status or to modify its organisation, it may be decided by statute to consult the voters registered in the collectivités concerned. A change to the boundaries of collectivités territoriales may also give rise to consultation of the voters under the conditions laid down by statute.",
      original:
        "Lorsqu'il est envisagé de créer une collectivité territoriale dotée d'un statut particulier ou de modifier son organisation, il peut être décidé par la loi de consulter les électeurs inscrits dans les collectivités intéressées. La modification des limites des collectivités territoriales peut également donner lieu à la consultation des électeurs dans les conditions prévues par la loi.",
    },
  },
  {
    key: "fr-local-experimentation",
    authority: "fra",
    name: "Experimental derogation from laws by a collectivité",
    appliesTo: ["statute", "ordinance"],
    venue: "legislature",
    openTo: "members",
    whoMaySign:
      "The collectivités territoriales or their groupings, where a statute or regulation provides for it",
    signatures: null,
    window: null,
    outcome:
      "The collectivité may derogate, experimentally and for a limited purpose and period, from the laws or regulations governing the exercise of its powers.",
    source: {
      title: "Constitution du 4 octobre 1958 (texte intégral en vigueur, Conseil constitutionnel)",
      provision: "Art. 72 para. 4",
      url: "https://www.conseil-constitutionnel.fr/le-bloc-de-constitutionnalite/texte-integral-de-la-constitution-du-4-octobre-1958-en-vigueur",
      readOn: "2026-12-01",
    },
    cannotChange:
      "Not where the essential conditions for exercising a public freedom or a constitutionally guaranteed right are at stake.",
    local: true,
    concerns: "any collectivité territoriale",
    quote: {
      text: "Under the conditions laid down by organic law, and except where the essential conditions for exercising a public freedom or a constitutionally guaranteed right are at stake, collectivités territoriales or their groupings may, where statute or regulation has so provided, derogate on an experimental basis and for a limited purpose and duration from the legislative or regulatory provisions governing the exercise of their powers.",
      original:
        "Dans les conditions prévues par la loi organique, et sauf lorsque sont en cause les conditions essentielles d'exercice d'une liberté publique ou d'un droit constitutionnellement garanti, les collectivités territoriales ou leurs groupements peuvent, lorsque, selon le cas, la loi ou le règlement l'a prévu, déroger, à titre expérimental et pour un objet et une durée limités, aux dispositions législatives ou réglementaires qui régissent l'exercice de leurs compétences.",
    },
  },
  {
    key: "fr-local-overseas-status-change",
    authority: "fra",
    name: "Overseas collectivité changing between Art. 73 and Art. 74 status",
    appliesTo: ["statute"],
    venue: "voters",
    openTo: "voters",
    whoMaySign:
      "Consultation decided by the President of the Republic on the Government's proposal or a joint proposal of the two assemblies",
    signatures: null,
    window: null,
    outcome:
      "No change from one regime to the other may occur without the prior consent of the voters of the collectivité or part concerned.",
    source: {
      title: "Constitution du 4 octobre 1958 (texte intégral en vigueur, Conseil constitutionnel)",
      provision: "Art. 72-4 (with Art. 72-3)",
      url: "https://www.conseil-constitutionnel.fr/le-bloc-de-constitutionnalite/texte-integral-de-la-constitution-du-4-octobre-1958-en-vigueur",
      readOn: "2026-12-01",
    },
    alsoRequired: ["the change is decided by an organic law after the voters' consent"],
    local: true,
    concerns:
      "Guadeloupe, Guyane, Martinique, La Réunion, Mayotte, Saint-Barthélemy, Saint-Martin, Saint-Pierre-et-Miquelon, Wallis-et-Futuna, French Polynesia",
    quote: {
      text: "No change, for all or part of one of the collectivités mentioned in the second paragraph of Article 72-3, from one to the other of the regimes provided for by Articles 73 and 74, may take place without the consent of the voters of the collectivité or of the part of the collectivité concerned having first been obtained ... This change of regime is decided by an organic law. The President of the Republic, on the proposal of the Government during sessions or on the joint proposal of the two assemblies, published in the Journal officiel, may decide to consult the voters of a collectivité territoriale situated overseas on a question relating to its organisation, its powers or its legislative regime.",
      original:
        "Aucun changement, pour tout ou partie de l'une des collectivités mentionnées au deuxième alinéa de l'article 72-3, de l'un vers l'autre des régimes prévus par les articles 73 et 74, ne peut intervenir sans que le consentement des électeurs de la collectivité ou de la partie de collectivité intéressée ait été préalablement recueilli dans les conditions prévues à l'alinéa suivant. Ce changement de régime est décidé par une loi organique. Le Président de la République, sur proposition du Gouvernement pendant la durée des sessions ou sur proposition conjointe des deux assemblées, publiées au Journal officiel, peut décider de consulter les électeurs d'une collectivité territoriale située outre-mer sur une question relative à son organisation, à ses compétences ou à son régime législatif.",
    },
  },
  {
    key: "fr-local-overseas-single-assembly",
    authority: "fra",
    name: "Overseas department and region merging into one collectivité or one assembly",
    appliesTo: ["statute"],
    venue: "voters",
    openTo: "voters",
    whoMaySign:
      "Consultation in the forms of Art. 72-4 para. 2 (President of the Republic, on the Government's or both assemblies' proposal)",
    signatures: null,
    window: null,
    outcome:
      "The creation by statute of a collectivité replacing a department and region, or a single deliberative assembly for both, requires the consent of the voters registered there.",
    source: {
      title: "Constitution du 4 octobre 1958 (texte intégral en vigueur, Conseil constitutionnel)",
      provision: "Art. 73 last para.",
      url: "https://www.conseil-constitutionnel.fr/le-bloc-de-constitutionnalite/texte-integral-de-la-constitution-du-4-octobre-1958-en-vigueur",
      readOn: "2026-12-01",
    },
    local: true,
    concerns: "overseas départements and régions (Art. 73)",
    quote: {
      text: "The creation by statute of a collectivité replacing an overseas department and region, or the institution of a single deliberative assembly for these two collectivités, may not take place without the consent of the voters registered within them having been obtained in the forms provided for in the second paragraph of Article 72-4.",
      original:
        "La création par la loi d'une collectivité se substituant à un département et une région d'outre-mer ou l'institution d'une assemblée délibérante unique pour ces deux collectivités ne peut intervenir sans qu'ait été recueilli, selon les formes prévues au second alinéa de l'article 72-4, le consentement des électeurs inscrits dans le ressort de ces collectivités.",
    },
  },
  {
    key: "fr-local-overseas-own-rules",
    authority: "fra",
    name: "Overseas region or department empowered to set its own rules",
    appliesTo: ["statute", "ordinance"],
    venue: "legislature",
    openTo: "members",
    whoMaySign: "The collectivité concerned asks; empowerment is given by statute or regulation",
    signatures: null,
    window: null,
    outcome:
      "The collectivité may adapt laws, or set its own rules in a limited number of matters.",
    source: {
      title: "Constitution du 4 octobre 1958 (texte intégral en vigueur, Conseil constitutionnel)",
      provision: "Art. 73 paras. 2–6",
      url: "https://www.conseil-constitutionnel.fr/le-bloc-de-constitutionnalite/texte-integral-de-la-constitution-du-4-octobre-1958-en-vigueur",
      readOn: "2026-12-01",
    },
    cannotChange:
      "Nationality, civic rights, guarantees of public freedoms, status and capacity of persons, organisation of justice, criminal law and procedure, foreign policy, defence, public security and order, currency, credit and exchange, electoral law.",
    local: true,
    concerns: "overseas départements and régions (Art. 73), except La Réunion for para. 3",
    quote: {
      text: "By derogation ... the collectivités governed by this article may be empowered, by statute or by regulation as the case may be, to set themselves the rules applicable on their territory, in a limited number of matters that may fall within the domain of statute or regulation. ... The empowerments ... are decided, at the request of the collectivité concerned, under the conditions and subject to the reservations provided for by an organic law.",
      original:
        "Par dérogation au premier alinéa et pour tenir compte de leurs spécificités, les collectivités régies par le présent article peuvent être habilitées, selon le cas, par la loi ou par le règlement, à fixer elles-mêmes les règles applicables sur leur territoire, dans un nombre limité de matières pouvant relever du domaine de la loi ou du règlement. [...] Les habilitations prévues aux deuxième et troisième alinéas sont décidées, à la demande de la collectivité concernée, dans les conditions et sous les réserves prévues par une loi organique.",
    },
  },
  {
    key: "fr-local-corsica-proposals",
    authority: "fra",
    name: "Assembly of Corsica proposing changes to laws and regulations",
    appliesTo: ["statute", "ordinance"],
    venue: "legislature",
    openTo: "members",
    whoMaySign:
      "The Assembly of Corsica, on its own initiative, at the request of the executive council, or of the Prime Minister",
    signatures: null,
    window: null,
    outcome:
      "Proposals go to the Prime Minister, the State's representative and (for legislative proposals) the presidents of the National Assembly and Senate; the Prime Minister acknowledges receipt and an annual public report states the follow-up given; proposals are published in the Journal officiel (L4422-17).",
    source: {
      title:
        "Code général des collectivités territoriales, consolidated edition of 2026-12-01 published by codes.droit.org from the Légifrance API (not the official publisher: legifrance.gouv.fr refused the request with 403)",
      provision: "CGCT L4422-16 (I, III, V bis); L4421-1",
      url: "https://codes.droit.org/PDF/Code%20g%C3%A9n%C3%A9ral%20des%20collectivit%C3%A9s%20territoriales.pdf",
      readOn: "2026-12-01",
    },
    alsoRequired: [
      "Corsica's status: since 1 January 2018 the Collectivité de Corse is a collectivité with special status under Art. 72 of the Constitution, replacing the former collectivité territoriale de Corse and the two départements (CGCT L4421-1)",
      "the Collectivité may also ask, by reasoned deliberation, to be empowered by the legislature to set rules adapted to the island (L4422-16 II)",
      "a constitutional bill 'pour une Corse autonome au sein de la République' (new Art. 72-5) was adopted by the National Assembly at first reading on 23 June 2026, rejected by the Senate at first reading (26 October 2026), and tabled for a second reading at the Assembly on 28 October 2026 (n° 3423), sent to the Law Committee — see worked examples",
    ],
    local: true,
    concerns: "Corsica",
    quote: {
      text: "III. On its own initiative or at the request of the executive council, or of the Prime Minister, the Assembly of Corsica may present proposals to amend or adapt legislative provisions in force or being drafted concerning the powers, organisation and functioning of all the collectivités territoriales of Corsica, as well as any legislative provisions concerning the economic, social and cultural development of Corsica. ... V bis. The Prime Minister acknowledges receipt of the proposals sent to him under this article. An annual report states the follow-up given to these proposals. This report is made public.",
      original:
        "III. – De sa propre initiative ou à la demande du conseil exécutif, ou à celle du Premier ministre, l'Assemblée de Corse peut présenter des propositions tendant à modifier ou à adapter des dispositions législatives en vigueur ou en cours d'élaboration concernant les compétences, l'organisation et le fonctionnement de l'ensemble des collectivités territoriales de Corse, ainsi que toutes dispositions législatives concernant le développement économique, social et culturel de la Corse. [...] V bis.-Le Premier ministre accuse réception des propositions qui lui sont transmises sur le fondement du présent article. Un rapport annuel indique les suites qui ont été données à ces propositions. Ce rapport est rendu public.",
    },
  },
  {
    key: "it-bill",
    authority: "it",
    name: "Introducing a bill",
    appliesTo: ["statute"],
    venue: "legislature",
    openTo: "members",
    whoMaySign:
      "The Government, each member of the Chambers, bodies given the power by constitutional law (incl. Regional Councils, Art. 121), and the people (see it-popular-bill)",
    signatures: null,
    window: null,
    outcome: "The bill goes to the Chambers.",
    source: {
      title: "Costituzione della Repubblica Italiana (Senato della Repubblica)",
      provision: "Art. 71 para. 1; Art. 121 para. 2",
      url: "https://www.senato.it/istituzione/la-costituzione/parte-ii/titolo-i/sezione-ii/articolo-71",
      readOn: "2026-12-01",
    },
    quote: {
      text: "The initiative of laws belongs to the Government, to each member of the Chambers and to the bodies and entities on which it is conferred by constitutional law. [Art. 121:] [The Regional Council] may make proposals of law to the Chambers.",
      original:
        "L'iniziativa delle leggi appartiene al Governo, a ciascun membro delle Camere ed agli organi ed enti ai quali sia conferita da legge costituzionale. [Art. 121:] Può fare proposte di legge alle Camere.",
    },
  },
  {
    key: "it-popular-bill",
    authority: "it",
    name: "Popular bill (iniziativa popolare)",
    appliesTo: ["statute"],
    venue: "legislature",
    openTo: "voters",
    whoMaySign: "citizens registered on the electoral lists",
    signatures: {
      count: 50000,
    },
    window: {
      months: 6,
    },
    outcome:
      "The Chamber that receives it verifies and counts the signatures; the bill is then before Parliament.",
    source: {
      title:
        "Costituzione della Repubblica Italiana (Senato della Repubblica); Legge 25 maggio 1970, n. 352 (Normattiva)",
      provision: "Const. Art. 71 para. 2; Law 352/1970 Arts. 48–49",
      url: "https://www.senato.it/istituzione/la-costituzione/parte-ii/titolo-i/sezione-ii/articolo-71",
      readOn: "2026-12-01",
    },
    alsoRequired: [
      "a bill drafted in articles with an explanatory report",
      "signature sheets stamped no more than six months before the proposal is filed (Law 352/1970 Art. 49)",
      "filed with the President of either Chamber, which verifies the signatures (Law 352/1970 Art. 48)",
    ],
    quote: {
      text: "The people exercise the initiative of laws by means of a proposal, by at least fifty thousand voters, of a bill drafted in articles. [Law 352/1970 Art. 49:] Sheets stamped more than six months before the proposal is filed are not valid.",
      original:
        "Il popolo esercita l'iniziativa delle leggi, mediante la proposta, da parte di almeno cinquantamila elettori, di un progetto redatto in articoli. [L. 352/1970 art. 49:] Non sono validi i fogli che siano stati vidimati oltre sei mesi prima della presentazione della proposta.",
    },
  },
  {
    key: "it-abrogative-referendum",
    authority: "it",
    name: "Abrogative referendum",
    appliesTo: ["statute"],
    venue: "voters",
    openTo: "voters",
    whoMaySign: "voters",
    alsoBy: "five Regional Councils",
    signatures: {
      count: 500000,
    },
    window: {
      months: 3,
    },
    outcome:
      "A referendum is called; the proposal is approved if a majority of those entitled took part and a majority of valid votes is reached.",
    source: {
      title: "Costituzione della Repubblica Italiana (Senato della Repubblica)",
      provision: "Art. 75",
      url: "https://www.senato.it/istituzione/la-costituzione/parte-ii/titolo-i/sezione-ii/articolo-75",
      readOn: "2026-12-01",
    },
    alsoRequired: [
      "signatures deposited at the Court of Cassation within three months of the stamp on the sheets (Law 352/1970 Art. 28)",
      "requests deposited each year between 1 January and 30 September (Law 352/1970 Art. 32)",
      "admissibility decided by the Constitutional Court",
    ],
    cannotChange:
      "Tax and budget laws, amnesty and pardon, authorisation to ratify international treaties.",
    quote: {
      text: "A popular referendum is called to decide on the total or partial repeal of a law or an act having the force of law, when five hundred thousand voters or five Regional Councils request it. A referendum is not admitted for tax and budget laws, amnesty and pardon, or authorisation to ratify international treaties. ... The proposal subject to referendum is approved if the majority of those entitled have taken part in the vote and if the majority of validly cast votes is reached.",
      original:
        "È indetto referendum popolare per deliberare l'abrogazione, totale o parziale, di una legge o di un atto avente valore di legge, quando lo richiedono cinquecentomila elettori o cinque Consigli regionali. Non è ammesso il referendum per le leggi tributarie e di bilancio, di amnistia e di indulto, di autorizzazione a ratificare trattati internazionali. [...] La proposta soggetta a referendum è approvata se ha partecipato alla votazione la maggioranza degli aventi diritto, e se è raggiunta la maggioranza dei voti validamente espressi.",
    },
  },
  {
    key: "it-petition",
    authority: "it",
    name: "Petition to the Chambers",
    appliesTo: ["statute"],
    venue: "legislature",
    openTo: "everyone",
    whoMaySign: "All citizens",
    signatures: null,
    window: null,
    outcome: "Not stated in the Constitution (handled under each Chamber's rules).",
    source: {
      title: "Costituzione della Repubblica Italiana (Senato della Repubblica)",
      provision: "Art. 50",
      url: "https://www.senato.it/istituzione/la-costituzione/parte-i/titolo-iv/articolo-50",
      readOn: "2026-12-01",
    },
    quote: {
      text: "All citizens may address petitions to the Chambers to request legislative measures or to set out common needs.",
      original:
        "Tutti i cittadini possono rivolgere petizioni alle Camere per chiedere provvedimenti legislativi o esporre comuni necessità.",
    },
  },
  {
    key: "it-constitution",
    authority: "it",
    name: "Amending the Constitution (and the confirmatory referendum)",
    appliesTo: ["constitution"],
    venue: "legislature",
    openTo: "voters",
    whoMaySign: "voters, within three months of publication",
    alsoBy: "one fifth of the members of a Chamber, or five Regional Councils",
    signatures: {
      count: 500000,
    },
    window: {
      months: 3,
    },
    outcome:
      "If a referendum is requested, the law is not promulgated unless approved by a majority of valid votes; no referendum if each Chamber approved it by two thirds at the second vote.",
    source: {
      title: "Costituzione della Repubblica Italiana (Senato della Repubblica)",
      provision: "Art. 138",
      url: "https://www.senato.it/istituzione/la-costituzione/parte-ii/titolo-vi/sezione-ii/articolo-138",
      readOn: "2026-12-01",
    },
    alsoRequired: [
      "two successive deliberations in each Chamber at least three months apart, absolute majority of members at the second vote",
    ],
    quote: {
      text: "Laws revising the Constitution and other constitutional laws are adopted by each Chamber with two successive deliberations at an interval of not less than three months, and are approved by an absolute majority of the members of each Chamber at the second vote. These laws are submitted to popular referendum when, within three months of their publication, one fifth of the members of a Chamber or five hundred thousand voters or five Regional Councils request it. ... There is no referendum if the law was approved at the second vote by each Chamber by a two-thirds majority of its members.",
      original:
        "Le leggi di revisione della Costituzione e le altre leggi costituzionali sono adottate da ciascuna Camera con due successive deliberazioni ad intervallo non minore di tre mesi, e sono approvate a maggioranza assoluta dei componenti di ciascuna Camera nella seconda votazione. Le leggi stesse sono sottoposte a referendum popolare quando, entro tre mesi dalla loro pubblicazione, ne facciano domanda un quinto dei membri di una Camera o cinquecentomila elettori o cinque Consigli regionali. [...] Non si fa luogo a referendum se la legge è stata approvata nella seconda votazione da ciascuna delle Camere a maggioranza di due terzi dei suoi componenti.",
    },
  },
  {
    key: "it-local-special-statute",
    authority: "it",
    name: "Special-statute autonomy (five regions)",
    appliesTo: ["constitution"],
    venue: "legislature",
    openTo: "members",
    whoMaySign:
      "Statutes adopted by constitutional law (see each statute for who may propose changes)",
    signatures: null,
    window: null,
    outcome:
      "These regions have particular forms and conditions of autonomy under their special statutes.",
    source: {
      title: "Costituzione della Repubblica Italiana (Senato della Repubblica)",
      provision: "Art. 116 paras. 1–2",
      url: "https://www.senato.it/istituzione/la-costituzione/parte-ii/titolo-v/articolo-116",
      readOn: "2026-12-01",
    },
    local: true,
    concerns:
      "Friuli Venezia Giulia, Sardinia, Sicily, Trentino-Alto Adige/Südtirol (provinces of Trento and Bolzano), Valle d'Aosta/Vallée d'Aoste",
    quote: {
      text: "Friuli Venezia Giulia, Sardinia, Sicily, Trentino-Alto Adige/Südtirol and Valle d'Aosta/Vallée d'Aoste have particular forms and conditions of autonomy, according to their respective special statutes adopted by constitutional law. The Region Trentino-Alto Adige/Südtirol consists of the autonomous Provinces of Trento and Bolzano.",
      original:
        "Il Friuli Venezia Giulia, la Sardegna, la Sicilia, il Trentino-Alto Adige/Südtirol e la Valle d'Aosta/Vallée d'Aoste dispongono di forme e condizioni particolari di autonomia, secondo i rispettivi statuti speciali adottati con legge costituzionale. La Regione Trentino-Alto Adige/Südtirol è costituita dalle Province autonome di Trento e di Bolzano.",
    },
  },
  {
    key: "it-local-differentiated-autonomy",
    authority: "it",
    name: "How an ordinary region may obtain further forms of autonomy (differentiated autonomy)",
    appliesTo: ["statute"],
    venue: "legislature",
    openTo: "members",
    whoMaySign: "The region concerned takes the initiative, after hearing local authorities",
    signatures: null,
    window: null,
    outcome:
      "Further particular forms and conditions of autonomy may be attributed to the region by State law.",
    source: {
      title:
        "Costituzione della Repubblica Italiana (Senato della Repubblica); Legge 26 giugno 2024, n. 86 (Normattiva)",
      provision: "Const. Art. 116 para. 3; Law 86/2024 Art. 2",
      url: "https://www.senato.it/istituzione/la-costituzione/parte-ii/titolo-v/articolo-116",
      readOn: "2026-12-01",
    },
    alsoRequired: [
      "an agreement (intesa) between the State and the region, approved by the Chambers by absolute majority of members",
      "only matters of Art. 117 para. 3, and from para. 2 letters l) (organisation of justices of the peace), n) and s)",
      "procedure in Law 86/2024 Art. 2: the region's act of initiative goes to the Prime Minister and Minister for regional affairs, negotiation, preliminary agreement approved by the Council of Ministers, opinion of the Conferenza unificata (60 days), parliamentary guidance (90 days), final agreement approved by the region, then a government bill to the Chambers",
      "Constitutional Court ruling 192/2024 struck parts of Law 86/2024: transfers must concern specific functions, not whole matters, and the regional initiative must be justified in light of the subsidiarity principle (Normattiva notes; Court's ruling page https://www.cortecostituzionale.it/scheda-pronuncia/2024/192)",
    ],
    local: true,
    concerns: "any ordinary-statute region (e.g. Liguria, Lombardy, Veneto)",
    quote: {
      text: "Further particular forms and conditions of autonomy, concerning the matters of the third paragraph of Article 117 and the matters indicated in the second paragraph of the same article at letters l), limited to the organisation of the justice of the peace, n) and s), may be attributed to other Regions by State law, on the initiative of the Region concerned, after hearing the local authorities, in compliance with the principles of Article 119. The law is approved by the Chambers by absolute majority of their members, on the basis of an agreement between the State and the Region concerned. [Law 86/2024 Art. 2(1):] The act of initiative concerning the request ... is resolved by the Region, after hearing the local authorities, according to the procedures and forms established within its own statutory autonomy.",
      original:
        "Ulteriori forme e condizioni particolari di autonomia, concernenti le materie di cui al terzo comma dell'articolo 117 e le materie indicate dal secondo comma del medesimo articolo alle lettere l), limitatamente all'organizzazione della giustizia di pace, n) e s), possono essere attribuite ad altre Regioni, con legge dello Stato, su iniziativa della Regione interessata, sentiti gli enti locali, nel rispetto dei princìpi di cui all'articolo 119. La legge è approvata dalle Camere a maggioranza assoluta dei componenti, sulla base di intesa fra lo Stato e la Regione interessata. [L. 86/2024 art. 2, c. 1:] L'atto di iniziativa relativo alla richiesta di attribuzione di ulteriori forme e condizioni particolari di autonomia, ai sensi dell'articolo 116, terzo comma, della Costituzione, è deliberato dalla Regione, sentiti gli enti locali, secondo le modalità e le forme stabilite nell'ambito della propria autonomia statutaria.",
    },
  },
  {
    key: "it-local-regional-statute-referendum",
    authority: "it",
    name: "Referendum on an ordinary region's statute",
    appliesTo: ["constitution"],
    venue: "voters",
    openTo: "voters",
    whoMaySign: "voters of the Region",
    alsoBy: "one fifth of the Regional Council",
    signatures: {
      percent: 2,
      of: "voters of the Region (one fiftieth)",
    },
    window: {
      months: 3,
    },
    outcome:
      "The statute is not promulgated unless approved by a majority of valid votes. Each statute regulates the right of initiative and referendum on regional laws and administrative measures.",
    source: {
      title: "Costituzione della Repubblica Italiana (Senato della Repubblica)",
      provision: "Art. 123",
      url: "https://www.senato.it/istituzione/la-costituzione/parte-ii/titolo-v/articolo-123",
      readOn: "2026-12-01",
    },
    alsoRequired: [
      "the statute is adopted by the Regional Council by absolute majority in two deliberations at least two months apart",
    ],
    local: true,
    concerns: "any ordinary-statute region",
    quote: {
      text: "Each Region has a statute which ... determines its form of government and basic principles of organisation and operation. The statute regulates the exercise of the right of initiative and referendum on laws and administrative measures of the Region ... The statute is submitted to popular referendum if within three months of its publication one fiftieth of the voters of the Region or one fifth of the members of the Regional Council so request. The statute submitted to referendum is not promulgated unless approved by the majority of valid votes.",
      original:
        "Ciascuna Regione ha uno statuto che, in armonia con la Costituzione, ne determina la forma di governo e i princìpi fondamentali di organizzazione e funzionamento. Lo statuto regola l'esercizio del diritto di iniziativa e del referendum su leggi e provvedimenti amministrativi della Regione e la pubblicazione delle leggi e dei regolamenti regionali. [...] Lo statuto è sottoposto a referendum popolare qualora entro tre mesi dalla sua pubblicazione ne faccia richiesta un cinquantesimo degli elettori della Regione o un quinto dei componenti il Consiglio regionale. Lo statuto sottoposto a referendum non è promulgato se non è approvato dalla maggioranza dei voti validi.",
    },
  },
  {
    key: "it-local-new-region",
    authority: "it",
    name: "Merging regions or creating a new region",
    appliesTo: ["constitution"],
    venue: "voters",
    openTo: "voters",
    whoMaySign:
      "Municipal councils representing at least one third of the populations concerned request it",
    signatures: null,
    window: null,
    outcome: "The merger or creation is made by constitutional law.",
    source: {
      title: "Costituzione della Repubblica Italiana (Senato della Repubblica)",
      provision: "Art. 132 para. 1",
      url: "https://www.senato.it/istituzione/la-costituzione/parte-ii/titolo-v/articolo-132",
      readOn: "2026-12-01",
    },
    alsoRequired: [
      "the new region must have at least one million inhabitants",
      "the proposal must be approved by referendum by a majority of the populations concerned",
      "a constitutional law, after hearing the Regional Councils",
    ],
    local: true,
    concerns: "any region",
    quote: {
      text: "By constitutional law, after hearing the Regional Councils, existing Regions may be merged or new Regions created with a minimum of one million inhabitants, when requested by as many Municipal Councils as represent at least one third of the populations concerned, and the proposal is approved by referendum by the majority of those populations.",
      original:
        "Si può con legge costituzionale, sentiti i Consigli regionali, disporre la fusione di Regioni esistenti o la creazione di nuove Regioni con un minimo di un milione d'abitanti, quando ne facciano richiesta tanti Consigli comunali che rappresentino almeno un terzo delle popolazioni interessate, e la proposta sia approvata con referendum dalla maggioranza delle popolazioni stesse.",
    },
  },
  {
    key: "it-local-move-province-commune",
    authority: "it",
    name: "A province or commune moving from one region to another",
    appliesTo: ["statute"],
    venue: "voters",
    openTo: "voters",
    whoMaySign: "The provinces or communes that request it",
    signatures: null,
    window: null,
    outcome: "The province or commune is detached from one region and joined to another by law.",
    source: {
      title: "Costituzione della Repubblica Italiana (Senato della Repubblica)",
      provision: "Art. 132 para. 2",
      url: "https://www.senato.it/istituzione/la-costituzione/parte-ii/titolo-v/articolo-132",
      readOn: "2026-12-01",
    },
    alsoRequired: [
      "approval by referendum of the majority of the populations of the province(s) and commune(s) concerned",
      "a law of the Republic, after hearing the Regional Councils",
    ],
    local: true,
    concerns: "any province or commune",
    quote: {
      text: "With the approval of the majority of the populations of the Province or Provinces concerned and of the Commune or Communes concerned, expressed by referendum, and by a law of the Republic, after hearing the Regional Councils, Provinces and Communes which so request may be detached from one Region and joined to another.",
      original:
        "Si può, con l'approvazione della maggioranza delle popolazioni della Provincia o delle Province interessate e del Comune o dei Comuni interessati espressa mediante referendum e con legge della Repubblica, sentiti i Consigli regionali, consentire che Provincie e Comuni, che ne facciano richiesta, siano staccati da una Regione ed aggregati ad un'altra.",
    },
  },
  {
    key: "it-local-provinces-communes",
    authority: "it",
    name: "New provinces, new communes and boundary changes within a region",
    appliesTo: ["statute"],
    venue: "legislature",
    openTo: "members",
    whoMaySign:
      "Provinces: on the initiative of the communes; communes: the region, after hearing the populations concerned",
    signatures: null,
    window: null,
    outcome:
      "Provincial changes by law of the Republic; new communes and municipal boundaries by regional law.",
    source: {
      title: "Costituzione della Repubblica Italiana (Senato della Repubblica)",
      provision: "Art. 133",
      url: "https://www.senato.it/istituzione/la-costituzione/parte-ii/titolo-v/articolo-133",
      readOn: "2026-12-01",
    },
    local: true,
    concerns: "any region",
    quote: {
      text: "Changes to provincial boundaries and the creation of new Provinces within a Region are established by laws of the Republic, on the initiative of the Communes, after hearing the Region. The Region, after hearing the populations concerned, may by its own laws create new Communes in its territory and modify their boundaries and names.",
      original:
        "Il mutamento delle circoscrizioni provinciali e la istituzione di nuove Provincie nell'ambito d'una Regione sono stabiliti con leggi della Repubblica, su iniziativa dei Comuni, sentita la stessa Regione. La Regione, sentite le popolazioni interessate, può con sue leggi istituire nel proprio territorio nuovi Comuni e modificare le loro circoscrizioni e denominazioni.",
    },
  },
  {
    key: "it-local-liguria-popular-initiative",
    authority: "it",
    name: "Liguria: popular initiative for a regional law",
    appliesTo: ["statute"],
    venue: "legislature",
    openTo: "voters",
    whoMaySign: "voters of the Region",
    alsoBy:
      "at least ten communes, or communes with at least 50,000 inhabitants, a province, or the metropolitan city",
    signatures: {
      count: 5000,
    },
    window: null,
    outcome:
      "The Legislative Assembly must decide definitively within one year of presentation; the initiative does not lapse at the end of the legislature.",
    source: {
      title:
        "Statuto della Regione Liguria (Legge statutaria 3 maggio 2005, n. 1), testo coordinato, Raccolta Normativa Regione Liguria",
      provision: "Art. 7; Art. 10",
      url: "https://lrv.regione.liguria.it/liguriass_prod/articolo?urndoc=urn:nir:regione.liguria:statuto:2005-05-03;&pr=idx,0;artic,1;articparziale,0",
      readOn: "2026-12-01",
    },
    cannotChange:
      "Organisation of regional bodies and offices, status of regional councillors, budget, taxes, finance, landscape and environmental constraints, international agreements of the Region and implementation of EU law (Art. 10).",
    local: true,
    concerns: "Liguria",
    quote: {
      text: "The popular initiative for regional laws is exercised by presenting proposals drafted in articles: a) by at least five thousand voters of the Region; b) by at least ten Communes or by one or more Communes representing at least 50,000 inhabitants; c) by a Province; d) by the Metropolitan City. The Legislative Assembly must decide definitively on the initiatives ... within one year of their presentation.",
      original:
        "L'iniziativa popolare per la formazione delle leggi regionali si esercita con la presentazione di proposte redatte in articoli: a) da parte di almeno cinquemila elettori della Regione; b) da parte di almeno dieci Comuni o da parte di uno o più Comuni che rappresentino almeno 50.000 abitanti; c) da parte di una Provincia; d) da parte della Città metropolitana. 2. L'Assemblea Legislativa deve deliberare in via definitiva sulle iniziative di cui al comma 1 entro un anno dalla loro presentazione.",
    },
  },
  {
    key: "it-local-liguria-abrogative-referendum",
    authority: "it",
    name: "Liguria: regional abrogative referendum",
    appliesTo: ["statute", "ordinance"],
    venue: "voters",
    openTo: "voters",
    whoMaySign: "people registered on the electoral lists of the last regional election",
    signatures: {
      percent: 3.5,
      of: "those registered on the electoral lists of the last regional election",
    },
    window: null,
    outcome:
      "The President of the Regional Executive calls the referendum; the proposal is approved if a majority of those entitled voted and a majority of valid votes is reached; if rejected, the same request cannot be resubmitted for five years.",
    source: {
      title:
        "Statuto della Regione Liguria (Legge statutaria 3 maggio 2005, n. 1), testo coordinato, Raccolta Normativa Regione Liguria",
      provision: "Art. 8; Art. 10",
      url: "https://lrv.regione.liguria.it/liguriass_prod/articolo?urndoc=urn:nir:regione.liguria:statuto:2005-05-03;&pr=idx,0;artic,1;articparziale,0",
      readOn: "2026-12-01",
    },
    alsoRequired: [
      "admissibility decided by the Ufficio di Presidenza of the Regional Council before signature collection starts, within twenty days (Art. 10)",
      "no request in the year before the Assembly's term ends or the six months after elections are called",
      "no more than three questions per round",
    ],
    cannotChange: "The matters excluded in Art. 10 para. 1 and statutory provisions.",
    local: true,
    concerns: "Liguria",
    quote: {
      text: "The President of the Regional Executive calls, at the request of at least 3.5 per cent of those registered on the electoral lists of the last regional elections, a popular referendum to decide on the total or partial repeal of a regional law or of a general administrative act. The proposal submitted to referendum is approved if the majority of those entitled took part in the vote and the majority of validly cast votes is reached.",
      original:
        "Il Presidente della Giunta regionale indice, su richiesta di almeno il 3,5 per cento degli iscritti alle liste elettorali delle ultime elezioni regionali, referendum popolare per deliberare l'abrogazione totale o parziale di una legge regionale o di un atto amministrativo a carattere generale. 2. La proposta sottoposta a referendum è approvata se ha partecipato alla votazione la maggioranza degli aventi diritto e se si è raggiunta la maggioranza dei voti validamente espressi.",
    },
  },
  {
    key: "it-local-liguria-consultative-referendum",
    authority: "it",
    name: "Liguria: consultative referendum (compulsory for new communes and boundary changes)",
    appliesTo: ["statute"],
    venue: "voters",
    openTo: "voters",
    whoMaySign:
      "Promoted by the Legislative Assembly by absolute majority of its members; citizens do not hold the right to start it",
    signatures: null,
    window: {
      months: 6,
    },
    outcome:
      "The referendum must be called within six months of the Assembly's deliberation; bills creating new communes or changing municipal boundaries or names are always submitted to the populations concerned.",
    source: {
      title:
        "Statuto della Regione Liguria (Legge statutaria 3 maggio 2005, n. 1), testo coordinato, Raccolta Normativa Regione Liguria",
      provision: "Art. 9",
      url: "https://lrv.regione.liguria.it/liguriass_prod/articolo?urndoc=urn:nir:regione.liguria:statuto:2005-05-03;&pr=idx,0;artic,1;articparziale,0",
      readOn: "2026-12-01",
    },
    local: true,
    concerns: "Liguria",
    quote: {
      text: "The Legislative Assembly, to learn the views of the populations concerned on particular measures within the Council's competence, promotes a consultative referendum by a deliberation approved by an absolute majority of the members of the Assembly. ... Bills concerning the creation of new Communes, and changes to municipal boundaries and names, are always submitted to a consultative referendum of the populations concerned.",
      original:
        "L'Assemblea Legislativa, per conoscere l'orientamento delle popolazioni interessate a determinati provvedimenti di competenza consiliare, promuove referendum consultivo previa deliberazione approvata a maggioranza assoluta dei componenti dell'Assemblea stessa [...] 3. Sono sempre sottoposte a referendum consultivo delle popolazioni interessate le proposte di legge concernenti l'istituzione di nuovi Comuni, nonché i mutamenti delle circoscrizioni e delle denominazioni comunali.",
    },
  },
  {
    key: "it-local-sardinia-popular-initiative",
    authority: "it",
    name: "Sardinia: popular initiative and regional referendums",
    appliesTo: ["statute"],
    venue: "voters",
    openTo: "voters",
    whoMaySign: "voters of the Region",
    alsoBy: "one fifth of the Regional Council",
    signatures: {
      percent: 2,
      of: "voters of the Region (one fiftieth), for a referendum on the form-of-government law",
    },
    window: {
      months: 3,
    },
    outcome:
      "A form-of-government law submitted to referendum is not promulgated unless approved by a majority of valid votes.",
    source: {
      title:
        "Statuto speciale per la Sardegna (Legge costituzionale 26 febbraio 1948, n. 3), Normattiva",
      provision: "Art. 28; Art. 15",
      url: "https://www.normattiva.it/uri-res/N2Ls?urn:nir:stato:legge.costituzionale:1948-02-26;3~art15",
      readOn: "2026-12-01",
    },
    alsoRequired: [
      "the initiative of laws also belongs to the Sardinian people (Statute Art. 28)",
      "the form-of-government ('statutory') law regulates the popular initiative and the regional abrogative, propositive and consultative referendum",
      "if that law passed with two thirds of the Council, the referendum needs one thirtieth of those entitled to vote",
    ],
    local: true,
    concerns: "Sardinia",
    quote: {
      text: "[Art. 28:] The initiative of laws belongs to the regional Executive, to the members of the Council and to the Sardinian people. [Art. 15:] The regional law referred to in the second paragraph is submitted to regional referendum ... if within three months of its publication one fiftieth of the voters of the Region or one fifth of the members of the Regional Council so request. The law submitted to referendum is not promulgated unless approved by the majority of valid votes.",
      original:
        "L'iniziativa delle leggi spetta alla Giunta regionale ai membri del Consiglio ed al popolo sardo. [Art. 15:] La legge regionale di cui al secondo comma è sottoposta a referendum regionale, la cui disciplina è prevista da apposita legge regionale, qualora entro tre mesi dalla sua pubblicazione ne faccia richiesta un cinquantesimo degli elettori della Regione o un quinto dei componenti del Consiglio regionale. La legge sottoposta a referendum non è promulgata se non è approvata dalla maggioranza dei voti validi.",
    },
  },
  {
    key: "it-local-sardinia-statute-change",
    authority: "it",
    name: "Sardinia: changing its special statute (and its powers)",
    appliesTo: ["constitution"],
    venue: "legislature",
    openTo: "voters",
    whoMaySign: "voters",
    alsoBy: "the Regional Council",
    signatures: {
      count: 20000,
    },
    window: null,
    outcome: "The statute is amended by constitutional law of the Republic.",
    source: {
      title:
        "Statuto speciale per la Sardegna (Legge costituzionale 26 febbraio 1948, n. 3), Normattiva",
      provision: "Art. 54; Art. 3",
      url: "https://www.normattiva.it/uri-res/N2Ls?urn:nir:stato:legge.costituzionale:1948-02-26;3~art54",
      readOn: "2026-12-01",
    },
    alsoRequired: [
      "the constitutional-law procedure of Art. 138 applies",
      "government or parliamentary proposals go to the Regional Council for an opinion within two months; if the Council's opinion is negative after first approval by a Chamber, the President of the Region may call a consultative referendum",
      "the Region's legislative powers are listed in Art. 3 (e.g. local authorities, agriculture and forests, urban planning, hunting and fishing, tourism)",
    ],
    cannotChange: "Approved amendments are never submitted to national referendum.",
    local: true,
    concerns: "Sardinia",
    quote: {
      text: "For amendments to this Statute the procedure established by the Constitution for constitutional laws applies. The initiative of amendment may also be exercised by the Regional Council or by at least twenty thousand voters. ... If an amendment bill has been approved at first deliberation by one of the Chambers and the opinion of the Regional Council is negative, the President of the Region may call a consultative referendum before the end of the period laid down by the Constitution for the second deliberation. Approved amendments to the Statute are in any case not submitted to national referendum.",
      original:
        "Per le modificazioni del presente Statuto si applica il procedimento stabilito dalla Costituzione per le leggi costituzionali. L'iniziativa di modificazione può essere esercitata anche dal Consiglio regionale o da almeno ventimila elettori. [...] Qualora un progetto di modifica sia stato approvato in prima deliberazione da una delle Camere ed il parere del Consiglio regionale sia contrario, il Presidente della Regione può indire un referendum, consultivo prima del compimento del termine previsto dalla Costituzione per la seconda deliberazione. Le modificazioni allo Statuto approvate non sono comunque sottoposte a referendum nazionale.",
    },
  },
  {
    key: "it-local-trentino-suedtirol-statute-change",
    authority: "it",
    name: "Trentino-Alto Adige/Südtirol: changing the autonomy statute",
    appliesTo: ["constitution"],
    venue: "legislature",
    openTo: "members",
    whoMaySign:
      "Also the Regional Council, on a proposal of the Councils of the autonomous Provinces of Trento and Bolzano; citizens do not hold the right themselves",
    signatures: null,
    window: null,
    outcome: "The statute is amended by constitutional law.",
    source: {
      title:
        "Statuto speciale per il Trentino-Alto Adige/Südtirol (D.P.R. 31 agosto 1972, n. 670, testo unificato), Normattiva, text in force from 23-6-2026",
      provision: "Art. 103",
      url: "https://www.normattiva.it/uri-res/N2Ls?urn:nir:presidente.repubblica:decreto:1972-08-31;670",
      readOn: "2026-12-01",
    },
    alsoRequired: [
      "amendment bills are submitted for agreement (intesa) by absolute majority of the Regional Council and the Provincial Councils on the text approved at first deliberation; without agreement within sixty days the Chambers may adopt them by absolute majority at the second vote, without lowering the autonomy already recognised (wording in force since 23 June 2026, after Constitutional Law 18 May 2026 n. 2)",
    ],
    cannotChange: "Approved amendments are never submitted to national referendum.",
    local: true,
    concerns: "Trentino-Alto Adige/Südtirol (autonomous provinces of Trento and Bolzano)",
    quote: {
      text: "For amendments to this Statute the procedure established by the Constitution for constitutional laws applies. The initiative for amendments to this Statute also belongs to the Regional Council on a proposal of the Councils of the autonomous Provinces of Trento and Bolzano and subsequent concurring deliberation of the Regional Council. Bills amending this statute are submitted to an agreement, adopted by an absolute majority of the members of the Regional Council and of the Provincial Councils, on the text approved at first deliberation by the Chambers. If the agreement is not reached within sixty days, the Chambers may adopt the amendments by an absolute majority of their members at the second vote, without prejudice to the levels of autonomy already recognised. Approved amendments to the Statute are in any case not submitted to national referendum.",
      original:
        "Per le modificazioni del presente Statuto si applica il procedimento stabilito dalla Costituzione per le leggi costituzionali. L'iniziativa per le modificazioni del presente Statuto appartiene anche al Consiglio regionale su proposta dei Consigli delle Province autonome di Trento e di Bolzano e successiva conforme deliberazione del Consiglio regionale. I progetti di modificazione del presente statuto sono sottoposti a intesa, adottata a maggioranza assoluta dei componenti del Consiglio regionale e dei Consigli provinciali sul testo approvato in prima deliberazione dalle Camere. Ove l'intesa non sia raggiunta entro il termine di sessanta giorni, le Camere possono adottare le modificazioni con la maggioranza assoluta dei propri componenti nella seconda votazione, fermi restando i livelli di autonomia già riconosciuti. Le modifiche allo Statuto approvate non sono comunque sottoposte a referendum nazionale.",
    },
  },
  {
    key: "it-local-bolzano-trento-provincial-initiative-referendum",
    authority: "it",
    name: "Bolzano/Trento: provincial popular initiative and referendums",
    appliesTo: ["statute"],
    venue: "voters",
    openTo: "voters",
    whoMaySign: "voters of the Province",
    alsoBy: "one fifth of the Provincial Council",
    signatures: {
      percent: 2,
      of: "voters of the Province (one fiftieth)",
    },
    window: {
      months: 3,
    },
    outcome:
      "A law submitted to referendum is not promulgated unless approved by a majority of valid votes.",
    source: {
      title:
        "Statuto speciale per il Trentino-Alto Adige/Südtirol (D.P.R. 31 agosto 1972, n. 670, testo unificato), Normattiva, text in force from 23-6-2026",
      provision: "Art. 47",
      url: "https://www.normattiva.it/uri-res/N2Ls?urn:nir:presidente.repubblica:decreto:1972-08-31;670",
      readOn: "2026-12-01",
    },
    alsoRequired: [
      "the provincial law on the form of government regulates popular initiative for provincial laws and the provincial abrogative, propositive and consultative referendum",
      "if passed by two thirds of the Provincial Council, the request needs one fifteenth of those entitled to vote",
    ],
    local: true,
    concerns: "Autonomous Provinces of Bolzano/Südtirol and Trento",
    quote: {
      text: "... the provincial law, approved by the Provincial Council by an absolute majority of its members, determines the form of government of the Province and ... the exercise of the right of popular initiative for provincial laws and of the provincial abrogative, propositive and consultative referendum. ... The provincial laws referred to in the second paragraph are submitted to provincial referendum ... if within three months of their publication one fiftieth of the voters or one fifth of the members of the Provincial Council so request.",
      original:
        "[...] la legge provinciale, approvata dal Consiglio provinciale con la maggioranza assoluta dei suoi componenti, determina la forma di governo della Provincia e, specificatamente, [...] nonché l'esercizio del diritto di iniziativa popolare delle leggi provinciali e del referendum provinciale abrogativo, propositivo e consultivo. [...] Le leggi provinciali di cui al secondo comma sono sottoposte a referendum provinciale, la cui disciplina è prevista da apposita legge di ciascuna Provincia, qualora entro tre mesi dalla loro pubblicazione ne faccia richiesta un cinquantesimo degli elettori o un quinto dei componenti del Consiglio provinciale.",
    },
  },
  {
    key: "at-bill",
    authority: "at",
    name: "Introducing a bill",
    appliesTo: ["statute"],
    venue: "legislature",
    openTo: "members",
    whoMaySign:
      "Members of the Nationalrat, the Bundesrat or one third of its members, the Federal Government; citizens act through a Volksbegehren (see at-volksbegehren)",
    signatures: null,
    window: null,
    outcome: "The proposal goes to the Nationalrat.",
    source: {
      title: "Bundes-Verfassungsgesetz (B-VG), RIS consolidated version of 01.12.2026",
      provision: "Art. 41 para. 1",
      url: "https://www.ris.bka.gv.at/GeltendeFassung.wxe?Abfrage=Bundesnormen&Gesetzesnummer=10000138",
      readOn: "2026-12-01",
    },
    quote: {
      text: "Legislative proposals reach the Nationalrat as motions of its members, of the Bundesrat or of one third of the members of the Bundesrat, and as bills of the Federal Government.",
      original:
        "Gesetzesvorschläge gelangen an den Nationalrat als Anträge seiner Mitglieder, des Bundesrates oder eines Drittels der Mitglieder des Bundesrates sowie als Vorlagen der Bundesregierung.",
    },
  },
  {
    key: "at-volksbegehren",
    authority: "at",
    name: "Popular initiative (Volksbegehren)",
    appliesTo: ["statute", "constitution"],
    venue: "legislature",
    openTo: "voters",
    whoMaySign:
      "Persons entitled to vote for the Nationalrat on the last day of the registration period",
    signatures: {
      count: 100000,
    },
    window: {
      days: 8,
    },
    outcome:
      "The federal electoral authority submits it to the Nationalrat; Volksbegehren have priority on the agenda, committee deliberation must start within one month of referral and a report is due after four more months (GOG-NR § 24).",
    source: {
      title:
        "Bundes-Verfassungsgesetz (B-VG), RIS consolidated version of 01.12.2026; Volksbegehrengesetz 2018; Geschäftsordnungsgesetz 1975",
      provision: "B-VG Art. 41 para. 2; VoBeG §§ 3, 6; GOG-NR § 24",
      url: "https://www.ris.bka.gv.at/GeltendeFassung.wxe?Abfrage=Bundesnormen&Gesetzesnummer=10000138",
      readOn: "2026-12-01",
    },
    alsoRequired: [
      "or one sixth of the voters of each of three Länder",
      "to start: support declarations from voters equal to one per mille of Austria's resident population at the last census (VoBeG § 3(2))",
      "registration period of normally eight consecutive days (VoBeG § 6(3)); support declarations given beforehand count as registrations (VoBeG § 5(4))",
      "must concern a matter to be regulated by federal law; may be framed as a draft law",
    ],
    quote: {
      text: "Every Volksbegehren supported by 100,000 persons entitled to vote or by one sixth each of the persons entitled to vote in three Länder must be submitted by the federal electoral authority to the Nationalrat for consideration. ... The Volksbegehren must concern a matter to be regulated by federal law and may be put in the form of a draft law. [VoBeG § 6(3):] The registration period shall in principle extend over eight consecutive days. [GOG-NR § 24(2):] Preliminary deliberation of a Volksbegehren must begin within one month of referral to the committee. After a further four months a report must in any case be made to the Nationalrat.",
      original:
        "Jedes von 100 000 Stimmberechtigten oder von je einem Sechstel der Stimmberechtigten dreier Länder unterstützte Volksbegehren ist von der Bundeswahlbehörde dem Nationalrat zur Behandlung vorzulegen. [...] Das Volksbegehren muss eine durch Bundesgesetz zu regelnde Angelegenheit betreffen und kann in Form eines Gesetzesantrages gestellt werden. [VoBeG § 6 Abs. 3:] Der Eintragungszeitraum hat sich grundsätzlich auf acht aufeinanderfolgende Tage zu erstrecken [...] [GOG-NR § 24 Abs. 2:] Die Vorberatung eines Volksbegehrens hat innerhalb eines Monates nach Zuweisung an den Ausschuß zu beginnen. Nach weiteren vier Monaten ist dem Nationalrat jedenfalls ein Bericht zu erstatten.",
    },
  },
  {
    key: "at-volksabstimmung",
    authority: "at",
    name: "Referendum on a law passed by the Nationalrat (Volksabstimmung)",
    appliesTo: ["statute"],
    venue: "voters",
    openTo: "members",
    whoMaySign:
      "The Nationalrat by resolution, or a majority of its members; citizens do not hold the right to call it",
    signatures: null,
    window: null,
    outcome: "The absolute majority of valid votes decides (Art. 45).",
    source: {
      title: "Bundes-Verfassungsgesetz (B-VG), RIS consolidated version of 01.12.2026",
      provision: "Art. 43; Art. 45",
      url: "https://www.ris.bka.gv.at/GeltendeFassung.wxe?Abfrage=Bundesnormen&Gesetzesnummer=10000138",
      readOn: "2026-12-01",
    },
    quote: {
      text: "Every legislative resolution of the Nationalrat shall be submitted to a referendum after the procedure under Art. 42 or Art. 42a, but before its authentication by the Federal President, if the Nationalrat so resolves or the majority of the members of the Nationalrat so demands.",
      original:
        "Einer Volksabstimmung ist jeder Gesetzesbeschluss des Nationalrates nach Beendigung des Verfahrens gemäß Art. 42 beziehungsweise gemäß Art. 42a, jedoch vor seiner Beurkundung durch den Bundespräsidenten, zu unterziehen, wenn der Nationalrat es beschließt oder die Mehrheit der Mitglieder des Nationalrates es verlangt.",
    },
  },
  {
    key: "at-constitution",
    authority: "at",
    name: "Amending the Federal Constitution",
    appliesTo: ["constitution"],
    venue: "legislature",
    openTo: "members",
    whoMaySign:
      "The Nationalrat (two thirds, half of members present); citizens do not hold the right themselves (a Volksbegehren may propose it)",
    signatures: null,
    window: null,
    outcome: "Adopted as a constitutional law, after any referendum required.",
    source: {
      title: "Bundes-Verfassungsgesetz (B-VG), RIS consolidated version of 01.12.2026",
      provision: "Art. 44",
      url: "https://www.ris.bka.gv.at/GeltendeFassung.wxe?Abfrage=Bundesnormen&Gesetzesnummer=10000138",
      readOn: "2026-12-01",
    },
    alsoRequired: [
      "the Bundesrat must consent by two thirds where the Länder's legislative or executive competence is restricted",
      "a total revision always goes to a referendum of the whole federal people; a partial revision only if one third of the members of the Nationalrat or Bundesrat demands it",
    ],
    quote: {
      text: "Constitutional laws or constitutional provisions contained in ordinary laws may be adopted by the Nationalrat only in the presence of at least half of the members and by a majority of two thirds of the votes cast ... Any total revision of the Federal Constitution, but a partial revision only if one third of the members of the Nationalrat or of the Bundesrat so demands, shall ... be submitted to a vote of the entire federal people.",
      original:
        "Verfassungsgesetze oder in einfachen Gesetzen enthaltene Verfassungsbestimmungen können vom Nationalrat nur in Anwesenheit von mindestens der Hälfte der Mitglieder und mit einer Mehrheit von zwei Dritteln der abgegebenen Stimmen beschlossen werden [...] Jede Gesamtänderung der Bundesverfassung, eine Teiländerung aber nur, wenn dies von einem Drittel der Mitglieder des Nationalrates oder des Bundesrates verlangt wird, ist nach Beendigung des Verfahrens gemäß Art. 42, jedoch vor der Beurkundung durch den Bundespräsidenten, einer Abstimmung des gesamten Bundesvolkes zu unterziehen.",
    },
  },
  {
    key: "at-volksbefragung",
    authority: "at",
    name: "Consultative vote (Volksbefragung)",
    appliesTo: ["statute"],
    venue: "voters",
    openTo: "members",
    whoMaySign:
      "The Nationalrat, on a motion of its members or of the Federal Government after the Main Committee; citizens do not hold the right to call it",
    signatures: null,
    window: null,
    outcome:
      "The federal electoral authority submits the result to the Nationalrat and the Federal Government.",
    source: {
      title: "Bundes-Verfassungsgesetz (B-VG), RIS consolidated version of 01.12.2026",
      provision: "Art. 49b",
      url: "https://www.ris.bka.gv.at/GeltendeFassung.wxe?Abfrage=Bundesnormen&Gesetzesnummer=10000138",
      readOn: "2026-12-01",
    },
    cannotChange: "Elections and matters for decision by a court or administrative authority.",
    quote: {
      text: "A consultative vote on a matter of fundamental and Austria-wide importance, for whose regulation federal legislation is competent, shall take place if the Nationalrat so resolves on a motion of its members or of the Federal Government after preliminary deliberation in the Main Committee.",
      original:
        "Eine Volksbefragung über eine Angelegenheit von grundsätzlicher und gesamtösterreichischer Bedeutung, zu deren Regelung die Bundesgesetzgebung zuständig ist, hat stattzufinden, sofern der Nationalrat dies auf Grund eines Antrages seiner Mitglieder oder der Bundesregierung nach Vorberatung im Hauptausschuss beschließt.",
    },
  },
  {
    key: "at-buergerinitiative",
    authority: "at",
    name: "Parliamentary citizens' initiative (Bürgerinitiative) and petition",
    appliesTo: ["statute"],
    venue: "legislature",
    openTo: "everyone",
    whoMaySign: "Austrian citizens aged 16 or over (the first signatory on the electoral register)",
    alsoBy: "a member of the Nationalrat, as a petition",
    signatures: {
      count: 500,
    },
    window: null,
    outcome: "The President refers it to the Committee on Petitions and Citizens' Initiatives.",
    source: {
      title: "Geschäftsordnungsgesetz 1975 (GOG-NR), RIS consolidated version of 01.12.2026",
      provision: "§ 100",
      url: "https://www.ris.bka.gv.at/GeltendeFassung.wxe?Abfrage=Bundesnormen&Gesetzesnummer=10000576",
      readOn: "2026-12-01",
    },
    alsoRequired: [
      "must be in writing and concern a matter that is federal in legislation or execution",
    ],
    quote: {
      text: "Concerns submitted to the Nationalrat are dealt with only if they are submitted in writing, relate to a matter that is federal in legislation or execution, and 1. are handed in as petitions by a member of the Nationalrat or 2. are supported as citizens' initiatives by at least 500 Austrian citizens who have reached 16 years of age at the time of support.",
      original:
        "Dem Nationalrat unterbreitete Anliegen sind nur zu verhandeln, wenn sie schriftlich vorgelegt werden, sich auf eine Angelegenheit beziehen, die in Gesetzgebung oder Vollziehung Bundessache ist, und 1. als Petitionen von einem Mitglied des Nationalrates überreicht oder 2. als Bürgerinitiativen von mindestens 500 österreichischen Staatsbürgern, die im Zeitpunkt der Unterstützung das 16. Lebensjahr vollendet haben, unterstützt worden sind.",
    },
  },
  {
    key: "at-individualantrag",
    authority: "at",
    name: "Individual application to the Constitutional Court against a law",
    appliesTo: ["statute"],
    venue: "authorities",
    openTo: "everyone",
    whoMaySign:
      "A person who claims to be directly infringed in their rights by the unconstitutionality, where the law took effect for them without a court decision or administrative ruling; also a party to a first-instance case on appeal",
    signatures: null,
    window: null,
    outcome: "The Verfassungsgerichtshof rules on the law's unconstitutionality.",
    source: {
      title: "Bundes-Verfassungsgesetz (B-VG), RIS consolidated version of 01.12.2026",
      provision: "Art. 140 para. 1 no. 1",
      url: "https://www.ris.bka.gv.at/GeltendeFassung.wxe?Abfrage=Bundesnormen&Gesetzesnummer=10000138",
      readOn: "2026-12-01",
    },
    quote: {
      text: "The Constitutional Court decides on the unconstitutionality of laws ... on the application of a person who claims to be directly infringed in their rights by this unconstitutionality, if the law has become effective for this person without a court decision or an administrative ruling.",
      original:
        "Der Verfassungsgerichtshof erkennt über Verfassungswidrigkeit von Gesetzen [...] auf Antrag einer Person, die unmittelbar durch diese Verfassungswidrigkeit in ihren Rechten verletzt zu sein behauptet, wenn das Gesetz ohne Fällung einer gerichtlichen Entscheidung oder ohne Erlassung eines Bescheides für diese Person wirksam geworden ist;",
    },
  },
  {
    key: "at-local-land-powers",
    authority: "at",
    name: "Powers that stay with the Länder, and a Land's own constitution",
    appliesTo: ["constitution", "statute"],
    venue: "legislature",
    openTo: "members",
    whoMaySign:
      "The Landtag (a Land constitutional law needs two thirds of votes cast in Tyrol, Tiroler Landesordnung Art. 38(2))",
    signatures: null,
    window: null,
    outcome:
      "Matters not expressly given to the Federation remain in the Länder's own sphere; each Land may amend its constitution by Land constitutional law.",
    source: {
      title: "Bundes-Verfassungsgesetz (B-VG), RIS consolidated version of 01.12.2026",
      provision: "Art. 15 para. 1; Art. 99 para. 1",
      url: "https://www.ris.bka.gv.at/GeltendeFassung.wxe?Abfrage=Bundesnormen&Gesetzesnummer=10000138",
      readOn: "2026-12-01",
    },
    cannotChange:
      "A Land constitution may be amended only insofar as the Federal Constitution is not affected (Art. 99).",
    local: true,
    concerns: "any Land",
    quote: {
      text: "[Art. 15(1):] Insofar as a matter is not expressly assigned by the Federal Constitution to federal legislation or also to federal execution, it remains within the autonomous sphere of the Länder. [Art. 99(1):] The Land constitution, to be enacted by Land constitutional law, may be amended by Land constitutional law insofar as the Federal Constitution is not affected.",
      original:
        "[Art. 15 Abs. 1:] Soweit eine Angelegenheit nicht ausdrücklich durch die Bundesverfassung der Gesetzgebung oder auch der Vollziehung des Bundes übertragen ist, verbleibt sie im selbständigen Wirkungsbereich der Länder. [Art. 99 Abs. 1:] Die durch Landesverfassungsgesetz zu erlassende Landesverfassung kann, insoweit dadurch die Bundesverfassung nicht berührt wird, durch Landesverfassungsgesetz abgeändert werden.",
    },
  },
  {
    key: "at-local-boundary-change",
    authority: "at",
    name: "Changing the boundaries between Länder",
    appliesTo: ["constitution", "statute"],
    venue: "legislature",
    openTo: "members",
    whoMaySign: "The Federation and the Länder concerned, by concurring laws",
    signatures: null,
    window: null,
    outcome: "The boundary changes once concurring federal and Land laws are in force.",
    source: {
      title: "Bundes-Verfassungsgesetz (B-VG), RIS consolidated version of 01.12.2026",
      provision: "Art. 3 paras. 2–4",
      url: "https://www.ris.bka.gv.at/GeltendeFassung.wxe?Abfrage=Bundesnormen&Gesetzesnummer=10000138",
      readOn: "2026-12-01",
    },
    alsoRequired: [
      "the Nationalrat's decision needs half of members present and two thirds of votes cast, except for boundary adjustments",
      "treaties changing the federal border need the consent of the Länder concerned",
    ],
    local: true,
    concerns: "any Land",
    quote: {
      text: "Boundary changes within the federal territory require concurring laws of the Federation and of the Länder concerned. For boundary adjustments within the federal territory, concurring laws of the Länder concerned suffice.",
      original:
        "Grenzänderungen innerhalb des Bundesgebietes bedürfen übereinstimmender Gesetze des Bundes und der betroffenen Länder. Für Grenzbereinigungen innerhalb des Bundesgebietes genügen übereinstimmende Gesetze der betroffenen Länder.",
    },
  },
  {
    key: "at-local-tirol-volksbegehren",
    authority: "at",
    name: "Tyrol: Land popular initiative (Volksbegehren)",
    appliesTo: ["statute"],
    venue: "legislature",
    openTo: "voters",
    whoMaySign: "persons entitled to vote for the Landtag",
    alsoBy: "at least 40 municipalities, or the City of Innsbruck, by council resolution",
    signatures: {
      count: 7500,
    },
    window: null,
    outcome:
      "The Land government must submit it to the Landtag without delay; if a law based on it was rejected in a Volksabstimmung, the same matter may not be raised again for five years.",
    source: {
      title: "Tiroler Landesordnung 1989, RIS Landesrecht Tirol consolidated version of 01.12.2026",
      provision: "Art. 37 (with Art. 35)",
      url: "https://www.ris.bka.gv.at/GeltendeFassung.wxe?Abfrage=LrT&Gesetzesnummer=10000103",
      readOn: "2026-12-01",
    },
    alsoRequired: [
      "may be a draft law or a simple proposal; must be reasoned",
      "procedure regulated by Land law (window not stated in the Landesordnung)",
    ],
    local: true,
    concerns: "Tyrol",
    quote: {
      text: "The Land government shall submit without delay to the Landtag every motion for the enactment, amendment or repeal of Land laws (Volksbegehren) made by at least 7,500 persons entitled to vote for the Landtag or by at least 40 municipalities or by the City of Innsbruck on the basis of municipal council resolutions.",
      original:
        "Die Landesregierung hat jeden von wenigstens 7.500 zum Landtag Wahlberechtigten oder von wenigstens 40 Gemeinden oder von der Stadt Innsbruck auf Grund von Gemeinderatsbeschlüssen gestellten Antrag auf Erlassung, Änderung oder Aufhebung von Landesgesetzen (Volksbegehren) unverzüglich dem Landtag vorzulegen.",
    },
  },
  {
    key: "at-local-tirol-volksabstimmung",
    authority: "at",
    name: "Tyrol: referendum on a law passed by the Landtag",
    appliesTo: ["statute"],
    venue: "voters",
    openTo: "voters",
    whoMaySign: "persons entitled to vote for the Landtag",
    alsoBy: "the Landtag, or at least 40 municipalities by council resolution",
    signatures: {
      count: 7500,
    },
    window: {
      days: 42,
    },
    outcome:
      "The law is rejected if more than 50% of those entitled took part and the majority of valid votes is against it; a rejected law may not be promulgated.",
    source: {
      title: "Tiroler Landesordnung 1989, RIS Landesrecht Tirol consolidated version of 01.12.2026",
      provision: "Art. 39",
      url: "https://www.ris.bka.gv.at/GeltendeFassung.wxe?Abfrage=LrT&Gesetzesnummer=10000103",
      readOn: "2026-12-01",
    },
    cannotChange:
      "Laws to avert obvious irreparable harm, laws required to implement EU acts, treaties or federal rules, and laws due by a Constitutional Court deadline.",
    local: true,
    concerns: "Tyrol",
    quote: {
      text: "A legislative resolution shall ... be submitted to a referendum before its promulgation in the Land Law Gazette if the Landtag so resolves or if within six weeks of the resolution at least 7,500 persons entitled to vote for the Landtag or at least 40 municipalities on the basis of municipal council resolutions so demand. ... A legislative resolution is deemed rejected if more than 50 per cent of those entitled to vote took part in the referendum and the majority of valid votes was cast against it.",
      original:
        "Ein Gesetzesbeschluß ist, soweit im Abs. 2 nichts anderes bestimmt ist, vor seiner Kundmachung im Landesgesetzblatt einer Volksabstimmung zu unterziehen, wenn der Landtag dies beschließt oder wenn binnen sechs Wochen nach der Beschlußfassung wenigstens 7.500 zum Landtag Wahlberechtigte oder wenigstens 40 Gemeinden auf Grund von Gemeinderatsbeschlüssen dies verlangen. [...] Ein Gesetzesbeschluß gilt als abgelehnt, wenn mehr als 50 v.H. der Stimmberechtigten an der Volksabstimmung teilgenommen haben und die Mehrheit der gültigen Stimmen dagegen abgegeben wurde.",
    },
  },
  {
    key: "at-local-tirol-volksbefragung",
    authority: "at",
    name: "Tyrol: consultative vote (Volksbefragung), Land-wide or in part of the Land",
    appliesTo: ["statute", "ordinance"],
    venue: "voters",
    openTo: "voters",
    whoMaySign: "persons entitled to vote for the Landtag",
    alsoBy:
      "the Landtag, or at least 40 municipalities; for part of the Land, 25% of its voters with main residence there, or its municipalities",
    signatures: {
      count: 7500,
    },
    window: null,
    outcome: "The Land government must hold the consultative vote.",
    source: {
      title: "Tiroler Landesordnung 1989, RIS Landesrecht Tirol consolidated version of 01.12.2026",
      provision: "Art. 60",
      url: "https://www.ris.bka.gv.at/GeltendeFassung.wxe?Abfrage=LrT&Gesetzesnummer=10000103",
      readOn: "2026-12-01",
    },
    alsoRequired: [
      "for a vote in part of the Land (at least one municipality): 25 per cent of the Landtag voters with main residence in that part",
    ],
    cannotChange:
      "Matters of a municipality's own sphere and matters concerning particular persons.",
    local: true,
    concerns: "Tyrol",
    quote: {
      text: "The Land government shall hold a consultative vote in the whole Land if the Landtag so resolves or at least 7,500 persons entitled to vote for the Landtag or at least 40 municipalities on the basis of municipal council resolutions so demand. ... The Land government shall hold a consultative vote in part of the Land if at least 25 per cent of the persons entitled to vote for the Landtag who have their main residence in that part, or the municipalities situated there on the basis of municipal council resolutions, so demand.",
      original:
        "Die Landesregierung hat eine Volksbefragung im gesamten Landesgebiet durchzuführen, wenn der Landtag dies beschließt oder wenigstens 7.500 zum Landtag Wahlberechtigte oder wenigstens 40 Gemeinden auf Grund von Gemeinderatsbeschlüssen dies verlangen. [...] Die Landesregierung hat in einem Teil des Landesgebietes eine Volksbefragung durchzuführen, wenn wenigstens 25 v.H. der zum Landtag Wahlberechtigten, die in diesem Teil des Landesgebietes den Hauptwohnsitz haben, oder die in diesem Teil des Landesgebietes gelegenen Gemeinden auf Grund von Gemeinderatsbeschlüssen dies verlangen.",
    },
  },
  {
    key: "gb-bill",
    authority: "uk",
    name: "Introducing a bill (incl. Private Members' Bills)",
    appliesTo: ["statute"],
    venue: "legislature",
    openTo: "members",
    whoMaySign:
      "Government ministers (government bills); MPs and Peers who are not ministers (Private Members' Bills): 20 MPs drawn in the ballot, any MP under the Ten Minute Rule, any MP by presentation (Standing Order No. 57). Citizens do not hold the right themselves.",
    signatures: null,
    window: null,
    outcome:
      "Like government bills, PMBs must pass through both Houses of Parliament to become law; ballot bills have priority for the Friday sittings set aside for PMBs.",
    source: {
      title:
        "Hansard Society, 'What is a Private Members' Bill?' (reputable publisher; parliament.uk and erskinemay.parliament.uk refused automated access with a challenge page)",
      provision: "House of Commons Standing Order No. 57 as described; ballot; Ten Minute Rule",
      url: "https://www.hansardsociety.org.uk/publications/guides/what-is-a-private-members-bill",
      readOn: "2026-12-01",
    },
    quote: {
      text: "Private Members' Bills (PMBs) are bills introduced by MPs and Peers who are not government ministers. ... At the start of a new parliamentary Session backbench MPs can enter the PMB ballot. The 20 MPs whose names are drawn may introduce a Bill of their choice. ... Any MP is permitted under Standing Order No. 57 to introduce a bill of his or her choice, having given prior notice to the Public Bill Office. ... Like government bills, PMBs must pass through both Houses of Parliament if they are to become law.",
    },
  },
  {
    key: "gb-e-petition",
    authority: "uk",
    name: "E-petition to the UK Government and Parliament",
    appliesTo: ["statute", "other"],
    venue: "legislature",
    openTo: "everyone",
    whoMaySign:
      "British citizens and UK residents (create and sign); five supporters needed before the petition is checked",
    signatures: {
      count: 10000,
    },
    window: {
      months: 6,
    },
    outcome:
      "10,000 signatures: a response from the UK Government. 100,000 signatures: considered for debate by the Petitions Committee and usually debated (a general debate, not a vote on the request).",
    source: {
      title: "UK Parliament Petitions, 'How petitions work'",
      provision: "Help page",
      url: "https://petition.parliament.uk/help",
      readOn: "2026-12-01",
    },
    alsoRequired: [
      "Must ask for a clear action from the UK Government or Parliament on something they are responsible for",
      "Must meet the petition standards",
      "5 supporters before publication",
    ],
    quote: {
      text: "Once a petition is published, it is open for 6 months to gather signatures. If an e-petition receives 10,000 signatures, it will receive a response from the Government. If it receives 100,000 signatures it may be debated in Parliament. ... British citizens and UK residents can create an e-petition. ... All petitions that get 100,000 signatures will be considered for debate, and are usually debated. ... Petitions debates don’t end with a vote on whether to implement the request of the petition.",
    },
  },
  {
    key: "gb-recall",
    authority: "uk",
    name: "Recall petition against an MP",
    appliesTo: ["other"],
    venue: "voters",
    openTo: "voters",
    whoMaySign:
      "persons registered in the register of parliamentary electors for the constituency (aged 18 or over on the last day of the signing period)",
    signatures: {
      percent: 10,
      of: "eligible registered electors in the constituency",
    },
    window: {
      days: 42,
    },
    outcome:
      "If at least 10% validly sign, the MP loses the seat and a by-election is held (the MP may stand in it).",
    source: {
      title: "Recall of MPs Act 2015",
      provision: "ss. 1, 9(2), 14(3)",
      url: "https://www.legislation.gov.uk/ukpga/2015/25/section/14",
      readOn: "2026-12-01",
    },
    alsoRequired: [
      "Opens only after a recall condition is met: a custodial sentence after conviction, a Commons suspension of at least 10 sitting days / 14 days following a Committee on Standards report, or a conviction for false allowances claims; the Speaker gives notice",
    ],
    quote: {
      text: "(3)For the purposes of this Act, a recall petition is successful if the number of persons who validly sign the petition is at least 10% of the number of eligible registered electors. [s. 9(2)] In this Act “the signing period” means the period of 6 weeks beginning with the designated day. [s. 1(2)] “recall petition” means a petition calling— (a)for an MP to lose his or her seat in the House of Commons, and (b)for a by-election to be held to decide who should be the MP for the constituency in question.",
    },
  },
  {
    key: "gb-local-scotland-referendum-lock",
    authority: "uk",
    name: "Scottish Parliament and Government: abolition only after a referendum in Scotland",
    appliesTo: ["constitution"],
    venue: "voters",
    openTo: "voters",
    whoMaySign: "The people of Scotland voting in a referendum",
    signatures: null,
    window: null,
    outcome:
      "The Scottish Parliament and Scottish Government are not to be abolished except on the basis of a decision of the people of Scotland voting in a referendum.",
    source: {
      title: "Scotland Act 1998 (inserted by Scotland Act 2016, c. 11, s. 1, in force 23.3.2016)",
      provision: "s. 63A",
      url: "https://www.legislation.gov.uk/ukpga/1998/46/section/63A",
      readOn: "2026-12-01",
    },
    local: true,
    concerns: "Scotland",
    quote: {
      text: "(1)The Scottish Parliament and the Scottish Government are a permanent part of the United Kingdom's constitutional arrangements. ... (3)In view of that commitment it is declared that the Scottish Parliament and the Scottish Government are not to be abolished except on the basis of a decision of the people of Scotland voting in a referendum.",
    },
  },
  {
    key: "gb-local-scotland-s30-order",
    authority: "uk",
    name: "Changing what is reserved from the Scottish Parliament (section 30 order)",
    appliesTo: ["constitution", "statute"],
    venue: "legislature",
    openTo: "members",
    whoMaySign:
      "His Majesty by Order in Council (Schedule 5 defines reserved matters). Citizens do not hold the right themselves.",
    signatures: null,
    window: null,
    outcome:
      "Schedules 4 and 5 (protected enactments and reserved matters) may be modified, changing what the Scottish Parliament may legislate on; an Act of the Scottish Parliament does not cease to have effect merely because a later alteration takes the matter out of competence.",
    source: {
      title: "Scotland Act 1998",
      provision: "s. 30",
      url: "https://www.legislation.gov.uk/ukpga/1998/46/section/30",
      readOn: "2026-12-01",
    },
    local: true,
    concerns: "Scotland",
    quote: {
      text: "(1)Schedule 5 (which defines reserved matters) shall have effect. (2)Her Majesty may by Order in Council make any modifications of Schedule 4 or 5 which She considers necessary or expedient. ... (6)Where the effect of the alteration is that a provision of an Act of the Scottish Parliament ceases to be within the legislative competence of the Parliament, the provision does not for that reason cease to have effect (unless an enactment provides otherwise).",
    },
  },
  {
    key: "gb-local-scotland-petition",
    authority: "uk",
    name: "Petition to the Scottish Parliament",
    appliesTo: ["statute", "other"],
    venue: "legislature",
    openTo: "everyone",
    whoMaySign:
      "Any person or organisation (no age or residence requirement); MSPs cannot submit but can support",
    signatures: null,
    window: null,
    outcome:
      "Considered by the Public Petitions Committee whether or not it collects signatures; the committee may take evidence, refer it to another committee, recommend actions for the Scottish Government, ask for a debate in the Chamber, or close it.",
    source: {
      title: "Scottish Parliament, 'About petitions'",
      provision: "Standing Orders r. 15.4.2 as described",
      url: "https://www.parliament.scot/get-involved/petitions/about-petitions",
      readOn: "2026-12-01",
    },
    alsoRequired: [
      "Must be about a devolved matter relevant to the whole country",
      "Petitioner should first contact at least 1 MSP or the Scottish Government",
      "Standing Orders rule 15.4.2 particulars",
    ],
    local: true,
    concerns: "Scotland",
    quote: {
      text: "Any person or organisation can submit a petition: you do not have to be a certain age or live in Scotland. MSPs cannot submit a petition but they can support them. ... There is no requirement for petitions to reach a certain number of signatures before it will be looked at by the Public Petitions Committee. ... It might decide to: ... recommend actions for the Scottish Government; ask for a debate about the petition in the Chamber; close the petition",
    },
  },
  {
    key: "gb-local-wales-referendum-lock",
    authority: "uk",
    name: "Senedd and Welsh Government: abolition only after a referendum in Wales",
    appliesTo: ["constitution"],
    venue: "voters",
    openTo: "voters",
    whoMaySign: "The people of Wales voting in a referendum",
    signatures: null,
    window: null,
    outcome:
      "The Senedd and the Welsh Government are not to be abolished except on the basis of a decision of the people of Wales voting in a referendum.",
    source: {
      title:
        "Government of Wales Act 2006 (Part A1 inserted by Wales Act 2017, c. 4, in force 31.3.2017; 'Senedd' substituted 6.5.2020)",
      provision: "s. A1",
      url: "https://www.legislation.gov.uk/ukpga/2006/32/section/A1",
      readOn: "2026-12-01",
    },
    local: true,
    concerns: "Wales",
    quote: {
      text: "(1)The [Senedd] established by Part 1 and the Welsh Government established by Part 2 are a permanent part of the United Kingdom's constitutional arrangements. ... (3)In view of that commitment it is declared that the [Senedd] and the Welsh Government are not to be abolished except on the basis of a decision of the people of Wales voting in a referendum.",
    },
  },
  {
    key: "gb-local-wales-petition",
    authority: "uk",
    name: "Petition to the Senedd",
    appliesTo: ["statute", "other"],
    venue: "legislature",
    openTo: "everyone",
    whoMaySign:
      "anyone, once (a person or organisation with an address in Wales creates it, with 2 supporters)",
    signatures: {
      count: 250,
    },
    window: null,
    outcome:
      "Over 250 signatures: reviewed by the Petitions Committee. Over 10,000: the Committee will consider asking for a debate in the Senedd chamber.",
    source: {
      title:
        "Senedd Cymru / Welsh Parliament Petitions, 'How petitions work' (senedd.wales returned 403; this is the Senedd's own petitions site)",
      provision: "Help page",
      url: "https://petitions.senedd.wales/help",
      readOn: "2026-12-01",
    },
    alsoRequired: [
      "Must call for a specific action from the Senedd or Welsh Government on something they are responsible for",
    ],
    local: true,
    concerns: "Wales",
    quote: {
      text: "You create a petition. Only people or organisations with an address in Wales can create a petition. ... The Petitions Committee reviews all petitions that collect over 250 signatures. ... If your petition gets over 10,000 signatures, the Petitions Committee will consider asking for a debate in the Senedd chamber.",
    },
  },
  {
    key: "gb-local-ni-poll",
    authority: "uk",
    name: "Poll on the status of Northern Ireland (Northern Ireland Act 1998, s. 1 and Sch. 1)",
    appliesTo: ["constitution"],
    venue: "voters",
    openTo: "voters",
    whoMaySign:
      "The persons entitled to vote as specified in the Secretary of State's order; the poll is ordered by the Secretary of State",
    signatures: null,
    window: null,
    outcome:
      "Northern Ireland remains part of the United Kingdom and does not cease to be so without the consent of a majority voting in such a poll; if the majority wish is to form part of a united Ireland, the Secretary of State lays before Parliament proposals agreed between the two Governments.",
    source: {
      title: "Northern Ireland Act 1998",
      provision: "s. 1; Sch. 1 paras 1-4",
      url: "https://www.legislation.gov.uk/ukpga/1998/47/schedule/1",
      readOn: "2026-12-01",
    },
    alsoRequired: ["Not earlier than seven years after a previous poll under the Schedule"],
    local: true,
    concerns: "Northern Ireland",
    quote: {
      text: "[s. 1(1)] It is hereby declared that Northern Ireland in its entirety remains part of the United Kingdom and shall not cease to be so without the consent of a majority of the people of Northern Ireland voting in a poll held for the purposes of this section in accordance with Schedule 1. (2)But if the wish expressed by a majority in such a poll is that Northern Ireland should cease to be part of the United Kingdom and form part of a united Ireland, the Secretary of State shall lay before Parliament such proposals to give effect to that wish as may be agreed between Her Majesty’s Government in the United Kingdom and the Government of Ireland. [Sch. 1] 1 The Secretary of State may by order direct the holding of a poll for the purposes of section 1 on a date specified in the order. 2 Subject to paragraph 3, the Secretary of State shall exercise the power under paragraph 1 if at any time it appears likely to him that a majority of those voting would express a wish that Northern Ireland should cease to be part of the United Kingdom and form part of a united Ireland. 3 The Secretary of State shall not make an order under paragraph 1 earlier than seven years after the holding of a previous poll under this Schedule.",
    },
  },
  {
    key: "gb-local-england-combined-authority",
    authority: "uk",
    name: "Locally led proposal for a combined authority (English devolution)",
    appliesTo: ["statute", "ordinance"],
    venue: "authorities",
    openTo: "members",
    whoMaySign:
      "The local authority or authorities preparing the proposal (constituent councils), after consulting the relevant consultees; or a proposal the constituent councils have consented to in principle. Residents do not hold the right themselves.",
    signatures: null,
    window: null,
    outcome:
      "The Secretary of State may make an order establishing a combined authority implementing the proposal, with or without modifications.",
    source: {
      title:
        "English Devolution and Community Empowerment Act 2026 (c. 23), Sch. 1 para. 16, substituting s. 110 of the Local Democracy, Economic Development and Construction Act 2009 (in force at Royal Assent for specified purposes)",
      provision: "LDEDCA 2009 ss. 109A, 110 as amended; EDCE Act 2026 s. 4 and Sch. 1",
      url: "https://www.legislation.gov.uk/ukpga/2026/23/schedule/1",
      readOn: "2026-12-01",
    },
    alsoRequired: [
      "Secretary of State considers the statutory test met: appropriate having regard to the need to secure effective and convenient local government in relation to the areas of competence",
      "Consultation requirement",
    ],
    local: true,
    concerns: "any area of England",
    quote: {
      text: "110 Requirements in connection with establishment of combined authority (1)The Secretary of State may make an order establishing a combined authority for an area ... only if the following requirements are met in relation to the order. (2)The Secretary of State considers that the statutory test is met. (3)The order must— (a)implement a proposal submitted to the Secretary of State in accordance with section 109A (proposal for new combined authority - locally led), with or without modifications, or (b)implement a proposal which the Secretary of State is satisfied that the constituent councils have consented to in principle.",
    },
  },
  {
    key: "gb-local-england-mayor-request",
    authority: "uk",
    name: "Mayors' requests for changes to the law (English devolution)",
    appliesTo: ["statute"],
    venue: "authorities",
    openTo: "members",
    whoMaySign:
      "One or more mayors for established mayoral strategic authorities (EMSAs). Residents do not hold the right themselves.",
    signatures: null,
    window: {
      months: 6,
    },
    outcome:
      "The Secretary of State must, within six months, decide how to respond and notify the mayor(s) of the decision and the reasons.",
    source: {
      title: "English Devolution and Community Empowerment Act 2026 (c. 23) (in force 29.6.2026)",
      provision: "s. 53",
      url: "https://www.legislation.gov.uk/ukpga/2026/23/section/53",
      readOn: "2026-12-01",
    },
    local: true,
    concerns: "established mayoral strategic authorities in England",
    quote: {
      text: "(1)One or more mayors for EMSAs may notify the Secretary of State of— (a)any change to the law relating to strategic authorities, (b)any change to the funding of strategic authorities, or (c)any other change relating to strategic authorities, which the mayor or mayors believe would secure, or contribute to securing, the effective exercise of functions in relation to any aspect of any area of competence. ... (3)If a notification under this section is given, the Secretary of State must, within the period of six months beginning with the day on which the notification is given— (a)decide how to respond, and (b)notify the mayor or mayors that gave the notification of— (i)the decision, and (ii)the reasons for making the decision.",
    },
  },
  {
    key: "es-bill",
    authority: "es",
    name: "Legislative initiative",
    appliesTo: ["statute"],
    venue: "legislature",
    openTo: "members",
    whoMaySign:
      "The Government, the Congress and the Senate; the Assemblies of the Self-governing Communities may ask the Government to adopt a bill or send a bill to the Bureau of Congress. (Citizens: see popular initiative.)",
    signatures: null,
    window: null,
    outcome: "The bill is processed under the Constitution and the Standing Orders of the Houses.",
    source: {
      title:
        "Constitución Española, 1978 (consolidated text, boe.es); English quote from constituteproject.org's translation 'Spain 1978 (rev. 2011)', marked there 'Subsequently amended'",
      provision: "Art. 87.1-2",
      url: "https://www.boe.es/buscar/act.php?id=BOE-A-1978-31229#a87",
      readOn: "2026-12-01",
    },
    quote: {
      text: "Legislative initiative belongs to the Government, the Congress and the Senate, in accordance with the Constitution and the Standing Orders of the Houses. The Assemblies of Self-governing Communities may request the Government to adopt a bill or may refer a non-governmental bill to the Bureau of Congress and delegate a maximum of three Assembly members to defend it.",
      original:
        "1. La iniciativa legislativa corresponde al Gobierno, al Congreso y al Senado, de acuerdo con la Constitución y los Reglamentos de las Cámaras. 2. Las Asambleas de las Comunidades Autónomas podrán solicitar del Gobierno la adopción de un proyecto de ley o remitir a la Mesa del Congreso una proposición de ley, delegando ante dicha Cámara un máximo de tres miembros de la Asamblea encargados de su defensa.",
    },
  },
  {
    key: "es-popular-initiative",
    authority: "es",
    name: "Popular legislative initiative (iniciativa legislativa popular)",
    appliesTo: ["statute"],
    venue: "legislature",
    openTo: "voters",
    whoMaySign: "Spanish citizens of age on the electoral roll (Censo Electoral)",
    signatures: {
      count: 500000,
    },
    window: {
      months: 9,
    },
    outcome:
      "Once the signatures are certified, the Bureau orders publication and the bill must be placed on the plenary agenda within six months for consideration (toma en consideración); a person named by the Promoting Commission is heard first in committee. Refusal of admission can be challenged by recurso de amparo before the Constitutional Court. The initiative does not lapse when the Houses are dissolved.",
    source: {
      title:
        "Constitución Española Art. 87.3 (English: constituteproject.org) and Ley Orgánica 3/1984, de 26 de marzo, reguladora de la iniciativa legislativa popular (consolidated, boe.es)",
      provision: "CE Art. 87.3; LO 3/1984 arts. 1-3, 5-7, 13-14",
      url: "https://www.boe.es/buscar/act.php?id=BOE-A-1984-7249",
      readOn: "2026-12-01",
    },
    alsoRequired: [
      "a Promoting Commission (Comisión Promotora) files the text",
      "Admission by the Bureau of the Congress (15 days) before collection",
      "Window may be extended by 3 months for force majeure",
      "Signatures may also be collected electronically",
    ],
    cannotChange:
      "Matters of organic law, taxation, international matters, the prerogative of pardon, and the matters in Arts. 131 and 134.1 of the Constitution (economic planning; the State budget)",
    quote: {
      text: "[CE 87.3] An organic act shall lay down the manner and the requirements of the popular initiative for submission of non-governmental bills. In any case, no less than 500.000 authenticated signatures shall be required. This initiative shall not be allowed on matters concerning organic acts, taxation, international affairs or the prerogative of pardon.",
      original:
        "[LO 3/1984 art. 1] Los ciudadanos españoles mayores de edad que se encuentren inscritos en el Censo Electoral pueden ejercer la iniciativa legislativa prevista en el artículo 87.3 de la Constitución ... [art. 2] Están excluidas de la iniciativa legislativa popular las siguientes materias: 1. Las que, según la Constitución, son propias de Leyes Orgánicas. 2. Las de naturaleza tributaria. 3. Las de carácter internacional. 4. Las referentes a la prerrogativa de gracia. 5. Las mencionadas en los artículos 131 y 134.1 de la Constitución. [art. 7.3] El procedimiento de recogida de firmas deberá finalizar con la entrega a la Junta Electoral Central de las firmas recogidas, en el plazo de nueve meses a contar desde la notificación a que se refiere el apartado anterior. Este plazo podrá ser prorrogado por tres meses cuando concurra una causa mayor apreciada por la Mesa del Congreso. [art. 13.1] Recibida la notificación que acredite haberse reunido el número de firmas exigido, la Mesa ordenará la publicación de la Proposición, que deberá ser incluida en el orden del día del Pleno en el plazo máximo de seis meses para su toma en consideración.",
    },
  },
  {
    key: "es-consultative-referendum",
    authority: "es",
    name: "Consultative referendum",
    appliesTo: ["other"],
    venue: "voters",
    openTo: "members",
    whoMaySign:
      "Called by the King on the proposal of the President of the Government, previously authorised by the Congress. Citizens do not hold the right to demand it themselves.",
    signatures: null,
    window: null,
    outcome:
      "Political decisions of special importance are submitted to all citizens in a consultative referendum.",
    source: {
      title:
        "Constitución Española, 1978 (consolidated text, boe.es); English quote from constituteproject.org's translation 'Spain 1978 (rev. 2011)', marked there 'Subsequently amended'",
      provision: "Art. 92",
      url: "https://www.boe.es/buscar/act.php?id=BOE-A-1978-31229#a92",
      readOn: "2026-12-01",
    },
    quote: {
      text: "Political decisions of special importance may be submitted to all citizens in a consultative referendum. The referendum shall be called by the King on the President of the Government's proposal after previous authorization by the Congress.",
      original:
        "1. Las decisiones políticas de especial trascendencia podrán ser sometidas a referéndum consultivo de todos los ciudadanos. 2. El referéndum será convocado por el Rey, mediante propuesta del Presidente del Gobierno, previamente autorizada por el Congreso de los Diputados.",
    },
  },
  {
    key: "es-constitution",
    authority: "es",
    name: "Constitutional amendment (ordinary procedure)",
    appliesTo: ["constitution"],
    venue: "legislature",
    openTo: "members",
    whoMaySign:
      "Initiative as in Art. 87.1-2 (Government, Congress, Senate, Assemblies of the Self-governing Communities); popular initiative (Art. 87.3) is not among the routes named. Citizens do not hold the right themselves.",
    signatures: null,
    window: {
      days: 15,
    },
    outcome:
      "Three-fifths of each House (or, failing that, an absolute majority of the Senate and two-thirds of Congress); then a ratification referendum if one tenth of the members of either House request it within fifteen days.",
    source: {
      title:
        "Constitución Española, 1978 (consolidated text, boe.es); English quote from constituteproject.org's translation 'Spain 1978 (rev. 2011)', marked there 'Subsequently amended'",
      provision: "Arts. 166-167",
      url: "https://www.boe.es/buscar/act.php?id=BOE-A-1978-31229#a167",
      readOn: "2026-12-01",
    },
    quote: {
      text: "The right to propose a constitutional amendment shall be exercised under the provisions of section 87, subsections 1 and 2. ... Bills on constitutional amendments must be approved by a majority of three- fifths of members of each House. ... Once the amendment has been passed by the Cortes Generales, it shall be submitted to ratification by referendum, if so requested by one tenth of the members of either House within fifteen days after its passage.",
      original:
        "[166] La iniciativa de reforma constitucional se ejercerá en los términos previstos en los apartados 1 y 2 del artículo 87. [167.1] Los proyectos de reforma constitucional deberán ser aprobados por una mayoría de tres quintos de cada una de las Cámaras. ... 3. Aprobada la reforma por las Cortes Generales, será sometida a referéndum para su ratificación cuando así lo soliciten, dentro de los quince días siguientes a su aprobación, una décima parte de los miembros de cualquiera de las Cámaras.",
    },
  },
  {
    key: "es-constitution-total",
    authority: "es",
    name: "Total or core-part constitutional revision",
    appliesTo: ["constitution"],
    venue: "voters",
    openTo: "members",
    whoMaySign:
      "Initiative as in Art. 166; approval by both Houses, dissolution, newly elected Houses, then all voters in a mandatory referendum",
    signatures: null,
    window: null,
    outcome:
      "Two-thirds of each House approve the principle; the Cortes are dissolved; the new Houses ratify and pass the text by two-thirds; then it is submitted to a ratification referendum.",
    source: {
      title:
        "Constitución Española, 1978 (consolidated text, boe.es); English quote from constituteproject.org's translation 'Spain 1978 (rev. 2011)', marked there 'Subsequently amended'",
      provision: "Art. 168",
      url: "https://www.boe.es/buscar/act.php?id=BOE-A-1978-31229#a168",
      readOn: "2026-12-01",
    },
    quote: {
      text: "If a total revision of the Constitution is proposed, or a partial revision thereof, affecting the Introductory Part, Chapter II, Division 1 of Part I, or Part II, the principle of the proposed reform shall be approved by a two-thirds majority of the members of each House, and the Cortes Generales shall immediately be dissolved. The Houses elected thereupon must ratify the decision and proceed to examine the new constitutional text, which must be passed by a two-thirds majority of the members of each House. Once the amendment has been passed by the Cortes Generales, it shall be submitted to ratification by referendum.",
      original:
        "3. Aprobada la reforma por las Cortes Generales, será sometida a referéndum para su ratificación.",
    },
  },
  {
    key: "es-petition",
    authority: "es",
    name: "Right of petition",
    appliesTo: ["statute", "ordinance", "other"],
    venue: "authorities",
    openTo: "everyone",
    whoMaySign:
      "Any natural or legal person, regardless of nationality, individually or collectively (Constitution: all Spaniards; members of the armed forces only individually)",
    signatures: null,
    window: null,
    outcome:
      "Once admitted, the authority must answer and notify the answer within three months; if well-founded, it must act on it, including where appropriate promoting the procedures to adopt a general provision.",
    source: {
      title:
        "Constitución Española Art. 29 and Ley Orgánica 4/2001, de 12 de noviembre, reguladora del Derecho de Petición (consolidated, boe.es)",
      provision: "CE Art. 29; LO 4/2001 arts. 1, 3, 4, 11",
      url: "https://www.boe.es/buscar/act.php?id=BOE-A-2001-21090",
      readOn: "2026-12-01",
    },
    alsoRequired: [
      "In writing, identifying the petitioner, object and addressee; collective petitions signed by every petitioner with name and surname",
    ],
    cannotChange: "Requests for which the legal order provides a specific different procedure",
    quote: {
      text: "[CE 29] All Spaniards shall have the right to individual and collective petition, in writing, in the manner and subject to the consequences to be laid down by law.",
      original:
        "[art. 1.1] Toda persona natural o jurídica, prescindiendo de su nacionalidad, puede ejercer el derecho de petición, individual o colectivamente ... [art. 11.1] Una vez admitida a trámite una petición, la autoridad u órgano competente vendrán obligados a contestar y a notificar la contestación en el plazo máximo de tres meses a contar desde la fecha de su presentación. ... 2. Cuando la petición se estime fundada, la autoridad u órgano competente para conocer de ella, vendrá obligado a atenderla y a adoptar las medidas que estime oportunas a fin de lograr su plena efectividad, incluyendo, en su caso, el impulso de los procedimientos necesarios para adoptar una disposición de carácter general.",
    },
  },
  {
    key: "es-unconstitutionality-appeal",
    authority: "es",
    name: "Appeal of unconstitutionality against a law",
    appliesTo: ["statute"],
    venue: "authorities",
    openTo: "members",
    whoMaySign: "members of Congress (or 50 Senators)",
    alsoBy:
      "the President of the Government, the Defender of the People (Defensor del Pueblo), and the executive body of a Self-governing Community and, where applicable, its Assembly",
    signatures: {
      count: 50,
    },
    alsoRequired: [
      "individuals may lodge a recurso de amparo for their own rights, not this appeal",
    ],
    window: null,
    outcome:
      "The Constitutional Court decides; a declaration of unconstitutionality affects the law (Art. 161.1.a).",
    source: {
      title:
        "Constitución Española, 1978 (consolidated text, boe.es); English quote from constituteproject.org's translation 'Spain 1978 (rev. 2011)', marked there 'Subsequently amended'",
      provision: "Arts. 161.1.a, 162.1",
      url: "https://www.boe.es/buscar/act.php?id=BOE-A-1978-31229#a162",
      readOn: "2026-12-01",
    },
    quote: {
      text: "The following are entitled to: Lodge an appeal of unconstitutionality: the President of the Government, the Defender of the People, fifty Members of Congress, fifty Senators, the Executive body of a Self-governing Community and, where applicable, its Assembly. Lodge an individual appeal for protection (recurso de amparo): any individual or body corporate with a legitimate interest, as well as the Defender of the People and the Public Prosecutor's Office.",
      original:
        "a) Para interponer el recurso de inconstitucionalidad, el Presidente del Gobierno, el Defensor del Pueblo, 50 Diputados, 50 Senadores, los órganos colegiados ejecutivos de las Comunidades Autónomas y, en su caso, las Asambleas de las mismas.",
    },
  },
  {
    key: "es-local-autonomy-access-143",
    authority: "es",
    name: "Access to self-government as a Self-governing Community (ordinary route)",
    appliesTo: ["constitution", "statute"],
    venue: "authorities",
    openTo: "members",
    whoMaySign:
      "All the Provincial Councils concerned (or the inter-island body) and two thirds of the municipalities whose population is at least the majority of the electorate of each province or island",
    signatures: null,
    window: {
      months: 6,
    },
    outcome:
      "The territory may accede to self-government and form a Self-governing Community under Part VIII and its Statute.",
    source: {
      title:
        "Constitución Española, 1978 (consolidated text, boe.es); English quote from constituteproject.org's translation 'Spain 1978 (rev. 2011)', marked there 'Subsequently amended'",
      provision: "Art. 143",
      url: "https://www.boe.es/buscar/act.php?id=BOE-A-1978-31229#a143",
      readOn: "2026-12-01",
    },
    alsoRequired: ["If unsuccessful, may be repeated only after five years"],
    local: true,
    concerns: "any group of provinces, island territory or historic-region province",
    quote: {
      text: "In the exercise of the right to self-government recognized in section 2 of the Constitution, ordering provinces with common historic, cultural and economic characteristics, insular territories and provinces with a historic regional status may accede to self-government and form Self-governing Communities (Comunidades Autónomas) in conformity with the provisions contained in this Part and in the respective Statutes. The right to initiate the process towards self-government lies with all the Provincial councils concerned or with the corresponding inter-island body and with two thirds of the municipalities whose population represents at least the majority of the electorate of ach province or island. These requirements must be met within six months from the initial agreement reached to this aim by any of the local Corporations concerned. If this initiative is not successful, it may be repeated only after five years have elapsed.",
      original:
        "2. La iniciativa del proceso autonómico corresponde a todas las Diputaciones interesadas o al órgano interinsular correspondiente y a las dos terceras partes de los municipios cuya población represente, al menos, la mayoría del censo electoral de cada provincia o isla. Estos requisitos deberán ser cumplidos en el plazo de seis meses desde el primer acuerdo adoptado al respecto por alguna de las Corporaciones locales interesadas.",
    },
  },
  {
    key: "es-local-autonomy-access-151",
    authority: "es",
    name: "Access to full self-government with referendums (Art. 151 route)",
    appliesTo: ["constitution", "statute"],
    venue: "voters",
    openTo: "voters",
    whoMaySign:
      "Provincial Councils (or inter-island bodies) and three quarters of the municipalities of each province (majority of each electorate), ratified by the electors of each province",
    signatures: null,
    window: {
      months: 6,
    },
    outcome:
      "An Assembly of the area's Deputies and Senators drafts the Statute, agreed with the Congress Constitutional Committee; it goes to referendum in the provinces and then to a ratification vote of both Houses; the King assents and promulgates it as law.",
    source: {
      title:
        "Constitución Española, 1978 (consolidated text, boe.es); English quote from constituteproject.org's translation 'Spain 1978 (rev. 2011)', marked there 'Subsequently amended'",
      provision: "Art. 151",
      url: "https://www.boe.es/buscar/act.php?id=BOE-A-1978-31229#a151",
      readOn: "2026-12-01",
    },
    alsoRequired: [
      "Initiative ratified in a referendum by the absolute majority of electors in each province",
      "Draft Statute approved in a further referendum in each province",
    ],
    local: true,
    concerns: "any group of provinces",
    quote: {
      text: "It shall not be necessary to wait for the five-year period referred to in section 148, subsection 2, to elapse when the initiative for the autonomy process is agreed upon within the time limit specified in section 143, subsection 2, not only by the corresponding Provincial Councils or inter-island bodies but also by three-quarters of the municipalities of each province concerned, representing at least the majority of the electorate of each one, and said initiative is ratified in a referendum by the overall majority of electors in each province, under the terms to be laid down by an organic act. ... If such agreement is reached, the resulting text shall be submitted in a referendum to the electorate in the provinces within the territory to be covered by the proposed Statute.",
      original:
        "1. ... y dicha iniciativa sea ratificada mediante referéndum por el voto afirmativo de la mayoría absoluta de los electores de cada provincia en los términos que establezca una ley orgánica.",
    },
  },
  {
    key: "es-local-statute-reform",
    authority: "es",
    name: "Reform of a Statute of Autonomy (general rule)",
    appliesTo: ["statute", "constitution"],
    venue: "legislature",
    openTo: "members",
    whoMaySign: "As set out in each Statute",
    signatures: null,
    window: null,
    outcome:
      "The reform follows the Statute's own procedure and in every case requires approval by the Cortes Generales through an organic act.",
    source: {
      title:
        "Constitución Española, 1978 (consolidated text, boe.es); English quote from constituteproject.org's translation 'Spain 1978 (rev. 2011)', marked there 'Subsequently amended'",
      provision: "Art. 147",
      url: "https://www.boe.es/buscar/act.php?id=BOE-A-1978-31229#a147",
      readOn: "2026-12-01",
    },
    local: true,
    concerns: "any Self-governing Community",
    quote: {
      text: "Within the terms of the present Constitution, Statutes of Autonomy shall be the basic institutional rule of each Self-governing Community and the State shall recognize and protect them as an integral part of its legal system. The Statutes of Autonomy must contain: ... The powers assumed within the framework laid down by the Constitution and the basic rules for the transfer of the corresponding services. Amendment of Statutes of Autonomy shall conform to the procedure established therein and shall in any case require approval of the Cortes Generales through an organic act.",
      original:
        "3. La reforma de los Estatutos se ajustará al procedimiento establecido en los mismos y requerirá, en todo caso, la aprobación por las Cortes Generales, mediante ley orgánica.",
    },
  },
  {
    key: "es-local-catalonia-statute-reform",
    authority: "es",
    name: "Reform of the Statute of Autonomy of Catalonia (incl. citizens' and municipalities' proposals)",
    appliesTo: ["statute", "constitution"],
    venue: "voters",
    openTo: "voters",
    whoMaySign:
      "citizens of Catalonia with the right to vote, asking Parliament to exercise the initiative",
    alsoBy:
      "one fifth of the Deputies of the Parliament of Catalonia, the Government of the Generalitat, or 20% of municipal plenaries representing 20% of the population (and, for Titles other than I and II, the Cortes Generales)",
    signatures: {
      count: 300000,
    },
    window: null,
    outcome:
      "Titles I and II: two-thirds of Parliament, consultation of the Cortes Generales, ratification by organic law and a referendum; if the Cortes declare themselves affected within 30 days, the Art. 223 procedure applies. A rejected proposal cannot be debated again for one year.",
    source: {
      title:
        "Ley Orgánica 6/2006, de 19 de julio, de reforma del Estatuto de Autonomía de Cataluña (consolidated, boe.es); Spanish text read, English rendering prepared for this file",
      provision: "Arts. 222-223",
      url: "https://www.boe.es/buscar/act.php?id=BOE-A-2006-13087#a222",
      readOn: "2026-12-01",
    },
    alsoRequired: [
      "Two thirds of the members of the Parliament of Catalonia",
      "Ratification/approval by the Cortes Generales through an organic act",
      "Positive referendum of the electors of Catalonia (for Titles other than I and II, called within at most six months)",
    ],
    local: true,
    concerns: "Catalonia",
    quote: {
      text: "(English rendering of the Spanish text) The initiative for reform belongs to the Parliament of Catalonia, on the proposal of one fifth of its Deputies, and to the Government of the Generalitat. The municipalities of Catalonia may propose to Parliament the exercise of the reform initiative if a minimum of 20 per cent of municipal plenaries, representing a minimum of 20 per cent of the population, so request. 300,000 accredited signatures of citizens of Catalonia with the right to vote may also propose it. ... Approval of the reform requires the favourable vote of two thirds of the members of Parliament, referral to and consultation of the Cortes Generales, ratification by the Cortes through an organic law and the positive referendum of the electors of Catalonia.",
      original:
        "a) La iniciativa de la reforma corresponde al Parlamento de Cataluña, a propuesta de una quinta parte de sus Diputados, y al Gobierno de la Generalitat. Los ayuntamientos de Cataluña pueden proponer al Parlamento el ejercicio de la iniciativa de reforma si así lo solicita un mínimo del 20 por ciento de los plenos municipales, que representen a un mínimo del 20 por ciento de la población. También pueden proponerla 300.000 firmas acreditadas de los ciudadanos de Cataluña con derecho a voto. ... b) La aprobación de la reforma requiere el voto favorable de las dos terceras partes de los miembros del Parlamento, la remisión y la consulta a las Cortes Generales, la ratificación de las Cortes mediante una ley orgánica y el referéndum positivo de los electores de Cataluña.",
    },
  },
  {
    key: "es-local-municipal-initiative",
    authority: "es",
    name: "Municipal popular initiative",
    appliesTo: ["ordinance", "other"],
    venue: "authorities",
    openTo: "voters",
    whoMaySign: "residents (vecinos) entitled to vote in municipal elections",
    signatures: {
      percent: 10,
      of: "residents of the municipality (20% up to 5,000 inhabitants; 15% from 5,001 to 20,000; 10% from 20,001)",
    },
    window: null,
    outcome:
      "The initiative must be debated and voted in the municipal plenary; it may include a proposal for a local popular consultation processed under Art. 71.",
    source: {
      title:
        "Ley 7/1985, de 2 de abril, Reguladora de las Bases del Régimen Local (consolidated, boe.es); English rendering prepared for this file",
      provision: "Art. 70 bis.2",
      url: "https://www.boe.es/buscar/act.php?id=BOE-A-1985-5392#a70bis",
      readOn: "2026-12-01",
    },
    alsoRequired: [
      "Legality report of the municipal secretary (and the comptroller where finances are affected)",
      "Without prejudice to regional legislation",
    ],
    local: true,
    concerns: "any municipality",
    quote: {
      text: "(English rendering of the Spanish text) Residents who enjoy the right to vote in municipal elections may exercise the popular initiative, presenting proposals for resolutions or actions or draft regulations on matters of municipal competence. Such initiatives must be signed by at least the following percentage of residents of the municipality: a) up to 5,000 inhabitants, 20 per cent; b) from 5,001 to 20,000 inhabitants, 15 per cent; c) from 20,001 inhabitants, 10 per cent. Such initiatives must be submitted to debate and vote in the Plenary.",
      original:
        "Los vecinos que gocen del derecho de sufragio activo en las elecciones municipales podrán ejercer la iniciativa popular, presentando propuestas de acuerdos o actuaciones o proyectos de reglamentos en materias de la competencia municipal. Dichas iniciativas deberán ir suscritas al menos por el siguiente porcentaje de vecinos del municipio: a) Hasta 5.000 habitantes, el 20 por ciento. b) De 5.001 a 20.000 habitantes, el 15 por ciento. c) A partir de 20.001 habitantes, el 10 por ciento. Tales iniciativas deberán ser sometidas a debate y votación en el Pleno ...",
    },
  },
  {
    key: "es-local-popular-consultation",
    authority: "es",
    name: "Local popular consultation (consulta popular)",
    appliesTo: ["other"],
    venue: "voters",
    openTo: "members",
    whoMaySign:
      "The Mayor, after an absolute-majority agreement of the Plenary and authorisation of the national Government",
    signatures: null,
    window: null,
    outcome:
      "Matters of the municipality's own competence and local character of special relevance are put to a popular consultation.",
    source: {
      title:
        "Ley 7/1985 Reguladora de las Bases del Régimen Local (boe.es); English rendering prepared for this file",
      provision: "Art. 71",
      url: "https://www.boe.es/buscar/act.php?id=BOE-A-1985-5392#a71",
      readOn: "2026-12-01",
    },
    cannotChange: "Local finance (Hacienda local)",
    local: true,
    concerns: "any municipality",
    quote: {
      text: "(English rendering of the Spanish text) In accordance with State legislation and that of the Self-governing Community ..., Mayors, with the prior agreement of an absolute majority of the Plenary and authorisation of the Government of the Nation, may submit to popular consultation matters of the municipality's own competence and of a local character which are of special relevance to the interests of residents, with the exception of those relating to local finance.",
      original:
        "... los Alcaldes, previo acuerdo por mayoría absoluta del Pleno y autorización del Gobierno de la Nación, podrán someter a consulta popular aquellos asuntos de la competencia propia municipal y de carácter local que sean de especial relevancia para los intereses de los vecinos, con excepción de los relativos a la Hacienda local.",
    },
  },
  {
    key: "dk-bill",
    authority: "dk",
    name: "Legislative initiative",
    appliesTo: ["statute"],
    venue: "legislature",
    openTo: "members",
    whoMaySign:
      "Every member of the Folketing; the King (the Government) may have bills introduced. Citizens do not hold the right themselves (see citizens' proposal).",
    signatures: null,
    window: null,
    outcome:
      "A bill cannot be finally passed before it has been read three times in the Folketing; bills not finally passed lapse at a new election or the end of the parliamentary year.",
    source: {
      title:
        "Danmarks Riges Grundlov (LOV nr 169 af 05/06/1953), retsinformation.dk; Danish text read, English rendering prepared for this file",
      provision: "§ 21; § 41 stk. 1-2, 4",
      url: "https://www.retsinformation.dk/eli/lta/1953/169",
      readOn: "2026-12-01",
    },
    quote: {
      text: "(English rendering) § 21. The King may cause bills and other proposals to be introduced in the Folketing. § 41(1). Every member of the Folketing is entitled to introduce bills and other proposals. (2) A bill cannot be finally passed before it has been read three times in the Folketing.",
      original:
        "§ 21. Kongen kan for folketinget lade fremsætte forslag til love og andre beslutninger. § 41. Stk. 1. Ethvert medlem af folketinget er berettiget til at fremsætte forslag til love og andre beslutninger. Stk. 2. Et lovforslag kan ikke endeligt vedtages, forinden det tre gange har været behandlet i folketinget.",
    },
  },
  {
    key: "dk-citizens-proposal",
    authority: "dk",
    name: "Citizens' proposal (borgerforslag)",
    appliesTo: ["statute", "other"],
    venue: "legislature",
    openTo: "voters",
    whoMaySign: "people with the right to vote in Folketing elections (identified with MitID)",
    signatures: {
      count: 50000,
    },
    window: {
      days: 180,
    },
    outcome:
      "With 50,000 supporters within 180 days, it can be introduced as a parliamentary resolution proposal (beslutningsforslag) and is treated and, in most cases, voted on; it is not introduced automatically: a party in the Folketing must table it, because only members and ministers can introduce proposals. The Folketing may instead end the treatment with a committee report (beretning).",
    source: {
      title:
        "Folketinget, borgerforslag.dk, 'Om borgerforslag' (the Folketing Administration's official site); Danish text read, English rendering prepared for this file",
      provision: "Scheme description",
      url: "https://www.borgerforslag.dk/om-borgerforslag/",
      readOn: "2026-12-01",
    },
    alsoRequired: [
      "3 to 10 co-sponsors with voting rights must confirm within 14 days",
      "A proposal whose compatibility with the Constitution is unclear is marked with a note and may not be introduced even with 50,000 supporters",
    ],
    quote: {
      text: "(English rendering) If 50,000 people with the right to vote in Folketing elections support the proposal, it can be introduced as a resolution proposal in the Folketing. ... We publish the proposal on borgerforslag.dk. Here everyone can go in and support the proposal for a period of 180 days. ... The proposal is not automatically introduced in the Folketing even if it has obtained 50,000 supporters. The Constitution says that only members of the Folketing and ministers can introduce proposals in the Folketing.",
      original:
        "Hvis 50.000 personer med stemmeret til folketingsvalg støtter forslaget, kan det blive fremsat som beslutningsforslag i Folketinget. ... Vi offentliggør forslaget på borgerforslag.dk. Her kan alle gå ind og støtte forslaget i en periode på 180 dage. ... Forslaget bliver nemlig ikke automatisk fremsat i Folketinget, selv om det har opnået 50.000 støttere. Grundloven siger, at det kun er medlemmer af Folketinget og ministre, der kan fremsætte forslag i Folketinget.",
    },
  },
  {
    key: "dk-minority-referendum",
    authority: "dk",
    name: "Referendum on a passed bill demanded by one third of the Folketing",
    appliesTo: ["statute"],
    venue: "voters",
    openTo: "members",
    whoMaySign:
      "One third of the members of the Folketing, in writing, within three weekdays of final passage",
    signatures: null,
    window: {
      days: 3,
    },
    outcome:
      "Unless the Folketing withdraws the bill within five weekdays, a referendum is held 12-18 weekdays after promulgation; the bill falls if a majority of those voting, and at least 30 per cent of all those entitled to vote, vote against it.",
    source: {
      title:
        "Danmarks Riges Grundlov (LOV nr 169 af 05/06/1953), retsinformation.dk; Danish text read, English rendering prepared for this file",
      provision: "§ 42 stk. 1, 3-6",
      url: "https://www.retsinformation.dk/eli/lta/1953/169",
      readOn: "2026-12-01",
    },
    cannotChange:
      "Finance and appropriation bills, state loans, staffing, salary and pension laws, naturalisation, expropriation, direct and indirect taxes, laws implementing existing treaty obligations, and laws under §§ 8-11 and § 19 (unless a special law provides); constitutional amendments follow § 88",
    quote: {
      text: "(English rendering) § 42(1). When a bill has been passed by the Folketing, one third of the members of the Folketing may, within three weekdays of the bill's final passage, demand of the Speaker a referendum on the bill. The demand shall be in writing and signed by the participating members. ... (5) ... For the bill to fall, a majority of the Folketing voters taking part in the referendum, but at least 30 per cent of all those entitled to vote, must have voted against the bill.",
      original:
        "§ 42. Stk. 1. Når et lovforslag er vedtaget af folketinget, kan en trediedel af folketingets medlemmer indenfor en frist af tre søgnedage fra forslagets endelige vedtagelse overfor formanden begære folkeafstemning om lovforslaget. Begæringen skal være skriftlig og underskrevet af de deltagende medlemmer. ... Stk. 5. Ved folkeafstemningen stemmes for og mod lovforslaget. Til lovforslagets bortfald kræves, at et flertal af de i afstemningen deltagende folketingsvælgere, dog mindst 30 procent af samtlige stemmeberettigede, har stemt mod lovforslaget.",
    },
  },
  {
    key: "dk-constitution",
    authority: "dk",
    name: "Constitutional amendment",
    appliesTo: ["constitution"],
    venue: "voters",
    openTo: "members",
    whoMaySign:
      "The Folketing passes the proposal and the Government decides to pursue it; after a general election the new Folketing passes it unchanged; then all Folketing voters vote",
    signatures: null,
    window: {
      months: 6,
    },
    outcome:
      "Adopted if a majority of those voting and at least 40 per cent of all those entitled to vote vote for it, and the King gives assent.",
    source: {
      title:
        "Danmarks Riges Grundlov (LOV nr 169 af 05/06/1953), retsinformation.dk; Danish text read, English rendering prepared for this file",
      provision: "§ 88",
      url: "https://www.retsinformation.dk/eli/lta/1953/169",
      readOn: "2026-12-01",
    },
    quote: {
      text: "(English rendering) If the Folketing passes a proposal for a new constitutional provision and the Government wishes to pursue the matter, a new election to the Folketing is called. If the proposal is passed unchanged by the Folketing following the election, it shall within six months of its final passage be submitted to the Folketing voters for approval or rejection by direct vote. ... If a majority of those taking part in the vote, and at least 40 per cent of all those entitled to vote, have cast their vote for the Folketing's decision, and it is assented to by the King, it is constitutional law.",
      original:
        "§ 88. Vedtager folketinget et forslag til en ny grundlovsbestemmelse, og regeringen vil fremme sagen, udskrives nyvalg til folketinget. Vedtages forslaget i uændret skikkelse af det efter valget følgende folketing, bliver det inden et halvt år efter den endelige vedtagelse at forelægge folketingsvælgerne til godkendelse eller forkastelse ved direkte afstemning. De nærmere regler for denne afstemning fastsættes ved lov. Har et flertal af de i afstemningen deltagende og mindst 40 pct. af samtlige stemmeberettigede afgivet deres stemme for folketingets beslutning, og stadfæstes denne af kongen, er den grundlov.",
    },
  },
  {
    key: "dk-local-greenland-takeover",
    authority: "dk",
    name: "Greenland taking over fields of responsibility",
    appliesTo: ["statute"],
    venue: "legislature",
    openTo: "members",
    whoMaySign:
      "Greenland Self-Government (Inatsisartut / Naalakkersuisut); for fields not in the Schedule, by agreement of Naalakkersuisut and the Danish Government",
    signatures: null,
    window: null,
    outcome:
      "Fields in List I pass to Self-Government at times it sets; List II at times it sets after negotiation with the Realm authorities; Self-Government then holds legislative and executive power in the fields taken over and finances them.",
    source: {
      title:
        "Lov om Grønlands Selvstyre (LOV nr 473 af 12/06/2009), retsinformation.dk; Danish text read, English rendering prepared for this file",
      provision: "§§ 1-4, 6",
      url: "https://www.retsinformation.dk/eli/lta/2009/473",
      readOn: "2026-12-01",
    },
    local: true,
    concerns: "Greenland",
    quote: {
      text: "(English rendering) § 2. Greenland Self-Government may decide that the fields of responsibility listed in the Schedule to this Act shall be transferred to Self-Government. § 3. Fields of responsibility in List I of the Schedule are transferred to Greenland Self-Government at times fixed by Self-Government. (2) Fields of responsibility in List II of the Schedule are transferred to Greenland Self-Government at times fixed by Self-Government after negotiation with the Realm authorities. § 4. Naalakkersuisut and the Government may agree that fields of responsibility that concern Greenlandic affairs only, and that are not mentioned in the Schedule, may be taken over by Greenland Self-Government.",
      original:
        "§ 2. Grønlands Selvstyre kan bestemme, at de sagsområder, der fremgår af lovens bilag, skal overgå til selvstyret. § 3. Sagsområder, der fremgår af bilagets liste I, overgår til Grønlands Selvstyre på tidspunkter, der fastsættes af selvstyret. Stk. 2. Sagsområder, der fremgår af bilagets liste II, overgår til Grønlands Selvstyre på tidspunkter, der fastsættes af selvstyret efter forhandling med rigsmyndighederne. § 4. Naalakkersuisut og regeringen kan aftale, at sagsområder, der alene vedrører grønlandske anliggender, og som ikke er nævnt i bilaget, kan overtages af Grønlands Selvstyre.",
    },
  },
  {
    key: "dk-local-greenland-art21",
    authority: "dk",
    name: "Decision on Greenland's independence (Self-Government Act § 21)",
    appliesTo: ["constitution"],
    venue: "voters",
    openTo: "voters",
    whoMaySign:
      "The people of Greenland; an agreement between Naalakkersuisut and the Danish Government with the consent of Inatsisartut, approved by referendum in Greenland and with the consent of the Folketing",
    signatures: null,
    window: null,
    outcome:
      "Negotiations open between the Government and Naalakkersuisut; an agreement requires Inatsisartut's consent, approval by a referendum in Greenland and the consent of the Folketing.",
    source: {
      title:
        "Lov om Grønlands Selvstyre (LOV nr 473 af 12/06/2009), retsinformation.dk; Danish text read, English rendering prepared for this file",
      provision: "§ 21",
      url: "https://www.retsinformation.dk/eli/lta/2009/473",
      readOn: "2026-12-01",
    },
    local: true,
    concerns: "Greenland",
    quote: {
      text: "(English rendering) § 21. The decision on Greenland's independence is taken by the people of Greenland. (2) If a decision is taken under subsection (1), negotiations are opened between the Government and Naalakkersuisut with a view to implementing independence for Greenland. (3) An agreement between Naalakkersuisut and the Government on the implementation of independence for Greenland shall be concluded with the consent of Inatsisartut and shall be approved by a referendum in Greenland. The agreement shall furthermore be concluded with the consent of the Folketing. (4) Independence for Greenland means that Greenland assumes sovereignty over Greenland.",
      original:
        "§ 21. Beslutning om Grønlands selvstændighed træffes af det grønlandske folk. Stk. 2. Træffes beslutning efter stk. 1, indledes der forhandlinger mellem regeringen og Naalakkersuisut med henblik på gennemførelse af selvstændighed for Grønland. Stk. 3. En aftale mellem Naalakkersuisut og regeringen om gennemførelse af selvstændighed for Grønland skal indgås med samtykke fra Inatsisartut og skal godkendes ved en folkeafstemning i Grønland. Aftalen skal endvidere indgås med samtykke fra Folketinget. Stk. 4. Selvstændighed for Grønland indebærer, at Grønland overtager højhedsretten over Grønland.",
    },
  },
  {
    key: "dk-local-faroe-home-rule",
    authority: "dk",
    name: "Faroe Islands Home Rule: taking over special Faroese affairs (1948 Act)",
    appliesTo: ["statute"],
    venue: "legislature",
    openTo: "members",
    whoMaySign: "The Faroese Home Rule (the Løgting and the Landsstyre)",
    signatures: null,
    window: null,
    outcome:
      "Matters on List A may pass to Home Rule at once or later, at its decision, with the related expenses; matters on List B are settled by negotiation.",
    source: {
      title:
        "Lov om Færøernes Hjemmestyre (LOV nr 137 af 23/03/1948), retsinformation.dk; Danish text read, English rendering prepared for this file",
      provision: "§§ 1-3",
      url: "https://www.retsinformation.dk/eli/lta/1948/137",
      readOn: "2026-12-01",
    },
    local: true,
    concerns: "Faroe Islands",
    quote: {
      text: "(English rendering) § 1. The Faroe Islands constitute, within the framework of this Act, a self-governing community within the Danish Realm. ... § 2. The matters and fields listed under A on the List annexed to this Act are in principle regarded as special Faroese affairs. The Faroese Home Rule ... may decide that all or some of these matters and fields shall pass to Home Rule immediately, with the consequence that it takes over the related expenses. With the same consequence Home Rule may at a later time decide that matters and fields on the List not taken over immediately shall pass to Home Rule. ... § 3. For the fields listed under B, it is decided by further negotiation whether and to what extent these questions can be regarded as special Faroese affairs.",
      original:
        "§ 1. Færøerne udgør inden for denne Lovs Rammer et selvstyrende Folkesamfund i det danske Rige. ... § 2. De paa den som Bilag til denne Lov vedføjede Liste under A. Opførte Sager og Sagomraader betragtes principielt som færøske Særanliggender. Det færøske Hjemmestyre (de i § 1, Pkt. 2, nævnte Organer) kan bestemme, at alle disse Sager og Sagomraader eller nogle af dem straks skal overgaa til Hjemmestyret med den Følge, at dette overtager de dermed forbundne Udgifter. Med den samme Følge kan Hjemmestyret paa et senere Tidspunkt bestemme, at Sager og Sagomraader paa Listen, der ikke straks overtages, skal overgaa til Hjemmestyret.",
    },
  },
  {
    key: "dk-local-faroe-takeover",
    authority: "dk",
    name: "Faroese authorities taking over matters and fields (Takeover Act 2005)",
    appliesTo: ["statute"],
    venue: "legislature",
    openTo: "members",
    whoMaySign: "The Faroese authorities",
    signatures: null,
    window: null,
    outcome:
      "Matters and fields pass to the Faroese authorities at times they set (List I: after negotiation with the Danish authorities); the Faroese authorities then hold legislative and executive power in them and take over the related expenses.",
    source: {
      title:
        "Lov om de færøske myndigheders overtagelse af sager og sagsområder (LOV nr 578 af 24/06/2005), retsinformation.dk; Danish text read, English rendering prepared for this file",
      provision: "§§ 1-3",
      url: "https://www.retsinformation.dk/eli/lta/2005/578",
      readOn: "2026-12-01",
    },
    cannotChange:
      "The constitution, citizenship, the Supreme Court, foreign, security and defence policy, currency and monetary policy",
    local: true,
    concerns: "Faroe Islands",
    quote: {
      text: "(English rendering) This Act is based on an agreement between the Faroese Landsstyre and the Danish Government as equal partners. § 1. This Act covers all matters and fields, cf. however subsection 2. (2) The Act does not cover: 1) The constitution. 2) Citizenship. 3) The Supreme Court. 4) Foreign, security and defence policy. 5) Currency and monetary policy. § 2. Matters and fields covered by the Act pass to the Faroese authorities at times fixed by the Faroese authorities ... (2) Matters and fields in List I annexed to the Act pass to the Faroese authorities at times fixed by the Faroese authorities after negotiation with the Danish authorities. § 3. The Faroese authorities have the legislative and executive power within the matters and fields that pass under § 2.",
      original:
        "Denne lov bygger på en overenskomst mellem Færøernes landsstyre og den danske regering som ligeværdige parter. § 1. Denne lov omfatter samtlige sager og sagsområder, jf. dog stk. 2. Stk. 2. Loven omfatter ikke følgende sager og sagsområder: 1) Statsforfatningen. 2) Statsborgerskab. 3) Højesteret. 4) Udenrigs-, sikkerheds- og forsvarspolitik. 5) Valuta- og pengepolitik. § 2. Sager og sagsområder, som er omfattet af loven, overgår til de færøske myndigheder på tidspunkter, der fastsættes af de færøske myndigheder ... § 3. De færøske myndigheder har den lovgivende og udøvende magt inden for de sager og sagsområder, der overgår efter § 2.",
    },
  },
  {
    key: "fi-bill",
    authority: "fi",
    name: "Introduction of bills",
    appliesTo: ["statute"],
    venue: "legislature",
    openTo: "members",
    whoMaySign:
      "The Government (government proposals) and Members of Parliament (legislative motions); citizens through the citizens' initiative (Sec. 53)",
    signatures: null,
    window: null,
    outcome: "Prepared in a committee before final consideration in plenary (Sec. 40).",
    source: {
      title:
        "Constitution of Finland (731/1999; amendments up to 817/2018 included), unofficial English translation by the Ministry of Justice, finlex.fi",
      provision: "Sec. 39",
      url: "https://www.finlex.fi/en/legislation/translations/1999/eng/731",
      readOn: "2026-12-01",
    },
    quote: {
      text: "A matter comes before Parliament through a government proposal or a Member of Parliament’s motion or in another manner provided in this Constitution or in Parliament's Rules of Procedure. Members of Parliament may put forward: 1) legislative motions containing a proposal for the enactment of an Act of Parliament; 2) budgetary motions ...; and 3) petitionary motions containing a proposal for the drafting of a bill or for taking another measure.",
    },
  },
  {
    key: "fi-citizens-initiative",
    authority: "fi",
    name: "Citizens' initiative to Parliament",
    appliesTo: ["statute"],
    venue: "legislature",
    openTo: "voters",
    whoMaySign: "Finnish citizens entitled to vote",
    signatures: {
      count: 50000,
    },
    window: {
      months: 6,
    },
    outcome:
      "Parliament considers the initiative (the Constitution gives the right to submit it; Parliament decides).",
    source: {
      title:
        "Constitution of Finland (731/1999; amendments up to 817/2018 included), unofficial English translation by the Ministry of Justice, finlex.fi; Kansalaisaloitelaki (Citizens' Initiative Act) 12/2012, Finnish text on finlex.fi",
      provision: "Constitution Sec. 53(2); Act 12/2012 §§ 3, 5, 11",
      url: "https://www.finlex.fi/fi/lainsaadanto/2012/12",
      readOn: "2026-12-01",
    },
    alsoRequired: [
      "started by at least five such citizens (the persons responsible)",
      "Contains a bill or a proposal to start drafting legislation, with reasons; one subject only",
      "Signatures verified by the Digital and Population Data Services Agency",
      "Submitted to Parliament within one year of the Agency's decision, or it lapses",
    ],
    quote: {
      text: "A minimum of fifty thousand Finnish citizens entitled to vote have the right to submit an initiative to Parliament for the enactment of an Act of Parliament as provided by an Act of Parliament.",
      original:
        "[12/2012 § 3] Kansalaisaloitteen voi panna vireille vähintään viisi äänioikeutettua Suomen kansalaista. [§ 5] Kannatusilmoitukset on kerättävä kuuden kuukauden kuluessa aloitteen päiväyksestä. [§ 11] Aloite raukeaa, jollei sitä ole toimitettu eduskunnalle viimeistään vuoden kuluttua 9 §:n nojalla annetusta Digi- ja väestötietoviraston päätöksestä.",
    },
  },
  {
    key: "fi-consultative-referendum",
    authority: "fi",
    name: "Consultative referendum",
    appliesTo: ["other"],
    venue: "voters",
    openTo: "members",
    whoMaySign:
      "Decided by Parliament by enacting an Act of Parliament. Citizens do not hold the right to demand it themselves.",
    signatures: null,
    window: null,
    outcome:
      "The Act fixes the time of the referendum and the choices; the referendum is consultative.",
    source: {
      title:
        "Constitution of Finland (731/1999; amendments up to 817/2018 included), unofficial English translation by the Ministry of Justice, finlex.fi",
      provision: "Sec. 53(1)",
      url: "https://www.finlex.fi/en/legislation/translations/1999/eng/731",
      readOn: "2026-12-01",
    },
    quote: {
      text: "A decision to hold a consultative referendum is made by enacting an Act of Parliament that shall contain provisions on the time of the referendum and on the choices to be presented to the voters.",
    },
  },
  {
    key: "fi-constitution",
    authority: "fi",
    name: "Constitutional amendment",
    appliesTo: ["constitution"],
    venue: "legislature",
    openTo: "members",
    whoMaySign: "As for bills (Government, Members of Parliament)",
    signatures: null,
    window: null,
    outcome:
      "Left in abeyance until after the next parliamentary elections, then passed by two thirds; or declared urgent by five sixths and passed by two thirds. No referendum is provided.",
    source: {
      title:
        "Constitution of Finland (731/1999; amendments up to 817/2018 included), unofficial English translation by the Ministry of Justice, finlex.fi",
      provision: "Sec. 73",
      url: "https://www.finlex.fi/en/legislation/translations/1999/eng/731",
      readOn: "2026-12-01",
    },
    quote: {
      text: "A bill pertaining to the enactment, amendment or repeal of the Constitution or the enactment of a limited derogation from the Constitution shall in the second reading be left in abeyance, by a majority of the votes cast, until the first parliamentary session following the next parliamentary elections. The bill shall then, once the relevant committee has issued its report, be passed with no amendments to its substantive content in an approval reading in a plenary session by a decision supported by at least two thirds of the votes cast. However, a bill may be declared urgent by a decision that is supported by at least five sixths of the votes cast.",
    },
  },
  {
    key: "fi-local-aland-autonomy-amendment",
    authority: "fi",
    name: "Amending the Act on the Autonomy of Åland",
    appliesTo: ["constitution", "statute"],
    venue: "legislature",
    openTo: "members",
    whoMaySign:
      "The Parliament of Finland and the Åland Parliament (Lagting), by consistent decisions",
    signatures: null,
    window: null,
    outcome:
      "The Autonomy Act is amended, repealed or derogated from only with the consent of both parliaments.",
    source: {
      title:
        "Act on the Autonomy of Åland (1144/1991), unofficial English translation on finlex.fi (published October 2021; amendments up to 98/2020 listed); Constitution of Finland (731/1999; amendments up to 817/2018 included), unofficial English translation by the Ministry of Justice, finlex.fi Secs. 75, 120",
      provision: "Åland Act Sec. 69; Constitution Secs. 75, 120",
      url: "https://www.finlex.fi/en/legislation/translations/1991/eng/1144",
      readOn: "2026-12-01",
    },
    alsoRequired: [
      "Parliament of Finland: the procedure for amending the Constitution",
      "Åland Parliament: at least two thirds of votes cast",
    ],
    local: true,
    concerns: "Åland",
    quote: {
      text: "[Åland Act Sec. 69] This Act may be amended or repealed, or exceptions to it may be made, only by consistent decisions of Parliament of Finland and the Åland Parliament. In the Parliament of Finland the decision shall be made as provided for the amendment and repeal of the Constitution and in the Åland Parliament by at least a two thirds’ majority of votes cast. [Constitution Sec. 120] Åland has self-government in accordance with the separate provisions laid down in the Act on the Autonomy of Åland. [Sec. 75] The enactment procedure for the Act on the Autonomy of Åland and the Act on Land Acquisition in Åland is governed by separate provisions laid down in the said Acts.",
    },
  },
  {
    key: "fi-local-aland-delegation",
    authority: "fi",
    name: "Delegation of further legislative powers to Åland",
    appliesTo: ["statute"],
    venue: "legislature",
    openTo: "members",
    whoMaySign: "Parliament of Finland by Act, with the consent of the Åland Parliament",
    signatures: null,
    window: null,
    outcome:
      "Legislative authority over the matters listed in Sec. 29(1) (population registers; trade, association and shipping registers; certain pensions and social insurance; other alcohol legislation; banking and credit; employment contracts) may be delegated to Åland in full or in part.",
    source: {
      title:
        "Act on the Autonomy of Åland (1144/1991), unofficial English translation on finlex.fi (published October 2021; amendments up to 98/2020 listed)",
      provision: "Sec. 29",
      url: "https://www.finlex.fi/en/legislation/translations/1991/eng/1144",
      readOn: "2026-12-01",
    },
    local: true,
    concerns: "Åland",
    quote: {
      text: "With the consent of the Åland Parliament an Act may be enacted to the effect that the legislative authority referred to in paragraph 1 be delegated to Åland in full or in part. Such an Act shall contain provisions on the measures consequent on the delegation of authority.",
    },
  },
  {
    key: "fi-local-aland-initiative",
    authority: "fi",
    name: "Åland Parliament's initiative on State legislation",
    appliesTo: ["statute"],
    venue: "legislature",
    openTo: "members",
    whoMaySign: "The Åland Parliament; the Government of Åland for Decrees and regulations",
    signatures: null,
    window: null,
    outcome:
      "The Government of Finland shall present the initiative for the consideration of the Parliament of Finland.",
    source: {
      title:
        "Act on the Autonomy of Åland (1144/1991), unofficial English translation on finlex.fi (published October 2021; amendments up to 98/2020 listed)",
      provision: "Sec. 22",
      url: "https://www.finlex.fi/en/legislation/translations/1991/eng/1144",
      readOn: "2026-12-01",
    },
    local: true,
    concerns: "Åland",
    quote: {
      text: "The Åland Parliament may submit initiatives on matters within the legislative power of the State. The Government of Finland shall present the initiative for the consideration of the Parliament of Finland. The Government of Åland may submit initiatives on matters referred to in paragraph 1 for the issuance of Decrees and regulations for Åland.",
    },
  },
  {
    key: "fi-local-municipal-initiative",
    authority: "fi",
    name: "Municipal right of initiative",
    appliesTo: ["ordinance", "other"],
    venue: "authorities",
    openTo: "everyone",
    whoMaySign:
      "Residents of the municipality, corporate entities and foundations operating there, owners or holders of real property there; service users on the service in question",
    signatures: null,
    window: null,
    outcome:
      "Action taken is notified to the initiators; the council is informed at least once a year of all initiatives and the actions taken.",
    source: {
      title:
        "Municipalities Act (410/2015; amendments up to 780/2023 included), unofficial English translation by the Ministry of Finance, finlex.fi",
      provision: "Sec. 23",
      url: "https://www.finlex.fi/en/legislation/translations/2015/eng/410",
      readOn: "2026-12-01",
    },
    local: true,
    concerns: "any municipality",
    quote: {
      text: "The residents of a municipality, the corporate entities and foundations operating in a municipality, and parties who own or control real property in the municipality have the right to submit initiatives on matters concerning the municipality’s activities. Action undertaken as a result of an initiative shall be notified to those who submitted the initiative.",
    },
  },
  {
    key: "fi-local-referendum-initiative",
    authority: "fi",
    name: "Municipal referendum initiative",
    appliesTo: ["other"],
    venue: "voters",
    openTo: "everyone",
    whoMaySign: "residents of the municipality aged at least 15",
    signatures: {
      percent: 4,
      of: "residents of the municipality aged at least 15",
    },
    window: null,
    outcome:
      "The municipal council decides without delay whether to hold the referendum; municipal referenda are non-binding and indicative.",
    source: {
      title:
        "Municipalities Act (410/2015; amendments up to 780/2023 included), unofficial English translation by the Ministry of Finance, finlex.fi",
      provision: "Secs. 24-25",
      url: "https://www.finlex.fi/en/legislation/translations/2015/eng/410",
      readOn: "2026-12-01",
    },
    local: true,
    concerns: "any municipality",
    quote: {
      text: "Residents constituting at least four per cent of those persons resident in the municipality who are at least 15 years old may submit a referendum initiative. The municipal council shall decide without delay on whether to hold the referendum referred to in the initiative. [Sec. 24] Referenda shall be non-binding and indicative.",
    },
  },
  {
    key: "se-bill",
    authority: "se",
    name: "Right to introduce proposals in the Riksdag",
    appliesTo: ["statute"],
    venue: "legislature",
    openTo: "members",
    whoMaySign:
      "The Government and every member of the Riksdag. Citizens do not hold the right themselves.",
    signatures: null,
    window: null,
    outcome: "Proposals are dealt with under the Riksdag Act.",
    source: {
      title:
        "Instrument of Government (Regeringsformen, SFS 1974:152), Riksdag English translation up to SFS 2022:1600",
      provision: "Ch. 4 Art. 4",
      url: "https://www.riksdagen.se/globalassets/05.-sa-fungerar-riksdagen/demokrati/the-instrument-of-government-2023-eng.pdf",
      readOn: "2026-12-01",
    },
    quote: {
      text: "Art. 4. The Government and every member of the Riksdag has the right to introduce proposals on any matter coming within the jurisdiction of the Riksdag, in accordance with provisions laid down in the Riksdag Act, unless otherwise provided in the present Instrument of Government.",
      original:
        "4 § Regeringen och varje riksdagsledamot får, i enlighet med bestämmelser i riksdagsordningen, väcka förslag i fråga om allt som kan komma under riksdagens prövning, om inte annat anges i denna regeringsform.",
    },
  },
  {
    key: "se-consultative-referendum",
    authority: "se",
    name: "National consultative referendum",
    appliesTo: ["other"],
    venue: "voters",
    openTo: "members",
    whoMaySign:
      "The Riksdag, by act of law. Citizens do not hold the right to demand it themselves.",
    signatures: null,
    window: null,
    outcome:
      "Provisions on holding a consultative referendum throughout the country are adopted by act of law (the brief's 'Ch. 8 Art. 4' corresponds to Ch. 8 Art. 2 point 5 in the current text).",
    source: {
      title:
        "Instrument of Government (Regeringsformen, SFS 1974:152), Riksdag English translation up to SFS 2022:1600",
      provision: "Ch. 8 Art. 2 point 5",
      url: "https://www.riksdagen.se/globalassets/05.-sa-fungerar-riksdagen/demokrati/the-instrument-of-government-2023-eng.pdf",
      readOn: "2026-12-01",
    },
    quote: {
      text: "Art. 2. Provisions concerning the following shall be adopted by means of an act of law: ... 5. the holding of a consultative referendum throughout the country and the procedure for holding a referendum on a matter of fundamental law",
      original:
        "2 § Föreskrifter ska meddelas genom lag om de avser ... 5. rådgivande folkomröstning i hela riket och förfarandet vid folkomröstning i en grundlagsfråga",
    },
  },
  {
    key: "se-constitution",
    authority: "se",
    name: "Enactment of fundamental law",
    appliesTo: ["constitution"],
    venue: "legislature",
    openTo: "members",
    whoMaySign: "As for proposals (Government, members)",
    signatures: null,
    window: null,
    outcome:
      "Two decisions of identical wording with a general election in between (at least nine months between first submission and the election, unless the Committee on the Constitution grants an exception by five sixths).",
    source: {
      title:
        "Instrument of Government (Regeringsformen, SFS 1974:152), Riksdag English translation up to SFS 2022:1600",
      provision: "Ch. 8 Art. 14",
      url: "https://www.riksdagen.se/globalassets/05.-sa-fungerar-riksdagen/demokrati/the-instrument-of-government-2023-eng.pdf",
      readOn: "2026-12-01",
    },
    quote: {
      text: "Art. 14. Fundamental law is enacted by means of two decisions of identical wording. With the first decision, the proposal for the enactment of fundamental law is adopted as being held in abeyance. The second decision may not be taken until elections to the Riksdag have been held throughout the country following the first decision, and the newly-elected Riksdag has convened. At least nine months shall elapse between the first submission of the matter to the Chamber of the Riksdag and the date of the election, unless the Committee on the Constitution grants an exception.",
      original:
        "14 § Grundlag stiftas genom två likalydande beslut. Genom det första beslutet antas grundlagsförslaget som vilande. Det andra beslutet får inte fattas tidigare än att det efter det första beslutet har hållits val till riksdagen i hela riket och den nyvalda riksdagen har samlats.",
    },
  },
  {
    key: "se-constitution-referendum",
    authority: "se",
    name: "Binding referendum on a fundamental-law proposal held in abeyance",
    appliesTo: ["constitution"],
    venue: "voters",
    openTo: "members",
    whoMaySign:
      "A motion by at least one tenth of the members, supported by at least one third of the members, within fifteen days",
    signatures: null,
    window: {
      days: 15,
    },
    outcome:
      "Held with the general election; the proposal is rejected if a majority vote against and those against exceed half of the valid votes in the election; otherwise the Riksdag takes it up for final consideration.",
    source: {
      title:
        "Instrument of Government (Regeringsformen, SFS 1974:152), Riksdag English translation up to SFS 2022:1600",
      provision: "Ch. 8 Art. 16",
      url: "https://www.riksdagen.se/globalassets/05.-sa-fungerar-riksdagen/demokrati/the-instrument-of-government-2023-eng.pdf",
      readOn: "2026-12-01",
    },
    quote: {
      text: "Art. 16. A referendum shall be held on a proposal concerning fundamental law which is held in abeyance over an election, on a motion to this effect by at least one tenth of the members, provided at least one third of the members vote in favour of the motion. Such a motion must be put forward within fifteen days from the date on which the Riksdag adopted the proposal to be held in abeyance. ... The proposal is rejected if a majority of those taking part in the referendum vote against it, and if the number of those voting against exceeds half the number of those who registered a valid vote in the election. In other cases, the proposal goes forward to the Riksdag for final consideration.",
      original:
        "16 § Folkomröstning om ett vilande grundlagsförslag ska hållas, om det yrkas av minst en tiondel av riksdagens ledamöter och minst en tredjedel av ledamöterna röstar för yrkandet. Ett sådant yrkande ska framställas inom femton dagar från det att riksdagen antog grundlagsförslaget som vilande.",
    },
  },
  {
    key: "se-local-citizens-proposal",
    authority: "se",
    name: "Citizens' proposal to the municipal or regional council (medborgarförslag)",
    appliesTo: ["ordinance", "other"],
    venue: "authorities",
    openTo: "everyone",
    whoMaySign:
      "Anyone registered as resident in the municipality (or a municipality in the region), and EU citizens under Ch. 1 § 5, where the council has decided to allow it",
    signatures: null,
    window: null,
    outcome: "The matter is raised in the council (fullmäktige).",
    source: {
      title:
        "Kommunallag (2017:725), riksdagen.se; Swedish text read, English rendering prepared for this file",
      provision: "Ch. 8 § 1",
      url: "https://www.riksdagen.se/sv/dokument-och-lagar/dokument/svensk-forfattningssamling/kommunallag-2017725_sfs-2017-725/",
      readOn: "2026-12-01",
    },
    alsoRequired: [
      "The council (fullmäktige) must have decided to allow citizens' proposals; its rules of procedure regulate handling",
    ],
    local: true,
    concerns: "any municipality or region",
    quote: {
      text: "(English rendering) Anyone who is registered as resident in the municipality or in a municipality within the region may, if the council has so decided, raise matters in the council (citizens' proposal). The same applies to Union citizens referred to in Chapter 1, Section 5, second paragraph.",
      original:
        "1 § Den som är folkbokförd i kommunen eller i en kommun inom regionen får, om fullmäktige har beslutat det, väcka ärenden i fullmäktige (medborgarförslag). Detsamma gäller unionsmedborgare som avses i 1 kap. 5 § andra stycket.",
    },
  },
  {
    key: "se-local-referendum-initiative",
    authority: "se",
    name: "Popular initiative for a municipal or regional advisory referendum (folkinitiativ)",
    appliesTo: ["other"],
    venue: "voters",
    openTo: "voters",
    whoMaySign:
      "members of the municipality or region entitled to vote (Municipal Referendums Act 1994:692)",
    signatures: {
      percent: 10,
      of: "members of the municipality or region entitled to vote",
    },
    alsoRequired: ["handwritten signatures with name, personal identity number and address"],
    window: {
      months: 6,
    },
    outcome:
      "The council must decide to hold a referendum if the question is one it can decide and unless at least two thirds of the members present vote against the proposal.",
    source: {
      title:
        "Kommunallag (2017:725), riksdagen.se; Swedish text read, English rendering prepared for this file",
      provision: "Ch. 8 § 2; Ch. 5 § 37",
      url: "https://www.riksdagen.se/sv/dokument-och-lagar/dokument/svensk-forfattningssamling/kommunallag-2017725_sfs-2017-725/",
      readOn: "2026-12-01",
    },
    local: true,
    concerns: "any municipality or region",
    quote: {
      text: "(English rendering) A matter of holding a referendum on a certain question may be raised in the council by at least ten per cent of the members of the municipality or region entitled to vote under the Municipal Referendums Act (1994:692) (popular initiative). ... When calculating the number of initiators, only those who signed the initiative during the six-month period preceding its submission are counted. [Ch. 5 § 37] If a popular initiative has been raised under Chapter 8, Section 2, the council shall decide that a referendum is to be held if 1. the question is one the council can decide, and 2. not at least two thirds of the members present vote against the proposal.",
      original:
        "2 § Ärende om att hålla folkomröstning i en viss fråga får i fullmäktige väckas av minst tio procent av de röstberättigade kommun- eller regionmedlemmarna enligt lagen (1994:692) om kommunala folkomröstningar (folkinitiativ). ... Vid beräkningen av antalet initiativtagare ska endast de räknas med som har skrivit under initiativet under den sexmånadersperiod som föregått inlämnandet. [5 kap. 37 §] Har ett folkinitiativ väckts enligt 8 kap. 2 § ska fullmäktige besluta att folkomröstning ska hållas, om 1. den fråga som initiativet avser är sådan att fullmäktige kan besluta om den, och 2. inte minst två tredjedelar av de närvarande ledamöterna röstar mot förslaget.",
    },
  },
  {
    key: "se-local-boundary-change",
    authority: "se",
    name: "Application to change municipal or regional boundaries (split, merger, transfer)",
    appliesTo: ["ordinance"],
    venue: "authorities",
    openTo: "everyone",
    whoMaySign:
      "A municipality or a member of a municipality affected by the change (for regions: a region or member of a region; applications to Kammarkollegiet)",
    signatures: null,
    window: null,
    outcome:
      "The Government may decide the change if it can be assumed to bring lasting advantage; Kammarkollegiet decides minor changes or may reject the application; when there is reason, a special inquiry into the population's opinion is made.",
    source: {
      title:
        "Lag (1979:411) om ändringar i Sveriges indelning i kommuner och regioner, riksdagen.se; Swedish text read, English rendering prepared for this file",
      provision: "§§ 1, 4, 20, 24; regions: second part §§ 1, 4",
      url: "https://www.riksdagen.se/sv/dokument-och-lagar/dokument/svensk-forfattningssamling/lag-1979411-om-andringar-i-sveriges-indelning-i_sfs-1979-411/",
      readOn: "2026-12-01",
    },
    local: true,
    concerns: "any municipality or region",
    quote: {
      text: "(English rendering) § 20. A question of changing the municipal division may be raised by a municipality or a member of a municipality who would be affected by the change. § 1. The Government may decide on a change in the Realm's division into municipalities if the change can be assumed to bring lasting advantage to a municipality or part of a municipality or other advantages from a general point of view. § 24. When there is reason for it, a special inquiry shall be made into the population's attitude to a change in division.",
      original:
        "20 § En fråga om ändring i den kommunala indelningen kan väckas av en kommun eller medlem av en kommun, som skulle beröras av ändringen. ... 1 § Regeringen får besluta om ändring i rikets indelning i kommuner, om ändringen kan antas medföra bestående fördel för en kommun eller en del av en kommun eller andra fördelar från allmän synpunkt. ... 24 § När det finns skäl till det skall en särskild undersökning göras om befolkningens inställning till en indelningsändring.",
    },
  },
  {
    key: "no-bill",
    authority: "no",
    name: "Proposing a Bill",
    appliesTo: ["statute"],
    venue: "legislature",
    openTo: "members",
    whoMaySign:
      "Members of the Storting, or the Government through a Member of the Council of State. Citizens do not hold the right themselves.",
    signatures: null,
    window: null,
    outcome:
      "Two deliberations at least three days apart; when approved by the Storting in two consecutive sittings it is sent to the King for Royal Assent.",
    source: {
      title:
        "Kongeriket Norges Grunnlov, lovdata.no; English: The Constitution of the Kingdom of Norway, unofficial translation provided by the Storting (lovdata.no NLE; notes that the resolution of 3 November 2026 amending §§ 25, 26 and 75 is not yet incorporated)",
      provision: "Arts. 76-77",
      url: "https://lovdata.no/dokument/NLE/lov/1814-05-17",
      readOn: "2026-12-01",
    },
    quote: {
      text: "Article 76. Every Bill shall first be proposed in the Storting, either by one of its own Members, or by the Government through a Member of the Council of State. ... Article 77. When a Bill has been approved by the Storting in two consecutive sittings, it is sent to the King with a request that it may receive the Royal Assent.",
      original:
        "§ 76. Enhver lov skal først foreslås på Stortinget enten av dets egne medlemmer eller av regjeringen ved en statsråd. ... § 77. Når en lovbeslutning to på hinannen følgende ganger er bifalt av Stortinget, sendes det til kongen med anmodning om hans sanksjon.",
    },
  },
  {
    key: "no-constitution",
    authority: "no",
    name: "Constitutional amendment",
    appliesTo: ["constitution"],
    venue: "legislature",
    openTo: "members",
    whoMaySign:
      "A proposal submitted to the first, second or third Storting after an election (by members; the text does not name other proposers)",
    signatures: null,
    window: null,
    outcome:
      "Decided by the first, second or third Storting after the following election, with two thirds agreeing; no referendum is provided.",
    source: {
      title:
        "Kongeriket Norges Grunnlov, lovdata.no; English: The Constitution of the Kingdom of Norway, unofficial translation provided by the Storting (lovdata.no NLE; notes that the resolution of 3 November 2026 amending §§ 25, 26 and 75 is not yet incorporated)",
      provision: "Art. 121",
      url: "https://lovdata.no/dokument/NLE/lov/1814-05-17",
      readOn: "2026-12-01",
    },
    cannotChange: "The principles embodied in the Constitution and its spirit",
    quote: {
      text: "If experience shows that any part of this Constitution of the Kingdom of Norway ought to be amended, the proposal to this effect shall be submitted to the first, second or third Storting after a new parliamentary election and be publicly announced in print. But it shall be left to the first, second or third Storting after the following parliamentary election to decide whether or not the proposed amendment shall be adopted. Such an amendment must never, however, contradict the principles embodied in this Constitution, but solely relate to modifications of particular provisions which do not alter the spirit of the Constitution, and two thirds of the Storting must agree with such an amendment.",
      original:
        "Viser erfaring at noen del av denne kongeriket Norges Grunnlov bør forandres, skal forslag derom fremsettes på første, annet eller tredje storting etter et nytt valg og kunngjøres ved trykken. ... og to tredjedeler av Stortinget bør være enige i en slik forandring.",
    },
  },
  {
    key: "no-local-inhabitant-initiative",
    authority: "no",
    name: "Inhabitant initiative (innbyggerforslag)",
    appliesTo: ["ordinance", "other"],
    venue: "authorities",
    openTo: "everyone",
    whoMaySign: "inhabitants of the municipality or county authority",
    signatures: {
      percent: 2,
      of: "inhabitants (300 signatures in a municipality or 500 in a county always suffice)",
    },
    window: {
      months: 6,
    },
    outcome:
      "The municipal or county council must itself consider the proposal no later than six months after it is put forward, and inform the proposers of decisions and measures.",
    source: {
      title:
        "Kommuneloven (LOV-2018-06-22-83), lovdata.no; English: Local Government Act, unofficial translation by the Ministry of Local Government and Regional Development (first published 19 April 2021)",
      provision: "§ 12-1",
      url: "https://lovdata.no/dokument/NL/lov/2018-06-22-83",
      readOn: "2026-12-01",
    },
    cannotChange:
      "A proposal with the same content as an earlier inhabitant initiative, or as a matter already dealt with by the council, in the same election period",
    local: true,
    concerns: "any municipality or county",
    quote: {
      text: "The inhabitants of the municipality or county authority may put forward proposals that concern the municipality or county authority's business. The municipal council or county authority itself shall consider the proposal if no fewer than two per cent of the inhabitants are behind it. However, 300 signatures in the municipality or 500 in the county are always sufficient. ... The municipal council or the county council itself shall consider the proposal no later than six months after it has been put forward.",
      original:
        "Innbyggerne i kommunen eller fylkeskommunen kan fremme forslag som gjelder kommunens eller fylkeskommunenes virksomhet. Kommunestyret eller fylkestinget plikter selv å ta stilling til forslaget hvis minst to prosent av innbyggerne står bak det. Likevel er 300 underskrifter i kommunen eller 500 i fylket alltid tilstrekkelig. ... Kommunestyret eller fylkestinget skal selv ta stilling til forslaget senest seks måneder etter at det er fremmet.",
    },
  },
  {
    key: "no-local-advisory-referendum",
    authority: "no",
    name: "Municipal or county advisory referendum",
    appliesTo: ["other"],
    venue: "voters",
    openTo: "members",
    whoMaySign: "Decided by the municipal council or county council itself",
    signatures: null,
    window: null,
    outcome:
      "An advisory referendum is held on proposals concerning the municipality's or county authority's business.",
    source: {
      title:
        "Kommuneloven (LOV-2018-06-22-83), lovdata.no; English: Local Government Act, unofficial translation by the Ministry of Local Government and Regional Development (first published 19 April 2021)",
      provision: "§ 12-2",
      url: "https://lovdata.no/dokument/NL/lov/2018-06-22-83",
      readOn: "2026-12-01",
    },
    local: true,
    concerns: "any municipality or county",
    quote: {
      text: "The municipal council or the county council itself may decide to hold advisory referendums on proposals that concern the business of the municipality or the county authority, respectively.",
      original:
        "Kommunestyret eller fylkestinget kan selv bestemme at det skal holdes rådgivende folkeavstemninger om forslag som gjelder henholdsvis kommunens eller fylkeskommunens virksomhet.",
    },
  },
  {
    key: "us-local-new-state",
    authority: "us",
    name: "How a new State may be formed from part of an existing State",
    appliesTo: ["constitution", "statute"],
    venue: "legislature",
    openTo: "members",
    whoMaySign: "the legislature of each State concerned, and Congress",
    signatures: null,
    window: null,
    outcome:
      "With the consent of the legislature of each State concerned and of Congress, a new State may be formed and admitted into the Union.",
    source: {
      title: "Constitution of the United States (National Archives transcript)",
      provision: "Art. IV, Sec. 3, cl. 1",
      url: "https://www.archives.gov/founding-docs/constitution-transcript",
      readOn: "2026-12-07",
    },
    alsoRequired: [
      "the consent of the legislature of every State that would lose territory",
      "an act of Congress admitting the new State",
    ],
    local: true,
    concerns: "any part of a State (e.g. northern California and southern Oregon)",
    quote: {
      text: "New States may be admitted by the Congress into this Union; but no new State shall be formed or erected within the Jurisdiction of any other State; nor any State be formed by the Junction of two or more States, or Parts of States, without the Consent of the Legislatures of the States concerned as well as of the Congress.",
    },
  },
];

export const WORLD_ROUTES: readonly OfficialRoute[] = ROUTES_IN_ENGLISH.map((route) => ({
  ...route,
  text: { ...inLanguages<RouteText>((words) => words.ROUTES[route.key]), ...route.text },
}));

const EXAMPLES_IN_ENGLISH: readonly LocalSayExample[] = [
  {
    country: "br",
    place: "Tocantins",
    year: 1988,
    what: "State of Tocantins created by dismemberment of Goiás, by the Constitution's transitional provisions (installed not before 1 January 1989)",
    url: "https://www.planalto.gov.br/ccivil_03/constituicao/constituicao.htm",
  },
  {
    country: "br",
    place: "Roraima and Amapá",
    year: 1988,
    what: "Federal Territories of Roraima and Amapá transformed into States, keeping their limits; installed with the governors elected in 1990",
    url: "https://www.planalto.gov.br/ccivil_03/constituicao/constituicao.htm",
  },
  {
    country: "br",
    place: "Pará (proposed Tapajós and Carajás)",
    year: 2011,
    what: "Plebiscite under CF Art. 18 §3 on creating Tapajós and Carajás: rejected, Tapajós 66.08% against / 33.92% for, Carajás 66.6% against / 33.4% for; abstention 25.71%",
    url: "https://www12.senado.leg.br/radio/1/noticia/2011/12/12/rejeitada-criacao-dos-estados-de-tapajos-e-carajas",
  },
  {
    country: "arg",
    place: "Tierra del Fuego, Antártida e Islas del Atlántico Sur",
    year: 1990,
    what: "National Territory declared a province under Constitution Arts. 13 and 67 inc. 14 (now 75 inc. 15) by Ley 23.775, sanctioned 26 April 1990; a convention was to enact its provincial constitution",
    url: "https://servicios.infoleg.gob.ar/infolegInternet/anexos/0-4999/176/norma.htm",
  },
  {
    country: "cl",
    place: "Ñuble",
    year: 2017,
    what: "Ley 21.033 created the XVI Región de Ñuble (capital Chillán) with the provinces of Diguillín, Punilla and Itata; published 5 Sept 2017, in force one year after publication (Art. 16)",
    url: "https://www.bcn.cl/leychile/navegar?idNorma=1107597",
  },
  {
    country: "fra",
    place: "Corsica",
    year: 2018,
    what: "The Collectivité de Corse became, from 1 January 2018, a single collectivité with special status under Art. 72 of the Constitution, replacing the collectivité territoriale de Corse and the départements of Corse-du-Sud and Haute-Corse (Ordonnance n° 2016-1562).",
    url: "https://codes.droit.org/PDF/Code%20g%C3%A9n%C3%A9ral%20des%20collectivit%C3%A9s%20territoriales.pdf",
    route: "fr-local-special-status-consultation",
  },
  {
    country: "fra",
    place: "Corsica",
    year: 2026,
    what: "Constitutional bill 'pour une Corse autonome au sein de la République' (new Art. 72-5: autonomy status, Corsica's power to set rules in matters fixed by organic law, consultation of Corsica's voters on the draft statute). Tabled in the Senate on 30 July 2025 (n° 869); tabled at the National Assembly on 27 April 2026 (n° 2697); the Law Committee made the voters' consultation compulsory and excluded sovereign matters; adopted by the Assembly at first reading on 23 June 2026 (T.A. n° 318; public vote n° 7454: 271 for, 202 against, 64 abstentions); rejected at first reading in the Senate (dossier lists 'Texte rejeté', 26 October 2026); tabled for a second reading at the Assembly on 28 October 2026 (n° 3423), referred to the Law Committee. Not adopted as of 2026-12-01; a revision needs identical texts from both chambers, then a referendum or three fifths in Congress (Art. 89).",
    url: "https://www.assemblee-nationale.fr/dyn/17/dossiers/projet_loi_constitutionnelle_pour_Corse_autonome_au_sein_Republique",
    route: "fr-constitution",
  },
  {
    country: "fra",
    place: "France",
    year: 2019,
    what: "First shared-initiative referendum procedure: the bill on the status of Aéroports de Paris was found to meet Art. 11; the Conseil constitutionnel set the number of supporters to collect at 4,717,396 registered voters. (The final count was not read on an official page.)",
    url: "https://www.conseil-constitutionnel.fr/decision/2019/20191RIP.htm",
    route: "fr-shared-initiative-referendum",
  },
  {
    country: "it",
    place: "Lombardy",
    year: 2017,
    what: "Consultative referendum (22 October 2017) on asking the State for further forms of autonomy under Art. 116 para. 3: 3,030,748 voters, 38.74% of those entitled (no quorum required), 95.1% in favour; Regional Council resolution n. 97 of 7 November 2017 mandated negotiations; preliminary agreement with the Government signed 28 February 2018 (labour, education, health, environment, international and EU relations).",
    url: "https://www.regione.lombardia.it/attivita-istituzionali/autonomia/la-cronistoria-dal-referendum-del-2017-al-2023",
    route: "it-local-differentiated-autonomy",
  },
  {
    country: "it",
    place: "Veneto",
    year: 2017,
    what: "Regional consultative referendum on autonomy (called by decree n. 50 of 24 April 2017 under regional law 15/2014; held 22 October 2017): turnout 57.2% of those entitled, 98.1% yes, 1.9% no.",
    url: "https://regione.emilia-romagna.it/idf/numeri/2017/1-2017/trabucco.pdf/@@download/file",
    route: "it-local-differentiated-autonomy",
  },
  {
    country: "it",
    place: "Sappada",
    year: 2017,
    what: "After a favourable referendum held on 21 December 2007, Law 182/2017 detached the commune of Sappada from the Veneto Region and joined it to Friuli-Venezia Giulia, in the Province of Udine.",
    url: "https://www.normattiva.it/uri-res/N2Ls?urn:nir:stato:legge:2017-12-05;182",
    route: "it-local-move-province-commune",
  },
  {
    country: "it",
    place: "Trentino-Alto Adige/Südtirol (South Tyrol)",
    year: 1972,
    what: "D.P.R. 31 August 1972 n. 670 approved the consolidated text of the constitutional laws on the special statute for Trentino-Alto Adige (the 'second autonomy statute').",
    url: "https://www.normattiva.it/uri-res/N2Ls?urn:nir:presidente.repubblica:decreto:1972-08-31;670",
    route: "it-local-trentino-suedtirol-statute-change",
  },
  {
    country: "it",
    place: "Trentino-Alto Adige/Südtirol (South Tyrol)",
    year: 2026,
    what: "Constitutional Law 18 May 2026 n. 2, 'Modifiche allo statuto speciale per il Trentino-Alto Adige/Südtirol', in force 23 June 2026: among other changes, Art. 103 now requires an agreement (intesa) of the Regional and Provincial Councils on statute amendments, and the words 'province'/'provincia' referring to the autonomous provinces are replaced by 'province autonome'/'provincia autonoma' (Art. 1(1)(b), per Normattiva's notes).",
    url: "https://www.normattiva.it/uri-res/N2Ls?urn:nir:stato:legge.costituzionale:2026-05-18;2",
    route: "it-local-trentino-suedtirol-statute-change",
  },
  {
    country: "it",
    place: "Italy (ordinary regions)",
    year: 2024,
    what: "Law 26 June 2024 n. 86 set the procedure for differentiated autonomy; the Constitutional Court (ruling 192/2024, 14 November – 3 December 2024, on challenges by Tuscany, Campania, Puglia and Sardinia) declared parts unconstitutional: transfers must concern specific functions justified by subsidiarity, not whole matters.",
    url: "https://www.cortecostituzionale.it/scheda-pronuncia/2024/192",
    route: "it-local-differentiated-autonomy",
  },
  {
    country: "uk",
    place: "Scotland",
    year: 1997,
    what: "Referendum held in Scotland on 11 September 1997 on the establishment and tax-varying powers of a Scottish Parliament, under the Referendums (Scotland and Wales) Act 1997.",
    url: "https://www.legislation.gov.uk/ukpga/1997/61/section/1/enacted",
  },
  {
    country: "uk",
    place: "Scotland",
    year: 1998,
    what: "Scotland Act 1998 enacted (19 November 1998) 'to provide for the establishment of a Scottish Parliament and Administration and other changes in the government of Scotland'.",
    url: "https://www.legislation.gov.uk/ukpga/1998/46/introduction/enacted",
  },
  {
    country: "uk",
    place: "Scotland",
    year: 2016,
    what: "Scotland Act 2016 inserted s. 63A (in force 23.3.2016): the Scottish Parliament and Government are a permanent part of the UK's constitutional arrangements, not to be abolished except on a decision of the people of Scotland voting in a referendum.",
    url: "https://www.legislation.gov.uk/ukpga/1998/46/section/63A",
  },
  {
    country: "uk",
    place: "Wales",
    year: 1997,
    what: "Referendum held in Wales on 18 September 1997 on the establishment of a Welsh Assembly, under the Referendums (Scotland and Wales) Act 1997.",
    url: "https://www.legislation.gov.uk/ukpga/1997/61/section/2/enacted",
  },
  {
    country: "uk",
    place: "Wales",
    year: 2017,
    what: "Wales Act 2017 inserted Part A1 into the Government of Wales Act 2006 (in force 31.3.2017): permanence of the Assembly (renamed Senedd by the Senedd and Elections (Wales) Act 2020, from 6.5.2020) and the Welsh Government, not to be abolished except on a decision of the people of Wales voting in a referendum.",
    url: "https://www.legislation.gov.uk/ukpga/2006/32/section/A1",
  },
  {
    country: "uk",
    place: "England (strategic authorities)",
    year: 2026,
    what: "English Devolution and Community Empowerment Act 2026 (c. 23): defines strategic authorities and areas of competence, gives mayors of established mayoral strategic authorities a right to request changes to the law with a six-month answer duty (s. 53, in force 29.6.2026), and reworks locally led proposals for combined authorities (Sch. 1); it also omitted s. 9N of the Local Government Act 2000 (referendum on change to mayor and cabinet executive) from 29.6.2026.",
    url: "https://www.legislation.gov.uk/ukpga/2026/23/contents",
  },
  {
    country: "es",
    place: "Catalonia",
    year: 2006,
    what: "Statute of Autonomy of Catalonia reformed by Organic Law 6/2006 of 19 July, approved by the Cortes Generales and ratified by the citizens of Catalonia in a referendum (promulgation formula); parts later interpreted by Constitutional Court judgment 31/2010.",
    url: "https://www.boe.es/buscar/act.php?id=BOE-A-2006-13087",
  },
  {
    country: "dk",
    place: "Greenland",
    year: 2009,
    what: "Act on Greenland Self-Government (Act no. 473 of 12 June 2009) in force 21 June 2009, replacing the Home Rule Act of 1978; lets Self-Government take over the fields of responsibility in its Schedule, recognises the people of Greenland as a people under international law with the right of self-determination, and provides (§ 21) that a decision on independence is taken by the people of Greenland.",
    url: "https://www.retsinformation.dk/eli/lta/2009/473",
  },
  {
    country: "dk",
    place: "Faroe Islands",
    year: 1948,
    what: "Act on Faroese Home Rule (Act no. 137 of 23 March 1948) in force 1 April 1948: the Faroe Islands a self-governing community within the Danish Realm, able to take over special Faroese affairs on List A.",
    url: "https://www.retsinformation.dk/eli/lta/1948/137",
  },
  {
    country: "dk",
    place: "Faroe Islands",
    year: 2005,
    what: "Takeover Act (Act no. 578 of 24 June 2005), based on an agreement between the Faroese Landsstyre and the Danish Government as equal partners: all matters except the constitution, citizenship, the Supreme Court, foreign/security/defence policy and currency/monetary policy may pass to the Faroese authorities at times they set.",
    url: "https://www.retsinformation.dk/eli/lta/2005/578",
  },
  {
    country: "fi",
    place: "Åland",
    year: 1993,
    what: "Act on the Autonomy of Åland (1144/1991) in force 1 January 1993, repealing the Autonomy Act of 1951; amendable only by consistent decisions of the Parliament of Finland and the Åland Parliament (two thirds).",
    url: "https://www.finlex.fi/en/legislation/translations/1991/eng/1144",
  },
];

/** The key an example's translations are stored under. */
export function exampleKey(example: Pick<LocalSayExample, "place" | "year">): string {
  return `${example.place}|${example.year}`;
}

export const LOCAL_SAY_EXAMPLES: readonly LocalSayExample[] = EXAMPLES_IN_ENGLISH.map(
  (example) => ({
    ...example,
    text: inLanguages<LocalSayText>((words) => words.EXAMPLES[exampleKey(example)]),
  }),
);
