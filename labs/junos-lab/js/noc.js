var nocHear = null;
var nocEvent = null;
var NOC = (function(){
  if(typeof document === "undefined" || !document.body) return null;
  var KEY = "junoslab-noc.npc";
  var mem = {};
  try{ mem = JSON.parse(localStorage.getItem(KEY) || "{}") || {}; }catch(e){ mem = {}; }
  function save(){ try{ localStorage.setItem(KEY, JSON.stringify(mem)); }catch(e){} }

  var el = document.createElement("div");
  el.id = "noc-npc";
  el.setAttribute("role", "status");
  el.setAttribute("aria-live", "polite");
  el.innerHTML = '<div class="noc-who"><span class="noc-dot"></span><b>Odrin</b><span>senior network engineer</span></div><div class="noc-say"></div>';
  document.body.appendChild(el);
  var sayEl = el.querySelector(".noc-say");
  el.addEventListener("click", function(){ hide(); });

  var lastSay = 0, lastKey = 0, hideT = null, queued = null, queueT = null;
  var seen = {}, compared = {}, errRun = 0, cmdCount = 0;

  function pick(a){ return a[Math.floor(Math.random() * a.length)]; }
  function realMode(){ return typeof REAL_MODE !== "undefined" && REAL_MODE; }
  function tabletCovers(){
    var t = document.getElementById("tablet");
    return window.innerWidth <= 560 && t && t.classList.contains("open");
  }
  function hide(){
    el.classList.remove("show");
    if(hideT){ clearTimeout(hideT); hideT = null; }
  }
  function place(){
    var cli = document.getElementById("cli");
    var open = cli && cli.classList.contains("open") && !cli.classList.contains("floating");
    el.style.bottom = open ? "calc(46vh + 10px)" : "14px";
    if(cli && cli.classList.contains("floating") && cli.classList.contains("open")){
      var cr = cli.getBoundingClientRect();
      el.style.bottom = Math.round(window.innerHeight - cr.top + 10) + "px";
    }
    el.style.right = "";
    var t = document.getElementById("tablet");
    if(window.innerWidth <= 560 || !t || !t.classList.contains("open")) return true;
    if(t.classList.contains("tablet-max")) return false;
    var r = t.getBoundingClientRect();
    if(window.innerWidth - r.right >= 330) return true;
    if(r.left >= 330){ el.style.right = Math.round(window.innerWidth - r.left + 10) + "px"; return true; }
    return false;
  }
  function show(text){
    if(!sayEl || document.hidden || tabletCovers()) return false;
    if(!place()) return false;
    sayEl.textContent = text;
    el.classList.add("show");
    lastSay = Date.now();
    if(hideT) clearTimeout(hideT);
    hideT = setTimeout(hide, Math.min(11000, 4500 + text.length * 45));
    return true;
  }
  function flush(){
    queueT = null;
    if(!queued) return;
    if(Date.now() - lastKey < 1400){ queueT = setTimeout(flush, 900); return; }
    var q = queued; queued = null;
    if(!q.urgent && Date.now() - lastSay < 25000) return;
    show(q.text);
  }
  function say(text, urgent){
    if(!text) return;
    var gap = Date.now() - lastSay;
    if(!urgent && (realMode() || gap < 25000 || (queued && queued.urgent))) return;
    queued = { text: text, urgent: !!urgent };
    if(queueT) clearTimeout(queueT);
    queueT = setTimeout(flush, Math.max(900, 3500 - gap));
  }
  function once(id, text, urgent){
    if(seen[id]) return;
    seen[id] = true;
    say(text, urgent);
  }

  function pre(w, n, min){ return !!w && w.length >= (min || 1) && n.indexOf(w) === 0; }
  function toks(raw){ return raw.trim().replace(/\s*\|\s*/g, " | ").split(/\s+/).filter(Boolean); }
  function isCompare(t){
    return t.length === 3 && pre(t[0], "show", 2) && t[1] === "|" && pre(t[2], "compare", 3);
  }
  function snap(dev){ try{ return JSON.stringify(dev.candidate || {}); }catch(e){ return ""; } }
  function pending(dev){ try{ return JSON.stringify(dev.candidate || {}) !== JSON.stringify(dev.config || {}); }catch(e){ return false; } }

  function hear(dev, raw, masked){
    if(!dev || masked || !raw || !raw.trim()) return;
    var remote = !!(dev.cli && dev.cli.sshTo && devices[dev.cli.sshTo]);
    if(remote) dev = devices[dev.cli.sshTo];
    if(dev.type !== "switch" && dev.type !== "router") return;
    var st = dev.cli && dev.cli.stage;
    var line = raw.trim();
    if(st === "login"){
      if(line === "root") once("root-login", "Root works. But the log will just say root did it. Make yourself a login user and use that.", true);
      return;
    }
    if(st === "exitq"){
      if(/^(y|yes|)$/i.test(line)) say("You left changes in the candidate. The next person who types commit ships them. rollback 0 if you did not mean it.", true);
      return;
    }
    if(st) return;
    cmdCount++;
    var t = toks(line);
    var cfg = dev.cli.mode === "cfg";
    var w0 = t[0] || "", w1 = t[1] || "";

    if(/plain-text-password\s+\S/.test(line)){
      say("That password is now in your history and in any session log. On the real box, type plain-text-password and enter it at the prompt.", true);
      return;
    }
    if(/services\s+telnet\b/.test(line) && pre(w0, "set", 1)){
      say("Telnet sends your password in clear text. Anyone on that segment can read it. SSH only, please.", true);
      return;
    }
    if(/ssh\s+root-login\s+allow\b/.test(line)){
      say("Root over SSH means one leaked password and nobody knows who did it. Keep root-login deny.", true);
      return;
    }
    if(pre(w0, "request", 3) && /\bzeroize\b/.test(line)){
      say("Zeroize wipes the box back to factory. Is the config backed up, and is a console cable at hand?", true);
      return;
    }
    if(pre(w0, "request", 3) && /\breboot\b/.test(line) && !/\b(at|in)\b/.test(line)){
      once("reboot", "A reboot drops every user on this switch. Tell them first, or schedule it with at.", true);
      return;
    }

    if(cfg){
      var cur = snap(dev);
      if(isCompare(t)){
        compared[dev.id] = cur;
        if(!seen["cmp"]){ once("cmp", "show | compare. Good. Read the diff before it reads you.", true); }
        else say(pick(["That's the habit. Nobody gets paged for a diff they read.", "Diff first. That's how night shifts stay quiet.", "Good. Every plus and minus is a promise you are about to make."]));
        return;
      }
      if(pre(w0, "commit", 3)){
        if(pre(w1, "check", 4)){
          once("check", "commit check. It validates the config and changes nothing. Cheap insurance.", true);
          return;
        }
        if(pre(w1, "confirmed", 4)){
          var mins = /^\d+$/.test(t[2] || "") ? t[2] : "10";
          once("confirmed", "commit confirmed. If you lock yourself out, it rolls back in " + mins + " minutes. Run commit again once you can still reach it.", true);
          return;
        }
        if(pre(w1, "comment", 4)) once("comment", "A commit comment. Whoever reads show system commit at three in the morning will thank you.");
        if(dev.commitPending && !pre(w1, "check", 4)){
          say(pick(["Confirmed. The timer is off and the change stays. That is the full move.", "Second commit landed. No rollback tonight. Good habit."]), true);
          return;
        }
        if(remote && pending(dev) && !seen["remote-commit"]){
          once("remote-commit", "You are on this box over SSH. If that change cuts your own path, you are locked out. commit confirmed 5 first, then commit once you can still reach it.", true);
          return;
        }
        if(pending(dev) && compared[dev.id] !== cur){
          say(pick([
            "You committed without show | compare. Last spring a typo here moved the uplink into the guest VLAN. Read the diff first.",
            "Blind commit. If that change was wrong, every port it touches is wrong now. show | compare next time.",
            "No compare before that commit. On a core switch that is how a whole floor goes dark."
          ]), true);
        } else if(pending(dev)){
          say(pick(["Compared, then committed. That's the order.", "Clean. You knew what you were committing."]));
        }
        return;
      }
      if(pre(w0, "rollback", 3) && /^[1-9]\d?$/.test(w1)){
        once("rollback", "Rollback only loads the old config into the candidate. Nothing changes until commit. Compare first.", true);
        return;
      }
      if(pre(w0, "load", 3) && /^(override|merge|replace|set|patch)/.test(w1)){
        once("load", "A loaded file can change a lot at once. Read all of show | compare before you commit.", true);
        return;
      }
      if(t.length === 1 && pre(w0, "delete", 3) && !(dev.cli.editKeys && dev.cli.editKeys.length)){
        say("A bare delete at the top wipes the whole candidate. If you did not mean that, rollback 0.", true);
        return;
      }
    } else {
      if(pre(w0, "configure", 3) && !seen["cfg"]){
        once("cfg", pick(["Configure mode. Remember: nothing is live until commit.", "Into the candidate. Change, compare, then commit."]));
        return;
      }
      if(pre(w0, "show", 2) && cmdCount <= 3){
        say(pick(["Start from what the box tells you. Good.", "Look before you touch. That's the job."]));
      }
    }
  }

  var okRun = 0;
  function errText(out){
    return out.filter(function(l){ return l.cls === "err"; }).map(function(l){ return String(l.text || ""); }).join("\n");
  }
  function after(dev, raw, out){
    if(!out || !out.length) return;
    if(/packet_write_wait/.test(errText(out))){
      once("sawed", "And there goes the session. On a real site that is a drive to the hall at two in the morning. The confirmed timer would have saved you.", true);
      return;
    }
    if(dev && dev.type !== "switch" && dev.type !== "router" && !(dev.cli && dev.cli.sshTo)) return;
    var bad = out.some(function(l){ return l.cls === "err"; });
    if(bad){
      errRun++; okRun = 0;
      var e = errText(out), w0 = toks(raw)[0] || "";
      var cfg = dev && dev.cli && dev.cli.mode === "cfg";
      if(/root-authentication/.test(e) && /commit failed/.test(e)) once("rootpw", "A fresh box will not commit until root has a password. Set it at the prompt, never on the command line.", true);
      else if(/commit failed/.test(e)) say(pick([
        "Commit failed, so nothing changed. Read the error lines above it. They name the statement.",
        "Refused. The live config is untouched. Fix the line it names, then commit check."
      ]), true);
      else if(cfg && /unknown command/.test(e) && /^(sh|sho|show|ping|tr|traceroute|mo|monitor|cl|clear|req|request)$/.test(w0))
        say("That is an operational command. In configuration mode, put run in front of it.", true);
      else if(/ambiguous/.test(e)) say("Two commands start like that. Add a letter, or press ? to see both.");
      else if(errRun === 3) say(pick([
        "Breathe. Type ? and let the box tell you what can come next.",
        "Three misses in a row. Back up one word and press ? there.",
        "Slow down. Tab completes only what is valid, so let it check your spelling."
      ]));
    } else {
      errRun = 0;
      okRun++;
      if(okRun === 12) say(pick([
        "Twelve clean commands. You are starting to type like the box thinks.",
        "That is a steady run. Fluency is just this, repeated on quiet nights."
      ]));
    }
  }

  var EVENTS = {
    objective: [
      "Objective ticked. Prove it with a show command, not just the green mark.",
      "One down. Say out loud what you changed. If you can explain it, you own it.",
      "That one is in. Before the next, look at show | compare in your head.",
      "Good. The box agrees with you now. Check the neighbour agrees too."
    ],
    done: [
      "Scenario closed. Write one line in the change log: what, why, how to undo.",
      "Done. In production this is where you watch the graphs for ten minutes.",
      "That is a clean finish. Tomorrow, try it again without hints.",
      "Finished. The hall sounds the same as before, which is the whole point."
    ],
    exam: [
      "Exam mode. No hints, no starting setup. Read every objective before you type a letter.",
      "Timer running. Work like the bench is live: compare, commit check, then commit."
    ],
    shift: [
      "Shift done. Readiness counts answers, not hours. Come back tomorrow for the next one.",
      "Good shift. Say the three commands you used most, out loud, before you close the lid.",
      "That is the day. Write one line about what you got wrong. It is the line you will remember."
    ],
    mock: [
      "Mock exam. Read every option before you pick. The exam loves the almost-right one.",
      "Timed paper. If a question stalls you, mark it and move on. Come back with the minutes you saved."
    ]
  };
  function event(kind, title){
    var pool = EVENTS[kind];
    if(!pool || realMode()) return;
    var text = pick(pool);
    if(kind === "done" && title && Math.random() < 0.5) text = "\u201C" + title + "\u201D, done. " + text.split(". ").slice(1).join(". ");
    say(text, kind !== "objective");
  }

  if(typeof runCliCommand === "function"){
    var base = runCliCommand;
    runCliCommand = function(dev, raw, masked){
      var out = base(dev, raw, masked);
      try{ after(dev, raw, out); }catch(e){}
      return out;
    };
  }

  document.addEventListener("keydown", function(e){
    if(e.target && (e.target.tagName === "INPUT" || e.target.tagName === "TEXTAREA")) lastKey = Date.now();
  }, true);
  document.addEventListener("visibilitychange", function(){
    document.body.classList.toggle("noc-hidden", document.hidden);
    if(document.hidden) hide();
  });

  var greeted = false;
  function greet(){
    if(greeted) return;
    greeted = true;
    var h = new Date().getHours();
    var today = new Date().toISOString().slice(0, 10);
    var back = mem.last && mem.last !== today;
    mem.visits = (mem.visits || 0) + 1;
    mem.last = today;
    save();
    var tod = h < 6 ? "Night shift too? The core fans are the loudest thing in here."
      : h < 12 ? "Morning. Coffee's on in the NOC. The switches are already awake."
      : h < 18 ? "Afternoon. Change window opens tonight, so practise now."
      : "Evening. Quiet NOC. Good time to break things in a lab and not in production.";
    say(back ? "Back again. " + tod : tod);
  }
  var cliEl = document.getElementById("cli");
  if(cliEl && typeof MutationObserver !== "undefined"){
    new MutationObserver(function(){
      if(cliEl.classList.contains("open")){ setTimeout(greet, 2500); }
      else hide();
    }).observe(cliEl, { attributes: true, attributeFilter: ["class"] });
  }

  var idleT = setInterval(function(){
    if(document.hidden || !cliEl || !cliEl.classList.contains("open")) return;
    if(Date.now() - lastKey < 150000 || Date.now() - lastSay < 150000) return;
    say(pick([
      "Quiet. Somewhere a port LED is blinking for a printer nobody uses.",
      "The UPS just ran its self-test. Nobody noticed. That's the goal.",
      "Tip from the old days: show system commit tells you who changed what, and when.",
      "Still there? A good question to ask yourself: how would I undo my last change?",
      "The cold aisle is at twenty-two degrees. The coffee is not. Both are monitored.",
      "Radio from Hall B: a contractor wants a port enabled. No ticket, no port.",
      "Idle hands, idle CLI. Try show interfaces terse and read every line.",
      "The night courier left a box of optics. Unlabelled. Somebody will regret that.",
      "Tip: show log messages | last 20 tells you what the box saw while you were away.",
      "A trainee once asked why we compare before commit. I showed them the outage report. They compare now.",
      "Hall A just lost a fan tray. Redundant, so nobody runs. We walk.",
      "Try show interfaces descriptions. If a port has no description, that is a ticket waiting to happen.",
      "The quietest switches here are the ones with the most commit comments."
    ]));
    lastKey = Date.now();
  }, 60000);

  var HALL = [
    "Hall B 22.1\u00B0C, fans steady",
    "UPS on mains, battery 100%",
    "Change window: tonight 22:00",
    "Core uplinks green",
    "Syslog quiet, 0 alarms",
    "Night courier due at 03:00",
    "Cold aisle doors shut",
    "NTP in sync, stratum 2",
    "Hall A humidity 41%",
    "Optics drawer: two SFP+ short",
    "Vendor window: Thursday 23:00",
    "Config backups pulled 01:00",
    "Floor 3 printer port: no ticket yet",
    "Badge log clean, 3 entries",
    "Patch panel B12 relabelled",
    "Last core commit: 14 days ago"
  ];
  var hall = document.createElement("span");
  hall.id = "noc-hall";
  hall.setAttribute("aria-hidden", "true");
  var fan = document.createElement("i");
  fan.className = "noc-fan";
  var hallT = document.createElement("span");
  hallT.className = "noc-hall-t";
  hall.appendChild(fan);
  hall.appendChild(hallT);
  var hallI = Math.floor(Math.random() * HALL.length);
  hallT.textContent = HALL[hallI];
  var sb = document.getElementById("statusbar");
  if(sb && sb.parentNode) sb.parentNode.insertBefore(hall, sb.nextSibling);
  var hallTimer = setInterval(function(){
    if(document.hidden) return;
    hallI = (hallI + 1) % HALL.length;
    hall.classList.add("swap");
    setTimeout(function(){ hallT.textContent = HALL[hallI]; hall.classList.remove("swap"); }, 400);
  }, 40000);

  nocHear = function(dev, raw, masked){ try{ hear(dev, raw, masked); }catch(e){} };
  nocEvent = function(kind, title){ try{ event(kind, title); }catch(e){} };
  return { say: say, hide: hide, timer: idleT, hallTimer: hallTimer };
})();
