/**
 * The six doors of a town's page, and behind each the things people want
 * there. The list is the same in every town; only who answers differs. Each
 * want names what answers it in any place that has one: a life plan, the
 * dealings with the authorities, the help of organisations, something people do
 * among themselves. Where a town has none, its page says so and lets a person
 * say they need it, or that they can give it (lib/wants).
 *
 * Within a door the most frequent comes first (./demand.ts; business and
 * family by judgment, the study asks no firm).
 */
import type { Matter } from "@/lib/config/places/serving";
import type { NeedId } from "./help";
import type { TaskText } from "./types";

export const DOORS = ["home", "work", "business", "papers", "family", "help"] as const;
export type Door = (typeof DOORS)[number];

export interface Want {
  id: string;
  door: Door;
  title: TaskText;
  need?: NeedId;
  /** What it is called where more than one authority offers it (places/serving.ts). */
  matter?: Matter;
  /** A page where people do it among themselves. */
  among?: string;
}

/** Its title in every language of the site, in the order of routing.ts. */
const t = (...[en, de, fr, it, ru, zh, ja, ko]: readonly string[]): TaskText => ({
  en: en!,
  de: de!,
  fr,
  it,
  ru,
  zh,
  ja,
  ko,
});
const w = (
  door: Door,
  id: string,
  title: TaskText,
  by: Omit<Want, "id" | "door" | "title"> = {},
): Want => ({ id, door, title, ...by });

