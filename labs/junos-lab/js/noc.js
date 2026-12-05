var nocHear = null;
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
    if(document.hidden || tabletCovers()) return false;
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
    if(dev.cli && dev.cli.sshTo && devices[dev.cli.sshTo]) dev = devices[dev.cli.sshTo];
    if(dev.type !== "switch" && dev.type !== "router") return;
    var st = dev.cli && dev.cli.stage;
    var line = raw.trim();
    if(st === "login"){
      if(line === "root") once("root-login", "Root works. But the log will just say root did it. Make yourself a login user and use that.", true);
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

  function after(dev, raw, out){
    if(!out || !out.length) return;
    var bad = out.some(function(l){ return l.cls === "err"; });
    if(bad){
      errRun++;
      if(errRun === 3) say("Breathe. Type ? and let the box tell you what can come next.");
    } else errRun = 0;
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
    if(Date.now() - lastKey < 240000 || Date.now() - lastSay < 240000) return;
    say(pick([
      "Quiet. Somewhere a port LED is blinking for a printer nobody uses.",
      "The UPS just ran its self-test. Nobody noticed. That's the goal.",
      "Tip from the old days: show system commit tells you who changed what, and when."
    ]));
    lastKey = Date.now();
  }, 60000);

  nocHear = function(dev, raw, masked){ try{ hear(dev, raw, masked); }catch(e){} };
  return { say: say, hide: hide, timer: idleT };
})();
