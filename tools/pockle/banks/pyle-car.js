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
    { u: "bill", q: "What does this print?", code: "tip = 2\ntip = 5\nprint(tip)", o: ["2", "7", "5"], a: 2, why: "Read = as \"now holds\". The second line replaces the 2, so tip now holds 5." },
    { u: "bill", q: "What happens?", code: "print(10 / 0)", o: ["0", "10", "ZeroDivisionError (crash)"], a: 2, why: "No number can be divided by zero. Python stops instead of guessing." },
    { u: "bill", q: "A traceback fills the terminal. Which line do you read first?", o: ["The first one", "The last one", "The longest one"], a: 1, why: "The last line names the error and why. Then find the line number just above it." },
    { u: "bill", q: "You edit order.py but do not save. Then you run python order.py. What runs?", o: ["The old file on disk", "The new code on screen", "Nothing, it refuses"], a: 0, why: "Python runs the file as it is on disk. Save with Ctrl+S first, then run." },
    { u: "bill", q: "The bill is 12. Why store price and drinks instead of writing print(12)?", o: ["print(12) is not valid Python", "A new price then fixes the bill by itself", "Stored names make Python run faster"], a: 1, why: "A typed answer hides how you got it. With stored names, change one price and the sum follows." },
    { u: "bill", q: "What does this print?", code: "print((2 + 3) * 4)", o: ["20", "14", "9"], a: 0, why: "Brackets go first. 2 + 3 is 5, then 5 times 4 is 20." },
    { u: "bill", q: "What does this print?", code: "print(\"4\" + \"4\")", o: ["44", "8", "TypeError (crash)"], a: 0, why: "Quotes make 4 a piece of text. Plus joins two strings, so you get 44." },
    { u: "bill", q: "Which error does this line give?", code: "3drinks = 3", o: ["NameError", "TypeError", "SyntaxError"], a: 2, why: "A name cannot start with a digit. Python refuses the line before it runs anything." },
    { u: "bill", q: "Which error do you get?", code: "drinks = 3\nprint(drink)", o: ["SyntaxError", "TypeError", "NameError"], a: 2, why: "drink is missing its s, so that name was never made. Python even asks: did you mean drinks?" },
    { u: "bill", q: "What does the = do in drinks = 3?", o: ["Stores 3 under the name drinks", "Checks that drinks is 3", "Prints 3 in the terminal"], a: 0, why: "One equals sign stores a value. Read it as \"now holds\": drinks now holds 3." },
    { u: "bill", q: "What does this print?", code: "apples = 3\ncost = 2\nbag = 1\ntotal = apples * cost + bag\nprint(total)", o: ["7", "9", "6"], a: 0, why: "Times goes first: 3 times 2 is 6. Then plus the bag makes 7." },
    { u: "bill", q: "Brasswick's ledger shows 24 for table 3. What went wrong?", code: "total = price * drinks * tip", o: ["The tip was multiplied, not added", "Python rounds tips up", "The drinks were counted twice"], a: 0, why: "4 times 3 is 12, and times the tip of 2 makes 24. Add the tip instead: price * drinks + tip." },
    { u: "bill", q: "What does the last line print?", code: "price = 4\nprint(price * 3)\nprint(price)", o: ["12", "3", "4"], a: 2, why: "print() only shows a value. It does not store it, so price still holds 4." },
    { u: "bill", q: "Python says TypeError. What does that mean?", o: ["Two values that do not mix", "A name that was never made", "A line that is not valid Python"], a: 0, why: "TypeError means the values do not mix, like text plus a number. The other two are NameError and SyntaxError." },
    { u: "bill", q: "Your script crashes with a traceback. What do you do first?", o: ["Change a few lines and run again", "Read the last line of the traceback", "Start over in a new file"], a: 1, why: "The last line names the error. Fix that one thing, then run again." },
    { u: "bill", q: "Which name explains itself?", o: ["d = 3", "x1 = 3", "drinks = 3"], a: 2, why: "A good name says what it holds. Nobody has to read the rest of the code to guess." },
    { u: "bill", q: "What does this print?", code: "print(f\"Total: {12}\")", o: ["Total: {12}", "TypeError (crash)", "Total: 12"], a: 2, why: "The f in front makes it an f-string. Python fills in what is between the curly brackets." },
    { u: "bill", q: "Which command shows the folder you are in?", o: ["ls", "pwd", "cat"], a: 1, why: "pwd prints the working directory. ls lists the files in it, and cat shows what is in a file." },
    { u: "bill", q: "Which command lists the files in this folder?", o: ["ls", "pwd", "python"], a: 0, why: "ls lists the files. In the lounge car it shows order.py." }
  ]
});
