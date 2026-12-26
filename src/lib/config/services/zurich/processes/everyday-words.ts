/**
 * What people call each dealing in the site's other languages, so a sentence in
 * Russian or Korean finds its page when no model is there to read it. German
 * and English are in each dealing's own `words`. Only words that tell one
 * dealing from another: not "permit", "office" or "apply".
 *
 * Russian, French and Italian are matched by the start of a word, so any one
 * ending does. Chinese, Japanese and Korean are matched inside the sentence.
 */
export const EVERYDAY_WORDS: Readonly<Record<string, string>> = {
  "move-within": "déménager déménagement trasloco traslocare переезд переехать 搬家 引っ越し 이사",
  "move-in": "déménager déménagement trasloco traslocare переезд переехать 搬家 引っ越し 이사",
  "move-from-abroad":
    "immigrer étranger immigrare estero заграницы эмигрировать иммиграция 移居 移民 移住 이민",
  "debt-extract":
    "poursuites extrait estratto esecuzioni выписка долгах 债务证明 滞納証明 채무증명",
  "tax-return":
    "impôts déclaration tasse imposte dichiarazione налоги налоговая декларация 报税 税金 確定申告 세금",
  "parking-card": "stationnement parking parcheggio парковка парковать 停车 駐車 주차",
  waste: "poubelle déchets ordures rifiuti spazzatura мусор 垃圾 ゴミ 쓰레기",
  passport: "passeport passaporto паспорт 护照 パスポート 旅券 여권",
  association: "association associazione ассоциация союз общество 协会 社团 協会 団体 협회",
  "asylum-work": "asile asilo убежище убежища 庇护 難民 난민",
  "sole-business":
    "indépendant entreprise indipendente impresa attività бизнес предприниматель 创业 自雇 個人事業 起業 자영업 창업",
  gmbh: "société entreprise sàrl società sagl компания фирма бизнес 公司 会社 회사",
  restaurant:
    "café restaurant bistrot caffè ristorante bar кафе ресторан бар 餐厅 咖啡馆 咖啡店 レストラン カフェ 飲食店 식당 카페",
  "public-event":
    "manifestation fête concert manifestazione festa concerto мероприятие праздник концерт 活动 集会 イベント 행사",
  "building-permit":
    "construire construction rénover costruire costruzione ristrutturare строить построить строительство 建房 建造 建築 건축",
  vote: "voter votation élection votare votazione голосовать голосование выборы 投票 투표",
  petition: "pétition petizione петиция 请愿 請願 청원",
  "rent-increase":
    "loyer hausse augmentation affitto pigione aumento аренда аренду квартплата повысили 涨租 房租 家賃 値上げ 집세 월세",
  "rent-notice":
    "bail résiliation bailleur disdetta locatore выселить выселяют выселение 退租 退去 퇴거",
  "home-defects":
    "moisissure chauffage défaut muffa riscaldamento difetto плесень отопление 发霉 暖气 カビ 暖房 곰팡이 난방",
  "wage-claim":
    "salaire employeur payé salario stipendio datore зарплата зарплату работодатель 工资 欠薪 給料 賃金 월급 임금 работодатель",
  "small-claim": "tribunal litige tribunale causa суд судиться 起诉 法院 裁判 소송",
  "payment-order":
    "poursuite dette commandement precetto debito debiti долг долги взыскание 讨债 债务 督促 借金 독촉 빚",
  dog: "chien cane собака собаку щенок 养狗 犬 개를 강아지",
  "driving-licence-exchange":
    "conduire conduite étranger patente straniera водительские права обменять 换驾照 驾照 免許 切替 운전면허",
  "learner-permit":
    "conduire conduite élève patente guidare водить водительские вождение 学车 开车 驾照 運転 免許 운전",
  "register-car":
    "voiture immatriculer immatriculation automobile immatricolare машина машину автомобиль 车辆 汽车 上牌 自動車 登録 자동차",
  "victim-support":
    "victime violence vittima violenza жертва насилие 受害 家暴 被害 暴力 피해자 폭력",
  "bulky-waste":
    "encombrants meubles canapé ingombranti mobili divano мебель диван 大件垃圾 家具 粗大ごみ 粗大ゴミ 가구 소파",
  "weapon-permit":
    "arme fusil pistolet arma fucile pistola оружие пистолет ружьё 枪支 武器 銃 무기 총기",
  birth:
    "naissance bébé nascita neonato рождение ребёнок родился 出生 新生儿 出産 赤ちゃん 출생 아기 родится ребенок ребёнка",
  paternity: "paternité reconnaître paternità riconoscere отцовство 认领 父亲 認知 父親 친자",
  "maternity-pay":
    "maternité enceinte maternità incinta декрет беременна 产假 怀孕 産休 妊娠 출산휴가 임신",
  "child-allowance":
    "allocations familiales assegni familiari пособие детей 儿童津贴 子女补贴 児童手当 아동수당",
  "childcare-subsidy": "crèche garderie asilo nido ясли 托儿所 保育園 保育 어린이집",
  kindergarten: "enfantine école asilo scuola infanzia садик детский школа 幼儿园 幼稚園 유치원",
  "school-care": "parascolaire cantine doposcuola mensa продлёнка 课后 学童 방과후",
  marry: "marier mariage sposare sposarsi matrimonio жениться замуж свадьба брак 结婚 結婚 결혼",
  "name-change": "nom changer cognome cambiare фамилию фамилия 改名 改姓 개명",
  death: "mort décès décédé morto morte decesso умер умерла смерть 去世 死亡 亡くな 사망 돌아가",
  "care-directive":
    "mandat inaptitude mandato precauzionale доверенность недееспособность 预先委托 後見 후견",
  unemployment:
    "chômage licencié disoccupazione disoccupato licenziato безработица уволили 失业 失業 실업 실직 travail emploi perdu lavoro perso работу потерял 解雇 裁员 クビ 해고",
  "social-assistance":
    "sociale argent pauvreté sociale soldi povertà социальная деньги бедность 社会救助 没钱 生活保護 생활보호",
  "supplementary-benefits":
    "complémentaires complementari доплата пенсии 补充津贴 補足給付 보충급여",
  "health-insurance":
    "maladie assurance cassa malati assicurazione страховка медицинская 医疗保险 健康保険 건강보험",
  "premium-reduction":
    "tüür primes réduction subsides premi riduzione sussidi страховка дорогая 保费 保険料 보험료",
  pension: "retraite rente pensione vecchiaia пенсия пенсию 退休 养老金 年金 定年 연금 은퇴",
  scholarship: "bourse études borsa studio стипендия учёба 奖学金 奨学金 장학금",
  "residence-permit": "séjour titre soggiorno permesso внж вид жительство 居留 在留 거주 체류",
  "family-reunion":
    "regroupement familial épouse ricongiungimento moglie marito воссоединение жену мужа семью 家庭团聚 家族 呼び寄せ 가족",
  "settlement-permit": "établissement domicilio пмж постоянное 永居 永久居留 永住 영주권",
  naturalisation:
    "naturalisation nationalité citoyen naturalizzazione cittadinanza гражданство гражданином 入籍 国籍 帰化 귀화 국적",
  "residence-confirmation":
    "attestation domicile attestato справка прописка 居住证明 住民票 居住証明 거주증명",
  crisis:
    "suicide suicidaire mourir désespoir suicidio morire disperato самоубийство суицид отчаяние 自杀 绝望 自殺 死にたい 자살 죽고",
  fine: "amende contravention procès-verbal multa contravvenzione штраф штрафа парковка stationnement parcheggio 罚单 罚款 罰金 反則金 벌금 과태료 딱지",
  noise:
    "bruit bruyant voisin tapage rumore rumoroso vicino шум шумит шумят сосед соседи 噪音 吵 騒音 うるさい 소음 시끄러",
};
