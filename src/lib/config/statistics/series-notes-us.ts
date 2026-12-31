/**
 * The IRS's migration data: how a move is counted, what the count leaves out, and the years from
 * which it is counted differently. In every language of the site, because a place's moves page
 * shows these lines beside the figures.
 */
export const US_SERIES_NOTES = [
  {
    source: "us-irs-state-migration",
    methodology: {
      en: "A move is a changed mailing address between the returns of two filing years, and the year shown is the second. That address may not be where someone lives.",
      de: "Ein Umzug ist eine geänderte Postadresse zwischen den Erklärungen zweier Einreichungsjahre; gezeigt wird das zweite. Die Adresse muss nicht der Wohnort sein.",
      fr: "Un déménagement est un changement d’adresse postale entre les déclarations de deux années de dépôt ; l’année indiquée est la seconde. Cette adresse n’est pas forcément le domicile.",
      it: "Un trasferimento è un indirizzo postale cambiato tra le dichiarazioni di due anni di presentazione; l’anno indicato è il secondo. L’indirizzo può non essere la residenza.",
      ru: "Переезд — это смена почтового адреса между декларациями двух лет подачи; указан второй год. Этот адрес может не быть местом проживания.",
      zh: "“搬迁”指两个申报年份的申报表之间通信地址发生变化，所示年份为后一年。该地址未必是实际居住地。",
      ja: "移動とは、2つの申告年の申告書で郵送先住所が変わったことで、表示は後の年です。住所が居住地とは限りません。",
      ko: "이동은 두 신고 연도의 신고서 사이에 우편 주소가 바뀐 것이며, 표시 연도는 뒤의 해입니다. 그 주소가 거주지가 아닐 수 있습니다.",
    },
    reliability: {
      en: "Only people on federal income tax returns are counted. Many people need not file one, so they are missing.",
      de: "Gezählt werden nur Personen auf Erklärungen zur Bundeseinkommenssteuer. Viele müssen keine einreichen und fehlen.",
      fr: "Seules les personnes figurant sur une déclaration fédérale d’impôt sur le revenu sont comptées. Beaucoup n’ont pas à en déposer et manquent.",
      it: "Sono contate solo le persone presenti nelle dichiarazioni federali dei redditi. Molti non devono presentarne e mancano.",
      ru: "Учтены только люди из федеральных деклараций о подоходном налоге. Многие не обязаны их подавать и отсутствуют.",
      zh: "只统计出现在联邦所得税申报表上的人。很多人无需申报，因此未计入。",
      ja: "連邦所得税の申告書に載る人だけを数えています。申告義務のない人は多く、含まれません。",
      ko: "연방 소득세 신고서에 있는 사람만 셉니다. 신고 의무가 없는 사람이 많아 빠져 있습니다.",
    },
    limits: [
      {
        en: "Only moves between the 50 states and the District of Columbia; moves to and from abroad are left out.",
        de: "Nur Umzüge zwischen den 50 Bundesstaaten und dem District of Columbia; Umzüge vom und ins Ausland fehlen.",
        fr: "Seulement les déménagements entre les 50 États et le district de Columbia ; ceux depuis et vers l’étranger sont exclus.",
        it: "Solo trasferimenti tra i 50 Stati e il Distretto di Columbia; quelli da e per l’estero sono esclusi.",
        ru: "Только переезды между 50 штатами и округом Колумбия; переезды из-за границы и за границу не учтены.",
        zh: "仅限 50 个州和哥伦比亚特区之间的搬迁；往返国外的搬迁未计入。",
        ja: "50州とコロンビア特別区の間の移動のみで、国外との移動は含みません。",
        ko: "50개 주와 컬럼비아 특별구 사이의 이동만 포함하며 해외 이동은 빠집니다.",
      },
      {
        en: "“People” are the exemptions claimed on the returns in older files and the individuals in newer ones: close to a head count, not the same.",
        de: "«Personen» sind in älteren Dateien die geltend gemachten Freibeträge (exemptions), in neueren die Einzelpersonen: nahe an einer Kopfzahl, aber nicht dasselbe.",
        fr: "Les « personnes » sont les exemptions déclarées dans les anciens fichiers et les individus dans les récents : proche d’un nombre de têtes, sans l’être.",
        it: "Le «persone» sono le esenzioni dichiarate nei file più vecchi e gli individui in quelli nuovi: vicine a un conteggio delle teste, ma non uguali.",
        ru: "«Люди» — это заявленные вычеты на членов семьи (exemptions) в старых файлах и отдельные лица в новых: близко к числу людей, но не то же самое.",
        zh: "“人数”在较早的文件中是申报的免税额人数（exemptions），在较新的文件中是个人数：接近实际人数，但并不相同。",
        ja: "「人」は古いファイルでは控除対象者数（exemptions）、新しいファイルでは個人数です。実人数に近いものの同じではありません。",
        ko: "‘명’은 이전 파일에서는 공제 대상 인원(exemptions), 최근 파일에서는 개인 수입니다. 실제 인원에 가깝지만 같지는 않습니다.",
      },
      {
        en: "Very small flows are withheld to protect taxpayers (since the 2019 figures, under 10 returns). Totals add up the flows that are shown.",
        de: "Sehr kleine Ströme werden zum Schutz der Steuerpflichtigen zurückgehalten (seit den Zahlen 2019 unter 10 Erklärungen). Summen zählen die gezeigten Ströme.",
        fr: "Les très petits flux sont masqués pour protéger les contribuables (depuis les chiffres 2019, moins de 10 déclarations). Les totaux additionnent les flux affichés.",
        it: "I flussi molto piccoli sono omessi per proteggere i contribuenti (dai dati 2019, meno di 10 dichiarazioni). I totali sommano i flussi mostrati.",
        ru: "Очень малые потоки скрыты ради защиты налогоплательщиков (с данных 2019 года — менее 10 деклараций). Итоги складываются из показанных потоков.",
        zh: "为保护纳税人，极小的流动不予公布（自 2019 年数据起为少于 10 份申报表）。合计为所显示流动之和。",
        ja: "納税者保護のため、ごく小さい移動は公表されません（2019年の数値からは申告書10件未満）。合計は表示される移動の和です。",
        ko: "납세자 보호를 위해 아주 작은 이동은 공개되지 않습니다(2019년 수치부터 신고서 10건 미만). 합계는 표시된 이동을 더한 값입니다.",
      },
      {
        en: "Income is the adjusted gross income on the second year’s return, earned the year before, not adjusted for inflation. It is shown from 1996.",
        de: "Einkommen ist das bereinigte Bruttoeinkommen der Erklärung des zweiten Jahres, verdient im Jahr davor, nicht teuerungsbereinigt. Gezeigt ab 1996.",
        fr: "Le revenu est le revenu brut ajusté de la déclaration de la seconde année, gagné l’année précédente, non corrigé de l’inflation. Affiché depuis 1996.",
        it: "Il reddito è il reddito lordo rettificato della dichiarazione del secondo anno, guadagnato l’anno prima, non corretto per l’inflazione. Mostrato dal 1996.",
        ru: "Доход — скорректированный валовой доход в декларации второго года, полученный годом раньше, без поправки на инфляцию. Показан с 1996 года.",
        zh: "收入指后一年申报表上的调整后总收入（在前一年赚得），未按通胀调整。自 1996 年起显示。",
        ja: "所得は後の年の申告書の調整後総所得（前年の稼ぎ）で、物価調整はしていません。1996年から表示します。",
        ko: "소득은 뒤 해 신고서의 조정총소득(전년도에 번 것)이며 물가를 반영하지 않았습니다. 1996년부터 표시합니다.",
      },
    ],
    breaks: [
      {
        from: "2012-01-01",
        says: {
          en: "From 2012 the files take all returns received in the calendar year (before: up to late September) and also match spouses and dependants, so earlier years do not compare directly.",
          de: "Ab 2012 zählen alle im Kalenderjahr eingegangenen Erklärungen (vorher: bis Ende September), und auch Ehepartner und Angehörige werden zugeordnet. Frühere Jahre sind nicht direkt vergleichbar.",
          fr: "Depuis 2012, les fichiers prennent toutes les déclarations reçues dans l’année civile (avant : jusqu’à fin septembre) et apparient aussi conjoints et personnes à charge : les années antérieures ne se comparent pas directement.",
          it: "Dal 2012 i file includono tutte le dichiarazioni ricevute nell’anno solare (prima: fino a fine settembre) e abbinano anche coniugi e familiari a carico: gli anni precedenti non si confrontano direttamente.",
          ru: "С 2012 года в файлы входят все декларации, полученные за календарный год (раньше — до конца сентября), и сопоставляются также супруги и иждивенцы, поэтому прежние годы напрямую не сравнимы.",
          zh: "自 2012 年起，文件纳入日历年内收到的全部申报表（此前截至九月下旬），并同时匹配配偶和受抚养人，因此与更早年份不能直接比较。",
          ja: "2012年以降は暦年内に受理した全申告書を対象とし（以前は9月下旬まで）、配偶者や扶養家族も照合するため、それ以前とは直接比較できません。",
          ko: "2012년부터는 해당 연도에 접수된 모든 신고서를 쓰고(이전에는 9월 말까지) 배우자와 부양가족도 대조하므로 그 이전과 바로 비교할 수 없습니다.",
        },
      },
      {
        from: "2023-01-01",
        says: {
          en: "From 2023 the IRS matches returns differently: about 5% more returns are in the data.",
          de: "Ab 2023 ordnet der IRS die Erklärungen anders zu: Rund 5 % mehr Erklärungen sind erfasst.",
          fr: "Depuis 2023, l’IRS apparie les déclarations autrement : environ 5 % de déclarations en plus.",
          it: "Dal 2023 l’IRS abbina le dichiarazioni in modo diverso: circa il 5% di dichiarazioni in più.",
          ru: "С 2023 года IRS сопоставляет декларации иначе: в данных примерно на 5 % больше деклараций.",
          zh: "自 2023 年起，IRS 改用不同的匹配方法：数据中的申报表约多 5%。",
          ja: "2023年以降はIRSの照合方法が変わり、申告書が約5％多く含まれます。",
          ko: "2023년부터 IRS의 대조 방식이 바뀌어 신고서가 약 5% 더 포함됩니다.",
        },
      },
    ],
    evidence: [
      {
        publisher: "IRS Statistics of Income: U.S. population migration data",
        url: "https://www.irs.gov/statistics/soi-tax-stats-migration-data",
        read: "2026-12-31",
        expect: [
          "address changes reported on individual income tax returns",
          "prior to late September",
          "enhanced the matching process",
        ],
      },
    ],
  },
];
