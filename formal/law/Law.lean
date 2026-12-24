/-!
The structure of an act as data, and what it means for a reference to be broken.

Lean does not read the law here. `scripts/law-faults.ts` turns the text into the lists below:
the articles an act has, which are repealed, and every reference whose act is certain. Lean's
kernel then recomputes, for each act, the exact list of broken references. A list with one
entry too many or too few does not compile.

Numbers are coded: `64 * n + s`, where `s` is 0 for "5", 1 for "5a", 2 for "5b" and 27 and up for
"5bis", "5ter". A letter (Bst.) is its place in the alphabet. 0 means "not named".
-/

namespace Law

structure Par where
  num : Nat
  repealed : Bool
  letters : List (Nat × Bool)

structure Art where
  num : Nat
  repealed : Bool
  pars : List Par
  letters : List (Nat × Bool)

/-- One reference: the article it stands in, the act it names, and what it names there. -/
structure Ref where
  site : Nat
  act : List Art
  art : Nat
  par : Nat
  letter : Nat
  /-- One end of a range ("Art. 5 bis 9"), which may name a repealed article. -/
  range : Bool

inductive Fault where
  | missingArticle | missingParagraph | missingLetter
  | repealedArticle | repealedParagraph | repealedLetter
  deriving DecidableEq

/-- `Abs. 1` of an article printed without numbered paragraphs is that article. -/
def firstOfUnnumbered (a : Art) (par : Nat) : Bool := a.pars.isEmpty && par == 64

def letterFault (letters : List (Nat × Bool)) (r : Ref) : Option Fault :=
  if r.letter == 0 || letters.isEmpty then none
  else match letters.find? (·.1 == r.letter) with
    | none => some .missingLetter
    | some (_, gone) => if gone && !r.range then some .repealedLetter else none

def fault (r : Ref) : Option Fault :=
  match r.act.find? (·.num == r.art) with
  | none => some .missingArticle
  | some a =>
    if a.repealed then (if r.range then none else some .repealedArticle)
    else if r.par == 0 then letterFault a.letters r
    else match a.pars.find? (·.num == r.par) with
      | none => if firstOfUnnumbered a r.par then none else some .missingParagraph
      | some p =>
        if p.repealed then (if r.range then none else some .repealedParagraph)
        else letterFault p.letters r

/-- Every broken reference of a list, with where it stands and what it names. -/
def broken : List Ref → List (Nat × Nat × Nat × Nat × Fault)
  | [] => []
  | r :: rs => match fault r with
    | none => broken rs
    | some f => (r.site, r.art, r.par, r.letter, f) :: broken rs

end Law
