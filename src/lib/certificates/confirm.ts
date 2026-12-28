/**
 * Things people can confirm for each other, without an office: a certificate
 * (docs/design/2026-12-certificates.md) whose words are written already, so
 * that whoever is asked only says who they are and for whom. The words stand
 * here and not in the messages because a certificate keeps the language it was
 * given in, and is known as a confirmation by them.
 */
import { textIn, type TaskText } from "@/lib/config/services/types";

export const CONFIRM_IDS = ["address", "rent"] as const;
export type ConfirmId = (typeof CONFIRM_IDS)[number];
/** What the giving screen is told: the certificate's words, and what to write beside the name. */
export interface ConfirmText {
  what: string;
  asks: string;
  who: string;
}

const WORDS: Readonly<Record<ConfirmId, Record<"title" | "lead" | "what" | "asks", TaskText>>> = {
  address: {
    title: {
      en: "Prove where you live",
      de: "Zeigen, wo Sie wohnen",
      fr: "Prouver où vous habitez",
      it: "Dimostrare dove abita",
      ru: "Подтвердить, где вы живёте",
      zh: "证明您住在哪里",
      ja: "住所を証明する",
      ko: "사는 곳 증명하기",
    },
    lead: {
      en: "Somebody who knows it confirms it: your landlord, a flatmate or a neighbour. Free, and without an office.",
      de: "Jemand, der es weiss, bestätigt es: Vermieterschaft, Mitbewohnende oder Nachbarn. Gratis und ohne Amt.",
      fr: "Quelqu’un qui le sait le confirme : bailleur, colocataire ou voisin. Gratuit et sans office.",
      it: "Lo conferma chi lo sa: locatore, coinquilino o vicino. Gratis e senza ufficio.",
      ru: "Это подтверждает тот, кто знает: арендодатель, сосед по квартире или по дому. Бесплатно и без ведомства.",
      zh: "由知情的人确认：房东、室友或邻居。免费，不经过政府部门。",
      ja: "知っている人が確認します。家主、同居人、近所の人。無料で、役所は要りません。",
      ko: "아는 사람이 확인해 줍니다: 집주인, 동거인, 이웃. 무료이며 관청이 필요 없습니다.",
    },
    what: {
      en: "Lives at this address",
      de: "Wohnt an dieser Adresse",
      fr: "Habite à cette adresse",
      it: "Abita a questo indirizzo",
      ru: "Живёт по этому адресу",
      zh: "住在这个地址",
      ja: "この住所に住んでいる",
      ko: "이 주소에 살고 있음",
    },
    asks: {
      en: "I know it myself: as landlord, flatmate or neighbour",
      de: "Ich weiss es selbst: aus Vermietung, Mitbewohnen oder Nachbarschaft",
      fr: "Je le sais moi-même : comme bailleur, colocataire ou voisin",
      it: "Lo so di persona: come locatore, coinquilino o vicino",
      ru: "Знаю это лично: сдаю жильё, живу вместе или по соседству",
      zh: "我亲自了解：作为房东、室友或邻居",
      ja: "家主、同居人、または近所の者として直接知っている",
      ko: "집주인, 동거인 또는 이웃으로서 직접 알고 있음",
    },
  },
  rent: {
    title: {
      en: "Show that you pay your rent",
      de: "Zeigen, dass Sie die Miete zahlen",
      fr: "Montrer que vous payez votre loyer",
      it: "Mostrare che paga l’affitto",
      ru: "Показать, что вы платите за жильё",
      zh: "证明您按时付房租",
      ja: "家賃を払っていることを示す",
      ko: "집세를 잘 낸다는 것 보여 주기",
    },
    lead: {
      en: "Your landlord, now or before, confirms that the rent came on time. That says more to the next one than a list of debts. Free.",
      de: "Ihre jetzige oder frühere Vermieterschaft bestätigt, dass die Miete pünktlich kam. Das sagt der nächsten mehr als ein Betreibungsauszug. Gratis.",
      fr: "Votre bailleur, actuel ou ancien, confirme que le loyer arrivait à temps. Cela en dit plus au suivant qu’un extrait des poursuites. Gratuit.",
      it: "Il locatore, attuale o precedente, conferma che l’affitto arrivava puntuale. Al prossimo dice più di un estratto delle esecuzioni. Gratis.",
      ru: "Нынешний или прежний арендодатель подтверждает, что плата приходила вовремя. Следующему это говорит больше, чем справка о долгах. Бесплатно.",
      zh: "现在或以前的房东确认您按时付租。对下一位房东来说，这比债务证明更有说服力。免费。",
      ja: "今または前の家主が、家賃が期日どおりだったと確認します。次の家主には債務の証明よりも役立ちます。無料。",
      ko: "지금 또는 이전 집주인이 집세를 제때 받았다고 확인합니다. 다음 집주인에게는 채무 증명보다 더 많은 것을 말해 줍니다. 무료.",
    },
    what: {
      en: "Paid the rent on time",
      de: "Hat die Miete pünktlich bezahlt",
      fr: "A payé le loyer à temps",
      it: "Ha pagato l’affitto puntualmente",
      ru: "Вовремя платит за жильё",
      zh: "按时付房租",
      ja: "家賃を期日どおりに払った",
      ko: "집세를 제때 냈음",
    },
    asks: {
      en: "The rent was paid to me, in full and on time",
      de: "Die Miete wurde mir bezahlt, ganz und pünktlich",
      fr: "Le loyer m’a été payé, en entier et à temps",
      it: "L’affitto è stato pagato a me, per intero e puntualmente",
      ru: "Плату получаю я, полностью и вовремя",
      zh: "房租是付给我的，足额且准时",
      ja: "家賃は私に、全額、期日どおりに支払われた",
      ko: "집세를 내가 전액, 제때 받았음",
    },
  },
};

export const confirmOf = (value: string | string[] | undefined): ConfirmId | null =>
  CONFIRM_IDS.find((id) => id === value) ?? null;
export const confirmText = (id: ConfirmId, locale: string) => ({
  title: textIn(WORDS[id].title, locale),
  lead: textIn(WORDS[id].lead, locale),
  what: textIn(WORDS[id].what, locale),
  asks: textIn(WORDS[id].asks, locale),
});
/** Where somebody asks for it, and where whoever was asked confirms it. */
export const askPath = (id: ConfirmId) => `/certificates/ask/${id}`;
export const givePath = (id: ConfirmId) => `/certificates/give?for=${id}`;

/**
 * What these certificates are called, in every language. A landlord who confirms one address
 * offers nothing to strangers: such a one is on no list, only behind its code.
 */
export const CONFIRM_TITLES: readonly string[] = CONFIRM_IDS.flatMap((id) =>
  Object.values(WORDS[id].what).filter((title) => title !== undefined),
);

/** The dealings whose paper people can often do without, and what they confirm instead. */
export const CONFIRMS: Readonly<Record<string, ConfirmId>> = {
  "residence-confirmation": "address",
  "debt-extract": "rent",
};
