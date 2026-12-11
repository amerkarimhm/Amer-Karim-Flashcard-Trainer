// Amer Karim Flashcard Trainer - Leitner boxes, due dates, CSV import and export (no DOM)
(function (root) {
  'use strict';
  var DAY = 24 * 60 * 60 * 1000;
  // How many days a card waits before it comes round again, by box
  var INTERVALS = [0, 1, 3, 7, 16, 35];

  function id(text) {
    var s = String(text == null ? '' : text).trim();
    if (!s) throw new Error('البطاقة محتاجة نص');
    return s;
  }
  function card(front, back) { return { front: id(front), back: id(back), box: 1, due: 0, seen: 0, right: 0 }; }

  function nextInterval(box) {
    var b = Math.round(Number(box));
    if (!isFinite(b) || b < 1) throw new Error('رقم الصندوق لازم يكون 1 على الأقل');
    return INTERVALS[Math.min(b, INTERVALS.length - 1)];
  }

  // Right answer moves the card up a box, wrong answer sends it back to the first
  function review(c, correct, now) {
    if (!c || typeof c.box !== 'number') throw new Error('محتاج بطاقة صالحة');
    var t = now === undefined ? Date.now() : Number(now);
    var box = correct ? Math.min(c.box + 1, INTERVALS.length - 1) : 1;
    var wait = nextInterval(box) * DAY;
    return { front: c.front, back: c.back, box: box, due: t + wait, seen: (c.seen || 0) + 1, right: (c.right || 0) + (correct ? 1 : 0) };
  }

  function dueCards(cards, now) {
    var t = now === undefined ? Date.now() : Number(now);
    if (!Array.isArray(cards)) throw new Error('لازم تدخل قايمة بطاقات');
    return cards.filter(function (c) { return !c.due || c.due <= t; });
  }

  function progress(cards) {
    if (!Array.isArray(cards) || !cards.length) throw new Error('مفيش بطاقات');
    var seen = 0, right = 0, mastered = 0;
    cards.forEach(function (c) {
      seen += c.seen || 0;
      right += c.right || 0;
      if ((c.box || 1) >= INTERVALS.length - 1) mastered++;
    });
    return { total: cards.length, seen: seen, right: right, accuracy: seen ? right / seen : null, mastered: mastered };
  }

  // CSV in the shape front,back with a header line, quoting the fields that hold a comma
  function toCsv(cards) {
    if (!Array.isArray(cards)) throw new Error('لازم تدخل قايمة بطاقات');
    function cell(s) {
      var t = String(s == null ? '' : s);
      return /[",\n]/.test(t) ? '"' + t.replace(/"/g, '""') + '"' : t;
    }
    return ['front,back'].concat(cards.map(function (c) { return cell(c.front) + ',' + cell(c.back); })).join('\n');
  }

  function parseCsv(text) {
    var lines = String(text == null ? '' : text).split(/\r?\n/).filter(function (l) { return l.trim().length; });
    if (!lines.length) throw new Error('الملف فاضي');
    if (/^front\s*,\s*back$/i.test(lines[0].trim())) lines = lines.slice(1);
    var out = [];
    lines.forEach(function (line, i) {
      var cells = [], cur = '', quoted = false;
      for (var j = 0; j < line.length; j++) {
        var ch = line[j];
        if (quoted) {
          if (ch === '"' && line[j + 1] === '"') { cur += '"'; j++; }
          else if (ch === '"') quoted = false;
          else cur += ch;
        } else if (ch === '"') quoted = true;
        else if (ch === ',') { cells.push(cur); cur = ''; }
        else cur += ch;
      }
      cells.push(cur);
      if (cells.length < 2) throw new Error('السطر ' + (i + 1) + ' مش فيه وش وضهر');
      out.push(card(cells[0], cells[1]));
    });
    if (!out.length) throw new Error('مفيش بطاقات في الملف');
    return out;
  }

  var api = {
    DAY: DAY,
    INTERVALS: INTERVALS,
    card: card,
    nextInterval: nextInterval,
    review: review,
    dueCards: dueCards,
    progress: progress,
    toCsv: toCsv,
    parseCsv: parseCsv
  };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.Flashcards = api;
})(typeof globalThis !== 'undefined' ? globalThis : this);