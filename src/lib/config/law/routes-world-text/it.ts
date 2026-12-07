/**
 * The world routes (../routes-world.ts) and the places that took a local-say
 * route, in Italian: each route's words by its key, each example's by its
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
    name: "Questioni (progetti di legge) sottoposte all'Assemblea popolare suprema",
    whoMaySign:
      "Il presidente della Commissione per gli affari di Stato, la Commissione per gli affari di Stato, il Presidium dell'Assemblea popolare suprema, il Gabinetto e i comitati dell'Assemblea popolare suprema; anche i deputati possono presentare questioni. I cittadini stessi non hanno questo diritto.",
    outcome:
      "Le leggi, le ordinanze e le decisioni dell'Assemblea popolare suprema sono adottate quando più della metà dei deputati presenti le approva per alzata di mano (art. 97). Tra una sessione e l'altra il Presidium esamina e adotta i nuovi progetti di legge e ottiene l'approvazione della sessione successiva per le leggi importanti (art. 116).",
  },
  "kp-constitution-amendment": {
    name: "Revisione della Costituzione da parte dell'Assemblea popolare suprema",
    whoMaySign:
      "Votano i deputati dell'Assemblea popolare suprema; chi possa proporre una revisione non è indicato separatamente in questa fonte oltre la regola generale sulle questioni sottoposte all'Assemblea (art. 95). Non è previsto alcun referendum. I cittadini stessi non hanno questo diritto.",
    outcome:
      "La Costituzione è modificata o integrata con l'approvazione di più di due terzi del numero totale dei deputati all'Assemblea popolare suprema.",
  },
  "kp-complaints-petitions": {
    name: "Reclami e petizioni",
    whoMaySign: "I cittadini",
    outcome:
      "Lo Stato esamina e tratta i reclami e le petizioni in modo imparziale, come previsto dalla legge. L'organo, la procedura e il termine non sono indicati in questa fonte.",
  },
  "cn-bill-npc": {
    name: "Progetto di legge all'Assemblea nazionale del popolo",
    whoMaySign: "deputati dell'ANP che agiscono congiuntamente (o di una delegazione)",
    alsoBy:
      "il Presidium dell'ANP, il Comitato permanente dell'ANP, il Consiglio di Stato, la Commissione militare centrale, la Commissione nazionale di supervisione, la Corte suprema del popolo, la Procura suprema del popolo e le commissioni speciali dell'ANP",
    alsoRequired: ["i cittadini stessi non hanno questo diritto"],
    outcome:
      "Progetto di una delegazione o di 30 o più deputati: il Presidium decide se iscriverlo all'ordine del giorno della sessione, oppure lo trasmette prima alla commissione speciale competente per un parere sull'iscrizione. Le leggi sono adottate da più della metà di tutti i deputati (Costituzione, art. 64).",
  },
  "cn-bill-npcsc": {
    name: "Progetto di legge al Comitato permanente dell'ANP",
    whoMaySign: "membri del Comitato permanente dell'ANP che agiscono congiuntamente",
    alsoBy:
      "il Consiglio dei presidenti, il Consiglio di Stato, la Commissione militare centrale, la Commissione nazionale di supervisione, la Corte suprema del popolo, la Procura suprema del popolo e le commissioni speciali dell'ANP",
    alsoRequired: ["i cittadini stessi non hanno questo diritto"],
    outcome:
      "Per un progetto di 10 o più membri, il Consiglio dei presidenti decide se iscriverlo all'ordine del giorno (o lo trasmette prima a una commissione speciale); se non viene iscritto, se ne riferisce alla seduta del Comitato permanente o se ne dà spiegazione ai proponenti.",
  },
  "cn-constitution-amendment": {
    name: "Revisione della Costituzione",
    whoMaySign: "i deputati all'Assemblea nazionale del popolo",
    alsoBy: "il Comitato permanente dell'ANP",
    signatureBase: "tutti i deputati (serve più di un quinto)",
    alsoRequired: [
      "non è previsto alcun referendum",
      "i cittadini stessi non hanno questo diritto",
    ],
    outcome: "Adottata a maggioranza di più di due terzi di tutti i deputati all'Assemblea.",
  },
  "cn-criticism-complaint": {
    name: "Critiche, suggerimenti, reclami, accuse e denunce agli organi dello Stato",
    whoMaySign: "I cittadini della Repubblica popolare cinese",
    cannotChange:
      "È vietato inventare o distorcere fatti allo scopo di calunniare o accusare falsamente.",
    outcome:
      "In caso di reclami, accuse o denunce, l'organo statale interessato deve trattarli in modo responsabile dopo aver accertato i fatti; nessuno può sopprimerli né compiere ritorsioni. Questa fonte non indica un termine.",
  },
  "cn-review-suggestion": {
    name: "Suggerimento scritto al Comitato permanente dell'ANP di esaminare la conformità di un regolamento alla Costituzione o alle leggi",
    whoMaySign:
      "Gli organi dello Stato diversi da quelli elencati al comma 1, le organizzazioni sociali, le imprese e gli enti pubblici, e i cittadini (comma 2: 审查建议). Il Consiglio di Stato, la CMC, la Commissione nazionale di supervisione, la Corte suprema del popolo, la Procura suprema del popolo e i comitati permanenti delle assemblee popolari provinciali presentano invece una richiesta di esame vincolante (comma 1: 审查要求).",
    alsoRequired: ["Presentato per iscritto"],
    cannotChange:
      "Riguarda regolamenti amministrativi, regolamenti locali, regolamenti di autonomia e regolamenti speciali; le leggi nazionali stesse non sono elencate.",
    outcome:
      "Gli organi di lavoro del Comitato permanente lo esaminano e, se necessario, lo inviano alla commissione speciale competente. Se si riscontra un contrasto, un parere scritto va all'organo che ha emanato l'atto, che entro due mesi deve dire se lo modificherà o abrogherà; se rifiuta, una proposta di annullamento va al Consiglio dei presidenti perché decida il Comitato permanente (art. 112). Gli organi di esame comunicano l'esito al cittadino o all'organizzazione che ha fatto il suggerimento e possono renderlo pubblico (art. 113).",
  },
  "kr-bill": {
    name: "Presentare un progetto di legge (iniziativa legislativa)",
    whoMaySign:
      "I membri dell'Assemblea nazionale (un membro con l'assenso di almeno 10 membri) o l'Esecutivo; i cittadini stessi non hanno questo diritto",
    alsoRequired: [
      "Legge sull'Assemblea nazionale, art. 79(1): un membro può proporre un progetto solo 'con l'assenso di almeno 10 membri dell'Assemblea nazionale' (inglese del KLRI, legge n. 16325 del 2019; lo stesso nel testo coreano vigente, copia di nepla.ai in vigore al 2026-10-02: '의원은 10명 이상의 찬성으로 의안을 발의할 수 있다')",
    ],
    outcome:
      "Il progetto approvato dall'Assemblea nazionale è inviato all'Esecutivo e il Presidente lo promulga entro quindici giorni (Costituzione, art. 53(1)), salvo rinvio per un riesame.",
  },
  "kr-constitution-amendment": {
    name: "Rivedere la Costituzione (con referendum nazionale obbligatorio)",
    whoMaySign:
      "La maggioranza di tutti i membri dell'Assemblea nazionale, o il Presidente; i cittadini stessi non hanno questo diritto",
    alsoRequired: [
      "Proposta resa pubblica dal Presidente per venti giorni o più (art. 129)",
      "L'Assemblea nazionale decide entro sessanta giorni dall'annuncio pubblico, con due terzi o più di tutti i membri (art. 130(1))",
      "Referendum nazionale non oltre trenta giorni dall'approvazione; approvata con più della metà dei voti espressi da più della metà degli elettori aventi diritto (art. 130(2))",
    ],
    cannotChange:
      "Le revisioni che prolungano il mandato del Presidente o ne consentono la rielezione 'non hanno effetto per il Presidente in carica al momento della proposta' (art. 128(2))",
    outcome:
      'Quando le revisioni proposte ottengono l\'approvazione referendaria, "le revisioni della Costituzione sono definitive e il Presidente le promulga senza indugio" (art. 130(3)).',
  },
  "kr-assembly-e-petition": {
    name: "Petizione nazionale di consenso all'Assemblea nazionale (petizione elettronica)",
    whoMaySign:
      'chiunque ("il popolo", 국민), sul sistema di petizioni elettroniche dell\'Assemblea nazionale',
    alsoRequired: [
      "Fase 1: almeno 100 sostenitori entro 30 giorni dalla registrazione, e il Presidente dell'Assemblea non la ritiene inammissibile (entro 7 giorni) prima che sia resa pubblica (Regolamento, art. 2-2(2))",
      "Fase 2: 50.000 consensi entro 30 giorni dalla pubblicazione (Regolamento, art. 2-2(3), modificato il 2021-12-09)",
      "I periodi di inattività del sistema di petizioni elettroniche non sono computati nei termini (Regolamento, art. 2-2(4), aggiunto il 2023-06-21)",
      "Non è accettata se interferisce con un processo, offende un organo dello Stato o riguarda segreti di Stato (legge sull'Assemblea nazionale, art. 123(4))",
      "Nota sulla fonte: law.go.kr non ha risposto da questa sessione; il testo coreano del Regolamento è stato letto su nepla.ai (editore giuridico privato; mostra 국회규칙 제239호, in vigore dal 2024-06-22). Il testo della legge sull'Assemblea nazionale è stato letto sul KLRI (inglese, 2019) e su nepla.ai (coreano, in vigore al 2026-10-02).",
    ],
    outcome:
      "Si considera ricevuta come petizione nazionale di consenso; il Presidente dell'Assemblea la assegna alla commissione competente (legge, art. 124(1)), che deve riferire entro 90 giorni (una proroga fino a 60 giorni; art. 125(5)); se la commissione decide di non deferirla all'Aula, 30 o più membri possono chiederne il deferimento entro 7 giorni (art. 125(8)); una petizione approvata e ritenuta di competenza del Governo gli è trasmessa, e il Governo 'definisce la petizione ... e riferisce senza indugio l'esito' (art. 126).",
  },
  "kr-assembly-member-petition": {
    name: "Petizione all'Assemblea nazionale presentata da un membro",
    whoMaySign:
      "Chiunque desideri presentare una petizione all'Assemblea nazionale, con la presentazione di un membro dell'Assemblea nazionale",
    alsoRequired: [
      "Petizione scritta (cartacea o documento elettronico) con domicilio e nome del firmatario, firmata (legge, art. 123(2))",
      "Il membro che la presenta allega un parere di presentazione firmato e sigillato (Regolamento, art. 2(1))",
    ],
    outcome:
      "Assegnata alla commissione competente; relazione entro 90 giorni; 30 membri possono imporre il deferimento all'Aula entro 7 giorni; le petizioni approvate di competenza del Governo gli sono trasmesse, e il Governo deve definirle e riferire (legge, artt. 124-126).",
  },
  "kr-petition-agencies": {
    name: "Petizione a qualsiasi organo dello Stato per adottare, modificare o abrogare una legge, un decreto o un'ordinanza",
    whoMaySign:
      "국민 (i cittadini); Costituzione, art. 26: 'Tutti i cittadini hanno il diritto di presentare petizioni scritte a qualsiasi organo pubblico'",
    alsoRequired: [
      "Presentata all'organo competente: Assemblea nazionale, tribunali, Corte costituzionale, Commissione elettorale nazionale, amministrazioni centrali, enti locali e organismi con autorità amministrativa delegata (legge sulle petizioni, art. 4)",
      "Per una petizione su leggi o istituzioni pubbliche il firmatario può chiedere una petizione pubblica (공개청원): decisione sulla pubblicazione entro 15 giorni, poi l'organo consulta il pubblico per 30 giorni (artt. 11(2), 13)",
    ],
    outcome:
      "'Lo Stato è tenuto a esaminare tutte queste petizioni' (Costituzione, art. 26(2)); l'organo deve comunicare l'esito entro 90 giorni, prorogabili una volta fino a 60 giorni; gli esiti delle petizioni pubbliche sono pubblicati online (legge sulle petizioni, art. 21).",
  },
  "kr-constitutional-complaint": {
    name: "Ricorso costituzionale contro una legge o un atto del potere pubblico",
    whoMaySign:
      "Una persona i cui diritti fondamentali garantiti dalla Costituzione sono lesi dall'esercizio o dal mancato esercizio del potere pubblico; oppure una parte la cui istanza di rimettere una legge al controllo di costituzionalità è stata respinta dal giudice",
    alsoRequired: [
      "Ricorso ex art. 68(1): entro 90 giorni dalla conoscenza della causa ed entro 1 anno dal suo verificarsi; dopo un altro rimedio, entro 30 giorni dalla sua decisione definitiva (legge sulla Corte costituzionale, art. 69(1))",
      "Ricorso ex art. 68(2): entro 30 giorni dalla notifica del rigetto (art. 69(2))",
      "Gli altri rimedi previsti dalla legge vanno prima esauriti (art. 68(1))",
    ],
    outcome:
      "La Corte costituzionale decide sul ricorso (Costituzione, art. 111(1) punto 5: 'ricorso costituzionale come previsto dalla legge').",
  },
  "kr-legislative-notice-comment": {
    name: "Osservazioni su un progetto del governo annunciato in anticipo (preavviso legislativo)",
    whoMaySign: "Chiunque (누구든지)",
    alsoRequired: [
      "Durata del preavviso fissata all'annuncio; salvo circostanze particolari, almeno 40 giorni (20 giorni per i regolamenti degli enti locali autonomi) (legge sul procedimento amministrativo, art. 43)",
    ],
    outcome:
      "L'organo 'rispetta e tratta' le osservazioni presentate salvo motivi particolari, e deve comunicare a chi le ha presentate come sono state trattate (art. 44(3)-(4)).",
  },
  "kr-local-ordinance-initiative": {
    name: "Iniziativa dei residenti per un regolamento locale",
    whoMaySign:
      "I residenti di 18 anni o più registrati nell'ente locale (e gli stranieri titolari di residenza permanente da 3 anni, registrati lì), esclusi quelli privi del diritto di voto secondo la legge sull'elezione dei pubblici ufficiali",
    alsoRequired: [
      "Firme: almeno il numero fissato dal regolamento locale entro un tetto di 1/200 (Seoul e città metropolitane/province con 8 milioni o più), 1/150, 1/100, 1/70, 1/50 o 1/20 (meno di 50.000 abitanti) degli aventi diritto, secondo la fascia di popolazione (art. 5(1))",
      "Termine: 6 mesi per le città metropolitane e le province, 3 mesi per città, contee e distretti, dall'avviso pubblico; i periodi elettorali non sono computati (art. 8(1))",
    ],
    cannotChange:
      "Materie contrarie alle leggi; tributi, tasse e contributi locali; istituzione o modifica di organi amministrativi; opposizione all'installazione di strutture pubbliche (art. 4)",
    outcome:
      "Il consiglio locale deve votare sul progetto dei residenti entro 1 anno dall'accettazione (prorogabile una volta fino a 1 anno); il progetto non decade alla fine del mandato del consiglio (art. 13).",
  },
  "jp-bill": {
    name: "Presentare un progetto di legge (iniziativa legislativa)",
    whoMaySign:
      "Il Gabinetto (tramite il Primo ministro); i membri della Dieta con il sostegno di 20 o più membri alla Camera dei rappresentanti o di 10 o più alla Camera dei consiglieri (50+/20+ per i progetti che comportano un bilancio); le commissioni della Dieta; i cittadini stessi non hanno questo diritto",
    alsoRequired: [
      "Legge sulla Dieta, art. 56(1): i progetti dei membri richiedono 20 / 10 membri sostenitori (50 / 20 se il progetto comporta un bilancio)",
      "Legge sulla Dieta, art. 50-2: una commissione può presentare progetti sulle materie di sua competenza",
      "Legge sul Gabinetto, art. 5: il Primo ministro, in rappresentanza del Gabinetto, presenta i progetti del Gabinetto",
    ],
    outcome:
      "Il presidente della Camera assegna il progetto alla commissione competente e, dopo l'esame, all'Aula (legge sulla Dieta, art. 56(2)).",
  },
  "jp-constitution-amendment": {
    name: "Rivedere la Costituzione (con referendum nazionale obbligatorio)",
    whoMaySign:
      "Promossa dalla Dieta; un progetto originario può essere presentato da membri della Dieta con 100 o più membri sostenitori (Camera dei rappresentanti) o 50 o più (Camera dei consiglieri), o dalla Commissione per la Costituzione di una Camera; i cittadini stessi non hanno questo diritto",
    alsoRequired: [
      "Due terzi o più di tutti i membri di ciascuna Camera (Costituzione, art. 96(1))",
      "Progetto originario: 100 / 50 membri sostenitori (legge sulla Dieta, art. 68-2), diviso per materie connesse (art. 68-3); la Commissione per la Costituzione può presentare progetti (art. 102-7)",
      "Referendum tenuto tra 60 e 180 giorni dopo l'iniziativa della Dieta, in un giorno fissato dalla Dieta (legge sulle procedure di revisione della Costituzione, art. 2)",
      "Votano i cittadini giapponesi di 18 anni o più (stessa legge, art. 3); approvata quando i sì superano la metà dei voti validi (art. 126)",
    ],
    outcome:
      "Le revisioni così ratificate sono promulgate immediatamente dall'Imperatore in nome del popolo (art. 96(2)); il Primo ministro deve subito avviare la promulgazione (legge sul referendum, art. 126(2)).",
  },
  "jp-diet-petition": {
    name: "Petizione a una Camera della Dieta (presentata da un membro)",
    whoMaySign:
      "Ogni persona (Costituzione, art. 16); la petizione deve essere presentata da un membro della Dieta (legge sulla Dieta, art. 79)",
    alsoRequired: [
      "Presentazione da parte di un membro della Camera adita (legge sulla Dieta, art. 79)",
      "Ciascuna Camera riceve le petizioni separatamente (art. 82)",
    ],
    outcome:
      "Ciascuna Camera decide sulla petizione dopo l'esame in commissione; quella respinta dalla commissione va in Aula se lo chiedono 20 o più membri (legge sulla Dieta, art. 80). Le petizioni approvate che la Camera ritiene di competenza del Gabinetto gli sono trasmesse, e il Gabinetto deve riferire ogni anno su come sono state trattate (art. 81).",
  },
  "jp-petition-authorities": {
    name: "Petizione a un ufficio pubblico (legge sulle petizioni)",
    whoMaySign: "Ogni persona ('何人も', Costituzione, art. 16)",
    alsoRequired: [
      "Per iscritto, con nome e indirizzo del firmatario (legge sulle petizioni, art. 2)",
      "Presentata all'ufficio competente; al Gabinetto se non è chiaro (art. 3)",
    ],
    outcome:
      "Una petizione conforme alla legge 'è ricevuta e trattata in buona fede' dall'ufficio pubblico (art. 5); nessuna discriminazione per aver presentato una petizione (art. 6).",
  },
  "jp-public-comment": {
    name: "Consultazione pubblica su un progetto di ordinanza del Gabinetto o di un ministero",
    whoMaySign: "Il pubblico in generale ('広く一般')",
    alsoRequired: [
      "Periodo per le osservazioni di almeno 30 giorni dalla pubblicazione (legge sul procedimento amministrativo, art. 39(3)), con eccezioni come l'urgenza (art. 39(4))",
    ],
    outcome:
      "L'amministrazione deve pubblicare in anticipo il progetto e i materiali connessi e raccogliere ampiamente pareri prima di adottare l'ordinanza (art. 39(1)).",
  },
  "jp-local-ordinance-demand": {
    name: "Richiesta diretta di un regolamento locale",
    whoMaySign:
      "le persone con diritto di voto per l'assemblea locale e il capo dell'ente (選挙権を有する者)",
    signatureBase: "tutte le persone con diritto di voto nell'ente locale (un cinquantesimo)",
    alsoRequired: [
      "Periodo di raccolta delle firme: non stabilito dall'art. 74 della legge sull'autonomia locale (rimesso a un'ordinanza del Gabinetto, '政令で定めるところにより')",
      "Nessuna raccolta di firme durante determinati periodi elettorali (art. 74(7))",
    ],
    cannotChange:
      "Regolamenti sull'accertamento e la riscossione dei tributi locali, e su contributi, tariffe d'uso e diritti (art. 74(1))",
    outcome:
      "Il capo dell'ente pubblica subito il contenuto essenziale, convoca l'assemblea entro 20 giorni dal ricevimento, le sottopone la richiesta con un parere, e comunica e pubblica l'esito; l'assemblea deve dare al rappresentante la possibilità di esprimersi (art. 74(2)-(4)).",
  },
  "sg-bill": {
    name: "Presentare un progetto di legge (iniziativa legislativa)",
    whoMaySign: "Qualsiasi membro del Parlamento; i cittadini stessi non hanno questo diritto",
    alsoRequired: [
      "Progetti finanziari (imposte, prestiti, Consolidated Fund) solo su raccomandazione del Presidente comunicata da un ministro (art. 59(2))",
    ],
    outcome:
      "Discusso e definito secondo il regolamento del Parlamento (art. 59(1)); un progetto diventa legge con l'assenso del Presidente (art. 58).",
  },
  "sg-constitution-amendment": {
    name: "Rivedere la Costituzione",
    whoMaySign:
      "I membri del Parlamento (con progetto di legge); i cittadini stessi non hanno questo diritto",
    alsoRequired: [
      "Due terzi del numero totale dei membri eletti in seconda e terza lettura (art. 5(2))",
      "La Parte III (sovranità, controllo della polizia e delle forze armate) può essere modificata solo con due terzi dei voti espressi in un referendum nazionale (art. 8) – vedi sg-referendum-sovereignty",
    ],
    outcome: "Revisione con una legge approvata dal potere legislativo (art. 5(1)).",
  },
  "sg-referendum-sovereignty": {
    name: "Referendum obbligatorio sulla sovranità e sulle forze armate (Parte III)",
    whoMaySign:
      "Attivato da un progetto di legge del Parlamento o dalla cessione/rinuncia proposta; votano gli elettori iscritti ai sensi del Parliamentary Elections Act 1954; i cittadini non possono indirlo",
    outcome:
      "Nessuna cessione di sovranità, rinuncia al controllo della polizia o delle forze armate, o modifica della Parte III senza il sostegno di almeno due terzi dei voti espressi in un referendum nazionale (artt. 6, 8).",
  },
  "sg-public-petition": {
    name: "Petizione pubblica al Parlamento (presentata da un membro)",
    whoMaySign:
      "Qualsiasi persona o ente, firmata da almeno una persona; presentata da un membro che non è firmatario",
    alsoRequired: [
      "Presentata da un membro che appone nome e firma all'inizio e non è firmatario (SO 18(1), (4))",
      "Vistata dal Clerk come conforme: inizia con 'To the Honourable the Members of Parliament, Singapore, in meeting assembled', termina con una richiesta, originale stampato/dattiloscritto, firme autografe con indirizzi, in inglese, con linguaggio rispettoso (SO 18(5))",
      "Edizione letta: regolamento, ristampa 2017 (come modificato l’8 maggio 2017) su parliament.gov.sg",
    ],
    outcome:
      "La petizione è depositata e si intende assegnata alla Commissione per le petizioni pubbliche (il Presidente e sette membri), che esamina, classifica e riassume le petizioni e riferisce al Parlamento; una petizione su una mozione o un progetto all'esame del Parlamento può essere esaminata insieme a esso (SO 18(3), (6); SO 100(6)).",
  },
  "by-bill-initiative": {
    name: "Iniziativa legislativa dei cittadini (e chi altro può presentare un progetto di legge)",
    whoMaySign: "cittadini con diritto di voto",
    alsoBy:
      "il Presidente, l'Assemblea popolare panbielorussa, i deputati della Camera dei rappresentanti, il Consiglio della Repubblica e il Governo",
    alsoRequired: [
      "I progetti che possono ridurre i fondi statali o creare o aumentare spese sono presentati solo con un parere del Governo",
      "Termine per la raccolta delle firme: non indicato nella Costituzione",
    ],
    outcome:
      "L'iniziativa si esercita alla Camera dei rappresentanti (il progetto vi è presentato).",
  },
  "by-referendum-demand": {
    name: "Proposta dei cittadini di referendum repubblicano",
    whoMaySign: "cittadini con diritto di voto",
    alsoBy:
      "il Presidente, di propria iniziativa o su proposta dell'Assemblea popolare panbielorussa o di entrambe le camere del Parlamento",
    alsoRequired: [
      "Almeno 30.000 firme da ciascuna regione e dalla città di Minsk",
      "I quesiti sottoposti a referendum sono verificati per la conformità alla Costituzione",
      "Termine per la raccolta delle firme: non indicato nella Costituzione",
    ],
    outcome:
      "Dopo che la proposta dei cittadini gli è stata presentata secondo la legge, il Presidente indice il referendum repubblicano; si tiene non oltre tre mesi dalla data del decreto presidenziale; le decisioni adottate sono firmate dal Presidente.",
  },
  "by-constitution-amendment": {
    name: "Iniziativa di revisione della Costituzione (i cittadini possono avviarla)",
    whoMaySign: "cittadini della Repubblica di Bielorussia con diritto di voto",
    alsoBy:
      "il Presidente, l'Assemblea popolare panbielorussa, o un terzo dei componenti di ciascuna camera del Parlamento",
    alsoRequired: [
      "Due esami e approvazioni da parte del Parlamento ad almeno tre mesi di distanza (art. 139)",
      "Adottata da almeno due terzi dei componenti di ciascuna camera (art. 140); oppure per referendum: più della metà dei votanti, con un'affluenza superiore alla metà degli elettori iscritti",
      "Nessuna revisione da parte del Parlamento durante lo stato di emergenza o la legge marziale, né negli ultimi sei mesi del mandato della Camera dei rappresentanti",
      "Termine per la raccolta delle firme: non indicato nella Costituzione",
    ],
    cannotChange:
      "Le sezioni I, II, IV e VIII possono essere modificate solo per referendum (art. 140).",
    outcome:
      "Le camere del Parlamento esaminano la questione della revisione della Costituzione; le modifiche entrano in vigore dieci giorni dopo la pubblicazione ufficiale, salvo diversa disposizione (art. 141).",
  },
  "by-appeal-proposal": {
    name: "Istanza o proposta agli organi dello Stato (anche per migliorare la regolamentazione giuridica)",
    whoMaySign:
      "Chiunque (Costituzione, art. 40); secondo la legge sulle istanze, i cittadini e le persone giuridiche della Bielorussia, e gli stranieri e apolidi in Bielorussia su un piano di parità salvo diversa disposizione",
    alsoRequired: [
      "Per iscritto, in forma elettronica (tramite il sistema statale delle istanze) o oralmente in un ricevimento personale",
      "Individuale o collettiva",
    ],
    outcome:
      "Gli organi dello Stato e i funzionari devono esaminare l'istanza e rispondere nel merito entro il termine di legge; un rifiuto deve essere motivato per iscritto. Le istanze scritte sono esaminate entro quindici giorni, o entro un mese se servono ulteriori studi e verifiche, salvo diverso termine stabilito da atti legislativi (legge n. 300-Z, art. 17(3)). Una 'proposta' è definita come una raccomandazione, tra l'altro, sul miglioramento della regolamentazione giuridica (art. 1).",
  },
  "by-constitutional-complaint": {
    name: "Ricorso di un cittadino alla Corte costituzionale contro una legge applicata nel suo caso",
    whoMaySign:
      "I cittadini i cui diritti e libertà costituzionali sono stati violati (la fonte dice 'ricorsi dei cittadini')",
    alsoRequired: [
      "Tutti gli altri mezzi di tutela giurisdizionale devono essere esauriti",
      "Si verifica solo la costituzionalità delle leggi applicate nel caso concreto",
      "Procedura stabilita dalla legge (non aperta qui)",
    ],
    outcome:
      "La Corte costituzionale emette una decisione sulla costituzionalità della legge applicata; le sue decisioni sono definitive e non impugnabili.",
  },
  "de-bill-initiative": {
    name: "Chi può presentare un progetto di legge federale (i cittadini stessi non hanno questo diritto)",
    whoMaySign:
      "Il Governo federale, membri del Bundestag (\"aus der Mitte des Bundestages\") o il Bundesrat; i cittadini stessi non hanno questo diritto – l'art. 76(1) lo attribuisce solo a questi organi, quindi non esiste un'iniziativa popolare federale per le leggi; l'unica iniziativa popolare della Legge fondamentale riguarda il riordino del territorio dei Länder (art. 29(4), vedi de-laender-reorganisation-initiative)",
    outcome:
      "I progetti sono presentati al Bundestag; il Bundestag deve discutere e deliberare sui progetti del Bundesrat entro un termine ragionevole (art. 76(3)).",
  },
  "de-constitution-amendment": {
    name: "Revisione della Legge fondamentale",
    whoMaySign:
      "Proposta come progetto di legge dagli organi dell'art. 76(1); non è previsto alcun referendum",
    alsoRequired: [
      "Una legge che modifica o integra espressamente il testo della Legge fondamentale",
      "Approvazione di due terzi dei membri del Bundestag e di due terzi dei voti del Bundesrat",
    ],
    cannotChange:
      "L'articolazione della Federazione in Länder, la partecipazione di principio dei Länder alla legislazione e i principi enunciati negli articoli 1 e 20 (art. 79(3)).",
    outcome: "La Legge fondamentale è modificata dalla legge di revisione.",
  },
  "de-petition": {
    name: "Petizione al Bundestag o alle autorità competenti",
    whoMaySign: "Chiunque (jedermann), singolarmente o insieme ad altri",
    alsoRequired: [
      "Per iscritto (art. 17); al Bundestag tramite il modulo online su epetitionen.bundestag.de o per posta",
      "La commissione per le petizioni del Bundestag tratta le materie di competenza federale (legislazione federale, autorità federali)",
    ],
    outcome:
      "La commissione per le petizioni del Bundestag tratta le richieste e i reclami rivolti al Bundestag (art. 45c).",
  },
  "de-public-petition": {
    name: "Petizione pubblica online al Bundestag (30.000 sottoscrizioni per un'audizione pubblica)",
    whoMaySign: "chiunque (jedermann), online con un indirizzo e-mail valido o per posta",
    alsoRequired: [
      "Deve riguardare una questione di interesse generale di competenza della commissione e superarne il controllo di ammissione prima della pubblicazione",
      "Il periodo di sottoscrizione di sei settimane inizia con la pubblicazione",
      "Nessun diritto a che una petizione sia ammessa come petizione pubblica",
    ],
    outcome:
      "Se la petizione raggiunge il quorum di 30.000 sostenitori nel periodo di sottoscrizione, il firmatario è di regola ascoltato in una seduta pubblica della commissione (principi procedurali 8.4.4); tutte le petizioni sono esaminate secondo i principi procedurali della commissione indipendentemente dalle firme, e l'esito è comunicato online.",
  },
  "de-constitutional-complaint": {
    name: "Ricorso costituzionale al Tribunale costituzionale federale (anche contro una legge)",
    whoMaySign:
      "Chiunque (jedermann) affermi che il potere pubblico ha violato uno dei suoi diritti fondamentali o dei suoi diritti ai sensi degli artt. 20(4), 33, 38, 101, 103 o 104",
    alsoRequired: [
      "Se esiste una via di ricorso, va prima esaurita (BVerfGG §90(2)), salvo che il Tribunale decida subito per questioni di importanza generale",
      "Un mese dalla decisione impugnata; contro una legge o un atto senza via di ricorso: entro un anno dalla sua entrata in vigore (BVerfGG §93(1),(3))",
    ],
    outcome:
      "Decide il Tribunale costituzionale federale; le sue decisioni vincolano gli organi costituzionali della Federazione e dei Länder e tutti i tribunali e le autorità (art. 94(4)).",
  },
  "de-laender-reorganisation-initiative": {
    name: "Iniziativa popolare (Volksbegehren) per unificare l'appartenenza di un'area a un Land",
    whoMaySign:
      "le persone con diritto di voto per il Bundestag in uno spazio insediativo ed economico contiguo e delimitato, situato in più Länder e con almeno un milione di abitanti",
    signatureBase: "tutte le persone di quello spazio con diritto di voto per il Bundestag",
    alsoRequired: [
      "Solo sulla questione di un'appartenenza uniforme di quello spazio a un Land",
      "I dettagli sono fissati da una legge federale, che può escludere la ripetizione di un Volksbegehren entro cinque anni (art. 29(6))",
      "Termine per la raccolta delle firme: non indicato nella Legge fondamentale",
    ],
    outcome:
      "Entro due anni una legge federale deve stabilire o se l'appartenenza al Land è modificata ai sensi dell'art. 29(2), o che nei Länder interessati si tenga una consultazione (Volksbefragung).",
  },
  "il-bill-initiative": {
    name: "Chi può presentare un progetto di legge alla Knesset (i cittadini stessi non hanno questo diritto)",
    whoMaySign:
      "Un membro della Knesset che non sia ministro né viceministro (proposta di legge di iniziativa parlamentare), il Governo (progetto governativo) o, sui temi della regola 80, una commissione della Knesset; i cittadini stessi non hanno questo diritto",
    alsoRequired: [
      "Una proposta di iniziativa parlamentare richiede l'approvazione del Presidium della Knesset e ha una discussione preliminare prima delle tre letture",
      "Progetti di commissione solo dalla commissione della Camera, dalla commissione Costituzione, diritto e giustizia e dalla commissione per il controllo dello Stato, su Leggi fondamentali, la Knesset, i suoi membri, le elezioni, i partiti, il loro finanziamento e il Controllore dello Stato",
    ],
    outcome:
      "Un progetto è discusso in tre letture (una proposta parlamentare anche in una discussione preliminare); una legge è adottata in terza lettura; i progetti depositati sono pubblicati sul sito della Knesset.",
  },
  "il-basic-law-amendment": {
    name: "Adottare o modificare una Legge fondamentale (disposizioni rafforzate)",
    whoMaySign:
      "Gli stessi promotori di qualsiasi progetto di legge (regola 74(b)); le Leggi fondamentali seguono le stesse tre letture (regola 74(a))",
    alsoRequired: [
      "Nessuna clausola generale di revisione; il rafforzamento è stabilito disposizione per disposizione",
      "Legge fondamentale: la Knesset, art. 4 (sistema elettorale) e art. 34 (scioglimento): maggioranza dei membri della Knesset",
      "Legge fondamentale: la Knesset, artt. 9a(a), 44, 45: maggioranza di ottanta membri; secondo l'art. 46 la maggioranza speciale è richiesta in prima, seconda e terza lettura",
      "Legge fondamentale: libertà professionale, art. 7: solo con una legge fondamentale adottata dalla maggioranza dei membri della Knesset",
    ],
    outcome:
      "La Legge fondamentale è modificata da una legge adottata in terza lettura con la maggioranza richiesta dalla disposizione rafforzata.",
  },
  "il-public-petition-knesset": {
    name: "Petizione del pubblico alla Knesset",
    whoMaySign: "Il pubblico (il termine della fonte)",
    alsoRequired: ["Soglia, forma e termine: non indicati nella regola 100"],
    outcome:
      "La commissione della Camera assegna le petizioni presentate alla Knesset dal pubblico al Presidente della Knesset o alle commissioni competenti.",
  },
  "il-hcj-petition": {
    name: "Ricorso all'Alta Corte di giustizia contro le autorità dello Stato",
    whoMaySign:
      "Non limitato nel testo aperto; la Corte esamina le questioni in cui ritiene necessario un rimedio nell'interesse della giustizia",
    alsoRequired: [
      "Questione non di competenza di un altro tribunale o organo giurisdizionale",
      "Regole sulla legittimazione e termini: non indicati nella Legge fondamentale: il potere giudiziario",
    ],
    outcome:
      "La Corte suprema in funzione di Alta Corte di giustizia può ordinare alle autorità dello Stato, agli enti locali, ai loro funzionari e agli altri titolari di uffici pubblici di agire o di astenersi, e annullare procedimenti o decisioni adottati illegittimamente da tribunali e organi quasi giurisdizionali.",
  },
  "nl-bill": {
    name: "Progetto di legge (iniziativa legislativa)",
    whoMaySign:
      "Il Re (il governo) o la Seconda Camera (Tweede Kamer), presentato da uno o più membri; i cittadini stessi non hanno questo diritto",
    outcome: "I progetti della Seconda Camera vi sono presentati da uno o più membri.",
  },
  "nl-constitution-amendment": {
    name: "Revisione della Costituzione (due letture)",
    whoMaySign:
      "Proposta con legge (governo o membri della Seconda Camera); i cittadini stessi non hanno questo diritto; nessun referendum",
    alsoRequired: [
      "Seconda lettura da parte della Seconda Camera eletta dopo la pubblicazione della legge di prima lettura, poi del Senato, ciascuno con almeno due terzi dei voti espressi",
      "La proposta decade se quella Seconda Camera non decide in merito",
    ],
    outcome:
      "Una legge dichiara che la revisione sarà presa in esame; la Tweede Kamer eletta dopo la sua pubblicazione la esamina in seconda lettura, poi l'Eerste Kamer; ciascuna può approvarla solo con almeno due terzi dei voti espressi.",
  },
  "nl-petition": {
    name: "Petizione alle autorità competenti",
    whoMaySign: "Chiunque",
    alsoRequired: ["per iscritto", "lingua: non indicata nella Costituzione"],
    outcome:
      "Non indicato nella Costituzione (l'articolo riconosce il diritto di presentare petizioni).",
  },
  "nl-tk-burgerinitiatief": {
    name: "Iniziativa dei cittadini alla Tweede Kamer (burgerinitiatief)",
    whoMaySign:
      "persone fisiche con diritto di voto alle elezioni della Tweede Kamer (promotori e sostenitori)",
    alsoRequired: [
      "firmata dai promotori con nome, data di nascita, cittadinanza e indirizzo",
      "ogni sostenitore indica nome, indirizzo, data di nascita, cittadinanza e data del sostegno",
      "una descrizione precisa e una motivazione della proposta",
      "non può riguardare: una questione di un'amministrazione decentrata; una domanda, un reclamo o un'obiezione sulla politica del governo; un tema su cui la Camera ha deciso meno di due anni prima (salvo fatti nuovi sufficientemente concreti); imposte e bilanci; materie contrarie alla Costituzione o al buon costume",
      "lingua: non indicata nella Regeling",
    ],
    cannotChange:
      "imposte e bilanci; materie contrarie alla Costituzione; questioni delle amministrazioni decentrate",
    outcome:
      "La commissione per le petizioni e le iniziative dei cittadini verifica se i requisiti sono soddisfatti e riferisce alla Camera con una conclusione chiara o una proposta di trattazione; secondo la pagina della Tweede Kamer stessa, se le condizioni sono soddisfatte la Camera tiene un dibattito sulla proposta.",
  },
  "nl-tk-verzoekschrift": {
    name: "Petizione alla Tweede Kamer sull'operato del governo (verzoekschrift)",
    whoMaySign: "Il firmatario (o un rappresentante autorizzato) con un interesse personale",
    alsoRequired: [
      "nome e indirizzo, motivi e interesse personale del firmatario",
      "non su un'amministrazione decentrata, una questione impugnabile o già decisa da un giudice, o una che il Difensore civico nazionale sta esaminando",
      "lingua: non indicata nella Regeling",
    ],
    outcome:
      "Se ammissibile, la commissione invia una copia al ministro più interessato chiedendo informazioni, trasmette la risposta al firmatario e consente a entrambi di replicare; riferisce con una conclusione chiara.",
  },
  "nl-gm0363-burgerinitiatief": {
    name: "Amsterdam: iniziativa dei cittadini per l'ordine del giorno del consiglio comunale (burgerinitiatief)",
    whoMaySign: "persone con diritto di voto per il consiglio di Amsterdam (kiesgerechtigden)",
    alsoRequired: [
      "nome completo, indirizzo, data di nascita e firma del promotore e di ciascun sostenitore, su una lista o un sito web",
      "esclusi: decisioni del consiglio di meno di due anni che verrebbero sostanzialmente toccate, punti già all'ordine del giorno, opposizioni/contenziosi, nomine individuali, bilancio e rendiconto, tasse e imposte comunali, piani urbanistici, materie senza discrezionalità del consiglio",
      "lingua: non indicata",
      "la fonte è la modifica del 2022 del regolamento interno del consiglio; modifiche successive non verificate (lokaleregelgeving.overheid.nl bloccato da una verifica del browser)",
    ],
    outcome:
      "Il consiglio decide nella seduta successiva (almeno due settimane dopo la presentazione) se iscriverla all'ordine del giorno; se sì, è iscritta alla seduta successiva, in cui il promotore può illustrarla oralmente; la decisione gli è comunicata.",
  },
  "nl-gm0363-referendum": {
    name: "Amsterdam: referendum su un progetto di decisione del consiglio o su una decisione prevista dell'esecutivo (con proposta alternativa dei cittadini facoltativa)",
    whoMaySign:
      "persone con diritto di voto per il consiglio di Amsterdam, di cui da 3 a 7 come promotori",
    alsoRequired: [
      "richiesta introduttiva con almeno 1.000 dichiarazioni di sostegno, presentata per iscritto almeno sette giorni prima della seduta del consiglio che esamina il progetto di decisione",
      "poi richiesta definitiva con almeno 10.000 dichiarazioni di sostegno entro dieci settimane (le firme introduttive non contano)",
      "sostegno su carta o in digitale tramite il sito del comune",
      "esclusi: decisioni su opposizioni, nomine, bilancio/rendiconto, tasse e imposte, piani urbanistici, decisioni senza discrezionalità, e altre che il consiglio esenta",
      "per una proposta alternativa dei cittadini: titolo, sintesi di al massimo 200 parole, proposta motivata di al massimo 2.500 parole, un solo tema",
      "lingua: non indicata",
    ],
    cannotChange: "bilancio, tasse e imposte comunali, piani urbanistici (art. 3)",
    outcome:
      "L'accoglimento della richiesta introduttiva sospende la decisione; su una richiesta definitiva sufficiente il consiglio decide se tenere un referendum, che si svolge 5-10 mesi dopo; il consiglio decide sul tema se possibile insieme all'esito, e al più tardi due mesi dopo il referendum (l'ordinanza non rende vincolante l'esito).",
  },
  "nl-gm0363-volksinitiatief": {
    name: "Amsterdam: iniziativa popolare (volksinitiatief), con referendum se il consiglio la respinge",
    whoMaySign:
      "persone con diritto di voto per il consiglio di Amsterdam, di cui da 3 a 7 come promotori",
    alsoRequired: [
      "titolo, sintesi di al massimo 200 parole, proposta motivata di al massimo 2.500 parole, un solo tema, non su una decisione del consiglio di meno di cinque anni",
      "per il referendum successivo: richiesta definitiva con almeno 10.000 dichiarazioni di sostegno entro dieci settimane",
      "sostegno su carta o in digitale",
      "lingua: non indicata",
    ],
    cannotChange: "bilancio, tasse e imposte comunali, piani urbanistici (art. 3)",
    outcome:
      "Il consiglio la iscrive all'ordine del giorno entro due mesi e ascolta i promotori; se è adottata la procedura termina; se non è adottata (e non c'è compromesso), i promotori possono presentare una richiesta definitiva (10.000) di referendum, eventualmente contro un'alternativa del consiglio; il consiglio decide sul tema non oltre due mesi dopo il voto.",
  },
  "be-bill": {
    name: "Progetto di legge (iniziativa legislativa)",
    whoMaySign:
      "Ciascun ramo del potere legislativo federale (il Re, la Camera, il Senato per le materie dell'art. 77); i cittadini stessi non hanno questo diritto",
    outcome:
      "I progetti del governo sulle materie dell'art. 78 sono depositati alla Camera dei rappresentanti e poi trasmessi al Senato.",
  },
  "be-constitution-revision": {
    name: "Revisione della Costituzione (dichiarazione, scioglimento, due terzi)",
    whoMaySign:
      "Il potere legislativo federale dichiara quali disposizioni sono soggette a revisione; i cittadini stessi non hanno questo diritto; nessun referendum",
    alsoRequired: [
      "entrambe le Camere sono sciolte dopo la dichiarazione; le nuove Camere decidono d'intesa con il Re",
      "quorum di due terzi dei membri presenti e due terzi dei voti espressi",
      "una disposizione transitoria consente alle Camere elette il 9 giugno 2024 di rivedere gli artt. 36, 74, 100(2), 143(2) e 198 solo nel senso da essa indicato",
    ],
    outcome:
      "Le nuove Camere decidono, d'intesa con il Re, sui punti sottoposti a revisione; nessuna modifica è adottata senza almeno due terzi dei voti espressi.",
  },
  "be-language-areas": {
    name: "Modificare i confini delle regioni linguistiche (legge a maggioranza speciale)",
    whoMaySign: "I membri delle Camere federali; i cittadini stessi non hanno questo diritto",
    alsoRequired: [
      "maggioranza dei voti in ciascun gruppo linguistico di ciascuna Camera, con la presenza della maggioranza dei membri di ciascun gruppo, e il totale dei voti favorevoli nei due gruppi pari ad almeno due terzi dei voti espressi",
    ],
    outcome:
      "I confini delle quattro regioni linguistiche possono essere modificati o rettificati solo con una legge siffatta.",
  },
  "be-petition": {
    name: "Petizione alle autorità pubbliche",
    whoMaySign:
      "Chiunque; solo le autorità costituite possono presentare petizioni a nome collettivo",
    alsoRequired: ["firmata da una o più persone", "lingua: non indicata nella Costituzione"],
    outcome: "Non indicato all'art. 28 (l'articolo riconosce il diritto di presentare petizioni).",
  },
  "be-chamber-petition-hearing": {
    name: "Petizione alla Camera dei rappresentanti con diritto di essere ascoltati",
    whoMaySign:
      "persone fisiche domiciliate in Belgio di almeno 16 anni (e belgi di 16 anni e più iscritti presso un posto consolare belga)",
    alsoRequired: [
      "almeno 14.500 dalla Regione fiamminga, 2.500 da Bruxelles-Capitale e 8.000 dalla Regione vallona",
      "presentata per iscritto (moduli della Camera) o elettronicamente tramite eID, con i numeri di registro nazionale dei firmatari",
      "una domanda concreta, conforme alla CEDU, di competenza federale o rivolta agli interessi federali",
      "nome, nomi, data di nascita e residenza di ogni firmatario",
      "lingua: non indicata nella legge del 2 maggio 2019 né nel regolamento della Camera",
    ],
    outcome:
      "La commissione per le petizioni verifica le condizioni; se sono soddisfatte invia la petizione alla commissione competente, che fissa l'audizione del firmatario principale (o di chi egli designa) e riferisce; la Camera può discutere la relazione in Aula. Altrimenti la commissione può rinviarla al ministro (spiegazione scritta entro sei settimane), ai difensori civici federali o a una commissione, depositarla o archiviarla.",
  },
  "be-vlg-petition": {
    name: "Parlamento fiammingo: petizione (verzoekschrift)",
    whoMaySign:
      "Chiunque; nessun requisito di età o cittadinanza; ogni firmatario firma con nome e cognome; non a nome collettivo",
    alsoRequired: [
      "firme autentiche: le petizioni via internet non sono valide",
      "una richiesta concreta sulla politica fiamminga o su un decreto; non su una sentenza o una competenza federale",
      "soglia per l'audizione: non indicata nella fonte aperta (il regolamento del Parlamento fiammingo su vlaamsparlement.be era bloccato da Cloudflare)",
      "lingua: non indicata nella fonte aperta",
    ],
    outcome:
      "Non indicato nella fonte aperta, salvo che la petizione è indirizzata al Presidente del Parlamento fiammingo.",
  },
  "be-wal-petition-hearing": {
    name: "Parlamento vallone: petizione con diritto di essere ascoltati",
    whoMaySign:
      "persone di almeno 16 anni che indicano nome, cognome, data di nascita e domicilio (la residenza in Vallonia non è indicata)",
    alsoRequired: [
      "una domanda concreta su un tema di competenza della Regione (materie dell'art. 138 della Costituzione con un decreto separato)",
      "non contraria ai diritti dell'uomo e alle libertà fondamentali",
      "lingua: non indicata nel decreto",
    ],
    outcome:
      "L'autore (primo firmatario) o un cofirmatario da lui designato è ascoltato dal Parlamento; l'autore ha diritto a una risposta entro sei mesi dalla presentazione; il Parlamento può rinviare le petizioni al Governo, che deve spiegarne il contenuto se richiesto.",
  },
  "be-bru-petition-hearing": {
    name: "Parlamento di Bruxelles: petizione con diritto di essere ascoltati",
    whoMaySign:
      "persone di almeno 16 anni domiciliate nella Regione di Bruxelles-Capitale (per la soglia dell'audizione)",
    alsoRequired: [
      "firmata almeno dal firmatario, con nome completo leggibile, domicilio e data di nascita",
      "base giuridica oltre l'art. 28 della Costituzione non indicata nella pagina",
      "lingua: non indicata nella pagina",
    ],
    outcome:
      "L'autore ha diritto di essere ascoltato; la commissione competente decide sull'ammissibilità e se la richiesta non può avere risposta o l'ha già avuta in un dibattito, è rinviata al Governo o al Collegio riunito per spiegazioni, e/o è trattata come petizione; l'autore ha diritto a una risposta al più tardi entro sei mesi.",
  },
  "br-bill": {
    name: "Presentare un progetto di legge (iniziativa legislativa)",
    whoMaySign:
      "Qualsiasi membro o commissione della Camera dei deputati, del Senato federale o del Congresso nazionale; il Presidente della Repubblica; il Supremo tribunale federale; i tribunali superiori; il Procuratore generale della Repubblica; e i cittadini, nella forma e nei casi previsti dalla Costituzione",
    cannotChange:
      "L'art. 61 §1 riserva alcuni progetti (consistenza delle forze armate, creazione di posti pubblici, organizzazione amministrativa, ecc.) all'iniziativa esclusiva del Presidente",
    outcome: "Il progetto segue il procedimento legislativo degli artt. 61–69",
  },
  "br-popular-bill": {
    name: "Iniziativa popolare di legge (iniciativa popular)",
    whoMaySign: "l'elettorato nazionale (eleitorado nacional)",
    signatureBase:
      "l'elettorato nazionale, distribuito su almeno cinque Stati con non meno dello 0,3% degli elettori di ciascuno",
    alsoRequired: [
      "il progetto deve limitarsi a un solo tema (Lei 9.709, art. 13 §1)",
      "presentato alla Camera dei deputati",
    ],
    outcome:
      "Il progetto non può essere respinto per vizio di forma; la Camera dei deputati corregge i difetti di redazione e, verificati i requisiti, gli dà corso secondo il suo regolamento interno (Lei 9.709, artt. 13 §2 e 14). Né la Costituzione né la Lei 9.709 indicano un termine per la raccolta delle firme.",
  },
  "br-constitution-amendment": {
    name: "Revisione della Costituzione",
    whoMaySign:
      "Almeno un terzo dei membri della Camera dei deputati o del Senato federale; il Presidente della Repubblica; più della metà delle assemblee legislative delle unità della Federazione, ciascuna a maggioranza relativa dei suoi membri. I cittadini stessi non hanno questo diritto.",
    alsoRequired: [
      "discussa e votata in ciascuna Camera del Congresso nazionale in due turni, approvata se ottiene tre quinti dei voti dei membri in entrambe",
      "nessuna revisione durante l'intervento federale, lo stato di difesa o lo stato d'assedio",
    ],
    cannotChange:
      "Nessuna proposta tendente ad abolire: la forma federativa dello Stato; il voto diretto, segreto, universale e periodico; la separazione dei poteri; i diritti e le garanzie individuali (art. 60 §4)",
    outcome:
      "promulgata dagli uffici di presidenza della Camera dei deputati e del Senato federale; l'art. 60 non richiede alcun referendum",
  },
  "br-plebiscite-referendum": {
    name: "Plebiscito o referendum nazionale",
    whoMaySign:
      "Proposta di almeno un terzo dei membri di una delle Camere del Congresso nazionale; indetto con decreto legislativo (il Congresso ha competenza esclusiva ad autorizzare i referendum e indire i plebisciti)",
    alsoRequired: [
      "un referendum può essere indetto entro trenta giorni dalla promulgazione della legge o del provvedimento amministrativo interessato (Lei 9.709, art. 11)",
    ],
    outcome:
      "approvato o respinto a maggioranza semplice, secondo il risultato certificato dal Tribunale superiore elettorale (Lei 9.709, art. 10); indetto un plebiscito, il progetto o il provvedimento su quella materia è sospeso fino alla proclamazione del risultato (art. 9)",
  },
  "br-petition": {
    name: "Diritto di petizione ai poteri pubblici",
    whoMaySign: "Tutti (são a todos assegurados), senza oneri",
    outcome:
      "non indicato nella disposizione; le commissioni del Congresso sono competenti a ricevere petizioni, reclami e rappresentanze di qualsiasi persona contro atti o omissioni delle autorità (art. 58 §2 IV)",
  },
  "br-acao-popular": {
    name: "Azione popolare per annullare atti pubblici dannosi (ação popular)",
    whoMaySign: "Qualsiasi cittadino (qualquer cidadão)",
    outcome:
      "un'azione giudiziaria volta ad annullare un atto lesivo del patrimonio pubblico, della moralità amministrativa, dell'ambiente o del patrimonio storico e culturale; l'attore è esente dalle spese giudiziarie salvo comprovata malafede",
  },
  "br-tcu-complaint": {
    name: "Segnalare irregolarità al Tribunale dei conti dell'Unione",
    whoMaySign: "Qualsiasi cittadino, partito politico, associazione o sindacato",
    outcome:
      "il Tribunal de Contas da União riceve la segnalazione, nella forma prevista dalla legge",
  },
  "br-constitutional-review": {
    name: "Azione diretta di incostituzionalità (ADI/ADC)",
    whoMaySign:
      "Il Presidente; gli uffici di presidenza del Senato, della Camera, di un'Assemblea legislativa statale o della Camera legislativa del Distretto federale; un governatore di Stato o del DF; il Procuratore generale; il Consiglio federale dell'Ordine degli avvocati del Brasile; un partito politico rappresentato al Congresso; una confederazione sindacale o un ente di categoria nazionale. I cittadini stessi non hanno questo diritto.",
    outcome: "il Supremo tribunale federale decide sull'azione",
  },
  "br-local-states-merge-split": {
    name: "Come gli Stati possono fondersi, suddividersi o formare nuovi Stati o Territori federali",
    whoMaySign:
      "La popolazione direttamente interessata vota in un plebiscito; il plebiscito è indetto con decreto legislativo su proposta di almeno un terzo dei membri di una delle Camere del Congresso (Lei 9.709, art. 3)",
    alsoRequired: [
      "plebiscito tenuto nello stesso giorno e alla stessa ora in ciascuno Stato interessato (Lei 9.709, art. 4)",
      "approvazione del Congresso nazionale con legge complementare, sentite le assemblee legislative, il cui parere non è vincolante (Lei 9.709, art. 4 §§1–3)",
      "per 'popolazione direttamente interessata' si intende sia la popolazione del territorio da separare sia quella del territorio che lo perde (Lei 9.709, art. 7)",
    ],
    outcome:
      "se il plebiscito è favorevole, un progetto di legge complementare è presentato in una delle Camere del Congresso; il Congresso decide con legge complementare",
    concerns: "qualsiasi Stato",
  },
  "br-local-municipalities": {
    name: "Come i comuni sono creati, fusi, incorporati o in parte trasferiti a un comune vicino",
    whoMaySign:
      "L'Assemblea legislativa dello Stato indice il plebiscito (Lei 9.709, art. 5); per il trasferimento di parte di un comune a uno confinante, l'iniziativa spetta all'Assemblea legislativa (LC 230/2026, art. 2 I)",
    alsoRequired: [
      "Studi di fattibilità comunale pubblicati in anticipo (CF, art. 18 §4)",
      "solo entro il periodo fissato dalla legge complementare federale: la LC 230/2026 fissa 15 anni dalla sua pubblicazione per il desmembramento a favore di un comune vicino, e stabilisce che tale procedura non può mai creare un nuovo comune",
      "plebiscito unico congiunto nei due comuni (LC 230/2026, art. 2, paragrafo unico)",
      "legge statale che fissa i nuovi confini se il risultato è favorevole (LC 230/2026, art. 2 IV)",
    ],
    outcome: "legge statale, previo plebiscito delle popolazioni dei comuni interessati",
    concerns: "qualsiasi comune",
  },
  "br-local-state-popular-initiative": {
    name: "Iniziativa popolare nella legislazione statale",
    whoMaySign: "Gli elettori dello Stato, come previsto dalla legge statale",
    outcome:
      "la legge (di ciascuno Stato) disciplina l'iniziativa popolare nel procedimento legislativo statale",
    concerns: "qualsiasi Stato",
  },
  "br-local-municipal-popular-initiative": {
    name: "Iniziativa popolare di progetti comunali",
    whoMaySign: "l'elettorato comunale",
    signatureBase: "l'elettorato del comune",
    outcome:
      "i progetti di interesse specifico per il comune, la città o i quartieri sono presentati al legislativo comunale",
    concerns: "qualsiasi comune",
  },
  "br-local-state-municipal-votes": {
    name: "Plebisciti e referendum statali e comunali",
    whoMaySign: "Come previsto dalla Costituzione dello Stato o dalla legge organica comunale",
    outcome: "indetti rispettivamente secondo la Costituzione dello Stato e la legge organica",
    concerns: "qualsiasi Stato o comune",
  },
  "br-local-sc-popular-bill": {
    name: "Santa Catarina: iniziativa popolare di leggi statali",
    whoMaySign: "gli elettori dello Stato",
    signatureBase:
      "gli elettori dello Stato, distribuiti su almeno venti comuni, con non meno dell'uno per cento degli elettori di ciascuno",
    outcome: "il progetto è presentato all'Assemblea legislativa",
    concerns: "Santa Catarina",
  },
  "br-local-sc-amendment": {
    name: "Santa Catarina: revisione della costituzione statale, anche per iniziativa popolare",
    whoMaySign: "gli elettori dello Stato",
    alsoBy:
      "un terzo dei membri dell'Assemblea legislativa, il Governatore, o più della metà delle Camere municipali",
    signatureBase:
      "l'elettorato statale, distribuito su almeno quaranta comuni, con non meno dell'uno per cento degli elettori di ciascuno",
    alsoRequired: [
      "discussa e votata dall'Assemblea in due turni, approvata con tre quinti dei suoi membri in entrambi",
    ],
    cannotChange:
      "nessuna proposta che offenda il principio federativo o attenti alla separazione dei poteri (art. 49 §4)",
    outcome: "promulgata dall'ufficio di presidenza dell'Assemblea legislativa",
    concerns: "Santa Catarina",
  },
  "br-local-sc-plebiscite-referendum": {
    name: "Santa Catarina: referendum e plebiscito statali",
    whoMaySign: "Una richiesta firmata da almeno due terzi dei membri dell'Assemblea legislativa",
    outcome:
      "l'Assemblea autorizza il referendum o indice il plebiscito; un referendum è obbligatorio dopo l'autorizzazione legislativa per trasferire il controllo di Celesc o più del 49% delle azioni ordinarie di Casan (art. 13 §§4–5)",
    concerns: "Santa Catarina",
  },
  "br-local-sc-municipal-initiative": {
    name: "Santa Catarina: iniziativa popolare comunale",
    whoMaySign: "l'elettorato comunale",
    signatureBase: "l'elettorato del comune",
    outcome:
      "la legge organica comunale deve prevedere l'iniziativa popolare di progetti di interesse specifico per il comune",
    concerns: "comuni di Santa Catarina",
  },
  "ar-bill": {
    name: "Presentare un progetto di legge (iniziativa legislativa)",
    whoMaySign:
      "I membri di una delle due Camere del Congresso o il potere esecutivo; i cittadini con l'iniziativa popolare dell'art. 39",
    outcome:
      "il progetto può nascere in una delle due Camere e passa all'altra per la discussione (artt. 77–78)",
  },
  "ar-popular-initiative": {
    name: "Iniziativa legislativa popolare",
    whoMaySign: "i cittadini (ciudadanos)",
    signatureBase:
      "la lista elettorale usata per l'ultima elezione dei deputati nazionali, in rappresentanza di almeno sei distretti elettorali (per una materia regionale, solo la lista delle province di quella regione, senza il requisito dei distretti); la Costituzione limita il requisito al 3% della lista nazionale",
    alsoRequired: [
      "progetto scritto, relazione illustrativa, nomi e indirizzi dei promotori, prospetto delle spese e del finanziamento, fogli di firme (Ley 24.747, art. 5)",
      "ogni foglio di raccolta riporta una sintesi verificata dal Defensor del Pueblo entro 10 giorni prima della raccolta (art. 6)",
      "la giustizia elettorale nazionale controlla un campione di almeno lo 0,5% delle firme entro 20 giorni; se il 5% o più sono false l'iniziativa è respinta (art. 7)",
      "la commissione affari costituzionali decide sull'ammissibilità formale entro 20 giorni lavorativi (art. 8)",
    ],
    cannotChange:
      "riforma costituzionale, trattati internazionali, imposte, bilancio e materia penale",
    outcome:
      "Il Congresso deve trattarla espressamente entro dodici mesi (Costituzione, art. 39; Ley 24.747, art. 11); il rigetto dell'iniziativa non è impugnabile (Ley 24.747, art. 9). La Ley 24.747 non indica un termine per la raccolta delle firme.",
  },
  "ar-binding-consultation": {
    name: "Consultazione popolare vincolante su un progetto di legge",
    whoMaySign:
      "Il Congresso, su iniziativa della Camera dei deputati; la legge di convocazione richiede la maggioranza assoluta dei membri presenti in ciascuna Camera, in seduta speciale (Ley 25.432, art. 2)",
    alsoRequired: [
      "il voto è obbligatorio (Ley 25.432, art. 3)",
      "valida solo se vota almeno il 35% dei cittadini iscritti (art. 4)",
      "tenuta 60–120 giorni dopo la pubblicazione della legge di convocazione (art. 12)",
    ],
    cannotChange:
      "progetti il cui procedimento di approvazione è regolato in modo speciale dalla Costituzione quanto alla Camera di origine o a una maggioranza qualificata (Ley 25.432, art. 1)",
    outcome:
      "un voto favorevole trasforma il progetto in legge, promulgata automaticamente; la legge di convocazione non può essere oggetto di veto; un progetto respinto non può essere ripresentato per due anni (Ley 25.432, art. 5)",
  },
  "ar-nonbinding-consultation": {
    name: "Consultazione popolare non vincolante",
    whoMaySign:
      "Il Congresso (una delle Camere, a maggioranza assoluta dei membri presenti in ciascuna) o il Presidente (decreto con l'accordo generale dei ministri), nelle rispettive competenze",
    outcome:
      "il voto non è obbligatorio; se un progetto ottiene la maggioranza assoluta dei voti validi, il Congresso deve trattarlo ed esso è iscritto all'ordine del giorno della seduta successiva della Camera dei deputati (Ley 25.432, artt. 6–8)",
  },
  "ar-constitution-reform": {
    name: "Riformare la Costituzione",
    whoMaySign:
      "Il Congresso dichiara la necessità della riforma con almeno due terzi dei suoi membri. I cittadini stessi non hanno questo diritto (l'iniziativa popolare non può riguardare la riforma costituzionale, art. 39).",
    outcome: "la riforma è realizzata solo da una Convenzione convocata a tale scopo",
  },
  "ar-petition": {
    name: "Diritto di petizione alle autorità",
    whoMaySign: "Tutti gli abitanti della Nazione, secondo le leggi che ne regolano l'esercizio",
    outcome: "non indicato nella fonte",
  },
  "ar-amparo": {
    name: "Azione di amparo, con possibile dichiarazione di incostituzionalità",
    whoMaySign: "Qualsiasi persona (toda persona)",
    outcome:
      "il giudice può dichiarare incostituzionale la norma su cui si fonda l'atto o l'omissione lesiva",
  },
  "ar-local-new-province": {
    name: "Come sono ammesse nuove province o le province riunite o divise",
    whoMaySign: "Le legislature delle province interessate e il Congresso nazionale",
    outcome:
      "il Congresso fissa i confini delle province e ne crea di nuove (art. 75 inc. 15); nessuna provincia può essere eretta all'interno di un'altra o formata da più province senza il consenso delle legislature provinciali interessate e del Congresso",
    concerns: "qualsiasi provincia",
  },
  "ar-local-provincial-powers": {
    name: "Poteri riservati e costituzioni proprie delle province",
    whoMaySign: "Ciascuna provincia, attraverso le proprie istituzioni",
    outcome:
      "le province conservano tutto il potere non delegato al governo federale, si danno istituzioni e costituzione proprie e devono assicurare l'autonomia comunale",
    concerns: "qualsiasi provincia",
  },
  "ar-local-regions": {
    name: "Come le province possono creare regioni",
    whoMaySign: "Le province",
    outcome:
      "le province possono creare regioni per lo sviluppo economico e sociale e istituire organi con poteri per raggiungere i loro fini, e concludere accordi internazionali compatibili con la politica estera nazionale, con conoscenza del Congresso",
    concerns: "qualsiasi provincia",
  },
  "ar-local-buenos-aires-city": {
    name: "Regime autonomo della Città di Buenos Aires",
    whoMaySign:
      "Gli abitanti della città eleggono rappresentanti che emanano lo Statuto organizzativo",
    outcome:
      "la città ha un governo autonomo con propri poteri di legislazione e giurisdizione; il suo capo di governo è eletto direttamente dalla popolazione",
    concerns: "Città di Buenos Aires",
  },
  "ar-local-cordoba-initiative": {
    name: "Córdoba: iniziativa popolare di leggi provinciali",
    whoMaySign: "I cittadini",
    cannotChange:
      "riforme costituzionali, approvazione di trattati, tributi, bilanci, istituzione e competenza dei tribunali",
    outcome:
      "la Legislatura esamina il progetto; la percentuale di elettori è fissata dalla legge (numero non indicato nel testo della costituzione)",
    concerns: "Córdoba",
  },
  "ar-local-cordoba-consultation": {
    name: "Córdoba: consultazione popolare e referendum",
    whoMaySign: "Secondo quanto determina la legge (non indicato nel testo della costituzione)",
    outcome:
      "qualsiasi questione di interesse generale può essere sottoposta a consultazione popolare; referendum nei casi previsti dalla Costituzione, tra cui una legge di cessione di territorio che smembri la provincia (art. 104 inc. 8) e la fusione di comuni (art. 104 inc. 10)",
    concerns: "Córdoba",
  },
  "ar-local-cordoba-municipal-rights": {
    name: "Córdoba: carte comunali con iniziativa, referendum e revoca",
    whoMaySign:
      "Gli elettori delle città che adottano una Carta organica (le città riconosciute dalla legge possono dettare le proprie carte, art. 181)",
    outcome: "le Carte organiche devono garantire i diritti di iniziativa, referendum e revoca",
    concerns: "comuni di Córdoba",
  },
  "ar-local-cordoba-reform": {
    name: "Córdoba: riforma della costituzione provinciale",
    whoMaySign:
      "La Legislatura, con due terzi di tutti i suoi membri; l'Esecutivo non può avviarla né porvi il veto. I cittadini stessi non hanno questo diritto (l'iniziativa popolare esclude la riforma costituzionale, art. 31).",
    outcome:
      "una Convenzione eletta direttamente dal popolo, con rappresentanza proporzionale, realizza la riforma sui punti indicati",
    concerns: "Córdoba",
  },
  "cl-bill": {
    name: "Presentare un progetto di legge (iniziativa legislativa)",
    whoMaySign:
      "Il Presidente della Repubblica (mensaje) o qualsiasi membro di una delle due Camere (moción; non più di dieci deputati o cinque senatori possono firmarla). I cittadini stessi non hanno questo diritto.",
    cannotChange:
      "i progetti che modificano la divisione politica o amministrativa del paese, l'amministrazione finanziaria o di bilancio e altre materie elencate sono di iniziativa esclusiva del Presidente",
    outcome: "il progetto segue il procedimento legislativo degli artt. 65–75",
  },
  "cl-constitution-reform": {
    name: "Riformare la Costituzione",
    whoMaySign:
      "Il Presidente della Repubblica o qualsiasi membro del Congresso nazionale. I cittadini stessi non hanno questo diritto.",
    alsoRequired: [
      "quattro settimi dei deputati e senatori in carica in ciascuna Camera (art. 127)",
    ],
    outcome:
      "se il Presidente respinge l'intera riforma ed entrambe le Camere insistono con due terzi, il Presidente deve promulgarla a meno che non consulti la cittadinanza con un plebiscito; il plebiscito si tiene 120 giorni dopo il decreto di convocazione e il testo approvato è promulgato entro cinque giorni (artt. 128–129). Le votazioni popolari possono essere indette solo per le elezioni e i plebisciti espressamente previsti dalla Costituzione (art. 15).",
  },
  "cl-petition": {
    name: "Diritto di presentare petizioni all'autorità",
    whoMaySign: "Tutte le persone (la Costituzione lo assicura a tutte le persone, art. 19)",
    outcome: "non indicato nella fonte",
  },
  "cl-constitutional-review": {
    name: "Inapplicabilità e incostituzionalità di una disposizione di legge",
    whoMaySign:
      "Inapplicabilità: qualsiasi parte di una causa pendente o il giudice che la conosce; incostituzionalità: azione pubblica (chiunque) una volta dichiarata inapplicabile la disposizione",
    outcome:
      "il Tribunale costituzionale può dichiarare una disposizione inapplicabile nel caso (maggioranza dei membri) e, successivamente, incostituzionale (quattro quinti dei membri)",
  },
  "cl-local-regions-communes": {
    name: "Come regioni, province e comuni sono creati, soppressi o ridelimitati",
    whoMaySign:
      "Il Presidente della Repubblica ha l'iniziativa esclusiva dei progetti che modificano la divisione politica o amministrativa (art. 65)",
    outcome:
      "creazione, soppressione e denominazione di regioni, province e comuni, modifiche dei loro confini e fissazione dei capoluoghi sono materia di legge organica costituzionale",
    concerns: "qualsiasi regione",
  },
  "cl-local-regional-government": {
    name: "Elezione del governatore regionale e del consiglio regionale",
    whoMaySign: "Gli elettori della regione",
    outcome:
      "il governatore regionale è eletto a suffragio universale diretto e deve ottenere almeno il 40% dei voti validi, altrimenti si va al ballottaggio; mandato di quattro anni, rieleggibile una volta consecutivamente; anche i consiglieri sono eletti direttamente (art. 113)",
    concerns: "qualsiasi regione",
  },
  "cl-local-competence-transfer": {
    name: "Come una regione può ottenere competenze trasferite",
    whoMaySign: "Il Presidente della Repubblica, d'ufficio o su richiesta di un governo regionale",
    cannotChange:
      "solo competenze in pianificazione territoriale, promozione delle attività produttive e sviluppo sociale e culturale; le richieste al di fuori di questi ambiti sono dichiarate inammissibili (Ley 19.175, art. 21 ter, inserito dalla Ley 21.074)",
    outcome:
      "il Presidente trasferisce, in via temporanea o definitiva, una o più competenze di ministeri e servizi pubblici a uno o più governi regionali",
    concerns: "qualsiasi regione",
  },
  "cl-local-special-territories": {
    name: "Territori speciali: Isola di Pasqua e Juan Fernández",
    whoMaySign: "Il Congresso, con legge organica costituzionale",
    outcome:
      "il loro governo e la loro amministrazione sono regolati da statuti speciali stabiliti da leggi organiche costituzionali",
    concerns: "Rapa Nui (Isola di Pasqua) e arcipelago Juan Fernández",
  },
  "cl-local-municipal-plebiscite": {
    name: "Plebiscito comunale, anche su richiesta dei cittadini",
    whoMaySign: "i cittadini abilitati a votare nel comune",
    alsoBy:
      "il sindaco con l'accordo del consiglio, due terzi dei consiglieri, o il consiglio della società civile con ratifica di due terzi dei consiglieri",
    signatureBase:
      "i cittadini che hanno votato alle ultime elezioni comunali (al 31 dicembre dell'anno precedente)",
    alsoRequired: [
      "le firme sono apposte davanti a un notaio o a un ufficiale dello stato civile",
      "materie di amministrazione locale di competenza comunale: investimenti specifici, piano di sviluppo comunale, piano regolatore, o altre di interesse locale (art. 99)",
      "il sindaco emana il decreto di convocazione entro dieci giorni; il voto si tiene 120 giorni dopo la sua pubblicazione (art. 101)",
      "non negli 8 mesi prima o nei 2 mesi dopo un'elezione popolare, né in un anno di elezioni comunali, né due volte sullo stesso tema in un mandato del sindaco (art. 102)",
    ],
    outcome:
      "l'esito vincola l'autorità comunale se partecipa più del 50% dei cittadini abilitati a votare nel comune",
    concerns: "qualsiasi comune",
  },
  "fr-bill": {
    name: "Presentare un progetto di legge",
    whoMaySign:
      "Il Primo ministro e i membri del Parlamento; i cittadini stessi non hanno questo diritto",
    outcome:
      "I progetti del governo sono deliberati in Consiglio dei ministri dopo il parere del Conseil d'État e depositati in una delle due assemblee.",
  },
  "fr-shared-initiative-referendum": {
    name: "Referendum di iniziativa condivisa (RIP)",
    whoMaySign: "gli elettori iscritti nelle liste elettorali",
    signatureBase: "gli elettori iscritti nelle liste elettorali",
    alsoRequired: [
      "un quinto dei membri del Parlamento deve avviarlo, sotto forma di proposta di legge (proposition de loi)",
      "l'oggetto deve essere tra quelli dell'art. 11 comma 1: organizzazione dei poteri pubblici, riforme della politica economica, sociale o ambientale della nazione e dei servizi pubblici che vi concorrono, o ratifica di un trattato che incide sul funzionamento delle istituzioni",
      "il Conseil constitutionnel verifica le condizioni e fissa il numero di sostenitori; per la proposta Aéroports de Paris del 2019 l'ha fissato in 4.717.396 (Décision n° 2019-1 RIP, https://www.conseil-constitutionnel.fr/decision/2019/20191RIP.htm)",
      "periodo di raccolta: non indicato nella Costituzione; è fissato dalla legge organica (legifrance.gouv.fr ha rifiutato la richiesta, quindi non letta)",
    ],
    cannotChange:
      "Non può abrogare una disposizione legislativa promulgata da meno di un anno; dopo un rigetto da parte del popolo, nessuna nuova proposta sullo stesso tema per due anni.",
    outcome:
      "Se la proposta non è stata esaminata dalle due assemblee entro il termine fissato dalla legge organica, il Presidente della Repubblica la sottopone a referendum; se è approvata, il Presidente promulga la legge entro quindici giorni.",
  },
  "fr-constitution": {
    name: "Revisione della Costituzione",
    whoMaySign:
      "Il Presidente della Repubblica su proposta del Primo ministro e i membri del Parlamento; i cittadini stessi non hanno questo diritto",
    alsoRequired: [
      "votata dalle due assemblee in termini identici",
      "poi approvata per referendum, salvo che il Presidente sottoponga un progetto del governo al Parlamento riunito in Congresso, dove sono richiesti i tre quinti dei voti espressi",
    ],
    cannotChange:
      "Nessuna revisione può essere avviata o proseguita quando è minacciata l'integrità del territorio; la forma repubblicana di governo non può essere oggetto di revisione.",
    outcome:
      "La revisione è definitiva dopo l'approvazione per referendum, o con tre quinti dei voti espressi nel Congresso.",
  },
  "fr-cese-petition": {
    name: "Petizione al Consiglio economico, sociale e ambientale",
    whoMaySign: "chiunque, alle condizioni di una legge organica (non letta)",
    alsoRequired: [
      "la petizione deve essere rivolta al CESE sulla sua piattaforma (petitions.lecese.fr); la cifra di 150.000 proviene dalla pagina del CESE stesso, il termine e le condizioni dei firmatari sono fissati dalla legge organica, che non è stata letta",
    ],
    outcome:
      "Dopo l'esame della petizione, il Consiglio comunica al Governo e al Parlamento il seguito che propone di darle.",
  },
  "fr-senate-petition": {
    name: "Petizione online al Senato",
    whoMaySign: "firmatari identificati tramite FranceConnect",
    outcome:
      "Quando una petizione raggiunge 100.000 firme la Conferenza dei presidenti la esamina; può decidere un seguito (ad esempio una missione conoscitiva, un dibattito o una proposta di legge) o nessuna azione. Le petizioni decadono sei mesi dopo la pubblicazione.",
  },
  "fr-assembly-petition": {
    name: "Petizione all'Assemblea nazionale",
    whoMaySign:
      "Chiunque; le petizioni sono richieste o suggerimenti scritti, in francese, con un titolo",
    alsoRequired: [
      "base giuridica: art. 4 dell'Ordonnance 58-1100 del 17 novembre 1958 e artt. 147–151 del Règlement dell'Assemblea (il Règlement stesso non è stato aperto; nessuna soglia indicata nella fonte letta)",
    ],
    outcome:
      "Non indicato nella fonte letta (il Règlement disciplina l'assegnazione a una commissione e l'eventuale dibattito).",
  },
  "fr-qpc": {
    name: "Questione prioritaria di costituzionalità (QPC)",
    whoMaySign: "Una parte di un procedimento pendente davanti a un giudice",
    alsoRequired: ["la questione è trasmessa dal Conseil d'État o dalla Cour de cassation"],
    outcome:
      "Il Conseil constitutionnel decide se la disposizione legislativa lede i diritti e le libertà garantiti dalla Costituzione.",
  },
  "fr-local-petition-consultation": {
    name: "Petizione degli elettori per una consultazione locale o un punto all'ordine del giorno",
    whoMaySign: "gli elettori iscritti nelle liste elettorali",
    signatureBase:
      "gli elettori di un comune (5%, un ventesimo, nelle altre collettività territoriali)",
    alsoRequired: [
      "la questione deve rientrare nelle decisioni dell'assemblea",
      "ogni trimestre un elettore può firmare una sola richiesta di consultazione per la stessa collettività",
      "la petizione può anche chiedere all'assemblea di deliberare in un dato senso su qualsiasi questione di sua competenza (L1112-16 II)",
    ],
    outcome:
      "Il sindaco o il presidente ne informa l'assemblea alla seduta successiva; la decisione di tenere la consultazione, o di deliberare, spetta all'assemblea. La consultazione è solo consultiva (L1112-17), dopo di che decide l'autorità competente (L1112-20).",
    concerns: "qualsiasi comune, dipartimento, regione o altra collectivité territoriale",
  },
  "fr-local-decision-referendum": {
    name: "Referendum locale decisionale",
    whoMaySign:
      "Indetto dall'assemblea deliberante della collettività (o su proposta dell'esecutivo per i propri atti); i cittadini non hanno il diritto di avviarlo da sé",
    alsoRequired: [
      "il voto si tiene almeno due mesi dopo la trasmissione della delibera al rappresentante dello Stato, che può deferirla al tribunale amministrativo entro dieci giorni",
    ],
    outcome:
      "Il progetto è approvato se ha votato almeno la metà degli elettori iscritti e ottiene la maggioranza dei voti espressi; ha allora valore di delibera dell'assemblea o di atto del suo esecutivo.",
    concerns: "qualsiasi collectivité territoriale",
  },
  "fr-local-special-status-consultation": {
    name: "Consultare gli elettori sulla creazione di una collettività a statuto speciale o sulla modifica dei confini",
    whoMaySign: "Decisa per legge (Parlamento); i cittadini non hanno il diritto di avviarla",
    outcome:
      "Gli elettori delle collettività interessate possono essere consultati; la creazione o riorganizzazione avviene per legge.",
    concerns: "qualsiasi collectivité territoriale",
  },
  "fr-local-experimentation": {
    name: "Deroga sperimentale alle leggi da parte di una collettività",
    whoMaySign:
      "Le collectivités territoriales o i loro raggruppamenti, quando una legge o un regolamento lo prevede",
    cannotChange:
      "Non quando sono in gioco le condizioni essenziali per l'esercizio di una libertà pubblica o di un diritto costituzionalmente garantito.",
    outcome:
      "La collettività può derogare, in via sperimentale e per un oggetto e una durata limitati, alle leggi o ai regolamenti che disciplinano l'esercizio delle sue competenze.",
    concerns: "qualsiasi collectivité territoriale",
  },
  "fr-local-overseas-status-change": {
    name: "Collettività d'oltremare che passa dallo statuto dell'art. 73 a quello dell'art. 74, o viceversa",
    whoMaySign:
      "Consultazione decisa dal Presidente della Repubblica su proposta del Governo o su proposta congiunta delle due assemblee",
    alsoRequired: ["il cambiamento è deciso da una legge organica dopo il consenso degli elettori"],
    outcome:
      "Nessun passaggio da un regime all'altro può avvenire senza il previo consenso degli elettori della collettività o della parte interessata.",
    concerns:
      "Guadeloupe, Guyane, Martinique, La Réunion, Mayotte, Saint-Barthélemy, Saint-Martin, Saint-Pierre-et-Miquelon, Wallis-et-Futuna, Polinesia francese",
  },
  "fr-local-overseas-single-assembly": {
    name: "Dipartimento e regione d'oltremare che si fondono in una collettività o un'assemblea unica",
    whoMaySign:
      "Consultazione nelle forme dell'art. 72-4 comma 2 (Presidente della Repubblica, su proposta del Governo o delle due assemblee)",
    outcome:
      "La creazione per legge di una collettività che sostituisce un dipartimento e una regione, o di un'unica assemblea deliberante per entrambi, richiede il consenso degli elettori lì iscritti.",
    concerns: "dipartimenti e regioni d'oltremare (art. 73)",
  },
  "fr-local-overseas-own-rules": {
    name: "Regione o dipartimento d'oltremare abilitato a fissare regole proprie",
    whoMaySign:
      "La collettività interessata lo chiede; l'abilitazione è data per legge o regolamento",
    cannotChange:
      "Cittadinanza, diritti civici, garanzie delle libertà pubbliche, stato e capacità delle persone, organizzazione della giustizia, diritto e procedura penale, politica estera, difesa, sicurezza e ordine pubblico, moneta, credito e cambi, diritto elettorale.",
    outcome:
      "La collettività può adattare le leggi, o fissare regole proprie in un numero limitato di materie.",
    concerns: "dipartimenti e regioni d'oltremare (art. 73), salvo La Réunion per il comma 3",
  },
  "fr-local-corsica-proposals": {
    name: "L'Assemblea di Corsica propone modifiche a leggi e regolamenti",
    whoMaySign:
      "L'Assemblée de Corse, di propria iniziativa, su richiesta del consiglio esecutivo o del Primo ministro",
    alsoRequired: [
      "statuto della Corsica: dal 1° gennaio 2018 la Collectivité de Corse è una collettività a statuto speciale ai sensi dell'art. 72 della Costituzione, al posto della precedente collectivité territoriale de Corse e dei due dipartimenti (CGCT L4421-1)",
      "la Collectivité può anche chiedere, con delibera motivata, di essere abilitata dal legislatore a fissare regole adattate all'isola (L4422-16 II)",
      "un progetto di legge costituzionale «pour une Corse autonome au sein de la République» (nuovo art. 72-5) è stato approvato dall'Assemblea nazionale in prima lettura il 23 giugno 2026, respinto dal Senato in prima lettura (26 ottobre 2026) e depositato in seconda lettura all'Assemblea il 28 ottobre 2026 (n° 3423), assegnato alla commissione Leggi — vedi esempi",
    ],
    outcome:
      "Le proposte vanno al Primo ministro, al rappresentante dello Stato e (per quelle legislative) ai presidenti dell'Assemblea nazionale e del Senato; il Primo ministro ne accusa ricevuta e una relazione pubblica annuale indica il seguito dato; le proposte sono pubblicate nel Journal officiel (L4422-17).",
    concerns: "Corsica",
  },
  "it-bill": {
    name: "Presentare un progetto di legge",
    whoMaySign:
      "Il Governo, ciascun membro delle Camere, gli organi ed enti ai quali sia conferita da legge costituzionale (inclusi i Consigli regionali, art. 121) e il popolo (vedi it-popular-bill)",
    outcome: "La proposta va alle Camere.",
  },
  "it-popular-bill": {
    name: "Proposta di legge di iniziativa popolare",
    whoMaySign: "elettori iscritti nelle liste elettorali",
    alsoRequired: [
      "un progetto redatto in articoli, accompagnato da una relazione illustrativa",
      "fogli vidimati non oltre sei mesi prima della presentazione della proposta (L. 352/1970 art. 49)",
      "depositata presso il Presidente di una delle due Camere, che verifica le firme (L. 352/1970 art. 48)",
    ],
    outcome:
      "La Camera che la riceve verifica e computa le firme; la proposta è poi all'esame del Parlamento.",
  },
  "it-abrogative-referendum": {
    name: "Referendum abrogativo",
    whoMaySign: "elettori",
    alsoBy: "cinque Consigli regionali",
    alsoRequired: [
      "firme depositate presso la Corte di cassazione entro tre mesi dalla vidimazione dei fogli (L. 352/1970 art. 28)",
      "richieste depositate ogni anno dal 1° gennaio al 30 settembre (L. 352/1970 art. 32)",
      "ammissibilità decisa dalla Corte costituzionale",
    ],
    cannotChange:
      "Leggi tributarie e di bilancio, di amnistia e di indulto, di autorizzazione a ratificare trattati internazionali.",
    outcome:
      "È indetto il referendum; la proposta è approvata se ha partecipato alla votazione la maggioranza degli aventi diritto e se è raggiunta la maggioranza dei voti validamente espressi.",
  },
  "it-petition": {
    name: "Petizione alle Camere",
    whoMaySign: "Tutti i cittadini",
    outcome:
      "Non indicato nella Costituzione (trattata secondo il regolamento di ciascuna Camera).",
  },
  "it-constitution": {
    name: "Revisione della Costituzione (e referendum confermativo)",
    whoMaySign: "elettori, entro tre mesi dalla pubblicazione",
    alsoBy: "un quinto dei membri di una Camera o cinque Consigli regionali",
    alsoRequired: [
      "due successive deliberazioni di ciascuna Camera ad intervallo non minore di tre mesi, maggioranza assoluta dei componenti nella seconda votazione",
    ],
    outcome:
      "Se è chiesto il referendum, la legge non è promulgata se non è approvata dalla maggioranza dei voti validi; non si fa luogo a referendum se ciascuna Camera l'ha approvata a maggioranza di due terzi nella seconda votazione.",
  },
  "it-local-special-statute": {
    name: "Autonomia speciale (cinque regioni)",
    whoMaySign:
      "Statuti speciali adottati con legge costituzionale (chi può proporne la modifica è indicato in ciascuno statuto)",
    outcome:
      "Queste regioni dispongono di forme e condizioni particolari di autonomia, secondo i rispettivi statuti speciali.",
    concerns:
      "Friuli Venezia Giulia, Sardegna, Sicilia, Trentino-Alto Adige/Südtirol (Province autonome di Trento e di Bolzano), Valle d'Aosta/Vallée d'Aoste",
  },
  "it-local-differentiated-autonomy": {
    name: "Come una regione ordinaria può ottenere ulteriori forme di autonomia (autonomia differenziata)",
    whoMaySign: "La Regione interessata prende l'iniziativa, sentiti gli enti locali",
    alsoRequired: [
      "un'intesa tra lo Stato e la Regione, approvata dalle Camere a maggioranza assoluta dei componenti",
      "solo le materie dell'art. 117 comma 3 e, del secondo comma, le lettere l) (limitatamente all'organizzazione della giustizia di pace), n) e s)",
      "procedura della L. 86/2024 art. 2: l'atto di iniziativa della Regione va al Presidente del Consiglio e al Ministro per gli affari regionali; negoziato, schema di intesa preliminare approvato dal Consiglio dei ministri, parere della Conferenza unificata (60 giorni), atti di indirizzo parlamentari (90 giorni), intesa definitiva approvata dalla Regione, poi un disegno di legge del governo alle Camere",
      "la sentenza 192/2024 della Corte costituzionale ha dichiarato illegittime parti della L. 86/2024: i trasferimenti devono riguardare specifiche funzioni, non intere materie, e l'iniziativa regionale deve essere giustificata alla luce del principio di sussidiarietà (note di Normattiva; pagina della sentenza https://www.cortecostituzionale.it/scheda-pronuncia/2024/192)",
    ],
    outcome:
      "Ulteriori forme e condizioni particolari di autonomia possono essere attribuite alla Regione con legge dello Stato.",
    concerns: "qualsiasi regione a statuto ordinario (ad es. Liguria, Lombardia, Veneto)",
  },
  "it-local-regional-statute-referendum": {
    name: "Referendum sullo statuto di una regione ordinaria",
    whoMaySign: "gli elettori della Regione",
    alsoBy: "un quinto del Consiglio regionale",
    signatureBase: "gli elettori della Regione (un cinquantesimo)",
    alsoRequired: [
      "lo statuto è approvato dal Consiglio regionale a maggioranza assoluta con due deliberazioni successive ad intervallo non minore di due mesi",
    ],
    outcome:
      "Lo statuto non è promulgato se non è approvato dalla maggioranza dei voti validi. Ciascuno statuto regola l'esercizio del diritto di iniziativa e del referendum su leggi e provvedimenti amministrativi della Regione.",
    concerns: "qualsiasi regione a statuto ordinario",
  },
  "it-local-new-region": {
    name: "Fusione di regioni o creazione di una nuova regione",
    whoMaySign:
      "Ne fanno richiesta tanti Consigli comunali che rappresentino almeno un terzo delle popolazioni interessate",
    alsoRequired: [
      "la nuova Regione deve avere un minimo di un milione d'abitanti",
      "la proposta deve essere approvata con referendum dalla maggioranza delle popolazioni stesse",
      "una legge costituzionale, sentiti i Consigli regionali",
    ],
    outcome: "La fusione o la creazione è disposta con legge costituzionale.",
    concerns: "qualsiasi regione",
  },
  "it-local-move-province-commune": {
    name: "Una provincia o un comune che passa da una regione a un'altra",
    whoMaySign: "Le Province e i Comuni che ne facciano richiesta",
    alsoRequired: [
      "approvazione della maggioranza delle popolazioni della Provincia o delle Province e del Comune o dei Comuni interessati, espressa mediante referendum",
      "una legge della Repubblica, sentiti i Consigli regionali",
    ],
    outcome: "La Provincia o il Comune è staccato da una Regione e aggregato a un'altra con legge.",
    concerns: "qualsiasi provincia o comune",
  },
  "it-local-provinces-communes": {
    name: "Nuove province, nuovi comuni e modifica delle circoscrizioni in una regione",
    whoMaySign:
      "Province: su iniziativa dei Comuni; Comuni: la Regione, sentite le popolazioni interessate",
    outcome:
      "Mutamenti provinciali con leggi della Repubblica; nuovi Comuni e circoscrizioni comunali con legge regionale.",
    concerns: "qualsiasi regione",
  },
  "it-local-liguria-popular-initiative": {
    name: "Liguria: iniziativa popolare per una legge regionale",
    whoMaySign: "elettori della Regione",
    alsoBy:
      "almeno dieci Comuni o uno o più Comuni che rappresentino almeno 50.000 abitanti, una Provincia o la Città metropolitana",
    cannotChange:
      "Organizzazione degli organi e uffici regionali, stato giuridico dei consiglieri regionali, bilancio, tributi, finanza, vincoli paesaggistici e ambientali, accordi internazionali della Regione e attuazione del diritto dell'UE (art. 10).",
    outcome:
      "L'Assemblea Legislativa deve deliberare in via definitiva entro un anno dalla presentazione; l'iniziativa non decade con la fine della legislatura.",
    concerns: "Liguria",
  },
  "it-local-liguria-abrogative-referendum": {
    name: "Liguria: referendum abrogativo regionale",
    whoMaySign: "gli iscritti alle liste elettorali delle ultime elezioni regionali",
    signatureBase: "gli iscritti alle liste elettorali delle ultime elezioni regionali",
    alsoRequired: [
      "l'ammissibilità è decisa dall'Ufficio di Presidenza del Consiglio regionale prima dell'inizio della raccolta delle firme, entro venti giorni (art. 10)",
      "nessuna richiesta nell'anno precedente la scadenza dell'Assemblea né nei sei mesi successivi all'indizione delle elezioni",
      "non più di tre quesiti per tornata",
    ],
    cannotChange: "Le materie escluse dall'art. 10 comma 1 e le disposizioni statutarie.",
    outcome:
      "Il Presidente della Giunta regionale indice il referendum; la proposta è approvata se ha partecipato alla votazione la maggioranza degli aventi diritto e se si è raggiunta la maggioranza dei voti validi; se respinta, la stessa richiesta non può essere ripresentata per cinque anni.",
    concerns: "Liguria",
  },
  "it-local-liguria-consultative-referendum": {
    name: "Liguria: referendum consultivo (obbligatorio per nuovi comuni e modifiche delle circoscrizioni)",
    whoMaySign:
      "Promosso dall'Assemblea Legislativa a maggioranza assoluta dei componenti; i cittadini non hanno il diritto di avviarlo",
    outcome:
      "Il referendum deve essere indetto entro sei mesi dalla deliberazione dell'Assemblea; le proposte di legge sull'istituzione di nuovi Comuni o sui mutamenti delle circoscrizioni e denominazioni comunali sono sempre sottoposte alle popolazioni interessate.",
    concerns: "Liguria",
  },
  "it-local-sardinia-popular-initiative": {
    name: "Sardegna: iniziativa popolare e referendum regionali",
    whoMaySign: "gli elettori della Regione",
    alsoBy: "un quinto dei componenti del Consiglio regionale",
    signatureBase:
      "gli elettori della Regione (un cinquantesimo), per il referendum sulla legge sulla forma di governo",
    alsoRequired: [
      "l'iniziativa delle leggi spetta anche al popolo sardo (Statuto art. 28)",
      "la legge sulla forma di governo (legge «statutaria») disciplina l'iniziativa popolare e il referendum regionale abrogativo, propositivo e consultivo",
      "se tale legge è stata approvata con i due terzi del Consiglio, il referendum richiede un trentesimo degli aventi diritto al voto",
    ],
    outcome:
      "La legge sulla forma di governo sottoposta a referendum non è promulgata se non è approvata dalla maggioranza dei voti validi.",
    concerns: "Sardegna",
  },
  "it-local-sardinia-statute-change": {
    name: "Sardegna: modificare lo statuto speciale (e le sue competenze)",
    whoMaySign: "elettori",
    alsoBy: "il Consiglio regionale",
    alsoRequired: [
      "si applica il procedimento stabilito dall'art. 138 per le leggi costituzionali",
      "i progetti del Governo o del Parlamento sono comunicati al Consiglio regionale, che esprime il parere entro due mesi; se il parere è contrario dopo l'approvazione in prima deliberazione da una Camera, il Presidente della Regione può indire un referendum consultivo",
      "le competenze legislative della Regione sono elencate all'art. 3 (ad es. enti locali, agricoltura e foreste, urbanistica, caccia e pesca, turismo)",
    ],
    cannotChange: "Le modificazioni approvate non sono comunque sottoposte a referendum nazionale.",
    outcome: "Lo Statuto è modificato con legge costituzionale della Repubblica.",
    concerns: "Sardegna",
  },
  "it-local-trentino-suedtirol-statute-change": {
    name: "Trentino-Alto Adige/Südtirol: modificare lo statuto di autonomia",
    whoMaySign:
      "Anche il Consiglio regionale, su proposta dei Consigli delle Province autonome di Trento e di Bolzano; i cittadini stessi non hanno questo diritto",
    alsoRequired: [
      "i progetti di modifica sono sottoposti all'intesa, a maggioranza assoluta, del Consiglio regionale e dei Consigli provinciali sul testo approvato in prima deliberazione; in mancanza di intesa entro sessanta giorni le Camere possono adottarli a maggioranza assoluta nella seconda votazione, senza ridurre l'autonomia già riconosciuta (testo in vigore dal 23 giugno 2026, dopo la legge costituzionale 18 maggio 2026 n. 2)",
    ],
    cannotChange: "Le modificazioni approvate non sono comunque sottoposte a referendum nazionale.",
    outcome: "Lo Statuto è modificato con legge costituzionale.",
    concerns: "Trentino-Alto Adige/Südtirol (Province autonome di Trento e di Bolzano)",
  },
  "it-local-bolzano-trento-provincial-initiative-referendum": {
    name: "Bolzano/Trento: iniziativa popolare e referendum provinciali",
    whoMaySign: "gli elettori della Provincia",
    alsoBy: "un quinto dei componenti del Consiglio provinciale",
    signatureBase: "gli elettori della Provincia (un cinquantesimo)",
    alsoRequired: [
      "la legge provinciale sulla forma di governo disciplina l'iniziativa popolare delle leggi provinciali e il referendum provinciale abrogativo, propositivo e consultivo",
      "se approvata con i due terzi del Consiglio provinciale, la richiesta richiede un quindicesimo degli aventi diritto al voto",
    ],
    outcome:
      "La legge sottoposta a referendum non è promulgata se non è approvata dalla maggioranza dei voti validi.",
    concerns: "Province autonome di Bolzano/Südtirol e di Trento",
  },
  "at-bill": {
    name: "Presentare un progetto di legge",
    whoMaySign:
      "I membri del Nationalrat, il Bundesrat o un terzo dei suoi membri, il Governo federale; i cittadini agiscono tramite un Volksbegehren (vedi at-volksbegehren)",
    outcome: "La proposta va al Nationalrat.",
  },
  "at-volksbegehren": {
    name: "Iniziativa popolare (Volksbegehren)",
    whoMaySign:
      "persone aventi diritto di voto per il Nationalrat l'ultimo giorno del periodo di registrazione",
    alsoRequired: [
      "oppure un sesto degli elettori di ciascuno di tre Länder",
      "per avviarla: dichiarazioni di sostegno di elettori pari all'uno per mille della popolazione residente in Austria all'ultimo censimento (VoBeG § 3(2))",
      "periodo di registrazione di norma di otto giorni consecutivi (VoBeG § 6(3)); le dichiarazioni di sostegno date prima valgono come registrazioni (VoBeG § 5(4))",
      "deve riguardare una materia da regolare con legge federale; può essere formulata come progetto di legge",
    ],
    outcome:
      "L'autorità elettorale federale lo sottopone al Nationalrat; i Volksbegehren hanno priorità all'ordine del giorno, l'esame in commissione deve iniziare entro un mese dall'assegnazione e la relazione è dovuta dopo altri quattro mesi (GOG-NR § 24).",
  },
  "at-volksabstimmung": {
    name: "Referendum su una legge approvata dal Nationalrat (Volksabstimmung)",
    whoMaySign:
      "Il Nationalrat con deliberazione, o la maggioranza dei suoi membri; i cittadini non hanno il diritto di indirlo",
    outcome: "Decide la maggioranza assoluta dei voti validi (art. 45).",
  },
  "at-constitution": {
    name: "Revisione della Costituzione federale",
    whoMaySign:
      "Il Nationalrat (due terzi, con la presenza di metà dei membri); i cittadini stessi non hanno questo diritto (un Volksbegehren può proporla)",
    alsoRequired: [
      "il Bundesrat deve consentire con due terzi quando è limitata la competenza legislativa o esecutiva dei Länder",
      "una revisione totale va sempre a referendum dell'intero popolo federale; una parziale solo se lo chiede un terzo dei membri del Nationalrat o del Bundesrat",
    ],
    outcome: "Adottata come legge costituzionale, dopo l'eventuale referendum richiesto.",
  },
  "at-volksbefragung": {
    name: "Consultazione popolare (Volksbefragung)",
    whoMaySign:
      "Il Nationalrat, su mozione dei suoi membri o del Governo federale dopo l'esame della Commissione principale; i cittadini non hanno il diritto di indirla",
    cannotChange:
      "Le elezioni e le questioni su cui deve decidere un giudice o un'autorità amministrativa.",
    outcome:
      "L'autorità elettorale federale trasmette il risultato al Nationalrat e al Governo federale.",
  },
  "at-buergerinitiative": {
    name: "Iniziativa civica parlamentare (Bürgerinitiative) e petizione",
    whoMaySign:
      "cittadini austriaci dai 16 anni in su (il primo firmatario iscritto nelle liste elettorali)",
    alsoBy: "un membro del Nationalrat, come petizione",
    alsoRequired: [
      "deve essere presentata per iscritto e riguardare una materia federale per legislazione o esecuzione",
    ],
    outcome: "Il Presidente la assegna alla Commissione per le petizioni e le iniziative civiche.",
  },
  "at-individualantrag": {
    name: "Ricorso individuale alla Corte costituzionale contro una legge",
    whoMaySign:
      "Una persona che afferma di essere lesa direttamente nei propri diritti dall'incostituzionalità, quando la legge ha avuto effetto per lei senza una decisione giudiziaria o un provvedimento amministrativo; anche una parte di un processo di primo grado in appello",
    outcome: "Il Verfassungsgerichtshof decide sull'incostituzionalità della legge.",
  },
  "at-local-land-powers": {
    name: "Competenze che restano ai Länder e la costituzione propria di un Land",
    whoMaySign:
      "Il Landtag (una legge costituzionale del Land richiede in Tirolo i due terzi dei voti espressi, Tiroler Landesordnung art. 38(2))",
    cannotChange:
      "Una costituzione del Land può essere modificata solo nella misura in cui non incida sulla Costituzione federale (art. 99).",
    outcome:
      "Le materie non espressamente attribuite alla Federazione restano nella sfera autonoma dei Länder; ogni Land può modificare la propria costituzione con legge costituzionale del Land.",
    concerns: "qualsiasi Land",
  },
  "at-local-boundary-change": {
    name: "Modificare i confini tra i Länder",
    whoMaySign: "La Federazione e i Länder interessati, con leggi concordanti",
    alsoRequired: [
      "la decisione del Nationalrat richiede la presenza di metà dei membri e i due terzi dei voti espressi, salvo per le rettifiche di confine",
      "i trattati che modificano il confine federale richiedono il consenso dei Länder interessati",
    ],
    outcome: "Il confine cambia quando le leggi concordanti federale e del Land sono in vigore.",
    concerns: "qualsiasi Land",
  },
  "at-local-tirol-volksbegehren": {
    name: "Tirolo: iniziativa popolare del Land (Volksbegehren)",
    whoMaySign: "persone aventi diritto di voto per il Landtag",
    alsoBy: "almeno 40 comuni, o la città di Innsbruck, con delibera del consiglio comunale",
    alsoRequired: [
      "può essere un progetto di legge o una semplice proposta; deve essere motivata",
      "procedura disciplinata da legge del Land (termine non indicato nella Landesordnung)",
    ],
    outcome:
      "Il governo del Land deve sottoporla senza indugio al Landtag; se una legge basata su di essa è stata respinta in una Volksabstimmung, la stessa questione non può essere riproposta per cinque anni.",
    concerns: "Tirolo",
  },
  "at-local-tirol-volksabstimmung": {
    name: "Tirolo: referendum su una legge approvata dal Landtag",
    whoMaySign: "persone aventi diritto di voto per il Landtag",
    alsoBy: "il Landtag, o almeno 40 comuni con delibera del consiglio comunale",
    cannotChange:
      "Le leggi per evitare un danno evidente e irreparabile, le leggi necessarie per attuare atti dell'UE, trattati o norme federali e le leggi dovute entro un termine della Corte costituzionale.",
    outcome:
      "La legge è respinta se ha partecipato più del 50% degli aventi diritto e la maggioranza dei voti validi è contraria; una legge respinta non può essere promulgata.",
    concerns: "Tirolo",
  },
  "at-local-tirol-volksbefragung": {
    name: "Tirolo: consultazione popolare (Volksbefragung), in tutto il Land o in una parte",
    whoMaySign: "persone aventi diritto di voto per il Landtag",
    alsoBy:
      "il Landtag, o almeno 40 comuni; per una parte del Land, il 25% dei suoi elettori con residenza principale lì, o i suoi comuni",
    alsoRequired: [
      "per una consultazione in una parte del Land (almeno un comune): il 25 per cento degli elettori del Landtag con residenza principale in quella parte",
    ],
    cannotChange:
      "Le materie della sfera propria di un comune e le questioni che riguardano persone determinate.",
    outcome: "Il governo del Land deve tenere la consultazione.",
    concerns: "Tirolo",
  },
  "gb-bill": {
    name: "Presentare un progetto di legge (incluse le Private Members' Bills)",
    whoMaySign:
      "I ministri (progetti del governo); deputati e Pari che non sono ministri (Private Members' Bills): 20 deputati estratti a sorte, qualsiasi deputato con la Ten Minute Rule, qualsiasi deputato per presentazione (Standing Order No. 57). I cittadini stessi non hanno questo diritto.",
    outcome:
      "Come i progetti del governo, le PMB devono passare per entrambe le Camere del Parlamento per diventare legge; quelle estratte a sorte hanno priorità nelle sedute del venerdì riservate alle PMB.",
  },
  "gb-e-petition": {
    name: "Petizione online al Governo e al Parlamento del Regno Unito",
    whoMaySign:
      "cittadini britannici e residenti nel Regno Unito (creano e firmano); servono cinque sostenitori prima della verifica della petizione",
    alsoRequired: [
      "Deve chiedere un'azione chiara al Governo o al Parlamento britannico su qualcosa di loro competenza",
      "Deve rispettare gli standard delle petizioni",
      "5 sostenitori prima della pubblicazione",
    ],
    outcome:
      "10.000 firme: una risposta del Governo britannico. 100.000 firme: esaminata per un dibattito dalla Commissione petizioni e di solito dibattuta (un dibattito generale, non un voto sulla richiesta).",
  },
  "gb-recall": {
    name: "Petizione di revoca contro un deputato",
    whoMaySign:
      "le persone iscritte nel registro degli elettori parlamentari del collegio (di almeno 18 anni l'ultimo giorno del periodo di firma)",
    signatureBase: "gli elettori registrati aventi diritto nel collegio",
    alsoRequired: [
      "Si apre solo dopo che si è verificata una condizione di revoca: una pena detentiva dopo condanna, una sospensione dai Comuni di almeno 10 giorni di seduta / 14 giorni a seguito di una relazione del Committee on Standards, o una condanna per false richieste di rimborso; lo Speaker ne dà avviso",
    ],
    outcome:
      "Se almeno il 10% firma validamente, il deputato perde il seggio e si tiene un'elezione suppletiva (in cui può candidarsi).",
  },
  "gb-local-scotland-referendum-lock": {
    name: "Parlamento e Governo scozzesi: abolizione solo dopo un referendum in Scozia",
    whoMaySign: "Il popolo scozzese che vota in un referendum",
    outcome:
      "Il Parlamento scozzese e il Governo scozzese non possono essere aboliti se non sulla base di una decisione del popolo scozzese espressa in un referendum.",
    concerns: "Scozia",
  },
  "gb-local-scotland-s30-order": {
    name: "Cambiare ciò che è riservato rispetto al Parlamento scozzese (section 30 order)",
    whoMaySign:
      "Sua Maestà con Order in Council (lo Schedule 5 definisce le materie riservate). I cittadini stessi non hanno questo diritto.",
    outcome:
      "Gli Schedules 4 e 5 (atti protetti e materie riservate) possono essere modificati, cambiando ciò su cui il Parlamento scozzese può legiferare; un Act del Parlamento scozzese non cessa di avere effetto solo perché una modifica successiva sottrae la materia alla sua competenza.",
    concerns: "Scozia",
  },
  "gb-local-scotland-petition": {
    name: "Petizione al Parlamento scozzese",
    whoMaySign:
      "Qualsiasi persona od organizzazione (nessun requisito di età o residenza); gli MSP non possono presentarne ma possono sostenerle",
    alsoRequired: [
      "Deve riguardare una materia devoluta rilevante per l'intero paese",
      "Chi la presenta dovrebbe prima contattare almeno 1 MSP o il Governo scozzese",
      "Elementi richiesti dalla regola 15.4.2 degli Standing Orders",
    ],
    outcome:
      "Esaminata dal Public Petitions Committee che raccolga o no firme; la commissione può raccogliere prove, deferirla a un'altra commissione, raccomandare azioni al Governo scozzese, chiedere un dibattito in Aula o chiuderla.",
    concerns: "Scozia",
  },
  "gb-local-wales-referendum-lock": {
    name: "Senedd e Governo gallese: abolizione solo dopo un referendum in Galles",
    whoMaySign: "Il popolo gallese che vota in un referendum",
    outcome:
      "Il Senedd e il Governo gallese non possono essere aboliti se non sulla base di una decisione del popolo gallese espressa in un referendum.",
    concerns: "Galles",
  },
  "gb-local-wales-petition": {
    name: "Petizione al Senedd",
    whoMaySign:
      "chiunque, una sola volta (la crea una persona od organizzazione con indirizzo in Galles, con 2 sostenitori)",
    alsoRequired: [
      "Deve chiedere un'azione specifica al Senedd o al Governo gallese su qualcosa di loro competenza",
    ],
    outcome:
      "Oltre 250 firme: esaminata dalla Commissione petizioni. Oltre 10.000: la Commissione valuterà di chiedere un dibattito nell'aula del Senedd.",
    concerns: "Galles",
  },
  "gb-local-ni-poll": {
    name: "Consultazione sullo status dell'Irlanda del Nord (Northern Ireland Act 1998, s. 1 e Sch. 1)",
    whoMaySign:
      "Le persone aventi diritto di voto indicate nell'ordinanza del Secretary of State; la consultazione è disposta dal Secretary of State",
    alsoRequired: [
      "Non prima di sette anni da una precedente consultazione ai sensi dello Schedule",
    ],
    outcome:
      "L'Irlanda del Nord resta parte del Regno Unito e non cessa di esserlo senza il consenso della maggioranza dei votanti in tale consultazione; se la maggioranza desidera far parte di un'Irlanda unita, il Secretary of State presenta al Parlamento proposte concordate tra i due Governi.",
    concerns: "Irlanda del Nord",
  },
  "gb-local-england-combined-authority": {
    name: "Proposta di iniziativa locale per una combined authority (devoluzione inglese)",
    whoMaySign:
      "L'ente o gli enti locali che preparano la proposta (constituent councils), dopo aver consultato i soggetti interessati; oppure una proposta a cui i constituent councils hanno acconsentito in linea di principio. I residenti stessi non hanno questo diritto.",
    alsoRequired: [
      "Il Secretary of State ritiene soddisfatto il criterio di legge: appropriata in considerazione della necessità di garantire un governo locale efficace e conveniente negli ambiti di competenza",
      "Obbligo di consultazione",
    ],
    outcome:
      "Il Secretary of State può con ordinanza istituire una combined authority che attua la proposta, con o senza modifiche.",
    concerns: "qualsiasi area dell'Inghilterra",
  },
  "gb-local-england-mayor-request": {
    name: "Richieste dei sindaci di modificare la legge (devoluzione inglese)",
    whoMaySign:
      "Uno o più sindaci di established mayoral strategic authorities (EMSA). I residenti stessi non hanno questo diritto.",
    outcome:
      "Il Secretary of State deve, entro sei mesi, decidere come rispondere e notificare ai sindaci la decisione e i motivi.",
    concerns: "established mayoral strategic authorities in Inghilterra",
  },
  "es-bill": {
    name: "Iniziativa legislativa",
    whoMaySign:
      "Il Governo, il Congresso e il Senato; le Assemblee delle Comunità autonome possono chiedere al Governo di adottare un progetto di legge o trasmettere una proposta all'Ufficio di presidenza del Congresso. (Cittadini: vedi iniziativa popolare.)",
    outcome: "Il testo è esaminato secondo la Costituzione e i regolamenti delle Camere.",
  },
  "es-popular-initiative": {
    name: "Iniziativa legislativa popolare (iniciativa legislativa popular)",
    whoMaySign: "cittadini spagnoli maggiorenni iscritti nelle liste elettorali (Censo Electoral)",
    alsoRequired: [
      "una Commissione promotrice (Comisión Promotora) deposita il testo",
      "Ammissione da parte dell'Ufficio di presidenza del Congresso (15 giorni) prima della raccolta",
      "Termine prorogabile di 3 mesi per forza maggiore",
      "Le firme possono essere raccolte anche per via elettronica",
    ],
    cannotChange:
      "Le materie di legge organica, tributarie, internazionali, la prerogativa di grazia e le materie degli artt. 131 e 134.1 della Costituzione (pianificazione economica; bilancio dello Stato)",
    outcome:
      "Certificate le firme, l'Ufficio di presidenza ordina la pubblicazione e la proposta deve essere iscritta all'ordine del giorno del plenum entro sei mesi per la presa in considerazione (toma en consideración); una persona indicata dalla Commissione promotrice è ascoltata per prima in commissione. Il rifiuto dell'ammissione può essere impugnato con recurso de amparo davanti al Tribunale costituzionale. L'iniziativa non decade con lo scioglimento delle Camere.",
  },
  "es-consultative-referendum": {
    name: "Referendum consultivo",
    whoMaySign:
      "Indetto dal Re su proposta del Presidente del Governo, previa autorizzazione del Congresso. I cittadini non hanno il diritto di chiederlo da sé.",
    outcome:
      "Le decisioni politiche di speciale importanza sono sottoposte a tutti i cittadini in un referendum consultivo.",
  },
  "es-constitution": {
    name: "Revisione costituzionale (procedura ordinaria)",
    whoMaySign:
      "Iniziativa secondo l'art. 87.1-2 (Governo, Congresso, Senato, Assemblee delle Comunità autonome); l'iniziativa popolare (art. 87.3) non è tra le vie previste. I cittadini stessi non hanno questo diritto.",
    outcome:
      "Tre quinti di ciascuna Camera (o, in mancanza, maggioranza assoluta del Senato e due terzi del Congresso); poi un referendum di ratifica se lo chiede un decimo dei membri di una delle Camere entro quindici giorni.",
  },
  "es-constitution-total": {
    name: "Revisione totale o di parti essenziali della Costituzione",
    whoMaySign:
      "Iniziativa secondo l'art. 166; approvazione delle due Camere, scioglimento, Camere neoelette, poi tutti gli elettori in un referendum obbligatorio",
    outcome:
      "I due terzi di ciascuna Camera approvano il principio; le Cortes sono sciolte; le nuove Camere ratificano e approvano il testo con due terzi; poi è sottoposto a referendum di ratifica.",
  },
  "es-petition": {
    name: "Diritto di petizione",
    whoMaySign:
      "Qualsiasi persona fisica o giuridica, indipendentemente dalla nazionalità, individualmente o collettivamente (Costituzione: tutti gli spagnoli; i membri delle forze armate solo individualmente)",
    alsoRequired: [
      "Per iscritto, indicando il firmatario, l'oggetto e il destinatario; le petizioni collettive sono firmate da ciascun firmatario con nome e cognome",
    ],
    cannotChange: "Le richieste per cui l'ordinamento prevede uno specifico procedimento diverso",
    outcome:
      "Una volta ammessa, l'autorità deve rispondere e notificare la risposta entro tre mesi; se fondata, deve darvi seguito, anche promuovendo, se del caso, i procedimenti per adottare una disposizione generale.",
  },
  "es-unconstitutionality-appeal": {
    name: "Ricorso di incostituzionalità contro una legge",
    whoMaySign: "membri del Congresso (o 50 senatori)",
    alsoBy:
      "il Presidente del Governo, il Difensore del Popolo (Defensor del Pueblo) e l'organo esecutivo di una Comunità autonoma e, se del caso, la sua Assemblea",
    alsoRequired: [
      "i singoli possono proporre un recurso de amparo per i propri diritti, non questo ricorso",
    ],
    outcome:
      "Decide il Tribunale costituzionale; una dichiarazione di incostituzionalità incide sulla legge (art. 161.1.a).",
  },
  "es-local-autonomy-access-143": {
    name: "Accesso all'autogoverno come Comunità autonoma (via ordinaria)",
    whoMaySign:
      "Tutte le Diputaciones provinciali interessate (o l'organo interinsulare) e due terzi dei comuni la cui popolazione rappresenti almeno la maggioranza dell'elettorato di ciascuna provincia o isola",
    alsoRequired: ["Se non riesce, può essere ripetuto solo dopo cinque anni"],
    outcome:
      "Il territorio può accedere all'autogoverno e costituirsi in Comunità autonoma secondo il Titolo VIII e il suo Statuto.",
    concerns:
      "qualsiasi gruppo di province, territorio insulare o provincia con entità regionale storica",
  },
  "es-local-autonomy-access-151": {
    name: "Accesso al pieno autogoverno con referendum (via dell'art. 151)",
    whoMaySign:
      "Le Diputaciones provinciali (o organi interinsulari) e tre quarti dei comuni di ciascuna provincia (maggioranza di ciascun elettorato), con ratifica degli elettori di ciascuna provincia",
    alsoRequired: [
      "Iniziativa ratificata con referendum dalla maggioranza assoluta degli elettori di ciascuna provincia",
      "Progetto di Statuto approvato con un ulteriore referendum in ciascuna provincia",
    ],
    outcome:
      "Un'Assemblea dei deputati e senatori del territorio redige lo Statuto, d'intesa con la Commissione costituzionale del Congresso; va a referendum nelle province e poi a un voto di ratifica delle due Camere; il Re lo sanziona e lo promulga come legge.",
    concerns: "qualsiasi gruppo di province",
  },
  "es-local-statute-reform": {
    name: "Riforma di uno Statuto di autonomia (regola generale)",
    whoMaySign: "Come stabilito da ciascuno Statuto",
    outcome:
      "La riforma segue la procedura propria dello Statuto e richiede in ogni caso l'approvazione delle Cortes Generales con legge organica.",
    concerns: "qualsiasi Comunità autonoma",
  },
  "es-local-catalonia-statute-reform": {
    name: "Riforma dello Statuto di autonomia della Catalogna (incluse proposte dei cittadini e dei comuni)",
    whoMaySign:
      "cittadini della Catalogna con diritto di voto, che chiedono al Parlamento di esercitare l'iniziativa",
    alsoBy:
      "un quinto dei deputati del Parlamento di Catalogna, il Governo della Generalitat o il 20% dei plenari comunali che rappresentino il 20% della popolazione (e, per i Titoli diversi dal I e II, le Cortes Generales)",
    alsoRequired: [
      "Due terzi dei membri del Parlamento di Catalogna",
      "Ratifica/approvazione delle Cortes Generales con legge organica",
      "Referendum favorevole degli elettori della Catalogna (per i Titoli diversi dal I e II, indetto entro al massimo sei mesi)",
    ],
    outcome:
      "Titoli I e II: due terzi del Parlamento, consultazione delle Cortes Generales, ratifica con legge organica e referendum; se le Cortes si dichiarano interessate entro 30 giorni, si applica la procedura dell'art. 223. Una proposta respinta non può essere ridiscussa per un anno.",
    concerns: "Catalogna",
  },
  "es-local-municipal-initiative": {
    name: "Iniziativa popolare comunale",
    whoMaySign: "i residenti (vecinos) con diritto di voto alle elezioni comunali",
    signatureBase:
      "i residenti del comune (20% fino a 5.000 abitanti; 15% da 5.001 a 20.000; 10% da 20.001)",
    alsoRequired: [
      "Relazione di legittimità del segretario comunale (e del revisore quando sono coinvolte le finanze)",
      "Fatta salva la legislazione regionale",
    ],
    outcome:
      "L'iniziativa deve essere discussa e votata nel plenum comunale; può includere una proposta di consultazione popolare locale trattata ai sensi dell'art. 71.",
    concerns: "qualsiasi comune",
  },
  "es-local-popular-consultation": {
    name: "Consultazione popolare locale (consulta popular)",
    whoMaySign:
      "Il sindaco, previo accordo del plenum a maggioranza assoluta e autorizzazione del Governo nazionale",
    cannotChange: "La finanza locale (Hacienda local)",
    outcome:
      "Le questioni di competenza propria del comune e di carattere locale di particolare rilevanza sono sottoposte a consultazione popolare.",
    concerns: "qualsiasi comune",
  },
  "dk-bill": {
    name: "Iniziativa legislativa",
    whoMaySign:
      "Ogni membro del Folketing; il Re (il Governo) può far presentare progetti di legge. I cittadini stessi non hanno questo diritto (vedi proposta dei cittadini).",
    outcome:
      "Un progetto non può essere approvato definitivamente prima di tre letture nel Folketing; i progetti non approvati definitivamente decadono con nuove elezioni o alla fine dell'anno parlamentare.",
  },
  "dk-citizens-proposal": {
    name: "Proposta dei cittadini (borgerforslag)",
    whoMaySign: "persone con diritto di voto alle elezioni del Folketing (identificate con MitID)",
    alsoRequired: [
      "Da 3 a 10 co-promotori con diritto di voto devono confermare entro 14 giorni",
      "Una proposta la cui compatibilità con la Costituzione è incerta riceve una nota e non può essere presentata neppure con 50.000 sostenitori",
    ],
    outcome:
      "Con 50.000 sostenitori entro 180 giorni può essere presentata come proposta di risoluzione (beslutningsforslag) ed è esaminata e, nella maggior parte dei casi, votata; non è presentata automaticamente: un partito del Folketing deve depositarla, perché solo i membri e i ministri possono presentare proposte. Il Folketing può invece chiudere l'esame con una relazione di commissione (beretning).",
  },
  "dk-minority-referendum": {
    name: "Referendum su una legge approvata, chiesto da un terzo del Folketing",
    whoMaySign:
      "Un terzo dei membri del Folketing, per iscritto, entro tre giorni feriali dall'approvazione definitiva",
    cannotChange:
      "Leggi finanziarie e di stanziamento, prestiti statali, leggi su personale, stipendi e pensioni, naturalizzazione, espropriazione, imposte dirette e indirette, leggi di attuazione di obblighi convenzionali esistenti e leggi ai sensi dei §§ 8-11 e del § 19 (salvo che una legge speciale lo preveda); le revisioni costituzionali seguono il § 88",
    outcome:
      "Salvo che il Folketing ritiri il progetto entro cinque giorni feriali, si tiene un referendum 12-18 giorni feriali dopo la promulgazione; il progetto cade se vota contro la maggioranza dei votanti e almeno il 30 per cento di tutti gli aventi diritto.",
  },
  "dk-constitution": {
    name: "Revisione costituzionale",
    whoMaySign:
      "Il Folketing approva la proposta e il Governo decide di portarla avanti; dopo elezioni generali il nuovo Folketing la approva senza modifiche; poi votano tutti gli elettori del Folketing",
    outcome:
      "Approvata se la maggioranza dei votanti e almeno il 40 per cento di tutti gli aventi diritto votano a favore, e il Re dà l'assenso.",
  },
  "dk-local-greenland-takeover": {
    name: "La Groenlandia assume ambiti di competenza",
    whoMaySign:
      "L'autogoverno della Groenlandia (Inatsisartut / Naalakkersuisut); per ambiti non elencati nell'allegato, d'intesa tra Naalakkersuisut e il Governo danese",
    outcome:
      "Gli ambiti della Lista I passano all'autogoverno nei tempi che esso stabilisce; quelli della Lista II nei tempi che stabilisce dopo negoziato con le autorità del Regno; l'autogoverno detiene poi il potere legislativo ed esecutivo negli ambiti assunti e li finanzia.",
    concerns: "Groenlandia",
  },
  "dk-local-greenland-art21": {
    name: "Decisione sull'indipendenza della Groenlandia (legge sull'autogoverno, § 21)",
    whoMaySign:
      "Il popolo groenlandese; un accordo tra Naalakkersuisut e il Governo danese con il consenso di Inatsisartut, approvato con referendum in Groenlandia e con il consenso del Folketing",
    outcome:
      "Si aprono negoziati tra il Governo e Naalakkersuisut; un accordo richiede il consenso di Inatsisartut, l'approvazione con referendum in Groenlandia e il consenso del Folketing.",
    concerns: "Groenlandia",
  },
  "dk-local-faroe-home-rule": {
    name: "Autogoverno delle Fær Øer: assunzione degli affari propri delle Fær Øer (legge del 1948)",
    whoMaySign: "L'autogoverno faroese (il Løgting e il Landsstyre)",
    outcome:
      "Le materie della Lista A possono passare all'autogoverno subito o in seguito, a sua decisione, con le relative spese; quelle della Lista B sono regolate per negoziato.",
    concerns: "Isole Fær Øer",
  },
  "dk-local-faroe-takeover": {
    name: "Le autorità faroesi assumono materie e ambiti (legge sull'assunzione del 2005)",
    whoMaySign: "Le autorità faroesi",
    cannotChange:
      "La costituzione, la cittadinanza, la Corte suprema, la politica estera, di sicurezza e di difesa, la moneta e la politica monetaria",
    outcome:
      "Materie e ambiti passano alle autorità faroesi nei tempi da esse stabiliti (Lista I: dopo negoziato con le autorità danesi); le autorità faroesi detengono poi il potere legislativo ed esecutivo in essi e ne assumono le spese.",
    concerns: "Isole Fær Øer",
  },
  "fi-bill": {
    name: "Presentazione di progetti di legge",
    whoMaySign:
      "Il Governo (proposte del governo) e i deputati (mozioni legislative); i cittadini tramite l'iniziativa dei cittadini (sez. 53)",
    outcome: "Preparato in commissione prima dell'esame finale in plenaria (sez. 40).",
  },
  "fi-citizens-initiative": {
    name: "Iniziativa dei cittadini al Parlamento",
    whoMaySign: "cittadini finlandesi con diritto di voto",
    alsoRequired: [
      "avviata da almeno cinque di tali cittadini (i responsabili)",
      "Contiene un progetto di legge o una proposta di avviare la redazione di una legge, motivata; un solo oggetto",
      "Firme verificate dall'Agenzia per i servizi digitali e i dati sulla popolazione",
      "Presentata al Parlamento entro un anno dalla decisione dell'Agenzia, altrimenti decade",
    ],
    outcome:
      "Il Parlamento esamina l'iniziativa (la Costituzione dà il diritto di presentarla; decide il Parlamento).",
  },
  "fi-consultative-referendum": {
    name: "Referendum consultivo",
    whoMaySign:
      "Deciso dal Parlamento con l'approvazione di una legge. I cittadini non hanno il diritto di chiederlo da sé.",
    outcome: "La legge fissa la data del referendum e le opzioni; il referendum è consultivo.",
  },
  "fi-constitution": {
    name: "Revisione costituzionale",
    whoMaySign: "Come per i progetti di legge (Governo, deputati)",
    outcome:
      "Rinviata a dopo le successive elezioni parlamentari, poi approvata con due terzi; oppure dichiarata urgente con cinque sesti e approvata con due terzi. Non è previsto alcun referendum.",
  },
  "fi-local-aland-autonomy-amendment": {
    name: "Modifica della legge sull'autonomia delle Åland",
    whoMaySign:
      "Il Parlamento finlandese e il Parlamento delle Åland (Lagting), con decisioni concordi",
    alsoRequired: [
      "Parlamento finlandese: la procedura di revisione costituzionale",
      "Parlamento delle Åland: almeno due terzi dei voti espressi",
    ],
    outcome:
      "La legge sull'autonomia è modificata, abrogata o derogata solo con il consenso di entrambi i parlamenti.",
    concerns: "Åland",
  },
  "fi-local-aland-delegation": {
    name: "Delega di ulteriori competenze legislative alle Åland",
    whoMaySign: "Il Parlamento finlandese con legge, con il consenso del Parlamento delle Åland",
    outcome:
      "La competenza legislativa sulle materie elencate alla sez. 29(1) (anagrafi; registri delle imprese, delle associazioni e navali; alcune pensioni e assicurazioni sociali; altra legislazione sull'alcol; banche e credito; contratti di lavoro) può essere delegata alle Åland in tutto o in parte.",
    concerns: "Åland",
  },
  "fi-local-aland-initiative": {
    name: "Iniziativa del Parlamento delle Åland sulla legislazione statale",
    whoMaySign: "Il Parlamento delle Åland; il Governo delle Åland per decreti e regolamenti",
    outcome: "Il Governo finlandese presenta l'iniziativa all'esame del Parlamento finlandese.",
    concerns: "Åland",
  },
  "fi-local-municipal-initiative": {
    name: "Diritto di iniziativa comunale",
    whoMaySign:
      "I residenti del comune, gli enti e le fondazioni che vi operano, i proprietari o titolari di immobili nel comune; gli utenti di un servizio per quel servizio",
    outcome:
      "Le misure adottate sono comunicate ai promotori; il consiglio è informato almeno una volta l'anno di tutte le iniziative e delle misure adottate.",
    concerns: "qualsiasi comune",
  },
  "fi-local-referendum-initiative": {
    name: "Iniziativa per un referendum comunale",
    whoMaySign: "i residenti del comune di almeno 15 anni",
    signatureBase: "i residenti del comune di almeno 15 anni",
    outcome:
      "Il consiglio comunale decide senza indugio se tenere il referendum; i referendum comunali non sono vincolanti e sono indicativi.",
    concerns: "qualsiasi comune",
  },
  "se-bill": {
    name: "Diritto di presentare proposte al Riksdag",
    whoMaySign:
      "Il Governo e ogni membro del Riksdag. I cittadini stessi non hanno questo diritto.",
    outcome: "Le proposte sono trattate secondo la legge sul Riksdag.",
  },
  "se-consultative-referendum": {
    name: "Referendum consultivo nazionale",
    whoMaySign: "Il Riksdag, con legge. I cittadini non hanno il diritto di chiederlo da sé.",
    outcome:
      "Le disposizioni sullo svolgimento di un referendum consultivo in tutto il paese sono adottate con legge (il «cap. 8 art. 4» citato nella richiesta corrisponde al cap. 8 art. 2 punto 5 del testo vigente).",
  },
  "se-constitution": {
    name: "Adozione di una legge fondamentale",
    whoMaySign: "Come per le proposte (Governo, membri)",
    outcome:
      "Due decisioni di identico tenore con elezioni generali nel mezzo (almeno nove mesi tra la prima presentazione e le elezioni, salvo deroga concessa dalla Commissione costituzionale con cinque sesti).",
  },
  "se-constitution-referendum": {
    name: "Referendum vincolante su una proposta di legge fondamentale in sospeso",
    whoMaySign:
      "Una mozione di almeno un decimo dei membri, sostenuta da almeno un terzo dei membri, entro quindici giorni",
    outcome:
      "Si tiene con le elezioni generali; la proposta è respinta se la maggioranza vota contro e i contrari superano la metà dei voti validi alle elezioni; altrimenti il Riksdag la riprende per l'esame finale.",
  },
  "se-local-citizens-proposal": {
    name: "Proposta dei cittadini al consiglio comunale o regionale (medborgarförslag)",
    whoMaySign:
      "Chiunque sia registrato come residente nel comune (o in un comune della regione) e i cittadini UE ai sensi del cap. 1 § 5, dove il consiglio ha deciso di consentirlo",
    alsoRequired: [
      "Il consiglio (fullmäktige) deve aver deciso di ammettere le proposte dei cittadini; il suo regolamento ne disciplina la trattazione",
    ],
    outcome: "La questione è sollevata in consiglio (fullmäktige).",
    concerns: "qualsiasi comune o regione",
  },
  "se-local-referendum-initiative": {
    name: "Iniziativa popolare per un referendum consultivo comunale o regionale (folkinitiativ)",
    whoMaySign:
      "i membri del comune o della regione con diritto di voto (legge sui referendum comunali 1994:692)",
    signatureBase: "i membri del comune o della regione con diritto di voto",
    alsoRequired: ["firme autografe con nome, codice di identità personale e indirizzo"],
    outcome:
      "Il consiglio deve decidere di tenere un referendum se la questione è di sua competenza e salvo che almeno due terzi dei membri presenti votino contro la proposta.",
    concerns: "qualsiasi comune o regione",
  },
  "se-local-boundary-change": {
    name: "Domanda di modifica dei confini comunali o regionali (scissione, fusione, trasferimento)",
    whoMaySign:
      "Un comune o un membro di un comune interessato dalla modifica (per le regioni: una regione o un membro di una regione; domande al Kammarkollegiet)",
    outcome:
      "Il Governo può decidere la modifica se si può presumere che porti un vantaggio duraturo; il Kammarkollegiet decide le modifiche minori o può respingere la domanda; quando c'è motivo, si svolge un'indagine apposita sull'opinione della popolazione.",
    concerns: "qualsiasi comune o regione",
  },
  "no-bill": {
    name: "Proporre un progetto di legge",
    whoMaySign:
      "I membri dello Storting, o il Governo tramite un membro del Consiglio di Stato. I cittadini stessi non hanno questo diritto.",
    outcome:
      "Due deliberazioni ad almeno tre giorni di distanza; approvato dallo Storting in due sedute consecutive, è inviato al Re per la sanzione regia.",
  },
  "no-constitution": {
    name: "Revisione costituzionale",
    whoMaySign:
      "Una proposta presentata al primo, secondo o terzo Storting dopo un'elezione (dai membri; il testo non indica altri proponenti)",
    cannotChange: "I principi incarnati nella Costituzione e il suo spirito",
    outcome:
      "Decisa dal primo, secondo o terzo Storting dopo l'elezione successiva, con l'accordo di due terzi; non è previsto alcun referendum.",
  },
  "no-local-inhabitant-initiative": {
    name: "Iniziativa degli abitanti (innbyggerforslag)",
    whoMaySign: "gli abitanti del comune o della contea",
    signatureBase: "gli abitanti (300 firme in un comune o 500 in una contea bastano sempre)",
    cannotChange:
      "Una proposta con lo stesso contenuto di una precedente iniziativa degli abitanti, o di una questione già trattata dal consiglio, nello stesso periodo elettorale",
    outcome:
      "Il consiglio comunale o di contea deve esaminare esso stesso la proposta entro sei mesi dalla presentazione e informare i promotori delle decisioni e delle misure.",
    concerns: "qualsiasi comune o contea",
  },
  "no-local-advisory-referendum": {
    name: "Referendum consultivo comunale o di contea",
    whoMaySign: "Deciso dal consiglio comunale o di contea stesso",
    outcome:
      "Si tiene un referendum consultivo su proposte riguardanti gli affari del comune o della contea.",
    concerns: "qualsiasi comune o contea",
  },
  "us-local-new-state": {
    name: "Come si può formare un nuovo Stato da una parte di uno Stato esistente",
    whoMaySign: "il legislativo di ciascuno Stato interessato e il Congresso",
    alsoRequired: [
      "il consenso del legislativo di ogni Stato che perderebbe territorio",
      "una legge del Congresso che ammette il nuovo Stato",
    ],
    outcome:
      "Con il consenso del legislativo di ciascuno Stato interessato e del Congresso, un nuovo Stato può essere formato e ammesso nell’Unione.",
    concerns:
      "qualsiasi parte di uno Stato (ad es. la California settentrionale e l’Oregon meridionale)",
  },
};

export const EXAMPLES: Readonly<Record<string, LocalSayText>> = {
  "Tocantins|1988": {
    what: "Stato del Tocantins creato per smembramento di Goiás, dalle disposizioni transitorie della Costituzione (insediato non prima del 1° gennaio 1989)",
  },
  "Roraima and Amapá|1988": {
    place: "Roraima e Amapá",
    what: "Territori federali di Roraima e Amapá trasformati in Stati, mantenendo i loro confini; insediati con i governatori eletti nel 1990",
  },
  "Pará (proposed Tapajós and Carajás)|2011": {
    place: "Pará (proposti Tapajós e Carajás)",
    what: "Plebiscito ai sensi della CF art. 18 §3 sulla creazione di Tapajós e Carajás: respinto, Tapajós 66,08% contrari / 33,92% favorevoli, Carajás 66,6% contrari / 33,4% favorevoli; astensione 25,71%",
  },
  "Tierra del Fuego, Antártida e Islas del Atlántico Sur|1990": {
    what: "Territorio nazionale dichiarato provincia ai sensi degli artt. 13 e 67 inc. 14 (oggi 75 inc. 15) della Costituzione dalla Ley 23.775, sanzionata il 26 aprile 1990; una convenzione doveva emanare la sua costituzione provinciale",
  },
  "Ñuble|2017": {
    what: "La Ley 21.033 ha creato la XVI Región de Ñuble (capoluogo Chillán) con le province di Diguillín, Punilla e Itata; pubblicata il 5 sett. 2017, in vigore un anno dopo la pubblicazione (art. 16)",
  },
  "Corsica|2018": {
    place: "Corsica",
    what: "La Collectivité de Corse è diventata, dal 1° gennaio 2018, un'unica collettività a statuto speciale ai sensi dell'art. 72 della Costituzione, al posto della collectivité territoriale de Corse e dei dipartimenti di Corse-du-Sud e Haute-Corse (Ordonnance n° 2016-1562).",
  },
  "Corsica|2026": {
    place: "Corsica",
    what: "Progetto di legge costituzionale «pour une Corse autonome au sein de la République» (nuovo art. 72-5: statuto di autonomia, potere della Corsica di fissare regole nelle materie stabilite dalla legge organica, consultazione degli elettori della Corsica sul progetto di statuto). Depositato al Senato il 30 luglio 2025 (n° 869); depositato all'Assemblea nazionale il 27 aprile 2026 (n° 2697); la commissione Leggi ha reso obbligatoria la consultazione degli elettori ed escluso le materie sovrane; approvato dall'Assemblea in prima lettura il 23 giugno 2026 (T.A. n° 318; voto pubblico n° 7454: 271 favorevoli, 202 contrari, 64 astensioni); respinto in prima lettura al Senato (il dossier indica «Texte rejeté», 26 ottobre 2026); depositato in seconda lettura all'Assemblea il 28 ottobre 2026 (n° 3423), assegnato alla commissione Leggi. Non approvato al 2026-12-01; una revisione richiede testi identici delle due camere, poi un referendum o i tre quinti nel Congresso (art. 89).",
  },
  "France|2019": {
    place: "Francia",
    what: "Prima procedura di referendum di iniziativa condivisa: la proposta di legge sullo status di Aéroports de Paris è stata ritenuta conforme all'art. 11; il Conseil constitutionnel ha fissato il numero di sostenitori da raccogliere in 4.717.396 elettori iscritti. (Il conteggio finale non è stato letto su una pagina ufficiale.)",
  },
  "Lombardy|2017": {
    place: "Lombardia",
    what: "Referendum consultivo (22 ottobre 2017) sulla richiesta allo Stato di ulteriori forme di autonomia ai sensi dell'art. 116 comma 3: 3.030.748 votanti, il 38,74% degli aventi diritto (nessun quorum richiesto), 95,1% favorevoli; la risoluzione n. 97 del Consiglio regionale del 7 novembre 2017 ha dato mandato a negoziare; preintesa con il Governo firmata il 28 febbraio 2018 (lavoro, istruzione, salute, ambiente, rapporti internazionali e con l'UE).",
  },
  "Veneto|2017": {
    what: "Referendum consultivo regionale sull'autonomia (indetto con decreto n. 50 del 24 aprile 2017 ai sensi della legge regionale 15/2014; svoltosi il 22 ottobre 2017): affluenza 57,2% degli aventi diritto, 98,1% sì, 1,9% no.",
  },
  "Sappada|2017": {
    what: "Dopo un referendum favorevole svoltosi il 21 dicembre 2007, la legge 182/2017 ha distaccato il comune di Sappada dalla Regione Veneto e lo ha aggregato al Friuli-Venezia Giulia, nella Provincia di Udine.",
  },
  "Trentino-Alto Adige/Südtirol (South Tyrol)|1972": {
    place: "Trentino-Alto Adige/Südtirol",
    what: "Il D.P.R. 31 agosto 1972 n. 670 ha approvato il testo unico delle leggi costituzionali concernenti lo statuto speciale per il Trentino-Alto Adige (il «secondo Statuto di autonomia»).",
  },
  "Trentino-Alto Adige/Südtirol (South Tyrol)|2026": {
    place: "Trentino-Alto Adige/Südtirol",
    what: "Legge costituzionale 18 maggio 2026 n. 2, «Modifiche allo statuto speciale per il Trentino-Alto Adige/Südtirol», in vigore dal 23 giugno 2026: tra l'altro, l'art. 103 richiede ora l'intesa del Consiglio regionale e dei Consigli provinciali sulle modifiche dello statuto, e le parole «province»/«provincia» riferite alle province autonome sono sostituite da «province autonome»/«provincia autonoma» (art. 1, comma 1, lett. b), secondo le note di Normattiva).",
  },
  "Italy (ordinary regions)|2024": {
    place: "Italia (regioni ordinarie)",
    what: "La legge 26 giugno 2024 n. 86 ha fissato la procedura dell'autonomia differenziata; la Corte costituzionale (sentenza 192/2024, 14 novembre – 3 dicembre 2024, sui ricorsi di Toscana, Campania, Puglia e Sardegna) ne ha dichiarato illegittime alcune parti: i trasferimenti devono riguardare specifiche funzioni giustificate dalla sussidiarietà, non intere materie.",
  },
  "Scotland|1997": {
    place: "Scozia",
    what: "Referendum tenuto in Scozia l'11 settembre 1997 sull'istituzione di un Parlamento scozzese e sui suoi poteri di variazione fiscale, ai sensi del Referendums (Scotland and Wales) Act 1997.",
  },
  "Scotland|1998": {
    place: "Scozia",
    what: "Scotland Act 1998 emanato (19 novembre 1998) «to provide for the establishment of a Scottish Parliament and Administration and other changes in the government of Scotland».",
  },
  "Scotland|2016": {
    place: "Scozia",
    what: "Lo Scotland Act 2016 ha inserito la s. 63A (in vigore dal 23.3.2016): il Parlamento e il Governo scozzesi sono parte permanente dell'assetto costituzionale del Regno Unito e non possono essere aboliti se non per decisione del popolo scozzese espressa in un referendum.",
  },
  "Wales|1997": {
    place: "Galles",
    what: "Referendum tenuto in Galles il 18 settembre 1997 sull'istituzione di un'Assemblea gallese, ai sensi del Referendums (Scotland and Wales) Act 1997.",
  },
  "Wales|2017": {
    place: "Galles",
    what: "Il Wales Act 2017 ha inserito la Part A1 nel Government of Wales Act 2006 (in vigore dal 31.3.2017): permanenza dell'Assemblea (ribattezzata Senedd dal Senedd and Elections (Wales) Act 2020, dal 6.5.2020) e del Governo gallese, che non possono essere aboliti se non per decisione del popolo gallese espressa in un referendum.",
  },
  "England (strategic authorities)|2026": {
    place: "Inghilterra (strategic authorities)",
    what: "English Devolution and Community Empowerment Act 2026 (c. 23): definisce le strategic authorities e gli ambiti di competenza, dà ai sindaci delle established mayoral strategic authorities il diritto di chiedere modifiche della legge con obbligo di risposta entro sei mesi (s. 53, in vigore dal 29.6.2026), e riordina le proposte di iniziativa locale per le combined authorities (Sch. 1); ha inoltre abrogato dal 29.6.2026 la s. 9N del Local Government Act 2000 (referendum sul passaggio a un esecutivo sindaco e giunta).",
  },
  "Catalonia|2006": {
    place: "Catalogna",
    what: "Statuto di autonomia della Catalogna riformato dalla legge organica 6/2006 del 19 luglio, approvata dalle Cortes Generales e ratificata dai cittadini della Catalogna con referendum (formula di promulgazione); alcune parti interpretate in seguito dalla sentenza 31/2010 del Tribunale costituzionale.",
  },
  "Greenland|2009": {
    place: "Groenlandia",
    what: "Legge sull'autogoverno della Groenlandia (legge n. 473 del 12 giugno 2009), in vigore dal 21 giugno 2009, che sostituisce la legge sull'Home Rule del 1978; consente all'autogoverno di assumere gli ambiti di competenza del suo allegato, riconosce il popolo groenlandese come popolo ai sensi del diritto internazionale con diritto all'autodeterminazione e prevede (§ 21) che la decisione sull'indipendenza spetti al popolo groenlandese.",
  },
  "Faroe Islands|1948": {
    place: "Isole Fær Øer",
    what: "Legge sull'autogoverno delle Fær Øer (legge n. 137 del 23 marzo 1948), in vigore dal 1° aprile 1948: le Isole Fær Øer, comunità autonoma all'interno del Regno di Danimarca, possono assumere gli affari propri delle Fær Øer della Lista A.",
  },
  "Faroe Islands|2005": {
    place: "Isole Fær Øer",
    what: "Legge sull'assunzione (legge n. 578 del 24 giugno 2005), basata su un accordo tra il Landsstyre faroese e il Governo danese come partner paritari: tutte le materie tranne la costituzione, la cittadinanza, la Corte suprema, la politica estera/di sicurezza/di difesa e la moneta/politica monetaria possono passare alle autorità faroesi nei tempi da esse stabiliti.",
  },
  "Åland|1993": {
    what: "Legge sull'autonomia delle Åland (1144/1991), in vigore dal 1° gennaio 1993, che abroga la legge sull'autonomia del 1951; modificabile solo con decisioni concordi del Parlamento finlandese e del Parlamento delle Åland (due terzi).",
  },
};
