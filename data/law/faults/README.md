# Errors found in the text of the law

Written by `scripts/law-faults.ts`, shown at `/law/errors` and beside each article.

- `li.json`: Liechtenstein, found here. Method and limits: `formal/law/README.md`.
- `li-reviews.json`: broken references that are no errors, with the reason.
- `old.json`: laws that rest on a repealed law, name an office that is gone, do not agree or speak of
  another time; found by fixed rules (`src/lib/law/faults/old-rules.ts`) in Liechtenstein's own law and
  by searching the text Solon holds of the Confederation, the canton and the city of Zürich, then read
  one by one by an AI model on 2026-12-28, not by a lawyer. Treaties, transitional provisions and the
  publishers' footnotes are left out. For Switzerland the search is not complete. A law that rests on
  a repealed one is not said to be void. `scripts/law-old-rules.ts` checks the hits and the quotes.
- `old-reviews.json`: hits that are no findings, with the reason.
- `ch.json`: Switzerland, taken over on 2026-12-24 from two open projects, reduced to the act, the
  article, the kind and the finder's own sentence:
  - federal acts from [swissspidy/lean-ch-law](https://github.com/swissspidy/lean-ch-law)
    (`results/faults.json`, commit `b6f24c5`), [Apache License 2.0](https://github.com/swissspidy/lean-ch-law/blob/main/LICENSE):
    findings its review confirmed, typing slips left out;
  - cantonal acts from [mancap314/swiss-law-audit](https://github.com/mancap314/swiss-law-audit)
    (`data/findings_verified.json`, commit `21e28bd`), findings it calls certain, under this licence:

> MIT License. Copyright (c) 2026 mancap314
>
> Permission is hereby granted, free of charge, to any person obtaining a copy of this software and
> associated documentation files (the "Software"), to deal in the Software without restriction,
> including without limitation the rights to use, copy, modify, merge, publish, distribute,
> sublicense, and/or sell copies of the Software, and to permit persons to whom the Software is
> furnished to do so, subject to the following conditions:
>
> The above copyright notice and this permission notice shall be included in all copies or
> substantial portions of the Software.
>
> THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR IMPLIED, INCLUDING BUT
> NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND
> NONINFRINGEMENT. IN NO EVENT SHALL THE AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM,
> DAMAGES OR OTHER LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM, OUT
> OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE SOFTWARE.
