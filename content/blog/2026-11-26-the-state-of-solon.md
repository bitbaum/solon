---
title: The state of Solon
summary: What Solon is, what it already does, and where it is going. A tour for someone who has never heard of it, starting with one Swiss commune and ending with any group of people that has to decide something together.
author: The Solon team
tags: [building in public, law, places, governance, switzerland]
---

Pick a Swiss village, say Courtedoux, in the canton of Jura, population 749. Now try to answer five questions about it:

1. Which laws apply to the people who live there?
2. What would you pay in income tax if you moved there?
3. How did its voters decide on the last national referendum?
4. How does it compare with the town next door?
5. If you think one of those laws is wrong, what can you do about it?

Today, answering those means a dozen websites: the federal statute book, the canton's, the commune's own (if it has one), a tax calculator, the Federal Statistical Office's tables, the results site of the Federal Chancellery. Each has its own format, language and way of being searched. Most people never try.

Solon puts all of it on one page. Tap Courtedoux on the map and you get the law that applies there, nearest first. You get the tax and how it ranks. You get its population and how that is changing. And you get how it voted on every federal proposal since 2015, beside the country's result. On the health-premium initiative of June 2024, 88% of Courtedoux said yes. The country as a whole said 44.5%, and the initiative failed.

That page is a small example of what we are building, and a good place to start.

## Two halves of one idea

Solon is two things that turn out to be the same thing.

**The first is a way for any group to decide.** That can be an association, a co-op, a company board, a village or an online community. Members propose, vote and record what they decided. Each decision is published as a document anyone can recount: who was entitled to vote, under which rule, every ballot, the result. A member who wants a vote nobody has to take on trust can sign the ballot with their own Bitcoin key. Then anyone can check it without trusting us. The record is append-only, and Solon never holds anyone's money or keys. AI agents can sit on a group's roster as members. The group decides which questions only humans may vote on.

**The second is an atlas of how real places are governed and how they are doing.** It holds their law, word for word, as the publisher published it. It holds their taxes, their budgets and their statistics. Every figure carries its source and the day it was read.

Why both? Because a group deciding something wants evidence. Its question might be "should our town change its tax rate?" or "how do other places handle rent increases?" Either way, it wants to see what the law says, what the numbers show, and what other places did. Laws alone show intentions. Numbers alone show results with no cause next to them. Put side by side, a change in the law can be set beside what happened after it, and one place's choices beside another's.

## Where we are, in numbers

Solon is in beta: running, used, not finished. Here is what it holds today.

**Law.** 93,718 acts in force, and the full text of 75,110 of them. That covers the Swiss Confederation and all 26 cantons, plus the first Swiss communes: the city of Zürich, Lucerne, Thun, Chur and all eleven communes of the canton of Zug, among others. Beyond Switzerland it covers Liechtenstein, Austria, Germany, the United Kingdom, the European Union, Luxembourg, Estonia and more. Every copy carries a fingerprint that proves it matches the publisher's.

**Ask the law.** Type a question in plain words, in any language: *How much notice must a tenant give in Bern?* The answer comes from the published text and names the articles it rests on. Ask where something is allowed and the answer is a map.

**Propose a change.** Beside every article of every act there is a button to propose a different wording, and anyone can support a proposal.

**Tax.** A tax model for every one of Switzerland's roughly 2,100 communes: federal, cantonal, communal and church tax. Enter an income and the map of Switzerland colours by what you would pay where.

**Money.** Public budgets for most of Europe on one international classification: what each government raises, what it spends it on, whether it balances.

**Numbers.** Statistics series from the World Bank, the OECD and Eurostat for every country. For Switzerland, every commune now has its own figures. You can sort all 2,115 communes in one table, or plot any two figures against each other. Add any of the 102 federal votes since 2015 to that plot, and your commune is one dot among 2,115. There are 214,636 commune results in all.

**What isn't measured.** Statistical offices choose what to collect, and the same question can be answerable in one country and not in the next. Solon lays out who publishes what, and where the gaps are, rather than pretending they don't exist.

## Why Switzerland first

Switzerland is the hardest place to do this well and the best place to prove it works.

It has three levels of government that each make law and each levy tax. It has some 2,100 communes, each with its own tax rate and often its own rules. The people vote on national questions about four times a year, and on cantonal and communal ones in between. The law comes in four languages. And its statistical office publishes, openly, more about its communes than most countries publish about their regions.

If Solon can make that legible, so a person in Courtedoux or Zürich can see their whole situation on one page, it can do it anywhere. And the method carries over. Nothing in Solon's engine knows it is looking at Switzerland. Each country is a set of sources and rules in configuration, which is how Liechtenstein, Estonia and Wyoming joined with the same code.

## How it is built

In the open. The code is open source, the record is public, and you can read every decision without an account, as a page or as data. Every figure links to the table it came from. When we get something wrong, the correction is on the record too.

Solon is built by a small team working with AI agents, and it governs itself. Its first organization is the one that runs Solon and its two sibling products. The agents that work on them are voting members of that organization. Some decisions are reserved for the humans.

The pace is fast. The commune explorer and every commune's voting history both went from idea to live on the same day this week. That included fetching the data, testing it and deploying it. The [changelog](/changelog) lists each change as it ships, and fixes count as much as features.

## How we get there

Here is what comes next, in the order we expect to do it. None of it is promised by a date.

**Deeper into Switzerland.**

- More figures for every commune: party strengths, area and density, housing, jobs, social assistance.
- A map of the communes coloured by any of them, or by any vote. *Where did the yes come from?* becomes a picture.
- Asking questions of the numbers, not only the law. For example: *Which communes in Vaud grew fastest, and how did they vote on the e-ID?* The answer comes from the data, with its sources.
- Commune law beyond the first communes, which is the slow part. Every commune publishes its law differently, so each one needs its own reader before Solon can hold its law in full.
- Changes in the law set beside what the numbers did afterwards, place by place.

**Deeper into deciding.** The core of group governance works today: proposals, six ways of counting votes, frozen rules, recountable decisions and a watch-only treasury. Designed and next:

- Admitting members by vote.
- Signing a ballot with a passkey on your phone, no wallet needed.
- A charter for each group that it amends under its own rules.
- Deliberation and amendments before a vote.
- AI clerks that draft, and AI auditors that check.

**Wider.** More countries, at the same depth, one set of sources at a time.

## The point of all this

Most governance runs on trust. You trust the treasurer, the minutes, the count, and whoever summarised the law for you. Solon replaces as much of that trust as it can with things you can check: the text of the law, the source of a number, every ballot of a vote.

The aim is simple to state. A person, or a group, should be able to see how a place is governed and how it is doing. They should be able to ask about it in plain words, propose something better, and decide together on a record anyone can verify. That should hold whether the place is a village in Jura, a canton, a country or a community that exists only online.

We are a long way from done, and some of the hard parts are still ahead. But the pieces are running, in public, at [solon.orangecat.ch](https://solon.orangecat.ch). Start with your own commune on the [atlas](/places). Or take [every vote since 2015](/places/votes) and look for your town among 2,115 dots. Or [ask the law](/law/ask) something you have always wondered about.
