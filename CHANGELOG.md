# Changelog

What changed for the people who use Solon, newest first. Every entry comes
from a merged pull request in this repository; the number in brackets is the
one to read for the detail. Fixes get the same weight as features.

## 2027-01-02

### Added

- **South Ossetia's statistics from 2011, with education and the districts:** 27 yearly series for the territory and
  14 for Tskhinval and the four districts, read from the nine yearly books on its statistics office's site. New are
  marriages, divorces, housing, children in preschools, schools, pupils, teachers, school leavers, students and cows.
  Each figure opens the book and page it was printed on. Where a printed figure contradicts its own table it is left
  out and the note says so, and the notes say where the office's figures do not add up: from 2015 to 2025 its births,
  deaths and moves give 16,525 more people, its population 5,183. Two more missing measures are listed with a
  proposal: what pupils have learned, and what each district produces. {#so-statistics-more}
- **South Ossetia's comparison reads the statutes:** who is a citizen and may hold another citizenship, who is called up
  and for how long, and who may work for the state, each from the article of the law itself, for South Ossetia, Georgia
  and the Russian Federation scenario. The tax rates are now the tax codes' own articles instead of summaries of them.
  {#contested-scenarios-statutes}

### Fixed

- **Articles that were not articles:** seven South Ossetian laws showed a sentence about another act's article or
  chapter ("Chapter 42 of the Criminal Procedure Code does not apply") as an article or chapter of their own. The
  reader now tells the two apart, for every publisher read by headings; the laws already held are corrected the next
  time their texts are cut again. {#contested-codes-recut}

## 2026-12-31

### Added

- **South Ossetia as a subject of the Russian Federation, as a scenario.** Beside the comparison with Georgia, what
  Russia's federal texts and North Ossetia–Alania's constitution say on the same six questions, marked as a what-if no
  state claims in law, with the 2022 referendum decree and the one that suspended it. {#contested-scenarios}
- **Georgia's State Budget for 2023 beside South Ossetia's:** what was allocated, from the law on it, and what was
  received and spent, from the Ministry of Finance's report. {#contested-budget-claimant}
- **More of South Ossetia's statistics:** pensioners, the average pension, hospital beds, figures for Tskhinval and the
  four districts, and what its statistics office reports within the year, each figure opening the publication it was
  printed in. Two more missing measures are listed with a proposal: what pensions are paid for, and how far hospitals
  are used. {#so-statistics-more}
- **Who decides here:** a place's page and its law page now list the place's bodies, one row each and every row
  the same: what kind of body it is, what it calls itself, its own website, the page where it lists its own members,
  and where it publishes what it decides. To begin with: South Ossetia (Parliament, President, Government, statistics
  office) and Liechtenstein (Landtag, Government, courts, Office of Statistics); every address was opened on the day
  shown. Solon lists no people: who sits in a body is on the body's own page. Each name is the body's own. An
  official route now links the bodies it names to their sites. A place with no bodies recorded says so on its law
  page and gives the address to send one to. Design: `docs/design/2026-12-bodies.md`. {#bodies}
- **One hierarchy of places, under the pages:** which government sits above which, what a place's level is called
  and which countries are members of a union were each written down in more than one part of Solon. They are now
  stated once, in the places, and the law and the dealings read them from there; a check fails when a second copy
  appears. Nothing on any page, address or API answer changes. What is still written twice, and why, is in
  `docs/design/2026-12-one-graph.md`. {#one-graph}
- **Suggested drafts for a reform:** on "Start a reform", and on a programme you started, an AI model can now suggest
  drafts from your one sentence: a change to an article of a law the place has, shown as a redline against the
  published text; a law of another place worth adapting; a template that fits; or the title and outline of a new
  law. Each is marked as written by an AI and links to the text it rests on. The model only chooses among passages
  of law held here; a suggestion that points at a text it was not shown, or says more than its source does, is
  left out, and the page says how many were. You can look without an account. "Use this" opens the ordinary page
  for that draft with the suggestion filled in, and nothing is filed until you file it. Suggestions may be wrong
  and are not legal advice. {#reform-suggest}
- **Suggested drafts now find law written in other languages:** the search for a law of another place worth
  adapting used the words of the place's own language and of English only, so a law held in German was never
  offered for a place whose law is in Russian. It now also searches in the languages other places' law is held in,
  and each language takes its turn in the results. {#reform-suggest-languages}
- **Suggested drafts show everything the model was shown:** under the suggestions, one line opens the list of
  every held text the AI model chose among, each linking to its law, so you can see what it read and did not
  pick. The same list says which words the law was searched with. {#reform-suggest-shown}
- **Suggested drafts search more exactly:** an expression of several words is now searched whole (before, "legal
  regime" found every article that says "legal"), every search word gets its turn in what the model reads, and
  the place's own name is no longer a search word. {#reform-suggest-search}
- **Start a reform for a place:** say in one sentence what should change, and one page holds every draft for it:
  changes to laws the place has, laws of other places adapted to it, a law started from a template, a law written from
  nothing. Five checks read each draft and say passed, open or not checked, with what they found and its source; none
  says a draft is lawful or wise. People support all of it with one tap, and the page says what that number counts
  and what each draft's own number counts. Anyone can make their own variant. One template is there to begin with,
  on trial permits for new services; its page says it was written with an AI model, that nobody paid for it and that
  no lawyer has read it. A programme is drafts people propose, never law. {#reform-programme}
- **Use a law as a model for another place:** on any law Solon holds, one button takes its text word for word and
  proposes it for the place you choose. Solon lists what the text names that the other place may not
  have, and you decide once per name: other words everywhere, remove, or keep. Readers in another language can have
  the changes machine-translated. The draft shows every change from the model, the official way to change
  the law there, and who supports it; anybody can make their own variant. First example: Liechtenstein's constitution
  for South Ossetia, in German. It is a draft people propose, never law. {#law-as-model}
- **Who is moving where, for every place that has the figures:** the page is now one sentence for the year you choose,
  one chart of arrivals above and departures below that you drag through the years, and the other places as mirrored
  bars, each linking to its own page; people, households or income. It is at `/places/moves/…`, linked from the place's
  page, and the old California address leads there. The counts are in the database as flows between places, so another
  country is a source and a file, not a new page. {#moves-engine}
- **What happened in those years:** on California's who-moves page, dated changes of governor, of the Speaker's party
  and of tax rates since 1991, chosen by a stated rule, marked on the net charts and listed with who did it and the
  official page. The assistant can name them, as what came before, never as a cause. {#moves-events}
- **Who is moving where:** from California's page, who arrives and who leaves, from and to which states, people and
  income, year by year since 1991, from the IRS's tax-return data. The assistant answers from it. {#moves-us-states}
- **Move it to Delaware, step by step:** under Delaware, a button now shows what changes and what stays, each case in
  order with who signs, what it costs, the deadline and the official page, the way back, and how Delaware has been
  changing. For a new corporation or LLC, Solon writes the certificate on your own device. {#move-to-delaware}
- **Register a company somewhere else:** from San Francisco, "Start a business" now shows Delaware, Texas, Nevada
  and Wyoming, what each asks, and what you still owe California and the city. {#elsewhere}
- **San Francisco**, with California and the United States: its own page, the six buttons, what each thing costs where
  an official page says, who helps, and a comparison with Zurich and Vaduz. In English. {#san-francisco}

- **Zurich's passport was shown as not found** on its own buttons and in the comparison. It is there now.

### Added

- **Two towns side by side:** what each has for the same wants, what it says it costs and takes, and what residents
  found it cost and how long it took. The assistant answers comparisons from it. {#compare-towns}

### Fixed

- **The Ask button on a town's pages now knows the town.** The chat opened from /zurich or /vaduz had no authorities
  to read; the question box on the page itself already did. {#assistant-knows-the-town}
- **Offer under any of your names**, not only the first, and a deleted profile takes its offers with it.
- South Ossetia's codes are read into every one of their articles, so each can be amended on its own; many headings in
  the Tax Code had been missed. {#contested-codes}

## 2026-12-29

### Added

- **Six buttons in every town:** Housing, Work and money, My business, Papers and travel, Family, Help now. Each opens
  the things people want there, most frequent first, with who does each in that town: the official way, companies and
  charities, or people among themselves. {#six-doors}
- **Where nobody is found, say so.** "I need this" counts you without a name or address, and "I can do this" puts your
  public profile there for your neighbours to find. {#say-what-you-need}

### Fixed

- The front page, every town's page, More and My file always open: they are no longer held back behind "Solon is
  busy" while other programs keep the server at work.

### Changed

- **On a phone Solon is an app.** A bar at the thumb leads to your own town, what you wait for, asking, changing a rule
  and everything else; every other page has a way back. The website's menu button and footer, the chat bubble and the
  feedback tab no longer stand over the text there: all of it is behind "More". A town's page shows the question and
  its needs on the first screen, and an answer takes the whole screen. {#phone-app}

### Added

- Solon can be put on a phone's home screen from "More". It then opens at your own town, without a browser around it.
- The tab of your file shows how many answers are late.

## 2026-12-28

### Fixed

- Saying your plan for a business in one sentence no longer lets the AI pick the legal form: it only notes what you
  said, and the form follows from fixed rules.
- Papers for a founding are kept on the device while you write them, so a closed page no longer loses them.
- A need said plainly ("I'm hungry and have no money") is answered at once with who helps, when and where, instead of
  waiting for a model. Where somebody may be in danger the police's number comes first.
- An answer about a rent increase, a move or a tax return offers the plan with the dates and letters, not only the page
  that explains it.
- Charts of places no longer push the page sideways on a phone, and names on them no longer overlap there.
- Zürich's page on founding a GmbH left out the report on who owns it and named an old waiting time.
- A moving plan filled from a sentence knows that Feldkirch is abroad and an Austrian needs a permit for Vaduz, and
  calls a step overdue only once the reader's answers say it is theirs.
- The weekly look at the offices' own pages took an hour and did not say that the city of Zürich's site answers
  no data centre. The city's pages are now checked separately, and any other site that falls silent is reported.

### Added

- **Does this still make sense?** `/law/errors` now also asks about rules that do not agree or come from another time:
  in Liechtenstein a shop may sell no beer to anyone under 18, while the youth law forbids drinking it only under 16.
  And it lists laws made under a law that is no longer in force, and laws that send people to an office that is gone,
  in Liechtenstein, Swiss federal law, the canton and the city of Zürich, each with the law's exact words.
  {#laws-that-disagree}
- **Say it once, press once.** "My heating has been broken since Monday" on Zürich's or Vaduz's page is enough: the
  finished message to the landlord is there, in German, with the article that gives you the right and a day to answer
  by, and goes from your own mail or messenger. Twelve matters: repairs, noise next door, leaving a flat early, the
  deposit, a work reference, unpaid wages, the reasons for a dismissal, what a company knows about you, Vaduz's proof
  of residence, and, where the law asks for a signature, a payment order, a penalty order and a benefits decision.
  The wording is fixed and checked; the free AI only puts in what you said, and without it your own words stand.
  {#say-it-once}
- In an answer, what can be pressed comes before what can be read.
- **Every place opens with "What do you need?"** The page of every town, region and country now begins with its
  photograph (the Earth's where there is none), the question, a box to say or write it in, and buttons. Where a place's
  dealings are written out the buttons open them; elsewhere they ask the assistant. `/zurich` and `/vaduz` are the
  same page at an address you can say aloud. {#every-place-lands}
- **One page for a town two authorities claim.** `/yalta` (Russia and Ukraine) and `/tskhinval` (Georgia and South
  Ossetia) stand under no country. For the same matter, a passport, a birth certificate, a business, a doctor, a
  lawyer, each side's way is beside the other's: where, papers, cost, days, with the page it was read on, and first
  what each side's own law can punish. What nobody has read yet says so. The assistant answers from both.
  {#both-sides}
- The front page is Solon's again: where do you live, and three things to do here, get something done, change a rule,
  do it yourselves. A place you choose is kept on your device and comes first the next time.
- On the page of a place that is not written out, the assistant no longer answers with Zürich's offices, and somebody
  in despair is shown where to find a help line in their own country.
- **Prove where you live, or that you pay your rent, without an office.** `/certificates/ask/address` and `/rent` hand
  a ready message to your messenger; the landlord, flatmate or neighbour confirms it in a few answers, and you get a
  certificate anybody can check. It stands above the office's paper on the pages for proof of residence and the debt
  extract, and in the assistant's answers. Such a confirmation is on no public list. {#confirm-each-other}
- The front page opens on the Earth again, with the question and the box on the photograph, and shows six things people
  do among themselves without an office.
- **Founding a business, made easy for everybody.** One short question at a time, each a tap, and "I don't know" is an
  answer too. Nobody has to know a legal form: say who owns it, what could go wrong and what you can put in, and the
  page says what fits (alone, a partnership, a GmbH, an AG or an association), why, what it costs, how long it takes
  and whether your work needs a permit. Then one next step at a time. Every plan, moving house too, now works like
  this. Who is unsure about everything gets the simplest beginning and a short list, not every step there is.
  {#founding-made-easy}
- **Every kind of founding has a way through.** A company as an owner, several owners, an AG with half its capital paid
  in, nobody living in Switzerland, things instead of money, a business that runs already, a job beside it, no job, or
  under 18: each gets its own steps, and where a notary has to write the papers, a message ready to send. New papers:
  an AG's articles and board minutes, and a partnership's agreement and registration.
- **An honest comparison** with EasyGov, paid services and Britain, with prices and where each is better.
- **Found a company in Zürich.** "Starting a business" is now a plan: say what you want to start and when, and get
  your own steps with dates. For a GmbH it checks the name in the federal register, and writes the articles, the order
  to the notary, the registration, the report on the owners (law since 1 October 2026) and the address declaration.
  The bank, the notary and the register remain outside, each with what to bring, where and what it costs. For a sole
  business it writes the registration. Names, birthdays and addresses never leave the device. {#found-a-company}
- **Starting a business in Vaduz** as a plan, with the simple founding that needs no notarised deed.
- **The front page asks "What do you need?"** Say it, write it or photograph a letter, or press one of eight things
  people say most: a letter from the landlord, taxes, moving, travel, a lost job, food, safety, a place to sleep. It
  follows where you live (Zürich, Vaduz, or an honest "not built yet"). Below: what works without an office, and the
  way to change a rule. How groups decide moved, whole, to `/decide`. {#start-needs}
- **What it takes from you**, on the pages for a passport, moving in, proof of residence, a debt extract and a lost
  driving licence: trips, papers and signatures today and what could be, every demand questioned (what is it for, is
  it needed, what else would do) with the article of law, and one button to propose the simpler way. {#effort}
- **Feeling safe** is a need like food or sleep: the police's number first, then who helps for nothing, then firms
  that charge, Skif among them, marked as made by the same people as this site.

- **The law in numbers.** `/law/numbers` counts the laws of Liechtenstein, Switzerland, every canton and the communes
  held: how many, how many pages, how long it would take to read them, the longest ones and, for Liechtenstein, when
  they were made. It sets places side by side and asks two questions of the 26 cantons: do more people mean more law,
  and do people move to cantons with more law or less? Each law's own page says how long it is. {#law-in-numbers}
- **Certificates that anybody may give**, at `/certificates`. Say what you want, press the button that comes back, and
  answer one short question at a time, each of which can be read aloud. Whoever checks people writes down what must be
  shown and gives a certificate; anybody with its code or its square sees at once whether it is real, what was shown,
  who checked and who paid. Every certificate says that it is not a paper of the state, and whether the law wants one
  besides. The assistant knows a certificate's code. {#certificates}
- **"Do you need the state for this?"** on the pages for founding an association, a will, a care directive, a dispute,
  a sole business, a debt extract, marrying and divorce: no, only partly, or yes, with the article of law.
- A printed page is only the page: no menu, no footer, no floating buttons.

- **A letter with a date on it, handled.** Say "my return is due on 31 March and I won't make it" or "I got a rent
  increase on 20 December", or tap it, at `/government/zurich/life/tax-time` and `/landlord-letter`, and the same for
  Vaduz: your last day, the office's own form and the finished letter for more tax time, instalments, the reasons
  for a notice or a lower rent. {#government-plan-more}
- Certificates of birth, marriage, family and death, the land register, and renting a hall from the city or the
  commune, for Zürich and Vaduz: many people want them and they were missing.
- Someone to fill in your tax return, free, cheap or from a firm at its published price, and how to help others
  yourself. A firm is marked as one, and nobody can pay to be listed.
- **Start from what you need, not from which government is responsible.** `/government/zurich` and
  `/government/vaduz` begin with your question and with what most people come for, in the order of the National
  E-Government Study 2025. Which level decides is on each page, and nobody has to know it first. New among them:
  the communes' cheap rail day pass.
- **Who helps beside the authorities.** Something to eat, a bed for tonight, debts, a doctor without insurance,
  the landlord, papers, violence at home and more, each on a short page such as `/government/zurich/help/food`:
  Essen für Alle, Café Yucca, Pfuusbus, Meditrina, the debt advice centre and others, with who may come, when,
  where and the number to call, and then what the authorities owe you. When no free AI answers, the assistant
  still says these first. The same organisations stand on the pages
  of the dealings they bear on, and the assistant names them. A weekly check reads their pages again. {#government-help}
- **Moving house, as your own plan, in Zürich and Vaduz.** Say it once ("we move to Wiedikon on 1 March, with a
  dog") or tap the answers at `/government/zurich/life/moving-here`: every step that is yours, in order, with its
  date, the papers, the form, the letter to the landlord and one for everyone else, and all dates for your calendar.
  Tick off what is done; the place's page and your file then say what comes next. Your answers stay on your device
  and nothing is sent to an office for you. {#government-plan}
- **Vaduz has pages of its own** at `/government/vaduz`: fifteen dealings the commune decides itself, from
  registering and tax by instalments to the money it pays back for bus passes, sport and music, beside everything
  Liechtenstein decides. {#government-vaduz}

- **South Ossetia's statistics, with whose account each figure is.** `/statistics/place/wikidata-q23427`
  lists thirteen series from its State Statistics Office's compendium for 2025: population, births,
  deaths, jobs, wages, GDP, the state budget and the aid from Russia in it, registered crime, physicians.
  Each says how it is counted and what limits it, and what Georgia's statistics office, the World Bank,
  the United Nations and the Parliament's budget law say about the same thing. Below them: seven measures
  the office does not publish, the places that do, and whom to ask. Linked from South Ossetia's page and
  from its comparison with Georgia. {#contested-statistics}

## 2026-12-26

### Added

- **An answer says when its official page has changed.** Every week the amounts, deadlines and dates under
  `/government` are looked for on the offices' own pages. Where one is no longer there, the page and the
  assistant say so and send you to the office's page first. {#government-watch}
- **Where do you live?** (`/government`) Zürich, the rest of its canton, the rest of Switzerland, or
  Liechtenstein. Each shows what its own authorities decide together with everything decided above them,
  and says at each step who that is: the city, the canton or the whole country. {#government-levels}
- **Switzerland, whatever the canton**: what is the same everywhere and where to find your own office, in
  German, French, Italian and English. Moving, taxes, passport, health insurance, unemployment, pension, the
  criminal record, disability insurance, a forgotten pension fund, customs, foreign diplomas, military
  service and more. {#government-levels}
- **Liechtenstein, the whole country**, from a residence permit to the tax return, in English and German.
  {#government-liechtenstein}
- **What was missing in Zürich**: tax at source, divorce, inheritance, reporting a theft, the vehicle
  inspection, a lost driving licence, the Gymnasium exam, moving away, lost property, a flat from the city,
  care at home, reporting damage, bicycles and German courses. {#government-levels}
- **Zürich in eight languages.** Every dealing, life event, residence-permit answer, city form and what to
  do after a no is now in French, Italian, Russian, Chinese, Japanese and Korean too, and can be searched
  for in them. Until now those readers got the steps in English. So are proposing a change to the law,
  the use cases, the ideas behind Solon and what it can do. {#i18n-services}
- **Help in a crisis comes first.** Someone who writes that they want to die is shown at once whom to
  call, day and night. Before, the assistant showed nothing. {#zurich-assistant}
- **Two more dealings in Zürich**: a fine (pay it, pass it to who was driving, or contest it, and by when)
  and noise at night (whom to call, and what is allowed). {#zurich-processes}

- **An assistant that knows how Zürich works** (`/government/zurich`). Say what you need as you would
  say it, in any language, by typing or speaking, or photograph a letter from an office or add its PDF.
  It answers from the written-out dealings: whether you can, with your residence permit, the steps,
  the cost, and the page where it is done. {#zurich-assistant}
- **Ask from any page, bottom right.** The assistant moved from the header to the corner of every page,
  on a computer and on a phone, and can be spoken with. {#zurich-assistant}
- **Learning to drive** says what to bring and that every foreigner's permit counts as identification,
  also N, F and S, and what changes on 1 January 2027. {#zurich-processes}

- **Say what you think of Saudi Arabia's draft laws.** The government's own platform, Istitlaa, is now
  the first official way listed there: every draft on the economy and development is published for at
  least 30 days, anyone may comment, also without their name being shown.
  How a new special economic zone is founded there is written out too, from the first letter to the
  decision of the Council of Ministers.
- **Zürich's dealings in the reader's own language, also without an AI.** Every dealing can be found by
  its everyday words in French, Italian, Russian, Chinese, Japanese and Korean. {#zurich-assistant}

### Changed

- **The assistant answers at once where it knows the matter**: what to do, the cost and the page, while a free
  AI still reads the exact question. Someone in danger gets the numbers to call immediately, without an AI.
- **"Planned" says where.** Whatever the site calls planned now links to its place on the roadmap.
- **The Zürich page is shorter.** One box, what is happening in your life, everything step by step; the
  city's forms, the offices and the rest open when asked for. {#zurich-government}

### Fixed

- Moving to Zürich from elsewhere in Switzerland: the city had moved its page. The new one is linked, with the
  fee, the papers to bring and what to do when no appointment is free in time.
- **Finding the right page without an AI.** 89 questions as people type them, with slang, dialect and
  spelling mistakes, are now tried on every change; 14 of the first 85 used to lead to a wrong page or none.
- **What a residence permit allows is not the whole answer.** Asked about opening a café with permit F,
  the assistant said it is free and needs no permission, which is true of working for oneself and not of
  the café, whose licence costs CHF 341. An answer now has to say what the thing itself needs too.
- **No waiting for an AI that is not there.** Solon remembers which free models have used up their day
  and does not ask them again. Where the steps can be given without one, they come at once.
- **An answer even when no AI gives one.** The free models fail now and then. The assistant then gives
  the steps itself, word for word as the dealing's page has them, with the rule for the reader's permit
  and the number to call. What the reader's own words name is always looked at, whatever a model picks.
- **The closest pages when no AI is there at all**: the reader's words are compared with every dealing's,
  and shown as a guess. The answer no longer says what is allowed or forbidden unless a page does.
- **Four more dealings in Zürich**: voting, handing in a petition (open to everyone, with any permit),
  getting rid of a sofa, and a permit to buy a weapon. A lost passport now starts with the police.
- **Five sentences that said more than is true.** What a break-in could reach (also email addresses and
  scrambled passwords), what the accounts show (the balance, not where money went), who can change which
  decisions are for people only (a group's people, by vote), and that a full copy of the record and the
  payment through OrangeCat are planned.
- **No more pages for half a sentence.** "I want to start driving, I have status N" listed companies and
  kindergarten, and someone who wrote that they are being hit was shown family reunion. A page now has to
  fit what was said, and help after violence comes first, with the numbers to call. {#zurich-assistant}

## 2026-12-25

### Added

- **Are you allowed to?** The pages on starting a business, a GmbH, a restaurant or an association
  answer it for your passport or residence permit first, from the law and the canton's own rules, and
  say what is open to you if the answer is no. What you choose stays on the page. {#zurich-permits}
- **Found an association (Verein).** Say what it is for and get its statutes and founding minutes in
  German, ready to sign. {#zurich-association}
- **Letters in your own words.** Say or type what you want from an office, in any language, and get
  the letter in German; then say what to change. Your name and address are never sent. {#zurich-letters}
- **Dealing with Zürich, from start to finish** (`/government/zurich`). Forty-seven things people do
  with the authorities, each written out on the same card in English and German: whether it is for
  you, what to have ready, the steps, the cost, the time, what happens next and what to do if they
  say no, with the articles of law behind it. {#zurich-processes}
- **Ten things that happen in a life**, from moving here to a death in the family, each with every
  step in the order it is due. {#zurich-life}
- **What each office is for.** Every office of the city and those of the canton people deal with say
  in plain words what they do, when they are open, and everything you can do there. {#zurich-offices}
- **Your file.** Keep your name and address for your letters, and follow what you sent: when an answer
  is due, a date for your calendar, and a letter that asks where it stands. It stays in your browser;
  this site never receives it. {#zurich-file}
- **Zürich's government in one place** (`/government/zurich`). Say or type what you need, in English
  or German: the official form, how it is done, and the office. 167 services of the city that you can
  start online and 1,750 offices, courts, communes and institutions of the canton, each with its own
  page: contact, how it takes formal submissions electronically, and a letter you can write to it.
  Read from what the city and the canton publish, and read again every month. {#zurich-government}

### Fixed

- **Whole sentences find the right page in Zürich.** "Can I open a business or a Verein with status
  N" used to find only an office; now it finds the pages that answer it, and a legal question about
  it goes straight to the articles that settle it, and says what the page says. {#zurich-permits}
- **Everyday questions about rent, notice, work and debts go straight to the articles that settle
  them.** "My landlord raised my rent, how long do I have?" was answered without the thirty days of
  Art. 270b of the Code of Obligations. These questions no longer depend on what an AI model thinks
  of, and in Zürich the answer names the office to turn to. {#everyday-law}
- **Searching the law with English words** finds the German rule ("building permit" finds
  Baubewilligung), and a search of common words no longer takes many seconds.
- A law search has one time limit for everything it tries, and the words found are readable on the dark
  page.
- A vote day that has passed is no longer shown as the next one, and the law page says when the law
  was read.

## 2026-12-24

### Added

- **Errors in the law, beside the article they stand in.** 529 references to repealed or missing
  articles, language versions that differ and slips in the wording, in Swiss federal and cantonal
  law and in Liechtenstein's, each with who found it and a way to propose the fix, at `/law/errors`.
  The Swiss ones come from two open projects; the 26 in Liechtenstein's law are Solon's own, and
  the check behind them is recomputed in Lean. {#law-errors}
- **Ask about any page.** A speech bubble in the header opens an assistant beside the page you are
  on, typed or spoken, in eight languages. It reads the page, Solon's statistics and the law, names
  the source of every statement, and is shown only when every number in it is one its sources hold;
  otherwise you see the sources. It never reads your own pages or drafts. {#stats-assistant}
- **Population, area, GDP, unemployment and life expectancy for every country** the World Bank
  covers, in its own definitions. {#stats-country-facts}
- **Tallinn's and Narva's own regulations** can be read from Estonia's State Gazette, and each city
  shows how its residents change them: one per cent of those aged 16 or over, by § 32 of the Local
  Government Organisation Act. The texts appear once the first load has run. {#law-ee-local}

- **How the cantons of Zürich, Zug and Ticino change their law**: initiatives and referendums with
  the signatures, the time and the provision, read in each canton's constitution. They show on the
  place's page, and the assistant knows them.

### Fixed

- **Searching the law for a short word finds that word.** "Hund" was also read as a slip for "und"
  and "Bund", which matched nearly every article: the answers were unrelated and took up to fifteen
  seconds. Spelling is now corrected only when the law has no such word.

### Added

- **Say what you want, and see your three choices** (`/change`): change it here (who decides, the rule in
  the way, your first official step), go where it is already so (each place with the sentence that
  shows it), or build it with others. It works for any place, also where the law itself is not held.
  Places are found as you type, or from where you are. The official ways are on record for Iran, Saudi
  Arabia and the Palestinian territories too, and the West Bank, East Jerusalem and Gaza say that more
  than one authority governs or claims them, with each side's own words. {#three-choices}
- **How to change European Union law**: a petition to the Parliament and a citizens' initiative, each
  with who may start it and what follows, wherever a place's laws are shown. Your own page now
  speaks all eight languages, and searching for a place answers without a wait. {#eu-routes}
- **Belong to any community, and leave it** (`/account`, `/orgs`). Invite someone to your group with a
  link; they ask, the members vote, and they take the seat if they still want it. Anyone can leave
  at any time, without asking. Every group now suggests, votes and counts its votes on its own
  page, where before only the first one could. Your page shows all your communities together: what
  waits for you, the laws you live under and how you can change each, your groups, the changes you
  asked for and the names you speak under. {#belonging}
- **Public profiles, and more than one to a person** (`/profiles`). A profile is a name you speak
  under, with its own words and places. You may hold several, like a writer's heteronyms: no page, no
  public record and no copy of the database shows that two are yours. A proposal carries a name only
  when you put one there, each person counts once however many names they have, and a name can be
  taken off again. A place's page lists those who say they live there. {#public-profile}
- **Change a rule, starting from where you live** (`/change`). Say the place and what should be
  different: the rules that match, who decides them, the official ways open to you (what anyone may
  do first), and what comes next. On the front page, in the Law menu and on every place's page. {#change-a-rule}
- **My places** (`/my-places`): mark where you live and places you follow, and see what changed in
  their law, what people propose there and a few figures. Kept in the browser only. {#my-places}
- **Official ways and letters that were missing**: Estonia's collective address to the Riigikogu
  (1,000 residents), Liechtenstein's petition to the Landtag through one of its members, the petition
  to Zürich's Kantonsrat, and Vladikavkaz as a place, with the initiative its charter gives. Letters
  are now written for the Confederation, the Canton of Zürich and Liechtenstein too, not only the
  City of Zürich. {#more-ways}

### Fixed

- **A tie is a tie.** When options share first place in a ranked, scored, approval or dot vote,
  nothing is decided and members vote again between those options only; the form opens filled in.
  Until now the option listed first won. Votes already closed keep their result.
- **A vote that exactly reaches its quorum now always counts.** A rounding error made some of them
  expire: 7 of 100 members under a 7% rule, and, where voting weights are fractions, some votes under
  the 30, 40 and 60 percent rules Solon offers. A tie between fractional weights could also pass.
  Every quorum from 1 to 100 percent is now tested.
- The assistant answers or shows its sources within about a minute, never a bare error; asked about a
  place by name, it always has that place's official ways in hand. A vote's title is quoted once.
- **"How can I change a law in Zürich?" gets the real answer**: the assistant reads the official ways
  Solon records for a place, with who signs, how many and by which provision. Where no answer passes
  the check, it shows the sources nearest the question.
- **Texts no longer sit tight on what follows them**, on 53 pages and panels.
- A theme's rankings name their measure and show where places are skipped; no name in a comparison
  chart is written over another place's point; the possible range of a share reads in per cent.
- **Each year of a statistic names the publisher it was read from**, on the page and in downloads,
  where one source was credited for all of them before.
- **Every statistics page holds back impossible figures by the same rule** and says so at the top;
  a figure far from every other place's is marked to look at twice. {#stats-checkable}
- **Statistics pages can be read with 200 places on them**: a place picker you can type in, short
  rankings with the full one a tap away, and comparison charts whose names no longer overlap.
- "Total (share of GDP)" says what it is: total government expenditure.
- North Ossetia's law is found from the republic's own page.
- The header stays on one line in French.

## 2026-12-18

### Fixed

- **Links shared in WhatsApp, Signal, Teams and Mastodon show the page again**, not a "Solon is
  busy" card: their link previews are now known like Slack's and iMessage's.

## 2026-12-08

### Added

- **How states are born.** Every state born since 1990, with how it came about, whether the state
  it left agreed, the referendum where the source states it, and whether people died; a page that
  counts agreement against violence and lists each with its source. {#state-births-1990}
- **The divorce papers.** What a peaceful separation has to settle in eight clauses, each beside
  how real cases settled it; every proposal for independence, a new state or a moved border links
  its papers. {#divorce-papers}
- **A group can propose, and rank competing futures.** A group's page now has "Propose something";
  where proposals compete for one place, each group working for one opens a ranked vote with the
  options already in. {#planned-ranked-groups}
- **A strip through time** opens each place's history: 1900 to today, each change marked peaceful
  or by war. {#time-strip}
- **A back office, and a blog written in Solon.** `/manage`, for the human members of Solon's own
  organization and a 404 for anyone else: Overview, Inbox, People, Health, Money, and Blog, where
  posts are written in the fleet's composer and published beside the ones kept in the code. Adding
  or removing a person opens a membership proposal: a seat comes from a vote. {#back-office}
- **The home page** says what Solon is for: borders move, by vote. {#home-change}
- **The account page** leads with a person's groups and keeps settings behind one disclosure
  (shipped 2026-12-07). {#account-simple}

- **Groups for a proposal.** "Start a group for this place" on a proposal's page now founds a group
  linked to that proposal, and the proposal's page lists every group working for it, with members
  and open votes. Several groups may work for one proposal; none is the proposal itself. {#planned-groups}

## 2026-12-07

### Added

- **"And before that?"** A place's page shows who governed its land, newest first, each period
  with how it ended (by vote, act of parliament, treaty, agreement, declaration, arbitration,
  occupation or war) and where that was read: Slovakia back through Czechoslovakia, the Slovak State
  and the Kingdom of Hungary; Slovenia through Yugoslavia and the Habsburg lands; Estonia; South
  Tyrol; the canton of Jura. The plan it starts, how Solon makes the peaceful route the easy one, is
  `docs/design/2026-12-peaceful-change.md`. {#lineage-first}
- **Proposed places.** Twenty proposals for a place to govern itself differently, each with what
  is proposed, where, what has happened (every event with the page it was read from) and the
  official route a step could take: Veneto, Padania, Lombardy's autonomy, South Tyrol, one Tyrol,
  Sardinia, Catalonia, the Basque Country, Scotland, Flanders, Bavaria, Corsica, Greenland, the
  Faroe Islands, Quebec, the State of Jefferson, Greater Idaho, Texas, and two that were achieved,
  the canton of Jura and Moutier's move to it. {#planned-data}
- **A page for each, with its map.** `/places/proposed` draws every European proposal on one map;
  each proposal's page draws where it lies with the countries around it, lists the proposals it
  contains or competes with (Veneto inside Padania, and against it), and leads to starting a group
  for it. A region's page lists the proposals that cover it, side by side, none as the place's
  own. In the Places menu. {#planned-pages}
- **The United States' route for a new state.** Article IV, Section 3 of the Constitution: a new
  state formed from part of another needs the consent of every state concerned and of Congress, in
  eight languages. {#planned-routes}

## 2026-12-02

### Added

- **Italy has places of its own.** Its 20 regions, five of them with a special statute, its 110
  provinces, metropolitan cities, free municipal consortia and autonomous provinces (Trento and
  Bolzano/Bozen), and its 7,894 comuni come from ISTAT's list of the current date, Sardinia's
  provinces as they stand since the reform of 1 January 2026. A comune of South Tyrol, San
  Giovanni di Fassa and the Slovene-speaking comuni near Gorizia and Trieste carry their second
  official name beside the Italian one. Every region and province the world list held keeps its
  page, but for the provinces of Sassari and South Sardinia, which the reform abolished. {#places-it}
- **Austria has places of its own.** Its nine Länder, 79 political districts, 14 statutory cities
  and 2,077 further Gemeinden come from Statistik Austria's regional classification, with Vienna
  as the Land, district and Gemeinde it is and its 23 districts in it: Innsbruck, Kufstein and
  every Tyrolean Gemeinde have a page under Tyrol. Twenty-one Burgenland Gemeinden carry the
  Croatian name, and Oberpullendorf the Hungarian one, that the Volksgruppengesetz gives them.
  Every place the world list held keeps its page. {#places-at} {#places-at-names}

## 2026-12-01

### Added

- **The Netherlands and Belgium have places of their own.** The Netherlands' 12 provinces and 342
  municipalities come from Statistics Netherlands' list for 2026, with Bonaire, Sint Eustatius and
  Saba as the public bodies they are. Belgium's 3 regions, 10 provinces, 43 arrondissements and
  565 municipalities, as they stand since the mergers of 1 January 2025, come from Statistics
  Belgium's own nesting with their NIS codes; the Flemish, French and German-speaking Communities
  are there too, each over the municipalities of its language area, the German-speaking one over
  its nine. Every place the world list held keeps its page. {#places-nl} {#places-be}
- **Brazil, Argentina and Chile have places of their own.** Brazil's 26 states, the Federal
  District and its 5,569 municipalities come from IBGE, with Fernando de Noronha as the state
  district Pernambuco's Constitution makes it. Argentina's 23 provinces and the Autonomous City of
  Buenos Aires, their 512 departments and partidos, the City's 15 comunas and 1,877 local
  governments come from the Instituto Geográfico Nacional. Chile's 16 regions, 56 provinces and
  345 communes come from the Library of the National Congress, by their CUT codes. Every place the
  world list held keeps its page. {#places-br} {#places-ar} {#places-cl}
- **The West Bank, East Jerusalem, the Gaza Strip and the Golan Heights, side by side.** Each has
  a page and a comparison: who governs which part and over whom, in the words of the Interim
  Agreement of 1995 (Areas A, B and C), who regards it as part of its territory in that side's own
  text, how the UN Security Council describes it in its resolutions' words, and what the State of
  Palestine's Basic Law, Israel's Basic Laws and Syria's Constitutional Declaration say on the same
  questions as everywhere else, every quote with its page and the day it was read. A question
  nobody has read yet says so. {#contested-layers}
- **Israel's localities have pages.** Every locality Israel's Central Bureau of Statistics lists,
  1,267 of them, under its seven districts, including the 127 its file places in the Judea and
  Samaria Area; the West Bank comparison opens them. {#contested-il-localities}
- **Sources published as PDFs are checked every week too.** The weekly check reads a PDF's text,
  so a resolution or a law that changes or disappears is found like any page.
- **Ukraine, Russia, Belarus, Latvia and Lithuania have places of their own.** Each country's
  pages now come from its own register where one could be read: Ukraine's 27 regions, 136 raions
  and 1,772 territorial communities from its KATOTTH codifier; the Russian Federation's 89
  subjects as its Constitution lists them, with the Federal Tax Service's codes; Latvia's state
  cities, municipalities, towns and parishes from its ATVK; Lithuania's municipalities and
  counties by Statistics Lithuania's codes; Belarus's regions and districts, from Wikidata until
  one of its registers answers. Every place the world list held keeps its page, its figures and
  its photograph, and its old address leads to the new one. A place named in Cyrillic or Hangul
  gets a readable address.
  {#places-ua} {#places-ru} {#places-lv} {#places-lt} {#places-by} {#law-ua-ru-held}
- **South Korea, North Korea and Singapore too.** South Korea's provinces, metropolitan cities,
  cities, counties and districts come from its Ministry of the Interior's code register, which
  since 1 July 2026 lists Gwangju and South Jeolla as one unit; North Korea's provinces and
  cities and Singapore's five Community Development Council districts come from Wikidata, since
  neither country's own register answered. {#places-kr} {#places-kp} {#places-sg}
- **Crimea, Sevastopol and the Donetsk, Luhansk, Zaporizhzhia and Kherson regions: both claims,
  side by side.** Ukraine and the Russian Federation each count this land as their own, each in
  its own text. Each now has a comparison page with both sides quoted on the same questions
  (the territory, who may propose a law, citizenship, moving and leaving, defence), each quote
  with the page it was read on, listed in alphabetical order; Solon says which text says what,
  never which is right. Each side's own page of the place says that the other also claims it and
  links the comparison. {#contested-areas}

## 2026-11-30

### Fixed

- **When the site is busy it says so, and answers again in seconds.** The site stopped answering
  for hours on 2026-11-28, 2026-11-29 and again this morning: its one process was working flat
  out and every page waited behind it, the health check included. It now measures how much of
  its time it spends working. Mostly working, crawlers are asked to come back later; with no
  free moment for eight seconds, a new reader gets a short page in their language that loads the
  real page by itself a few seconds later, in place of a page that never arrives.
- **A scraper posing as a browser no longer takes the site down.** The web server's log showed
  what kept the site busy: in forty minutes 4,608 requests from hundreds of addresses, each
  calling itself an ordinary browser, walking every act in every language. While the site is
  busy, a request without a reader's pass now gets a very small page whose script earns the pass
  and loads the page again. A browser is through after one reload it does not notice; a program
  that only downloads pages gets the small page every time. While the site has time to spare,
  nobody is asked for anything.

## 2026-11-29

### Added

- **A chat in a page opens over the whole screen.** The law chat on a place's page, on
  /law/ask and while drafting a change, and the governance chat, have a Full screen button in
  their header. The same chat opens over the screen and goes back with the button or Escape;
  the conversation and the words being typed stay. It is chatkit 0.47's `expandable`, so every
  app with such a chat gets the same behaviour.

### Fixed

- **A question about the law is also searched by its own words.** Asked from Lugano's page,
  "Welche Kündigungsfrist gilt hier für Mieter?" was answered with "the law names no notice
  period": the search words a model chose that day were useless, and the articles that state
  the period (Code of Obligations, Art. 266a to 266f) hold neither "Kündigungsfrist" nor
  "Mieter". The stems of the question itself (kündig, frist, miet) are now searched beside the
  model's words, so those articles reach the answer whatever the model plans.
- **A link no longer loads the page it leads to before you tap.** One visit made up to 778
  extra requests to the server, and a few readers were enough to stop the site answering
  (2026-11-28 and 2026-11-29). A page read is now one page drawn.

## 2026-11-28

### Added

- **The checks are a shared package.** `@bitbaum/datakit` 0.1.0 is published on npm from the
  bitbaum kits, and Solon now uses it rather than its own copy, so every app that shows
  numbers judges them with the same checks. Solon keeps its own release gate on the score.
- **A rule that makes the checks worse cannot be released.** Six real series of each national
  statistic are kept as a sample, and the checks must keep their score on mistakes planted
  into it: no true figure held, and floors just under today's catch rates.
- **The checks can be told that nothing is an ordinary value.** Run over the commune figures
  added today, the zero rule would have held 20 true figures: in a commune of 86 people the
  five-year average of dwellings built really does fall to nothing. A measure can now be
  declared able to be zero, and that case is a test. The commune explorer and each commune's
  page now run the same checks: of the 57,972 jobs, building and election figures none is
  held.
- **A public page on how the figures are checked.** `/statistics/quality` states each check in
  plain words, lists every figure held back or marked today with the publisher's value and a
  link to its series at the source, and shows the score of the checks on planted mistakes,
  worked out live from the site's own figures.
- **Tables that must add up, and two publishers compared.** For every country and year, the ten
  functions of government spending are checked against total spending and the eight kinds of
  revenue against total revenue (1,653 tables, all add up), and the OECD's total spending is
  compared with Eurostat's (446 country-years, all within 5 %; the page says the two are not
  independent).
- **A lone figure of the opposite sign is held.** Planted sign slips caught rise from 78 % to
  92 %, with no true figure newly doubted.
- **The statistics index and saved views read the same checked figures** as each statistic's
  own page, so a figure held on one is held on all.
- **Publishers' mistakes found so far are listed and kept as tests** (Latvia's top income tax
  rate 2025, Venezuela's government consumption 1991 to 2011).
- **The checks on figures are scored.** `pnpm run datakit:benchmark` plants the mistakes
  publishers make (an empty cell as 0, a decimal point one place off, a unit mix-up, a lost
  sign, two digits swapped) into the site's own 2,437 national series and counts what the
  checks catch. First score, 2026-11-28: no true figure wrongly held and 5 of 65,918 marked;
  of planted mistakes, 99.6 % of thousand-fold slips, 92 % of hundred-fold, 83 % of zeros, 78 %
  of sign flips and 74 % of ten-fold are held, but a figure a tenth of its size is only marked
  (78 %) and swapped digits mostly pass (14 % marked). Those two are the next rules to write.
- **Every figure is checked against its own series before it is shown.** A new module
  (`src/lib/datakit`, written to move into the shared kits so every app judges numbers the same
  way) estimates how likely a published figure is a publisher's mistake: an exact zero in a
  series that never comes near zero, a spike that returns the next year, a newest figure far
  from everything before it. A figure that is almost surely a slip is held back and listed with
  the reason and the likelihood; one that is only unusual is shown and listed. Run over all
  65,918 national figures on the site, it holds none beyond the two errors already found
  (Latvia's tax rate, Venezuela's government consumption) and marks seven for checking, among
  them Iceland's 2016 capital transfers and Myanmar's 2021 homicide rate, which are real. The
  statistics index and saved views still read the latest value without this check.
- **Jobs, building and party strengths for every commune.** `/places/explore` now offers, beside
  the population figures and the votes: jobs per 100 residents, dwellings built a year per 1,000
  residents (a five-year average), and the strength of the six largest parties at the 2023
  National Council election. Any two can be plotted against each other, and each commune's page
  shows its own figures with its rank among the communes. The data is the Federal Statistical
  Office's, for 2,112 of the 2,115 communes (2,106 for the elections); the office publishes no
  current rents by commune, so there are none.
- **Tax beside every other figure.** The explorer has a column for the income tax of all three
  levels on CHF 100,000 of taxable income, for a single person without church tax: Solon's own
  estimate from each canton's and commune's published rates, the same the tax map shows. Plot it
  against how a commune votes, how fast it grows or how much it builds.

### Fixed

- **Crawlers no longer walk the commune explorer's 200,000 addresses.** Every vote on every
  commune page linked to the explorer with its own columns, sort and marked commune, each address
  drawing all 2,115 communes. Crawlers now get the explorer's plain address, robots.txt asks them
  to leave the variants alone, and those links are marked nofollow. People keep every address.
- **The site stopped answering on the morning of 28 November.** Every commune page worked out
  where the commune ranks among all 2,115 by reading every commune's figures and checking them
  afresh, about 100,000 rows a page view; a crawler walking the communes kept the server too busy
  to answer anyone, and three releases were rolled back because the server did not answer in
  time. The rankings are now worked out once every ten minutes and shared (a commune page's
  figures take 0.02 ms instead of 250 ms), and the explorer keeps the series it reads for ten
  minutes too.

- **A figure is no longer compared with neighbours years away.** Run over Substrata's 574
  figures, the checks marked one: the 2018 low of the uranium enrichment price, read between
  figures for 2009 and 2024. It is real, and the case is now a test.
- **Latvia's top income tax rate showed as 0 %.** The OECD's table holds 0 for Latvia in 2025,
  an empty cell on its side, and Solon showed it as a rate. A rate of nothing is now refused for
  this figure, so Latvia shows its last published rate, 31.2 % for 2024. The same check removes
  the World Bank's zeros for Venezuela's government consumption, 1991 to 2011.
- **A figure's source link opens the exact series.** A link to the OECD used to open the whole
  dataset with the OECD's default selection. It now opens the table of that country and that
  measure, so the number on the OECD's page is the one Solon shows.
- **Law events arrive with the release that carries them.** The 710 federal votes merged on
  27 November were still missing from `/statistics/events` more than an hour after their
  release, because they waited for an hourly job on the server. The site now writes its
  curated records when it starts.
- **A vote results file could not be loaded a second time.** Loading the file of commune results
  again, as after each vote day, stopped with "Maximum call stack size exceeded" once the results
  were already held. It now loads.

### Changed

- **/compare answers on one screen.** Each topic draws its scale as a bar with every place's
  numbered mark on its step and one line per place saying what the law does; the articles, their
  words and the enforcement reports are folded underneath, one tap away. Tax, topics coded for
  only one place, and the sources are folded too. On a phone the page went from about 9,300 px
  to 3,100 px, and nothing scrolls sideways: a place's level is a small menu, not a scrolling
  row, and suggestions wrap.
- **A place page starts with the place in four numbers.** Under the photograph: the laws in force
  there, how many took effect in the past twelve months, the official ways to change them, and the
  places inside it, each a tap to the part that explains it (and opens it). The three newest
  changes show with the rest one row away; the first group of figures shows and the others fold;
  how its law is changed, the places inside it and the record are a row each. Switzerland went from
  about 9,800 px to 6,100 px on a phone, Zürich from 6,400 px to 5,000 px.
- **The home page's sixteen problems read as one list.** Each card is the problem in the words of
  the person who has it; what Solon does about it and the page where it happens open under it on a
  tap. The audience photographs are shorter on a phone. The page went from about 19,800 px to
  16,400 px.
- **/law starts from the search and the places with the most law.** The examples are buttons; the
  places are tiles with their count and a bar against the largest, deepest first; places with a
  handful of acts, and the cantons, states and communes, fold to a row each. 5,400 px to 2,900 px
  on a phone.
- **/budgets is one chart.** Every government's newest spending as a bar in the reader's currency,
  largest first, with where most of it went and the balance under it.

## 2026-11-27

### Added

- **Every federal vote since 1848 is a law event.** `/statistics/events` now holds all 710 decided
  federal popular votes, from the constitution of 1848 on, beside the events written up by hand.
  Each has its own page: the result with the cantonal votes, how the National Council and the
  Council of States voted, who started it and with how many signatures, and which parties and
  associations recommended a yes or a no. Votes since 1995 also chart the statistics of their
  policy area (social protection spending beside a pension vote), with a note that the measures
  are chosen by area and show no cause. The data is the Swissvotes dataset of Année Politique
  Suisse, University of Bern. The list filters by decade and comes a page at a time; a
  statistic's page lists ten of its events and links the rest.
- **From a vote to its communes and back.** Each proposal on `/places/votes` links to its law
  event, and the event links to every commune's result in the explorer.

### Fixed

- **The deciding question of 8 March 2026 was shown on the wrong proposal.** `/places/votes` read
  the counter-proposal to the Cash Initiative as the deciding question and the deciding question
  as a rejected proposal. The counter-proposal now shows as accepted with 73.4 % yes, and the
  deciding question as a preference. Commune pages no longer count it as a vote with or against
  the country.
- **An accepted vote with no recorded start date no longer says "Nothing changed".**

## 2026-11-26

### Added

- **Swiss communes in numbers.** `/places/explore` lists all 2,115 communes of Switzerland with
  their residents, their change since 2020, the share of foreign nationals and the share aged 65 or
  over, from the Federal Statistical Office's STATPOP (end of 2025). Sort by any column, or plot any
  two figures against each other: one dot per commune, a log scale for population, the correlation
  across them stated with what it does not mean, and any commune marked on the plot from the table.
  Each name leads to the commune's own page. Linked from Places.
- **How every commune voted.** `/places/votes` lists all 102 federal popular votes since 2015 with
  the people's yes, the cantons where both majorities were needed and the turnout, and shows the
  proposals of the next vote day. Each proposal opens the explorer with every commune's yes share,
  to plot against any of their figures. Results from the Federal Statistical Office, by commune as
  communes stand today.
- **A commune's own page now shows it in numbers.** Its residents, change since 2020, foreign
  nationals and residents aged 65 or over, each with its rank among all communes, and how it voted
  on each federal proposal beside the country, with how often its majority went the country's way.

## 2026-11-24

### Added

- **What it takes to make this real here.** A proposed change to the City of Zürich's law now shows,
  under that heading, every way the city's law is changed, each with whom it is open to and the
  provision that says so: a petition to the Gemeinderat or the Stadtrat (open to everyone, no Swiss
  passport needed), an Einzelinitiative and a Volksinitiative (Swiss voters living in the city; 3,000
  signatures in six months), a motion or postulate (filed by a member of the Gemeinderat), and, apart,
  how to contest your own fine (an objection to the Stadtpolizei, then an Einsprache at the
  Stadtrichteramt within 10 days). {#law-route}

- **Write the letter.** From a proposal, Solon writes the petition or the Einzelinitiative in German,
  addressed as the city publishes it, with the change, the reasons, the support counted on Solon and
  the link to the public record with its hash, and makes the PDF to print, sign and post. Your name
  and address are typed and turned into the PDF on your own device; nothing you type is sent to
  Solon or kept. Anyone who is not a Swiss voter in the city is shown the petition, which is open to
  everyone. Solon takes no side, and the letter says the support is evidence, not signatures under
  the law. {#law-handoff}

- **Filing a change with your own key.** The act API now gives the id of the version in force, so a
  signer can compute the hash of what they file and sign it without an account
  (`scripts/amendment-file.ts`).

## 2026-11-20

### Added

- **Compare from where you are.** /compare opens on your own country, guessed from your browser's
  language and marked as a guess; "Start from where I am" finds your commune on your device (the
  position is never sent; Solon is asked only which place carries your country's code). Where you
  already allowed location, it starts there without asking. {#compare-where-you-are}

- **Change places where they are shown.** Each place shows its levels in one row (commune,
  district, canton, country): one tap compares at another level. "Add a place" sits beside them,
  with places near you, the ones you compared before (kept on this device only), suggestions and a
  search. The tax table's own Remove links are gone; the × on each place is the one way.

- **What the law says, and how it is enforced, kept apart.** For each coded topic the page shows
  the written scale from the end that leaves the most to the person to the end that leaves the
  least, each place on the point its own statute puts it, with the articles and their words. How
  the law is enforced is a separate block: who said it, for which years, how far it can be trusted
  and why. It never moves a place on the scale. First topic: using cannabis yourself, in Zürich
  (a fine, ten grams exempt), Vaduz (a fine of up to CHF 50,000) and Monaco (prison possible),
  with five enforcement statements, each with its source and confidence.

### Fixed

- **The source checker reads umlauts written as entities.** Liechtenstein's law pages write every
  umlaut as `&uuml;`; no German word on them could be checked before.

## 2026-11-15

### Changed

- **Speak a title instead of typing it.** The one-line fields where you write words of your own
  (a proposal's title, an amendment's title and heading, an organization's name and place, your
  name on its roster, the question you ask about a statistic, the question on What you can do) now have the microphone the longer
  text boxes already had.

## 2026-11-12

### Added

- **The places inside every country.** Every country's page now lists its states, regions,
  provinces and departments, 4,759 places in 194 countries, each with a page of its own and a
  photograph where Wikimedia Commons has one. A French department sits in its region, an Italian
  province in its region. Taiwan, Abkhazia, Transnistria and Kosovo keep their own pages and are
  not listed inside the state that regards them as its territory. {#world-subdivisions}

- **One person, one seat.** A person on OrangeCat can hold several identities, each its own
  account, so a seat per account could become several seats for one person. Solon now asks
  OrangeCat for an opaque tag per account, keyed to the organization, and refuses a second human
  seat for the same person there. The tag says nothing about who the person is or about their
  seats elsewhere. A suspended seat still counts, so a suspension cannot be dodged under another
  identity. The founding seat and an organization's founder are tagged as they are created; the
  operator's add-member script checks before seating.

### Fixed

- **Place pages no longer wait on an import.** Each import of figures rebuilt the index of where
  places sit, which holds every page that reads it until it is done, though figures move no place.
  It is now rebuilt only when places or their borders changed, and once a day. An import whose
  publisher's file had not changed since the last one stops at once instead of reading it again.
- **Every country's figures can now load.** The governance, spending and safety figures on country
  pages had loaded for four countries only: the scheduled import did all its work inside one
  request that is cut off after five minutes, and asked the World Bank for one country at a time,
  thousands of requests on one day. The import is now a queue that works through whatever is
  behind, hour by hour, tries a publisher that was down again the next day, and records every
  attempt; and the World Bank is asked for all countries at once, eight requests in all.
- **A country's page reads its figures in one query** instead of one per figure.
- **One person, one seat now holds after an identity changes hands.** Solon compared a newcomer
  with the person each seat had when it was given, so once an OrangeCat identity was handed over,
  its former holder was refused a seat they did not hold, and its new holder could take a second.
  Solon now asks OrangeCat about the newcomer and every seat at once, decides on that answer, and
  updates the seats whose person changed; two seats that turn out to be one person's are named
  for the organization to decide. Without OrangeCat's client keys an admission now says it could
  not ask instead of seating unchecked, the tagging script asks once per organization and can
  re-check every seat (`--refresh`), and one Bitcoin key can no longer hold a second seat under
  its uncompressed address.
- **A region named like its country no longer shows the country's page.** The Djibouti Region
  and the City of San Marino showed their country's profile, photograph and budget, and a shared
  link to the US state of Georgia showed the country Georgia's card. A place's country is now its
  own ISO country code, never its name.
- **The statistics page reads every statistic at once**: four queries instead of 136, and a new
  statistic adds none. A place ranked on it shows its latest plausible figure, as its chart does.
- **The World Bank's figures are read from a machine it answers.** It refuses Solon's server, so
  the governance, spending and safety figures it publishes had never loaded in production. They
  are now fetched every day they are due from a GitHub runner, into the same database.
- **The OECD's and Eurostat's figures load in one go.** They were asked for one country at a
  time, 68 sources due on two days a month; each publisher is now one source that asks for every
  country it covers at once. The national figures behind country pages take 17 requests instead
  of 350.
- **Every figure is credited to whoever published it.** Liechtenstein's tax revenue and public
  spending come from its statistics office, which the OECD does not cover, yet charts, the
  statistics index and the country card named the OECD and linked its pages. Each place's
  figures now name, and link, the publisher they were read from.

## 2026-11-11

### Added

- **What a place is like, measured.** A country's page now shows the few figures a reader would
  act on: what the state takes in tax and spends, how it is governed (voice and accountability,
  rule of law, control of corruption, government effectiveness, from the World Bank), and how safe
  it is. Each gives the latest value and its year, where it stands among the countries reporting
  that year, how it moved over fifteen years, and its source. A figure Solon does not hold for a
  place is left out, never guessed. {#place-figures}
- **How the law is changed here, and what changed.** A place's page now sets out the official ways
  the people it applies to can change its law, from the commune up to the country, each with its
  bar and the provision that sets it, and lists the laws that took effect there in the past year.
  {#place-change}
- **Why laws and numbers.** A new page, `/statistics/why`, says why Solon keeps each place's law
  beside its statistics: to see how a place is governed and how it is doing, to mark what a place
  does not measure, and to let groups decide together. Each thing it names says whether it is
  available now or planned; per-place gap reports and "what other places did about a trend" are
  planned, not built. South Ossetia is the worked example: its law and its 2023 budget are on
  Solon, its statistics office's figures and gaps are researched but not yet loaded. In all five
  languages. {#stats-why}

### Fixed

- **New sources load without waiting for their day.** A source added after its day of the month
  waited for the next one, and the World Bank's figures for the countries Solon holds only as
  places of the world have not loaded yet. The daily run now loads up to forty sources that were
  never loaded, whatever their day, so every country's figures arrive within a week; one that fails
  is tried again a week later.
- **Russian place pages read correctly** where a sentence named the place after a preposition
  ("для Россия"), and the law card no longer calls every place below a country a "commune".

- **One Bitcoin key is one seat.** A key answers to three address forms (legacy, native segwit,
  wrapped segwit), and the founding-seat check compared only the form that was claimed. A key
  already seated under one form could take a second seat in the same organization under another.
  The check now asks for the key under every form.

## 2026-11-10

### Added

- **Every place's page, rebuilt around what matters.** The photograph, the name, what kind of
  place it is and its headline facts come first, with the one thing to do next: read its
  constitution, or its law. Below, the law and what a resident can do sit beside the place at a
  glance, without repeating what the photograph already says. The cantons of Switzerland, the
  regions of France, the states and counties of the United States and every other subdivision
  Wikidata photographs now have their photograph too, and a country's places are shown as
  photographs. The list of the world opens on the Earth from Apollo 17 and is grouped by what each
  place is. {#place-page-shape} {#place-photos-subdivisions}

- **Every place opens on its photograph.** A country's page, a proclaimed state's, a US state's
  now begins with a photograph of the place across the screen, its name, what kind of place it is,
  its capital, population and area; a shared link shows the same photograph with its name. The
  Matterhorn for Switzerland, Vaduz Castle for Liechtenstein, Fiagdon monastery for South Ossetia,
  Yellowstone for Wyoming. The list of every country and territory is now a wall of photographs.
  Every photograph is from Wikimedia Commons under a free licence, its author named on it.
  {#place-photos}

- **Every country, and every place beyond the UN, has a profile.** Each country's page now says
  what kind of place it is (a UN member since a given day, an observer, a place that governs itself,
  a territory), with its capital, population, area, languages, currency, form of government and
  heads of state and government, and a way into its constitution and its law. Liberland, Sealand and
  other proclaimed states, Próspera, and seasteading projects have pages too, picked by one stated
  rule; Liberland's constitution is on Solon. The map can show only the places beyond the UN.
  Constitutions loaded so far include Brazil's, Japan's, Morocco's, the Netherlands', Romania's,
  Serbia's and others, each read from a copy whose source and date are on the page.
  {#world-profiles} {#world-beyond-un} {#world-map-beyond}

- **Russia's and Ukraine's constitutions, and a plan for every country's law.** Both constitutions
  are on Solon in their own language, article by article, with how each is amended and, for
  Ukraine, the referendum three million citizens can call. Where a government site would not serve
  the text, it is read from another faithful copy (Wikisource, Ukraine's Constitutional Court) and
  the page says whose copy it is and when it was read; a copy older than the last amendment is
  refused. Every country now has its place in one plan, which shows what Solon holds for it and the
  next step. {#law-plan} {#law-constitutions-p1}

- **Russia's laws, and North Ossetia–Alania's.** The federal laws and the laws of North
  Ossetia–Alania are listed from Russia's official publication portal, each linked to its official
  publication, under Russia and the republic in your language. Each says how that law is officially
  changed: a federal bill goes to the State Duma, and citizens cannot introduce one; the Russian
  Public Initiative takes 100,000 votes for a federal proposal and, for a region, 5% of its people,
  each vote cast through a state services account. The texts are not held yet. {#ru-register}

- **Your proposals cannot be linked to each other.** Whoever files or supports a proposal is named
  in the public record by a name of their own for that proposal only, never by their account.
  {#safe-pseudonyms}

- **Propose a change in Russian, French and Italian.** Writing a change to a law, supporting
  one and reading how that law is officially changed now works in every language Solon speaks,
  not only German and English. On a contested place, "propose" opens each side's law to pick
  the article, instead of a form that asked you to join an unrelated organization, and Georgia's
  constitution is quoted with a translation into your language. {#contested-propose-law}

- **Every page in your language and one currency.** Money is shown in US dollars unless you
  pick another currency, and your pick holds on every page: budgets, contested places and the
  comparison of structures, where a salary quoted in francs now also shows its equivalent. The
  words that came from Solon's own configuration and stayed in English or Russian on translated
  pages (the statistics' scales, the tax forms, the budget lines and their classifications,
  who published each figure, the voting example) now read in German, French, Italian and
  Russian too. {#budgets-money} {#i18n-config}

- **One currency, one language.** Money on the budget and comparison pages is shown in the
  currency you pick (francs by default, or euro, dollars, pounds, roubles, lari), converted at
  that year's average rate from Eurostat and, for the rouble since 2022, the Bank of Russia;
  each page says from what it was converted. A law in another language reads in yours: a
  machine translation, marked as one, with the authentic text a click away, and titles in
  lists translated too. Places are named in your language (South Ossetia, Tskhinval), not only
  in their own. Codes South Ossetia's Parliament publishes as Word files are read from the
  files, article by article. {#budgets-money} {#law-translated} {#law-documents}

- **Budgets: what governments raise and what they spend it on.** `/budgets` lists every place
  Solon holds a budget for, and each opens on one page: revenue, spending and the balance; what
  the money is spent on, every function opened into its parts (old-age pensions within social
  protection, hospitals within health); where it comes from; how both moved since 1995; who pays
  for it where part is received from elsewhere; and every figure's source, down to the
  publisher's own lines. Eurostat's government finance for 30 European countries is read every
  month; South Ossetia's 2023 budget is read from its own laws. Every budget sits on the same
  international classifications, so any two can be compared, and each page ends in "propose a
  change to this budget". {#budgets-model} {#budgets-eurostat} {#budgets-pages}

- **Contested places: two sets of law, side by side.** `/places/contested` lists every place
  that governs itself while another state regards it as part of its territory, and each opens
  the two sets of law question by question, in each side's own words: the original beside a
  translation, the page it was read on and the day. South Ossetia and Georgia are compared on
  the territory, who may propose a law, taxes, citizenship, moving and leaving, and defence, and
  South Ossetia's 2023 budget is shown as its own law states it: 81% of its revenue was aid from
  the Russian Federation, and its own revenue covered 18.5% of what it spent. Every held article
  has "propose a change", and South Ossetia's official route is stated: a bill reaches its
  Parliament through any one deputy. Solon does not say which side is right.
  {#contested-p1} {#contested-ledger} {#contested-route}

- **Easier to find your way.** The header now has four panels of four or five links each (Law,
  Places, Data, Governance) instead of 27 links, with statistics given their own panel. A new
  Find button (also Ctrl or Cmd + K, or "/") searches pages, statistics, places and laws in one
  box. The phone menu folds by section and opens on the one you are in. Every page is still in
  the footer. {#site-navigation}

- **What is measured, and where it is not.** `/statistics/gaps` sets out, for a topic, what each
  place's statistical office collects and publishes, crossed with what and under what law, read
  from the office's own pages; where the same question can be answered in one country and not in
  another; what must come with a new measure so it is not misread (age and sex, income and
  education, where people live, type of offence); the objections and their safeguards; and who
  decides. The first topic is crime by a person's background: Denmark, Sweden, Norway and the
  Netherlands publish a background the office defines, Germany and Switzerland citizenship, the
  United Kingdom and the United States an ethnic or racial category, and in France a Constitutional
  Council decision bars studies that rest on ethnic origin or race. Each page lists what was not
  read, and a group can propose a position from it. {#stats-gaps}

### Fixed

- **Photographs of places always load.** Solon now keeps every place photograph it shows and
  serves it itself; before, about one in sixteen came up black on a first visit while Wikimedia
  asked the site to slow down. {#place-photo-store}
- **The chat on place pages no longer reports an error** for its "Thought for…" line, in every
  language.

## 2026-11-09

### Added

- **Compulsory provision for old age, coded.** Switzerland (BV Art. 112 and 113: the old-age
  insurance is obligatory, and so are occupational pensions for employees) and the United States
  (26 U.S.C. § 3101: a tax of 6.2 percent of wages for old-age, survivors and disability
  insurance) both stand at 3, a duty to a public scheme with no way out; the US coding is
  medium confidence until exemptions are read. Estonia is left uncoded until its provisions are
  read. {#stats-assessments}

- **Research with AI.** `/statistics/research` takes a question about governance, freedom,
  statistics or the law. An AI reads what Solon holds, for a few rounds: series with their
  definitions and quality notes, dimensions that keep the law, practice and results apart, how
  published rankings are made, and the law itself, and the open web where one is configured.
  Every fact it finds is listed as a numbered source, and the report is written from those
  alone: each number must be one a source holds, each citation a source that exists, each
  paragraph must cite, and nothing may pass a verdict on a place or a person. A report that fails
  the check is not shown; the sources still are. {#stats-research}

- **Every country is a place, and governance is measured for all.** 235 more countries are now
  places (the countries no country pack holds in depth), each with the World Bank's indicators,
  and the OECD's tax series for its 38 members. New: six World Bank governance scores (voice and
  accountability, political stability, government effectiveness, regulatory quality, rule of law,
  control of corruption), on `/statistics/dimension/governance`, labelled as what they are: a
  composite of perceptions from 35 sources, estimates rather than definitive ratings. A series a
  law fixes (a statutory rate) is no longer flagged for staying the same for years. {#places-world} {#stats-wgi}

- **How the rankings are made.** `/statistics/methods` describes nine indexes of freedom and
  governance the same way: who makes each, what it says it measures, how (experts scoring
  countries, a composite of other sources, perception surveys, official statistics, coding the
  law), its parts as the publisher names them, whether its data may be shown here with the
  terms quoted, what has not been read yet, and the questions worth asking of every index of its
  kind (who the experts are, whether weights are argued or chosen, whether law and practice are
  mixed). Each page can be explained by AI from what was read and nothing else. {#stats-methods}
- **One list of countries.** The law globe, the statistics map and the OECD sources now read
  country codes from one registry instead of three hand-kept tables. {#places-ssot}

- **A globe you can read.** The atlas now names every country, its subdivisions and its towns
  (Natural Earth for countries and the world's first-level subdivisions, GeoNames for every
  place of 1,000 people or more), placed so that no name covers another and appearing as you
  zoom in. Zooming goes where you point (wheel, pinch, double tap). Subdivisions and towns load
  a country at a time as you reach them. Tapping any place names and outlines it; a town flies
  you to it. The sea is blue, the land is the page, in light and dark. {#places-globe}

- **What it costs to leave.** A new dimension, `/statistics/dimension/exit`, codes from the
  statutes whether a citizen can give up their citizenship and whether leaving is taxed.
  Switzerland (BüG Art. 37: released on request if living abroad with another citizenship),
  Estonia (KodS § 26 and § 29) and the United States (8 U.S.C. § 1481: renunciation before a
  consul abroad) are each at 1, on stated conditions; the United States taxes all property of
  a covered expatriate as if sold (26 U.S.C. § 877A), point 2. Every coding quotes its
  article and awaits a second reader. {#stats-exit}

- **Charts that cannot show nonsense, and help to read them.** A figure that is not a number
  or lies outside what the measure can be is left out of the chart and listed above it, not
  drawn. Places read at dates more than two years apart, a trend from fewer than three
  figures, a ranking of fewer than three places and a scatter of fewer than five points each
  carry a warning above the chart. Every statistic and dimension page now lists its figures
  as numbered facts in plain words, and "Explain with AI" (with an optional question) writes
  an explanation from those facts only. Before it is shown, every number in it must be one
  of the facts, every citation a fact that exists, and every paragraph must cite; an answer
  that fails is asked for again once and then dropped. {#stats-explain}

- **What the law compels, read from the statutes.** `/statistics/dimension/compulsion` shows
  compulsory military service coded on a written four-point scale: Switzerland and Estonia
  at 2 (service with a civilian alternative), the United States at 1 (registration and
  liability; medium confidence, with what is left open). Each coding names the articles it
  was read from, quotes their wording, says how sure the reader is and why, and shows
  "awaiting a second reader" until someone other than the coder has checked it. {#stats-assessments}

- **Compulsory health insurance, coded the same way.** Switzerland's KVG Art. 3 requires every
  resident to insure within three months, with a choice of insurer (point 2). The United
  States' 26 U.S.C. § 5000A still states the duty, but its payment is $0 (point 1). Estonia is
  left uncoded until a reader decides how cover that follows from a tax is placed.

## 2026-11-08

### Added

- **Law, practice and outcome, kept apart.** A new kind of page, `/statistics/dimension/<key>`,
  holds one subject in three layers: what the law says, what happens in practice, and what
  results, never merged into one score. Taxation is the first. The statutory top income tax
  rate and the average tax wedge on a single worker at the average wage (both law) sit beside
  tax revenue and expenditure (outcome), and the gap between them is a table and a scatter:
  in 2025 Estonia's rate is 22% and its wedge 42.6%, Switzerland's 41.4% and 23.0%, the
  United States' 43.7% and 30.0%. The practice layer has no series yet, and says what would
  fill it instead of guessing. {#stats-layers}

- **Every figure says how far to trust it, and every source is checked.** Each figure now
  carries its publisher's own reliability flag (provisional, estimated or forecast figures are
  marked on the charts), each statistic's page reports gaps, unusually large steps, stale and
  provisional figures computed from the figures themselves (the World Bank's homicide series,
  for example, has no figures for 2003 to 2006), and a weekly check fetches every page the
  event and law records cite and confirms it still holds the words the record relies on.
  {#stats-quality}

- **What happened to the law, step by step.** Every mark on a statistic's timeline now opens
  an event page: what changed in the law (the wording before and after), how it came about,
  how each body voted (by party where the record gives it), who started it, sponsored it,
  recommended it or opposed it, what was claimed about its effect and what critics said (kept
  apart from what happened, each with who said it), and what the numbers did around it. Five
  events are loaded, each with the pages they were read on: Estonia's rise of the income tax
  rate from 20% to 22%, the US Tax Cuts and Jobs Act, two Swiss firearms ballots (2011 and
  2019) and the 1982 Kennesaw gun ordinance. {#stats-events} {#stats-event-numbers}

- **Maps, scatter plots and your own axes.** Each statistic has a world map shaded by its
  latest values; any two measures can be set against each other in a scatter plot; every
  axis shows all its measures at once as parallel lines; and you can build an axis of your
  own from the measures you pick, the direction of each and a weight, kept in the link so it
  can be shared, saved or proposed to a group. {#stats-map} {#stats-charts-more} {#stats-axes}

- **Numbers that mean the same thing in every country.** The first version charted central
  government's tax revenue and expense, which made federal countries such as Switzerland and
  the United States look small. They are replaced by tax revenue and expenditure for all
  levels of government, and every chart now says what its numbers cover. {#stats-series}

- **Statistics beside the law.** A new page, `/statistics`, shows five series over time
  for Switzerland, Liechtenstein, Estonia and the United States: the top statutory income
  tax rate (OECD Tax Database); government consumption, government expense and tax
  revenue as shares of GDP; and intentional homicides per 100,000 (World Bank). They are
  read from the publishers every month, and each value is kept with the day it was read.
  Every bar and point opens the publisher's own figures, and every chart can be read as
  a table. {#stats-series} {#stats-first} {#stats-charts}

- **The law a series is about, and its changes on the same years.** A series links to the
  articles it is about, each link with why and the page it was checked on: the federal
  income tax tariff (DBG Art. 36), Estonia's income tax rate (TuMS § 4) and intentional
  killing in Switzerland (StGB Art. 111). Each link opens the article and a way to propose
  a change to it. Under the line chart, a timeline marks every day a version of a linked
  act took effect, with the caveat that a line moving afterwards does not show the law
  moved it. Links are never edited: a change or a removal is a new row in an append-only
  record. {#stats-law-links} {#stats-events} {#stats-timeline}

- **Axes with your weights, saved views as evidence.** An axis reads several series along
  one stated direction. It is a definition with its author, scored only among the places
  shown, and the reader sets every weight. A group can vote its own axes and weights as
  its `statistic_axes` policy. Any chart can be saved under the hash of what it shows, and
  a proposal that links a saved view carries it as evidence. {#stats-axes} {#stats-views}
  {#stats-governed}

- **United Kingdom legislation.** Solon now reads the United Kingdom's Public General Acts
  and Statutory Instruments from legislation.gov.uk, The National Archives' official
  service: each item by its address (`ukpga/2018/12`), titled in English, with its current
  text cut into sections and schedules under the site's own numbers and dated by the day the
  site says that version began. A provision repealed or not yet in force is left out, and an
  act repealed whole is marked out of force. The reader asks once every five seconds, as the
  site's robots.txt requests, and the text is shown under the Open Government Licence v3.0
  with its notice. The server's dry runs listed 1,152 items of 2024 and cut 45 of them
  with no failures; the full load is still to run on Solon's server, and Scotland, Wales
  and Northern Ireland follow. {#law-uk}

- **Germany's federal law.** Solon is set to read every federal statute and ordinance in
  force from the Federal Ministry of Justice's portal Gesetze im Internet: some 6,100 acts,
  each in German under its long title, cut into its paragraphs, articles and annexes
  (`§ 12a` is `par_12a`, `Art 3` is `art_3`), not protected by copyright. The text is
  read again every week and a new version is kept only when the words changed. A question
  that names Germany or Deutschland asks German federal law as well as the European
  Union's. The first load runs on Solon's server; the states' own law is not read yet.
  {#law-de}

- **Genève, Lausanne, Köniz, Fribourg, Neuchâtel, Lugano and Bellinzona.** Seven more of
  Switzerland's largest communes link their regulations from pages of their own, and
  Solon now reads them there, in German, French or Italian, leaving out forms, reports,
  tables of contents, and acts adopted but not yet in force or repealed. Their first load
  runs on Solon's server. A question that names one of them (Genf, Freiburg, Neuenburg,
  Lauis and Bellenz too) asks the commune's own law as well as the canton's. A page of a
  commune's list that cannot be read no longer stops the rest of the list from being
  read.

- **Winterthur, St. Gallen and Biel/Bienne.** Three of Switzerland's largest cities keep
  their regulations in the same kind of collection as Zug's and Glarus's communes, and
  Solon is now set to read them the same way: every act with the day each version took
  effect, cut into articles, from the first load on Solon's server. A question that names
  Winterthur, Biel or Bienne, or St. Gallen asks the city's own law as well as the
  canton's.

- **Luzern, Thun, Chur, Schaffhausen and Sion.** Five of Switzerland's largest cities
  publish their regulations through the same website system, and Solon now has one
  reader for all of them: each act with the day each version took effect, its earlier
  versions, and the city's own PDF, from the first load on Solon's server. A question
  that names one of these cities, in German or French (Lucerne, Thoune, Coire, Sitten),
  asks the city's own law as well as the canton's.

- **Estonia and Liechtenstein drawn on the atlas.** Liechtenstein's eleven communes come
  from the same swisstopo boundary file as Switzerland's; Estonia's municipalities from
  the Land Board's own file, read again each month, so opening either country on the
  atlas now draws its places. {#globe-deep}

- **The United States in Places.** The nation, its fifty states and the District of
  Columbia, and Wyoming's 23 counties, by their FIPS codes from the Census Bureau;
  opening the United States on the atlas draws Wyoming's counties from the Bureau's
  boundary file. Its tax for 2026: the federal income tax for a single person and for a
  married couple filing jointly, from the IRS's own figures (Rev. Proc. 2025-32: the rate
  tables of section 4.01 and the standard deduction of 16,100 and 32,200 dollars of
  section 4.14), and Wyoming's own income tax, which is none (W.S. 39-12-101), recorded as
  zero. The estimate says what it leaves out: Social Security and Medicare, credits,
  itemized deductions and the other filing statuses. A question asked on a Wyoming
  county's page is asked of Wyoming's law. {#places-us} {#places-us-tax} {#law-wy-places}

- **One atlas.** The globe on the home page and the map on Places are one now. Tap a
  country and the Earth turns to it and draws its places, coloured by what tax would
  cost you there; beside it, how much of its law Solon holds with a link to read it and
  propose changes, and where every figure comes from. The long lists of levels and
  sources under the map are gone: a place is found by tapping it or searching. A view
  can be shared: `/places?in=ch`. {#atlas}

- **Think a change through before you file it.** Under the form for proposing a change
  to a law, the assistant now reads your draft as it stands and answers what you ask
  about it: what it would change, what would likely follow, who would gain and who
  would bear a cost, and where something like it is already law, from the law Solon
  holds and from studies and the experience of other places on the web. Every claim
  cites its source; it takes no side, and the proposal stays yours. {#law-consult}

- **The assistant knows every place Solon holds.** Questions about Estonia's and
  Wyoming's law are now searched in Estonian and English, as their law is written,
  not in German.

- **When a publisher refuses Solon's reader, the law comes from a dated public copy.**
  If a commune's site answers with a refusal (HTTP 403, 429 or 503, or a bot check in
  place of the page), Solon reads the newest copy the Internet Archive's Wayback Machine
  holds of that page or document, and keeps the publisher's own address as the act's.
  The act page says so in plain words: "Copy read on {date} from the Internet Archive's
  copy of {date}", with a link to that copy, in all five languages; the Markdown for
  machines names it too. Solon still says who it is and solves no challenge. Triesenberg,
  whose site answers with a bot check, is the first commune read this way, the eleventh
  of Liechtenstein's eleven. {#law-communes}

- **A light theme.** Solon follows your device: light when it is light, dark when
  it is dark. The new button in the header lets you pick Light, Dark or Device, and
  your browser remembers it; nothing is sent to us. Photographs, and the header over
  them, stay dark so the words on them can be read. The law globe and the Places map
  redraw in the theme you pick. {#theme-light}

- **A reader for New Hampshire's statutes.** Solon can now read the Revised Statutes
  Annotated from the General Court's site: every chapter as an act ("RSA 39"), each
  section with its heading, its text and its source note, repealed sections kept as
  the site marks them. Where the site's firewall answers "Web Page Blocked", as it did
  to Solon, the chapter comes from the Internet Archive's dated copy and the act page
  says so. A firewall's block page is now recognised as a refusal for every publisher,
  not taken for the law. The first load runs on Solon's server and has not run yet,
  so New Hampshire's law is not on the site today; the roadmap item stays open until
  it is.

- **The European Union, the layer above its members.** EU law applies in every member
  state, above the state's own, and Solon now places it there: the pages of Estonia and
  Luxembourg name the European Union among the law that also applies, the way a canton's
  page names the Confederation, and a question about either is asked of EU law too.
  A reader for the EU's regulations and directives in force comes with it: the list
  from the Publications Office's open data, titled in English and named by CELEX number,
  and each act's text from EUR-Lex, in its latest consolidated version where there is
  one, cut into articles and annexes under EUR-Lex's own anchors, with the notice
  EUR-Lex's terms ask for. The first load runs on Solon's server and has not run yet,
  so the EU's acts are not on the site today; their roadmap item stays open until they
  are. {#law-eu-layer}

- **Austria's federal law.** Austria is now an authority among Solon's countries, under the
  European Union as one of its members, and a reader for its consolidated federal law
  comes with it: the 10,681 acts in force that the Federal Chancellery's legal
  information system (RIS) lists, each by its Gesetzesnummer with its short title in
  German, and each act's whole text, cut into its sections, articles and annexes under
  the RIS's own markers (§ 4, Art. 7, Anlage 1) and dated by the day the latest of them
  took effect. The texts are the RIS's consolidated reading, not the authentic Federal
  Law Gazette, which each act's page says; they are shared under CC BY 4.0 with the RIS's
  notice shown beside them. A question that names Austria (Österreich too) asks its law
  and the European Union's. Checked against the live RIS by dry runs on Solon's server;
  the first load there has not run yet, so Austria's acts are not on the site today.
  {#law-at}

### Fixed

- **A law read from an old archived copy is read again from a fresh one.** When the
  newest copy the Internet Archive holds of a refusing site's page is more than a year
  old (one New Hampshire chapter's was from 2007), Solon first asks the archive to save
  the page today, from its own network, and reads that; the old copy is read only when
  no fresh one can be had, and its date is shown as before.

- **The assistant's answers about a proposed change keep closer to the evidence.** It now
  looks for precedents nearest first (the same country's other levels, neighbouring
  cantons and countries) instead of anywhere at all, labels an effect it reasons out as
  reasoning rather than as something observed elsewhere, and suggests follow-up
  questions in the language of the answer.

- **Documents read from the archive arrive whole.** A site that refuses Solon's reader
  for every document sends dozens of requests to the Internet Archive at once; the
  archive drops some, and some of its captures of a PDF are cut short. Solon now asks
  again after a dropped connection, passes over a PDF that did not arrive whole for the
  capture before it, and turns to the archive when the site does not answer at all.

- **A site whose newest archived copy is its own bot check is read from the copy before.**
  When the Internet Archive's latest capture of a refusing site is the challenge page
  too, Solon now walks back through the earlier captures, newest first, and reads the
  newest one that is the page itself. The act page still names the copy and its date.

- **Scanned regulations read blank.** Most communes scan their regulations as fax- or
  JBIG2-compressed images, and the PDF reader drew those pages blank, so Solon reported
  "no text in the PDF" and three of Balzers' regulations were missing. The reader now
  has the decoders it needs, and those pages are read by OCR like any other scan.

## 2026-11-07

### Added

- **Estonia in Places.** Its fifteen counties and 78 municipalities, by their codes in
  EHAK, the official classification (Statistics Estonia and the Land Board, version
  2026v1), each with its Estonian, English and Russian names; and its income tax, 22 %
  of what is above the tax-free income of 8,400 euros (Income Tax Act § 4 and § 23),
  the same in every municipality. Estonian places can be compared with each other in
  euros; a place in another currency asks for its own amount. {#places-ee} {#places-ee-tax}

- **The globe.** The home page shows the Earth with every place whose law Solon holds
  shaded by how much, and a dot on each so the smallest can be found; hover names it
  and counts its acts, a tap opens its law. Drawn by the fleet's map package in the
  site's own colours, from public-domain outlines (Natural Earth, the US Census
  Bureau); the counts come from `/api/v1/law/globe`. {#globe-home}

- **Estonia's law.** Every national act in force in Estonia, read from Riigi Teataja,
  the State Gazette: its register, and each act's text from the gazette's own XML,
  cut into its sections (§) with their subsections and points, dated by the day the
  publisher says it took effect, and read again every week. {#law-ee}

- **Three more of Liechtenstein's communes.** Balzers, Triesen and Mauren: each
  regulation linked from the commune's own page, about ninety in all, with forms left
  out. Ten of the eleven communes are read now. {#law-communes}

### Fixed

- **Scanned regulations could stop a whole commune's load.** Reading a scanned
  document kept every page's picture in memory until the end; ten pages scanned at
  600 dpi (a Balzers regulation) used 1.2 GB and the load was killed. Each page is
  let go once read, and the same document now needs 300 MB.

- **Estonia's register skipped some acts and listed others twice.** The State Gazette
  pages its list in an order that shifts among acts of one title, so a pass listed 77
  acts twice and missed as many; the second copy of each then failed to load. Each act
  is now listed once, and the list is read again until every act the gazette counts has
  been seen.

- **Schellenberg's regulations were placed on Mauren.** They were filed under commune
  7008, which is Mauren's number in the register; Schellenberg's is 7011. They are on
  Schellenberg now, and Mauren holds its own.

- **Liechtenstein beside Switzerland gave no tax for Liechtenstein.** A comparison
  used one tax year for every column, so Liechtenstein, whose 2026 communal rates are
  not out yet, was held to 2026 when compared with a Swiss place. Each country now
  uses its own latest complete year; the places of one country still share one.

- **Comparing Swiss places gave no tax at all.** Every comparison said "Not recorded
  yet (Canton)" because each canton's fixed per-head tax, measured and committed on
  2026-10-30, had never been loaded into the site; the estimate rightly refuses to
  treat a missing tax as zero. It is loaded, and Geneva against Zürich gives CHF
  22,351 against CHF 15,912 at a taxable income of CHF 100,000. Liechtenstein's
  income tax, communal surcharges and the cantonal and communal tax steps held in the
  repository were loaded the same day.
- **Data no longer waits for someone to load it.** Places files kept in the
  repository are imported after every deploy when they changed, and the law is read
  again from every publisher every Sunday, so nothing merged or published stays off
  the site. {#law-sync-clock} {#places-data-auto}

## 2026-11-06

### Added

- **Wyoming's law.** Wyoming's statutes and Constitution are read from the
  Legislature's own downloads, about 21,000 sections in 45 files, each with the
  publisher's link and hash, and found under Law › United States › Wyoming once
  loaded. A proposed change to a Wyoming statute shows the citizen initiative as
  its official route: who signs, the 15% bar and its spread across counties, what
  the initiative cannot do, and Article 3, Section 52 of the Constitution as the
  source. {#law-wy-statutes} {#law-wy-route}
- **Propose a change to any article.** Every article of every act Solon holds has a
  "Propose a change" link: reword it, repeal it or add an article after it, and see
  the redline against the published text as you write; speak instead of typing if
  you like. A draft survives signing in on the way. Each proposal has its own page
  with the redline, why, who supports it, the official route its law can take, and
  every revision with its hash; one click supports it or withdraws that support, and
  anyone can write an alternative. Proposed changes are listed under Law in the menu
  and on each act. {#law-redline} {#law-support}
- **The engine for amending the law.** Anyone can propose a change to an act Solon
  holds: replace, insert or repeal provisions, each change pinned to the hash of the
  exact text it amends, so a proposal never silently applies to wording it was not
  written for. Revisions never change once filed; support binds to one revision and
  can be signed with a Bitcoin key; anyone may fork. Every act lands in a
  hash-chained log anyone can verify, and the database refuses to change or delete a
  row. Each amendment shows the official route its place offers, with the provision
  that creates it. The API is at `/api/v1/law/amendments`; the screens come next.
  {#law-amend-engine}
- **Law is in the main menu.** Find a law, ask the law and what Solon holds are one
  click from every page; before, `/law` could only be reached by its address. Use
  cases moved to the footer to keep the header on one line. {#law-menu}
- **The home page leads with the open law**, and the Glarus section now stands
  beside the public ledger and open-source rules as one of Solon's roots.
- **Three more ideas behind Solon**: the public ledger (Bitcoin, 2008), rules as open
  source (GNU and git), and polycentric law.

### Fixed

- **The law coverage page said the text of the law was not held.** It has been held
  since 2026-11-01 for every federal, cantonal and Liechtenstein act in force; the
  page and the roadmap now say so. {#law-federal} {#law-li} {#law-cantons}

## 2026-10-23

### Added

- **Citations in the law chat are written so they link.** The chat's answers cite
  provisions as `[L3]`; the instruction now says no spaces inside the brackets, which
  one model had been adding. {#law-ask}
- **"And in Lucerne?" keeps its subject.** When a follow-up question has no subject of
  its own and the model cannot plan from it, the whole conversation is planned as one
  question, with the place named last added. {#law-ask}
- **A weak search plan gets a second opinion.** When the model that plans a search
  names no act, or only repeats the words of the question instead of putting them
  into the law's language, the next model in the chain is asked once more, so one
  unlucky model no longer decides whether a rule is found. {#law-ask}
- **The law chat starts from the act a lawyer would open.** The model now says which
  statutes or ordinances probably govern a question (it points; it does not answer),
  and the chat searches those acts first with the question's ideas, then reads what
  they say. One question asked twice no longer depends on which words ranked.
  {#law-ask}
- **The law chat looks wider before it chooses.** It now considers up to fifteen
  provisions per place and lets the model pick the few that apply, so a rule the
  words rank twelfth is still found. {#law-ask}
- **Search puts the fundamental act first.** A short ordinance that repeats the
  question's words no longer outranks the statute that makes the rule, and a
  search that would take too long is cut off instead of holding the database.
  A fixed set of questions (`pnpm run check:law-search`) measures whether the
  right provision is found. {#law-ask}
- **The law chat checks its own search.** After searching, it reads the headings of
  what it found, keeps the provisions that bear on the question, drops the ones that
  only share a word, and searches again for an obvious rule that is missing (the
  permit, the canton's own act). {#law-ask}
- **Search finds a provision by its ideas.** The law search and the law chat now ask for
  provisions that contain every idea of a question first (the animal and the
  permit), then the main idea alone, instead of ranking a common word like
  "permit" above the rare one that matters. The chat answers in the language of
  the question. {#law-ask}
- **You can ask the law a question.** `/law/ask` is a chat, built on the same chat as
  Loki and OrangeCat, open to everyone and in any language. It works out which
  places the question is about ("and in Lucerne?" keeps the fox from the question
  before), searches those places' provisions, and answers only from them, each
  statement linked to the provision it rests on. Search can also take several
  authorities at once.
  {#law-ask}
- **The City of Zürich's own laws can be loaded, with their history.** A reader
  for the city's Amtliche Sammlung takes each act's versions with the days the
  city states, and any other commune joins by adding one reader. The loading
  tool takes `municipal --publisher zurich-city`, and `--history` adds the
  earlier versions.
  {#law-communes}
- **The text of the law can be searched.** `GET /api/v1/law/search?q=` ranks the
  provisions in force that match, optionally by authority or language, and each
  hit names the act, the article, the publisher's page and the hash of the copy,
  so an answer built on it can cite exactly what it read.
  {#law-search}
- **Laws can be found and read on Solon.** A new page, Find a law, searches the
  register by title or number and by whose law it is; each act opens with its
  provisions, a link to the publisher, the page the copy was read from and its
  hash. A version the publisher does not date says it was read on that day.
  {#law-reading}
- **Zürich's laws can be read from the canton's own collection.** The loading
  tool takes each Zürich act's current version from ZH-Lex, the canton's PDF, with
  the day the canton says it took effect, and retires the first-pass reading of the
  same act. The constitution comes in at 139 articles, in force since 1 January
  2006. Production is not loaded yet. (#285)
- **Liechtenstein's laws are in the register.** The 3,407 acts in force in the
  Government's Systematic Register (statutes, ordinances, notices, decrees and
  treaties) are listed with their LR number, their title and the Landesgesetzblatt
  issue that published them, beside the Swiss ones on `/law/coverage` and at
  `/api/v1/law/acts?authority=li`. Names and numbers only; the text from
  gesetze.li comes next. The communes are not listed yet. (#283) {#law-register-li}
- **Solon can read Liechtenstein's laws from gesetze.li.** The loading tool
  reads each act's consolidated page, article by article, with the page it came
  from and a hash that proves the copy. Lilex does not say since when a version
  applies, so each is dated by the day it was read and marked as such. Production
  is not loaded yet. (#284)
- **Every Swiss act can point to the place that publishes it.** The register can
  now keep, for each act of the Confederation and the cantons, the address of its
  page at its own authority, and `/api/v1/law/acts` returns it as `officialUrl`.
  Production is not loaded yet. (#284)
- **Cantonal laws can be read as text.** The loading tool reads each cantonal
  act's document and cuts it into articles, with the document it came from and a
  hash that proves the copy. This is a first pass, dated by the day it was read;
  the cantons' own publications will replace it canton by canton. Production is
  not loaded yet. (#284)
- **A register of the law.** Solon now lists every act of the Confederation,
  the 26 cantons and the intercantonal agreements: 33,441 acts, 22,047 of them
  in force, each with its title and its official number, read from LexFind's
  list and counted per authority on `/law/coverage`. Acts can be found by
  authority, number or title at `/api/v1/law/acts`. Only names and numbers so
  far: the text of the laws comes next, publisher by publisher. Liechtenstein
  and the communes are not listed yet. (#281) {#law-register}
- **Solon can hold the text of the law.** The Confederation's acts can now be
  read from Fedlex, article by article, with the page they came from and a hash
  that proves the copy, and looked up as they stood on any day a held version
  covers (`/api/v1/law/provisions`). The loading tool is built and tested on
  real federal acts; production is not loaded yet, so `/law/coverage` still
  shows no text held. (#282)

## 2026-10-22

### Added

- **Liechtenstein is on the map.** Its eleven communes and its two regions,
  Oberland and Unterland, are in Places, found by name and by postcode (9490
  finds Vaduz). The postcodes come from swisstopo's official directory of
  localities, the same file the Swiss ones use. Liechtenstein has no tax model
  yet, so it shows no tax figures. (#277)
- **Places can be loaded from GitHub.** A hand-kept source, such as
  Liechtenstein's list of communes, has nothing to fetch, so the daily import
  skipped it and a later fetch that depends on it would have failed. A
  dispatch-only workflow now runs an import or a fetch on the server, dry run
  first. (#279)

### Changed

- **The roadmap records the direction.** The law as data (every law in
  Switzerland and Liechtenstein) is now the first item under Now, with a design
  and measured sizes; the roadmap also names one list of the kinds of group,
  founded places with a common fund and a budget, and contracts with success
  measures. None of these is built. See `docs/design/2026-10-law-as-data.md` and
  `docs/design/2026-10-direction-notes.md`.

## 2026-10-12

### Changed

- **A place is found with a letter wrong.** The search box on the map, and
  the name search on `/places` and `/compare`, now find a place when one
  letter of its name slipped — `Zurihc`, `Winterhur`, `Kusnaht` — and when
  its words are split differently (`st gallen` for St. Gallen). The closest
  name comes first, and the map's list marks the part of each name that
  matched. On the map, a name is now found from the start of any of its
  words rather than from any letters inside it. (#264)

## 2026-10-08

### Added

- **What /compare shows, as data.** `/api/v1/places/compare?p=` returns, for
  any place, the facts its tax model reads and the model itself — everything
  needed to estimate the tax there. It takes no income and computes nothing:
  the estimate runs wherever the income is, so Solon still never learns what
  anyone earns. OrangeCat uses it to suggest the tax share in a person's money
  rule. Listed on the integration page. [#261]

## 2026-10-07

### Added

- **The roadmap and the changelog point at each other.** Each roadmap step
  that shipped now links to the days in `/changelog` that delivered it, and
  each changelog entry that delivered a step names it, linked back to
  `/roadmap`. A goal's steps are drawn as a trail, filled where done. The
  links come from the fleet's shared building-in-public kit (bip-kit 0.6.0),
  so OrangeCat's pages carry the same ones. {#records-public}

## 2026-10-01

### Added

- **Basel-Landschaft, Schwyz, Uri and Obwalden on the map and in
  `/compare`.** Uri and Obwalden tax income at one flat rate;
  Basel-Landschaft's tariff is a formula, which Solon now reads as the law
  writes it; Schwyz's communes have a tariff of their own. All four match the
  Federal Tax Administration's calculator to the franc. An estimate now
  shows the cantonal and the communal tax as two lines instead of one.
  (#244)

- **Vaud, Schaffhausen, Nidwalden and Glarus on the map and in `/compare`.**
  These cantons round a couple's divided income to the hundred francs
  before the tariff applies, and Vaud cuts its cantonal tax by a share its
  tax law sets each year (5 % from 2026), which the Federal Tax
  Administration's tables do not carry; Solon keeps that share by hand,
  citing the law. All four match the Federal Tax Administration's calculator
  to the franc, Vaud in all its communes. (#243)

- **Ticino and Fribourg on the map and in `/compare`.** Ticino's tariff
  states the tax at each step, and in a few places that differs from what
  its rates alone would give; Fribourg's tariff gives average rates rather
  than marginal ones. Solon now reads both as the cantons publish them, and
  both match the Federal Tax Administration's calculator to the franc: two
  communes each, single and married, at four incomes, for 2025 and 2026.
  (#242)

- **Four more cantons on the map and in `/compare`: Aargau, Solothurn,
  Graubünden and Neuchâtel.** These cantons tax a married couple as if each
  earned half their joint income (splitting), which Solon could not express
  before, so their communes were grey. Their figures now come from the
  Federal Tax Administration like the others, and each was checked against
  its tax calculator to the franc: two communes per canton, single and
  married, at three incomes, for 2025 and 2026. Glarus, Nidwalden,
  Schaffhausen, Geneva, Thurgau, St. Gallen and Appenzell Innerrhoden also
  split, but do not match the calculator yet, so they stay grey rather
  than show a wrong figure. (#241)

- **A map of what tax would cost you, commune by commune.** `/places` now
  opens on a map of every Swiss commune, coloured from the lowest tax to the
  highest for your income and household. Until you enter yours, it shows an
  example income of CHF 100'000 and says so. Type an address, a place or a
  postcode into one box to jump there; tap a commune for its tax, how it ranks
  and a link to its page, and add up to four to a comparison. The same
  communes are a sortable list beside the map, and on phones the list comes
  first. Your income stays in your browser. An address you type goes from
  your browser straight to swisstopo's geo.admin.ch to be found, and Solon
  never sees it; the note under the box says so. Communes whose figures are
  not recorded yet are grey. (#240)

- **Tax figures for every commune at once, for the map.** A new public
  endpoint, `/api/v1/places/map`, gives every commune on the map with the
  tax figures that apply to it, so the map can colour each one by what you
  would pay at your income. The estimate runs in your browser, exactly as on
  `/compare`: your income is never sent. (#239)

- **Commune boundaries, for the coming map.** Solon now imports the outline
  of every Swiss commune from swisstopo's official boundaries and publishes
  them as one small file (about 220 KB) that a map can check before drawing.
  A new edition each year replaces the old one on its own. The map on
  `/places` that uses them comes next, in dark and light. (#238)

### Fixed

- **Very high incomes in Vaud.** Vaud limits its cantonal and communal
  income tax together to 30 % of taxable income. Solon did not, so a single
  person in Lausanne earning CHF 777,777 was shown about CHF 15,800 too
  much. Solon now applies the limit as the canton's law and the Federal Tax
  Administration's calculator do. (#245)

- **No federal tax below CHF 25.** The federal tax is not levied when it
  would be less than CHF 25; Solon showed the small amount anyway (CHF 3
  for a couple at CHF 30,000). It now shows nothing, as the calculator does.
  (#244)

- **Tax figures at incomes that are not round.** The calculator rounds
  taxable income down to the hundred francs before applying a tariff (in
  every canton but Solothurn and Graubünden, and federally), and Solon did
  not, so an income such as CHF 87,654 came out a few francs off. Solon now
  rounds as the calculator does, and the checks include such incomes.
  (#243)

- **Federal tax at very high incomes.** Above CHF 793,400 the federal tax is
  11.5% of the whole income. Solon approximated this and showed CHF 1.40
  too much; it now reads the tariff as published and matches exactly. The
  same correction applies to Graubünden's top rate (CHF 2.20). (#242)

## 2026-09-30

### Added

- **Compare places in six more cantons.** `/compare` now estimates income
  tax in every commune of Bern, Lucerne, Zug, Basel-Stadt, Appenzell
  Ausserrhoden and Jura, not only Zürich. Each canton was checked against the
  Federal Tax Administration's own calculator and matches it to the franc.
  Ticino and the cantons that tax couples by splitting their income follow.
  (#236)

- **Compare places: what tax would cost you in each.** `/compare` puts up to
  four places side by side. Enter your taxable income and household, and it
  shows the yearly tax in each, the difference to the cheapest, and the tax
  rates behind it (federal, cantonal and communal), each with its source. Your
  income never leaves your browser: it is not in the link and Solon never
  receives it. When this year's figures are not all published yet, the
  comparison uses the latest complete year and says so. Every place page
  links to it, and it sits in the Places menu. For now it covers the Canton of
  Zürich's communes; elsewhere it says which figure is missing.

- **Places in the header: find a place by name or postcode.** `/places` finds
  any recorded place by its name or postcode and lists every level of a
  country (cantons, communes, city districts…) with how many places each has.
  A postcode that spans several communes shows each one with its share of the
  addresses, and you pick yours. The same search is open to other apps at
  `/api/v1/places`. Places took Platform's spot in the header; Platform's
  pages are in the footer.

- **Places know their postcodes.** Solon now reads swisstopo's official
  directory of localities, so a Swiss postcode leads to the commune it lies
  in. When a postcode spans several communes (1,223 of 3,190 do), Solon lists
  each with its share of the addresses instead of guessing. Liechtenstein's
  communes and two commune-free areas in the same directory are left out on
  purpose; the import lists them.

### Changed

- **Place search without accents, amounts in Swiss formats.** "zurich",
  "Zuerich" and "Zürich" now all find Zürich, and "neuchatel" finds
  Neuchâtel. Compared amounts read the Swiss way in every language
  ("CHF 13’050", or "13 050 CHF" in French) instead of the German "13.050 CHF". (#235)

- **Every everyday page in plain words, with the details one click away.**
  The dashboard, the record and each organization's page now use the same
  layout as the rest of Solon and say what happened in a sentence ("The Cat
  joined as an AI agent.", "Agreed.", "Only people can vote on this, not AI
  agents.") instead of `outcome: APPROVED · electorate: ALL_MEMBERS`. Money
  reads in bitcoin, not satoshis. Everything exact (addresses, identifiers,
  the raw entry, the data links) is still there under "Technical details".
  The build now fails if one of these pages shows a stored code. (#226)

- **Decisions, in plain words.** The pages where members suggest things and
  vote now look like the rest of Solon and speak plainly: "Suggest
  something", "Start the vote", "Agreed", "Turned down", and the rules of a
  vote as a sentence ("All members vote; at least 50% of them must take part,
  and more than half must agree.") instead of codes like
  `SIMPLE_MAJORITY · quorum 50% · electorate ALL_MEMBERS`. Topics read "How
  money is shared" or "Spending money" instead of "Allocation policy" or
  "Treasury spend". Error messages say what happened and what to do The
  menu says "Suggest something" in every language, a finished vote says
  "Result" instead of "Result so far (weighted)", and each decision's page has
  its own title in the browser tab. (#224, #225)

- **Sign in the usual way: email and password.** "Sign in" and "Create an
  account" now open the sign-in screen straight away, with email and
  password, an emailed code, Google or GitHub. No more typing your email on
  one page to find the password on the next. You come back to the page you
  were on. (#223)

### Added

- **The deep side: a whitepaper, questions and answers, and a blog.**
  `/whitepaper` explains how Solon works in full technical detail and says
  plainly what is built and what is only designed. `/faq` answers the first
  questions people ask, plain ones first and technical ones last. `/blog`
  follows the work as it happens. All three are markdown files in the
  repository, rendered with bip-kit, the kit our products share. (#227)

- **What Places covers, counted from the data**, at `/places/coverage`: for
  each country, how many places each level holds, how many of them have each
  figure the tax estimate needs, and when each source was last fetched. A
  missing figure shows as a low count, not as silence. Place pages no longer
  claim to be untranslated in German, French, Italian and Russian. (#220)

### Fixed

- **Appenzell Ausserrhoden's tax rates are no longer held back as
  implausible.** Its canton and commune multipliers (330%–420%) were above
  the import's sanity limit of 300%, so they would have shown as "not
  recorded". The limit is now 600%, above every multiplier Switzerland
  publishes (the highest is Lungern's 525%). (#237)

- **Solon no longer opens a database connection per query.** In production
  every query started its own connection pool, so a busy page could use up
  the connections the server's apps share. There is now one pool, as intended.

- **Joining, in plain words.** The join page now looks like the rest of Solon
  and says what is going on without technical terms: who can join, how new
  members get in (a member suggests you, the members vote), and what you can
  do meanwhile. It no longer shows the name of a server setting to visitors;
  an organization nobody can join is now reported to whoever runs Solon
  instead. OrangeCat's founder can now take its first seat. (#222)
- **Signing in when your OrangeCat account got its email later.** Solon said
  "Add an email to continue" to accounts that had one, and "Sign in again"
  led straight back to the same page. OrangeCat now tells Solon the email
  your account has. If sign-in ever does stop, the page is in your language,
  says what to do, and every button on it works. (#221)
- **Tax estimates on 31 December.** A year's tariffs and multipliers ended a
  day early, so an estimate on the last day of the year came out incomplete,
  and a commune that merged away looked gone the day before it did. Every
  period now ends on the day after its last day, as the rest of Solon counts
  time. (#219)

## 2026-09-29

### Added

- **Switzerland, as the official register has it.** Every canton, district
  and commune, with the mergers since 2021 (the old communes stay, marked as
  ended, and point to the one they joined), and the City of Zürich's districts
  and statistical quarters, each with a page at its place in the chain:
  `/places/switzerland/zurich/bezirk-zurich/zurich/kreis-7/witikon`. Everything
  comes from the Federal Statistical Office and the city's open data, with the
  source kept for every row. Taxes, postcodes and the map come next. (#215)
- **Each Zürich commune's tax multiplier, every year since 2021**, from the
  canton's own statistics. A commune whose school communities levy different
  rates (Uster, Turbenthal) shows none rather than a wrong one, until the
  address decides which applies. (#216)
- **Federal and Zürich income-tax tariffs, and the canton's own multiplier,
  every year since 2021**, from the Federal Tax Administration. Together with
  the commune multipliers they give the same income tax as the
  administration's own calculator for the City of Zürich and Küsnacht (checked
  at CHF 100,000, single and married; church tax and the CHF 24 personal tax
  are not counted yet). (#217)
- **A new kind of body: charter city.** A city with its own charter, founded
  by agreement with the state that hosts it — or proposed, before that
  agreement. Like a town, it cannot be founded without a place; picking it
  suggests elected delegates to decide. Same word as on OrangeCat. (#214)

## 2026-09-28

### Added

- **An organization says what kind of body it is, and where.** Founding now
  asks the one question it never asked: what ARE you — a circle, a family, an
  association, a cooperative, a collective, a company, a guild, a DAO, a town,
  a network state or a local fund. The list is the same one OrangeCat uses
  (bitbaum/orangecat `packages/collective-kinds`), so the word here is the word
  there. A town or a local fund cannot be founded without a place (country,
  region, locality); everything else may name one. Picking a kind suggests how
  it decides; the founder can still choose otherwise. The organization page
  names the kind, the place and — when it is more than informal — the legal
  status.
- **One body, two records: bind an organization to its OrangeCat organisation.**
  Give its OrangeCat address at founding; OrangeCat confirms the founder owns
  it, and its kind and place fill in what was left blank. The wallet lives
  there, the decisions live here, and the page links across.
- **What you can do — the map.** `/what-you-can-do` lists everything Solon does
  in plain words, with an example, three steps and a start for each, and opens
  with a box: type the question you want decided and a proposal is drafted
  from it. Linked from the footer.
- **Public roadmap and changelog.** `/roadmap` and `/changelog` render this
  repository's `ROADMAP.md` and `CHANGELOG.md` through the fleet map, without
  signing in, and are linked from the footer. {#records-in-repo} {#records-public}
- **Who decides: one person, everyone, or elected delegates.** Profiles used
  to vary only how votes were counted; every member always voted. An
  organization can now be run by its founder alone, by everyone, or by
  delegates elected for a term (365 days by default). Delegates decide money
  and operations; members keep membership, safety and the rules, which is how
  they elect and recall. A category with no live mandate falls back to the
  members, and the record says so. (#195)
- **Founding chooses how the organization decides.** Every organization
  founded so far became a town meeting silently. The founder now picks a
  governance profile at founding, the choice is bound into the signed text, and
  the organization page names it ("Association (Verein)", not an id). (#194)
  {#founding}

### Fixed

- **Founding no longer says a Bitcoin key is required.** The signed-out
  founding page still claimed votes verify through a Bitcoin key. A key is
  optional; the page now says so, and says what a key adds. (#196)

## 2026-09-25

### Added

- **Solon's own sign-up and sign-in.** `/sign-up` and `/sign-in` in Solon's
  design, in all five languages: email first, then Google, GitHub or an
  existing OrangeCat account. One account underneath for Solon, OrangeCat and
  Loki. The header's Sign in remembers the page you were on. (#191)
- **Use cases, the ideas behind Solon, a new era, and the platform.** `/for`
  compares companies, villages and towns, associations and co-ops, communities
  and network states, with one page each. `/governance/ideas` tells the ideas
  Solon stands on, each with its source; `/governance/new-era` says what
  changed and what technology still cannot do; `/platform` explains how Solon,
  OrangeCat and Loki work together. A four-panel menu describes every page in
  one line. (#190)
- **Five languages.** English, German (Swiss spelling), French, Italian and
  Russian, chosen by the URL and a switcher in the header — never guessed from
  the browser. Pages not yet translated say so in the reader's language. (#189)
- **A new front door.** Full-screen photographs, one statement and one action
  per section, a three-link header and copy written for the person who runs a
  group — no protocol vocabulary on the front pages. New `/hire` (free for
  pilot groups in beta) and `/credits`. (#188)

### Fixed

- **Every header control is a 44px touch target.** Sixteen controls in the
  header were smaller; the wordmark, the four section triggers, Sign in and
  Hire Solon now all meet the floor. (#193)
- **Phone layouts no longer scroll sideways, and the mobile menu opens.** Both
  had shipped and were found by looking; the render checks that now run in CI
  fail if either comes back. (#188)

## 2026-09-24

### Added

- **Govern with one click — Bitcoin is optional.** A seat no longer needs a
  wallet. A signed-in member claims a seat, founds an organization, files a
  proposal and votes with one click; each act is recorded as Solon's record.
  Signing with a Bitcoin key stays available for anyone who wants a vote others
  can recount, and agents always sign. Changing your vote replaces the earlier
  ballot until the session closes. (#184)

### Fixed

- **The site no longer claims every vote is Bitcoin-signed.** The home page,
  `/governance`, `/features`, `/integration` and `/propose` now say what is
  true: one click by default, a signature when wanted, every record labelled
  with which. (#187)
- **Dependency updates that had been dropped are back**, and minor updates
  arrive grouped so it cannot recur. (#185)

## 2026-09-20

### Added

- **A link that carries context lands on a form that kept it.** OrangeCat's
  "Govern it with Solon" button now opens `/propose` with the title, the entity
  and the cheapest category pre-filled — with its consequence stated and one
  tap to change — and the draft survives sign-in and joining. The form's
  category hints are read from the rules themselves instead of a hand copy.
  (#172)
- **A rules change shows whether it was decided.** Every pull request touching
  the governance rules is checked for a ratifying decision; when there is none
  it warns with a pre-filled link to the proposal that would. It records; it
  never blocks. (#172)

### Changed

- **Loki's plane is Execution, not Engineering.** The footer and the ecosystem
  page name what Loki is: where the work gets done. (#173)

## 2026-09-17

### Added

- **Anyone may found an organization.** The only way to create one used to be
  a database migration. Founding is now permissionless; the organization, the
  founding seat and both audit events land in one transaction. One identity
  holds one seat per organization, and an organization is attributed to a Loki
  project only through a grant Loki signed — never because the names match.
  (#166) {#founding}
- **Governance, taught from the product's own code.** Five pages —
  `/governance`, `/governance/methods`, `/governance/thresholds`,
  `/governance/who-decides`, `/governance/profiles` — where every tally is
  computed by the same function that counts a live session. (#168)

### Fixed

- **The approval floor is visible.** On the Approval tab, an option rated
  below the floor dims, so a reader can watch the tally being assembled. (#169)
- **A localization that was never wired up is gone.** Four dictionaries shipped
  where no visitor could reach them; the English copy moved into the components
  that use it. (#170)

## 2026-09-14

### Added

- **Value routing to originators.** `originator_share` v1: 10% of a product's
  net revenue, by default, to the originators of the code it is built from —
  equal per originator, monthly, in Bitcoin, on a public ledger. The split is
  deterministic and anyone can recount it; every later version needs an
  approved allocation-policy vote. (#164) {#originator-share}

### Changed

- **One signature step** for claiming a seat and filing a proposal. (#165)
- **FleetCrown is now called Loki** everywhere on the site. (#157)

## 2026-09-07

### Changed

- **Green pull requests merge and deploy themselves** through the fleet's
  shared sweep instead of a stale local copy, and the sweep no longer stalls on
  workflow changes. (#154, #155)
- Node, React, Next, Vitest and other dependencies updated. (#140–#153)

## 2026-09-05

### Changed

- **Design tokens come from the published package** `@bitbaum/design-tokens`
  instead of a git tag, so Solon, OrangeCat and Loki share one source. (#139)

## 2026-09-02

### Changed

- **Prisma replaced by Drizzle** — the fleet has one ORM. Migration history
  begins at a baseline proven byte-identical to the tables Prisma created.
  (#136)
- **One package manager (pnpm)** across the fleet. (#137)
- **Moved to the bitbaum organization**, and `verify` made honest again.
  (#135)

## 2026-08-31

### Fixed

- **The footer promised pages only the navigation could keep.** Footer and
  navigation now render one list. (#122)

### Changed

- A formatter (Prettier) with `format:check` in `verify`; TypeScript 6; CI and
  the deploy follow the box to Node 24. (#123, #133, #134)

## 2026-08-25

### Added

- **Feedback from any page.** The Loki feedback widget loads site-wide, so a
  reader can report what is wrong from where they saw it. (#114)

## 2026-08-15

Earlier history, in one entry. The spine of the product shipped in this week:

- **Six ways to decide, one way to prove it.** Single choice, consent,
  approval, dots, score and ranked choice, each with its own signed ballot
  encoding; five governance profiles replace one hardcoded structure; the
  humans-only categories cannot be reassigned by any profile. (#92)
- **From reader to member to vote.** `/join` binds a key to an identity,
  `/propose` files a proposal, `/proposals` lists them with their next step;
  every page offers at least one action. A second organization's vote no
  longer appears on the first organization's dashboard. (#90)
- **Treasury honesty.** The treasury report says whether every source
  resolved instead of answering yes about nothing; the site stopped claiming
  transaction records it never stored. Still watch-only. (#88)
- **The Townsism thesis** Solon is an organ of, published at `/why` and in
  `docs/TOWNSISM.md`. (#87)
- **One visual language** across OrangeCat, Loki and Solon, from a shared
  token package; orange calls to action fixed to meet contrast. (#77–#93)
