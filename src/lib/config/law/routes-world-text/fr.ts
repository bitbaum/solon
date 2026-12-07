/**
 * The world routes (../routes-world.ts) and the places that took a local-say
 * route, in French: each route's words by its key, each example's by its
 * place and year. Machine-translated from the English fields on 2026-12-02 and
 * not yet read by a native speaker (AGENTS.md, "Language"); where a route's
 * provision is quoted in this language, its own terms were used. Every number
 * in the English is kept as written; the signature bar, window, sources and
 * links live on the route and are not repeated here. Generated once; edit
 * here, the file is the record.
 */
import type { LocalSayText, RouteText } from "../route-types";

export const ROUTES: Readonly<Record<string, RouteText>> = {
  "kp-bill": {
    name: "Questions (projets de loi) soumises à l'Assemblée populaire suprême",
    whoMaySign:
      "Le président de la Commission des affaires de l'État, la Commission des affaires de l'État, le Présidium de l'Assemblée populaire suprême, le Cabinet et les commissions de l'Assemblée populaire suprême ; les députés peuvent aussi présenter des questions. Les citoyens eux-mêmes ne détiennent pas ce droit.",
    outcome:
      "Les lois, ordonnances et décisions de l'Assemblée populaire suprême sont adoptées lorsque plus de la moitié des députés présents les approuvent à main levée (art. 97). Entre les sessions, le Présidium délibère et adopte les nouveaux projets de loi et fait approuver les lois importantes par la session suivante (art. 116).",
  },
  "kp-constitution-amendment": {
    name: "Révision de la Constitution par l'Assemblée populaire suprême",
    whoMaySign:
      "Les députés de l'Assemblée populaire suprême votent ; cette source ne précise pas qui peut proposer une révision au-delà de la règle générale sur les questions soumises à l'Assemblée (art. 95). Aucun référendum n'est prévu. Les citoyens eux-mêmes ne détiennent pas ce droit.",
    outcome:
      "La Constitution est modifiée ou complétée avec l'approbation de plus des deux tiers de l'ensemble des députés à l'Assemblée populaire suprême.",
  },
  "kp-complaints-petitions": {
    name: "Plaintes et pétitions",
    whoMaySign: "Les citoyens",
    outcome:
      "L'État examine et traite les plaintes et pétitions de manière impartiale, comme le prévoit la loi. L'organe, la procédure et le délai ne sont pas indiqués dans cette source.",
  },
  "cn-bill-npc": {
    name: "Projet de loi à l'Assemblée nationale populaire",
    whoMaySign: "députés de l'ANP agissant conjointement (ou d'une délégation)",
    alsoBy:
      "le Présidium de l'ANP, le Comité permanent de l'ANP, le Conseil des affaires de l'État, la Commission militaire centrale, la Commission nationale de supervision, la Cour populaire suprême, le Parquet populaire suprême et les commissions spéciales de l'ANP",
    alsoRequired: ["les citoyens eux-mêmes ne détiennent pas ce droit"],
    outcome:
      "Projet d'une délégation ou de 30 députés ou plus : le Présidium décide s'il est inscrit à l'ordre du jour de la session, ou le renvoie d'abord à la commission spéciale compétente pour avis sur cette inscription. Les lois sont adoptées par plus de la moitié de l'ensemble des députés (Constitution, art. 64).",
  },
  "cn-bill-npcsc": {
    name: "Projet de loi au Comité permanent de l'ANP",
    whoMaySign: "membres du Comité permanent de l'ANP agissant conjointement",
    alsoBy:
      "le Conseil des présidents, le Conseil des affaires de l'État, la Commission militaire centrale, la Commission nationale de supervision, la Cour populaire suprême, le Parquet populaire suprême et les commissions spéciales de l'ANP",
    alsoRequired: ["les citoyens eux-mêmes ne détiennent pas ce droit"],
    outcome:
      "Pour un projet de 10 membres ou plus, le Conseil des présidents décide s'il est inscrit à l'ordre du jour (ou le renvoie d'abord à une commission spéciale) ; s'il ne l'est pas, il en est rendu compte à la séance du Comité permanent ou une explication est donnée aux auteurs.",
  },
  "cn-constitution-amendment": {
    name: "Révision de la Constitution",
    whoMaySign: "députés à l'Assemblée nationale populaire",
    alsoBy: "le Comité permanent de l'ANP",
    signatureBase: "l'ensemble des députés (plus d'un cinquième est nécessaire)",
    alsoRequired: [
      "aucun référendum n'est prévu",
      "les citoyens eux-mêmes ne détiennent pas ce droit",
    ],
    outcome:
      "Adoptée à la majorité de plus des deux tiers de l'ensemble des députés à l'Assemblée.",
  },
  "cn-criticism-complaint": {
    name: "Critiques, suggestions, plaintes, accusations et dénonciations adressées aux organes de l'État",
    whoMaySign: "Les citoyens de la République populaire de Chine",
    cannotChange:
      "Il est interdit d'inventer ou de déformer des faits dans le but de calomnier ou d'accuser faussement.",
    outcome:
      "En cas de plainte, d'accusation ou de dénonciation, l'organe de l'État concerné doit la traiter de manière responsable après vérification des faits ; nul ne peut l'étouffer ni exercer de représailles. Aucun délai n'est indiqué dans cette source.",
  },
  "cn-review-suggestion": {
    name: "Suggestion écrite au Comité permanent de l'ANP d'examiner la conformité d'un règlement à la Constitution ou aux lois",
    whoMaySign:
      "Les organes de l'État autres que ceux énumérés à l'al. 1, les organisations sociales, les entreprises et établissements publics, et les citoyens (al. 2 : 审查建议). Le Conseil des affaires de l'État, la CMC, la Commission nationale de supervision, la Cour populaire suprême, le Parquet populaire suprême et les comités permanents des assemblées populaires provinciales déposent à la place une demande d'examen contraignante (al. 1 : 审查要求).",
    alsoRequired: ["Présentée par écrit"],
    cannotChange:
      "Couvre les règlements administratifs, les règlements locaux, les règlements d'autonomie et les règlements particuliers ; les lois nationales elles-mêmes ne sont pas mentionnées.",
    outcome:
      "Les organes de travail du Comité permanent l'examinent et la transmettent si nécessaire à la commission spéciale compétente. En cas de contradiction constatée, un avis d'examen écrit est adressé à l'organe qui a édicté le texte, qui doit dire dans les deux mois s'il le modifie ou l'abroge ; s'il refuse, une proposition d'annulation est soumise au Conseil des présidents pour décision du Comité permanent (art. 112). Les organes d'examen communiquent le résultat au citoyen ou à l'organisation auteur de la suggestion et peuvent le rendre public (art. 113).",
  },
  "kr-bill": {
    name: "Déposer un projet de loi (initiative législative)",
    whoMaySign:
      "Les membres de l'Assemblée nationale (un membre avec l'appui d'au moins 10 membres) ou l'Exécutif ; les citoyens eux-mêmes ne détiennent pas ce droit",
    alsoRequired: [
      "Loi sur l'Assemblée nationale, art. 79(1) : un membre ne peut proposer un projet qu'« avec l'appui d'au moins 10 membres de l'Assemblée nationale » (anglais du KLRI, loi n° 16325 de 2019 ; de même dans le texte coréen en vigueur, copie de nepla.ai en vigueur au 2026-10-02 : '의원은 10명 이상의 찬성으로 의안을 발의할 수 있다')",
    ],
    outcome:
      "Le projet adopté par l'Assemblée nationale est transmis à l'Exécutif et le Président le promulgue dans les quinze jours (Constitution, art. 53(1)), sauf s'il le renvoie pour un nouvel examen.",
  },
  "kr-constitution-amendment": {
    name: "Réviser la Constitution (avec référendum national obligatoire)",
    whoMaySign:
      "La majorité de l'ensemble des membres de l'Assemblée nationale, ou le Président ; les citoyens eux-mêmes ne détiennent pas ce droit",
    alsoRequired: [
      "Proposition rendue publique par le Président pendant vingt jours ou plus (art. 129)",
      "L'Assemblée nationale se prononce dans les soixante jours suivant l'annonce publique, aux deux tiers ou plus de l'ensemble des membres (art. 130(1))",
      "Référendum national au plus tard trente jours après l'adoption ; approuvée par plus de la moitié des suffrages exprimés par plus de la moitié des électeurs inscrits (art. 130(2))",
    ],
    cannotChange:
      "Les révisions prolongeant le mandat du Président ou permettant sa réélection « ne s'appliquent pas au Président en fonction au moment de la proposition » (art. 128(2))",
    outcome:
      "Lorsque les révisions proposées obtiennent l'approbation référendaire, « les révisions de la Constitution sont définitives et le Président les promulgue sans délai » (art. 130(3)).",
  },
  "kr-assembly-e-petition": {
    name: "Pétition nationale de consentement à l'Assemblée nationale (pétition en ligne)",
    whoMaySign:
      "toute personne (« le peuple », 국민), sur le système de pétitions en ligne de l'Assemblée nationale",
    alsoRequired: [
      "Étape 1 : au moins 100 soutiens dans les 30 jours suivant l'enregistrement, et le Président de l'Assemblée ne la juge pas irrecevable (dans les 7 jours) avant qu'elle soit rendue publique (Règlement, art. 2-2(2))",
      "Étape 2 : 50 000 consentements dans les 30 jours suivant la publication (Règlement, art. 2-2(3), modifié le 2021-12-09)",
      "Les interruptions du système de pétitions en ligne ne sont pas comptées dans les délais (Règlement, art. 2-2(4), ajouté le 2023-06-21)",
      "Irrecevable si elle interfère avec un procès, outrage un organe de l'État ou touche à des secrets d'État (loi sur l'Assemblée nationale, art. 123(4))",
      "Note sur la source : law.go.kr n'a pas répondu depuis cette session ; le texte coréen du Règlement a été lu sur nepla.ai (éditeur juridique privé ; affiche 국회규칙 제239호, en vigueur le 2024-06-22). Le texte de la loi sur l'Assemblée nationale a été lu au KLRI (anglais, 2019) et sur nepla.ai (coréen, en vigueur le 2026-10-02).",
    ],
    outcome:
      "Réputée reçue comme pétition nationale de consentement ; le Président de l'Assemblée la renvoie à la commission compétente (loi, art. 124(1)), qui doit faire rapport dans les 90 jours (une prolongation de 60 jours au plus ; art. 125(5)) ; si la commission décide de ne pas la renvoyer en séance plénière, 30 membres ou plus peuvent l'exiger dans les 7 jours (art. 125(8)) ; une pétition adoptée et jugée relever du Gouvernement lui est transmise, et le Gouvernement « traite la pétition ... et fait rapport sans délai du résultat » (art. 126).",
  },
  "kr-assembly-member-petition": {
    name: "Pétition à l'Assemblée nationale présentée par un membre",
    whoMaySign:
      "Toute personne souhaitant adresser une pétition à l'Assemblée nationale, avec la présentation d'un membre de l'Assemblée nationale",
    alsoRequired: [
      "Pétition écrite (papier ou document électronique) indiquant le domicile et le nom du pétitionnaire, signée (loi, art. 123(2))",
      "Le membre qui la présente joint un avis de présentation signé et scellé (Règlement, art. 2(1))",
    ],
    outcome:
      "Renvoyée à la commission compétente ; rapport dans les 90 jours ; 30 membres peuvent imposer le renvoi en séance plénière dans les 7 jours ; les pétitions adoptées relevant du Gouvernement lui sont transmises, et le Gouvernement doit les traiter et faire rapport (loi, art. 124-126).",
  },
  "kr-petition-agencies": {
    name: "Pétition à tout organisme de l'État pour adopter, modifier ou abroger une loi, un décret ou une ordonnance",
    whoMaySign:
      "국민 (les citoyens) ; Constitution, art. 26 : « Tous les citoyens ont le droit d'adresser des pétitions écrites à tout organisme public »",
    alsoRequired: [
      "Déposée auprès de l'organisme compétent : Assemblée nationale, tribunaux, Cour constitutionnelle, Commission électorale nationale, administrations centrales, collectivités locales et organismes exerçant une autorité administrative déléguée (loi sur les pétitions, art. 4)",
      "Pour une pétition portant sur des lois ou des institutions publiques, le pétitionnaire peut demander une pétition publique (공개청원) : décision sur la publication dans les 15 jours, puis l'organisme consulte le public pendant 30 jours (art. 11(2), 13)",
    ],
    outcome:
      "« L'État est tenu d'examiner toutes ces pétitions » (Constitution, art. 26(2)) ; l'organisme doit notifier le résultat dans les 90 jours, délai prolongeable une fois de 60 jours au plus ; les résultats des pétitions publiques sont publiés en ligne (loi sur les pétitions, art. 21).",
  },
  "kr-constitutional-complaint": {
    name: "Recours constitutionnel contre une loi ou un acte de la puissance publique",
    whoMaySign:
      "Toute personne dont les droits fondamentaux garantis par la Constitution sont atteints par l'exercice ou le non-exercice de la puissance publique ; ou une partie dont la demande de renvoi d'une loi en contrôle de constitutionnalité a été rejetée par le tribunal",
    alsoRequired: [
      "Recours de l'art. 68(1) : dans les 90 jours suivant la connaissance de la cause et dans 1 an suivant sa survenance ; après un autre recours, dans les 30 jours suivant sa décision définitive (loi sur la Cour constitutionnelle, art. 69(1))",
      "Recours de l'art. 68(2) : dans les 30 jours suivant la notification du rejet (art. 69(2))",
      "Les autres voies de recours légales doivent d'abord être épuisées (art. 68(1))",
    ],
    outcome:
      "La Cour constitutionnelle statue sur le recours (Constitution, art. 111(1) point 5 : « recours constitutionnel prévu par la loi »).",
  },
  "kr-legislative-notice-comment": {
    name: "Observations sur un projet du gouvernement annoncé à l'avance (préavis législatif)",
    whoMaySign: "Toute personne (누구든지)",
    alsoRequired: [
      "Durée du préavis fixée lors de l'annonce ; sauf circonstances particulières, au moins 40 jours (20 jours pour les règlements des collectivités locales autonomes) (loi sur la procédure administrative, art. 43)",
    ],
    outcome:
      "L'organisme « respecte et traite » les avis soumis, sauf raison particulière, et doit informer leur auteur de la suite qui leur a été donnée (art. 44(3)-(4)).",
  },
  "kr-local-ordinance-initiative": {
    name: "Initiative des résidents pour un règlement local",
    whoMaySign:
      "Les résidents âgés de 18 ans ou plus inscrits dans la collectivité locale (et les titulaires étrangers d'une résidence permanente après 3 ans, inscrits sur place), à l'exception des personnes privées du droit de vote par la loi sur l'élection des agents publics",
    alsoRequired: [
      "Signatures : au moins le nombre fixé par règlement local dans la limite de 1/200 (Séoul et métropoles/provinces de 8 millions d'habitants ou plus), 1/150, 1/100, 1/70, 1/50 ou 1/20 (moins de 50 000 habitants) du total des personnes habilitées, selon la tranche de population (art. 5(1))",
      "Délai : 6 mois pour les métropoles et provinces, 3 mois pour les villes, comtés et districts, à compter de l'avis public ; les périodes électorales ne sont pas comptées (art. 8(1))",
    ],
    cannotChange:
      "Les questions contraires aux lois ; les impôts locaux, redevances et contributions ; la création ou la modification d'organes administratifs ; l'opposition à l'installation d'équipements publics (art. 4)",
    outcome:
      "Le conseil local doit voter sur le projet des résidents dans un délai d'1 an après sa recevabilité (prolongeable une fois d'1 an au plus) ; le projet ne devient pas caduc à la fin du mandat du conseil (art. 13).",
  },
  "jp-bill": {
    name: "Déposer un projet de loi (initiative législative)",
    whoMaySign:
      "Le Cabinet (par le Premier ministre) ; les membres de la Diète avec l'appui de 20 membres ou plus à la Chambre des représentants ou de 10 ou plus à la Chambre des conseillers (50+/20+ pour les textes impliquant un budget) ; les commissions de la Diète ; les citoyens eux-mêmes ne détiennent pas ce droit",
    alsoRequired: [
      "Loi sur la Diète, art. 56(1) : les propositions de membres requièrent 20 / 10 membres qui les soutiennent (50 / 20 si le texte implique un budget)",
      "Loi sur la Diète, art. 50-2 : une commission peut présenter des textes sur les matières de sa compétence",
      "Loi sur le Cabinet, art. 5 : le Premier ministre, représentant le Cabinet, dépose les projets du Cabinet",
    ],
    outcome:
      "Le président de la chambre renvoie le texte à la commission compétente puis, après examen, à la séance plénière (loi sur la Diète, art. 56(2)).",
  },
  "jp-constitution-amendment": {
    name: "Réviser la Constitution (avec référendum national obligatoire)",
    whoMaySign:
      "Initiée par la Diète ; un projet initial peut être présenté par des membres de la Diète avec l'appui de 100 membres ou plus (Chambre des représentants) ou de 50 ou plus (Chambre des conseillers), ou par la Commission de la Constitution d'une chambre ; les citoyens eux-mêmes ne détiennent pas ce droit",
    alsoRequired: [
      "Deux tiers ou plus de l'ensemble des membres de chaque chambre (Constitution, art. 96(1))",
      "Projet initial : 100 / 50 membres qui le soutiennent (loi sur la Diète, art. 68-2), divisé par sujets liés (art. 68-3) ; la Commission de la Constitution peut présenter des projets (art. 102-7)",
      "Référendum tenu entre 60 et 180 jours après l'initiative de la Diète, à une date fixée par la Diète (loi sur la procédure de révision de la Constitution, art. 2)",
      "Votent les ressortissants japonais âgés de 18 ans ou plus (même loi, art. 3) ; approuvée lorsque les oui dépassent la moitié des suffrages valables (art. 126)",
    ],
    outcome:
      "Les révisions ainsi ratifiées sont immédiatement promulguées par l'Empereur au nom du peuple (art. 96(2)) ; le Premier ministre doit prendre aussitôt les mesures de promulgation (loi sur le référendum, art. 126(2)).",
  },
  "jp-diet-petition": {
    name: "Pétition à une chambre de la Diète (présentée par un membre)",
    whoMaySign:
      "Toute personne (Constitution, art. 16) ; la pétition doit être présentée par un membre de la Diète (loi sur la Diète, art. 79)",
    alsoRequired: [
      "Présentation par un membre de la chambre saisie (loi sur la Diète, art. 79)",
      "Chaque chambre reçoit les pétitions séparément (art. 82)",
    ],
    outcome:
      "Chaque chambre statue sur la pétition après examen en commission ; celle que la commission écarte va en séance plénière si 20 membres ou plus le demandent (loi sur la Diète, art. 80). Les pétitions adoptées que la chambre juge relever du Cabinet lui sont transmises, et le Cabinet doit rendre compte chaque année de leur traitement (art. 81).",
  },
  "jp-petition-authorities": {
    name: "Pétition à une administration (loi sur les pétitions)",
    whoMaySign: "Toute personne ('何人も', Constitution, art. 16)",
    alsoRequired: [
      "Par écrit, avec le nom et l'adresse du pétitionnaire (loi sur les pétitions, art. 2)",
      "Déposée auprès de l'administration compétente ; auprès du Cabinet si ce n'est pas clair (art. 3)",
    ],
    outcome:
      "Une pétition conforme à la loi « est reçue et traitée de bonne foi » par l'administration (art. 5) ; aucune discrimination pour avoir présenté une pétition (art. 6).",
  },
  "jp-public-comment": {
    name: "Consultation publique sur un projet d'ordonnance du Cabinet ou d'un ministère",
    whoMaySign: "Le grand public ('広く一般')",
    alsoRequired: [
      "Délai de consultation d'au moins 30 jours à compter de la publication (loi sur la procédure administrative, art. 39(3)), avec des exceptions comme l'urgence (art. 39(4))",
    ],
    outcome:
      "L'administration doit publier à l'avance le projet et les documents connexes et recueillir largement les avis avant d'adopter l'ordonnance (art. 39(1)).",
  },
  "jp-local-ordinance-demand": {
    name: "Demande directe d'un règlement local",
    whoMaySign:
      "personnes ayant le droit de vote pour l'assemblée locale et le chef de l'exécutif (選挙権を有する者)",
    signatureBase:
      "l'ensemble des personnes ayant le droit de vote dans la collectivité locale (un cinquantième)",
    alsoRequired: [
      "Délai de collecte des signatures : non fixé par l'art. 74 de la loi sur l'autonomie locale (renvoyé à une ordonnance du Cabinet, '政令で定めるところにより')",
      "Pas de collecte de signatures pendant certaines périodes électorales (art. 74(7))",
    ],
    cannotChange:
      "Les règlements sur l'assiette et le recouvrement des impôts locaux, et sur les redevances, droits d'usage et frais (art. 74(1))",
    outcome:
      "Le chef de l'exécutif publie aussitôt l'essentiel, convoque l'assemblée dans les 20 jours suivant la réception, lui soumet la demande avec un avis, puis notifie et publie le résultat ; l'assemblée doit donner au représentant l'occasion de s'exprimer (art. 74(2)-(4)).",
  },
  "sg-bill": {
    name: "Déposer un projet de loi (initiative législative)",
    whoMaySign: "Tout membre du Parlement ; les citoyens eux-mêmes ne détiennent pas ce droit",
    alsoRequired: [
      "Projets financiers (impôts, emprunts, Consolidated Fund) uniquement sur recommandation du Président signifiée par un ministre (art. 59(2))",
    ],
    outcome:
      "Débattu et traité selon le Règlement du Parlement (art. 59(1)) ; un projet devient loi lorsque le Président y donne son assentiment (art. 58).",
  },
  "sg-constitution-amendment": {
    name: "Réviser la Constitution",
    whoMaySign:
      "Les membres du Parlement (par projet de loi) ; les citoyens eux-mêmes ne détiennent pas ce droit",
    alsoRequired: [
      "Deux tiers de l'ensemble des membres élus en deuxième et troisième lectures (art. 5(2))",
      "La Partie III (souveraineté, contrôle de la police et des forces armées) ne peut être modifiée qu'avec deux tiers des suffrages exprimés lors d'un référendum national (art. 8) – voir sg-referendum-sovereignty",
    ],
    outcome: "Révision par une loi adoptée par le pouvoir législatif (art. 5(1)).",
  },
  "sg-referendum-sovereignty": {
    name: "Référendum obligatoire sur la souveraineté et les forces armées (Partie III)",
    whoMaySign:
      "Déclenché par un projet de loi du Parlement ou par l'abandon/la renonciation envisagés ; votent les électeurs inscrits en vertu du Parliamentary Elections Act 1954 ; les citoyens ne peuvent pas le provoquer",
    outcome:
      "Aucun abandon de souveraineté, aucune renonciation au contrôle de la police ou des forces armées et aucune modification de la Partie III sans l'appui d'au moins deux tiers des suffrages exprimés lors d'un référendum national (art. 6, 8).",
  },
  "sg-public-petition": {
    name: "Pétition publique au Parlement (présentée par un membre)",
    whoMaySign:
      "Toute personne ou personne morale, signée par au moins une personne ; présentée par un membre qui n'en est pas signataire",
    alsoRequired: [
      "Présentée par un membre qui appose son nom et sa signature en tête et n'en est pas signataire (SO 18(1), (4))",
      "Visée par le Clerk comme conforme : commence par 'To the Honourable the Members of Parliament, Singapore, in meeting assembled', se termine par une requête, original imprimé/dactylographié, signatures manuscrites avec adresses, en anglais, en termes respectueux (SO 18(5))",
      "Édition lue : Règlement, réimpression 2017 (tel que modifié le 8 mai 2017) sur parliament.gov.sg",
    ],
    outcome:
      "La pétition est déposée sur le bureau et renvoyée d'office à la Commission des pétitions publiques (le Président et sept membres), qui examine, classe et résume les pétitions et fait rapport au Parlement ; une pétition portant sur une motion ou un projet en cours peut être examinée avec lui (SO 18(3), (6) ; SO 100(6)).",
  },
  "by-bill-initiative": {
    name: "Initiative législative citoyenne (et qui d'autre peut déposer un projet de loi)",
    whoMaySign: "citoyens ayant le droit de vote",
    alsoBy:
      "le Président, l'Assemblée populaire de toute la Biélorussie, les députés de la Chambre des représentants, le Conseil de la République et le Gouvernement",
    alsoRequired: [
      "Les projets susceptibles de réduire les fonds publics ou de créer ou d'augmenter des dépenses ne sont déposés qu'avec un avis du Gouvernement",
      "Délai de collecte des signatures : non fixé par la Constitution",
    ],
    outcome: "L'initiative s'exerce à la Chambre des représentants (le projet y est déposé).",
  },
  "by-referendum-demand": {
    name: "Proposition citoyenne de référendum républicain",
    whoMaySign: "citoyens ayant le droit de vote",
    alsoBy:
      "le Président, de sa propre initiative ou sur proposition de l'Assemblée populaire de toute la Biélorussie ou des deux chambres du Parlement",
    alsoRequired: [
      "Au moins 30 000 signatures dans chaque région et dans la ville de Minsk",
      "Les questions soumises au référendum sont vérifiées quant à leur conformité à la Constitution",
      "Délai de collecte des signatures : non fixé par la Constitution",
    ],
    outcome:
      "Une fois la proposition des citoyens présentée conformément à la loi, le Président convoque le référendum républicain ; il a lieu au plus tard trois mois après la date du décret présidentiel ; les décisions adoptées sont signées par le Président.",
  },
  "by-constitution-amendment": {
    name: "Initiative de révision de la Constitution (les citoyens peuvent l'engager)",
    whoMaySign: "citoyens de la République de Biélorussie ayant le droit de vote",
    alsoBy:
      "le Président, l'Assemblée populaire de toute la Biélorussie, ou un tiers des membres de chaque chambre du Parlement",
    alsoRequired: [
      "Deux débats et approbations par le Parlement à au moins trois mois d'intervalle (art. 139)",
      "Adoptée par au moins deux tiers des membres de chaque chambre (art. 140) ; ou par référendum : plus de la moitié des votants, avec une participation de plus de la moitié des électeurs inscrits",
      "Aucune révision par le Parlement pendant l'état d'urgence ou la loi martiale, ni dans les six derniers mois du mandat de la Chambre des représentants",
      "Délai de collecte des signatures : non fixé par la Constitution",
    ],
    cannotChange:
      "Les sections I, II, IV et VIII ne peuvent être modifiées que par référendum (art. 140).",
    outcome:
      "Les chambres du Parlement examinent la question de la révision de la Constitution ; les révisions entrent en vigueur dix jours après leur publication officielle, sauf disposition contraire (art. 141).",
  },
  "by-appeal-proposal": {
    name: "Requête ou proposition aux organes de l'État (y compris pour améliorer la réglementation juridique)",
    whoMaySign:
      "Toute personne (Constitution, art. 40) ; selon la loi sur les requêtes, les citoyens et personnes morales de Biélorussie, et les étrangers et apatrides en Biélorussie à égalité, sauf disposition contraire",
    alsoRequired: [
      "Par écrit, par voie électronique (via le système public des requêtes) ou oralement lors d'une audience personnelle",
      "Individuelle ou collective",
    ],
    outcome:
      "Les organes de l'État et les responsables doivent examiner la requête et répondre sur le fond dans le délai légal ; un refus doit être motivé par écrit. Les requêtes écrites sont examinées dans les quinze jours, ou dans un mois si une étude et des vérifications supplémentaires sont nécessaires, sauf autre délai fixé par des actes législatifs (loi n° 300-Z, art. 17(3)). Une « proposition » est définie comme une recommandation portant notamment sur l'amélioration de la réglementation juridique (art. 1).",
  },
  "by-constitutional-complaint": {
    name: "Plainte d'un citoyen devant la Cour constitutionnelle contre une loi appliquée dans son affaire",
    whoMaySign:
      "Les citoyens dont les droits et libertés constitutionnels ont été violés (la source dit « plaintes des citoyens »)",
    alsoRequired: [
      "Toutes les autres voies de protection judiciaire doivent être épuisées",
      "Seule la constitutionnalité des lois appliquées dans l'affaire concrète est contrôlée",
      "Procédure fixée par la loi (non ouverte ici)",
    ],
    outcome:
      "La Cour constitutionnelle rend une décision sur la constitutionnalité de la loi appliquée ; ses décisions sont définitives et sans appel.",
  },
  "de-bill-initiative": {
    name: "Qui peut déposer un projet de loi fédérale (les citoyens eux-mêmes ne détiennent pas ce droit)",
    whoMaySign:
      "Le Gouvernement fédéral, des membres du Bundestag (« aus der Mitte des Bundestages ») ou le Bundesrat ; les citoyens eux-mêmes ne détiennent pas ce droit – l'art. 76(1) ne le confère qu'à ces organes, il n'y a donc pas d'initiative citoyenne fédérale pour les lois ; la seule initiative populaire de la Loi fondamentale concerne la réorganisation du territoire des Länder (art. 29(4), voir de-laender-reorganisation-initiative)",
    outcome:
      "Les projets sont déposés au Bundestag ; le Bundestag doit débattre et se prononcer sur les projets du Bundesrat dans un délai raisonnable (art. 76(3)).",
  },
  "de-constitution-amendment": {
    name: "Révision de la Loi fondamentale",
    whoMaySign:
      "Proposée sous forme de projet de loi par les organes de l'art. 76(1) ; aucun référendum n'est prévu",
    alsoRequired: [
      "Une loi qui modifie ou complète expressément le texte de la Loi fondamentale",
      "Approbation des deux tiers des membres du Bundestag et des deux tiers des voix du Bundesrat",
    ],
    cannotChange:
      "La division de la Fédération en Länder, le principe de la participation des Länder à la législation, et les principes énoncés aux articles 1 et 20 (art. 79(3)).",
    outcome: "La Loi fondamentale est modifiée par la loi de révision.",
  },
  "de-petition": {
    name: "Pétition au Bundestag ou aux autorités compétentes",
    whoMaySign: "Toute personne (jedermann), individuellement ou conjointement avec d'autres",
    alsoRequired: [
      "Par écrit (art. 17) ; au Bundestag via le formulaire en ligne sur epetitionen.bundestag.de ou par courrier",
      "La commission des pétitions du Bundestag traite les questions de compétence fédérale (législation fédérale, autorités fédérales)",
    ],
    outcome:
      "La commission des pétitions du Bundestag traite les demandes et plaintes adressées au Bundestag (art. 45c).",
  },
  "de-public-petition": {
    name: "Pétition publique en ligne au Bundestag (30 000 cosignatures pour une audition publique)",
    whoMaySign:
      "toute personne (jedermann), en ligne avec une adresse électronique valide ou par courrier",
    alsoRequired: [
      "Doit porter sur une question d'intérêt général relevant de la compétence de la commission et passer son contrôle d'admission avant publication",
      "Le délai de cosignature de six semaines commence à la publication",
      "Aucun droit à ce qu'une pétition soit admise comme pétition publique",
    ],
    outcome:
      "Si la pétition atteint le quorum de 30 000 soutiens dans le délai de cosignature, le pétitionnaire est en règle générale entendu en séance publique de la commission (principes de procédure 8.4.4) ; toutes les pétitions sont examinées selon les principes de procédure de la commission, quel que soit le nombre de signatures, et le résultat est publié en ligne.",
  },
  "de-constitutional-complaint": {
    name: "Recours constitutionnel devant la Cour constitutionnelle fédérale (aussi contre une loi)",
    whoMaySign:
      "Toute personne (jedermann) qui prétend que la puissance publique a violé l'un de ses droits fondamentaux ou de ses droits au titre des art. 20(4), 33, 38, 101, 103 ou 104",
    alsoRequired: [
      "Lorsqu'une voie de recours existe, elle doit d'abord être épuisée (BVerfGG §90(2)), sauf si la Cour statue immédiatement pour des questions d'importance générale",
      "Un mois à compter de la décision attaquée ; contre une loi ou un acte sans voie de recours : dans l'année suivant son entrée en vigueur (BVerfGG §93(1),(3))",
    ],
    outcome:
      "La Cour constitutionnelle fédérale statue ; ses décisions lient les organes constitutionnels de la Fédération et des Länder ainsi que tous les tribunaux et autorités (art. 94(4)).",
  },
  "de-laender-reorganisation-initiative": {
    name: "Initiative populaire (Volksbegehren) pour unifier l'appartenance d'une région à un Land",
    whoMaySign:
      "personnes ayant le droit de vote au Bundestag dans un espace d'habitat et d'activité économique cohérent et délimité, situé dans plusieurs Länder et comptant au moins un million d'habitants",
    signatureBase: "l'ensemble des personnes de cet espace ayant le droit de vote au Bundestag",
    alsoRequired: [
      "Uniquement sur la question d'une appartenance uniforme de cet espace à un Land",
      "Modalités fixées par une loi fédérale, qui peut exclure la répétition d'un Volksbegehren dans un délai de cinq ans (art. 29(6))",
      "Délai de collecte des signatures : non fixé par la Loi fondamentale",
    ],
    outcome:
      "Dans les deux ans, une loi fédérale doit déterminer soit si l'appartenance au Land est modifiée selon l'art. 29(2), soit qu'une consultation (Volksbefragung) a lieu dans les Länder concernés.",
  },
  "il-bill-initiative": {
    name: "Qui peut soumettre un projet de loi à la Knesset (les citoyens eux-mêmes ne détiennent pas ce droit)",
    whoMaySign:
      "Un membre de la Knesset qui n'est ni ministre ni vice-ministre (proposition de loi d'un député), le Gouvernement (projet du gouvernement) ou, sur les sujets de la règle 80, une commission de la Knesset ; les citoyens eux-mêmes ne détiennent pas ce droit",
    alsoRequired: [
      "Une proposition de député requiert l'approbation du Présidium de la Knesset et fait l'objet d'un débat préliminaire avant les trois lectures",
      "Projets de commission uniquement de la commission de la Chambre, de la commission de la Constitution, du droit et de la justice et de la commission du contrôle de l'État, sur les Lois fondamentales, la Knesset, ses membres, les élections, les partis, leur financement et le Contrôleur de l'État",
    ],
    outcome:
      "Un projet est débattu en trois lectures (une proposition de député aussi en débat préliminaire) ; une loi est adoptée en troisième lecture ; les projets déposés sont publiés sur le site de la Knesset.",
  },
  "il-basic-law-amendment": {
    name: "Adopter ou modifier une Loi fondamentale (dispositions protégées)",
    whoMaySign:
      "Les mêmes initiateurs que pour tout projet de loi (règle 74(b)) ; les Lois fondamentales passent les mêmes trois lectures (règle 74(a))",
    alsoRequired: [
      "Pas de clause générale de révision ; la protection est fixée disposition par disposition",
      "Loi fondamentale : la Knesset, art. 4 (système électoral) et art. 34 (dissolution) : majorité des membres de la Knesset",
      "Loi fondamentale : la Knesset, art. 9a(a), 44, 45 : majorité de quatre-vingts membres ; selon l'art. 46, la majorité spéciale est requise en première, deuxième et troisième lectures",
      "Loi fondamentale : liberté professionnelle, art. 7 : uniquement par une loi fondamentale adoptée à la majorité des membres de la Knesset",
    ],
    outcome:
      "La Loi fondamentale est modifiée par une loi adoptée en troisième lecture à la majorité qu'exige la disposition protégée.",
  },
  "il-public-petition-knesset": {
    name: "Pétition du public à la Knesset",
    whoMaySign: "Le public (le terme de la source)",
    alsoRequired: ["Seuil, forme et délai : non fixés par la règle 100"],
    outcome:
      "La commission de la Chambre renvoie les pétitions présentées à la Knesset par le public au Président de la Knesset ou aux commissions compétentes.",
  },
  "il-hcj-petition": {
    name: "Requête à la Haute Cour de justice contre les autorités de l'État",
    whoMaySign:
      "Non limité dans le texte ouvert ; la Cour connaît des affaires où elle juge un remède nécessaire dans l'intérêt de la justice",
    alsoRequired: [
      "Affaire ne relevant pas de la compétence d'un autre tribunal ou d'une autre juridiction",
      "Règles de qualité pour agir et délais : non fixés par la Loi fondamentale : le pouvoir judiciaire",
    ],
    outcome:
      "La Cour suprême siégeant en Haute Cour de justice peut ordonner aux autorités de l'État, aux autorités locales, à leurs agents et aux autres titulaires de fonctions publiques d'agir ou de s'abstenir, et annuler les procédures ou décisions illégales des tribunaux et organes quasi juridictionnels.",
  },
  "nl-bill": {
    name: "Proposition de loi (initiative législative)",
    whoMaySign:
      "Le Roi (le gouvernement) ou la Seconde Chambre (Tweede Kamer), présentée par un ou plusieurs membres ; les citoyens eux-mêmes ne détiennent pas ce droit",
    outcome:
      "Les propositions de la Seconde Chambre y sont présentées par un ou plusieurs membres.",
  },
  "nl-constitution-amendment": {
    name: "Révision de la Constitution (deux lectures)",
    whoMaySign:
      "Proposée par une loi (gouvernement ou membres de la Seconde Chambre) ; les citoyens eux-mêmes ne détiennent pas ce droit ; pas de référendum",
    alsoRequired: [
      "Deuxième lecture par la Seconde Chambre élue après la publication de la loi de première lecture, puis par le Sénat, chacun à au moins deux tiers des suffrages exprimés",
      "La proposition devient caduque si cette Seconde Chambre ne se prononce pas",
    ],
    outcome:
      "Une loi déclare que la révision sera examinée ; la Tweede Kamer élue après sa publication l'examine en deuxième lecture, puis l'Eerste Kamer ; chacune ne peut l'adopter qu'à au moins deux tiers des suffrages exprimés.",
  },
  "nl-petition": {
    name: "Pétition aux autorités compétentes",
    whoMaySign: "Toute personne",
    alsoRequired: ["par écrit", "langue : non fixée par la Constitution"],
    outcome:
      "Non précisé dans la Constitution (l'article accorde le droit de présenter une pétition).",
  },
  "nl-tk-burgerinitiatief": {
    name: "Initiative citoyenne à la Tweede Kamer (burgerinitiatief)",
    whoMaySign:
      "personnes physiques ayant le droit de vote aux élections de la Tweede Kamer (initiateurs et soutiens)",
    alsoRequired: [
      "signée par les initiateurs avec nom, date de naissance, nationalité et adresse",
      "chaque soutien indique nom, adresse, date de naissance, nationalité et date du soutien",
      "une description précise et une motivation de la proposition",
      "ne peut porter sur : une affaire d'une administration décentralisée ; une question, plainte ou objection sur la politique du gouvernement ; un sujet sur lequel la Chambre s'est prononcée il y a moins de deux ans (sauf faits nouveaux suffisamment concrets) ; les impôts et budgets ; des questions contraires à la Constitution ou aux bonnes mœurs",
      "langue : non fixée par la Regeling",
    ],
    cannotChange:
      "impôts et budgets ; questions contraires à la Constitution ; affaires des administrations décentralisées",
    outcome:
      "La commission des pétitions et des initiatives citoyennes vérifie si les conditions sont remplies et fait rapport à la Chambre avec une conclusion claire ou une proposition de traitement ; selon la page de la Tweede Kamer elle-même, si les conditions sont remplies, la Chambre tient un débat sur la proposition.",
  },
  "nl-tk-verzoekschrift": {
    name: "Requête à la Tweede Kamer sur l'action du gouvernement (verzoekschrift)",
    whoMaySign: "Le requérant (ou un représentant mandaté) ayant un intérêt personnel",
    alsoRequired: [
      "nom et adresse, motifs et intérêt personnel du requérant",
      "ne porte pas sur une administration décentralisée, une affaire ouverte à opposition/recours ou tranchée par un tribunal, ni une affaire examinée par le Médiateur national",
      "langue : non fixée par la Regeling",
    ],
    outcome:
      "Si la requête est recevable, la commission en adresse une copie au ministre le plus concerné en lui demandant des informations, transmet la réponse au requérant et laisse les deux parties répondre ; elle fait rapport avec une conclusion claire.",
  },
  "nl-gm0363-burgerinitiatief": {
    name: "Amsterdam : initiative citoyenne d'inscription à l'ordre du jour du conseil municipal (burgerinitiatief)",
    whoMaySign: "personnes ayant le droit de vote pour le conseil d'Amsterdam (kiesgerechtigden)",
    alsoRequired: [
      "nom complet, adresse, date de naissance et signature de l'initiateur et de chaque soutien, sur une liste ou un site web",
      "exclus : décisions du conseil de moins de deux ans qu'elle affecterait substantiellement, points déjà à l'ordre du jour, oppositions/litiges, nominations individuelles, budget et comptes, taxes et impôts communaux, plans de zonage, matières où le conseil n'a pas de marge d'appréciation",
      "langue : non précisée",
      "la source est la modification de 2022 du règlement intérieur du conseil ; modifications ultérieures non vérifiées (lokaleregelgeving.overheid.nl bloqué par une vérification de navigateur)",
    ],
    outcome:
      "Le conseil décide à sa séance suivante (au moins deux semaines après le dépôt) s'il l'inscrit à l'ordre du jour ; si oui, elle est inscrite à la séance suivante, où l'initiateur peut l'expliquer oralement ; la décision lui est communiquée.",
  },
  "nl-gm0363-referendum": {
    name: "Amsterdam : référendum sur un projet de décision du conseil ou une décision envisagée de l'exécutif (avec proposition citoyenne alternative facultative)",
    whoMaySign:
      "personnes ayant le droit de vote pour le conseil d'Amsterdam, dont 3 à 7 comme initiateurs",
    alsoRequired: [
      "demande introductive avec au moins 1 000 déclarations de soutien, déposée par écrit au moins sept jours avant la séance du conseil qui examine le projet de décision",
      "puis demande définitive avec au moins 10 000 déclarations de soutien dans les dix semaines (les signatures introductives ne comptent pas)",
      "soutien sur papier ou en ligne via le site de la commune",
      "exclus : décisions sur opposition, nominations, budget/comptes, taxes et impôts, plans de zonage, décisions sans marge d'appréciation, et autres que le conseil exempte",
      "pour une proposition citoyenne alternative : titre, résumé de 200 mots au plus, proposition motivée de 2 500 mots au plus, un seul sujet",
      "langue : non précisée",
    ],
    cannotChange: "budget, taxes et impôts communaux, plans de zonage (art. 3)",
    outcome:
      "L'acceptation de la demande introductive suspend la décision ; sur une demande définitive suffisante, le conseil décide de la tenue d'un référendum, organisé 5 à 10 mois plus tard ; le conseil prend une décision sur le sujet si possible en même temps que le résultat, et au plus tard deux mois après le référendum (le règlement ne rend pas le résultat contraignant).",
  },
  "nl-gm0363-volksinitiatief": {
    name: "Amsterdam : initiative populaire (volksinitiatief), avec référendum si le conseil la rejette",
    whoMaySign:
      "personnes ayant le droit de vote pour le conseil d'Amsterdam, dont 3 à 7 comme initiateurs",
    alsoRequired: [
      "titre, résumé de 200 mots au plus, proposition motivée de 2 500 mots au plus, un seul sujet, ne portant pas sur une décision du conseil de moins de cinq ans",
      "pour le référendum qui suit : demande définitive avec au moins 10 000 déclarations de soutien dans les dix semaines",
      "soutien sur papier ou en ligne",
      "langue : non précisée",
    ],
    cannotChange: "budget, taxes et impôts communaux, plans de zonage (art. 3)",
    outcome:
      "Le conseil l'inscrit à son ordre du jour dans les deux mois et entend les initiateurs ; si elle est adoptée, la procédure prend fin ; sinon (et sans compromis), les initiateurs peuvent déposer une demande définitive (10 000) de référendum, éventuellement face à une alternative du conseil ; le conseil statue sur le sujet au plus tard deux mois après le vote.",
  },
  "be-bill": {
    name: "Projet ou proposition de loi (droit d'initiative)",
    whoMaySign:
      "Chacune des branches du pouvoir législatif fédéral (le Roi, la Chambre, le Sénat pour les matières visées à l'article 77) ; les citoyens eux-mêmes ne détiennent pas ce droit",
    outcome:
      "Pour les matières visées à l'article 78, les projets de loi soumis à l'initiative du Roi sont déposés à la Chambre des représentants et transmis ensuite au Sénat.",
  },
  "be-constitution-revision": {
    name: "Révision de la Constitution (déclaration, dissolution, deux tiers)",
    whoMaySign:
      "Le pouvoir législatif fédéral déclare quelles dispositions sont soumises à révision ; les citoyens eux-mêmes ne détiennent pas ce droit ; pas de référendum",
    alsoRequired: [
      "les deux Chambres sont dissoutes de plein droit après la déclaration ; les nouvelles Chambres statuent d'un commun accord avec le Roi",
      "quorum des deux tiers des membres présents et deux tiers des suffrages",
      "une disposition transitoire permet aux Chambres élues le 9 juin 2024 de réviser les art. 36, 74, 100(2), 143(2) et 198 uniquement dans le sens qu'elle indique",
    ],
    outcome:
      "Les nouvelles Chambres statuent, d'un commun accord avec le Roi, sur les points soumis à la révision ; nul changement n'est adopté s'il ne réunit au moins les deux tiers des suffrages.",
  },
  "be-language-areas": {
    name: "Modifier les limites des régions linguistiques (loi à majorité spéciale)",
    whoMaySign:
      "Les membres des Chambres fédérales ; les citoyens eux-mêmes ne détiennent pas ce droit",
    alsoRequired: [
      "majorité des suffrages dans chaque groupe linguistique de chacune des Chambres, à la condition que la majorité des membres de chaque groupe se trouve réunie et pour autant que le total des votes positifs émis dans les deux groupes linguistiques atteigne les deux tiers des suffrages exprimés",
    ],
    outcome:
      "Les limites des quatre régions linguistiques ne peuvent être changées ou rectifiées que par une telle loi.",
  },
  "be-petition": {
    name: "Pétition aux autorités publiques",
    whoMaySign:
      "Chacun ; les autorités constituées ont seules le droit d'adresser des pétitions en nom collectif",
    alsoRequired: [
      "signée par une ou plusieurs personnes",
      "langue : non précisée dans la Constitution",
    ],
    outcome: "Non précisé à l'art. 28 (l'article accorde le droit d'adresser des pétitions).",
  },
  "be-chamber-petition-hearing": {
    name: "Pétition à la Chambre des représentants avec droit d'être entendu",
    whoMaySign:
      "personnes physiques domiciliées en Belgique et âgées de 16 ans accomplis (et Belges de 16 ans et plus inscrits dans un poste consulaire belge)",
    alsoRequired: [
      "au moins 14 500 domiciliées dans la Région flamande, 2 500 dans la Région de Bruxelles-Capitale et 8 000 dans la Région wallonne",
      "introduite par écrit (formulaires de la Chambre) ou par voie électronique via l'eID, avec le numéro de registre national des signataires",
      "une question concrète, conforme à la CEDH, relevant de la compétence de l'État fédéral ou visant ses intérêts",
      "nom, prénoms, date de naissance et résidence de chaque pétitionnaire",
      "langue : non précisée dans la loi du 2 mai 2019 ni dans le Règlement de la Chambre",
    ],
    outcome:
      "La commission des Pétitions vérifie les conditions ; si elles sont remplies, elle envoie la pétition à la commission compétente, qui fixe l'audition du pétitionnaire principal (ou de celui qu'il désigne) et fait rapport ; la Chambre peut débattre du rapport en séance plénière. Sinon, la commission peut la renvoyer au ministre (explication écrite dans les six semaines), aux médiateurs fédéraux ou à une commission, la déposer sur le bureau ou la classer.",
  },
  "be-vlg-petition": {
    name: "Parlement flamand : pétition (verzoekschrift)",
    whoMaySign:
      "Toute personne ; aucune condition d'âge ou de nationalité ; chaque pétitionnaire signe avec nom et prénom ; pas en nom collectif",
    alsoRequired: [
      "signatures authentiques : les pétitions sur internet ne sont pas valables",
      "une demande concrète sur la politique flamande ou un décret ; pas sur une décision de justice ni une compétence fédérale",
      "seuil d'audition : non indiqué dans la source ouverte (le règlement du Parlement flamand sur vlaamsparlement.be était bloqué par Cloudflare)",
      "langue : non indiquée dans la source ouverte",
    ],
    outcome:
      "Non précisé dans la source ouverte, si ce n'est que la pétition est adressée au Président du Parlement flamand.",
  },
  "be-wal-petition-hearing": {
    name: "Parlement de Wallonie : pétition avec droit d'être entendu",
    whoMaySign:
      "personnes âgées de 16 ans accomplis ayant indiqué leurs nom, prénom, date de naissance et domicile (la résidence en Wallonie n’est pas mentionnée)",
    alsoRequired: [
      "une question concrète sur un sujet relevant de la compétence de la Région (matières de l'art. 138 de la Constitution par un décret distinct)",
      "non contraire aux droits de l'homme et aux libertés fondamentales",
      "langue : non précisée dans le décret",
    ],
    outcome:
      "L'auteur (premier signataire) ou un cosignataire qu'il désigne est entendu par le Parlement ; l'auteur d'une pétition a droit à une réponse dans les six mois suivant son introduction ; le Parlement peut renvoyer les pétitions au Gouvernement, qui doit en expliquer le contenu lorsqu'il y est invité.",
  },
  "be-bru-petition-hearing": {
    name: "Parlement bruxellois : pétition avec droit d'être entendu",
    whoMaySign:
      "personnes âgées de 16 ans accomplis domiciliées sur le territoire de la Région de Bruxelles-Capitale (pour le seuil d'audition)",
    alsoRequired: [
      "signée au moins par le pétitionnaire, avec nom complet lisible, domicile et date de naissance",
      "base juridique au-delà de l'art. 28 de la Constitution non nommée sur la page",
      "langue : non précisée sur la page",
    ],
    outcome:
      "L'auteur a le droit d'être entendu ; la commission compétente statue sur la recevabilité et décide si la demande ne peut pas recevoir de réponse ou en a déjà reçu une en débat, est renvoyée au Gouvernement ou au Collège réuni pour explications, et/ou est traitée comme pétition ; l'auteur a droit à une réponse au plus tard dans les six mois.",
  },
  "br-bill": {
    name: "Déposer un projet de loi (initiative législative)",
    whoMaySign:
      "Tout membre ou commission de la Chambre des députés, du Sénat fédéral ou du Congrès national ; le Président de la République ; le Tribunal fédéral suprême ; les tribunaux supérieurs ; le Procureur général de la République ; et les citoyens, dans la forme et les cas prévus par la Constitution",
    cannotChange:
      "L'art. 61 §1 réserve certains projets (effectifs des forces armées, création d'emplois publics, organisation administrative, etc.) à l'initiative exclusive du Président",
    outcome: "Le projet suit la procédure législative des art. 61–69",
  },
  "br-popular-bill": {
    name: "Initiative populaire de loi (iniciativa popular)",
    whoMaySign: "l'électorat national (eleitorado nacional)",
    signatureBase:
      "l'électorat national, réparti sur au moins cinq États avec au moins 0,3 % des électeurs de chacun d'eux",
    alsoRequired: [
      "le projet doit se limiter à un seul sujet (Lei 9.709, art. 13 §1)",
      "présenté à la Chambre des députés",
    ],
    outcome:
      "Le projet ne peut être rejeté pour vice de forme ; la Chambre des députés corrige les défauts de rédaction et, après vérification des conditions, lui donne suite selon son Règlement intérieur (Lei 9.709, art. 13 §2 et 14). Aucun délai de collecte des signatures n'est fixé par la Constitution ni par la Lei 9.709.",
  },
  "br-constitution-amendment": {
    name: "Révision de la Constitution",
    whoMaySign:
      "Un tiers au moins des membres de la Chambre des députés ou du Sénat fédéral ; le Président de la République ; plus de la moitié des assemblées législatives des unités de la Fédération, chacune à la majorité relative de ses membres. Les citoyens eux-mêmes ne détiennent pas ce droit.",
    alsoRequired: [
      "discutée et votée dans chaque chambre du Congrès national en deux tours, adoptée si elle obtient les trois cinquièmes des voix des membres dans les deux",
      "aucune révision pendant une intervention fédérale, l'état de défense ou l'état de siège",
    ],
    cannotChange:
      "Aucune proposition tendant à abolir : la forme fédérative de l'État ; le vote direct, secret, universel et périodique ; la séparation des pouvoirs ; les droits et garanties individuels (art. 60 §4)",
    outcome:
      "promulguée par les bureaux de la Chambre des députés et du Sénat fédéral ; l'art. 60 n'exige aucun référendum",
  },
  "br-plebiscite-referendum": {
    name: "Plébiscite ou référendum national",
    whoMaySign:
      "Proposition d'au moins un tiers des membres de l'une des chambres du Congrès national ; convoqué par décret législatif (le Congrès a la compétence exclusive d'autoriser les référendums et de convoquer les plébiscites)",
    alsoRequired: [
      "un référendum peut être convoqué dans les trente jours suivant la promulgation de la loi ou de la mesure administrative concernée (Lei 9.709, art. 11)",
    ],
    outcome:
      "approuvé ou rejeté à la majorité simple, selon le résultat certifié par le Tribunal supérieur électoral (Lei 9.709, art. 10) ; une fois un plébiscite convoqué, le projet ou la mesure sur ce sujet est suspendu jusqu'à la proclamation du résultat (art. 9)",
  },
  "br-petition": {
    name: "Droit de pétition auprès des pouvoirs publics",
    whoMaySign: "Tous (são a todos assegurados), sans frais",
    outcome:
      "non précisé dans la disposition ; les commissions du Congrès sont compétentes pour recevoir pétitions, réclamations et représentations de toute personne contre les actes ou omissions des autorités (art. 58 §2 IV)",
  },
  "br-acao-popular": {
    name: "Action populaire en annulation d'actes publics préjudiciables (ação popular)",
    whoMaySign: "Tout citoyen (qualquer cidadão)",
    outcome:
      "une action en justice visant à annuler un acte portant atteinte au patrimoine public, à la moralité administrative, à l'environnement ou au patrimoine historique et culturel ; l'auteur est exonéré des frais de justice, sauf mauvaise foi prouvée",
  },
  "br-tcu-complaint": {
    name: "Signaler des irrégularités au Tribunal des comptes de l'Union",
    whoMaySign: "Tout citoyen, parti politique, association ou syndicat",
    outcome:
      "le Tribunal de Contas da União reçoit le signalement, dans la forme prévue par la loi",
  },
  "br-constitutional-review": {
    name: "Action directe en inconstitutionnalité (ADI/ADC)",
    whoMaySign:
      "Le Président ; les bureaux du Sénat, de la Chambre, d'une Assemblée législative d'État ou de la Chambre législative du District fédéral ; un gouverneur d'État ou du DF ; le Procureur général ; le Conseil fédéral de l'Ordre des avocats du Brésil ; un parti politique représenté au Congrès ; une confédération syndicale ou entité de classe nationale. Les citoyens eux-mêmes ne détiennent pas ce droit.",
    outcome: "le Tribunal fédéral suprême statue sur l'action",
  },
  "br-local-states-merge-split": {
    name: "Comment les États peuvent fusionner, se subdiviser ou former de nouveaux États ou territoires fédéraux",
    whoMaySign:
      "La population directement intéressée vote par plébiscite ; le plébiscite est convoqué par décret législatif sur proposition d'au moins un tiers des membres de l'une des chambres du Congrès (Lei 9.709, art. 3)",
    alsoRequired: [
      "plébiscite tenu le même jour et à la même heure dans chaque État concerné (Lei 9.709, art. 4)",
      "approbation par le Congrès national par loi complémentaire, après avis des assemblées législatives, qui ne lie pas (Lei 9.709, art. 4 §§1–3)",
      "la « population directement intéressée » désigne à la fois la population du territoire à séparer et celle du territoire qui le perd (Lei 9.709, art. 7)",
    ],
    outcome:
      "si le plébiscite est favorable, un projet de loi complémentaire est déposé dans l'une des chambres du Congrès ; le Congrès statue par loi complémentaire",
    concerns: "tout État",
  },
  "br-local-municipalities": {
    name: "Comment les municipalités sont créées, fusionnées, incorporées ou en partie transférées à une voisine",
    whoMaySign:
      "L'Assemblée législative de l'État convoque le plébiscite (Lei 9.709, art. 5) ; pour transférer une partie d'une municipalité à une municipalité limitrophe, l'initiative appartient à l'Assemblée législative (LC 230/2026, art. 2 I)",
    alsoRequired: [
      "Études de viabilité municipale publiées au préalable (CF, art. 18 §4)",
      "uniquement dans le délai fixé par loi complémentaire fédérale : la LC 230/2026 fixe 15 ans à compter de sa publication pour le desmembramento au profit d'une municipalité voisine, et précise que cette procédure ne peut jamais créer une nouvelle municipalité",
      "plébiscite unique et conjoint dans les deux municipalités (LC 230/2026, art. 2, paragraphe unique)",
      "loi de l'État fixant les nouvelles limites si le résultat est favorable (LC 230/2026, art. 2 IV)",
    ],
    outcome:
      "loi de l'État, après un plébiscite préalable des populations des municipalités concernées",
    concerns: "toute municipalité",
  },
  "br-local-state-popular-initiative": {
    name: "Initiative populaire dans la législation des États",
    whoMaySign: "Les électeurs de l'État, comme le prévoit la loi de l'État",
    outcome:
      "la loi (de chaque État) règle l'initiative populaire dans la procédure législative de l'État",
    concerns: "tout État",
  },
  "br-local-municipal-popular-initiative": {
    name: "Initiative populaire de projets municipaux",
    whoMaySign: "l'électorat municipal",
    signatureBase: "l'électorat de la municipalité",
    outcome:
      "les projets d'intérêt spécifique pour la municipalité, la ville ou des quartiers sont présentés au pouvoir législatif municipal",
    concerns: "toute municipalité",
  },
  "br-local-state-municipal-votes": {
    name: "Plébiscites et référendums des États et des municipalités",
    whoMaySign: "Comme le prévoit la Constitution de l'État ou la loi organique municipale",
    outcome:
      "convoqués conformément à la Constitution de l'État et à la loi organique respectivement",
    concerns: "tout État ou toute municipalité",
  },
  "br-local-sc-popular-bill": {
    name: "Santa Catarina : initiative populaire de lois de l'État",
    whoMaySign: "électeurs de l'État",
    signatureBase:
      "l'ensemble des électeurs de l'État, répartis sur au moins vingt municipalités, avec au moins un pour cent des électeurs de chacune",
    outcome: "le projet est présenté à l'Assemblée législative",
    concerns: "Santa Catarina",
  },
  "br-local-sc-amendment": {
    name: "Santa Catarina : réviser la constitution de l'État, y compris par initiative populaire",
    whoMaySign: "l'électorat de l'État",
    alsoBy:
      "un tiers des membres de l'Assemblée législative, le Gouverneur, ou plus de la moitié des chambres municipales",
    signatureBase:
      "l'électorat de l'État, réparti sur au moins quarante municipalités, avec au moins un pour cent des électeurs de chacune",
    alsoRequired: [
      "discutée et votée par l'Assemblée en deux tours, adoptée par les trois cinquièmes de ses membres dans les deux",
    ],
    cannotChange:
      "aucune proposition qui porte atteinte au principe fédératif ou à la séparation des pouvoirs (art. 49 §4)",
    outcome: "promulguée par le bureau de l'Assemblée législative",
    concerns: "Santa Catarina",
  },
  "br-local-sc-plebiscite-referendum": {
    name: "Santa Catarina : référendum et plébiscite de l'État",
    whoMaySign: "Une demande signée par au moins deux tiers des membres de l'Assemblée législative",
    outcome:
      "l'Assemblée autorise le référendum ou convoque le plébiscite ; un référendum est obligatoire après autorisation législative pour transférer le contrôle de Celesc ou plus de 49 % des actions ordinaires de Casan (art. 13 §§4–5)",
    concerns: "Santa Catarina",
  },
  "br-local-sc-municipal-initiative": {
    name: "Santa Catarina : initiative populaire municipale",
    whoMaySign: "l'électorat municipal",
    signatureBase: "l'électorat de la municipalité",
    outcome:
      "la loi organique municipale doit prévoir l'initiative populaire de projets d'intérêt spécifique pour la municipalité",
    concerns: "municipalités de Santa Catarina",
  },
  "ar-bill": {
    name: "Déposer un projet de loi (initiative législative)",
    whoMaySign:
      "Les membres de l'une ou l'autre chambre du Congrès ou le pouvoir exécutif ; les citoyens par l'initiative populaire de l'art. 39",
    outcome:
      "le projet peut naître dans l'une ou l'autre chambre et passe à l'autre pour discussion (art. 77–78)",
  },
  "ar-popular-initiative": {
    name: "Initiative législative populaire",
    whoMaySign: "citoyens (ciudadanos)",
    signatureBase:
      "la liste électorale utilisée pour la dernière élection des députés nationaux, représentant au moins six districts électoraux (pour une question régionale, seule la liste des provinces de cette région, sans condition de districts) ; la Constitution plafonne l'exigence à 3 % de la liste nationale",
    alsoRequired: [
      "projet écrit, exposé des motifs, noms et adresses des promoteurs, état des dépenses et du financement, feuilles de signatures (Ley 24.747, art. 5)",
      "chaque feuille de collecte porte un résumé vérifié par le Defensor del Pueblo dans les 10 jours précédant la collecte (art. 6)",
      "la justice électorale nationale contrôle un échantillon d'au moins 0,5 % des signatures dans les 20 jours ; si 5 % ou plus sont fausses, l'initiative est rejetée (art. 7)",
      "la commission des affaires constitutionnelles statue sur la recevabilité formelle dans les 20 jours ouvrables (art. 8)",
    ],
    cannotChange:
      "réforme constitutionnelle, traités internationaux, impôts, budget et matière pénale",
    outcome:
      "Le Congrès doit lui donner un traitement exprès dans les douze mois (Constitution, art. 39 ; Ley 24.747, art. 11) ; le rejet de l'initiative est sans recours (Ley 24.747, art. 9). La Ley 24.747 ne fixe pas de délai de collecte des signatures.",
  },
  "ar-binding-consultation": {
    name: "Consultation populaire contraignante sur un projet de loi",
    whoMaySign:
      "Le Congrès, à l'initiative de la Chambre des députés ; la loi de convocation requiert la majorité absolue des membres présents de chaque chambre, en séance spéciale (Ley 25.432, art. 2)",
    alsoRequired: [
      "le vote est obligatoire (Ley 25.432, art. 3)",
      "valable seulement si au moins 35 % des citoyens inscrits votent (art. 4)",
      "tenue 60 à 120 jours après la publication de la loi de convocation (art. 12)",
    ],
    cannotChange:
      "les projets dont la procédure d'adoption est spécialement réglée par la Constitution quant à la chambre d'origine ou à une majorité qualifiée (Ley 25.432, art. 1)",
    outcome:
      "un vote favorable transforme le projet en loi, promulguée automatiquement ; la loi de convocation ne peut faire l'objet d'un veto ; un projet rejeté ne peut être représenté pendant deux ans (Ley 25.432, art. 5)",
  },
  "ar-nonbinding-consultation": {
    name: "Consultation populaire non contraignante",
    whoMaySign:
      "Le Congrès (l'une ou l'autre chambre, à la majorité absolue des membres présents de chacune) ou le Président (décret en accord général des ministres), dans leurs compétences respectives",
    outcome:
      "le vote n'est pas obligatoire ; si un projet obtient la majorité absolue des suffrages valables, le Congrès doit l'examiner et il est inscrit à l'ordre du jour de la séance suivante de la Chambre des députés (Ley 25.432, art. 6–8)",
  },
  "ar-constitution-reform": {
    name: "Réformer la Constitution",
    whoMaySign:
      "Le Congrès déclare la nécessité de la réforme à au moins deux tiers de ses membres. Les citoyens eux-mêmes ne détiennent pas ce droit (l'initiative populaire ne peut porter sur une réforme constitutionnelle, art. 39).",
    outcome: "la réforme n'est menée que par une Convention convoquée à cet effet",
  },
  "ar-petition": {
    name: "Droit de pétition auprès des autorités",
    whoMaySign: "Tous les habitants de la Nation, selon les lois qui en règlent l'exercice",
    outcome: "non précisé dans la source",
  },
  "ar-amparo": {
    name: "Action d'amparo, avec déclaration possible d'inconstitutionnalité",
    whoMaySign: "Toute personne (toda persona)",
    outcome:
      "le juge peut déclarer inconstitutionnelle la norme sur laquelle se fonde l'acte ou l'omission préjudiciable",
  },
  "ar-local-new-province": {
    name: "Comment de nouvelles provinces sont admises, ou des provinces réunies ou divisées",
    whoMaySign: "Les législatures des provinces concernées et le Congrès national",
    outcome:
      "le Congrès fixe les limites des provinces et en crée de nouvelles (art. 75 inc. 15) ; aucune province ne peut être érigée sur le territoire d'une autre ni formée de plusieurs sans le consentement des législatures provinciales concernées et du Congrès",
    concerns: "toute province",
  },
  "ar-local-provincial-powers": {
    name: "Pouvoirs réservés et constitutions propres des provinces",
    whoMaySign: "Chaque province, par ses propres institutions",
    outcome:
      "les provinces conservent tout le pouvoir non délégué au gouvernement fédéral, se donnent leurs propres institutions et constitution, et doivent assurer l'autonomie municipale",
    concerns: "toute province",
  },
  "ar-local-regions": {
    name: "Comment les provinces peuvent créer des régions",
    whoMaySign: "Les provinces",
    outcome:
      "les provinces peuvent créer des régions pour le développement économique et social, établir des organes dotés des pouvoirs nécessaires à leurs fins, et conclure des accords internationaux compatibles avec la politique extérieure de la Nation, au su du Congrès",
    concerns: "toute province",
  },
  "ar-local-buenos-aires-city": {
    name: "Régime autonome de la Ville de Buenos Aires",
    whoMaySign:
      "Les habitants de la ville élisent des représentants qui adoptent le Statut d'organisation",
    outcome:
      "la ville a un gouvernement autonome doté de pouvoirs propres de législation et de juridiction ; son chef de gouvernement est élu directement par sa population",
    concerns: "Ville de Buenos Aires",
  },
  "ar-local-cordoba-initiative": {
    name: "Córdoba : initiative populaire de lois provinciales",
    whoMaySign: "Les citoyens",
    cannotChange:
      "réformes de la Constitution, approbation de traités, impôts, budgets, création et compétence des tribunaux",
    outcome:
      "la Législature examine le projet ; le pourcentage d'électeurs est fixé par la loi (nombre non indiqué dans le texte de la constitution)",
    concerns: "Córdoba",
  },
  "ar-local-cordoba-consultation": {
    name: "Córdoba : consultation populaire et référendum",
    whoMaySign: "Selon ce que la loi détermine (non indiqué dans le texte de la constitution)",
    outcome:
      "toute question d'intérêt général peut être soumise à consultation populaire ; référendum dans les cas prévus par la Constitution, dont une loi de cession de territoire démembrant la province (art. 104 inc. 8) et la fusion de municipalités (art. 104 inc. 10)",
    concerns: "Córdoba",
  },
  "ar-local-cordoba-municipal-rights": {
    name: "Córdoba : chartes municipales avec initiative, référendum et révocation",
    whoMaySign:
      "Les électeurs des villes qui adoptent une Charte organique (les villes reconnues par la loi peuvent édicter leurs chartes, art. 181)",
    outcome:
      "les Chartes organiques doivent assurer les droits d'initiative, de référendum et de révocation",
    concerns: "municipalités de Córdoba",
  },
  "ar-local-cordoba-reform": {
    name: "Córdoba : réformer la constitution provinciale",
    whoMaySign:
      "La Législature, aux deux tiers de l'ensemble de ses membres ; l'Exécutif ne peut ni l'engager ni y opposer son veto. Les citoyens eux-mêmes ne détiennent pas ce droit (l'initiative populaire exclut la réforme constitutionnelle, art. 31).",
    outcome:
      "une Convention élue directement par le peuple, à la représentation proportionnelle, mène la réforme sur les points désignés",
    concerns: "Córdoba",
  },
  "cl-bill": {
    name: "Déposer un projet de loi (initiative législative)",
    whoMaySign:
      "Le Président de la République (mensaje) ou tout membre de l'une ou l'autre chambre (moción ; au plus dix députés ou cinq sénateurs peuvent la signer). Les citoyens eux-mêmes ne détiennent pas ce droit.",
    cannotChange:
      "les projets modifiant la division politique ou administrative du pays, l'administration financière ou budgétaire et d'autres matières énumérées relèvent de l'initiative exclusive du Président",
    outcome: "le projet suit la procédure législative des art. 65–75",
  },
  "cl-constitution-reform": {
    name: "Réformer la Constitution",
    whoMaySign:
      "Le Président de la République ou tout membre du Congrès national. Les citoyens eux-mêmes ne détiennent pas ce droit.",
    alsoRequired: [
      "quatre septièmes des députés et sénateurs en exercice dans chaque chambre (art. 127)",
    ],
    outcome:
      "si le Président rejette l'ensemble de la réforme et que les deux chambres insistent aux deux tiers, le Président doit la promulguer, à moins de consulter les citoyens par plébiscite ; le plébiscite a lieu 120 jours après le décret de convocation et le texte approuvé est promulgué dans les cinq jours (art. 128–129). Les votes populaires ne peuvent être convoqués que pour les élections et plébiscites expressément prévus par la Constitution (art. 15).",
  },
  "cl-petition": {
    name: "Droit de présenter des pétitions à l'autorité",
    whoMaySign: "Toutes les personnes (la Constitution l'assure à toutes les personnes, art. 19)",
    outcome: "non précisé dans la source",
  },
  "cl-constitutional-review": {
    name: "Inapplicabilité et inconstitutionnalité d'une disposition légale",
    whoMaySign:
      "Inapplicabilité : toute partie à une affaire pendante ou le juge qui en est saisi ; inconstitutionnalité : action publique (toute personne) une fois la disposition déclarée inapplicable",
    outcome:
      "le Tribunal constitutionnel peut déclarer une disposition inapplicable dans l'affaire (majorité des membres) puis inconstitutionnelle (quatre cinquièmes de ses membres)",
  },
  "cl-local-regions-communes": {
    name: "Comment les régions, provinces et communes sont créées, supprimées ou redélimitées",
    whoMaySign:
      "Le Président de la République détient l'initiative exclusive des projets modifiant la division politique ou administrative (art. 65)",
    outcome:
      "la création, la suppression et la dénomination des régions, provinces et communes, la modification de leurs limites et la fixation des chefs-lieux relèvent de la loi organique constitutionnelle",
    concerns: "toute région",
  },
  "cl-local-regional-government": {
    name: "Élire le gouverneur régional et le conseil régional",
    whoMaySign: "Les électeurs de la région",
    outcome:
      "le gouverneur régional est élu au suffrage universel direct et doit obtenir au moins 40 % des suffrages valablement exprimés, faute de quoi un second tour a lieu ; mandat de quatre ans, renouvelable une fois consécutivement ; les conseillers sont aussi élus directement (art. 113)",
    concerns: "toute région",
  },
  "cl-local-competence-transfer": {
    name: "Comment une région peut obtenir des compétences transférées",
    whoMaySign:
      "Le Président de la République, d'office ou à la demande d'un gouvernement régional",
    cannotChange:
      "uniquement des compétences en aménagement du territoire, promotion des activités productives et développement social et culturel ; les demandes hors de ces domaines sont déclarées irrecevables (Ley 19.175, art. 21 ter, inséré par la Ley 21.074)",
    outcome:
      "le Président transfère, à titre temporaire ou définitif, une ou plusieurs compétences des ministères et services publics à un ou plusieurs gouvernements régionaux",
    concerns: "toute région",
  },
  "cl-local-special-territories": {
    name: "Territoires spéciaux : île de Pâques et Juan Fernández",
    whoMaySign: "Le Congrès, par loi organique constitutionnelle",
    outcome:
      "leur gouvernement et leur administration sont régis par des statuts spéciaux fixés par des lois organiques constitutionnelles",
    concerns: "Rapa Nui (île de Pâques) et archipel Juan Fernández",
  },
  "cl-local-municipal-plebiscite": {
    name: "Plébiscite communal, y compris à la demande des citoyens",
    whoMaySign: "citoyens habilités à voter dans la commune",
    alsoBy:
      "le maire avec l'accord du conseil, les deux tiers des conseillers, ou le conseil de la société civile avec ratification par les deux tiers des conseillers",
    signatureBase:
      "l'ensemble des citoyens ayant voté à la dernière élection municipale (au 31 décembre de l'année précédente)",
    alsoRequired: [
      "les signatures sont apposées devant un notaire ou un officier de l'état civil",
      "questions d'administration locale relevant de la compétence municipale : investissements déterminés, plan communal de développement, plan régulateur, ou autres d'intérêt local (art. 99)",
      "le maire prend le décret de convocation dans les dix jours ; le vote a lieu 120 jours après sa publication (art. 101)",
      "pas dans les 8 mois précédant ou les 2 mois suivant une élection populaire, ni une année d'élections municipales, ni deux fois sur le même sujet pendant un mandat de maire (art. 102)",
    ],
    outcome:
      "le résultat lie l'autorité municipale si plus de 50 % des citoyens habilités à voter dans la commune y participent",
    concerns: "toute commune",
  },
  "fr-bill": {
    name: "Déposer un projet ou une proposition de loi",
    whoMaySign:
      "Le Premier ministre et les membres du Parlement, concurremment ; les citoyens eux-mêmes ne détiennent pas ce droit",
    outcome:
      "Les projets de loi sont délibérés en Conseil des ministres après avis du Conseil d'État et déposés sur le bureau de l'une des deux assemblées.",
  },
  "fr-shared-initiative-referendum": {
    name: "Référendum d'initiative partagée (RIP)",
    whoMaySign: "électeurs inscrits sur les listes électorales",
    signatureBase: "l'ensemble des électeurs inscrits sur les listes électorales",
    alsoRequired: [
      "un cinquième des membres du Parlement doit l'engager, sous la forme d'une proposition de loi",
      "l'objet doit être l'un de ceux du premier alinéa de l'art. 11 : organisation des pouvoirs publics, réformes relatives à la politique économique, sociale ou environnementale de la nation et aux services publics qui y concourent, ou ratification d'un traité ayant des incidences sur le fonctionnement des institutions",
      "le Conseil constitutionnel vérifie les conditions et fixe le nombre de soutiens ; pour la proposition de loi Aéroports de Paris de 2019, il l'a fixé à 4 717 396 (Décision n° 2019-1 RIP, https://www.conseil-constitutionnel.fr/decision/2019/20191RIP.htm)",
      "période de recueil : non fixée par la Constitution ; elle l'est par la loi organique (legifrance.gouv.fr a refusé la requête, donc non lue)",
    ],
    cannotChange:
      "Elle ne peut avoir pour objet l'abrogation d'une disposition législative promulguée depuis moins d'un an ; après un rejet par le peuple, aucune nouvelle proposition sur le même sujet pendant deux ans.",
    outcome:
      "Si la proposition de loi n'a pas été examinée par les deux assemblées dans un délai fixé par la loi organique, le Président de la République la soumet au référendum ; si elle est adoptée, le Président promulgue la loi dans les quinze jours.",
  },
  "fr-constitution": {
    name: "Réviser la Constitution",
    whoMaySign:
      "Le Président de la République sur proposition du Premier ministre et les membres du Parlement, concurremment ; les citoyens eux-mêmes ne détiennent pas ce droit",
    alsoRequired: [
      "voté par les deux assemblées en termes identiques",
      "puis approuvé par référendum, sauf si le Président soumet un projet de révision au Parlement convoqué en Congrès, où la majorité des trois cinquièmes des suffrages exprimés est requise",
    ],
    cannotChange:
      "Aucune procédure de révision ne peut être engagée ou poursuivie lorsqu'il est porté atteinte à l'intégrité du territoire ; la forme républicaine du Gouvernement ne peut faire l'objet d'une révision.",
    outcome:
      "La révision est définitive après avoir été approuvée par référendum, ou par les trois cinquièmes des suffrages exprimés en Congrès.",
  },
  "fr-cese-petition": {
    name: "Pétition au Conseil économique, social et environnemental",
    whoMaySign: "toute personne, dans les conditions fixées par une loi organique (non lue)",
    alsoRequired: [
      "la pétition doit être adressée au CESE sur sa plateforme (petitions.lecese.fr) ; le chiffre de 150 000 provient de la page du CESE lui-même, le délai et les conditions des signataires sont fixés par la loi organique, qui n'a pas été lue",
    ],
    outcome:
      "Après examen de la pétition, le Conseil fait connaître au Gouvernement et au Parlement les suites qu'il propose d'y donner.",
  },
  "fr-senate-petition": {
    name: "Pétition en ligne au Sénat",
    whoMaySign: "signataires identifiés via FranceConnect",
    outcome:
      "Dès qu'une pétition a atteint le seuil de 100 000 signatures, la Conférence des Présidents l'examine ; elle peut décider d'une suite (par exemple une mission de contrôle, un débat ou une proposition de loi) ou de ne pas y donner suite. Les pétitions deviennent caduques six mois après leur publication.",
  },
  "fr-assembly-petition": {
    name: "Pétition à l'Assemblée nationale",
    whoMaySign:
      "Toute personne ; les pétitions sont des demandes ou suggestions écrites, en français, avec un titre",
    alsoRequired: [
      "base juridique : art. 4 de l'ordonnance 58-1100 du 17 novembre 1958 et art. 147 à 151 du Règlement de l'Assemblée (le Règlement lui-même n'a pas pu être ouvert ; aucun seuil n'est indiqué dans la source lue)",
    ],
    outcome:
      "Non précisé dans la source lue (le Règlement régit le renvoi en commission et un éventuel débat).",
  },
  "fr-qpc": {
    name: "Question prioritaire de constitutionnalité (QPC)",
    whoMaySign: "Une partie à une instance en cours devant une juridiction",
    alsoRequired: ["la question est transmise par le Conseil d'État ou la Cour de cassation"],
    outcome:
      "Le Conseil constitutionnel se prononce sur le point de savoir si la disposition législative porte atteinte aux droits et libertés que la Constitution garantit.",
  },
  "fr-local-petition-consultation": {
    name: "Pétition des électeurs pour une consultation locale ou une inscription à l'ordre du jour",
    whoMaySign: "électeurs inscrits sur les listes électorales",
    signatureBase:
      "l'ensemble des électeurs d'une commune (5 %, un vingtième, dans les autres collectivités territoriales)",
    alsoRequired: [
      "l'affaire doit relever de la décision de l'assemblée délibérante",
      "chaque trimestre, un électeur ne peut signer qu'une seule demande tendant à l'organisation d'une consultation par une même collectivité territoriale",
      "la pétition peut aussi demander à l'assemblée de délibérer dans un sens donné sur toute affaire relevant de sa compétence (L1112-16 II)",
    ],
    outcome:
      "Le maire ou le président en informe l'assemblée à sa séance suivante ; la décision d'organiser la consultation, ou de délibérer, appartient à l'assemblée. La consultation n'a qu'une valeur d'avis (L1112-17), après quoi l'autorité compétente arrête sa décision (L1112-20).",
    concerns: "toute commune, tout département, toute région ou autre collectivité territoriale",
  },
  "fr-local-decision-referendum": {
    name: "Référendum local décisionnel",
    whoMaySign:
      "Décidé par l'assemblée délibérante de la collectivité (ou sur proposition de l'exécutif pour ses propres actes) ; les citoyens ne détiennent pas le droit de l'engager eux-mêmes",
    alsoRequired: [
      "le scrutin a lieu au moins deux mois après la transmission de la délibération au représentant de l'État, qui peut la déférer au tribunal administratif dans les dix jours",
    ],
    outcome:
      "Le projet est adopté si la moitié au moins des électeurs inscrits a pris part au scrutin et s'il réunit la majorité des suffrages exprimés ; il a alors valeur de délibération de l'assemblée ou d'acte de son exécutif.",
    concerns: "toute collectivité territoriale",
  },
  "fr-local-special-status-consultation": {
    name: "Consulter les électeurs sur la création d'une collectivité à statut particulier ou la modification de limites",
    whoMaySign:
      "Décidé par la loi (Parlement) ; les citoyens ne détiennent pas le droit de l'engager",
    outcome:
      "Les électeurs inscrits dans les collectivités intéressées peuvent être consultés ; la création ou la réorganisation se fait par la loi.",
    concerns: "toute collectivité territoriale",
  },
  "fr-local-experimentation": {
    name: "Dérogation à titre expérimental aux lois par une collectivité",
    whoMaySign:
      "Les collectivités territoriales ou leurs groupements, lorsque la loi ou le règlement l'a prévu",
    cannotChange:
      "Pas lorsque sont en cause les conditions essentielles d'exercice d'une liberté publique ou d'un droit constitutionnellement garanti.",
    outcome:
      "La collectivité peut déroger, à titre expérimental et pour un objet et une durée limités, aux dispositions législatives ou réglementaires qui régissent l'exercice de ses compétences.",
    concerns: "toute collectivité territoriale",
  },
  "fr-local-overseas-status-change": {
    name: "Collectivité d'outre-mer passant du statut de l'art. 73 à celui de l'art. 74, ou l'inverse",
    whoMaySign:
      "Consultation décidée par le Président de la République sur proposition du Gouvernement ou sur proposition conjointe des deux assemblées",
    alsoRequired: [
      "le changement est décidé par une loi organique après le consentement des électeurs",
    ],
    outcome:
      "Aucun passage de l'un vers l'autre des régimes ne peut intervenir sans que le consentement des électeurs de la collectivité ou de la partie de collectivité intéressée ait été préalablement recueilli.",
    concerns:
      "Guadeloupe, Guyane, Martinique, La Réunion, Mayotte, Saint-Barthélemy, Saint-Martin, Saint-Pierre-et-Miquelon, Wallis-et-Futuna, Polynésie française",
  },
  "fr-local-overseas-single-assembly": {
    name: "Département et région d'outre-mer fusionnant en une collectivité ou une assemblée unique",
    whoMaySign:
      "Consultation dans les formes de l'art. 72-4, al. 2 (Président de la République, sur proposition du Gouvernement ou des deux assemblées)",
    outcome:
      "La création par la loi d'une collectivité se substituant à un département et une région, ou l'institution d'une assemblée délibérante unique pour les deux, requiert le consentement des électeurs qui y sont inscrits.",
    concerns: "départements et régions d'outre-mer (art. 73)",
  },
  "fr-local-overseas-own-rules": {
    name: "Région ou département d'outre-mer habilité à fixer ses propres règles",
    whoMaySign:
      "La collectivité intéressée le demande ; l'habilitation est donnée par la loi ou le règlement",
    cannotChange:
      "La nationalité, les droits civiques, les garanties des libertés publiques, l'état et la capacité des personnes, l'organisation de la justice, le droit pénal, la procédure pénale, la politique étrangère, la défense, la sécurité et l'ordre publics, la monnaie, le crédit et les changes, ainsi que le droit électoral.",
    outcome:
      "La collectivité peut adapter les lois, ou fixer elle-même les règles dans un nombre limité de matières.",
    concerns: "départements et régions d'outre-mer (art. 73), sauf La Réunion pour l'al. 3",
  },
  "fr-local-corsica-proposals": {
    name: "L'Assemblée de Corse propose des modifications des lois et règlements",
    whoMaySign:
      "L'Assemblée de Corse, de sa propre initiative, à la demande du conseil exécutif ou du Premier ministre",
    alsoRequired: [
      "statut de la Corse : depuis le 1er janvier 2018, la Collectivité de Corse est une collectivité à statut particulier au sens de l'art. 72 de la Constitution, en lieu et place de l'ancienne collectivité territoriale de Corse et des deux départements (CGCT L4421-1)",
      "la Collectivité peut aussi demander, par délibération motivée, à être habilitée par le législateur à fixer des règles adaptées aux spécificités de l'île (L4422-16 II)",
      "un projet de loi constitutionnelle « pour une Corse autonome au sein de la République » (nouvel art. 72-5) a été adopté par l'Assemblée nationale en première lecture le 23 juin 2026, rejeté par le Sénat en première lecture (26 octobre 2026), et déposé en deuxième lecture à l'Assemblée le 28 octobre 2026 (n° 3423), renvoyé à la commission des lois — voir les exemples",
    ],
    outcome:
      "Les propositions sont adressées au Premier ministre, au représentant de l'État et (pour les propositions législatives) aux présidents de l'Assemblée nationale et du Sénat ; le Premier ministre en accuse réception et un rapport public annuel indique les suites données ; elles sont publiées au Journal officiel (L4422-17).",
    concerns: "Corse",
  },
  "it-bill": {
    name: "Déposer un projet de loi",
    whoMaySign:
      "Le Gouvernement, chaque membre des Chambres, les organes habilités par loi constitutionnelle (dont les Conseils régionaux, art. 121) et le peuple (voir it-popular-bill)",
    outcome: "Le projet est soumis aux Chambres.",
  },
  "it-popular-bill": {
    name: "Proposition de loi populaire (iniziativa popolare)",
    whoMaySign: "citoyens inscrits sur les listes électorales",
    alsoRequired: [
      "un projet rédigé en articles accompagné d'un rapport explicatif",
      "des feuilles de signatures visées au plus six mois avant le dépôt de la proposition (loi 352/1970, art. 49)",
      "déposée auprès du Président de l'une des deux Chambres, qui vérifie les signatures (loi 352/1970, art. 48)",
    ],
    outcome:
      "La Chambre saisie vérifie et compte les signatures ; la proposition est ensuite devant le Parlement.",
  },
  "it-abrogative-referendum": {
    name: "Référendum abrogatif",
    whoMaySign: "électeurs",
    alsoBy: "cinq Conseils régionaux",
    alsoRequired: [
      "signatures déposées à la Cour de cassation dans les trois mois suivant le visa des feuilles (loi 352/1970, art. 28)",
      "demandes déposées chaque année entre le 1er janvier et le 30 septembre (loi 352/1970, art. 32)",
      "recevabilité décidée par la Cour constitutionnelle",
    ],
    cannotChange:
      "Lois fiscales et budgétaires, d'amnistie et de grâce, d'autorisation de ratifier des traités internationaux.",
    outcome:
      "Un référendum est convoqué ; la proposition est approuvée si la majorité des ayants droit a voté et si la majorité des suffrages valablement exprimés est atteinte.",
  },
  "it-petition": {
    name: "Pétition aux Chambres",
    whoMaySign: "Tous les citoyens",
    outcome: "Non précisé dans la Constitution (traité selon le règlement de chaque Chambre).",
  },
  "it-constitution": {
    name: "Réviser la Constitution (et référendum confirmatif)",
    whoMaySign: "électeurs, dans les trois mois suivant la publication",
    alsoBy: "un cinquième des membres d'une Chambre, ou cinq Conseils régionaux",
    alsoRequired: [
      "deux délibérations successives dans chaque Chambre à au moins trois mois d'intervalle, majorité absolue des membres au second vote",
    ],
    outcome:
      "Si un référendum est demandé, la loi n'est promulguée que si elle est approuvée à la majorité des suffrages valables ; pas de référendum si chaque Chambre l'a approuvée aux deux tiers au second vote.",
  },
  "it-local-special-statute": {
    name: "Autonomie à statut spécial (cinq régions)",
    whoMaySign:
      "Statuts adoptés par loi constitutionnelle (voir chaque statut pour qui peut en proposer la modification)",
    outcome:
      "Ces régions disposent de formes et conditions particulières d'autonomie selon leurs statuts spéciaux.",
    concerns:
      "Frioul-Vénétie Julienne, Sardaigne, Sicile, Trentin-Haut-Adige/Südtirol (provinces de Trente et de Bolzano), Vallée d'Aoste/Valle d'Aosta",
  },
  "it-local-differentiated-autonomy": {
    name: "Comment une région ordinaire peut obtenir d'autres formes d'autonomie (autonomie différenciée)",
    whoMaySign:
      "La région concernée prend l'initiative, après avoir entendu les collectivités locales",
    alsoRequired: [
      "une entente (intesa) entre l'État et la région, approuvée par les Chambres à la majorité absolue des membres",
      "uniquement les matières de l'art. 117 al. 3, et de l'al. 2 les lettres l) (organisation des juges de paix), n) et s)",
      "procédure de la loi 86/2024, art. 2 : l'acte d'initiative de la région est transmis au président du Conseil et au ministre des Affaires régionales ; négociation, entente préliminaire approuvée par le Conseil des ministres, avis de la Conferenza unificata (60 jours), orientations parlementaires (90 jours), entente définitive approuvée par la région, puis un projet de loi du gouvernement aux Chambres",
      "l'arrêt 192/2024 de la Cour constitutionnelle a censuré des parties de la loi 86/2024 : les transferts doivent porter sur des fonctions déterminées, non sur des matières entières, et l'initiative régionale doit être justifiée au regard du principe de subsidiarité (notes de Normattiva ; page de l'arrêt https://www.cortecostituzionale.it/scheda-pronuncia/2024/192)",
    ],
    outcome:
      "D'autres formes et conditions particulières d'autonomie peuvent être attribuées à la région par une loi de l'État.",
    concerns: "toute région à statut ordinaire (p. ex. Ligurie, Lombardie, Vénétie)",
  },
  "it-local-regional-statute-referendum": {
    name: "Référendum sur le statut d'une région ordinaire",
    whoMaySign: "électeurs de la Région",
    alsoBy: "un cinquième du Conseil régional",
    signatureBase: "l'ensemble des électeurs de la Région (un cinquantième)",
    alsoRequired: [
      "le statut est adopté par le Conseil régional à la majorité absolue en deux délibérations à au moins deux mois d'intervalle",
    ],
    outcome:
      "Le statut n'est promulgué que s'il est approuvé à la majorité des suffrages valables. Chaque statut règle le droit d'initiative et de référendum sur les lois et actes administratifs régionaux.",
    concerns: "toute région à statut ordinaire",
  },
  "it-local-new-region": {
    name: "Fusionner des régions ou créer une nouvelle région",
    whoMaySign:
      "Des conseils municipaux représentant au moins un tiers des populations concernées le demandent",
    alsoRequired: [
      "la nouvelle région doit compter au moins un million d'habitants",
      "la proposition doit être approuvée par référendum par la majorité des populations concernées",
      "une loi constitutionnelle, après avis des Conseils régionaux",
    ],
    outcome: "La fusion ou la création se fait par loi constitutionnelle.",
    concerns: "toute région",
  },
  "it-local-move-province-commune": {
    name: "Une province ou une commune passe d'une région à une autre",
    whoMaySign: "Les provinces ou communes qui le demandent",
    alsoRequired: [
      "approbation par référendum de la majorité des populations de la ou des provinces et de la ou des communes concernées",
      "une loi de la République, après avis des Conseils régionaux",
    ],
    outcome:
      "La province ou la commune est détachée d'une région et rattachée à une autre par la loi.",
    concerns: "toute province ou commune",
  },
  "it-local-provinces-communes": {
    name: "Nouvelles provinces, nouvelles communes et modification des limites au sein d'une région",
    whoMaySign:
      "Provinces : sur l'initiative des communes ; communes : la région, après avoir entendu les populations concernées",
    outcome:
      "Modifications provinciales par loi de la République ; nouvelles communes et limites communales par loi régionale.",
    concerns: "toute région",
  },
  "it-local-liguria-popular-initiative": {
    name: "Ligurie : initiative populaire pour une loi régionale",
    whoMaySign: "électeurs de la Région",
    alsoBy:
      "au moins dix communes, ou des communes d'au moins 50 000 habitants, une province ou la ville métropolitaine",
    cannotChange:
      "Organisation des organes et offices régionaux, statut des conseillers régionaux, budget, impôts, finances, contraintes paysagères et environnementales, accords internationaux de la Région et mise en œuvre du droit de l'UE (art. 10).",
    outcome:
      "L'Assemblée législative doit statuer définitivement dans l'année qui suit la présentation ; l'initiative ne devient pas caduque à la fin de la législature.",
    concerns: "Ligurie",
  },
  "it-local-liguria-abrogative-referendum": {
    name: "Ligurie : référendum abrogatif régional",
    whoMaySign: "personnes inscrites sur les listes électorales de la dernière élection régionale",
    signatureBase:
      "l'ensemble des inscrits sur les listes électorales de la dernière élection régionale",
    alsoRequired: [
      "recevabilité décidée par l'Ufficio di Presidenza du Conseil régional avant le début de la collecte des signatures, dans les vingt jours (art. 10)",
      "aucune demande dans l'année précédant la fin du mandat de l'Assemblée ni dans les six mois suivant la convocation des élections",
      "pas plus de trois questions par session",
    ],
    cannotChange: "Les matières exclues à l'art. 10 al. 1 et les dispositions statutaires.",
    outcome:
      "Le président de la Junte régionale convoque le référendum ; la proposition est approuvée si la majorité des ayants droit a voté et si la majorité des suffrages valables est atteinte ; en cas de rejet, la même demande ne peut être présentée de nouveau pendant cinq ans.",
    concerns: "Ligurie",
  },
  "it-local-liguria-consultative-referendum": {
    name: "Ligurie : référendum consultatif (obligatoire pour les nouvelles communes et les modifications de limites)",
    whoMaySign:
      "Organisé par l'Assemblée législative à la majorité absolue de ses membres ; les citoyens ne détiennent pas le droit de l'engager",
    outcome:
      "Le référendum doit être convoqué dans les six mois suivant la délibération de l'Assemblée ; les propositions de loi créant de nouvelles communes ou modifiant les limites ou noms communaux sont toujours soumises aux populations concernées.",
    concerns: "Ligurie",
  },
  "it-local-sardinia-popular-initiative": {
    name: "Sardaigne : initiative populaire et référendums régionaux",
    whoMaySign: "électeurs de la Région",
    alsoBy: "un cinquième du Conseil régional",
    signatureBase:
      "l'ensemble des électeurs de la Région (un cinquantième), pour un référendum sur la loi relative à la forme de gouvernement",
    alsoRequired: [
      "l'initiative des lois appartient aussi au peuple sarde (Statut, art. 28)",
      "la loi sur la forme de gouvernement (loi « statutaire ») règle l'initiative populaire et le référendum régional abrogatif, propositif et consultatif",
      "si cette loi a été adoptée aux deux tiers du Conseil, le référendum requiert un trentième des électeurs",
    ],
    outcome:
      "Une loi sur la forme de gouvernement soumise à référendum n'est promulguée que si elle est approuvée à la majorité des suffrages valables.",
    concerns: "Sardaigne",
  },
  "it-local-sardinia-statute-change": {
    name: "Sardaigne : modifier son statut spécial (et ses compétences)",
    whoMaySign: "électeurs",
    alsoBy: "le Conseil régional",
    alsoRequired: [
      "la procédure des lois constitutionnelles de l'art. 138 s'applique",
      "les propositions du gouvernement ou du Parlement sont soumises pour avis au Conseil régional, qui se prononce dans les deux mois ; si cet avis est négatif après une première approbation par une Chambre, le président de la Région peut convoquer un référendum consultatif",
      "les compétences législatives de la Région sont énumérées à l'art. 3 (p. ex. collectivités locales, agriculture et forêts, urbanisme, chasse et pêche, tourisme)",
    ],
    cannotChange: "Les modifications approuvées ne sont jamais soumises à référendum national.",
    outcome: "Le statut est modifié par loi constitutionnelle de la République.",
    concerns: "Sardaigne",
  },
  "it-local-trentino-suedtirol-statute-change": {
    name: "Trentin-Haut-Adige/Südtirol : modifier le statut d'autonomie",
    whoMaySign:
      "Aussi le Conseil régional, sur proposition des Conseils des provinces autonomes de Trente et de Bolzano ; les citoyens eux-mêmes ne détiennent pas ce droit",
    alsoRequired: [
      "les projets de modification sont soumis pour entente (intesa) à la majorité absolue du Conseil régional et des Conseils provinciaux sur le texte approuvé en première délibération ; faute d'entente dans les soixante jours, les Chambres peuvent les adopter à la majorité absolue au second vote, sans réduire l'autonomie déjà reconnue (rédaction en vigueur depuis le 23 juin 2026, après la loi constitutionnelle du 18 mai 2026 n. 2)",
    ],
    cannotChange: "Les modifications approuvées ne sont jamais soumises à référendum national.",
    outcome: "Le statut est modifié par loi constitutionnelle.",
    concerns: "Trentin-Haut-Adige/Südtirol (provinces autonomes de Trente et de Bolzano)",
  },
  "it-local-bolzano-trento-provincial-initiative-referendum": {
    name: "Bolzano/Trente : initiative populaire et référendums provinciaux",
    whoMaySign: "électeurs de la Province",
    alsoBy: "un cinquième du Conseil provincial",
    signatureBase: "l'ensemble des électeurs de la Province (un cinquantième)",
    alsoRequired: [
      "la loi provinciale sur la forme de gouvernement règle l'initiative populaire pour les lois provinciales et le référendum provincial abrogatif, propositif et consultatif",
      "si elle a été adoptée aux deux tiers du Conseil provincial, la demande requiert un quinzième des électeurs",
    ],
    outcome:
      "Une loi soumise à référendum n'est promulguée que si elle est approuvée à la majorité des suffrages valables.",
    concerns: "Provinces autonomes de Bolzano/Südtirol et de Trente",
  },
  "at-bill": {
    name: "Déposer une proposition de loi",
    whoMaySign:
      "Les membres du Nationalrat, le Bundesrat ou un tiers de ses membres, le gouvernement fédéral ; les citoyens agissent par un Volksbegehren (voir at-volksbegehren)",
    outcome: "La proposition est transmise au Nationalrat.",
  },
  "at-volksbegehren": {
    name: "Initiative populaire (Volksbegehren)",
    whoMaySign:
      "personnes ayant le droit de vote pour le Nationalrat le dernier jour de la période d'inscription",
    alsoRequired: [
      "ou un sixième des électeurs de chacun de trois Länder",
      "pour l'engager : des déclarations de soutien d'électeurs égales à un pour mille de la population résidente de l'Autriche au dernier recensement (VoBeG § 3(2))",
      "période d'inscription de normalement huit jours consécutifs (VoBeG § 6(3)) ; les déclarations de soutien données auparavant comptent comme inscriptions (VoBeG § 5(4))",
      "doit porter sur une matière à régler par une loi fédérale ; peut prendre la forme d'une proposition de loi",
    ],
    outcome:
      "L'autorité électorale fédérale le soumet au Nationalrat ; les Volksbegehren sont prioritaires à l'ordre du jour, l'examen en commission doit commencer dans le mois suivant le renvoi et un rapport est dû quatre mois plus tard (GOG-NR § 24).",
  },
  "at-volksabstimmung": {
    name: "Référendum sur une loi votée par le Nationalrat (Volksabstimmung)",
    whoMaySign:
      "Le Nationalrat par résolution, ou la majorité de ses membres ; les citoyens ne détiennent pas le droit de le provoquer",
    outcome: "La majorité absolue des suffrages valables décide (art. 45).",
  },
  "at-constitution": {
    name: "Réviser la Constitution fédérale",
    whoMaySign:
      "Le Nationalrat (deux tiers, la moitié des membres étant présents) ; les citoyens eux-mêmes ne détiennent pas ce droit (un Volksbegehren peut le proposer)",
    alsoRequired: [
      "le Bundesrat doit consentir aux deux tiers lorsque la compétence législative ou exécutive des Länder est restreinte",
      "une révision totale est toujours soumise au référendum de l'ensemble du peuple fédéral ; une révision partielle seulement si un tiers des membres du Nationalrat ou du Bundesrat le demande",
    ],
    outcome: "Adoptée comme loi constitutionnelle, après tout référendum requis.",
  },
  "at-volksbefragung": {
    name: "Consultation populaire (Volksbefragung)",
    whoMaySign:
      "Le Nationalrat, sur motion de ses membres ou du gouvernement fédéral après examen par la commission principale ; les citoyens ne détiennent pas le droit de la provoquer",
    cannotChange:
      "Les élections et les affaires relevant de la décision d'un tribunal ou d'une autorité administrative.",
    outcome:
      "L'autorité électorale fédérale transmet le résultat au Nationalrat et au gouvernement fédéral.",
  },
  "at-buergerinitiative": {
    name: "Initiative citoyenne parlementaire (Bürgerinitiative) et pétition",
    whoMaySign:
      "citoyens autrichiens de 16 ans ou plus (le premier signataire inscrit sur la liste électorale)",
    alsoBy: "un membre du Nationalrat, sous forme de pétition",
    alsoRequired: [
      "doit être présentée par écrit et porter sur une matière fédérale en législation ou en exécution",
    ],
    outcome: "Le président la renvoie à la commission des pétitions et des initiatives citoyennes.",
  },
  "at-individualantrag": {
    name: "Recours individuel devant la Cour constitutionnelle contre une loi",
    whoMaySign:
      "Une personne qui affirme être directement lésée dans ses droits par l'inconstitutionnalité, lorsque la loi a pris effet pour elle sans décision judiciaire ni décision administrative ; aussi une partie à une affaire de première instance en appel",
    outcome: "Le Verfassungsgerichtshof statue sur l'inconstitutionnalité de la loi.",
  },
  "at-local-land-powers": {
    name: "Les compétences qui restent aux Länder, et la constitution propre d'un Land",
    whoMaySign:
      "Le Landtag (une loi constitutionnelle de Land requiert les deux tiers des suffrages exprimés au Tyrol, Tiroler Landesordnung art. 38(2))",
    cannotChange:
      "Une constitution de Land ne peut être modifiée que dans la mesure où la Constitution fédérale n'est pas affectée (art. 99).",
    outcome:
      "Les matières non expressément attribuées à la Fédération relèvent de la sphère propre des Länder ; chaque Land peut modifier sa constitution par loi constitutionnelle de Land.",
    concerns: "tout Land",
  },
  "at-local-boundary-change": {
    name: "Modifier les limites entre Länder",
    whoMaySign: "La Fédération et les Länder concernés, par des lois concordantes",
    alsoRequired: [
      "la décision du Nationalrat requiert la présence de la moitié des membres et les deux tiers des suffrages exprimés, sauf pour les rectifications de limites",
      "les traités modifiant la frontière fédérale requièrent le consentement des Länder concernés",
    ],
    outcome: "La limite change dès que les lois fédérale et de Land concordantes sont en vigueur.",
    concerns: "tout Land",
  },
  "at-local-tirol-volksbegehren": {
    name: "Tyrol : initiative populaire du Land (Volksbegehren)",
    whoMaySign: "personnes ayant le droit de vote pour le Landtag",
    alsoBy: "au moins 40 communes, ou la ville d'Innsbruck, par délibération du conseil municipal",
    alsoRequired: [
      "peut être un projet de loi ou une simple proposition ; doit être motivée",
      "procédure réglée par la loi du Land (délai non indiqué dans la Landesordnung)",
    ],
    outcome:
      "Le gouvernement du Land doit la soumettre sans délai au Landtag ; si une loi fondée sur elle a été rejetée en Volksabstimmung, la même question ne peut être soulevée de nouveau pendant cinq ans.",
    concerns: "Tyrol",
  },
  "at-local-tirol-volksabstimmung": {
    name: "Tyrol : référendum sur une loi votée par le Landtag",
    whoMaySign: "personnes ayant le droit de vote pour le Landtag",
    alsoBy: "le Landtag, ou au moins 40 communes par délibération du conseil municipal",
    cannotChange:
      "Les lois destinées à prévenir un dommage manifeste et irréparable, les lois nécessaires à la mise en œuvre d'actes de l'UE, de traités ou de règles fédérales, et les lois dues dans un délai fixé par la Cour constitutionnelle.",
    outcome:
      "La loi est rejetée si plus de 50 % des ayants droit ont participé et que la majorité des suffrages valables lui est contraire ; une loi rejetée ne peut être promulguée.",
    concerns: "Tyrol",
  },
  "at-local-tirol-volksbefragung": {
    name: "Tyrol : consultation populaire (Volksbefragung), dans tout le Land ou une partie",
    whoMaySign: "personnes ayant le droit de vote pour le Landtag",
    alsoBy:
      "le Landtag, ou au moins 40 communes ; pour une partie du Land, 25 % de ses électeurs y ayant leur résidence principale, ou ses communes",
    alsoRequired: [
      "pour une consultation dans une partie du Land (au moins une commune) : 25 pour cent des électeurs du Landtag ayant leur résidence principale dans cette partie",
    ],
    cannotChange:
      "Les affaires relevant de la sphère propre d'une commune et les affaires concernant des personnes déterminées.",
    outcome: "Le gouvernement du Land doit organiser la consultation.",
    concerns: "Tyrol",
  },
  "gb-bill": {
    name: "Déposer un projet de loi (y compris les Private Members' Bills)",
    whoMaySign:
      "Les ministres (projets du gouvernement) ; les députés et pairs qui ne sont pas ministres (Private Members' Bills) : 20 députés tirés au sort, tout député selon la Ten Minute Rule, tout député par présentation (Standing Order No. 57). Les citoyens eux-mêmes ne détiennent pas ce droit.",
    outcome:
      "Comme les projets du gouvernement, les PMBs doivent passer par les deux chambres du Parlement pour devenir loi ; les textes tirés au sort ont la priorité lors des séances du vendredi réservées aux PMBs.",
  },
  "gb-e-petition": {
    name: "Pétition en ligne au gouvernement et au Parlement britanniques",
    whoMaySign:
      "citoyens britanniques et résidents du Royaume-Uni (création et signature) ; cinq soutiens nécessaires avant la vérification de la pétition",
    alsoRequired: [
      "Doit demander une action claire du gouvernement ou du Parlement britannique sur un sujet relevant de leur responsabilité",
      "Doit respecter les règles des pétitions",
      "5 soutiens avant publication",
    ],
    outcome:
      "10 000 signatures : une réponse du gouvernement britannique. 100 000 signatures : examinée pour un débat par la commission des pétitions et généralement débattue (un débat général, pas un vote sur la demande).",
  },
  "gb-recall": {
    name: "Pétition de révocation contre un député",
    whoMaySign:
      "personnes inscrites sur le registre des électeurs parlementaires de la circonscription (âgées de 18 ans ou plus le dernier jour de la période de signature)",
    signatureBase:
      "l'ensemble des électeurs inscrits ayant le droit de signer dans la circonscription",
    alsoRequired: [
      "Ne s'ouvre qu'après qu'une condition de révocation est remplie : une peine privative de liberté après condamnation, une suspension par les Communes d'au moins 10 jours de séance / 14 jours à la suite d'un rapport du Committee on Standards, ou une condamnation pour fausses demandes d'indemnités ; le Speaker en donne avis",
    ],
    outcome:
      "Si au moins 10 % signent valablement, le député perd son siège et une élection partielle a lieu (il peut s'y présenter).",
  },
  "gb-local-scotland-referendum-lock": {
    name: "Parlement et gouvernement écossais : abolition seulement après un référendum en Écosse",
    whoMaySign: "Le peuple écossais votant par référendum",
    outcome:
      "Le Parlement écossais et le gouvernement écossais ne peuvent être abolis que sur la base d'une décision du peuple écossais votant par référendum.",
    concerns: "Écosse",
  },
  "gb-local-scotland-s30-order": {
    name: "Modifier ce qui est réservé au détriment du Parlement écossais (section 30 order)",
    whoMaySign:
      "Sa Majesté par Order in Council (la Schedule 5 définit les matières réservées). Les citoyens eux-mêmes ne détiennent pas ce droit.",
    outcome:
      "Les Schedules 4 et 5 (textes protégés et matières réservées) peuvent être modifiées, ce qui change ce sur quoi le Parlement écossais peut légiférer ; un Act du Parlement écossais ne cesse pas de produire effet du seul fait qu'une modification ultérieure retire la matière de sa compétence.",
    concerns: "Écosse",
  },
  "gb-local-scotland-petition": {
    name: "Pétition au Parlement écossais",
    whoMaySign:
      "Toute personne ou organisation (sans condition d'âge ni de résidence) ; les MSP ne peuvent pas en déposer mais peuvent les soutenir",
    alsoRequired: [
      "Doit porter sur une matière dévolue intéressant tout le pays",
      "Le pétitionnaire doit d'abord contacter au moins 1 MSP ou le gouvernement écossais",
      "Mentions prévues par la règle 15.4.2 des Standing Orders",
    ],
    outcome:
      "Examinée par le Public Petitions Committee qu'elle recueille ou non des signatures ; la commission peut entendre des témoins, la renvoyer à une autre commission, recommander des actions au gouvernement écossais, demander un débat en séance plénière ou la clore.",
    concerns: "Écosse",
  },
  "gb-local-wales-referendum-lock": {
    name: "Senedd et gouvernement gallois : abolition seulement après un référendum au pays de Galles",
    whoMaySign: "Le peuple gallois votant par référendum",
    outcome:
      "Le Senedd et le gouvernement gallois ne peuvent être abolis que sur la base d'une décision du peuple gallois votant par référendum.",
    concerns: "Pays de Galles",
  },
  "gb-local-wales-petition": {
    name: "Pétition au Senedd",
    whoMaySign:
      "toute personne, une seule fois (une personne ou organisation ayant une adresse au pays de Galles la crée, avec 2 soutiens)",
    alsoRequired: [
      "Doit demander une action précise du Senedd ou du gouvernement gallois sur un sujet relevant de leur responsabilité",
    ],
    outcome:
      "Plus de 250 signatures : examinée par la commission des pétitions. Plus de 10 000 : la commission envisagera de demander un débat dans l'hémicycle du Senedd.",
    concerns: "Pays de Galles",
  },
  "gb-local-ni-poll": {
    name: "Consultation sur le statut de l'Irlande du Nord (Northern Ireland Act 1998, s. 1 et Sch. 1)",
    whoMaySign:
      "Les personnes ayant le droit de vote désignées par l'ordonnance du Secretary of State ; la consultation est ordonnée par le Secretary of State",
    alsoRequired: ["Pas moins de sept ans après une précédente consultation au titre du Schedule"],
    outcome:
      "L'Irlande du Nord reste partie du Royaume-Uni et ne cesse pas de l'être sans le consentement d'une majorité des votants à une telle consultation ; si la majorité souhaite faire partie d'une Irlande unie, le Secretary of State soumet au Parlement des propositions convenues entre les deux gouvernements.",
    concerns: "Irlande du Nord",
  },
  "gb-local-england-combined-authority": {
    name: "Proposition d'origine locale pour une combined authority (dévolution anglaise)",
    whoMaySign:
      "La ou les collectivités locales qui préparent la proposition (constituent councils), après consultation des organismes concernés ; ou une proposition à laquelle les constituent councils ont consenti sur le principe. Les habitants eux-mêmes ne détiennent pas ce droit.",
    alsoRequired: [
      "Le Secretary of State estime le critère légal rempli : approprié au regard de la nécessité d'assurer une administration locale efficace et commode dans les domaines de compétence",
      "Obligation de consultation",
    ],
    outcome:
      "Le Secretary of State peut, par ordonnance, créer une combined authority mettant en œuvre la proposition, avec ou sans modifications.",
    concerns: "toute zone d'Angleterre",
  },
  "gb-local-england-mayor-request": {
    name: "Demandes des maires de modifier la loi (dévolution anglaise)",
    whoMaySign:
      "Un ou plusieurs maires d'established mayoral strategic authorities (EMSA). Les habitants eux-mêmes ne détiennent pas ce droit.",
    outcome:
      "Le Secretary of State doit, dans les six mois, décider de la réponse et notifier au(x) maire(s) la décision et ses motifs.",
    concerns: "established mayoral strategic authorities en Angleterre",
  },
  "es-bill": {
    name: "Initiative législative",
    whoMaySign:
      "Le Gouvernement, le Congrès et le Sénat ; les Assemblées des Communautés autonomes peuvent demander au Gouvernement d'adopter un projet de loi ou transmettre une proposition au Bureau du Congrès. (Citoyens : voir l'initiative populaire.)",
    outcome: "Le texte est examiné selon la Constitution et les règlements des Chambres.",
  },
  "es-popular-initiative": {
    name: "Initiative législative populaire (iniciativa legislativa popular)",
    whoMaySign: "citoyens espagnols majeurs inscrits au recensement électoral (Censo Electoral)",
    alsoRequired: [
      "une commission promotrice (Comisión Promotora) dépose le texte",
      "Admission par le Bureau du Congrès (15 jours) avant la collecte",
      "Délai prorogeable de 3 mois en cas de force majeure",
      "Les signatures peuvent aussi être recueillies par voie électronique",
    ],
    cannotChange:
      "Les matières relevant de la loi organique, la fiscalité, les affaires internationales, le droit de grâce et les matières des art. 131 et 134.1 de la Constitution (planification économique ; budget de l'État)",
    outcome:
      "Une fois les signatures certifiées, le Bureau ordonne la publication et la proposition doit être inscrite à l'ordre du jour de la séance plénière dans les six mois pour sa prise en considération (toma en consideración) ; une personne désignée par la commission promotrice est entendue en premier en commission. Le refus d'admission peut être contesté par recours d'amparo devant le Tribunal constitutionnel. L'initiative ne devient pas caduque à la dissolution des Chambres.",
  },
  "es-consultative-referendum": {
    name: "Référendum consultatif",
    whoMaySign:
      "Convoqué par le Roi sur proposition du président du Gouvernement, préalablement autorisé par le Congrès. Les citoyens ne détiennent pas le droit de le demander eux-mêmes.",
    outcome:
      "Les décisions politiques d'une importance particulière sont soumises à tous les citoyens par référendum consultatif.",
  },
  "es-constitution": {
    name: "Révision de la Constitution (procédure ordinaire)",
    whoMaySign:
      "Initiative selon l'art. 87.1-2 (Gouvernement, Congrès, Sénat, Assemblées des Communautés autonomes) ; l'initiative populaire (art. 87.3) ne fait pas partie des voies prévues. Les citoyens eux-mêmes ne détiennent pas ce droit.",
    outcome:
      "Trois cinquièmes de chaque Chambre (ou, à défaut, majorité absolue du Sénat et deux tiers du Congrès) ; puis un référendum de ratification si un dixième des membres de l'une des Chambres le demande dans les quinze jours.",
  },
  "es-constitution-total": {
    name: "Révision totale ou d'une partie essentielle de la Constitution",
    whoMaySign:
      "Initiative selon l'art. 166 ; approbation par les deux Chambres, dissolution, Chambres nouvellement élues, puis tous les électeurs par référendum obligatoire",
    outcome:
      "Les deux tiers de chaque Chambre approuvent le principe ; les Cortes sont dissoutes ; les nouvelles Chambres ratifient et adoptent le texte aux deux tiers ; il est ensuite soumis à un référendum de ratification.",
  },
  "es-petition": {
    name: "Droit de pétition",
    whoMaySign:
      "Toute personne physique ou morale, quelle que soit sa nationalité, individuellement ou collectivement (Constitution : tous les Espagnols ; les membres des forces armées seulement individuellement)",
    alsoRequired: [
      "Par écrit, en identifiant le pétitionnaire, l'objet et le destinataire ; les pétitions collectives sont signées par chaque pétitionnaire avec nom et prénom",
    ],
    cannotChange:
      "Les demandes pour lesquelles l'ordre juridique prévoit une procédure spécifique différente",
    outcome:
      "Une fois admise, l'autorité doit répondre et notifier la réponse dans les trois mois ; si elle est fondée, elle doit y donner suite, y compris le cas échéant en engageant les procédures d'adoption d'une disposition générale.",
  },
  "es-unconstitutionality-appeal": {
    name: "Recours d'inconstitutionnalité contre une loi",
    whoMaySign: "membres du Congrès (ou 50 sénateurs)",
    alsoBy:
      "le président du Gouvernement, le Défenseur du peuple (Defensor del Pueblo), et l'organe exécutif d'une Communauté autonome et, le cas échéant, son Assemblée",
    alsoRequired: [
      "les particuliers peuvent former un recours d'amparo pour leurs propres droits, non ce recours",
    ],
    outcome:
      "Le Tribunal constitutionnel statue ; une déclaration d'inconstitutionnalité affecte la loi (art. 161.1.a).",
  },
  "es-local-autonomy-access-143": {
    name: "Accès à l'autonomie comme Communauté autonome (voie ordinaire)",
    whoMaySign:
      "Toutes les Diputaciones provinciales concernées (ou l'organe interinsulaire) et les deux tiers des communes dont la population représente au moins la majorité de l'électorat de chaque province ou île",
    alsoRequired: ["En cas d'échec, ne peut être renouvelé qu'après cinq ans"],
    outcome:
      "Le territoire peut accéder à l'autonomie et se constituer en Communauté autonome selon le titre VIII et son Statut.",
    concerns:
      "tout groupe de provinces, territoire insulaire ou province à identité régionale historique",
  },
  "es-local-autonomy-access-151": {
    name: "Accès à la pleine autonomie avec référendums (voie de l'art. 151)",
    whoMaySign:
      "Les Diputaciones provinciales (ou organes interinsulaires) et les trois quarts des communes de chaque province (majorité de chaque électorat), ratifié par les électeurs de chaque province",
    alsoRequired: [
      "Initiative ratifiée par référendum à la majorité absolue des électeurs de chaque province",
      "Projet de Statut approuvé par un nouveau référendum dans chaque province",
    ],
    outcome:
      "Une Assemblée des députés et sénateurs du territoire rédige le Statut, en accord avec la commission constitutionnelle du Congrès ; il est soumis à référendum dans les provinces puis à un vote de ratification des deux Chambres ; le Roi le sanctionne et le promulgue comme loi.",
    concerns: "tout groupe de provinces",
  },
  "es-local-statute-reform": {
    name: "Réforme d'un Statut d'autonomie (règle générale)",
    whoMaySign: "Comme le prévoit chaque Statut",
    outcome:
      "La réforme suit la procédure propre au Statut et requiert dans tous les cas l'approbation des Cortes Generales par une loi organique.",
    concerns: "toute Communauté autonome",
  },
  "es-local-catalonia-statute-reform": {
    name: "Réforme du Statut d'autonomie de la Catalogne (y compris propositions des citoyens et des communes)",
    whoMaySign:
      "citoyens de Catalogne ayant le droit de vote, demandant au Parlement d'exercer l'initiative",
    alsoBy:
      "un cinquième des députés du Parlement de Catalogne, le Gouvernement de la Generalitat, ou 20 % des assemblées plénières municipales représentant 20 % de la population (et, pour les titres autres que I et II, les Cortes Generales)",
    alsoRequired: [
      "Deux tiers des membres du Parlement de Catalogne",
      "Ratification/approbation par les Cortes Generales par une loi organique",
      "Référendum positif des électeurs de Catalogne (pour les titres autres que I et II, convoqué dans un délai de six mois au plus)",
    ],
    outcome:
      "Titres I et II : deux tiers du Parlement, consultation des Cortes Generales, ratification par loi organique et référendum ; si les Cortes se déclarent concernées dans les 30 jours, la procédure de l'art. 223 s'applique. Une proposition rejetée ne peut être débattue de nouveau pendant un an.",
    concerns: "Catalogne",
  },
  "es-local-municipal-initiative": {
    name: "Initiative populaire municipale",
    whoMaySign: "habitants (vecinos) ayant le droit de vote aux élections municipales",
    signatureBase:
      "l'ensemble des habitants de la commune (20 % jusqu'à 5 000 habitants ; 15 % de 5 001 à 20 000 ; 10 % à partir de 20 001)",
    alsoRequired: [
      "Rapport de légalité du secrétaire municipal (et du contrôleur lorsque les finances sont concernées)",
      "Sans préjudice de la législation régionale",
    ],
    outcome:
      "L'initiative doit être débattue et votée en séance plénière municipale ; elle peut comporter une proposition de consultation populaire locale traitée selon l'art. 71.",
    concerns: "toute commune",
  },
  "es-local-popular-consultation": {
    name: "Consultation populaire locale (consulta popular)",
    whoMaySign:
      "Le maire, après accord du conseil plénier à la majorité absolue et autorisation du gouvernement national",
    cannotChange: "Les finances locales (Hacienda local)",
    outcome:
      "Les affaires de la compétence propre de la commune et de caractère local d'une importance particulière sont soumises à consultation populaire.",
    concerns: "toute commune",
  },
  "dk-bill": {
    name: "Initiative législative",
    whoMaySign:
      "Chaque membre du Folketing ; le Roi (le gouvernement) peut faire déposer des projets de loi. Les citoyens eux-mêmes ne détiennent pas ce droit (voir la proposition citoyenne).",
    outcome:
      "Un projet ne peut être adopté définitivement avant trois lectures au Folketing ; les projets non adoptés définitivement deviennent caducs lors d'une nouvelle élection ou à la fin de l'année parlementaire.",
  },
  "dk-citizens-proposal": {
    name: "Proposition citoyenne (borgerforslag)",
    whoMaySign:
      "personnes ayant le droit de vote aux élections du Folketing (identifiées avec MitID)",
    alsoRequired: [
      "3 à 10 coauteurs ayant le droit de vote doivent confirmer dans les 14 jours",
      "Une proposition dont la compatibilité avec la Constitution est incertaine est assortie d'une mention et ne peut être déposée même avec 50 000 soutiens",
    ],
    outcome:
      "Avec 50 000 soutiens en 180 jours, elle peut être déposée comme proposition de résolution (beslutningsforslag) et est examinée et, le plus souvent, mise aux voix ; elle n'est pas déposée automatiquement : un parti du Folketing doit la déposer, car seuls les membres et les ministres peuvent déposer des propositions. Le Folketing peut au lieu de cela clore l'examen par un rapport de commission (beretning).",
  },
  "dk-minority-referendum": {
    name: "Référendum sur une loi adoptée, demandé par un tiers du Folketing",
    whoMaySign:
      "Un tiers des membres du Folketing, par écrit, dans les trois jours ouvrables suivant l'adoption définitive",
    cannotChange:
      "Les lois de finances et de crédits, les emprunts d'État, les lois sur le personnel, les traitements et les pensions, la naturalisation, l'expropriation, les impôts directs et indirects, les lois d'exécution d'obligations conventionnelles existantes et les lois relevant des §§ 8-11 et du § 19 (sauf disposition d'une loi spéciale) ; les révisions constitutionnelles suivent le § 88",
    outcome:
      "Sauf retrait du projet par le Folketing dans les cinq jours ouvrables, un référendum a lieu 12 à 18 jours ouvrables après la promulgation ; le projet tombe si une majorité des votants, et au moins 30 pour cent de l'ensemble des électeurs, votent contre.",
  },
  "dk-constitution": {
    name: "Révision de la Constitution",
    whoMaySign:
      "Le Folketing adopte la proposition et le gouvernement décide d'y donner suite ; après des élections générales, le nouveau Folketing l'adopte sans modification ; puis tous les électeurs du Folketing votent",
    outcome:
      "Adoptée si une majorité des votants et au moins 40 pour cent de l'ensemble des électeurs votent pour, et si le Roi donne son assentiment.",
  },
  "dk-local-greenland-takeover": {
    name: "Le Groenland reprend des domaines de compétence",
    whoMaySign:
      "L'autonomie du Groenland (Inatsisartut / Naalakkersuisut) ; pour les domaines hors de l'annexe, par accord entre Naalakkersuisut et le gouvernement danois",
    outcome:
      "Les domaines de la liste I passent à l'autonomie aux dates qu'elle fixe ; ceux de la liste II aux dates qu'elle fixe après négociation avec les autorités du Royaume ; l'autonomie détient alors le pouvoir législatif et exécutif dans les domaines repris et les finance.",
    concerns: "Groenland",
  },
  "dk-local-greenland-art21": {
    name: "Décision sur l'indépendance du Groenland (loi sur l'autonomie, § 21)",
    whoMaySign:
      "Le peuple groenlandais ; un accord entre Naalakkersuisut et le gouvernement danois avec le consentement d'Inatsisartut, approuvé par référendum au Groenland et avec le consentement du Folketing",
    outcome:
      "Des négociations s'ouvrent entre le gouvernement et Naalakkersuisut ; un accord requiert le consentement d'Inatsisartut, l'approbation par référendum au Groenland et le consentement du Folketing.",
    concerns: "Groenland",
  },
  "dk-local-faroe-home-rule": {
    name: "Autonomie des îles Féroé : reprise des affaires propres aux Féroé (loi de 1948)",
    whoMaySign: "L'autonomie féroïenne (le Løgting et le Landsstyre)",
    outcome:
      "Les affaires de la liste A peuvent passer à l'autonomie immédiatement ou plus tard, à sa décision, avec les dépenses correspondantes ; celles de la liste B sont réglées par négociation.",
    concerns: "Îles Féroé",
  },
  "dk-local-faroe-takeover": {
    name: "Les autorités féroïennes reprennent des affaires et domaines (loi sur la reprise de 2005)",
    whoMaySign: "Les autorités féroïennes",
    cannotChange:
      "La constitution, la nationalité, la Cour suprême, la politique étrangère, de sécurité et de défense, la monnaie et la politique monétaire",
    outcome:
      "Les affaires et domaines passent aux autorités féroïennes aux dates qu'elles fixent (liste I : après négociation avec les autorités danoises) ; elles détiennent alors le pouvoir législatif et exécutif dans ces domaines et en reprennent les dépenses.",
    concerns: "Îles Féroé",
  },
  "fi-bill": {
    name: "Dépôt de projets et propositions de loi",
    whoMaySign:
      "Le gouvernement (projets du gouvernement) et les députés (propositions de loi) ; les citoyens par l'initiative citoyenne (art. 53)",
    outcome: "Préparé en commission avant l'examen final en séance plénière (art. 40).",
  },
  "fi-citizens-initiative": {
    name: "Initiative citoyenne au Parlement",
    whoMaySign: "citoyens finlandais ayant le droit de vote",
    alsoRequired: [
      "lancée par au moins cinq de ces citoyens (les responsables)",
      "Contient une proposition de loi ou une proposition d'engager l'élaboration d'une loi, motivée ; un seul objet",
      "Signatures vérifiées par l'Agence des services numériques et des données de population",
      "Présentée au Parlement dans l'année suivant la décision de l'Agence, sinon elle devient caduque",
    ],
    outcome:
      "Le Parlement examine l'initiative (la Constitution donne le droit de la présenter ; le Parlement décide).",
  },
  "fi-consultative-referendum": {
    name: "Référendum consultatif",
    whoMaySign:
      "Décidé par le Parlement par l'adoption d'une loi. Les citoyens ne détiennent pas le droit de le demander eux-mêmes.",
    outcome: "La loi fixe la date du référendum et les options ; le référendum est consultatif.",
  },
  "fi-constitution": {
    name: "Révision de la Constitution",
    whoMaySign: "Comme pour les projets de loi (gouvernement, députés)",
    outcome:
      "Laissée en suspens jusqu'après les prochaines élections législatives, puis adoptée aux deux tiers ; ou déclarée urgente aux cinq sixièmes et adoptée aux deux tiers. Aucun référendum n'est prévu.",
  },
  "fi-local-aland-autonomy-amendment": {
    name: "Modifier la loi sur l'autonomie d'Åland",
    whoMaySign:
      "Le Parlement finlandais et le Parlement d'Åland (Lagting), par des décisions concordantes",
    alsoRequired: [
      "Parlement finlandais : la procédure de révision de la Constitution",
      "Parlement d'Åland : au moins deux tiers des suffrages exprimés",
    ],
    outcome:
      "La loi sur l'autonomie n'est modifiée, abrogée ou dérogée qu'avec le consentement des deux parlements.",
    concerns: "Åland",
  },
  "fi-local-aland-delegation": {
    name: "Délégation d'autres compétences législatives à Åland",
    whoMaySign: "Le Parlement finlandais par une loi, avec le consentement du Parlement d'Åland",
    outcome:
      "La compétence législative sur les matières énumérées à l'art. 29(1) (registres de population ; registres du commerce, des associations et de la navigation ; certaines pensions et assurances sociales ; le reste de la législation sur l'alcool ; banque et crédit ; contrats de travail) peut être déléguée à Åland en tout ou en partie.",
    concerns: "Åland",
  },
  "fi-local-aland-initiative": {
    name: "Initiative du Parlement d'Åland sur la législation de l'État",
    whoMaySign: "Le Parlement d'Åland ; le gouvernement d'Åland pour les décrets et règlements",
    outcome: "Le gouvernement finlandais présente l'initiative à l'examen du Parlement finlandais.",
    concerns: "Åland",
  },
  "fi-local-municipal-initiative": {
    name: "Droit d'initiative municipal",
    whoMaySign:
      "Les habitants de la commune, les personnes morales et fondations qui y exercent une activité, les propriétaires ou détenteurs de biens immobiliers qui y sont situés ; les usagers d'un service pour ce service",
    outcome:
      "Les suites données sont notifiées aux auteurs de l'initiative ; le conseil est informé au moins une fois par an de toutes les initiatives et des suites données.",
    concerns: "toute commune",
  },
  "fi-local-referendum-initiative": {
    name: "Initiative de référendum municipal",
    whoMaySign: "habitants de la commune âgés d'au moins 15 ans",
    signatureBase: "l'ensemble des habitants de la commune âgés d'au moins 15 ans",
    outcome:
      "Le conseil municipal décide sans délai s'il organise le référendum ; les référendums municipaux sont non contraignants et indicatifs.",
    concerns: "toute commune",
  },
  "se-bill": {
    name: "Droit de déposer des propositions au Riksdag",
    whoMaySign:
      "Le gouvernement et chaque membre du Riksdag. Les citoyens eux-mêmes ne détiennent pas ce droit.",
    outcome: "Les propositions sont traitées selon la loi sur le Riksdag.",
  },
  "se-consultative-referendum": {
    name: "Référendum consultatif national",
    whoMaySign:
      "Le Riksdag, par une loi. Les citoyens ne détiennent pas le droit de le demander eux-mêmes.",
    outcome:
      "Les dispositions relatives à l'organisation d'un référendum consultatif dans tout le pays sont adoptées par la loi (le « chap. 8 art. 4 » cité dans la demande correspond au chap. 8 art. 2 point 5 du texte en vigueur).",
  },
  "se-constitution": {
    name: "Adoption d'une loi fondamentale",
    whoMaySign: "Comme pour les propositions (gouvernement, membres)",
    outcome:
      "Deux décisions de même teneur séparées par des élections générales (au moins neuf mois entre le premier dépôt et l'élection, sauf dérogation accordée par la commission de la Constitution aux cinq sixièmes).",
  },
  "se-constitution-referendum": {
    name: "Référendum contraignant sur une proposition de loi fondamentale en suspens",
    whoMaySign:
      "Une motion d'au moins un dixième des membres, soutenue par au moins un tiers des membres, dans les quinze jours",
    outcome:
      "Organisé en même temps que les élections générales ; la proposition est rejetée si une majorité vote contre et que les votes contre dépassent la moitié des suffrages valables à l'élection ; sinon, le Riksdag la reprend pour examen final.",
  },
  "se-local-citizens-proposal": {
    name: "Proposition citoyenne au conseil municipal ou régional (medborgarförslag)",
    whoMaySign:
      "Toute personne inscrite comme résidente dans la commune (ou une commune de la région), et les citoyens de l'UE au titre du chap. 1 § 5, lorsque le conseil a décidé de l'autoriser",
    alsoRequired: [
      "Le conseil (fullmäktige) doit avoir décidé d'autoriser les propositions citoyennes ; son règlement intérieur en régit le traitement",
    ],
    outcome: "La question est inscrite au conseil (fullmäktige).",
    concerns: "toute commune ou région",
  },
  "se-local-referendum-initiative": {
    name: "Initiative populaire pour un référendum consultatif municipal ou régional (folkinitiativ)",
    whoMaySign:
      "membres de la commune ou de la région ayant le droit de vote (loi sur les référendums municipaux 1994:692)",
    signatureBase: "l'ensemble des membres de la commune ou de la région ayant le droit de vote",
    alsoRequired: ["signatures manuscrites avec nom, numéro d'identité personnel et adresse"],
    outcome:
      "Le conseil doit décider d'organiser un référendum si la question relève de sa décision et à moins que les deux tiers au moins des membres présents ne votent contre la proposition.",
    concerns: "toute commune ou région",
  },
  "se-local-boundary-change": {
    name: "Demande de modification des limites communales ou régionales (scission, fusion, transfert)",
    whoMaySign:
      "Une commune ou un membre d'une commune concernée par la modification (pour les régions : une région ou un membre d'une région ; demandes au Kammarkollegiet)",
    outcome:
      "Le gouvernement peut décider la modification s'il est permis de supposer qu'elle apportera un avantage durable ; le Kammarkollegiet décide des modifications mineures ou peut rejeter la demande ; lorsqu'il y a lieu, une enquête particulière sur l'opinion de la population est menée.",
    concerns: "toute commune ou région",
  },
  "no-bill": {
    name: "Proposer un projet de loi",
    whoMaySign:
      "Les membres du Storting, ou le gouvernement par l'intermédiaire d'un membre du Conseil d'État. Les citoyens eux-mêmes ne détiennent pas ce droit.",
    outcome:
      "Deux délibérations à au moins trois jours d'intervalle ; une fois approuvé par le Storting lors de deux séances consécutives, il est transmis au Roi pour sanction royale.",
  },
  "no-constitution": {
    name: "Révision de la Constitution",
    whoMaySign:
      "Une proposition soumise au premier, deuxième ou troisième Storting après une élection (par des membres ; le texte ne nomme pas d'autres auteurs)",
    cannotChange: "Les principes incarnés dans la Constitution et son esprit",
    outcome:
      "Décidée par le premier, deuxième ou troisième Storting après l'élection suivante, avec l'accord des deux tiers ; aucun référendum n'est prévu.",
  },
  "no-local-inhabitant-initiative": {
    name: "Initiative des habitants (innbyggerforslag)",
    whoMaySign: "habitants de la commune ou du comté",
    signatureBase:
      "l'ensemble des habitants (300 signatures dans une commune ou 500 dans un comté suffisent toujours)",
    cannotChange:
      "Une proposition de même contenu qu'une initiative antérieure des habitants, ou qu'une affaire déjà traitée par le conseil, au cours de la même législature",
    outcome:
      "Le conseil municipal ou de comté doit examiner lui-même la proposition au plus tard six mois après son dépôt, et informer ses auteurs des décisions et mesures.",
    concerns: "toute commune ou tout comté",
  },
  "no-local-advisory-referendum": {
    name: "Référendum consultatif municipal ou de comté",
    whoMaySign: "Décidé par le conseil municipal ou le conseil de comté lui-même",
    outcome:
      "Un référendum consultatif est organisé sur des propositions concernant les affaires de la commune ou du comté.",
    concerns: "toute commune ou tout comté",
  },
  "us-local-new-state": {
    name: "Comment un nouvel État peut être formé à partir d’une partie d’un État existant",
    whoMaySign: "la législature de chaque État concerné et le Congrès",
    alsoRequired: [
      "le consentement de la législature de chaque État qui perdrait du territoire",
      "une loi du Congrès admettant le nouvel État",
    ],
    outcome:
      "Avec le consentement de la législature de chaque État concerné et du Congrès, un nouvel État peut être formé et admis dans l’Union.",
    concerns: "toute partie d’un État (p. ex. le nord de la Californie et le sud de l’Oregon)",
  },
};