export const WANTS: readonly Want[] = [
  w(
    "home",
    "landlord",
    t(
      "A problem with my landlord or flat",
      "Ein Problem mit Vermieter oder Wohnung",
      "Un problème avec mon bailleur ou mon logement",
      "Un problema con il locatore o l'alloggio",
      "Проблема с арендодателем или квартирой",
      "房东或住房的问题",
      "大家や住まいの問題",
      "집주인이나 집 문제",
    ),
    {
      need: "rent",
    },
  ),
  w(
    "home",
    "find-flat",
    t(
      "Find a flat",
      "Eine Wohnung finden",
      "Trouver un logement",
      "Trovare un alloggio",
      "Найти квартиру",
      "找住房",
      "住まいを探す",
      "집 구하기",
    ),
  ),
  w(
    "home",
    "moving",
    t("Move house", "Umziehen", "Déménager", "Traslocare", "Переехать", "搬家", "引っ越し", "이사"),
  ),
  w(
    "home",
    "build",
    t(
      "Build or renovate",
      "Bauen oder umbauen",
      "Construire ou rénover",
      "Costruire o ristrutturare",
      "Построить или отремонтировать",
      "建房或装修",
      "建てる・改装する",
      "집 짓기·수리",
    ),
  ),
  w(
    "home",
    "tradesperson",
    t(
      "Somebody to repair or renovate",
      "Jemand, der repariert oder umbaut",
      "Quelqu'un pour réparer ou rénover",
      "Qualcuno che ripari o ristrutturi",
      "Мастер для ремонта",
      "找人维修或装修",
      "修理や改装をする人",
      "수리할 사람 찾기",
    ),
  ),
  w(
    "home",
    "waste",
    t(
      "Get rid of bulky things",
      "Sperrgut loswerden",
      "Se débarrasser d'encombrants",
      "Eliminare ingombranti",
      "Вывезти крупный мусор",
      "处理大件垃圾",
      "粗大ごみを出す",
      "대형 폐기물 버리기",
    ),
  ),
  w(
    "work",
    "tax",
    t(
      "My taxes",
      "Meine Steuern",
      "Mes impôts",
      "Le mie imposte",
      "Мои налоги",
      "我的税",
      "税金",
      "세금",
    ),
  ),
  w(
    "work",
    "job-lost",
    t(
      "I lost my job",
      "Ich habe die Stelle verloren",
      "J'ai perdu mon emploi",
      "Ho perso il lavoro",
      "Я потерял работу",
      "我失业了",
      "仕事を失った",
      "일자리를 잃었어요",
    ),
  ),
  w(
    "work",
    "find-work",
    t(
      "Find work",
      "Arbeit finden",
      "Trouver du travail",
      "Trovare lavoro",
      "Найти работу",
      "找工作",
      "仕事を探す",
      "일자리 찾기",
    ),
    { need: "work" },
  ),
  w(
    "work",
    "wages",
    t(
      "My wages were not paid",
      "Mein Lohn fehlt",
      "Mon salaire n'est pas payé",
      "Lo stipendio non è stato pagato",
      "Не выплатили зарплату",
      "工资没发",
      "給料が払われない",
      "월급을 못 받았어요",
    ),
  ),
  w(
    "work",
    "money",
    t(
      "Not enough money, or debts",
      "Zu wenig Geld oder Schulden",
      "Pas assez d'argent ou des dettes",
      "Pochi soldi o debiti",
      "Не хватает денег или долги",
      "缺钱或欠债",
      "お金が足りない・借金",
      "돈 부족이나 빚",
    ),
    { need: "money" },
  ),
  w(
    "work",
    "premium",
    t(
      "Help with health insurance",
      "Hilfe bei der Krankenkasse",
      "Aide pour l'assurance maladie",
      "Aiuto per la cassa malati",
      "Помощь с медстраховкой",
      "医保费补助",
      "健康保険料の補助",
      "건강보험료 지원",
    ),
  ),
  w(
    "business",
    "start",
    t(
      "Start a business",
      "Eine Firma gründen",
      "Créer une entreprise",
      "Avviare un'impresa",
      "Открыть своё дело",
      "创业",
      "起業する",
      "창업",
    ),
    { matter: "business" },
  ),
  w(
    "business",
    "customers",
    t(
      "Find customers",
      "Kundschaft finden",
      "Trouver des clients",
      "Trovare clienti",
      "Найти клиентов",
      "找客户",
      "お客を見つける",
      "고객 찾기",
    ),
  ),
  w(
    "business",
    "capital",
    t(
      "Money for a business",
      "Geld für eine Firma",
      "Financer une entreprise",
      "Soldi per un'impresa",
      "Деньги на бизнес",
      "创业资金",
      "事業の資金",
      "사업 자금",
    ),
  ),
  w(
    "business",
    "staff",
    t(
      "Hire somebody",
      "Jemanden anstellen",
      "Engager quelqu'un",
      "Assumere qualcuno",
      "Нанять человека",
      "招人",
      "人を雇う",
      "직원 채용",
    ),
  ),
  w(
    "business",
    "premises",
    t(
      "Open a restaurant or shop",
      "Ein Lokal oder Laden eröffnen",
      "Ouvrir un restaurant ou un magasin",
      "Aprire un locale o un negozio",
      "Открыть кафе или магазин",
      "开餐馆或商店",
      "飲食店や店を開く",
      "식당이나 가게 열기",
    ),
  ),
  w(
    "business",
    "room",
    t(
      "A room for a meeting or event",
      "Ein Raum für Treffen oder Anlass",
      "Une salle pour une réunion ou un événement",
      "Una sala per un incontro o un evento",
      "Помещение для встречи или события",
      "聚会或活动场地",
      "集まりや催しの部屋",
      "모임·행사 공간",
    ),
  ),
  w(
    "papers",
    "passport",
    t(
      "Passport or identity card",
      "Pass oder Identitätskarte",
      "Passeport ou carte d'identité",
      "Passaporto o carta d'identità",
      "Паспорт или удостоверение",
      "护照或身份证",
      "旅券や身分証",
      "여권이나 신분증",
    ),
    { matter: "identity" },
  ),
  w(
    "papers",
    "residence",
    t(
      "Permit to live here",
      "Aufenthaltsbewilligung",
      "Permis de séjour",
      "Permesso di soggiorno",
      "Вид на жительство",
      "居留许可",
      "滞在許可",
      "체류 허가",
    ),
  ),
  w(
    "papers",
    "proof",
    t(
      "Prove where I live",
      "Wohnsitz bestätigen",
      "Prouver où j'habite",
      "Attestare dove abito",
      "Подтвердить, где я живу",
      "证明住址",
      "住所を証明する",
      "거주 증명",
    ),
    {
      among: "/certificates/ask/address",
    },
  ),
  w(
    "papers",
    "record",
    t(
      "Criminal record extract",
      "Strafregisterauszug",
      "Extrait du casier judiciaire",
      "Estratto del casellario",
      "Справка о несудимости",
      "无犯罪记录证明",
      "犯罪経歴証明",
      "범죄경력 증명",
    ),
  ),
  w(
    "papers",
    "car",
    t(
      "Car and number plates",
      "Auto und Kontrollschild",
      "Voiture et plaques",
      "Auto e targhe",
      "Машина и номера",
      "汽车和车牌",
      "車とナンバー",
      "자동차와 번호판",
    ),
  ),
  w(
    "papers",
    "licence",
    t(
      "Driving licence",
      "Führerausweis",
      "Permis de conduire",
      "Licenza di condurre",
      "Водительские права",
      "驾照",
      "運転免許",
      "운전면허",
    ),
  ),
  w(
    "papers",
    "certificates",
    t(
      "Birth, marriage or family certificate",
      "Geburts-, Ehe- oder Familienschein",
      "Acte de naissance, de mariage ou de famille",
      "Certificato di nascita, matrimonio o famiglia",
      "Свидетельство о рождении, браке или семье",
      "出生、结婚或家庭证明",
      "出生・婚姻・家族の証明",
      "출생·혼인·가족 증명",
    ),
    { matter: "birth" },
  ),
  w(
    "family",
    "baby",
    t(
      "Having a baby",
      "Ein Kind bekommen",
      "Avoir un enfant",
      "Avere un figlio",
      "Рождение ребёнка",
      "生孩子",
      "子どもが生まれる",
      "출산",
    ),
  ),
  w(
    "family",
    "childcare",
    t(
      "Somebody to look after a child",
      "Kinderbetreuung",
      "Garde d'enfants",
      "Custodia dei bambini",
      "Присмотр за ребёнком",
      "托儿",
      "保育",
      "아이 돌봄",
    ),
  ),
  w(
    "family",
    "school",
    t(
      "Kindergarten and school",
      "Kindergarten und Schule",
      "École enfantine et école",
      "Asilo e scuola",
      "Детсад и школа",
      "幼儿园和学校",
      "幼稚園と学校",
      "유치원과 학교",
    ),
  ),
  w(
    "family",
    "marry",
    t("Marry", "Heiraten", "Se marier", "Sposarsi", "Пожениться", "结婚", "結婚する", "결혼"),
  ),
  w(
    "family",
    "death",
    t(
      "Somebody has died",
      "Jemand ist gestorben",
      "Un décès",
      "È morto qualcuno",
      "Кто-то умер",
      "有人去世",
      "身内が亡くなった",
      "가족의 사망",
    ),
  ),
  w(
    "family",
    "old-age",
    t(
      "Getting older and care",
      "Alter und Pflege",
      "Vieillir et soins",
      "Anzianità e cure",
      "Старость и уход",
      "养老与护理",
      "老後と介護",
      "노후와 돌봄",
    ),
    { need: "age" },
  ),
  w(
    "help",
    "food",
    t(
      "Something to eat",
      "Etwas zu essen",
      "De quoi manger",
      "Qualcosa da mangiare",
      "Еда",
      "食物",
      "食べ物",
      "먹을 것",
    ),
    { need: "food" },
  ),
  w(
    "help",
    "sleep",
    t(
      "A bed tonight",
      "Ein Bett für heute Nacht",
      "Un lit pour cette nuit",
      "Un letto per stanotte",
      "Ночлег на сегодня",
      "今晚的住处",
      "今夜寝る場所",
      "오늘 밤 잘 곳",
    ),
    { need: "sleep" },
  ),
  w(
    "help",
    "safety",
    t(
      "I do not feel safe",
      "Ich fühle mich nicht sicher",
      "Je ne me sens pas en sécurité",
      "Non mi sento al sicuro",
      "Мне небезопасно",
      "我感到不安全",
      "身の危険を感じる",
      "안전하지 않아요",
    ),
    { need: "safety" },
  ),
  w(
    "help",
    "violence",
    t(
      "Violence or threats",
      "Gewalt oder Drohungen",
      "Violence ou menaces",
      "Violenza o minacce",
      "Насилие или угрозы",
      "暴力或威胁",
      "暴力や脅し",
      "폭력이나 협박",
    ),
    { need: "violence" },
  ),
  w(
    "help",
    "talk",
    t(
      "Somebody to talk to",
      "Jemand zum Reden",
      "Quelqu'un à qui parler",
      "Qualcuno con cui parlare",
      "С кем поговорить",
      "想找人聊聊",
      "話し相手",
      "이야기할 사람",
    ),
    { need: "talk" },
  ),
  w(
    "help",
    "doctor",
    t("A doctor", "Ärztliche Hilfe", "Un médecin", "Un medico", "Врач", "看医生", "医者", "의사"),
    { need: "doctor", matter: "doctor" },
  ),
  w(
    "help",
    "lawyer",
    t(
      "Legal advice",
      "Rechtsberatung",
      "Conseil juridique",
      "Consulenza legale",
      "Юридическая помощь",
      "法律咨询",
      "法律相談",
      "법률 상담",
    ),
    { matter: "legal" },
  ),
];

export const isDoor = (id: string): id is Door => (DOORS as readonly string[]).includes(id);
export const wantById = (id: string): Want | null => WANTS.find((x) => x.id === id) ?? null;
export const wantsBehind = (door: Door): Want[] => WANTS.filter((x) => x.door === door);
