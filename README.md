# Amer Karim - Flashcard Trainer

A flashcard trainer that runs entirely in the page: cards live in the browser, each one sits in a Leitner
box, a right answer moves it up a box and a wrong answer sends it back to the first, and the boxes decide
when it comes round again (1, 3, 7, 16 and 35 days).

The scheduling, the CSV import and the CSV export all come from `lib.js`, the same file the test suite
runs, so the page and the tests cannot drift apart.

## What it does

- **Review**: only the cards whose day has come are shown, the answer is hidden until you ask for it, and
  "knew it" or "missed it" moves the card and sets its next date.
- **Progress**: reviews done, right answers, accuracy and how many cards have reached the last box.
- **Add cards** one at a time, and the whole deck is listed with each card's box and due date.
- **CSV in and out**: export the deck as `front,back`, import it back, with quotes and commas inside a
  field handled properly and duplicates skipped on import.
- **Saved in the browser** on your own device, with a seed deck of four physics definitions to start.
- Refusals: an empty side of a card, an empty CSV, a CSV line without both fields and a card that is not
  a card all raise a clear message.

## Run the tests

```bash
npm test
```

Node 18, 20 and 22 are tested in CI (`.github/workflows/ci.yml`), which also checks that the page still
loads `lib.js`.

## Files

- `lib.js` - the boxes, the scheduling, the progress and the CSV reader and writer, no DOM.
- `index.html` - the page, Arabic, right to left, calling `lib.js`.
- `test/flashcards.test.mjs` - the suite.

## License

MIT, Amer Karim.