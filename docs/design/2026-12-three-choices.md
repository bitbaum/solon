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

A first question to a model: which of the levels over this place probably decides, and where to look. That
is shown at once. Then code reads, side by side, the law of every level (the articles pointed at, and
the acts by title) and a few encyclopedia articles, and picks from them the sentences that speak of the
subject, of a rule and of a place. A second question chooses among the numbered provisions and
sentences. The rule it chooses also corrects who decides.

**What is believed.** Nothing about another place comes from the model's memory. Asked for that, it said a
2016 law of Bahrain had freed protests from permission; nothing says so, and a reader could have acted
on it. A place is shown only by a sentence that was read and names it. Matching words without a model
was tried too: it took a sentence about "far-right" groups as proof of a right to protest.

Two short calls are the design. The first version asked for each part with long pages, and two readers
used up what the free models allow in a minute.

**What it does not do.** It lists no destinations for a wish that would let someone harm a child or
another person against their will.

**Risk.** Where the World Bank's score for voice is under 35 of 100, the page says that asking in public
can be dangerous. A place two states hold to be theirs (`claimed-twice.ts`) says who controls it, who
claims it, and lets the reader ask under either law.

**Shared ground.** Where rule is divided (West Bank, East Jerusalem, Gaza) no side is said to control
the place; the page says that several govern or claim it and links to each side's own words. Where the
score for voice is low, people are told to take part under a name that is not their own.

**Speed.** The free models have a small daily allowance and some queue for minutes. `firstToAnswer`
asks the next one after five seconds of silence and takes the first reply, and waits for one whose
minute is nearly over when nobody answers.

**Without a model.** The free models are shared by everyone and run out. Then the page still shows the
official ways and, once the first question was answered, the articles read from the law; it says why no
places are shown and offers the reader's own key. The answer's last event says how much was read and
which models refused.

**Privacy.** The words travel after the `#` of the address and in the request's body, so the server's
log does not hold them. The position a device gives never leaves it.

## 4. Next

- What it takes to move: residence and visa rules, from each state's own page.
- Official ways for the countries with none on record; Saudi Arabia's were added with this.
- Wishes that many people share, as the start of a community (needs a table).