export const EXAMPLES: Readonly<Record<string, LocalSayText>> = {
  "Tocantins|1988": {
    what: "État du Tocantins créé par démembrement de Goiás, par les dispositions transitoires de la Constitution (installé au plus tôt le 1er janvier 1989)",
  },
  "Roraima and Amapá|1988": {
    place: "Roraima et Amapá",
    what: "Territoires fédéraux de Roraima et d'Amapá transformés en États, en conservant leurs limites ; installés avec les gouverneurs élus en 1990",
  },
  "Pará (proposed Tapajós and Carajás)|2011": {
    place: "Pará (Tapajós et Carajás proposés)",
    what: "Plébiscite au titre de l'art. 18 §3 de la CF sur la création de Tapajós et Carajás : rejeté, Tapajós 66,08 % contre / 33,92 % pour, Carajás 66,6 % contre / 33,4 % pour ; abstention 25,71 %",
  },
  "Tierra del Fuego, Antártida e Islas del Atlántico Sur|1990": {
    what: "Territoire national déclaré province en vertu des art. 13 et 67 inc. 14 (aujourd'hui 75 inc. 15) de la Constitution par la Ley 23.775, sanctionnée le 26 avril 1990 ; une convention devait adopter sa constitution provinciale",
  },
  "Ñuble|2017": {
    what: "La Ley 21.033 a créé la XVI Región de Ñuble (capitale Chillán) avec les provinces de Diguillín, Punilla et Itata ; publiée le 5 sept. 2017, en vigueur un an après sa publication (art. 16)",
  },
  "Corsica|2018": {
    place: "Corse",
    what: "La Collectivité de Corse est devenue, à compter du 1er janvier 2018, une collectivité unique à statut particulier au sens de l'art. 72 de la Constitution, en lieu et place de la collectivité territoriale de Corse et des départements de Corse-du-Sud et de Haute-Corse (Ordonnance n° 2016-1562).",
  },
  "Corsica|2026": {
    place: "Corse",
    what: "Projet de loi constitutionnelle « pour une Corse autonome au sein de la République » (nouvel art. 72-5 : statut d'autonomie, pouvoir de la Corse de fixer des règles dans des matières déterminées par la loi organique, consultation des électeurs de Corse sur le projet de statut). Déposé au Sénat le 30 juillet 2025 (n° 869) ; déposé à l'Assemblée nationale le 27 avril 2026 (n° 2697) ; la commission des lois a rendu obligatoire la consultation des électeurs et exclu les matières régaliennes ; adopté par l'Assemblée en première lecture le 23 juin 2026 (T.A. n° 318 ; scrutin public n° 7454 : 271 pour, 202 contre, 64 abstentions) ; rejeté en première lecture au Sénat (le dossier indique « Texte rejeté », 26 octobre 2026) ; déposé en deuxième lecture à l'Assemblée le 28 octobre 2026 (n° 3423), renvoyé à la commission des lois. Non adopté au 2026-12-01 ; une révision exige des textes identiques des deux assemblées, puis un référendum ou les trois cinquièmes au Congrès (art. 89).",
  },
  "France|2019": {
    what: "Première procédure de référendum d'initiative partagée : la proposition de loi relative au statut d'Aéroports de Paris a été jugée conforme à l'art. 11 ; le Conseil constitutionnel a fixé le nombre de soutiens à recueillir à 4 717 396 électeurs inscrits. (Le décompte final n'a pas été lu sur une page officielle.)",
  },
  "Lombardy|2017": {
    place: "Lombardie",
    what: "Référendum consultatif (22 octobre 2017) sur la demande à l'État d'autres formes d'autonomie au titre de l'art. 116 al. 3 : 3 030 748 votants, 38,74 % des inscrits (aucun quorum requis), 95,1 % pour ; la résolution n. 97 du Conseil régional du 7 novembre 2017 a donné mandat de négocier ; accord préliminaire avec le gouvernement signé le 28 février 2018 (travail, éducation, santé, environnement, relations internationales et avec l'UE).",
  },
  "Veneto|2017": {
    place: "Vénétie",
    what: "Référendum consultatif régional sur l'autonomie (convoqué par le décret n. 50 du 24 avril 2017 en application de la loi régionale 15/2014 ; tenu le 22 octobre 2017) : participation 57,2 % des inscrits, 98,1 % oui, 1,9 % non.",
  },
  "Sappada|2017": {
    what: "Après un référendum favorable tenu le 21 décembre 2007, la loi 182/2017 a détaché la commune de Sappada de la région Vénétie et l'a rattachée au Frioul-Vénétie Julienne, dans la province d'Udine.",
  },
  "Trentino-Alto Adige/Südtirol (South Tyrol)|1972": {
    place: "Trentin-Haut-Adige/Südtirol (Tyrol du Sud)",
    what: "Le D.P.R. du 31 août 1972 n. 670 a approuvé le texte unique des lois constitutionnelles relatives au statut spécial du Trentin-Haut-Adige (le « second statut d'autonomie »).",
  },
  "Trentino-Alto Adige/Südtirol (South Tyrol)|2026": {
    place: "Trentin-Haut-Adige/Südtirol (Tyrol du Sud)",
    what: "Loi constitutionnelle du 18 mai 2026 n. 2, « Modifiche allo statuto speciale per il Trentino-Alto Adige/Südtirol », en vigueur le 23 juin 2026 : entre autres, l'art. 103 exige désormais une entente (intesa) du Conseil régional et des Conseils provinciaux sur les modifications du statut, et les mots « province »/« provincia » désignant les provinces autonomes sont remplacés par « province autonome »/« provincia autonoma » (art. 1(1)(b), selon les notes de Normattiva).",
  },
  "Italy (ordinary regions)|2024": {
    place: "Italie (régions ordinaires)",
    what: "La loi du 26 juin 2024 n. 86 a fixé la procédure de l'autonomie différenciée ; la Cour constitutionnelle (arrêt 192/2024, 14 novembre – 3 décembre 2024, sur recours de la Toscane, de la Campanie, des Pouilles et de la Sardaigne) en a déclaré des parties inconstitutionnelles : les transferts doivent porter sur des fonctions déterminées justifiées par la subsidiarité, non sur des matières entières.",
  },
  "Scotland|1997": {
    place: "Écosse",
    what: "Référendum tenu en Écosse le 11 septembre 1997 sur la création d'un Parlement écossais et ses pouvoirs de modulation fiscale, en vertu du Referendums (Scotland and Wales) Act 1997.",
  },
  "Scotland|1998": {
    place: "Écosse",
    what: "Scotland Act 1998 adopté (19 novembre 1998) « to provide for the establishment of a Scottish Parliament and Administration and other changes in the government of Scotland ».",
  },
  "Scotland|2016": {
    place: "Écosse",
    what: "Le Scotland Act 2016 a inséré la s. 63A (en vigueur le 23.3.2016) : le Parlement et le gouvernement écossais font partie de manière permanente de l'ordre constitutionnel du Royaume-Uni et ne peuvent être abolis que sur décision du peuple écossais votant par référendum.",
  },
  "Wales|1997": {
    place: "Pays de Galles",
    what: "Référendum tenu au pays de Galles le 18 septembre 1997 sur la création d'une Assemblée galloise, en vertu du Referendums (Scotland and Wales) Act 1997.",
  },
  "Wales|2017": {
    place: "Pays de Galles",
    what: "Le Wales Act 2017 a inséré la Part A1 dans le Government of Wales Act 2006 (en vigueur le 31.3.2017) : permanence de l'Assemblée (renommée Senedd par le Senedd and Elections (Wales) Act 2020, à partir du 6.5.2020) et du gouvernement gallois, qui ne peuvent être abolis que sur décision du peuple gallois votant par référendum.",
  },
  "England (strategic authorities)|2026": {
    place: "Angleterre (strategic authorities)",
    what: "English Devolution and Community Empowerment Act 2026 (c. 23) : définit les strategic authorities et les domaines de compétence, donne aux maires des established mayoral strategic authorities le droit de demander des modifications de la loi avec une obligation de réponse dans les six mois (s. 53, en vigueur le 29.6.2026), et refond les propositions d'origine locale pour les combined authorities (Sch. 1) ; il a aussi supprimé, à compter du 29.6.2026, la s. 9N du Local Government Act 2000 (référendum sur le passage à un exécutif maire et cabinet).",
  },
  "Catalonia|2006": {
    place: "Catalogne",
    what: "Statut d'autonomie de la Catalogne réformé par la loi organique 6/2006 du 19 juillet, approuvée par les Cortes Generales et ratifiée par les citoyens de Catalogne par référendum (formule de promulgation) ; certaines parties ensuite interprétées par l'arrêt 31/2010 du Tribunal constitutionnel.",
  },
  "Greenland|2009": {
    place: "Groenland",
    what: "Loi sur l'autonomie du Groenland (loi n° 473 du 12 juin 2009), en vigueur le 21 juin 2009, remplaçant la loi sur le Home Rule de 1978 ; permet à l'autonomie de reprendre les domaines de compétence de son annexe, reconnaît le peuple groenlandais comme un peuple au sens du droit international disposant du droit à l'autodétermination, et prévoit (§ 21) que la décision sur l'indépendance est prise par le peuple groenlandais.",
  },
  "Faroe Islands|1948": {
    place: "Îles Féroé",
    what: "Loi sur l'autonomie des Féroé (loi n° 137 du 23 mars 1948), en vigueur le 1er avril 1948 : les îles Féroé, communauté autonome au sein du Royaume de Danemark, peuvent reprendre les affaires propres aux Féroé figurant sur la liste A.",
  },
  "Faroe Islands|2005": {
    place: "Îles Féroé",
    what: "Loi sur la reprise (loi n° 578 du 24 juin 2005), fondée sur un accord entre le Landsstyre féroïen et le gouvernement danois en partenaires égaux : toutes les affaires sauf la constitution, la nationalité, la Cour suprême, la politique étrangère/de sécurité/de défense et la monnaie/politique monétaire peuvent passer aux autorités féroïennes aux dates qu'elles fixent.",
  },
  "Åland|1993": {
    what: "Loi sur l'autonomie d'Åland (1144/1991), en vigueur le 1er janvier 1993, abrogeant la loi sur l'autonomie de 1951 ; modifiable uniquement par des décisions concordantes du Parlement finlandais et du Parlement d'Åland (deux tiers).",
  },
};
