# Dört İşlem Dedektifi · Rechen-Detektive · Sum Detectives

A maths app for children that explains addition, subtraction, multiplication and division step by step, **the way they are written in Turkey, Germany or England**.

**Live demo:** https://rechen-detektive.netlify.app/

## Why

I tutor children who learn maths in Germany and speak Turkish at home. A parent who helps with a division writes it differently from the school, and the child learns two layouts at once. Translating an app does not solve this, because the method itself changes.

So language and written method are two separate choices: a child can read Turkish explanations for the German layout.

## What it does

- **Learn:** every operation as a sequence of small steps, also with your own numbers
- **Case:** five clues from easy to hard, without a timer. A wrong answer names the likely reason, for example a forgotten carried 1, and never the result
- **Notebook:** solved clues and how many were right the first time

## Where the methods differ

| | Turkey | Germany | England |
| --- | --- | --- | --- |
| Carried digit in addition | above | between the numbers and the line | below the answer |
| Subtraction | exchanging | exchanging or counting up, the school decides | exchanging |
| Multiplication by two digits | stacked, ones first | side by side, largest place first | stacked, ones first, 0 as placeholder |
| Division | divisor top right, answer below it | in one line with a colon | short division, answer on top |

Sources: [Turkey](https://www.uni-due.de/imperia/md/content/prodaz/s-r-tuerkei.pdf) and [Germany](https://www.uni-due.de/imperia/md/content/prodaz/s-r-deutschland.pdf), University of Duisburg-Essen; [England](https://www.gov.uk/government/publications/national-curriculum-in-england-mathematics-programmes-of-study), national curriculum.

## Status

First version. **Teachers have not checked the explanations yet.** Next, I review the German content and a maths teacher in Turkey reviews the Turkish content. After that, a small test with learners follows. The product brief is in [docs/PRODUCT.md](docs/PRODUCT.md).

## Privacy

No account, no ads, no tracking. Results stay in the browser.

## Run it

```bash
npm start      # then open http://localhost:8000
npm test
```

Nothing to install: `npm start` uses Python 3, the tests need Node 20 or newer. The tests calculate thousands of tasks in every method and compare the finished layout with the right answer.

| File | Content |
| --- | --- |
| `js/methods.js` | The written methods as steps on a grid |
| `js/tasks.js` | Practice tasks and reasons for wrong answers |
| `js/texts.js` | All texts in Turkish, German and English |
| `js/app.js` | The page |

Font: Baloo 2, SIL Open Font License, see `fonts/`.
