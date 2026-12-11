import { test } from "node:test";
import assert from "node:assert/strict";
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);
const F = require("../lib.js");

test("a new card starts in the first box and is due straight away", () => {
  const c = F.card("قانون بويل", "p1 V1 = p2 V2");
  assert.equal(c.box, 1);
  assert.equal(c.due, 0);
  assert.equal(F.dueCards([c], 1000).length, 1, "a card with no due date is due now");
});

test("a right answer moves the card up a box, a wrong one sends it back to the first", () => {
  let c = F.card("sin 30", "1/2");
  const t = 1000;
  c = F.review(c, true, t);
  assert.equal(c.box, 2);
  assert.equal(c.due, t + F.nextInterval(2) * F.DAY, "the wait comes from the new box");
  c = F.review(c, true, t);
  assert.equal(c.box, 3);
  c = F.review(c, false, t);
  assert.equal(c.box, 1, "a miss resets the box");
  assert.equal(c.seen, 3);
  assert.equal(c.right, 2);
});

test("the card waits longer as the box goes up", () => {
  const waits = [1, 2, 3, 4, 5].map(b => F.nextInterval(b));
  for (let i = 1; i < waits.length; i++) assert.ok(waits[i] >= waits[i - 1], "the interval never shrinks");
  assert.equal(F.nextInterval(1), 1, "a missed card comes back the next day");
  assert.deepEqual(waits, [1, 3, 7, 16, 35], "the waits the course-friendly schedule uses");
  assert.equal(F.nextInterval(99), 35, "past the last box the wait stays at the longest");
  assert.throws(() => F.nextInterval(0), /1 على الأقل/);
});

test("only the cards whose day has come are due", () => {
  const t = 10 * F.DAY;
  const cards = [
    { front: "a", back: "1", box: 1, due: t - 1 },
    { front: "b", back: "2", box: 2, due: t },
    { front: "c", back: "3", box: 3, due: t + 1 }
  ];
  const due = F.dueCards(cards, t).map(c => c.front);
  assert.deepEqual(due, ["a", "b"], "the third card is not due yet");
});

test("progress counts the reviews, the accuracy and the mastered cards", () => {
  const cards = [F.review(F.card("a", "1"), true, 0), F.review(F.card("b", "2"), false, 0), F.card("c", "3")];
  const p = F.progress(cards);
  assert.equal(p.total, 3);
  assert.equal(p.seen, 2);
  assert.equal(p.right, 1);
  assert.equal(p.accuracy, 0.5);
  assert.throws(() => F.progress([]), /مفيش بطاقات/);
});

test("a deck survives the round trip through CSV, commas and quotes included", () => {
  const deck = [F.card("قانون", "p1 V1 = p2 V2"), F.card('سؤال فيه "اقتباس"', "جواب, فيه فاصلة")];
  const csv = F.toCsv(deck);
  assert.ok(csv.startsWith("front,back"));
  const back = F.parseCsv(csv);
  assert.equal(back.length, 2);
  assert.equal(back[0].front, "قانون");
  assert.equal(back[1].front, 'سؤال فيه "اقتباس"');
  assert.equal(back[1].back, "جواب, فيه فاصلة");
});

test("bad input is refused with a clear message", () => {
  assert.throws(() => F.card("", "x"), /محتاجة نص/);
  assert.throws(() => F.card("x", "  "), /محتاجة نص/);
  assert.throws(() => F.parseCsv(""), /فاضي/);
  assert.throws(() => F.parseCsv("front,back\nonlyone"), /وش وضهر/);
  assert.throws(() => F.review({}, true), /بطاقة صالحة/);
});