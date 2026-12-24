# Three choices: change it, go, or build

Status: built 2026-12-24. The owner's words: help "in any jurisdiction, anywhere in the world", advise
"places where it's legal, so people can move there if they want", and people "should always be given a
choice".

## 1. The idea

A person who lives under a rule they do not want has three choices, and a free one has all three:

1. **Change it here.** Who decides it, the rule in the way in its own words, the first official step.
2. **Go where it is already so.** Places, each with the sentence that shows it.
3. **Build it with others.** A community with rules of its own, joined and left freely
   (`2026-12-belonging.md`). It says plainly that it does not lift the law of the state around it.

Every wish, in every place, is answered with the three. A place whose law is not held, or where the
way to change it is not on record, still gets the second and third, and what pages say about the first.

## 2. What was wrong

"I want to legalize LSD in Zurich" was searched word for word in German law and returned a contract for
a forensic institute. The right article (Art. 8 of the Narcotics Act) was held all along, one level
up. The assistant found it, in 97 seconds, 60 of them in database searches. A place was typed whole,
with a microphone beside it and a separate button after it.

## 3. How it works (`src/lib/law/wish`)

One question to a model: which of the levels over this place decides, and where the rule should be.
That is shown at once. Then two things side by side: the articles it pointed at are read from the law
(`readRefs`, then the acts by title), and pages comparing countries are read from an encyclopedia or
the configured search engines.

**What is believed.** The deciding level must be one that applies there. A rule is only ever a provision
that was read. A claim about anywhere else needs a sentence that the server finds word for word on the
page it cites; without it the claim is dropped. So the model chooses and explains, and never testifies.

**What it does not do.** It lists no destinations for a wish that would let someone harm a child or
another person against their will.

**Risk.** Where the World Bank's score for voice is under 35 of 100, the page says that asking in public
can be dangerous. A place two states hold to be theirs (`claimed-twice.ts`) says who controls it, who
claims it, and lets the reader ask under either law.

**Shared ground.** Where rule is divided (West Bank, East Jerusalem, Gaza) no side is said to control
the place; the page says that several govern or claim it and links to each side's own words. Where the
score for voice is low, people are told to take part under a name that is not their own.

**Speed.** The free models have a small daily allowance and some queue for minutes. `firstToAnswer`
asks the next one after five seconds of silence and takes the first reply; each part of an answer
starts at another model.

**Privacy.** The words travel after the `#` of the address and in the request's body, so the server's
log does not hold them. The position a device gives never leaves it.

## 4. Next

- What it takes to move: residence and visa rules, from each state's own page.
- Official ways for the countries with none on record; Saudi Arabia's were added with this.
- Wishes that many people share, as the start of a community (needs a table).
