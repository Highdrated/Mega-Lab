POCKET.register({
  id: "pyle-car",
  name: "Lounge car",
  topic: "Python",
  href: "pyle-car/index.html",
  keys: ["lounge-car-visits"],
  units: [
    { id: "bill", title: "Table 3: names, sums and errors" }
  ],
  done: function (get) {
    try { return Number(get("lounge-car-visits")) >= 1 ? ["bill"] : []; } catch (e) { return []; }
  },
  sample: { "lounge-car-visits": "2" },
  sampleDone: ["bill"],
  cards: [
    { u: "bill", q: "What does this print?", code: "drinks = 3\nprice = 4\nprint(drinks * price)", o: ["12", "drinks * price", "7"], a: 0, why: "print() shows the result, not the sum you typed. 3 times 4 is 12." },
    { u: "bill", q: "What does this print?", code: "print(8 / 2)", o: ["4", "4.0", "8 / 2"], a: 1, why: "A single / always gives a float, even when it divides evenly." },
    { u: "bill", q: "What does this print?", code: "print(9 // 2)", o: ["4.5", "5", "4"], a: 2, why: "// divides and drops the part after the point. It does not round up." },
    { u: "bill", q: "What happens?", code: "print(\"Total: \" + 12)", o: ["Total: 12", "TypeError (crash)", "SyntaxError (crash)"], a: 1, why: "Plus joins two strings only. Text plus a number raises TypeError. An f-string mixes both." },
    { u: "bill", q: "What does this print?", code: "print(2 + 3 * 4)", o: ["14", "20", "24"], a: 0, why: "Times goes before plus: 3 * 4 is 12, then 2 more. Brackets would change that." },
    { u: "bill", q: "Which line is a valid name for the bill?", o: ["3drinks = 14", "total_bill = 14", "total bill = 14"], a: 1, why: "Lower case, words joined by underscores. A name cannot start with a digit or hold a space." },
    { u: "bill", q: "What happens?", code: "Total = 14\nprint(total)", o: ["14", "NameError (crash)", "Total"], a: 1, why: "Capitals count. Total and total are two names, and total was never made." },
    { u: "bill", q: "What does this print?", code: "tip = 2\ntip = 5\nprint(tip)", o: ["2", "7", "5"], a: 2, why: "Read = as now holds. The second line replaces the 2, so tip holds 5." },
    { u: "bill", q: "What happens?", code: "print(10 / 0)", o: ["0", "10", "ZeroDivisionError (crash)"], a: 2, why: "No number can be divided by zero. Python stops instead of guessing." },
    { u: "bill", q: "A traceback fills the terminal. Which line do you read first?", o: ["The first one", "The last one", "The longest one"], a: 1, why: "The last line names the error and why. Then find the line number just above it." },
    { u: "bill", q: "You edit order.py but do not save. Then you run python order.py. What runs?", o: ["The old file on disk", "The new code on screen", "Nothing, it refuses"], a: 0, why: "python reads the file from disk. Save with Ctrl S first, then run." },
    { u: "bill", q: "The bill is 12. Why store price and drinks instead of writing print(12)?", o: ["print(12) is not valid Python", "A new price then fixes the bill by itself", "Stored names make Python run faster"], a: 1, why: "A typed answer hides how you got it. With stored names, change one price and the sum follows." }
  ]
});
