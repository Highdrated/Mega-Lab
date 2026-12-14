function ipToInt(ip){
  return ip.split(".").reduce(function(a, o){ return (a << 8) + parseInt(o, 10); }, 0) >>> 0;
}
function intToIp(n){
  return [(n >>> 24) & 255, (n >>> 16) & 255, (n >>> 8) & 255, n & 255].join(".");
}
function netCalc(ip, bits){
  var mask = bits === 0 ? 0 : (0xffffffff << (32 - bits)) >>> 0;
  var net = (ipToInt(ip) & mask) >>> 0;
  var bcast = (net | (~mask >>> 0)) >>> 0;
  var usable = bits >= 31 ? (bits === 31 ? 2 : 1) : Math.max(0, bcast - net - 1);
  return {
    network: intToIp(net),
    broadcast: intToIp(bcast),
    first: bits >= 31 ? intToIp(net) : intToIp(net + 1),
    last: bits >= 31 ? intToIp(bcast) : intToIp(bcast - 1),
    usable: usable,
    mask: intToIp(mask)
  };
}
function subnetSteps(ip, bits){
  var octIdx = Math.floor(bits / 8);
  var r = bits % 8;
  var octets = ip.split(".").map(Number);
  if(r === 0){
    // Prefix lands exactly on an octet boundary — no partial-byte math needed.
    var fixed = octets.slice(0, octIdx).join(".");
    return {
      aligned: true,
      octIdx: octIdx,
      text: "/" + bits + " lands exactly on an octet boundary: the first " + octIdx +
        " octet" + (octIdx === 1 ? "" : "s") + " (" + (fixed || "\u2014") + ") are fully network, " +
        "and everything after is fully host \u2014 the whole last octet, 0 to 255, is address space with no partial-byte math."
    };
  }
  var step = Math.pow(2, 8 - r);
  var maskByte = 256 - step;
  var blockStart = Math.floor(octets[octIdx] / step) * step;
  return {
    aligned: false,
    octIdx: octIdx, step: step, maskByte: maskByte, blockStart: blockStart,
    text: "The mask boundary falls inside octet " + (octIdx + 1) + " (counting from 1), giving it the value ." + maskByte +
      ". Magic number: 256 \u2212 " + maskByte + " = " + step + " \u2014 blocks in that octet step by " + step + ": " +
      [0, step, step * 2, step * 3].filter(function(n){ return n < 256; }).map(function(n){ return "." + n; }).join(", ") + " \u2026\n" +
      "." + octets[octIdx] + " falls in the block starting at ." + blockStart + ", so that block is the network."
  };
}
function subnetDrillQ(){
  var bits = 22 + Math.floor(Math.random() * 8);
  var ip = [10 + Math.floor(Math.random() * 180), Math.floor(Math.random() * 256), Math.floor(Math.random() * 256), 1 + Math.floor(Math.random() * 254)].join(".");
  return { ip: ip, bits: bits, ans: netCalc(ip, bits) };
}

var PROTO_GUIDES = [
  {
    id: "lacp",
    title: "LACP — Link Aggregation",
    tag: "L2 · redundancy",
    ready: true,
    scenarioId: "lacp-bundle",
    problem: {
      text: "One cable between two switches is one point of failure and one lane of traffic. Add a second cable without LACP and you don't get backup — you get a loop, and a broadcast storm. LACP bundles the cables into ONE logical link (ae0). You get double the capacity. If one member dies, traffic keeps flowing over the other. Nobody notices. That's the whole point.",
      svg: "lacp-problem"
    },
    how: {
      text: "Both switches run the Link Aggregation Control Protocol. Each bundled port sends little hello packets called LACPDUs to the far end about once a second. Those packets say: 'I'm port ge-0/0/1, I belong to bundle ae0, here's my system ID.' When both ends agree, the ports move to 'Collecting distributing'. That means they are carrying traffic. If LACPDUs stop arriving (a cut cable, a misconfigured far end), that member is dropped from the bundle within seconds. The rest carry on. Modes: 'active' means I send LACPDUs on my own; 'passive' means I only reply. At least ONE side must be active, or nobody ever speaks first.",
      animLabel: "Animate LACPDUs on my canvas"
    },
    prereqs: [
      { desc: "Two switches on the canvas",
        test: function(){ return Object.values(devices).filter(function(d){ return d.type === "switch"; }).length >= 2; } },
      { desc: "Two or more cables between the SAME pair of switches",
        test: function(){
          var count = {};
          for(var lid in links){
            var l = links[lid];
            if(l.kind && l.kind !== "lan") continue;
            var da = devices[l.a.dev], db = devices[l.b.dev];
            if(!da || !db || da.type !== "switch" || db.type !== "switch") continue;
            var k = [l.a.dev, l.b.dev].sort().join("|");
            count[k] = (count[k] || 0) + 1;
          }
          return Object.values(count).some(function(n){ return n >= 2; });
        } },
      { desc: "An ae bundle declared on BOTH switches (set interfaces ae0 ...)",
        test: function(){
          if(typeof NET === "undefined" || !NET.aeInfo) return false;
          var n = 0;
          for(var id in NET.aeInfo) if(Object.keys(NET.aeInfo[id]).length) n++;
          return n >= 2;
        } },
      { desc: "Member ports assigned on both ends (ether-options 802.3ad ae0)",
        test: function(){
          if(typeof NET === "undefined" || !NET.aeInfo) return false;
          var n = 0;
          for(var id in NET.aeInfo)
            for(var ae in NET.aeInfo[id])
              if(NET.aeInfo[id][ae].members.length >= 2){ n++; break; }
          return n >= 2;
        } },
      { desc: "LACP mode set on both bundles — at least one side active",
        test: function(){
          if(typeof NET === "undefined" || !NET.aeInfo) return false;
          var modes = [];
          for(var id in NET.aeInfo)
            for(var ae in NET.aeInfo[id])
              if(NET.aeInfo[id][ae].lacp) modes.push(NET.aeInfo[id][ae].lacp);
          return modes.length >= 2 && modes.indexOf("active") !== -1;
        } },
      { desc: "Bundle is UP — members show 'Collecting distributing'",
        test: function(){
          if(typeof NET === "undefined" || !NET.aeInfo) return false;
          for(var id in NET.aeInfo)
            for(var ae in NET.aeInfo[id])
              if(NET.aeInfo[id][ae].up) return true;
          return false;
        } },
    ],
    cfg: [
      ["set interfaces ge-0/0/1 ether-options 802.3ad ae0", "Port ge-0/0/1 becomes a member of bundle ae0 — repeat for every member cable"],
      ["set interfaces ae0 aggregated-ether-options lacp active", "Run LACP on the bundle, in active mode (send LACPDUs, don't just answer)"],
      ["set interfaces ae0 unit 0 family ethernet-switching", "The bundle itself must be a switching interface, or it forwards nothing"],
      ["set interfaces ae0 aggregated-ether-options minimum-links 2", "Optional: keep the bundle DOWN unless at least this many members are up — better than limping at half capacity"],
      ["commit", "Then do the SAME on the far-end switch — LACP is a two-sided agreement"]
    ],
    nums: [
      ["1 s / 30 s", "LACPDU intervals: fast (default on Junos) vs slow"],
      ["3 missed", "LACPDUs before a member is thrown out — ~3 s in fast mode"],
      ["16 / 8", "Max members you can assign to an ae / max actively forwarding"],
      ["ae0–ae4091", "Bundle naming range on Junos (this lab: ae0–ae99)"]
    ],
    els: [
      ["set chassis aggregated-devices ethernet device-count 2", "Real Junos needs this before any ae exists — turn on strict mode below and this lab will demand it too"],
      ["(legacy and ELS mostly agree here)", "LACP config barely changed across the ELS split — the traps are in VLAN and irb syntax, not here"]
    ],
    real: [
      "On your EX4300 the chassis aggregated-devices line is NOT optional — no device-count, no ae0, full stop.",
      "Bench idea: bundle two ports between your EX4300 and anything LACP-capable, then pull one cable mid-ping and watch nothing happen.",
    ],
    verify: [
      ["show lacp interfaces", "The truth. Healthy = every member says 'Collecting distributing'. 'Detached' next to a member means that cable or that far-end config is the problem."],
      ["show interfaces terse | match ae", "The bundle itself should be up/up, like any other interface."],
      ["ping <far side>, then disable ONE member, ping again", "The real test: traffic must survive losing a member. If ping dies when a member dies, it was never really a LAG."],
    ],
    breaks: [
      "Both sides passive — nobody sends the first LACPDU, bundle never forms. Classic.",
      "Member on one end, plain access port on the other — 'no LACP partner on the far end'. The engine marks that link lacp-fail.",
      "Mismatched membership: cable moved to a port that isn't in the bundle. LACPDUs from an unexpected port get rejected.",
      "Speed mismatch between members — real switches refuse mixed-speed bundles.",
      "Forgetting family ethernet-switching on the ae itself — bundle forms but switches nothing."
    ],
    answer: "LACP bundles multiple physical cables between two devices into one logical link. The two ends trade LACPDU packets to agree which ports are in the bundle. A port only joins if BOTH ends agree, which protects you from misconfiguration. You get more bandwidth. If one cable fails, the rest keep forwarding, so users never notice. To test it you check show lacp interfaces for 'Collecting distributing', then kill one member and prove traffic survives.",
    quiz: [
      { q: "Both ends of the bundle are set to LACP passive. What happens?",
        opts: ["The bundle comes up normally", "The bundle never forms — nobody speaks first", "It works but at half speed"],
        right: 1,
        why: "Passive only ANSWERS LACPDUs. With passive on both sides, no one ever sends the first hello, so the ports stay Detached forever. At least one side must be active." },
      { q: "One member cable of a healthy 2-cable ae0 gets cut. What do users notice?",
        opts: ["A short outage while it reconverges", "Nothing — traffic shifts to the surviving member", "The whole bundle goes down"],
        right: 1,
        why: "This is the entire reason LACP exists. LACPDUs stop arriving on the dead member, it's ejected from the bundle in seconds, and the other member keeps forwarding. No outage." },
      { q: "Someone asks: why LACP instead of just plugging in two cables?",
        opts: ["Two bare cables between switches make a loop — broadcast storm", "LACP cables are faster", "Switches only allow one cable without it"],
        right: 0,
        why: "Two parallel L2 paths without aggregation (or spanning tree blocking one) = frames circulating forever = broadcast storm. LACP makes the switch treat both cables as ONE link, so there is no loop." },
    ],
  },
  {
    id: "vlan",
    title: "VLANs & Trunking",
    tag: "L2 · segmentation",
    ready: true,
    scenarioId: "vlan-split",
    problem: {
      text: "One physical switch, many customers or departments — and none of them may see each other's traffic. Buying a switch per tenant is absurd. A VLAN slices one switch into isolated virtual switches. A frame in VLAN 10 can never reach a port in VLAN 20, even on the same box, even in the same subnet. A trunk then carries MANY VLANs over ONE cable between switches. Each frame wears an 802.1Q tag that says which VLAN it belongs to.",
      svg: "vlan-problem"
    },
    how: {
      text: "An ACCESS port belongs to exactly one VLAN. The host plugged into it has no idea VLANs exist, and its frames are untagged. A TRUNK port carries several VLANs at once. On the way out, the switch adds a 4-byte 802.1Q tag that holds the VLAN ID. The far switch reads the tag, strips it, and sends the frame only to ports in that VLAN. So the tag exists ONLY on trunk cables — hosts never see it. Isolation is absolute at layer 2: to cross VLANs you must route (see the irb pattern in the DHCP guide, or scenario 9)."
    },
    prereqs: [
      { desc: "A switch on the canvas with two hosts cabled in",
        test: function(){ return typeof devsBy === "function" && devsBy("switch").length >= 1 && devsBy("host").length >= 2; } },
      { desc: "Two VLANs defined (beyond default)",
        test: function(){ return devsBy("switch").some(function(sw){ return Object.values(D(sw).vlans || {}).filter(function(v){ return v.id !== 1; }).length >= 2; }); } },
      { desc: "The two hosts sit on access ports in DIFFERENT VLANs",
        test: function(){ if(typeof hostAccessVlan !== "function") return false;
          var vs = devsBy("host").map(hostAccessVlan).filter(Boolean);
          return vs.length >= 2 && new Set(vs).size >= 2; } },
      { desc: "Both hosts have IPs — and ping between them FAILS (that's the proof)",
        test: function(){ var hs = devsBy("host").filter(function(h){ return h.cfg && h.cfg.ip; });
          if(hs.length < 2) return false;
          if(new Set(hs.map(hostAccessVlan).filter(Boolean)).size < 2) return false;
          return !pingOk(hs[0], hs[1].cfg.ip); } },
    ],
    cfg: [
      ["set vlans staff vlan-id 10", "Create the VLAN: a name for humans, an ID for the wire"],
      ["set interfaces ge-0/0/0 unit 0 family ethernet-switching interface-mode access", "This port carries exactly one untagged VLAN"],
      ["set interfaces ge-0/0/0 unit 0 family ethernet-switching vlan members staff", "...and that VLAN is staff"],
      ["set interfaces ge-0/0/7 unit 0 family ethernet-switching interface-mode trunk", "The uplink to the next switch becomes a trunk"],
      ["set interfaces ge-0/0/7 unit 0 family ethernet-switching vlan members [ staff guest ]", "The trunk carries these VLANs, tagged — forget one here and that VLAN silently dies at this cable"],
      ["set interfaces ge-0/0/7 native-vlan-id 10", "Optional: which VLAN untagged frames belong to on this trunk. Without it, untagged traffic arriving on a trunk is simply dropped"]
    ],
    nums: [
      ["1–4094", "Usable VLAN ID range (12-bit field; 0 and 4095 are reserved)"],
      ["1", "The default VLAN — every port starts here; production traffic shouldn't"],
      ["4 bytes", "Size of the 802.1Q tag inserted into each trunk frame"],
      ["0x8100", "EtherType that marks a frame as tagged"]
    ],
    els: [
      ["legacy: ...ethernet-switching port-mode access|trunk", "ELS: interface-mode access|trunk — same idea, renamed. The lab CLI corrects you if you type the old one"],
      ["legacy: native-vlan-id under the port", "ELS: set interfaces ge-0/0/7 native-vlan-id 99 at the physical interface level — configurable in this lab, and it really does carry untagged frames"]
    ],
    real: [
      "On the real bench: show vlans after every change — the EX4300's default VLAN catches forgotten ports exactly like the lab's does.",
      "Real trunk tip: native-vlan-id mismatches between real switches cause the weirdest one-way problems; the lab keeps this simple, reality doesn't.",
    ],
    verify: [
      ["show vlans", "Which VLANs exist and which interfaces really ended up in each — read this before trusting your memory"],
      ["show ethernet-switching interface", "Per-port mode (access/trunk) and VLAN membership"],
      ["ping across the boundary", "Same subnet, different VLANs, ping must FAIL. If it works, check show vlans — a port is not where you think it is"]
    ],
    breaks: [
      "VLAN missing from the trunk's members list — works on the local switch, dead across the uplink. THE classic multi-switch ticket.",
      "VLAN name exists but IDs differ per switch — tags carry the ID, not the name. staff=10 on one box and staff=20 on the other never talk.",
      "Host moved to a new port, old access config left behind — user 'has no network' because the new port is still in default.",
      "Trunk one side, access the other — tagged frames arrive at a port that doesn't expect tags and get dropped.",
    ],
    answer: "A VLAN partitions one physical switch into isolated layer-2 networks — a frame can only reach ports of its own VLAN, so tenants on the same hardware can't see each other. Access ports put untagged hosts into one VLAN; trunk ports carry many VLANs between switches with an 802.1Q tag naming each frame's VLAN. To test isolation I put two hosts in the same subnet but different VLANs and prove the ping fails; to test a trunk I prove the same VLAN works across two switches and check show vlans on both.",
    quiz: [
      { q: "Two hosts, same switch, same subnet (10.0.0.2 and 10.0.0.3), different VLANs. Ping?",
        opts: ["Works — same subnet", "Fails — VLAN isolation beats subnet math", "Works but slowly"],
        right: 1,
        why: "The frame never leaves VLAN 10, so ARP for 10.0.0.3 gets no answer. Subnets are an L3 concept; the VLAN wall stands at L2, below it." },
      { q: "VLAN 30 works fine on switch A, hosts on switch B in VLAN 30 are dead. First suspect?",
        opts: ["The hosts' IP config", "VLAN 30 missing from the trunk's vlan members", "RSTP blocked the port"],
        right: 1,
        why: "A VLAN must be explicitly allowed onto each trunk. If it isn't a member, frames are dropped at the uplink — everything local works, everything remote doesn't. Check show vlans on both ends." },
      { q: "Where does the 802.1Q tag actually exist?",
        opts: ["On every frame everywhere", "Only on trunk links between switches", "Only inside the switch CPU"],
        right: 1,
        why: "Access ports send/receive untagged frames — hosts are oblivious. The switch adds the tag entering a trunk and strips it leaving one." },
    ],
  },
  {
    id: "rstp",
    title: "RSTP — Rapid Spanning Tree",
    tag: "L2 · loop protection",
    ready: true,
    scenarioId: "rstp-loop",
    problem: {
      text: "Redundant cabling is good engineering — a ring of switches survives any single cable cut. But layer 2 has no TTL, so a frame never expires. The moment a loop exists, one broadcast frame circles forever. It multiplies at every switch until the network drowns in its own traffic. That's a broadcast storm, and it takes the segment down in seconds. RSTP lets you KEEP the redundant cables. It blocks just enough ports to break every loop. When a working path dies, it unblocks one straight away.",
      svg: "rstp-problem"
    },
    how: {
      text: "All switches exchange BPDUs (bridge protocol data units) and first elect a ROOT bridge — lowest priority wins, MAC address breaks ties. Every other switch then computes its cheapest path toward the root and keeps that port forwarding. Any extra path that would form a loop has its port put in a blocking (ALT/BLK) state. That port still listens to BPDUs, but it won't forward traffic. When a forwarding link dies, an alternate port takes over. With RSTP that takes well under a second; the original STP took 30–50 s."
    },
    prereqs: [
      { desc: "Three switches cabled in a triangle (a real loop)",
        test: function(){ if(typeof devsBy !== "function" || devsBy("switch").length < 3) return false;
          var n = 0;
          for(var lid in links){ var l = links[lid];
            var a = devices[l.a.dev], b = devices[l.b.dev];
            if(a && b && a.type === "switch" && b.type === "switch") n++; }
          return n >= 3; } },
      { desc: "RSTP enabled on every switch in the loop",
        test: function(){ return devsBy("switch").length >= 3 && devsBy("switch").every(function(sw){ return D(sw).rstp; }); } },
      { desc: "The storm is gone",
        test: function(){ return typeof NET !== "undefined" && Object.keys(links).length > 0 && NET.stormLinks.size === 0 && devsBy("switch").length >= 3; } },
      { desc: "Exactly one redundant port is blocked (BLK on the canvas)",
        test: function(){ return typeof NET !== "undefined" && NET.blocked.size >= 1; } },
    ],
    cfg: [
      ["set protocols rstp", "That's genuinely it for the basics — enable it on EVERY switch in the loop"],
      ["set protocols rstp interface all", "Explicitly run it on all ports (good hygiene)"],
      ["commit", "The moment the last switch in the loop commits, the storm dies and one port goes amber"]
    ],
    nums: [
      ["2 s", "Hello time — how often BPDUs are sent"],
      ["6 s", "Three lost hellos = neighbor declared dead"],
      ["< 1 s", "RSTP reconvergence after a link failure (classic STP: 30–50 s)"],
      ["32768", "Default bridge priority; set lower (steps of 4096) on the switch YOU want as root"],
      ["0–61440", "Priority range — 0 forces a switch to win the root election"]
    ],
    els: [
      ["Factory config: ELS EX ships with protocols rstp on all interfaces", "A config you load over it may drop that stanza. Never assume: check show spanning-tree bridge"],
      ["legacy: set protocols stp (original, slow STP)", "Current practice: rstp (or mstp/vstp for per-VLAN trees) — plain stp is a museum piece"]
    ],
    real: [
      "Your EX4300 runs RSTP out of the box. After a load override or a hand-built config, check show spanning-tree bridge again.",
      "Bench idea: loop two cables between your switch and a dumb desktop switch and watch the port LEDs during the storm (briefly!). Unforgettable.",
    ],
    verify: [
      ["show spanning-tree bridge", "Who is root? If you didn't choose the root, the network chose for you — usually badly"],
      ["show spanning-tree interface", "Port roles: ROOT/DESG forwarding, ALT/BLK blocking. Exactly your redundant paths should be BLK"],
      ["pull a forwarding cable, ping through", "The blocked port must take over — with RSTP the ping barely notices"]
    ],
    breaks: [
      "RSTP on two of three switches — the third floods happily and the storm lives on. It must run on EVERY switch in the loop.",
      "Nobody set a root priority — the oldest, weakest switch wins the election with its low MAC, and all traffic detours through it.",
      "A cheap unmanaged switch (no STP at all) cabled into the ring — it forwards everything, loops included. See scenario 20, the rogue switch.",
      "Blocked port mistaken for a broken port — someone 'fixes' the amber port by recabling, creating a second loop."
    ],
    answer: "Spanning tree protects a switched network from its own redundancy. Switches elect a root bridge with BPDU packets and work out their best path to it. Then they logically block any extra port that would close a loop, so broadcast frames can't circulate forever as a storm. The blocked ports are hot standbys: RSTP moves one to forwarding in under a second when a live path fails. To verify I read show spanning-tree bridge for the root, check the blocked port is the one I expect, then cut a forwarding link and prove traffic survives.",
    quiz: [
      { q: "Triangle of three switches, RSTP everywhere. How many ports end up blocked?",
        opts: ["None — RSTP load-balances all three", "One — exactly enough to break the single loop", "Three — one per switch"],
        right: 1,
        why: "One loop needs exactly one cut. RSTP blocks a single port and the triangle becomes a loop-free tree with a spare path on standby." },
      { q: "A port shows ALT/BLK amber. A colleague wants to 'fix' the dead link. You say:",
        opts: ["Good catch, replace the cable", "That port is doing its job — it's the standby that breaks the loop", "Reboot the switch"],
        right: 1,
        why: "BLK is a healthy state, not a fault. Remove that block (or 'fix' around it) and you've reintroduced the loop RSTP was preventing." },
      { q: "Why did the network get slow after adding a redundant cable, before RSTP was on?",
        opts: ["The cable was bad", "A broadcast storm — frames looping and multiplying forever", "The switch ran out of ports"],
        right: 1,
        why: "L2 frames have no TTL. One loop turns every broadcast into an infinite, self-multiplying flood that eats all bandwidth and CPU within seconds." },
    ],
  },
  {
    id: "dia",
    title: "DIA — Dedicated Internet Access",
    tag: "WAN · service delivery",
    ready: true,
    scenarioId: "isp-onboarding",
    problem: {
      text: "DIA is not one protocol — it's the PRODUCT a datacenter or carrier sells: your own internet access with guaranteed, non-shared bandwidth. What the customer actually receives is small and precise. A handoff port, usually a VLAN. A /30 (or /31) point-to-point subnet. The provider's gateway IP. And either a static default route or a BGP session. Your job is to turn that handoff into working internet for everything behind it, and to PROVE it works before the customer plugs in.",
      svg: "dia-problem"
    },
    how: {
      text: "The provider puts one address of the /30 on their edge; you put the other on your WAN interface. Traffic out is trivial: a default route pointing at their address. Traffic BACK is the part juniors forget. The internet can't answer private 192.168.x addresses, so your edge router source-NATs everything to its public WAN address. Small handoffs stop there, with a static default. Serious ones run BGP on top, so the default route is LEARNED. Then the session itself tells both sides the service is alive. That's the BGP guide."
    },
    prereqs: [
      { desc: "The delivery chain placed: host → switch → router → ISP",
        test: function(){ return typeof devsBy === "function" && devsBy("router").length >= 1 && devsBy("isp").length >= 1 && devsBy("switch").length >= 1 && devsBy("host").length >= 1; } },
      { desc: "Router cabled to both the ISP (WAN) and the switch (LAN)",
        test: function(){ var rt = devsBy("router")[0]; if(!rt) return false;
          var touches = function(t){ return Object.values(links).some(function(l){
            return [l.a, l.b].some(function(e){ return e.dev === rt.id; }) &&
                   [l.a, l.b].some(function(e){ return devices[e.dev] && devices[e.dev].type === t; }); }); };
          return touches("isp") && touches("switch"); } },
      { desc: "Both ends of the handoff addressed — WAN in the /30, LAN with a gateway address",
        test: function(){ return devsBy("router").some(function(rt){ return Object.keys(D(rt).l3ports || {}).length >= 2; }); } },
      { desc: "A default route pointing at the provider",
        test: function(){ return devsBy("router").some(function(rt){ return (D(rt).routes || []).some(function(r){ return r.net === "0.0.0.0" && r.bits === 0; }); }); } },
      { desc: "Source NAT on the edge — the internet can't answer 192.168.x",
        test: function(){ return devsBy("router").some(function(rt){ return (D(rt).natRules || []).length > 0; }); } },
      { desc: "The proof: a client host pings 8.8.8.8",
        test: function(){ var h = devsBy("host").find(function(x){ return x.cfg && x.cfg.ip; });
          return !!(h && pingOk(h, "8.8.8.8")); } },
    ],
    cfg: [
      ["set interfaces ge-0/0/0 unit 0 family inet address 203.0.113.2/30", "Your side of the handoff /30 — the provider holds .1"],
      ["set interfaces ge-0/0/1 unit 0 family inet address 192.168.1.1/24", "The LAN side: the gateway your customer's hosts will use"],
      ["set routing-options static route 0.0.0.0/0 next-hop 203.0.113.1", "Everything unknown goes to the provider (the BGP guide replaces this line)"],
      ["set security nat source rule-set OUT from interface ge-0/0/1.0", "NAT: traffic entering from the LAN..."],
      ["set security nat source rule-set OUT to interface ge-0/0/0.0", "...leaving toward the internet..."],
      ["set security nat source rule-set OUT rule R1 match source-address 192.168.1.0/24", "...from the private range..."],
      ["set security nat source rule-set OUT rule R1 then source-nat interface", "...gets rewritten to the public WAN address"]
    ],
    nums: [
      ["/30", "The classic handoff subnet: 4 addresses, 2 usable — one per side"],
      ["/31", "The modern point-to-point: 2 addresses, 0 wasted (RFC 3021)"],
      ["203.0.113.0/24", "TEST-NET-3 — documentation range this lab uses as 'public' space"],
      ["10/8 · 172.16/12 · 192.168/16", "RFC 1918 private ranges — the addresses NAT exists to hide"],
      ["95th percentile", "How carriers usually bill DIA bandwidth — the top 5% of samples is free headroom"]
    ],
    els: [
      ["(DIA is a service recipe, not an ELS matter)", "The syntax that changed under ELS is the switching layer — this guide's routing and NAT commands are the same on old and new code"]
    ],
    verify: [
      ["show route 8.8.8.8", "Does the router even know a way out? Expect the 0.0.0.0/0 static (or [BGP/170])"],
      ["ping 203.0.113.1 from the router", "The handoff itself: if your own WAN can't reach the provider's side of the /30, stop and check addressing"],
      ["ping 8.8.8.8 from a client host", "The full chain: LAN gateway → routing → NAT → provider. This is the test you run BEFORE telling the customer it's live"],
      ["traceroute 8.8.8.8", "When ping fails, this shows how FAR it got — the last responding hop points at the broken segment"]
    ],
    breaks: [
      "Forgot source NAT — packets leave fine, replies to 192.168.x die on the internet's doorstep. Outbound-looking, actually return-path.",
      "Wrong side of the /30 — you configured .1 (the provider's) instead of .2. Both ends now fight for one address.",
      "Default route typo'd to the wrong next-hop — router hands packets into the void; traceroute dies at hop 1.",
      "Handoff VLAN mismatch — provider tags the service on VLAN 100, your port expects untagged. Physically up, logically dead.",
      "Client host has no gateway set — the LAN works, the internet doesn't, and the ticket says 'internet is down'."
    ],
    answer: "DIA is dedicated internet access — a customer's own uncontended internet handoff. What's delivered is a port, usually a VLAN, a /30 with the provider on one address and us on the other, and a route: static default for small handoffs, BGP for serious ones. On our edge that means addressing the WAN, a default route at the provider, and source NAT so private LAN addresses are rewritten to the public one. To test the prerequisites, I first ping the provider's side of the /30 to prove the handoff. Then I ping out from a client host to prove routing and NAT. When that fails, traceroute shows where the path dies.",
    quiz: [
      { q: "Hosts can ping the router, the router pings 8.8.8.8, but hosts can't reach the internet. Most likely?",
        opts: ["The provider is down", "Missing source NAT — replies can't return to private addresses", "The switch is broken"],
        right: 1,
        why: "The router pings out using its own public WAN address, so it works. Host traffic leaves with a 192.168.x source, and the internet has no route back to that — NAT is exactly the missing piece." },
      { q: "The provider hands you 203.0.113.0/30 and says 'we're on .1'. Your WAN address is:",
        opts: [".0 — first in the block", ".2 — the other usable address", ".3 — last in the block"],
        right: 1,
        why: "In a /30, .0 is the network address and .3 the broadcast. The two usable addresses are .1 and .2 — provider took .1, so .2 is yours." },
      { q: "What makes DIA different from ordinary business broadband?",
        opts: ["It uses special cables", "Dedicated, non-shared bandwidth with an SLA — you get what you bought, always", "It's just marketing"],
        right: 1,
        why: "Broadband is contended — you share capacity with the neighborhood. DIA bandwidth is reserved for you end-to-end and backed by an SLA, which is why it costs what it costs." },
    ],
  },
  {
    id: "dhcp",
    title: "DHCP — Address Assignment",
    tag: "L3 · services",
    ready: true,
    scenarioId: "dhcp-serve",
    problem: {
      text: "Nobody hand-types IP addresses onto three hundred laptops — and when someone tries, you get duplicates, wrong gateways and tickets. DHCP hands each machine its address, mask, gateway and DNS automatically from a pool you define once. On an EX switch, the switch ITSELF can be the DHCP server. It serves each VLAN from that VLAN's irb gateway interface.",
      svg: "dhcp-problem"
    },
    how: {
      text: "A machine that wakes up without an address shouts into its broadcast domain, and the server answers. The four steps are called DORA: DISCOVER (the shout), OFFER (here's an address), REQUEST (I'll take it), ACK (it's yours, and here's your gateway and DNS too). That ACK is why one wrong pool breaks three things at once. Leases expire and renew automatically. The server must be reachable at layer 2. That's why you bind it to the VLAN's own irb. For remote subnets, a relay forwards the broadcast; that's what 'dhcp-relay' does on bigger networks. Run dhclient on a lab host and watch all four packets animate."
    },
    prereqs: [
      { desc: "A VLAN with an irb gateway (address on irb.N, l3-interface bound)",
        test: function(){ return typeof devsBy === "function" && devsBy("switch").some(function(sw){ return Object.keys(D(sw).irbs || {}).length >= 1; }); } },
      { desc: "An address pool committed: network, a range, and a router option",
        test: function(){ return devsBy("switch").some(function(sw){ return (D(sw).pools || []).some(function(p){ return p.ranges.length && p.router; }); }); } },
      { desc: "The DHCP server bound to the VLAN's irb interface",
        test: function(){ return devsBy("switch").some(function(sw){ return D(sw).dhcpIfs && D(sw).dhcpIfs.size >= 1; }); } },
      { desc: "A host actually got a lease (dhclient eth0 — address AND gateway, via DHCP)",
        test: function(){ return devsBy("host").some(function(h){ return h.cfg && h.cfg.viaDhcp && h.cfg.ip && h.cfg.gw; }); } },
    ],
    cfg: [
      ["set access address-assignment pool STAFF family inet network 10.0.10.0/24", "The subnet this pool serves — must match the irb's subnet"],
      ["set access address-assignment pool STAFF family inet range r1 low 10.0.10.100", "Hand out addresses from .100..."],
      ["set access address-assignment pool STAFF family inet range r1 high 10.0.10.199", "...to .199 — keep .1–.99 for gear with static addresses"],
      ["set access address-assignment pool STAFF family inet dhcp-attributes router 10.0.10.1", "The gateway that rides along in the ACK — the irb's own address"],
      ["set system services dhcp-local-server group LAN interface irb.10", "Serve DHCP on the staff VLAN's gateway interface"],
      ["commit", "Then on the client: dhclient eth0 — and watch DORA animate"]
    ],
    nums: [
      ["67 / 68", "UDP ports: server listens on 67, client on 68"],
      ["4", "Packets in a lease: Discover, Offer, Request, Ack"],
      ["50% / 87.5%", "Of lease time: when a client tries to renew, then rebinds"],
      ["255.255.255.255", "Where DISCOVER goes — the client has no address yet, so it broadcasts"]
    ],
    els: [
      ["legacy: set system services dhcp pool ...", "The old built-in server. Current Junos uses dhcp-local-server + access address-assignment, as this lab teaches"],
      ["legacy: bound to vlan.N", "ELS: bound to irb.N — same rename as everywhere else in the ELS split"]
    ],
    real: [
      "The EX4300 uses the exact dhcp-local-server + address-assignment syntax this lab teaches — configs transfer 1:1.",
      "Real-world catch: a second (rogue) DHCP server on the VLAN wins races the lab doesn't simulate — DCU's office wifi has met this one.",
    ],
    verify: [
      ["show dhcp server binding", "Every lease this box has handed out — the client's MAC should appear here seconds after dhclient"],
      ["dhclient eth0 (on the host)", "'no DHCPOFFERS' means the server isn't reachable in this VLAN — wrong irb binding, or wrong port VLAN"],
      ["ip addr + ping the gateway (on the host)", "The lease is only real if the address is in the right subnet AND the gateway that came with it answers"]
    ],
    breaks: [
      "Server bound to the wrong irb — the DISCOVER broadcast never reaches it. 'No DHCPOFFERS', every time.",
      "Pool network doesn't match the irb subnet — server can't offer sane addresses for the segment it hears.",
      "dhcp-attributes router forgotten — clients get an address, can ping locally, and 'the internet is down'.",
      "Pool exhausted — range too small for the room; latecomers get nothing. Check the binding count against the range size.",
      "Two DHCP servers on one VLAN — a rogue server races the real one and hands out wrong gateways. Nasty to diagnose."
    ],
    answer: "DHCP hands out addresses automatically. A new machine broadcasts a Discover. The server answers with an Offer. The client Requests it, and the Ack makes it official. Address, mask, gateway and DNS arrive in one exchange: that's DORA. On our EX switches the switch itself serves each VLAN from an address pool, bound to the VLAN's irb gateway interface. To test it, I start a fresh client and check that it appears in show dhcp server binding. Then I ping the gateway it was handed, to prove the lease works. If there are no offers at all, the server isn't reachable in that VLAN.",
    quiz: [
      { q: "A laptop gets an IP, pings everything local, but no internet. The DHCP-shaped suspect?",
        opts: ["The lease expired", "The pool's dhcp-attributes router option is missing or wrong", "DNS is down"],
        right: 1,
        why: "Address works, local works, remote doesn't = no (or wrong) default gateway. The gateway arrives inside the DHCP ACK — if the pool doesn't set it, clients never learn it." },
      { q: "dhclient reports 'no DHCPOFFERS received'. What does that tell you?",
        opts: ["The pool is exhausted", "The DISCOVER broadcast reached no server — wrong VLAN or wrong irb binding", "The cable is bad"],
        right: 1,
        why: "No offers means nobody HEARD the shout. The server serves specific irb interfaces; if the client's port sits in a VLAN whose irb isn't bound, the broadcast dies unheard. (Exhausted pools usually NAK instead.)" },
      { q: "Why does the DHCP server on a switch get bound to irb.10 specifically?",
        opts: ["irb interfaces are faster", "DISCOVER is an L2 broadcast — the server must live inside that VLAN, and irb.10 IS the switch's presence in VLAN 10", "It's just convention"],
        right: 1,
        why: "A broadcast never crosses VLAN boundaries. Binding the server to the VLAN's own L3 interface puts its ear inside the room where clients shout." },
    ],
  },
  {
    id: "ospf",
    title: "OSPF — Interior Routing",
    tag: "L3 · routing",
    ready: true,
    scenarioId: "ospf-backbone",
    problem: {
      text: "Three sites, redundant links, and static routes everywhere: six routes to hand-write, and every topology change means editing every router — miss one and traffic blackholes. OSPF replaces the typing: routers introduce themselves to their neighbors, share what they know, and each one computes the best path to everything. Cut a cable and they recompute around it in seconds, at 3 AM, without you.",
      svg: "ospf-problem"
    },
    how: {
      text: "Routers send hello packets on every OSPF interface. Two routers that hear each other form an adjacency. Then they sync their link-state databases: a shared map of every router and link. Each router then runs Dijkstra's shortest-path algorithm over that map independently and installs the results in its routing table. Because everyone has the SAME map, everyone computes consistent, loop-free paths. Interfaces marked passive are advertised into the map but send no hellos — that's for LANs, where hosts shouldn't hear routing chatter."
    },
    prereqs: [
      { desc: "At least two routers with addressed, cabled transit links",
        test: function(){ return typeof devsBy === "function" && devsBy("router").filter(function(r){ return Object.keys(D(r).l3ports || {}).length >= 1; }).length >= 2; } },
      { desc: "OSPF enabled on the transit interfaces of at least two routers",
        test: function(){ return devsBy("router").filter(function(r){ return Object.keys(D(r).ospf || {}).length >= 1; }).length >= 2; } },
      { desc: "An adjacency formed (show ospf neighbor — Full)",
        test: function(){ return devsBy("router").some(function(r){ return (D(r).ospfNeighbors || []).length >= 1; }); } },
      { desc: "A route was LEARNED, not typed ([OSPF/10] in show route)",
        test: function(){ return devsBy("router").some(function(r){ return (D(r).ospfRoutes || []).length >= 1; }); } },
    ],
    cfg: [
      ["set protocols ospf area 0 interface ge-0/0/1.0", "Run OSPF on this transit link — note the .0: OSPF binds to the LOGICAL interface"],
      ["set protocols ospf area 0 interface ge-0/0/2.0", "...and the other transit link. Same lines on each neighbor router"],
      ["set protocols ospf area 0 interface ge-0/0/0.0 passive", "The LAN: advertise its subnet into the map, but send no hellos at the hosts"],
      ["commit", "Then show ospf neighbor — 'Full' means the adjacency formed and databases are synced"]
    ],
    nums: [
      ["10 s / 40 s", "Hello interval / dead interval on broadcast links — mismatched timers = no adjacency"],
      ["[OSPF/10]", "Junos route preference for internal OSPF — beats BGP's 170, loses to static's 5"],
      ["Area 0", "The backbone — every other area must touch it; small networks are just area 0"],
      ["224.0.0.5", "The multicast address hellos are sent to (AllSPFRouters)"],
      ["ref-bw / bandwidth", "Interface cost formula — faster links cost less and attract traffic"]
    ],
    els: [
      ["(routing survived the ELS split untouched)", "OSPF syntax is identical on legacy and current code — the ELS changes live in the switching layer, not here"]
    ],
    real: [
      "Real adjacencies take the same seconds strict mode simulates — watch show ospf neighbor climb ExStart \u2192 Full on the bench.",
      "Real gear adds MTU mismatch as a stuck-in-ExStart cause the lab doesn't model — remember it for the exam and for carrier handoffs.",
    ],
    verify: [
      ["show ospf neighbor", "The state column is the diagnosis: Full = synced; stuck in Init/ExStart = one-way hearing or MTU mismatch; absent = no hellos arriving"],
      ["show route protocol ospf", "The learned routes, tagged [OSPF/10] — routes you didn't type appearing here is the whole point"],
      ["cut a transit cable, ping through", "The rerouting proof: traffic should find the surviving path within seconds"]
    ],
    breaks: [
      "OSPF enabled on ge-0/0/1 instead of ge-0/0/1.0 — the protocol binds to logical units; the physical name silently does nothing here.",
      "One side in area 0, the other in area 1 — hellos carry the area ID and mismatches are rejected. No adjacency, ever.",
      "LAN interface not passive and not included at all — the subnet never enters the map, and remote sites can't reach it.",
      "Subnet mismatch on the transit /30 — hellos arrive from an 'alien' subnet and are ignored.",
      "A static route left behind shadowing OSPF — static's preference 5 beats OSPF's 10, so the dynamic route never wins. Delete the training wheels."
    ],
    answer: "OSPF is our interior routing protocol. Routers find neighbors with hello packets, form adjacencies and synchronize a shared link-state map of the whole network. Then each router runs shortest-path over that map on its own, to build its routing table. The payoff is self-healing — a dead link is recomputed around in seconds with no human editing routes. To verify I check show ospf neighbor for Full state, look for [OSPF/10] routes I never typed, and prove it by cutting a transit link and watching the ping survive on the alternate path.",
    quiz: [
      { q: "show ospf neighbor is empty on both routers of a properly cabled /30. First check?",
        opts: ["Reboot both routers", "Is OSPF enabled on the LOGICAL interface (.0) on both, same area?", "The cable"],
        right: 1,
        why: "The classic pair: OSPF bound to ge-0/0/1 (physical — ignored) instead of ge-0/0/1.0, or an area mismatch. Both mean no valid hellos, which means no neighbor line at all." },
      { q: "Why mark the LAN interface passive instead of leaving it out of OSPF?",
        opts: ["Passive is faster", "Left out = the LAN's subnet isn't advertised; passive = advertised, but no hellos at the hosts", "No difference"],
        right: 1,
        why: "Leaving it out hides the subnet from the map — remote sites can't route to it. Passive includes the subnet in advertisements while sending no protocol chatter into the host segment. You almost always want passive." },
      { q: "A transit cable dies at 3 AM. With OSPF properly deployed, who fixes the routing?",
        opts: ["The on-call engineer, manually", "Every router, automatically — dead neighbor detected, map updated, paths recomputed in seconds", "The provider"],
        right: 1,
        why: "Missed hellos mark the neighbor dead, the topology change floods through the area, and every router re-runs shortest-path. This automatic reconvergence is OSPF's entire sales pitch." },
    ],
  },
  {
    id: "bgp",
    title: "BGP — Speaking to Providers",
    tag: "L3 · routing",
    ready: true,
    scenarioId: "speak-bgp",
    problem: {
      text: "A typed static default route is a promise you made to yourself. The provider could be on fire, and your router would keep shoveling packets at them. BGP swaps the promise for a conversation. Your edge and the provider's edge hold a session and exchange routes. The session itself is the health check. The default route is LEARNED; if the provider dies, the session drops and the route vanishes with it. Every carrier interconnect and every serious DIA handoff speaks BGP — it is the protocol the internet itself runs on.",
      svg: "bgp-problem"
    },
    how: {
      text: "Each network has an AS number — its name in the BGP world. Your router and the provider's router peer over TCP port 179. They confirm each other's AS and keep the session open with keepalives. Then they advertise routes, each with the AS path it has traveled. eBGP (between different AS numbers) is what you run at a handoff. In this lab the session needs three things on your side. Your AS number. A group of type external with the provider's peer-as. And the neighbor's address on the shared /30. Get one wrong and show bgp summary tells you WHY it's down — read the reason column."
    },
    prereqs: [
      { desc: "An edge router cabled to an ISP with the /30 addressed",
        test: function(){ if(typeof devsBy !== "function") return false;
          return devsBy("router").length >= 1 && devsBy("isp").length >= 1 &&
            Object.values(links).some(function(l){
              var a = devices[l.a.dev], b = devices[l.b.dev];
              return a && b && ((a.type === "router" && b.type === "isp") || (a.type === "isp" && b.type === "router")); }); } },
      { desc: "Your router has an AS number (routing-options autonomous-system)",
        test: function(){ return devsBy("router").some(function(r){ return D(r).as; }); } },
      { desc: "The session is Established (show bgp summary)",
        test: function(){ return devsBy("router").some(function(r){ return (D(r).bgpPeers || []).some(function(p){ return p.state === "Established"; }); }); } },
      { desc: "A default route LEARNED, not typed — [BGP/170], with no static default shadowing it",
        test: function(){ return devsBy("router").some(function(r){
          if((D(r).routes || []).some(function(rt){ return rt.net === "0.0.0.0"; })) return false;
          return (D(r).bgpRoutes || []).some(function(rt){ return rt.net === "0.0.0.0"; }) ||
                 (D(r).bgpPeers || []).some(function(p){ return p.state === "Established"; }); }); } },
    ],
    cfg: [
      ["set routing-options autonomous-system 65010", "Your AS number — your name in the BGP world"],
      ["set protocols bgp group ISP type external", "eBGP: this group peers with a DIFFERENT autonomous system"],
      ["set protocols bgp group ISP peer-as 65000", "The provider's AS — must match what they actually are, or the session never opens"],
      ["set protocols bgp group ISP neighbor 203.0.113.1", "Their address on the shared /30"],
      ["delete routing-options static route 0.0.0.0/0", "Remove the training wheels — the learned [BGP/170] default takes over"],
      ["commit", "Then show bgp summary until it says Established"]
    ],
    nums: [
      ["179", "TCP port BGP peers on — a session is literally a TCP connection"],
      ["[BGP/170]", "Junos route preference for learned BGP routes — everything else wins ties, by design"],
      ["64512–65534", "Private AS range (like RFC 1918 for AS numbers) — what labs and internal peerings use"],
      ["90 s / 30 s", "Default hold time / keepalive interval — three silent keepalives and the session drops"],
      ["~1 M routes", "Size of the full internet table a real transit session can offer — edge boxes often take just a default instead"]
    ],
    els: [
      ["(BGP predates and ignores the ELS split)", "Identical syntax on legacy and current code — the ELS renames hit ethernet-switching, not routing protocols"]
    ],
    real: [
      "The DCG interconnect speaks exactly this: eBGP over a /30. The show bgp summary reading habit transfers directly.",
      "On real sessions, hold-timer expiry during flaps (your Gi0/0/23!) shows as last-error in show bgp neighbor — a diagnostic layer the lab simplifies.",
    ],
    verify: [
      ["show bgp summary", "THE command. Established = healthy; anything else, read the state/reason — Active/Connect means it can't even reach the peer, Idle means config rejected"],
      ["show route receive-protocol bgp 203.0.113.1", "What the provider is actually advertising to you"],
      ["show route 8.8.8.8", "The proof: the path out should now say [BGP/170] via the learned default — a route nobody typed"]
    ],
    breaks: [
      "peer-as doesn't match the provider's real AS — the OPEN is rejected and the session flaps between Idle and Active forever.",
      "Neighbor address typo'd — TCP to port 179 goes nowhere; state stuck in Connect. Ping the /30 first, always.",
      "Static default left in place — static preference 5 beats BGP 170, so the learned route exists but never wins. Delete the static.",
      "The /30 itself is broken (wrong mask, wrong side) — BGP rides on TCP rides on IP; no IP reachability, no session. Layer 3 before layer BGP.",
      "Session Established but no routes accepted — a policy or the provider filtering; check receive-protocol before blaming your own box."
    ],
    answer: "BGP is how independent networks exchange routes — each has an AS number, sessions run over TCP 179, and routes carry the AS path they took. At a provider handoff we run eBGP: our edge peers with theirs. We don't type a default route; we LEARN it. So the route lives and dies with the session. When the provider dies, their route goes with it, instead of blackholing our traffic. To test the interconnect, I ping across the /30 first. Then show bgp summary should say Established; if it doesn't, I read the reason column. Finally I prove that show route reaches the internet via [BGP/170], a route nobody typed.",
    quiz: [
      { q: "show bgp summary shows the session bouncing Idle/Active, never Established. The /30 pings fine. Prime suspect?",
        opts: ["The cable", "peer-as mismatch — the OPEN message names an AS the far side doesn't accept", "Keepalives too slow"],
        right: 1,
        why: "IP reachability is proven, so it's the BGP negotiation itself. Each side states its AS in the OPEN; if it doesn't match the configured peer-as, the session is refused and retries forever." },
      { q: "The session is Established and a default arrives — but show route still uses your old static default. Why?",
        opts: ["BGP is slow", "Static preference 5 beats BGP 170 — delete the static and the learned route takes over", "The provider blocks it"],
        right: 1,
        why: "Junos prefers lower preference values. A static route (5) always shadows a BGP route (170) for the same prefix. The learned default is sitting right there, waiting for you to remove the typed one." },
      { q: "Why is a BGP-learned default better than a typed static default at a provider handoff?",
        opts: ["It routes faster", "It's tied to the session — provider dies, session drops, route vanishes instead of blackholing", "It's easier to type"],
        right: 1,
        why: "A static route is unconditional trust. The BGP route exists only while the peer is alive and talking — failure detection is built into the protocol, which is exactly what you want from an interconnect." },
    ],
  },
  {
    id: "junos-arch",
    title: "Junos Architecture — RE, PFE & daemons",
    tag: "JNCIA \u00b7 fundamentals",
    ready: true,
    conceptual: true,
    problem: {
      text: ["Why does a switch keep forwarding at full speed while you're hammering the CLI? Because a Junos box is really TWO machines in one chassis.", "The ROUTING ENGINE (RE) is the brain — a small computer running the CLI, the config, and the routing protocols. The PACKET FORWARDING ENGINE (PFE) is the muscle — dedicated hardware that moves customer traffic without asking the brain.", "The exam loves this split, and so does troubleshooting: 'control plane problem' and 'forwarding plane problem' are different tickets with different fixes."],
      svg: "arch-problem"
    },
    how: {
      text: ["The brain is not one program — it's a team of daemons, one per job. mgd owns the CLI: every set you type is a conversation with mgd. rpd runs the routing protocols. dcd handles interfaces, chassisd watches fans and temperature, and on switches l2ald learns MAC addresses. (Press the buttons below to meet them on a real device.)", "Here is how the RE (the brain) and the PFE (the hardware that moves packets) share the work. rpd builds the ROUTING table on the RE. The RE boils it down to a smaller FORWARDING table. Then it pushes that table down into the PFE's hardware. From then on, customer traffic crosses the PFE only.", "Only one kind of packet ever climbs up to the brain: EXCEPTION traffic — packets addressed TO the box itself. Your ssh. Your ping to the switch. An OSPF hello. Everything else stays downstairs.", "That's the whole trick. A busy CLI can't slow customer traffic, because it runs on a different machine. And a commit swaps configs without dropping a packet, because the PFE keeps forwarding on the old table until the new one lands."]
    },
    try: [
      ["show system processes", "Meet the daemon team on a real device — these names ARE exam answers"],
      ["show version", "Model and Junos version — one OS across EX, MX and SRX, the exam's favorite fact"],
      ["show system commit", "The candidate model's paper trail — every commit, timestamped"]
    ],
    nums: [
      ["mgd", "management daemon — CLI, candidate config, commit"],
      ["rpd", "routing protocol daemon — OSPF, BGP, statics; the routing table"],
      ["dcd / chassisd", "interfaces / hardware (fans, power, temperature)"],
      ["l2ald", "MAC learning and ethernet switching (EX switches)"],
      ["2 tables", "routing table (RE, everything known) \u2192 forwarding table (PFE, best paths only)"],
      ["1 candidate", "config model: edit a candidate, commit makes it active — rollback 0 discards"]
    ],
    real: [
      "On the EX4300, show chassis routing-engine shows the actual RE's CPU and memory — the 'brain is a computer' claim, verifiable.",
      "Commit on the real box takes a few seconds (validation is real work); the lab's instant commit is the one friendliness strict mode keeps.",
    ],
    verify: [
      ["show system processes", "Meet the daemons — the exam names them and so do error messages"],
      ["show version", "Model + Junos version; the same Junos runs across EX, MX, SRX — one OS, the exam's favorite fact"],
      ["show chassis environment", "chassisd's world: temperatures and fans"],
      ["show system commit", "The commit model in action — history of activated candidates"]
    ],
    breaks: [
      "Blaming the forwarding plane for a control-plane symptom — 'I can't ssh to the switch' while customer traffic flows fine is an RE/exception-path issue, not a PFE one.",
      "Expecting transit traffic in the RE's logs — the PFE forwards it in hardware; the RE never saw it.",
      "Forgetting the candidate model — typing set and walking away changes NOTHING until commit.",
      "Thinking the routing and forwarding tables are the same thing — the exam will test the direction: RE builds routing \u2192 derives forwarding \u2192 pushes to PFE."
    ],
    answer: "Junos separates the control plane from the forwarding plane. The Routing Engine is a computer running modular daemons — mgd for the CLI and config, rpd for routing protocols, chassisd for hardware — and it builds the routing table. From that it derives a forwarding table and installs it into the Packet Forwarding Engine, dedicated hardware that moves transit traffic without involving the RE. Only traffic addressed to the box itself goes up to the RE. Configuration follows the candidate model: edits go into a candidate that becomes active only at commit, which is also what makes rollback trivial.",
    quiz: [
      { q: "A customer's traffic flows perfectly, but you can't ssh into the switch. Which plane is in trouble?",
        opts: ["Forwarding plane — the PFE is dropping packets", "Control plane — ssh is exception traffic destined for the RE", "Both"],
        right: 1,
        why: "Transit traffic is PFE business and it's fine. Your ssh is addressed TO the box, so it must reach the RE — that path (or the RE itself, or a filter on it) is what's broken." },
      { q: "You type ten set commands and close the laptop. What changed on the network?",
        opts: ["Everything you typed", "Nothing — the candidate was never committed", "Only the interface commands"],
        right: 1,
        why: "Junos edits a candidate configuration. Until commit, the active config — and the network — is untouched. This is the exam's favorite trap and real life's favorite safety net." },
      { q: "Which daemon did you talk to every time you typed a command in this lab?",
        opts: ["rpd", "mgd", "chassisd"],
        right: 1,
        why: "mgd owns the CLI and the candidate config. rpd only cares about routing protocols; chassisd about fans and power." },
    ],
  },
  {
    id: "filters",
    title: "Firewall Filters & Routing Policy",
    tag: "JNCIA \u00b7 traffic control",
    ready: true,
    noTopology: true,
    scenarioId: "filtered-segment",
    problem: {
      text: ["First, defuse the name: on an EX switch, 'firewall' does NOT mean a firewall appliance. It isn't stateful, it doesn't track connections like an SRX would. It's a per-packet checklist — what other vendors call an ACL. Junos just reuses the word in config, and yes, that confuses everyone.", "A FIREWALL FILTER is a bouncer's checklist stapled to ONE interface, in ONE direction. Every packet crossing it walks the list: block the guest VLAN from reaching management, allow only icmp, drop a noisy host.", "ROUTING POLICY is the same checklist idea aimed at a different victim: ROUTES entering or leaving a protocol — what you accept from a BGP peer, what you advertise back. Filters eat packets; policies eat routes. That one sentence is worth an exam point."],
      svg: "filters-problem"
    },
    how: {
      text: ["A filter is a stack of TERMS, read top-down. Each term has a from (the match) and a then (the verdict). First term that matches wins — the packet never sees the terms below it. A term with no from at all matches everything.", "Three verdicts: accept (pass), reject (drop it AND send back 'administratively prohibited'), discard (drop it silently — the sender just waits and times out). Same death, different politeness. The lab's ping tells you which one ate your packet, and on which box.", "Now the foot-gun the exam and real life both adore: every filter ends with an INVISIBLE final rule — discard everything. If your terms only describe what to block, everything else falls off the end and dies too, including your own ssh. So every filter needs a final bare 'then accept' term for the rest of the world. Build it below and lock a ping out on purpose — the prerequisites walk you through it live.", "Routing policy reuses the exact same term/from/then shape, but under policy-options, applied to a protocol as import (what may enter my routing table) or export (what I advertise out). The lab doesn't simulate policy yet, so learn the two defaults the exam asks: BGP exports BGP-learned routes only — never your statics unless a policy says so — and OSPF floods its internal routes regardless; its export policy is for injecting outside routes in."]
    },
    prereqs: [
      { desc: "A filter defined with at least one term (set firewall family inet filter ...)",
        test: function(){ return typeof devsBy === "function" && devsBy("switch").concat(devsBy("router")).some(function(d){
          var f = cfgGet(d.config, ["firewall", "family", "inet", "filter"]) || {};
          return Object.keys(f).length >= 1; }); } },
      { desc: "The filter applied to an interface (family inet filter input ...)",
        test: function(){ return devsBy("switch").concat(devsBy("router")).some(function(d){
          var ifs = cfgGet(d.config, ["interfaces"]) || {};
          return JSON.stringify(ifs).indexOf("\"filter\"") !== -1; }); } },
      { desc: "The proof: a ping that used to work now dies at the filter",
        test: function(){ return typeof NET !== "undefined" && devsBy("host").some(function(h){
          if(!h.cfg || !h.cfg.ip || !h.cfg.gw) return false;
          var r = null;
          try{ r = pingRun(h, h.cfg.gw); }catch(e){ return false; }
          return r && !r.ok && r.lines.some(function(l){ return /firewall filter/.test(l.text); }); }); } },
    ],
    try: [
      ["show configuration | display set", "Read a device's filter back as set commands — term order = evaluation order"]
    ],
    cfg: [
      ["set firewall family inet filter GUEST-BLOCK term t1 from source-address 10.0.20.0/24", "Match packets from the guest subnet..."],
      ["set firewall family inet filter GUEST-BLOCK term t1 then discard", "...and drop them silently (reject would send 'administratively prohibited' back)"],
      ["set firewall family inet filter GUEST-BLOCK term allow-rest then accept", "CRITICAL: without this, the implicit discard-all at the end eats EVERYTHING else too"],
      ["set interfaces irb unit 20 family inet filter input GUEST-BLOCK", "Apply it inbound on the guest gateway — filters do nothing until applied"]
    ],
    nums: [
      ["top-down, first match", "Term evaluation order for filters AND policies — order is everything"],
      ["implicit discard", "What awaits unmatched packets at the end of every filter — forget allow-rest and lock yourself out"],
      ["reject vs discard", "reject answers 'prohibited'; discard says nothing — the sender just times out"],
      ["import / export", "Policy direction: what routes come INTO your table / what you advertise OUT"],
      ["BGP default export", "Advertise BGP-learned (and locally originated BGP) routes — NOT your statics, NOT your OSPF, unless policy says so"],
      ["OSPF default", "Internal routes flood via LSAs regardless; export policy is for injecting OUTSIDE routes (statics) into OSPF"]
    ],
    real: [
      "Golden rule on real gear: NEVER apply a new filter to the interface your own ssh rides on without commit confirmed. The implicit discard has eaten many engineers.",
      "Real filters also count hits per term (show firewall) — the fastest way to prove which term is matching.",
    ],
    verify: [
      ["show configuration | display set", "Read the filter back as set commands — order of terms is order of evaluation"],
      ["ping through it, both actions", "discard = timeout; reject = 'Communication administratively prohibited'. The lab's ping tells you WHICH filter on WHICH box ate it"],
      ["show route (policy side)", "On real gear: is the route even in the table? Import policy runs before the table, export after best-path"]
    ],
    breaks: [
      "No accept-the-rest term — the implicit discard swallows all traffic including your own ssh. The classic self-lockout.",
      "Filter defined but never applied to an interface — a filter in config doing nothing is invisible until you check the interface stanza.",
      "Terms in the wrong order — an accept-all term FIRST means your careful block term below it never runs.",
      "Confusing the two tools — 'block that subnet' is a filter job; 'stop advertising that route to the peer' is policy. Packets vs routes.",
      "Expecting BGP to advertise your static default by itself — the default export policy doesn't; that needs an export policy on real gear."
    ],
    answer: "A firewall filter is access control for single packets. Its terms are checked top-down, and each has match conditions and an action: accept, reject or discard. You apply the filter to an interface. Anything no term matches is discarded, which is why every filter needs a final accept term for the rest. Routing policy uses the same term structure but operates on routes, as import or export on a protocol: import decides what enters the routing table, export what gets advertised. The distinction the exam wants is exactly that — filters act on packets crossing an interface, policy acts on routes crossing a protocol boundary.",
    quiz: [
      { q: "Your filter blocks the guest subnet — and suddenly NOBODY can reach the gateway, including staff. Why?",
        opts: ["The guest subnet was too big", "No accept term for other traffic — the implicit discard-all ate everything unmatched", "The filter needs a commit"],
        right: 1,
        why: "Every filter ends with an invisible discard-everything. Your one term matched guests; staff matched nothing, fell through, and got discarded. Always finish with a then accept term for the rest." },
      { q: "Ping dies with 'Communication administratively prohibited'. Which filter action did it hit?",
        opts: ["discard", "reject", "accept"],
        right: 1,
        why: "reject drops the packet AND answers with an ICMP prohibited message — polite but chatty. discard says nothing at all; the sender just times out. Exam loves this pair." },
      { q: "You want to stop advertising a route to your BGP peer. Which tool?",
        opts: ["A firewall filter on the peering interface", "An export routing policy on the BGP session", "Delete the interface"],
        right: 1,
        why: "Routes are policy's territory. A filter would clumsily block packets; an export policy surgically removes the route from what you tell the peer, while traffic keeps flowing." },
    ],
  },
  {
    id: "subnetting",
    title: "IP Subnetting — the drill",
    tag: "JNCIA \u00b7 fundamentals",
    ready: true,
    conceptual: true,
    drill: "subnet",
    problem: {
      text: ["Every exam form has subnetting questions, and every real ticket starts with 'is this address even in that subnet?'.", "You've been USING the answers all along — every /24 LAN, /30 handoff and /31 point-to-point in this lab. Now make the math automatic: any address/prefix \u2192 network, broadcast, usable count, in under 30 seconds, in your head."],
      svg: "subnet-problem"
    },
    how: {
      text: ["The prefix splits an address into street name (network bits) and house numbers (host bits). Everything follows from where that split falls.", "The fast method is the MAGIC NUMBER. Find the interesting octet — the one where the mask isn't 0 or 255 — and compute 256 minus its mask value. Subnets step by that size. A /26 means mask .192, magic number 256\u2212192 = 64: networks sit at .0, .64, .128, .192.", "Snap your address DOWN to the nearest step: that's the network. Add the step size minus one: that's the broadcast. Everything strictly between them is usable, and the count is 2^(host bits) \u2212 2.", "Worked once, slowly: 192.168.10.130/26 \u2192 magic 64 \u2192 130 snaps down to 128 \u2192 network .128, broadcast .128+63 = .191, usable .129\u2013.190, count 62. That's the whole method — the drill below makes it reflex.", "Two exam specials to memorize as exceptions: /31 point-to-point keeps BOTH addresses usable — no network, no broadcast (RFC 3021) — and /32 is a single host."]
    },
    nums: [
      ["/24 = 254 hosts", "The everyday LAN — 256 minus network and broadcast"],
      ["/26 = 62 \u00b7 /27 = 30 \u00b7 /28 = 14", "The magic-number trio the exam recycles endlessly (sizes 64, 32, 16)"],
      ["/30 = 2 hosts", "Classic point-to-point — 4 addresses, 2 usable"],
      ["/31 = 2 hosts, 0 waste", "Modern point-to-point, RFC 3021 — no network or broadcast address at all"],
      ["magic number", "256 \u2212 interesting mask octet = subnet step size"],
      ["2^(32\u2212prefix) \u2212 2", "Usable hosts (except /31 and /32)"]
    ],
    verify: [
      ["the drill below", "Generate questions until the streak stops feeling like effort — that's the exam threshold"],
      ["your own lab", "Every address you've typed here lives in a subnet — check a /30 handoff or an irb /24 against your mental math"]
    ],
    breaks: [
      "Off-by-one on the broadcast — the block ENDS at next-network-minus-one, not at next-network.",
      "Forgetting to subtract 2 for network and broadcast when counting hosts — except on /31.",
      "Doing binary longhand under time pressure — the magic number method is the speed tool; save binary for checking.",
      "Reading the wrong octet — a /22's interesting octet is the THIRD, not the fourth. Prefix 17\u201324 lives in octet three."
    ],
    answer: "Given an address and prefix I find the interesting octet, compute the magic number as 256 minus the mask value there, and snap the address down to the nearest multiple — that's the network. Add the block size minus one for the broadcast, everything between is usable, and the count is two to the power of the host bits minus two. The exceptions worth naming: /31 point-to-point links use both addresses with no broadcast at all, and /32 is a single host route.",
    quiz: [
      { q: "192.168.10.130/26 — which subnet is this address in?",
        opts: ["192.168.10.0/26", "192.168.10.128/26", "192.168.10.192/26"],
        right: 1,
        why: "Magic number: 256\u2212192 = 64, so blocks start at .0, .64, .128, .192. 130 falls in the .128 block: network .128, broadcast .191, usable .129\u2013.190." },
      { q: "A colleague wants 40 hosts per subnet with minimum waste. Which prefix?",
        opts: ["/27 (30 hosts)", "/26 (62 hosts)", "/25 (126 hosts)"],
        right: 1,
        why: "/27 gives 30 — too small. /26 gives 62 — the smallest block that fits 40. Right-sizing subnets is a standing exam pattern." },
      { q: "Why do modern point-to-point links use /31 instead of /30?",
        opts: ["It's faster", "Zero waste — both addresses usable, no network/broadcast (RFC 3021)", "Old routers can't do /30"],
        right: 1,
        why: "A /30 burns half its addresses on network and broadcast. RFC 3021 declared point-to-point links don't need either, so /31 fits two routers in two addresses. You've seen it in the DIA guide's numbers." },
    ],
  },
  {
    id: "osi",
    title: "OSI & TCP/IP — where everything lives",
    tag: "JNCIA \u00b7 fundamentals",
    ready: true,
    conceptual: true,
    problem: {
      text: ["The exam's opening act — and secretly the index of this whole lab, because every feature you've used lives on a layer.", "Naming the layer compresses a whole diagnosis into one sentence: 'that's an L2 problem' instantly rules out routing, NAT and DNS. The model is a filing cabinet; the exam checks the drawers."],
      svg: "osi-problem"
    },
    how: {
      text: ["Seven layers on paper; the working set is 1\u20134, and you've already touched all of them in this lab.", "Layer 1, physical — bits on a wire. Cables, optics, and the gremlin's climbing CRC errors. Layer 2, data link — FRAMES delivered by MAC address. Switching, VLANs, LACP, RSTP. One VLAN = one broadcast domain; that wall is why DHCP can't cross VLANs.", "Layer 3, network — PACKETS delivered by IP. Routing, OSPF, subnetting, ping's ICMP. Layer 4, transport — ports and delivery style: TCP builds connections (BGP rides TCP 179), UDP fires and forgets (DHCP on 67/68). Layers 5\u20137 blur into 'the application': ssh, DNS.", "Each layer gift-wraps the one above on the way down: data \u2192 segment \u2192 packet \u2192 frame \u2192 bits. Those PDU names are exam currency. And the diagnostic habit that makes this practical: climb ONE layer at a time — link light (L1), then ARP/VLAN (L2), then routing (L3), then the service (L4+)."]
    },
    nums: [
      ["L1 bits", "Cables and optics — a dying cable's CRC errors live here"],
      ["L2 frames \u00b7 MAC", "Switching, VLANs, LACP, RSTP — one broadcast domain per VLAN"],
      ["L3 packets \u00b7 IP", "Routing, OSPF, BGP path logic, ICMP ping"],
      ["L4 segments \u00b7 ports", "TCP (connections, BGP:179) vs UDP (fire-and-forget, DHCP:67/68)"],
      ["PDU chain", "data \u2192 segment \u2192 packet \u2192 frame \u2192 bits — each layer wraps the last"],
      ["switch vs router", "Switch = L2 device (frames/MACs); router = L3 (packets/IPs) — the exam's favorite one-liner"]
    ],
    verify: [
      ["your own tickets", "Practice the sentence: 'ping fails but ARP resolves' \u2192 which layer? 'link light off' \u2192 which layer?"],
      ["this lab's tabs", "Sort the protocol guides by layer from memory — LACP, VLAN, RSTP are L2; DIA, OSPF, BGP, DHCP are L3/L4 stories"]
    ],
    breaks: [
      "Calling everything 'the network is down' — layerless diagnosis is why tickets bounce between teams.",
      "Mixing up MAC (L2, local, flat) and IP (L3, routed, hierarchical) — frames are delivered by MAC inside a subnet, packets by IP between them.",
      "Forgetting a VLAN is a broadcast domain — 'why doesn't DHCP cross VLANs' is an L2-boundary question you've already answered in the DHCP guide.",
      "Placing BGP at layer 3 — the protocol MANAGES L3 routes but SPEAKS over TCP at layer 4. Exam trap."
    ],
    answer: "OSI is the shared map. Layer 1 carries physical bits. Layer 2 carries frames and MAC addresses; switches, VLANs and spanning tree live there. Layer 3 carries IP packets and routing. Layer 4 is TCP or UDP transport. Each layer encapsulates (wraps) the one above it: data, segment, packet, frame, bits. Its real use is diagnosis. A link light is L1. ARP and VLANs are L2. A routing problem is L3. A refused connection is L4 or higher. Name the layer, and you have named the team and the tool that fix it.",
    quiz: [
      { q: "Hosts in the same VLAN can't ping each other, but both have link lights and correct IPs. Highest layer proven working?",
        opts: ["Layer 3 — IP is configured", "Layer 1 — the cables carry bits; everything above is suspect", "Layer 4"],
        right: 1,
        why: "A link light proves physical only. Configured IPs prove nothing about delivery. Next suspect up the stack is L2 — same VLAN really? MAC learning? A filter? Climb one layer at a time." },
      { q: "BGP operates at which layer?",
        opts: ["Layer 3 — it's a routing protocol", "It manages L3 routes but runs over TCP at layer 4", "Layer 2"],
        right: 1,
        why: "The classic trap. BGP's PAYLOAD is layer-3 routing information, but the protocol itself is a TCP application on port 179 — which is exactly why 'no TCP reachability, no BGP session' was the rule in the BGP guide." },
      { q: "One broadcast domain equals...",
        opts: ["One switch", "One VLAN", "One cable"],
        right: 1,
        why: "A switch can host many broadcast domains (one per VLAN), and one VLAN can span many switches over trunks. The VLAN is the wall a broadcast cannot cross — routers (or irb interfaces) are the doors." },
    ],
  },
  {
    id: "maintenance",
    title: "System Maintenance — users, rescue & the file system",
    tag: "JNCIA \u00b7 maintenance",
    ready: true,
    noTopology: true,
    problem: {
      text: ["The unglamorous exam domain that saves real careers: who can log in, what happens when a config change goes wrong at a remote site, and why upgrades fail on full disks.", "Junos has an answer for each — login classes for access, the rescue config as your known-good parachute, and a file system you can actually inspect and clean. None of it is hard; all of it is asked."],
      svg: "maint-problem"
    },
    how: {
      text: ["ACCESS: every account gets a login CLASS bundling its permissions. Four built-ins to memorize: super-user (everything), operator (reset things, no config), read-only (look, don't touch), unauthorized (nothing). Root is special — set its password with root-authentication, and note root logs into the SHELL first, then starts cli.", "THE PARACHUTE: request system configuration rescue save snapshots your current active config as the rescue config. Weeks later, when a bad change strands a remote box, rollback rescue loads that snapshot into the candidate — commit, and you're back to known-good. Pair it with commit confirmed (scenario 11) for remote changes: belt AND suspenders.", "THE FILE SYSTEM: configs live in /config — the active one plus rollbacks as juniper.conf.N.gz, and rescue.conf.gz if you made one. /var/tmp collects install bundles and junk. Before ANY software upgrade: request system storage cleanup — a full /var is the classic upgrade killer, and the exam knows it."]
    },
    prereqs: [
      { desc: "An admin account committed with a login class (system login user ...)",
        test: function(){ return typeof devsBy === "function" && devsBy("switch").concat(devsBy("router")).some(function(d){
          var u = cfgGet(d.config, ["system", "login", "user"]) || {};
          return Object.keys(u).some(function(name){ return u[name] && u[name].class; }); }); } },
      { desc: "Root password set (system root-authentication)",
        test: function(){ return devsBy("switch").concat(devsBy("router")).some(function(d){
          return !!cfgGet(d.config, ["system", "root-authentication"]); }); } },
      { desc: "A rescue configuration saved (request system configuration rescue save)",
        test: function(){ return devsBy("switch").concat(devsBy("router")).some(function(d){ return !!d.rescueConfig; }); } },
      { desc: "Prove the parachute: make a bad change, commit, rollback rescue, commit — back to known-good",
        test: function(){ return devsBy("switch").concat(devsBy("router")).some(function(d){
          return d.rescueConfig && JSON.stringify(committedTree(d)) === JSON.stringify(d.rescueConfig) && (d.cfgHistory || []).length >= 2; }); } },
    ],
    try: [
      ["file list", "Walk the file system — active config, rollbacks, rescue, /var/tmp junk"],
      ["request system configuration rescue save", "Save the parachute (do this on a device you've configured)"],
      ["request system storage cleanup", "The pre-upgrade ritual — watch what it removes"]
    ],
    cfg: [
      ["set system login user kaatje class super-user", "An admin account — class decides ALL its permissions"],
      ["set system login user kaatje authentication plain-text-password Nets4Days!", "Junos stores it hashed, never plaintext"],
      ["set system root-authentication plain-text-password RootPw9!", "Root's password — commit refuses on a factory box until this is set"],
      ["commit", "Then save the parachute: run request system configuration rescue save"]
    ],
    nums: [
      ["super-user / operator / read-only / unauthorized", "The four built-in login classes, in descending power — memorize the order"],
      ["rollback 0\u201349", "0 = discard candidate edits, 1\u201349 = previous commits, rescue = your saved snapshot"],
      ["/config", "Where juniper.conf.gz and the rollback files live"],
      ["/var/tmp", "Where old bundles pile up — storage cleanup's hunting ground"],
      ["shell \u2192 cli", "Root lands in the shell (%) and must type cli — a classic exam question"]
    ],
    els: [
      ["(identical on legacy and current code)", "System maintenance predates the ELS split entirely"]
    ],
    real: [
      "Your EX4300 refuses its very first commit until root-authentication is set — factory behavior the lab's fresh boxes mirror.",
      "Do the rescue-save on the real bench switch too: one bad VLAN commit at OOST1 and rollback rescue is a two-command fix instead of a site visit.",
      "Real upgrades: storage cleanup FIRST, then request system software add — and never over a wobbly power feed."
    ],
    verify: [
      ["show system commit + file list", "History and files — see your commits become juniper.conf.N.gz"],
      ["rollback rescue, then show | compare", "Preview exactly what restoring the parachute would change BEFORE committing it"],
      ["log in as the new user (ssh)", "Classes are only real when tested — read-only should fail at configure"]
    ],
    breaks: [
      "No rescue config saved — rollback rescue has nothing to load. The parachute must be packed BEFORE the jump.",
      "Wrong class handed out — an operator can bounce interfaces but a careless super-user can delete the config. Least privilege.",
      "Upgrading onto a full /var — the install dies halfway. Cleanup first, always.",
      "Confusing rollback 1 (previous commit) with rollback rescue (your chosen known-good) — history moves, the rescue doesn't.",
      "Setting root-authentication but forgetting commit confirmed on remote changes — rescue saves the config, confirmed saves the SESSION."
    ],
    answer: "Junos maintenance is three habits. Access control through login classes — super-user, operator, read-only, unauthorized — so every account has exactly the power it needs, with root set through root-authentication. A rescue configuration saved with request system configuration rescue save, so any box can return to known-good with rollback rescue plus a commit. And file-system hygiene: configs and rollbacks live in /config, junk accumulates in /var/tmp, and request system storage cleanup runs before every upgrade because a full /var is the standard upgrade failure.",
    quiz: [
      { q: "A remote site's switch got a bad config change three weeks of commits ago. Fastest safe recovery?",
        opts: ["rollback 1 and hope", "rollback rescue, review show | compare, commit", "Factory reset"],
        right: 1,
        why: "rollback 1 only steps back ONE commit — the damage is 20 commits deep. The rescue config is the snapshot YOU chose as known-good; load it, preview the diff, commit. That's exactly what it exists for." },
      { q: "An account that may restart daemons and clear sessions but never change configuration gets class...",
        opts: ["super-user", "operator", "read-only"],
        right: 1,
        why: "operator = operational actions without configuration rights. read-only can't act at all; super-user can do everything. The four built-ins in descending power: super-user, operator, read-only, unauthorized." },
      { q: "A Junos software upgrade fails midway with a storage error. What was skipped?",
        opts: ["A reboot", "request system storage cleanup before starting", "Setting the root password"],
        right: 1,
        why: "The install bundle needs room in /var, and old bundles plus unrotated logs eat it. Cleanup before upgrade is the ritual — the exam and every field engineer agree on this one." },
      { q: "You log in as root on a fresh EX and see a % prompt instead of >. What now?",
        opts: ["The switch is broken", "Type cli — root lands in the shell first", "Reboot"],
        right: 1,
        why: "Root logs into the underlying shell (%). Typing cli starts the Junos CLI (>). Everyone hits this once on real hardware; the exam makes sure you hit it on paper first." },
    ],
  },
  {
    id: "pipes",
    title: "Reading Output — the pipe",
    tag: "JNCIA · user interfaces",
    ready: true,
    noTopology: true,
    problem: {
      text: ["show interfaces extensive on a 48-port switch is about two thousand lines. The number you need is one of them. Scrolling is not a diagnostic technique.",
             "Junos answers this with a filter you bolt onto the end of any command: a vertical bar, then what you want done to the output. It is the difference between reading a switch and staring at one.",
             "The exam tests this as \"filtering output\" under User Interfaces. The job tests it every single day, because nobody reads a real box without it."],
      svg: "pipes-problem"
    },
    how: {
      text: ["THE SHAPE: <command> | <filter> [argument]. The command runs exactly as it always would; the filter only changes what reaches your screen. Nothing on the device is altered, so a filter is always safe to try.",
             "THE SIX YOU WILL LIVE ON: match <pattern> keeps only lines that match. except <pattern> throws those lines away. find <pattern> skips everything until the first match and then shows the rest, which is how you jump into the middle of a long config. count replaces the output with the number of lines. no-more turns off paging so nothing waits for a keypress. last <n> shows the final n lines, where the newest log entries live.",
             "THE PATTERN IS A REGULAR EXPRESSION, not a wildcard. ge-0/0/1 also matches ge-0/0/10 through ge-0/0/19, because it is a substring match. It is CASE SENSITIVE, so | match Error and | match error are different questions. Quote anything containing a space or an operator.",
             "FILTERS CHAIN, left to right. show log messages | match commit | count answers \"how many commits appear in the log\" in one line: the match narrows, then the count tallies what survived. Each stage only ever sees what the stage before it passed on.",
             "TWO ARE ABOUT CONFIGURATION, not text. show configuration | display set re-renders the config as the set commands that would recreate it, which is what you paste into a new box. show configuration | compare rollback <n> diffs what is running now against an earlier commit. In configuration mode the same two hang off bare show.",
             "AND ONE WRITES A FILE: | save <filename> puts the output in a file instead of on your screen and prints only a receipt. file show <filename> reads it back. That is how you capture a before-and-after around a risky change."]
    },
    prereqs: [
      { desc: "A switch or router with a console open",
        test: function(){ return typeof devsBy === "function" &&
          devsBy("switch").concat(devsBy("router")).some(function(d){ return d.powered !== false; }); } },
      { desc: "Something committed, so there is configuration worth filtering",
        test: function(){ return devsBy("switch").concat(devsBy("router")).some(function(d){
          return !cfgIsEmpty(d.config); }); } },
      { desc: "A file captured with | save (try: show interfaces terse | save before.txt)",
        test: function(){ return devsBy("switch").concat(devsBy("router")).some(function(d){
          return d.files && Object.keys(d.files).length > 0; }); } },
    ],
    try: [
      ["show interfaces terse | count", "How many interfaces this box has, as one number instead of a screenful"],
      ["show interfaces terse | match irb", "Only the routed interfaces — the substring match does the work"],
      ["show interfaces terse | except down", "The inverse: hide the boring lines and see what is actually up"],
      ["show configuration | display set", "The whole config as paste-able set commands"],
      ["show configuration | display set | match vlan", "Filters chain: re-render as set commands, then keep only the VLAN ones"]
    ],
    cfg: [
      ["show interfaces terse | save before.txt", "Capture the state BEFORE you touch anything — prints a receipt, not the output"],
      ["file show before.txt", "Read the capture back"],
      ["show log messages | last 5", "The newest log lines, which is almost always the interesting end"],
      ["show log messages | match commit | count", "How many commits this box has logged"],
      ["show interfaces extensive | match errors", "The error counters from every port in one sweep — physical-fault hunting in one command"]
    ],
    nums: [
      ["| match <pattern>", "Keep matching lines. Regular expression, case sensitive, substring by default"],
      ["| except <pattern>", "Drop matching lines — the inverse of match"],
      ["| find <pattern>", "Skip to the first match, then show everything after it"],
      ["| count", "Replace the output with \"Count: N lines\""],
      ["| last <n>", "The final n lines. No number means ten"],
      ["| no-more", "Show it all at once instead of a screen at a time"],
      ["| display set", "Configuration only: re-render as set commands"],
      ["| save <file>", "Write the output to a file; file show reads it back"]
    ],
    els: [
      ["(the pipe is the same on every Junos device)", "EX, QFX, MX, SRX, old code and new — filters are part of the CLI, not the platform"]
    ],
    real: [
      "Build the habit of capturing before you change: show configuration | save before.txt, make the change, then compare. On a real box this is what saves you at 3 AM.",
      "show interfaces extensive | match errors is the single most useful physical-layer sweep there is. Any non-zero error counter on an up link is a cable or optic, not a config.",
      "| display set is how a golden configuration travels. Export from the box you trust, paste into the box you are building, commit.",
      "Remember the case sensitivity when you hunt logs. Junos writes severities in capitals, so | match error can miss the very line you want."
    ],
    verify: [
      ["show interfaces terse | count", "A line count proves the filter ran against the whole output, not a page of it"],
      ["show configuration | display set | count", "Compare against show configuration | count — different renderings, different line counts, same configuration"],
      ["show log messages | last 1", "The newest event. If your change did something, it is on this line"]
    ],
    breaks: [
      "Treating the pattern as a wildcard: | match ge-0/0/1 matches ge-0/0/1 AND ge-0/0/10 to ge-0/0/19, because it is a substring regular expression.",
      "Case: | match Interface and | match interface are different searches, and neither warns you.",
      "Forgetting quotes around a pattern with a space, which makes the second word look like another filter.",
      "Reaching for | display set on operational output — it only has meaning over configuration.",
      "Piping a clear or request command and expecting the filter to make it safe. The command still runs; the filter only tidies what it printed."
    ],
    answer: "Junos filters the output of any command with a vertical bar followed by a filter. match keeps matching lines, except drops them, find skips forward to the first match, count replaces the output with a line count, no-more disables paging, and last n shows the tail. The pattern is a case-sensitive regular expression matched as a substring, so ge-0/0/1 also matches ge-0/0/10. Filters chain left to right, each seeing only what the one before it passed on. Two filters act on configuration rather than text: display set re-renders the configuration as the set commands that recreate it, and compare rollback n diffs the running configuration against an earlier commit. save writes the output to a file, which file show reads back. Filters never change the device, so they are always safe to try.",
    quiz: [
      { q: "show interfaces terse | match ge-0/0/2 on a 48-port switch returns eleven lines. Why more than one?",
        opts: ["The command is broken", "The pattern is a substring regex, so it also matches ge-0/0/20 to ge-0/0/29", "Eleven ports share a VLAN"],
        right: 1,
        why: "Nothing anchors the pattern to the end of the name, so ge-0/0/2 is found inside ge-0/0/20, ge-0/0/21 and the rest. Add a trailing space or use the full interface name when you want exactly one port." },
      { q: "You want to know how many lines of your configuration mention vlan. Which command?",
        opts: ["show configuration | count vlan", "show configuration | match vlan | count", "show configuration vlan | count"],
        right: 1,
        why: "count takes no argument — it only tallies what reaches it. So you narrow first with match and then count what survived. That left-to-right chaining is the whole idea behind the pipe." },
      { q: "show log messages | match error returns nothing, yet the log clearly has problems in it. Most likely reason?",
        opts: ["The log is empty", "match is case sensitive and the log says Error or ERROR", "Filters do not work on logs"],
        right: 1,
        why: "There is no case-insensitive option on the Junos pipe. Junos writes many severities in capitals, so this is a real and very common trap. Match on a fragment whose case you are sure of, or try both." },
      { q: "What does show configuration | display set give you that show configuration does not?",
        opts: ["A shorter configuration", "The same configuration as set commands you can paste into another box", "Only the changed statements"],
        right: 1,
        why: "It is the same configuration in a different rendering. The curly-brace view is for reading; the set view is for rebuilding, which is how a golden config gets copied onto a new switch." },
    ],
  },
  {
    id: "health",
    title: "Reading the Box — health, state and the ping you can trust",
    tag: "JNCIA · operational monitoring and maintenance",
    ready: true,
    noTopology: true,
    problem: {
      text: ["A box is misbehaving and nobody can tell you how. The ticket says \"the network is slow\". You have one console and no idea which of forty things is wrong.",
             "Junos answers this with a fixed set of questions you ask in a fixed order, each one narrowing the search: is the hardware healthy, is the control plane healthy, is the interface up, is the path there, is the path back. Guessing is what you do instead of knowing this order.",
             "Operational Monitoring and Maintenance is a whole exam domain, and it is the one that matches the job most closely: on a real network you spend far more hours reading boxes than configuring them."],
      svg: "health-problem"
    },
    how: {
      text: ["START WITH THE BOX, NOT THE NETWORK. show chassis alarms and show system alarms are two different questions. Chassis alarms are hardware: a dead fan, a hot chassis, a failed power supply. System alarms are software and housekeeping: no rescue configuration, no root password. A hardware alarm explains symptoms that no amount of configuration will fix, so you look there first.",
             "THEN THE CONTROL PLANE. show chassis routing-engine is the Routing Engine's own vital signs: memory, CPU, temperature, uptime and, most usefully, the last reboot reason. A box that says it rebooted for a reason you did not choose has just explained your outage. show system storage matters for the same reason: a full /var is the classic cause of a failed upgrade and of a box that stops logging.",
             "THEN THE INTERFACES. show interfaces terse is the one-screen answer to what is up. show interfaces descriptions is the one you reach for in a rack you did not build, because it prints only the ports somebody bothered to label. show interfaces statistics and show interfaces extensive carry the error counters, and monitor interface traffic watches the packet counts move.",
             "THEN THE ROUTES. show route is the full table; show route terse is one line per route with the protocol and the preference side by side, which is how you see WHY one route won. show route summary counts routes per protocol, which is how you notice that OSPF is contributing nothing. show route <destination> performs the actual longest-match lookup for one address.",
             "THEN THE PATH, WITH A PING YOU CONTROL. A bare ping on a real box runs until you stop it, which is why every real ping carries options. count n sends exactly n and stops. rapid fires them back to back and prints one character each, so a handful of dropped packets is visible as a gap. source lets you choose which of the device's own addresses to send from, which is how you test a return path that depends on it. size with do-not-fragment is the MTU test: the packet is refused rather than quietly fragmented, so you find the narrow link instead of living with it.",
             "AND READ THE CONFIGURATION WITHOUT ENTERING IT. show configuration prints the active configuration; add a path and it prints only that branch, so show configuration interfaces ge-0/0/1 answers one question instead of a thousand. This reads the ACTIVE configuration — if you only typed set, there is nothing here to see yet.",
             "CLEAR BEFORE YOU REPRODUCE. clear interfaces statistics, clear arp and clear log messages all do the same favour: they empty a counter or a buffer so that whatever appears next belongs to the thing you are about to do. Reading a log that already has a thousand lines in it is how a fault hides."]
    },
    prereqs: [
      { desc: "A powered switch or router with a console open",
        test: function(){ return typeof devsBy === "function" &&
          devsBy("switch").concat(devsBy("router")).some(function(d){ return d.powered !== false; }); } },
      { desc: "Something committed, so there is state worth reading",
        test: function(){ return devsBy("switch").concat(devsBy("router")).some(function(d){
          return !cfgIsEmpty(d.config); }); } },
      { desc: "A described interface (set interfaces ge-0/0/1 description \"uplink to core\")",
        test: function(){ return devsBy("switch").concat(devsBy("router")).some(function(d){
          var pc = (d.d && d.d.portCfg) || {};
          return Object.keys(pc).some(function(p){ return !!pc[p].desc; }); } ); } },
      { desc: "A rescue configuration saved, which clears one system alarm",
        test: function(){ return devsBy("switch").concat(devsBy("router")).some(function(d){
          return !!d.rescueConfig; }); } },
    ],
    try: [
      ["show system alarms", "Software and housekeeping alarms — a fresh box always has at least one"],
      ["show chassis alarms", "The other question: hardware. Fans, power, temperature"],
      ["show chassis routing-engine", "The control plane's vital signs, including the last reboot reason"],
      ["show system storage", "Disk per filesystem. Look at /var before you ever install software"],
      ["show system users", "Who is logged in right now — not who has an account"],
      ["show interfaces descriptions", "Only the ports somebody labelled, which is the fastest way to read a rack"],
      ["show route terse", "One line per route, with the protocol letter and the preference that decided it"],
      ["show route summary", "How many routes each protocol contributed. A zero here is a diagnosis"]
    ],
    cfg: [
      ["show configuration interfaces", "The interfaces branch of the ACTIVE configuration, without entering configuration mode"],
      ["clear log messages", "Empty the log, THEN reproduce the fault, so what is left is only the fault"],
      ["clear interfaces statistics", "Zero the counters so the next reading is yours and not last week's"],
      ["clear arp", "Force a fresh ARP for every next hop"],
      ["monitor interface traffic", "Watch the packet counters. On a real box this repaints every second until you press q"],
      ["request system configuration rescue save", "Snapshot the known-good config — and watch one system alarm disappear"]
    ],
    nums: [
      ["show system alarms", "Software: rescue config missing, root password unset, licence problems"],
      ["show chassis alarms", "Hardware: fans, power supplies, temperature"],
      ["show chassis routing-engine", "RE memory, CPU, temperature, uptime, last reboot reason"],
      ["show route terse", "A = active, P = protocol letter, Prf = preference. Lower preference wins"],
      ["Direct 0 · Static 5 · OSPF 10 · BGP 170", "The default preferences, which is the whole of route selection on one line"],
      ["ping <ip> count <n>", "Exactly n probes. Without it a real box pings until you stop it"],
      ["ping <ip> rapid", "Back-to-back probes, one character each: ! is a reply, . is a timeout"],
      ["ping <ip> source <ip>", "Choose which of this device's own addresses to send from"],
      ["ping <ip> size <n> do-not-fragment", "The MTU test: refused rather than fragmented"],
      ["monitor interface traffic", "Packet counters per interface, refreshing on a real box until q"]
    ],
    els: [
      ["(every command here is platform-independent)", "EX, QFX, MX, SRX: monitoring is part of Junos, not of the hardware"],
      ["show ethernet-switching interface", "Switches only — a router has no switching table to describe"],
      ["show chassis routing-engine on a Virtual Chassis", "Reports the master RE. Add the member number on real multi-member stacks"]
    ],
    real: [
      "The order matters more than the commands. Hardware, then control plane, then interface, then route, then path. Skipping to the path is how you spend an hour on a routing problem that was a dead fan.",
      "ping count 100 rapid is the real loss test. Two probes can both get lucky; a hundred cannot, and the gaps in the output show you exactly where the loss sits.",
      "Always ping with source when the return path is the thing you doubt. The far side may have a route back to one of your addresses and not the other, and a default-source ping will never tell you.",
      "show configuration <path> is the command that keeps you out of configuration mode on a production box. If you never entered it, you can never accidentally commit.",
      "Clear the counters and the log before you reproduce anything. A clean baseline is worth more than any amount of staring at accumulated noise."
    ],
    verify: [
      ["show system alarms", "After a rescue save, the no-rescue-configuration alarm is gone. State you changed, visible"],
      ["show route terse", "Every route with its preference. If the wrong one is active, the Prf column says why"],
      ["show interfaces descriptions", "Proves the description committed, and reads like a patch panel"],
      ["show system storage", "Run it before and after request system storage cleanup and watch /var drop"]
    ],
    breaks: [
      "Confusing show system alarms with show chassis alarms. They answer different questions, and the hardware one comes first.",
      "Trusting a two-packet ping. The lab default and the muscle-memory default are both too small to see intermittent loss — use count.",
      "Expecting show configuration to show what you just typed. It reads the ACTIVE configuration; an uncommitted set lives only in the candidate, where show | compare finds it.",
      "Reading error counters you never cleared, then blaming a change you made five minutes ago for errors from last Tuesday.",
      "Using size without do-not-fragment to hunt an MTU problem. Without DF the packet is simply fragmented and the ping succeeds, which tells you nothing.",
      "Giving ping a source address the device does not own. A real box refuses it outright, and so does this lab: the source must be one of its own interfaces."
    ],
    answer: "Junos monitoring follows a fixed order: hardware, control plane, interface, route, path. show chassis alarms is hardware and show system alarms is software housekeeping, and they are different questions. show chassis routing-engine gives the Routing Engine's memory, CPU, temperature, uptime and last reboot reason; show system storage warns you about a full /var before an upgrade does. show interfaces terse is what is up, show interfaces descriptions is only the labelled ports, and monitor interface traffic watches the counters move. show route terse puts each route's protocol and preference side by side, which is how route selection becomes visible: Direct 0, Static 5, OSPF 10, BGP 170, lowest wins. show route summary counts routes per protocol. A real ping takes options because a bare one never stops: count n bounds it, rapid makes loss visible as gaps, source chooses which of the device's own addresses to send from, and size with do-not-fragment is the MTU test because the packet is refused rather than silently fragmented. show configuration with a path reads one branch of the active configuration without entering configuration mode. Clear counters, ARP and the log before you reproduce a fault, so that what appears next belongs to the fault.",
    quiz: [
      { q: "A switch is dropping traffic intermittently. Which command do you run first?",
        opts: ["ping through it", "show chassis alarms", "show route terse"],
        right: 1,
        why: "Hardware first. A failed fan or a hot chassis produces symptoms that look exactly like a configuration problem, and no amount of config work will fix one. Ruling the hardware out costs a single command." },
      { q: "You run ping 10.0.0.9 and get two replies. Can you conclude the path is healthy?",
        opts: ["Yes, both replies came back", "No — two probes is far too small a sample for intermittent loss, use count", "Only if you also run traceroute"],
        right: 1,
        why: "Intermittent loss is exactly the kind that two lucky packets miss. ping 10.0.0.9 count 100 rapid gives you a hundred probes and prints one character each, so the gaps show you where the loss actually is." },
      { q: "show configuration interfaces ge-0/0/1 prints nothing, but you definitely typed the set command. Why?",
        opts: ["The interface does not exist", "The statement is still only in the candidate — show configuration reads the ACTIVE configuration", "You need to be in configuration mode"],
        right: 1,
        why: "Junos keeps a candidate and an active configuration, and show configuration only ever reads the active one. Your statement is sitting in the candidate, where show | compare will find it, until you commit." },
      { q: "Two routes to the same prefix exist, one from OSPF and one static. show route terse shows the static one active. Why?",
        opts: ["Static routes are configured manually, so they always win", "Preference: Static is 5 and OSPF is 10, and the lower preference wins", "OSPF routes are never installed"],
        right: 1,
        why: "Route selection is preference first, and lower is better: Direct 0, Static 5, OSPF 10, BGP 170. The terse view puts the Prf column right beside the protocol letter precisely so you can read that decision rather than guess at it." },
      { q: "You suspect a link somewhere in the path has a small MTU. Which command actually proves it?",
        opts: ["ping with size 1472", "ping with size 1472 and do-not-fragment", "show interfaces extensive"],
        right: 1,
        why: "Without do-not-fragment the oversized packet is simply fragmented and the ping succeeds, hiding the narrow link. With DF set the packet is refused instead, and the refusal names the MTU that stopped it." },
    ],
  },
  {
    id: "cfgedit",
    title: "Editing the Candidate — deactivate, insert, rename, copy",
    tag: "JNCIA · user interfaces",
    ready: true,
    noTopology: true,
    problem: {
      text: ["set and delete are the only two config commands most people ever learn, and they force you into bad habits. Testing whether a statement is the problem means deleting it and hoping you can retype it correctly. Fixing the order of a firewall term means deleting three terms and putting them back.",
             "Junos has commands for exactly these jobs. They are unglamorous, they are on the exam, and they are the difference between editing a configuration and retyping one.",
             "The one that matters most is deactivate: it switches a statement off while leaving the text in place, so you can prove what a statement was doing and put it back with one word."],
      svg: "cfgedit-problem"
    },
    how: {
      text: ["DEACTIVATE / ACTIVATE. deactivate <statement> tags a statement inactive. It stays in the configuration and prints with an inactive: prefix in front of it. Commit skips over it entirely. So the device acts as if the statement were gone, while the text is still there for you to read. activate <statement> takes the tag off. This is the safe way to test a theory: deactivate, commit, see what changes.",
             "An inactive statement is not validated either. A statement that would fail commit — a port pointing at a VLAN that does not exist, say — stops failing once it is deactivated, because commit never looks inside it.",
             "INSERT. Junos reads firewall filter terms and routing-policy terms top to bottom and stops at the first match, so the ORDER of the terms IS the logic. A deny-all term written before your allow term silently breaks everything below it. insert <statement> before <statement> and insert <statement> after <statement> move one term without touching its contents.",
             "RENAME. rename <statement> to <new-name> changes a name in place, keeping the statement's position in the hierarchy and carrying its comment and any inactive tag along with it. Retyping would lose both.",
             "COPY. copy <statement> to <new-name> duplicates a statement and everything under it. This is how you build the second of four nearly-identical policy terms or interface stanzas: copy, then edit the copy.",
             "ALL FOUR EDIT THE CANDIDATE. Nothing here touches the running device until you commit, and show | compare shows you exactly what you did first. A deactivate or activate appears in that diff with a ! in the margin, because the statement itself has not changed — only whether commit will read it."]
    },
    prereqs: [
      { desc: "A switch or router in configuration mode",
        test: function(){ return typeof devsBy === "function" &&
          devsBy("switch").concat(devsBy("router")).some(function(d){ return d.cli && d.cli.mode === "cfg"; }); } },
      { desc: "A firewall filter with two or more terms — something whose order matters",
        test: function(){ return devsBy("switch").concat(devsBy("router")).some(function(d){
          var f = cfgGet(d.candidate, ["firewall", "family", "inet", "filter"]) || {};
          return Object.keys(f).some(function(n){ return Object.keys((f[n] && f[n].term) || {}).length >= 2; }); } ); } },
      { desc: "A deactivated statement in the candidate (try: deactivate <statement>)",
        test: function(){ return devsBy("switch").concat(devsBy("router")).some(function(d){
          var m = typeof inactAll === "function" && inactAll(d.candidate); return !!(m && Object.keys(m).length); }); } },
      { desc: "That deactivation committed — it is a config change like any other",
        test: function(){ return devsBy("switch").concat(devsBy("router")).some(function(d){
          var m = typeof inactAll === "function" && inactAll(committedTree(d));
          return !!(m && Object.keys(m).length); }); } },
    ],
    try: [
      ["show | compare", "Always your first look: what have I actually changed?"],
      ["show configuration | display set", "The active config as set commands — a deactivated statement comes back as a deactivate line"],
      ["status", "Who else is editing this configuration right now, and at which level"]
    ],
    cfg: [
      ["set firewall family inet filter GUEST-IN term deny-all then discard", "A deny-all term, written first by mistake"],
      ["set firewall family inet filter GUEST-IN term allow-dns from protocol udp", "The allow term, written second — so it never gets read"],
      ["set firewall family inet filter GUEST-IN term allow-dns then accept", "Finish the term"],
      ["insert firewall family inet filter GUEST-IN term allow-dns before term deny-all", "Move the allow above the deny — order is the logic"],
      ["copy firewall family inet filter GUEST-IN term allow-dns to term allow-ntp", "Duplicate a whole term, then edit the copy"],
      ["rename firewall family inet filter GUEST-IN term deny-all to term drop-the-rest", "Rename in place, keeping its position, comment and tags"],
      ["deactivate firewall family inet filter GUEST-IN term allow-ntp", "Switch a term off without deleting it"],
      ["show | compare", "The deactivate shows with a ! — the statement is unchanged, only its effect is"],
      ["commit comment \"reordered guest filter\"", "Commit with a note; show system commit reads it back"],
      ["activate firewall family inet filter GUEST-IN term allow-ntp", "And back on again, with one word"]
    ],
    nums: [
      ["deactivate <statement>", "Keep the text, stop the effect. Renders as inactive: in the config"],
      ["activate <statement>", "Remove the inactive tag"],
      ["insert <statement> before|after <statement>", "Reorder terms — the only way without retyping them"],
      ["rename <old> to <new>", "Rename in place; comment and inactive tag travel with it"],
      ["copy <old> to <new>", "Duplicate a statement and its whole subtree"],
      ["commit comment \"<text>\"", "Records WHY in the commit log, where show system commit finds it"],
      ["!", "How show | compare marks an activate or deactivate"],
      ["quit", "A synonym for exit — pops one level, or leaves configuration mode"]
    ],
    els: [
      ["(unchanged by the ELS rewrite)", "These are CLI commands, not switching configuration, so they behave the same on every Junos box"]
    ],
    real: [
      "deactivate is the professional way to test a theory on a live box. Deleting a statement to see what happens means you now have to remember how to type it back, under pressure, while the outage is running.",
      "Use deactivate for anything seasonal or conditional: a maintenance-window filter, a peering session that comes up twice a year. The configuration documents itself and one word turns it on.",
      "insert earns its keep the first time you inherit someone's firewall filter and find the deny term in the wrong place. Reordering by retyping is how you take a small mistake and make it a big one.",
      "Pair commit comment with every non-obvious change. show system commit then reads back as a change log with reasons, which is the closest a switch gets to documentation."
    ],
    verify: [
      ["show | compare", "Before committing — confirm you moved what you meant to move"],
      ["show configuration", "After committing — a deactivated statement is still there, wearing its inactive: tag"],
      ["show system commit", "Your commit comment, next to the rollback number that undoes it"]
    ],
    breaks: [
      "Expecting deactivate to remove the statement from the configuration. It does not, and that is the point — the text stays, the effect stops.",
      "Forgetting the commit. deactivate edits the candidate, exactly like set; the running device does not change until you commit.",
      "Reordering firewall or policy terms by deleting and retyping them, which is where the typos come from. That is what insert is for.",
      "Retyping a name instead of using rename, and losing the statement's comment and its place in the hierarchy.",
      "Assuming an inactive statement still gets validated. It does not — commit skips it, errors and all, which can hide a mistake until you activate it again."
    ],
    answer: "Beyond set and delete, Junos has commands for editing configuration rather than retyping it. deactivate <statement> leaves the statement in the configuration but tags it inactive: so commit skips it, and activate removes the tag; this is the safe way to test whether a statement is the cause of something, and an inactive statement is not validated either. insert <statement> before|after <statement> reorders terms, which matters because Junos reads firewall filter and routing-policy terms top to bottom and stops at the first match, so the order is the logic. rename <old> to <new> changes a name in place and carries the statement's comment and inactive tag with it, and copy <old> to <new> duplicates a statement and its whole subtree. All of them edit the candidate only, show | compare marks an activate or deactivate with a ! because the statement itself has not changed, and commit comment \"<text>\" records why, retrievable later with show system commit.",
    quiz: [
      { q: "You deactivate interfaces ge-0/0/5 and commit. What does show configuration show?",
        opts: ["ge-0/0/5 is gone from the configuration", "ge-0/0/5 is still there, prefixed with inactive:", "An error"],
        right: 1,
        why: "That is exactly the difference between deactivate and delete. The text stays so you can read it and put it back with one word; only the effect is gone, because commit skips anything tagged inactive." },
      { q: "A guest firewall filter has term deny-all first and term allow-dns second. DNS is blocked. Best fix?",
        opts: ["delete both terms and retype them in the right order", "insert term allow-dns before term deny-all", "Add another allow term at the end"],
        right: 1,
        why: "Junos evaluates terms top to bottom and stops at the first match, so deny-all matches everything and allow-dns is never reached. insert moves it without touching its contents, and without the typos that retyping invites." },
      { q: "A statement fails commit because it points at a VLAN that does not exist. You deactivate it. What happens at the next commit?",
        opts: ["It still fails — validation checks everything", "It commits, because commit does not validate inactive statements", "The VLAN is created automatically"],
        right: 1,
        why: "Commit skips inactive statements completely, validation included. Useful for parking a half-finished change, and a genuine trap: activating it later can fail a commit you thought was clean." },
      { q: "Why use rename rather than setting the new name and deleting the old one?",
        opts: ["It is fewer keystrokes", "rename keeps the statement's position, its comment and its inactive tag", "There is no difference"],
        right: 1,
        why: "Retyping creates a new statement at the end of the hierarchy and leaves its comment behind. For an ordered thing like a policy term, losing its position can change what the configuration actually does." },
    ],
  },
  {
    id: "cfgload",
    title: "Loading a Configuration — merge, override, replace, patch",
    tag: "JNCIA · configuration basics",
    ready: true,
    noTopology: true,
    problem: {
      text: ["Typing a switch in one set statement at a time is fine for one switch. It does not survive the second one, and it does not survive a rebuild at 2 AM. The way a configuration actually travels is as text: a block of curly braces, pasted in.",
             "That is what load is for, and the reason there are five of them is that \"paste this in\" is five different questions. Do you want the pasted text added to what is already there, or instead of it? If a level appears in both, do you want them merged or do you want yours to win outright?",
             "Get that choice wrong on a live box and you do not lose the paste — you lose everything you did not paste. load override on a fragment is the classic way to take a working switch off the network from the comfort of your own keyboard."],
      svg: "cfgload-problem"
    },
    how: {
      text: ["EVERY LOAD IS INTO THE CANDIDATE. load does not touch the running device, exactly like set. It changes the candidate, show | compare shows you what you are about to do, and commit is still the moment it becomes real. This is the whole reason it is safe to paste a config you are not completely sure about: you get to read the diff first.",
             "THE SOURCE. load <what> terminal opens a paste box. load <what> <filename> reads a file on the box — the kind save <filename> writes. So save golden.conf on a switch you have got right, then load override golden.conf on the next one, is a two-command switch build.",
             "MERGE — add to what is there. Statements in the paste are added. Statements already in the candidate and not in the paste are left alone. Where both have the same leaf, the paste wins; where both have the same LIST, the values are combined, so merging vlan members guest onto members staff gives you both. Merge is the right default for adding a feature to a box that is already configured.",
             "OVERRIDE — use this instead of what is there. The candidate is thrown away first, so whatever you paste is the entire configuration. It needs a COMPLETE config, which is why it is the right partner for save: a saved file is complete by construction. In this lab it is all-or-nothing — if any statement in the paste is rejected, nothing loads at all, because a half-loaded override is a bricked switch.",
             "REPLACE — merge, but let me win on the bits I mark. Tag a level with replace: in the pasted text and that level is emptied before the paste goes in. Everything you did not tag merges normally. This is how you hand over one interface stanza or one firewall filter wholesale without touching the rest of the box. Only load replace reads those tags — merge and override ignore them completely, so the same file behaves differently depending on which loader you hand it to.",
             "PATCH — read a diff back in. load patch takes show | compare output: the [edit ...] headers with + and - lines. A + line is applied, a - line is removed. This is how a change travels between two switches as a change rather than as a whole configuration.",
             "SET — the one that is not curly braces. load set takes configuration-mode commands, one per line — set and delete, and also edit, top and up to move around between them. That is what show configuration | display set produces. Same idea, different notation; useful because set lines are easier to read in an email and easier to edit by hand.",
             "UPDATE — end up matching the paste, change only what differs. Like override, the candidate ends up being the pasted configuration; unlike override, commit touches only the statements that actually changed, so system processes that had nothing to do with your change are left alone. On a real box that is the difference between a quiet commit and every daemon rereading the configuration.",
             "RELATIVE. Add relative on the end and the paste loads at the level you are standing at, so you can paste an interface stanza after edit interfaces instead of wrapping it in interfaces { ... } yourself. It works with merge, replace, set and update. override cannot be relative, because replacing everything from halfway down the tree is not a thing, and patch does not need it — a diff carries its own [edit ...] headers.",
             "IT IS STILL VALIDATED. Every statement in the paste goes through the same grammar your keyboard does, so a typo in a pasted config is caught and named at load time, not silently accepted and then mysteriously missing afterwards."]
    },
    prereqs: [
      { desc: "A switch or router in configuration mode",
        test: function(){ return typeof devsBy === "function" &&
          devsBy("switch").concat(devsBy("router")).some(function(d){ return d.cli && d.cli.mode === "cfg"; }); } },
      { desc: "Something worth saving in the candidate (a VLAN, an interface, anything)",
        test: function(){ return devsBy("switch").concat(devsBy("router")).some(function(d){
          return typeof cfgIsEmpty === "function" && !cfgIsEmpty(d.candidate); }); } },
      { desc: "A saved configuration file on the box (try: save golden.conf)",
        test: function(){ return devsBy("switch").concat(devsBy("router")).some(function(d){
          var f = d.files || {};
          return Object.keys(f).some(function(n){ return /\{/.test(String(f[n])); }); }); } },
      { desc: "That file loaded back in (try: load override golden.conf)",
        test: function(){ return devsBy("switch").concat(devsBy("router")).some(function(d){
          return !!(d.cli && d.cli.loadedConfig); }); } },
    ],
    try: [
      ["show | compare", "After any load, before any commit — this is the whole safety net"],
      ["show configuration | display set", "The active config as set lines, ready for load set elsewhere"],
      ["file show golden.conf", "Read back what save actually wrote"]
    ],
    cfg: [
      ["set vlans staff vlan-id 10", "Something to save"],
      ["set vlans guest vlan-id 20", "And something else"],
      ["commit", "Make it the active configuration"],
      ["save golden.conf", "Write the candidate out as curly-brace text"],
      ["run file show golden.conf", "That is the file a load reads — have a look at it"],
      ["delete vlans guest", "Break it on purpose"],
      ["load merge golden.conf", "Fold the file back in — guest returns, staff untouched"],
      ["show | compare", "Read the diff BEFORE committing. Every time."],
      ["rollback 0", "Throw the load away — it was only ever a candidate"],
      ["load replace terminal", "Paste: vlans { replace: staff { vlan-id 99; } } — staff is emptied first"],
      ["rollback 0", "And again, nothing was ever at risk"],
      ["load override golden.conf", "The two-command switch build: the candidate becomes the file"],
      ["show | compare", "Zero diff — a saved config loaded back is the same config"]
    ],
    nums: [
      ["load merge <src>", "Add the paste to what is there; lists combine, leaves are overwritten"],
      ["load override <src>", "Discard the candidate first — needs a COMPLETE configuration"],
      ["load replace <src>", "Merge, but empty any level tagged replace: before loading it"],
      ["load patch <src>", "Apply a show | compare diff: + lines set, - lines delete"],
      ["load set <src>", "Load configuration-mode commands instead of curly braces"],
      ["load update <src>", "End up matching the paste, but commit only what actually differs"],
      ["<src>", "terminal to paste, or the name of a file you wrote with save"],
      ["relative", "Load at the level you are standing at. merge, replace, set, update only"],
      ["replace:", "The tag, written in the pasted text, that only load replace acts on"],
      ["save <file>", "The other half of the pair — writes the candidate as loadable text"]
    ],
    els: [
      ["(unchanged by the ELS rewrite)", "load is a CLI command, not switching configuration, so it is the same on every Junos box"]
    ],
    real: [
      "save on a switch you have got right, load override on the next one, is how a rack of identical access switches gets built without typing the same thing nine times.",
      "load merge is the one you want almost every time you are adding something to a box that is already in service. Reach for override only when you mean to replace the entire configuration, and only with a file you know is complete.",
      "The habit that saves you: load, then show | compare, then commit. The diff is the last chance to notice that the config you pasted was for the OTHER switch.",
      "load patch is how a reviewed change travels. You make it on a lab box, paste the show | compare output into the ticket, and the person doing the maintenance window loads exactly that — no retyping, no interpretation.",
      "load override terminal on a live box, with a fragment rather than a complete config, is a genuine outage waiting to happen. Everything you did not paste disappears at commit. This is the single most dangerous command in configuration mode."
    ],
    verify: [
      ["show | compare", "The only check that matters: what is this load about to change?"],
      ["show configuration", "After committing — the loaded configuration, now active"],
      ["show system commit", "Which commit the load became, and the rollback number that undoes it"]
    ],
    breaks: [
      "Using load override with a fragment instead of a complete configuration. Everything you did not paste is gone at the next commit. Merge was almost certainly what you wanted.",
      "Committing straight after a load without reading show | compare. The load is the easy part; the diff is where you find out you pasted the wrong switch's config.",
      "Expecting merge to replace a list. Merging members guest onto members staff gives you BOTH — that is merge behaving correctly. Tag the level replace: if you want yours to win.",
      "Pasting curly braces into load set, or set lines into load merge. They are different notations and each loader only reads its own.",
      "Expecting a replace: tag to do something under load merge or load override. It does not — only load replace reads it, and the other two ignore it silently, which is how a file you meant to replace with quietly merges instead.",
      "Forgetting that a load is still a candidate change. Nothing you load is live until commit, which is good news, but it also means nothing happens if you walk away."
    ],
    answer: "load brings configuration in as text rather than as individual set statements, always into the candidate, so show | compare still shows the change and commit is still what activates it. The source is either terminal, which opens a paste box, or the name of a file on the box written by save. load merge adds the pasted statements to what is already in the candidate, overwriting matching leaves and combining matching lists; load override discards the candidate first, so the paste must be a complete configuration, and it is the natural partner for save when building identical switches; load replace merges but empties any hierarchy level tagged replace: in the pasted text before loading it, so you can hand over one stanza wholesale; load patch applies show | compare output, setting its + lines and deleting its - lines, which is how one change travels between boxes; load set takes configuration-mode commands, the notation show configuration | display set produces; and load update ends up matching the paste like override but commits only the statements that differ. Only load replace reads replace: tags — merge and override ignore them. Adding relative loads at the current edit level and works with merge, replace, set and update, but not override or patch. Every pasted statement is validated by the same grammar as typing it, and the professional habit is load, then show | compare, then commit.",
    quiz: [
      { q: "A switch is in service with ten VLANs. You paste one new VLAN with load override terminal and commit. What happens?",
        opts: ["The new VLAN is added to the ten", "The ten VLANs are gone and only the new one remains", "The commit is refused"],
        right: 1,
        why: "override means \"use this instead of what is there\" — it throws the candidate away before loading. For adding one VLAN to a working switch you wanted load merge. This is the mistake that takes a switch off the network." },
      { q: "A port is configured with vlan members staff. You load merge a stanza saying vlan members guest. What is on the port?",
        opts: ["guest only", "staff and guest", "An error, because the port already has a VLAN"],
        right: 1,
        why: "Merge combines lists rather than replacing them, which is usually what you want on a trunk and occasionally a surprise on an access port. Tag the level replace: in the pasted text if you want your version to win outright." },
      { q: "You have a switch configured exactly right. What is the fastest safe way to build an identical second one?",
        opts: ["Retype it, carefully", "save golden.conf on the first, then load override golden.conf on the second", "load patch the whole configuration"],
        right: 1,
        why: "save writes the candidate as complete curly-brace text and override replaces the second switch's configuration with it. Complete is the key word: override needs a whole configuration, and a saved file is one by construction." },
      { q: "You have just run load merge golden.conf. What should the next command be?",
        opts: ["commit", "show | compare", "rollback 0"],
        right: 1,
        why: "The load only changed the candidate, so nothing is at risk yet — and that is exactly the moment to look. show | compare is the last point at which pasting the wrong file is a shrug rather than an outage." },
      { q: "What does the replace: tag in a pasted configuration do?",
        opts: ["Marks the statement as inactive", "Empties that hierarchy level before loading the pasted contents into it", "Tells commit to replace the whole configuration"],
        right: 1,
        why: "It is per-level, written inside the text, and only load replace acts on it. Everything you did not tag still merges normally, which is what makes it the precise tool for handing over one stanza without touching the rest of the box." },
      { q: "You hand a file full of replace: tags to load merge. What happens to the tags?",
        opts: ["They are ignored and everything merges", "The load is refused", "They work exactly as they would under load replace"],
        right: 0,
        why: "Only load replace reads those tags; merge and override ignore them. This is a quiet one to get caught by — the load succeeds, nothing complains, and the levels you meant to hand over wholesale have been merged into instead. show | compare is where you would notice." },
    ],
  },
  {
    id: "comments",
    title: "Commenting a Configuration — annotate",
    tag: "JNCIA · operations",
    ready: true,
    noTopology: true,
    problem: {
      text: ["A config tells you WHAT is set. It never tells you WHY. Six months later, nobody — including you — remembers whether ge-0/0/23 is shut because the customer left or because it was storming the ring, and so nobody dares re-enable it.", "Junos fixes this in the config itself. The annotate command attaches a comment to a statement; the comment is stored in the configuration, travels with commit and rollback, and prints above the statement every time anyone looks. The next engineer reads your reasoning without opening a ticket."],
      svg: "comments-problem"
    },
    how: {
      text: ["WHERE IT LIVES: a comment is not a note on the side — it is part of the candidate configuration. So it follows the same life cycle as any other change: annotate, see it in show | compare, commit to make it active, rollback to throw it away. Uncommitted comments are as temporary as uncommitted VLANs.", "THE SHAPE: annotate <statement> \"<text>\". The statement is named relative to where you are standing. At the top you write the whole path — annotate interfaces ge-0/0/23 \"...\". After edit interfaces ge-0/0/23 you write just annotate disable \"...\". The quotes are required whenever the comment has spaces, which is always.", "THE STATEMENT MUST EXIST FIRST. annotate does not create configuration; it decorates it. Set the thing, then comment it. Junos answers a comment on thin air with statement not found — the lab does the same.", "REMOVING ONE: annotate <statement> \"\" — an empty comment deletes it. Deleting the statement itself takes its comment along, because an orphan comment describing nothing is worse than no comment.", "HOW IT PRINTS: in the curly-brace view a comment sits on its own line, wrapped in /* ... */, directly above what it describes. In show configuration | display set it comes back as the annotate command that would recreate it — so a copy-pasted config carries its reasoning with it."]
    },
    prereqs: [
      { desc: "A statement to comment on — anything committed will do",
        test: function(){ return typeof devsBy === "function" && devsBy("switch").concat(devsBy("router")).some(function(d){
          return !cfgIsEmpty(d.candidate); }); } },
      { desc: "A comment attached in the candidate (annotate <statement> \"...\")",
        test: function(){ return devsBy("switch").concat(devsBy("router")).some(function(d){
          return !!annotAll(d.candidate); }); } },
      { desc: "The comment committed — it is configuration, so it needs a commit like anything else",
        test: function(){ return devsBy("switch").concat(devsBy("router")).some(function(d){
          return !!annotAll(d.config); }); } },
      { desc: "Two or more comments on one device — a documented box, not a decorated one",
        test: function(){ return devsBy("switch").concat(devsBy("router")).some(function(d){
          var m = annotAll(d.config); return m && Object.keys(m).length >= 2; }); } },
    ],
    try: [
      ["show configuration", "The curly-brace view — comments print as /* ... */ above their statement"],
      ["show configuration | display set", "The same comments come back as annotate commands, paste-able into another box"],
      ["show | compare", "In configuration mode, after annotating — a comment change is a config change"]
    ],
    cfg: [
      ["set interfaces ge-0/0/23 disable", "First the statement. annotate decorates config; it cannot create it"],
      ["annotate interfaces ge-0/0/23 \"shut 2026-03-14 — CUST-4471 cancelled, keep down until INC-8822 closes\"", "Date, reason, and the ticket that would justify re-enabling it"],
      ["show | compare", "The comment appears as a pending change — proof it lives in the candidate"],
      ["commit", "Now it is part of the active configuration and everyone who logs in sees it"],
      ["annotate interfaces ge-0/0/23 \"\"", "An empty comment is how you remove one (do not commit this if you want to keep it)"]
    ],
    nums: [
      ["annotate <statement> \"<text>\"", "The whole syntax. Quotes are mandatory once the comment contains a space"],
      ["/* ... */", "How a comment renders in the curly-brace config — one line, above its statement"],
      ["\"\"", "The empty comment: the documented way to delete a comment"],
      ["relative to [edit]", "The statement is named from where you stand, exactly like set and delete"],
      ["commit", "Comments are configuration. No commit, no comment"]
    ],
    els: [
      ["(identical on legacy and current code)", "annotate predates the ELS split and behaves the same on EX, QFX, MX and SRX"]
    ],
    real: [
      "The comment worth writing answers WHY, not WHAT. \"description uplink\" already says it is an uplink; the comment says \"second uplink, only carries storage VLANs — do not add data VLANs here, see the ring diagram\".",
      "Put a date and a ticket number in anything temporary. A disabled port with \"shut 2026-03-14, INC-8822\" gets re-enabled on time; a disabled port with no comment stays dead for years.",
      "Comment the surprises: the MTU that is 9192 rather than 9216 because of one old NIC, the policy term that looks redundant but is not, the port left out of the bundle on purpose.",
      "Because | display set round-trips them, comments survive the copy-paste build — a golden config you paste into a new switch arrives already documented."
    ],
    verify: [
      ["show | compare", "Before committing — the comment shows as a change, with the statement it belongs to underneath"],
      ["show configuration", "After committing — read it back the way the next engineer will find it"],
      ["show configuration | display set", "Confirms the comment survives export; this is what you hand to a colleague"]
    ],
    breaks: [
      "Annotating a statement that does not exist yet — statement not found. Set it first, then comment it.",
      "Forgetting the quotes: annotate ge-0/0/1 uplink to core is a syntax error, because the comment is several words.",
      "Writing the comment and never committing — rollback 0 or a reboot and your documentation is gone with the rest of the candidate.",
      "Commenting WHAT instead of WHY: /* vlan 10 */ above vlan-id 10 costs a line and teaches nobody anything.",
      "Deleting the statement to \"clean up\" and expecting the comment to survive — it does not. The comment belongs to the statement."
    ],
    answer: "Junos stores configuration comments inside the configuration itself, attached to a statement, using annotate <statement> \"<comment>\". Because a comment is configuration, it behaves like configuration: it appears in show | compare as a pending change, becomes active only after commit, is discarded by rollback, and disappears when its statement is deleted. The statement has to exist before it can be annotated. Comments render as /* ... */ above the statement in the curly-brace view and as annotate commands in | display set, so they travel with an exported config. An empty comment — annotate <statement> \"\" — removes one. The professional habit is to record WHY, with a date and ticket for anything temporary.",
    quiz: [
      { q: "You type annotate interfaces ge-0/0/9 \"spare\" on a box where ge-0/0/9 has no configuration. What happens?",
        opts: ["The comment is stored for later", "Error: statement not found", "It silently creates the interface"],
        right: 1,
        why: "annotate decorates configuration; it never creates it. Set something on ge-0/0/9 first, then annotate it. A comment with no statement to describe would be meaningless." },
      { q: "You annotate a statement and then type rollback 0. What happened to the comment?",
        opts: ["It survives — comments are stored separately", "It is gone — a comment is part of the candidate", "It moved to the rescue config"],
        right: 1,
        why: "This is the whole point: a comment is configuration, not a sticky note. rollback 0 discards the candidate, comment and all. If you want it kept, commit it." },
      { q: "How do you remove a comment from a statement without removing the statement?",
        opts: ["delete annotate <statement>", "annotate <statement> \"\"", "Comments cannot be removed"],
        right: 1,
        why: "An empty comment is the documented removal. delete works on statements, not on the comments hanging off them — and deleting the statement would take the configuration with it." },
      { q: "Which comment earns its line on a disabled customer port?",
        opts: ["/* port is disabled */", "/* shut 2026-03-14 — CUST-4471 cancelled, re-enable when INC-8822 closes */", "/* ge-0/0/23 */"],
        right: 1,
        why: "The disable statement already says the port is down, and the port already knows its own name. Only the second one tells the next engineer whether they are allowed to turn it back on — that is what a comment is for." },
    ],
  },
  {
    id: "vc",
    title: "Virtual Chassis — many switches, one box",
    tag: "L2 · Juniper",
    ready: true,
    problem: {
      text: ["A wiring closet with four switches means four IP addresses, four configurations, four boxes to upgrade, and four chances to make them disagree with each other.",
             "Virtual Chassis collapses them into ONE logical switch: one management address, one configuration, one commit. Ports are simply numbered by member — ge-0/0/1 on member 2 is ge-2/0/1.",
             "It is a Juniper-specific feature and a datacenter staple, which is exactly why it turns up in interviews and on real EX deployments."],
      svg: "vc-problem"
    },
    how: {
      text: ["Members are cabled together over VCP links and each is given a member id and a role. Roles matter: routing-engine members are eligible to run the show, line-card members only forward.",
             "The members elect a MASTER, which owns the configuration and the CLI you actually talk to, plus a BACKUP that mirrors it and takes over if the master dies. Everything else is a line card.",
             "Preprovisioning is the production pattern: you list each member's serial number in advance, so member ids are locked to specific physical chassis. Without it, ids get assigned by election and a replacement switch can silently claim the wrong slot.",
             "The payoff is that the whole stack behaves as one device — a LAG can span members, so an uplink survives losing an entire physical switch, not just a cable."]
    },
    prereqs: [
      { desc: "At least two switches cabled together (the VCP links)",
        test: function(){ return Object.values(links).some(function(l){
          var a = devices[l.a.dev], b = devices[l.b.dev];
          return a && b && a.type === "switch" && b.type === "switch"; }); } },
      { desc: "virtual-chassis member config committed on two or more switches",
        test: function(){ return typeof devsBy === "function" && devsBy("switch").filter(function(sw){
          return D(sw).vc && D(sw).vc.members.length; }).length >= 2; } },
      { desc: "The VC formed: show virtual-chassis lists the members",
        test: function(){ return typeof NET !== "undefined" && NET.vc && Object.keys(NET.vc).length >= 2; } },
      { desc: "Exactly one master, and a backup ready to take over",
        test: function(){ if(typeof NET === "undefined" || !NET.vc) return false;
          var byVc = {};
          for(var id in NET.vc){
            var v = NET.vc[id];
            byVc[v.vcid] = byVc[v.vcid] || { m: 0, b: 0 };
            if(v.state === "master") byVc[v.vcid].m++;
            if(v.state === "backup") byVc[v.vcid].b++;
          }
          return Object.keys(byVc).some(function(k){ return byVc[k].m === 1 && byVc[k].b >= 1; }); } },
    ],
    try: [
      ["show virtual-chassis", "Member ids, roles, and which switch is currently master"],
      ["show chassis hardware", "The serial number you would use when preprovisioning a member"]
    ],
    cfg: [
      ["set virtual-chassis member 0 role routing-engine", "Member 0 is eligible to be master or backup"],
      ["set virtual-chassis member 1 role routing-engine", "A second eligible member — this is what gives you a backup"],
      ["set virtual-chassis member 2 role line-card", "Line-card members forward traffic but never run the VC"],
      ["set virtual-chassis preprovisioned", "Production pattern: lock member ids to specific chassis serial numbers"],
      ["commit", "Then show virtual-chassis — one master, one backup, the rest line cards"]
    ],
    nums: [
      ["master / backup / line-card", "The three member roles — only routing-engine members can be the first two"],
      ["ge-2/0/1", "Port naming inside a VC: member 2, PIC 0, port 1"],
      ["1 config, 1 commit", "The whole point — the VC is a single managed device"],
      ["preprovisioned", "Member ids bound to serial numbers, so a swapped switch cannot steal a slot"]
    ],
    els: [
      ["(Virtual Chassis is Juniper-specific and unaffected by the ELS split)", "The syntax lives under virtual-chassis, not the switching stanza ELS renamed"]
    ],
    real: [
      "This is exactly the OOST1 pattern: a monitoring-room switch joining an existing Virtual Chassis is this feature in production.",
      "On real hardware, always preprovision. An unprovisioned replacement switch joining a VC can take an unexpected member id and inherit the wrong port configuration — a genuinely nasty outage.",
      "A LAG spanning two VC members survives losing a whole switch, which is why VC plus LACP is the standard closet design."
    ],
    verify: [
      ["show virtual-chassis", "One master, one backup, the rest line cards — anything else means members cannot see each other"],
      ["check port naming", "Ports should appear as ge-<member>/0/<port> — proof the members really merged into one device"],
      ["reboot or disable the master", "The backup should take over as master. Untested failover is not failover"]
    ],
    breaks: [
      "Members cabled but not configured — no VC forms, they stay independent switches with independent configs.",
      "No second routing-engine member, so there is no backup: lose the master and the whole stack loses its brain.",
      "Skipping preprovisioning, then replacing a failed switch — the new chassis can claim the wrong member id and the wrong port config.",
      "Assuming a VC removes the need for redundancy elsewhere — it is one logical device, so one bad config commit hits every member at once.",
      "Mixing incompatible models or Junos versions between members, which real hardware simply refuses."
    ],
    answer: "Virtual Chassis merges several physical EX switches into one logical switch with a single configuration, single management address and single commit, with ports renumbered by member as ge-member/0/port. Members are cabled over VCP links and get roles. Routing-engine members can become master or backup. The master owns the configuration and CLI. The backup mirrors it and takes over on failure. Line-card members only forward. The production pattern is preprovisioning, binding member ids to specific chassis serial numbers so a replacement switch cannot claim the wrong slot. Its real payoff is that a LAG can span members, so an uplink survives losing an entire switch rather than just a cable.",
    quiz: [
      { q: "In a Virtual Chassis, what does the port name ge-2/0/1 refer to?",
        opts: ["VLAN 2, port 1", "Member 2, PIC 0, port 1", "The second VCP link"],
        right: 1,
        why: "Inside a VC the first number becomes the member id. That renumbering is the clearest evidence the switches genuinely merged into one logical device." },
      { q: "You build a VC where only one member has role routing-engine. What is the risk?",
        opts: ["No risk, one master is all you need", "There is no backup — if the master fails, the VC loses the member that owns its configuration and CLI", "The VC will not form"],
        right: 1,
        why: "Backup eligibility requires a second routing-engine member. With only one, you have built a stack whose brain is a single point of failure." },
      { q: "Why is preprovisioning the recommended production pattern?",
        opts: ["It makes the VC faster", "It binds member ids to specific chassis serial numbers, so a replacement switch cannot silently take the wrong slot and inherit the wrong port config", "It is required for LAGs"],
        right: 1,
        why: "Without preprovisioning, member ids come from election. Swap a dead switch and the replacement may claim a different id, meaning every port on it now carries another member's configuration." },
    ],
  },
  {
    id: "vrrp",
    title: "VRRP — Gateway Redundancy",
    tag: "L3 · redundancy",
    ready: true,
    problem: {
      text: ["Every host on a subnet points at ONE default gateway address. Hard-code it in DHCP, put it on three hundred machines, and you have created a single point of failure with three hundred victims.",
             "Replace that router and everyone is offline until you touch every client. Unacceptable in a datacenter.",
             "VRRP solves it by lying, elegantly: two routers share ONE virtual address. Hosts point at the virtual address forever and never learn which physical router is actually answering."],
      svg: "vrrp-problem"
    },
    how: {
      text: ["Both routers join a VRRP group and advertise the same virtual IP. They compare PRIORITY (default 100, higher wins; identical priorities break the tie on the higher real address) and elect one MASTER. Only the master answers ARP for the virtual address and forwards traffic sent to it.",
             "The backup sits silent, listening for the master's advertisements. When those stop — dead link, dead router, dead RE — the backup promotes itself within seconds and starts answering for the same virtual address. Hosts notice nothing: same gateway IP, same ARP entry, new hardware behind it.",
             "PREEMPT decides what happens when the old master returns: with preempt the higher-priority router takes mastership back, without it the current master keeps the job to avoid a second disruption. Both are defensible — know which one you configured."]
    },
    prereqs: [
      { desc: "Two routers cabled to the same switch (the shared segment)",
        test: function(){ return typeof devsBy === "function" && devsBy("router").filter(function(r){
          return Object.values(links).some(function(l){
            return (l.a.dev === r.id && devices[l.b.dev] && devices[l.b.dev].type === "switch") ||
                   (l.b.dev === r.id && devices[l.a.dev] && devices[l.a.dev].type === "switch"); }); }).length >= 2; } },
      { desc: "Both routers have a VRRP group with the SAME virtual address",
        test: function(){ if(typeof NET === "undefined" || !NET.vrrp) return false;
          return Object.keys(NET.vrrp).some(function(k){ return NET.vrrp[k].members.length >= 2; }); } },
      { desc: "One router is elected master, the other is backup",
        test: function(){ if(typeof NET === "undefined" || !NET.vrrp) return false;
          return Object.keys(NET.vrrp).some(function(k){
            var g = NET.vrrp[k];
            return g.master && g.members.some(function(m){ return m.state === "backup"; }); }); } },
      { desc: "A host uses the VIRTUAL address as its gateway and can ping it",
        test: function(){ if(typeof NET === "undefined" || !NET.vrrp) return false;
          var vips = Object.keys(NET.vrrp).map(function(k){ return NET.vrrp[k].vip; });
          return devsBy("host").some(function(h){
            if(!h.cfg || !h.cfg.gw || vips.indexOf(h.cfg.gw) === -1) return false;
            try{ return pingOk(h, h.cfg.gw); }catch(e){ return false; } }); } },
    ],
    try: [
      ["show vrrp", "Who is master right now, and at what priority"]
    ],
    cfg: [
      ["set interfaces ge-0/0/0 unit 0 family inet address 10.0.10.2/24", "The router's OWN address — each router keeps a unique real one"],
      ["set interfaces ge-0/0/0 unit 0 family inet address 10.0.10.2/24 vrrp-group 10 virtual-address 10.0.10.1", "The shared gateway address hosts will point at"],
      ["set interfaces ge-0/0/0 unit 0 family inet address 10.0.10.2/24 vrrp-group 10 priority 200", "Higher priority wins the election — this router becomes master"],
      ["commit", "Then repeat on the second router with ITS own address, the SAME virtual-address, and a lower priority"]
    ],
    nums: [
      ["100", "Default priority — higher wins the election"],
      ["255", "Reserved for the router that literally owns the virtual address as its real one"],
      ["1 s", "Default advertisement interval"],
      ["3 missed adverts", "Roughly when a backup declares the master dead and promotes itself"],
      ["preempt / no preempt", "Whether a returning higher-priority router takes mastership back"]
    ],
    els: [
      ["(VRRP syntax is the same on legacy and ELS code)", "It lives under the interface address, not the switching stanza that ELS renamed"]
    ],
    real: [
      "On real gear you would pair VRRP with a tracked interface: if the router's UPLINK dies, drop its priority so it hands mastership over instead of becoming a black hole.",
      "Bench test worth doing: ping the VIP continuously, then pull the master's cable. Count how many pings you lose — that number is your real-world failover window."
    ],
    verify: [
      ["show vrrp", "State column: exactly one master per group. Two masters means the routers cannot hear each other — a VLAN or trunk problem, not a VRRP problem"],
      ["ping the virtual address from a host", "The real test — hosts must reach the VIP, not just the routers' own addresses"],
      ["disable the master's interface, ping again", "The proof: mastership moves and traffic survives. If the ping dies, the backup never took over"]
    ],
    breaks: [
      "The two routers are not actually on the same L2 segment — different VLANs, or a trunk not carrying the VLAN. Both then think they are alone and BOTH become master.",
      "Hosts pointed at a router's REAL address instead of the virtual one — redundancy exists and protects nobody.",
      "Mismatched virtual addresses between the two routers — two separate groups of one, both master, no redundancy.",
      "No interface tracking on real gear: the master keeps mastership after losing its own uplink, and cheerfully blackholes everything.",
      "Forgetting preempt is off and wondering why the powerful router stayed backup after a reboot."
    ],
    answer: "VRRP lets two routers share one virtual gateway address so hosts never have to care which physical router is alive. They elect a master by priority — higher wins, default 100 — and only the master answers ARP for the virtual address; the backup listens for advertisements and promotes itself within seconds when they stop. Hosts keep the same gateway IP throughout, which is why it protects a whole subnet without touching a single client. To verify I check show vrrp for exactly one master, ping the virtual address from a host, then fail the master's link and prove the ping survives.",
    quiz: [
      { q: "Both routers in a VRRP group report themselves as master. Most likely cause?",
        opts: ["Priorities are identical", "They cannot hear each other — no shared L2 path (VLAN or trunk problem)", "Preempt is disabled"],
        right: 1,
        why: "VRRP elects a master by exchanging advertisements over a shared segment. If those never arrive, each router concludes it is alone and takes the role. Identical priorities would still elect one winner on the address tiebreak. This is an L2 problem wearing an L3 costume." },
      { q: "Hosts are configured with the gateway 10.0.10.2, which is router A's real address. VRRP is running with virtual address 10.0.10.1. Router A dies. What happens?",
        opts: ["VRRP fails over, hosts stay online", "Hosts go offline — they were never pointed at the virtual address", "Router B adopts 10.0.10.2"],
        right: 1,
        why: "The whole mechanism depends on hosts using the VIRTUAL address. Pointed at a real address, they follow that specific router into the grave. Redundancy configured but not used is the most expensive kind of nothing." },
      { q: "Why does a VRRP master typically also track its uplink interface?",
        opts: ["To speed up failover", "So losing its own path upstream lowers its priority and hands mastership over instead of blackholing traffic", "It is required by the protocol"],
        right: 1,
        why: "Without tracking, a router whose uplink died still wins the election on the LAN side and keeps attracting traffic it can no longer forward. Tracking ties mastership to actually being useful." },
    ],
  },
  {
    id: "ecmp",
    title: "ECMP — Load Balancing Across Paths",
    tag: "L3 · load sharing",
    ready: true,
    problem: {
      text: ["You bought two links to the same destination. Without help, routing picks ONE best path and the second sits idle — paid for, racked, powered, doing nothing until the first one dies.",
             "ECMP (Equal-Cost Multi-Path) uses both at once. When two routes to the same prefix have equal cost, the router installs BOTH and shares traffic across them.",
             "This is load balancing at layer 3, and together with LACP at layer 2 it is how datacenter fabrics use every link they own instead of half of them."],
      svg: "ecmp-problem"
    },
    how: {
      text: ["Two routes qualify as equal-cost when they have the same prefix length AND the same protocol preference. Same destination, same specificity, same trust level — no reason to prefer one, so use both.",
             "Traffic is split per FLOW, not per packet. The router hashes fields from the packet (source and destination, typically) and that hash picks the path. Every packet of the same conversation therefore takes the same link, which keeps them in order — out-of-order packets wreck TCP performance, so this matters.",
             "The consequence surprises people: one big file transfer does NOT get double bandwidth, because it is one flow on one link. ECMP scales across MANY conversations, not within one. That is the honest answer to the interview question."]
    },
    prereqs: [
      { desc: "A router with two equal-cost routes to the same destination",
        test: function(){ return typeof devsBy === "function" && devsBy("router").some(function(r){
          var seen = {};
          return (D(r).routes || []).some(function(rt){
            var key = rt.net + "/" + rt.bits;
            if(seen[key] && seen[key] !== rt.nh) return true;
            seen[key] = rt.nh; return false; }); }); } },
      { desc: "Both next-hops are reachable (each has an interface in its subnet)",
        test: function(){ if(typeof NET === "undefined") return false;
          return devsBy("router").some(function(r){
            var byPrefix = {};
            (D(r).routes || []).forEach(function(rt){
              var key = rt.net + "/" + rt.bits;
              (byPrefix[key] = byPrefix[key] || []).push(rt.nh); });
            return Object.keys(byPrefix).some(function(k){
              var nhs = byPrefix[k];
              if(nhs.length < 2) return false;
              var ifs = ifacesOf(r).filter(function(i){ return i.up; });
              return nhs.every(function(nh){ return ifs.some(function(i){ return sameSubnet(nh, i.ip, i.bits); }); }); }); }); } },
      { desc: "Traffic actually resolves over the multi-path route (a ping succeeds through it)",
        test: function(){ return devsBy("router").some(function(r){
          var byPrefix = {};
          (D(r).routes || []).forEach(function(rt){
            var key = rt.net + "/" + rt.bits;
            (byPrefix[key] = byPrefix[key] || []).push(rt.nh); });
          return Object.keys(byPrefix).some(function(k){
            if(byPrefix[k].length < 2) return false;
            var net = k.split("/")[0];
            var probe = net.replace(/\.0$/, ".1");
            try{ var res = routeLookup(r, probe); return !!(res && res.ecmp && res.ecmp.length >= 2); }catch(e){ return false; } }); }); } },
    ],
    try: [
      ["show route", "Look for a prefix with more than one next-hop listed — that is ECMP installed"]
    ],
    cfg: [
      ["set routing-options static route 10.50.0.0/24 next-hop 10.0.1.2", "First path to the destination"],
      ["set routing-options static route 10.50.0.0/24 next-hop 10.0.2.2", "Second path, same prefix, same preference — now they are equal-cost"],
      ["commit", "Both next-hops install; traffic hashes across them per flow"]
    ],
    nums: [
      ["equal prefix + equal preference", "The two conditions that make paths equal-cost"],
      ["per-flow", "How traffic is split — not per-packet, to keep packets in order"],
      ["1 flow = 1 link", "Why a single transfer never exceeds one link's bandwidth"],
      ["L2 vs L3", "LACP load-balances a bundle of cables; ECMP load-balances routed paths"]
    ],
    els: [
      ["(ECMP is routing, untouched by the ELS split)", "Real Junos also needs a load-balance export policy to use all next-hops in forwarding — the lab installs them directly"]
    ],
    real: [
      "On real Junos, installing multiple next-hops in the ROUTING table is not enough — you also apply a per-packet load-balance policy to the FORWARDING table, or the PFE still uses only one. This lab skips that step; the exam does not.",
      "Datacenter fabrics (spine-leaf) are built almost entirely on ECMP — every leaf reaches every spine at equal cost, which is exactly how the fabric scales."
    ],
    verify: [
      ["show route <destination>", "Multiple next-hops under one prefix means ECMP is installed"],
      ["ping from several different sources", "Different flows hash to different paths — that is the load sharing working"],
      ["disable one path, ping again", "Traffic should continue on the survivor — ECMP is redundancy as well as capacity"]
    ],
    breaks: [
      "Routes are not actually equal — different prefix lengths mean longest-match wins and only one path is ever used.",
      "Different protocols for the same prefix (a static plus an OSPF route) — preference decides, no load sharing.",
      "Expecting one download to saturate both links — per-flow hashing puts one conversation on one path, always.",
      "On real gear: forgetting the forwarding-table load-balance policy, so the routing table shows two next-hops while the PFE quietly uses one."
    ],
    answer: "ECMP installs multiple next-hops for the same prefix when the routes are equal cost — same prefix length and same preference — so both links carry traffic instead of one sitting idle. The split is per flow, hashed on source and destination, so packets of a conversation stay in order and a single transfer never exceeds one link's bandwidth; the gain is across many flows. It is the layer-3 counterpart to LACP at layer 2, and it is what lets spine-leaf datacenter fabrics use every path they have. On real Junos the routing table holds both next-hops but a forwarding-table load-balance policy is needed for the hardware to actually use them.",
    quiz: [
      { q: "You enable ECMP across two 1 Gbps links and copy one large file. What throughput do you expect?",
        opts: ["2 Gbps — both links combine", "About 1 Gbps — one flow hashes onto one link", "500 Mbps"],
        right: 1,
        why: "Per-flow hashing keeps a conversation on a single path to preserve packet order. ECMP multiplies capacity across many flows, never within one. This exact question separates people who have read about ECMP from people who have run it." },
      { q: "Two routes to 10.50.0.0/24: one static (preference 5), one OSPF (preference 10). Does ECMP engage?",
        opts: ["Yes — same prefix", "No — unequal preference means the static simply wins", "Only if you enable it"],
        right: 1,
        why: "Equal-cost requires BOTH equal prefix length and equal preference. Different preferences mean a clear winner, so the router installs one path and ignores the other." },
      { q: "How do ECMP and LACP relate?",
        opts: ["They are the same thing at different names", "LACP load-balances physical cables at layer 2; ECMP load-balances routed paths at layer 3", "ECMP replaces LACP"],
        right: 1,
        why: "Both share load and both survive a failure, but at different layers. LACP bundles cables between two devices into one logical link. ECMP spreads routed traffic across independent paths, which may cross entirely different devices." },
    ],
  },
  {
    id: "ribfib",
    title: "The Routing Table and the Forwarding Table",
    tag: "L3 · routing fundamentals",
    ready: true,
    problem: {
      text: ["You write a static route, commit it, and the box still will not forward. The configuration is right there in show configuration. So why is nothing moving?",
             "Because a route existing and a route being used are two different things, and show route tells you which is which in a header most people skim past. inet.0: 2 destinations, 3 routes (2 active, 0 holddown, 1 hidden) is four different numbers, and they disagree with each other on purpose.",
             "Until you can read that line, every routing fault looks the same: the config is correct and the traffic is not arriving."],
      svg: "rib-fib-problem"
    },
    how: {
      text: ["A Junos box keeps two tables. The routing engine keeps inet.0, the routing table, where it files every route it hears from every source. The packet-forwarding engine keeps the forwarding table, which holds only the routes that won, already resolved down to an outgoing interface. Packets are forwarded by the second table and only ever by the second table.",
             "Choosing winners is what preference is for. When two sources offer a route to the same destination, the lower preference wins: Direct 0, Local 0, Static 5, OSPF internal 10, OSPF external 150, BGP 170. The winner is marked with a star and is called active; the loser stays in the table, unstarred, ready to take over the moment the winner disappears. That standby copy is the whole point of keeping it.",
             "A route can also fail before preference is ever consulted. Check the next hop. If it is not on a subnet of one of this device's live interfaces, the box cannot tell which interface to send the packet out of. So the route is hidden: kept, never used, and left out of plain show route. This is the single most common reason a static route looks like it vanished.",
             "So the four numbers in the header mean: destinations, how many distinct prefixes; routes, how many entries across all of them; active, how many are forwarding; hidden, how many could not be resolved. Routes minus active minus hidden is the number of standby copies waiting."]
    },
    prereqs: [
      { desc: "A device with at least one live interface address",
        test: function(){ return typeof devsBy === "function" && devsBy("router").concat(devsBy("switch")).some(function(d){
          return ifacesOf(d).some(function(i){ return i.up; }); }); } },
      { desc: "At least one static route configured somewhere",
        test: function(){ return typeof devsBy === "function" && devsBy("router").concat(devsBy("switch")).some(function(d){
          return ((D(d).routes) || []).length > 0; }); } },
      { desc: "A route that resolved: its next hop sits on a live subnet, so it reached the forwarding table",
        test: function(){ return typeof devsBy === "function" && devsBy("router").concat(devsBy("switch")).some(function(d){
          var up = ifacesOf(d).filter(function(i){ return i.up; });
          return ((D(d).routes) || []).some(function(rt){
            return up.some(function(i){ return sameSubnet(rt.nh, i.ip, i.bits); }); }); }); } },
    ],
    try: [
      ["show route", "Read the header first, then look at which lines carry a star"],
      ["show route terse", "One line per route with the preference in its own column"],
      ["show route summary", "Routes against active, per protocol — the gap is your standby copies"],
      ["show route hidden", "The ones that could not be resolved, and why"],
      ["show route forwarding-table", "What the hardware actually has. Shorter than show route, always"]
    ],
    cfg: [
      ["set routing-options static route 10.60.0.0/24 next-hop 10.0.0.2", "A route whose next hop is on a live subnet — this one will resolve"],
      ["set routing-options static route 192.168.99.0/24 next-hop 172.31.1.1", "A next hop on no subnet this box owns — this one will go hidden"],
      ["commit", "Now compare: show route shows one of them, show route hidden shows the other"]
    ],
    nums: [
      ["0 / 0", "Direct and Local — an address on this box beats anything you can configure"],
      ["5", "Static — you said so, and you outrank every routing protocol"],
      ["10 / 150", "OSPF internal and external"],
      ["170", "BGP — the least trusted, because it came from another network"],
      ["active", "Starred, forwarding, and present in the forwarding table"],
      ["hidden", "Next hop unresolvable — not forwarding, not even printed by show route"]
    ],
    els: [
      ["(preference is platform-independent)", "The same numbers apply on EX, QFX, MX and SRX — ELS changed switching syntax, not routing"]
    ],
    real: [
      "On a real box the separation is physical: the routing table lives in the routing engine's memory and the forwarding table is pushed into the line cards. That is why a routing engine can be rebooted on a dual-RE chassis while traffic keeps flowing — the forwarding table in the hardware does not need the routing engine to keep working.",
      "It is also why show route and show route forwarding-table can genuinely disagree during a fault, and why checking both is the real troubleshooting step rather than a formality.",
      "Preference is configurable per route and per protocol. That is how an operator makes a backup static lose to OSPF on purpose. Give the static a preference above 10, and it waits as a standby copy until OSPF stops offering the prefix."
    ],
    verify: [
      ["show route", "A starred line is forwarding; an unstarred line under the same prefix lost on preference"],
      ["show route hidden", "Anything listed here has a next hop this device cannot reach"],
      ["show route forwarding-table", "If a prefix is missing here, nothing will forward to it no matter what the configuration says"],
      ["show route forwarding-table destination 10.60.0.1", "The single entry one packet would hit — longest match, one lookup"]
    ],
    breaks: [
      "A next hop that is not on any of this box's live subnets — the route goes hidden and plain show route never mentions it.",
      "An interface that went down, taking its Direct route with it and hiding every static that pointed through that subnet.",
      "Reading show route, seeing the prefix, and assuming it forwards — the line may be unstarred, which means it is a standby copy doing nothing.",
      "Expecting a static route to lose to OSPF. Static is preference 5 and OSPF is 10, so the static wins and keeps winning even when it points somewhere broken."
    ],
    answer: "Junos keeps the routes it knows in the routing table, inet.0, and the routes it uses in the forwarding table. Every route it hears is filed in inet.0; for each destination the lowest preference wins and is marked active with a star, while losing routes stay as unstarred standby copies. A route needs its next hop on a live subnet of this device. Without that, the box cannot pick an outgoing interface, so the route is hidden: kept, but not used and not printed by show route. That is the usual reason a configured static route seems to be missing. Only active, resolved routes are handed to the packet-forwarding engine, so show route forwarding-table is always the shorter list and is the one that decides what happens to a packet. Preference order is Direct and Local 0, Static 5, OSPF 10 internal and 150 external, BGP 170.",
    quiz: [
      { q: "show route prints: inet.0: 2 destinations, 3 routes (2 active, 0 holddown, 1 hidden). How many routes are forwarding traffic?",
        opts: ["3", "2", "1"],
        right: 1,
        why: "Active is the count that forwards. Three routes exist, two are active, and one is hidden because its next hop could not be resolved. The difference between routes and active is where routing faults hide." },
      { q: "You configure a static route and commit, but it does not appear in show route at all. What is the most likely reason?",
        opts: ["The commit failed", "The next hop is not on a subnet this device has a live interface in, so the route is hidden", "Static routes need a routing protocol first"],
        right: 1,
        why: "An unresolvable next hop makes the route hidden, and plain show route does not print hidden routes. show route hidden lists them. Verify the next hop is an address on a subnet this box already reaches." },
      { q: "A destination has both a static route (preference 5) and an OSPF route (preference 10). What does show route display?",
        opts: ["Only the static — the OSPF route is discarded", "Both, with the star on the static and the OSPF line unstarred", "Both starred, load sharing between them"],
        right: 1,
        why: "The lower preference wins and is marked active, but the loser is kept unstarred as a standby copy, ready to become active if the static is withdrawn. Load sharing needs equal preference, not merely the same destination." },
      { q: "Why is show route forwarding-table usually shorter than show route?",
        opts: ["It hides routes you lack permission for", "Only active, resolved routes are pushed to the forwarding engine", "It only shows static routes"],
        right: 1,
        why: "The forwarding table holds what the hardware needs to move a packet: one resolved next hop per destination. Inactive and hidden routes live only in the routing engine, so they never reach it." },
      { q: "Which of these can forward a packet on its own?",
        opts: ["The routing table, inet.0", "The forwarding table", "Both equally"],
        right: 1,
        why: "The packet-forwarding engine does the forwarding, using the forwarding table. The routing table is the routing engine's working set for choosing what belongs in it. This split is why forwarding continues on a dual-RE chassis while a routing engine reboots." },
    ],
  },
  {
    id: "lldp",
    title: "LLDP — Neighbor Discovery",
    tag: "L2 · operations",
    ready: true,
    problem: {
      text: ["It is 2 AM, you are remote, and you need to know what is plugged into ge-0/0/17. The alternatives are walking to the rack, trusting a cable label written in 2019, or trusting a spreadsheet.",
             "LLDP asks the neighbour directly. Every participating device announces itself on every port — name, port, capabilities — and every device remembers what it heard.",
             "It is the single most useful operational command for anyone who inherits someone else's cabling."],
      svg: "lldp-problem"
    },
    how: {
      text: ["LLDP (Link Layer Discovery Protocol, IEEE 802.1AB) is vendor-neutral, unlike Cisco's CDP. Each device periodically sends a frame out every enabled port containing its system name, the port it is sending from, and what it can do.",
             "These frames never cross a switch — they are link-local by design, so a neighbour entry always means a DIRECT cable. That is exactly what makes it trustworthy for cable tracing: if it shows up as a neighbour, it is physically plugged in.",
             "Endpoints usually stay silent (a PC runs no LLDP daemon), so an empty entry does not always mean a dead cable — it may just be a device that does not speak. LLDP-MED extends it for phones and APs to negotiate power and VLAN automatically."]
    },
    prereqs: [
      { desc: "Two switches or routers cabled together",
        test: function(){ return Object.values(links).some(function(l){
          var a = devices[l.a.dev], b = devices[l.b.dev];
          return a && b && (a.type === "switch" || a.type === "router") && (b.type === "switch" || b.type === "router"); }); } },
      { desc: "A neighbour is visible (run show lldp neighbors)",
        test: function(){ return Object.values(links).some(function(l){
          var a = devices[l.a.dev], b = devices[l.b.dev];
          return a && b && (a.type === "switch" || a.type === "router") && (b.type === "switch" || b.type === "router") &&
                 l.kind !== "console" && NET.linkStatus && NET.linkStatus[Object.keys(links).find(function(k){ return links[k] === l; })] === "up"; }); } },
      { desc: "At least two network devices are powered and configured with host-names (so neighbours identify themselves)",
        test: function(){ return devsBy("switch").concat(devsBy("router")).filter(function(d){
          return d.powered !== false && cfgGet(d.config, ["system", "host-name"]); }).length >= 2; } },
    ],
    try: [
      ["show lldp neighbors", "The cable-tracing command — who is on the other end of each port"]
    ],
    cfg: [
      ["set system host-name core-1", "Give the device a name — this is what neighbours will SEE in their LLDP table"],
      ["set protocols lldp interface all", "Run LLDP on every interface (this lab has it on by default; real switches often need it stated)"],
      ["commit", "Then from the neighbour: show lldp neighbors — your new host-name should appear"]
    ],
    nums: [
      ["30 s", "Default advertisement interval"],
      ["120 s", "Default hold time before a stale neighbour is dropped"],
      ["802.1AB", "The IEEE standard — vendor-neutral, unlike CDP"],
      ["link-local", "LLDP frames never cross a switch, so a neighbour is always directly cabled"]
    ],
    els: [
      ["(LLDP predates the ELS split and is unchanged)", "Runs under protocols lldp on both old and current code"]
    ],
    real: [
      "This is the command to run FIRST when you inherit an undocumented rack — it builds your topology map faster than any spreadsheet.",
      "On your bench EX4300, compare show lldp neighbors against the physical cables: the moment they disagree, you have found either a mislabelled cable or a patch-panel surprise."
    ],
    verify: [
      ["show lldp neighbors", "System name and port of whatever is directly cabled to each interface"],
      ["compare against the cable labels", "Where LLDP and the labels disagree, LLDP is right"],
      ["unplug a cable and check again", "The entry should disappear after the hold time — proof it reflects reality, not memory"]
    ],
    breaks: [
      "Expecting neighbours for PCs and servers — most endpoints do not run LLDP, so silence is normal there.",
      "Trusting an entry that has gone stale — they persist for the hold time after a cable is pulled.",
      "Assuming a neighbour means a working data path — LLDP can be fine while the VLAN configuration makes the link useless for traffic.",
      "Looking for CDP output on a Juniper box — wrong vendor's protocol."
    ],
    answer: "LLDP is the vendor-neutral neighbour discovery protocol: every device advertises its name, port and capabilities out each interface, and each device stores what it hears. The frames are link-local and never cross a switch. So a neighbour entry always means a direct physical cable. That makes show lldp neighbors the fastest way to map an undocumented rack, or to confirm what is really plugged into a port. Endpoints often stay silent since they run no LLDP daemon, and entries persist for a hold time after a cable is pulled, so it maps cabling rather than guaranteeing a working data path.",
    quiz: [
      { q: "show lldp neighbors is empty for the port your PC is plugged into. What does that prove?",
        opts: ["The cable is dead", "Very little — most PCs do not run LLDP at all", "The port is disabled"],
        right: 1,
        why: "LLDP requires both ends to participate. Network gear speaks it; ordinary endpoints usually do not. Absence of a neighbour is not evidence of a problem on a host port." },
      { q: "Why can an LLDP neighbour entry be trusted to mean a DIRECT cable?",
        opts: ["It includes a cable serial number", "LLDP frames are link-local — switches do not forward them", "It is verified by the routing protocol"],
        right: 1,
        why: "The frames are deliberately never forwarded beyond the link. So if you see a neighbour, there is a cable between you and it, with nothing in between." },
      { q: "You see an LLDP neighbour on a port, but no traffic passes. Contradiction?",
        opts: ["Yes, LLDP proves the link works", "No — LLDP proves physical adjacency, not correct VLAN or L3 configuration", "Yes, restart the port"],
        right: 1,
        why: "LLDP operates below the configuration that carries user traffic. A perfectly cabled link with the wrong VLAN membership shows a healthy neighbour and moves no data. It maps cabling, not correctness." },
    ],
  },
  {
    id: "cabling",
    title: "Cabling & Media — the physical layer",
    tag: "Network+ · fundamentals",
    ready: true,
    conceptual: true,
    problem: {
      text: ["Half of all network faults are physical, and the physical layer is the one part you cannot fix from the CLI.",
             "Network+ tests this hard because it is where the money and the mistakes live: the wrong cable over the wrong distance fails intermittently rather than cleanly, which is the worst failure mode there is.",
             "Know the categories, the distances, and the connectors, and you can diagnose from the rack instead of guessing from the terminal."],
      svg: "cabling-problem"
    },
    how: {
      text: ["COPPER, twisted pair: Cat5e carries 1 Gbps, Cat6 does 1 Gbps at 100 m or 10 Gbps up to 55 m, Cat6a does 10 Gbps for the full 100 m. That 100 m limit is the number the exam loves — it is the total channel including patch cords.",
             "Twisted pair comes as UTP (unshielded, normal) or STP/shielded for electrically noisy environments. Terminations follow T568A or T568B — pick one and stay consistent; matching both ends gives a straight-through cable, mixing them gives a crossover, though modern gear auto-negotiates with Auto-MDIX.",
             "FIBER: single-mode (SMF, yellow jacket, a tiny 9-micron core, a laser source) goes tens of kilometres — the datacenter interconnect and carrier choice. Multi-mode (MMF, aqua or orange, 50/62.5-micron core, LED or VCSEL) is cheaper but limited to hundreds of metres. Connectors you must recognise: LC (small, duplex, the modern default), SC (square, push-pull), ST (round, bayonet), and MPO/MTP for high-density 40/100G breakouts.",
             "TRANSCEIVERS: SFP (1G), SFP+ (10G), QSFP+ (40G), QSFP28 (100G). They are hot-swappable modules, and mismatching transceiver type to fiber type is a classic silent failure — the link either never comes up or comes up and drops."]
    },
    nums: [
      ["100 m", "Maximum twisted-pair channel length — the single most-tested number"],
      ["Cat5e / Cat6 / Cat6a", "1 Gbps / 10 Gbps at 55 m / 10 Gbps at 100 m"],
      ["SMF vs MMF", "Single-mode: 9 micron core, laser, tens of km. Multi-mode: 50 or 62.5 micron, LED, hundreds of m"],
      ["LC · SC · ST · MPO", "Fiber connectors: small duplex, square push-pull, round bayonet, high-density ribbon"],
      ["SFP · SFP+ · QSFP28", "1G · 10G · 100G transceiver form factors"],
      ["T568A / T568B", "Pin-out standards — same at both ends is straight-through, mixed is crossover"]
    ],
    real: [
      "In your own datacenter work, the physical layer is where the intermittent faults hide: a marginal patch cord passes a link test and then drops under load. The lab's gremlin feature simulates exactly this — climbing error counters with the link still showing up.",
      "Worth doing on the bench: read show interfaces extensive on a real EX4300 port and find the error counters. Those numbers are your physical-layer evidence."
    ],
    verify: [
      ["show interfaces extensive", "Input errors and CRC counters climbing on an up link means a physical problem, not a config one"],
      ["check the transceiver and the fiber type match", "An SMF transceiver on MMF fiber (or vice versa) is a silent, maddening failure"],
      ["measure the run, including patch cords", "Over 100 m on copper is not a maybe — it is the cause"]
    ],
    breaks: [
      "Exceeding 100 m on copper and blaming the switch — the symptom is intermittent loss, not a dead link.",
      "Mixing single-mode and multi-mode on the same run, or mismatching the transceiver to the fiber.",
      "Running unshielded copper alongside power cabling or through a machine room, then chasing ghosts in the config.",
      "Assuming a link light means a healthy cable — a marginal cable links up and then throws CRC errors under real traffic.",
      "Trusting the cable label over what the port actually reports."
    ],
    answer: "The physical layer is where roughly half of real faults originate and it cannot be fixed from the CLI. Copper twisted pair runs to 100 metres total channel, with Cat5e at 1 Gbps, Cat6 reaching 10 Gbps only to 55 metres, and Cat6a doing 10 Gbps for the full run. Fiber comes in two kinds. Single-mode uses a laser and a 9-micron core for long distances. Multi-mode is for shorter, cheaper runs. The ends use LC, SC, ST or MPO connectors. SFP, SFP+ or QSFP transceivers drive the link, and they must match the fiber type. The diagnostic habit is to read interface error counters: a link that is up while CRC errors climb is a physical problem wearing a configuration disguise.",
    quiz: [
      { q: "A 10 Gbps link over Cat6 runs 80 metres and behaves erratically. Most likely cause?",
        opts: ["Faulty switch port", "Cat6 only supports 10 Gbps to 55 m — the run is too long for that speed", "Wrong VLAN"],
        right: 1,
        why: "Cat6 does 1 Gbps at the full 100 m but only 10 Gbps up to 55 m. At 80 m you need Cat6a. Erratic rather than dead is the signature of a marginal physical run." },
      { q: "Which fiber type and connector pair would you expect on a long-haul carrier interconnect?",
        opts: ["Multi-mode with ST", "Single-mode with LC", "Cat6a with RJ45"],
        right: 1,
        why: "Single-mode carries tens of kilometres, and LC is the modern compact duplex connector used on nearly all current transceivers. Multi-mode is for short in-building runs." },
      { q: "A link shows up on both ends, but input errors climb steadily under load. What layer is the problem?",
        opts: ["Layer 3 — routing", "Layer 1 — physical: a marginal cable, connector or transceiver", "Layer 2 — VLAN mismatch"],
        right: 1,
        why: "Link state proves the electrical or optical signal exists; error counters prove it is degraded. Configuration problems do not create CRC errors. Replace the cable or transceiver before touching the config." },
    ],
  },
  {
    id: "wireless",
    title: "Wireless — 802.11 in practice",
    tag: "Network+ · implementation",
    ready: true,
    conceptual: true,
    problem: {
      text: ["Wireless is a shared, half-duplex, interference-prone medium pretending to be a cable, and users judge the entire network by it.",
             "Most bad Wi-Fi is not a coverage problem, it is a CHANNEL problem: too many access points shouting over each other on overlapping channels.",
             "Network+ tests the standards, the bands, and the channel planning rules — all three show up in real deployments immediately."],
      svg: "wireless-problem"
    },
    how: {
      text: ["The standards, in order: 802.11n (Wi-Fi 4, both bands), 802.11ac (Wi-Fi 5, 5 GHz only), 802.11ax (Wi-Fi 6/6E, both bands plus 6 GHz), 802.11be (Wi-Fi 7). Each adds throughput and efficiency, but the band matters more than the letter in daily life.",
             "2.4 GHz: better range and wall penetration, but only THREE non-overlapping channels — 1, 6 and 11 — and it shares space with microwaves, Bluetooth and everything else. 5 GHz: far more non-overlapping channels, more throughput, shorter range. 6 GHz (Wi-Fi 6E) adds even more clean spectrum.",
             "Channel planning is the discipline: neighbouring APs must not share a channel or overlap. On 2.4 GHz that means a strict 1-6-11 pattern. Widening channels (40, 80, 160 MHz) buys throughput but consumes the spectrum that separation needs — wide channels on 2.4 GHz are self-defeating.",
             "Security has a clear ladder: WEP is broken, WPA2 with AES is the acceptable minimum, WPA3 is current. Enterprise deployments use 802.1X with a RADIUS server so each user authenticates individually rather than sharing one passphrase."]
    },
    nums: [
      ["1, 6, 11", "The only non-overlapping 2.4 GHz channels — the channel-plan rule"],
      ["2.4 / 5 / 6 GHz", "Range and penetration / throughput and channels / clean new spectrum (Wi-Fi 6E)"],
      ["802.11n / ac / ax / be", "Wi-Fi 4 / 5 / 6 and 6E / 7"],
      ["WPA2-AES minimum, WPA3 current", "WEP and TKIP are dead — the exam expects you to say so"],
      ["802.1X + RADIUS", "Enterprise authentication: per-user credentials instead of a shared passphrase"],
      ["-67 dBm", "A common minimum signal target for reliable voice or video coverage"]
    ],
    real: [
      "This is directly your UniFi work: the 3D coverage map and AP placement exercise is exactly channel planning plus signal targets made visual.",
      "In a datacenter, wireless is for staff and management convenience — never for production traffic. Know the distinction when asked."
    ],
    verify: [
      ["survey before and after", "A site survey or heat map is the evidence; guessing AP placement is how you get complaints"],
      ["check channel assignments on neighbouring APs", "Two adjacent APs on the same 2.4 GHz channel halve each other's capacity"],
      ["check signal strength at the edge of coverage", "Weak signal and channel contention produce the same user complaint and need different fixes"]
    ],
    breaks: [
      "Using 2.4 GHz channels other than 1, 6 and 11 — anything else overlaps and degrades neighbours.",
      "Turning AP transmit power to maximum, which extends interference further than usable coverage and breaks roaming.",
      "Wide channels on 2.4 GHz, consuming the little spectrum that separation depends on.",
      "Blaming coverage when the real problem is co-channel contention — adding another AP makes it worse.",
      "Leaving WPA2-TKIP or WEP in place on legacy SSIDs."
    ],
    answer: "Wireless is a shared half-duplex medium, so capacity depends on channel planning as much as coverage. The 2.4 GHz band gives better range but only three non-overlapping channels: 1, 6 and 11. The 5 GHz band, and the 6 GHz band added by Wi-Fi 6E, give far more channels and throughput at a shorter range. The standards run 802.11n, ac, ax and be as Wi-Fi 4 through 7. Security should be WPA2 with AES at minimum and WPA3 where available, with 802.1X and RADIUS for per-user enterprise authentication. The common diagnostic mistake is treating co-channel interference as a coverage problem and adding more access points, which makes it worse.",
    quiz: [
      { q: "Users complain about slow Wi-Fi in an open-plan office with six APs, all on 2.4 GHz channel 6. Best first action?",
        opts: ["Add more access points", "Re-plan channels across 1, 6 and 11", "Increase transmit power"],
        right: 1,
        why: "Six APs on one channel means they all contend for the same airtime. More APs or more power worsens contention. Channel separation is the fix, and it costs nothing." },
      { q: "Why does 2.4 GHz have only three usable channels?",
        opts: ["Regulatory limits on power", "The channels overlap in frequency; only 1, 6 and 11 are far enough apart not to interfere", "Older hardware limitations"],
        right: 1,
        why: "The band's channels are spaced closer than their actual width, so adjacent numbers bleed into each other. Only 1, 6 and 11 are separated enough to coexist cleanly." },
      { q: "An enterprise wants each employee to authenticate with their own credentials on Wi-Fi. What is required?",
        opts: ["WPA3 personal with a strong passphrase", "802.1X with a RADIUS server", "A separate SSID per user"],
        right: 1,
        why: "Personal or pre-shared-key modes share one secret among everyone. 802.1X with RADIUS authenticates each user individually, which also lets you revoke one person without changing everyone's config." },
    ],
  },
  {
    id: "netsec",
    title: "Network Security — concepts and defences",
    tag: "Network+ · security",
    ready: true,
    conceptual: true,
    problem: {
      text: ["Network+ devotes a whole domain to security, and it is the part most likely to appear in your actual job description regardless of title.",
             "The exam is not asking you to be a penetration tester. It wants the vocabulary, the common attacks, and the standard defences — the things a network engineer is expected to recognise and configure.",
             "You already build one of these defences in this lab: firewall filters are access control at layer 3."],
      svg: "netsec-problem"
    },
    how: {
      text: ["The framing is the CIA triad: Confidentiality (only the right people can read it), Integrity (it was not altered), Availability (it is actually reachable). Every control maps to one or more of these, and exam questions often hinge on naming which one an attack violates.",
             "AAA describes access control: Authentication (who are you), Authorization (what may you do), Accounting (what did you do). RADIUS and TACACS+ are the protocols that deliver it — TACACS+ separates the three and is Cisco-originated, RADIUS combines authentication and authorization and is the wireless and general standard.",
             "Common attacks worth recognising: ARP spoofing and MAC flooding at layer 2. DHCP starvation and rogue DHCP servers. VLAN hopping. On-path attacks (formerly man-in-the-middle). DoS and DDoS. And social engineering, still the most effective of the lot.",
             "Standard defences at the switch: port security limiting MAC addresses per port, DHCP snooping to block rogue servers, dynamic ARP inspection, disabling unused ports, and 802.1X for port-based authentication. Above that sit firewalls, ACLs, network segmentation, and VPNs — IPsec for site-to-site tunnels, TLS-based VPNs for remote users."]
    },
    nums: [
      ["CIA", "Confidentiality, Integrity, Availability — the framing for every control"],
      ["AAA", "Authentication, Authorization, Accounting"],
      ["RADIUS vs TACACS+", "Combines authn and authz, UDP, wireless standard / separates all three, TCP, device administration"],
      ["802.1X", "Port-based network access control — authenticate before the port carries traffic"],
      ["IPsec / TLS", "Site-to-site tunnels / remote-access and application encryption"],
      ["defence in depth", "Layered controls, so one failure does not become a breach"]
    ],
    real: [
      "Your access-control and M365 work is AAA in practice — the same vocabulary, applied to identity systems instead of switch ports.",
      "The firewall-filters guide in this lab is the hands-on version of the ACL concepts here: terms, match conditions, and an implicit deny at the end."
    ],
    verify: [
      ["check what is applied, not what is configured", "A filter, ACL or port-security policy that exists but is not applied to an interface protects nothing"],
      ["test from the attacker's position", "Prove isolation by trying to reach what should be blocked, not by reading the config"],
      ["audit unused ports", "Disabled unused ports and no default VLAN membership is basic hygiene the exam expects"]
    ],
    breaks: [
      "Confusing authentication with authorization — proving who you are is not the same as being allowed to act.",
      "Treating a firewall as the only control, so anything that gets inside moves freely — the flat-network failure.",
      "Leaving default credentials or unused ports live in the default VLAN.",
      "Assuming a VPN encrypts everything — split tunnelling means some traffic bypasses it entirely.",
      "Forgetting that social engineering bypasses every technical control on this list."
    ],
    answer: "Network security is framed by the CIA triad — confidentiality, integrity and availability — and access is governed by AAA: authentication, authorization and accounting, delivered by RADIUS or TACACS+. The attacks a network engineer is expected to recognise include ARP spoofing and MAC flooding at layer 2, rogue DHCP servers, VLAN hopping, on-path interception and denial of service. The standard defences are layered: port security, DHCP snooping, dynamic ARP inspection and 802.1X on the access switch, then segmentation, firewall rules and ACLs, with IPsec or TLS VPNs protecting traffic in transit. The recurring practical mistake is a control that is configured but never applied, which protects nothing.",
    quiz: [
      { q: "An attacker floods a switch with fake MAC addresses until its table overflows and it begins flooding frames to all ports. Which attack, and which part of CIA does it primarily attack?",
        opts: ["ARP spoofing — integrity", "MAC flooding — confidentiality, since traffic becomes visible to the attacker", "DDoS — availability"],
        right: 1,
        why: "Overflowing the MAC table forces the switch to flood, so the attacker sees traffic meant for others. That is a confidentiality breach. Port security limiting MACs per port is the standard defence." },
      { q: "What is the difference between authentication and authorization?",
        opts: ["They are the same thing", "Authentication proves identity; authorization decides what that identity may do", "Authorization happens first"],
        right: 1,
        why: "A valid login proves who you are. What you may then read, change or configure is a separate decision — which is exactly why login classes exist on Junos." },
      { q: "Which control specifically prevents a rogue DHCP server from handing out bad gateways?",
        opts: ["Port security", "DHCP snooping", "802.1X"],
        right: 1,
        why: "DHCP snooping marks ports as trusted or untrusted and drops server-type DHCP messages arriving on untrusted ports. Port security limits MAC addresses; 802.1X authenticates the device." },
    ],
  },
  {
    id: "cloudwan",
    title: "Cloud, Virtualization & WAN",
    tag: "Network+ · concepts",
    ready: true,
    conceptual: true,
    problem: {
      text: ["Network+ assumes modern networks reach beyond the building, and that a growing share of the infrastructure is someone else's hardware.",
             "This domain is vocabulary-heavy and concept-light, which makes it free marks if you learn the definitions and easy marks lost if you skip it.",
             "It also describes your daily reality: a datacenter sells connectivity and hosts virtualized workloads for other people."],
      svg: "cloudwan-problem"
    },
    how: {
      text: ["CLOUD SERVICE MODELS: IaaS gives you virtual machines and networking and you manage the OS upward. PaaS gives you a platform to deploy code onto, with the OS managed for you. SaaS gives you the finished application. The exam's shortcut: the more letters toward SaaS, the less you manage.",
             "DEPLOYMENT MODELS: public (shared provider infrastructure), private (dedicated to one organisation), hybrid (both, connected), and community (shared by related organisations). Connectivity to cloud is either over the internet with a VPN, or via a dedicated private circuit for predictable performance.",
             "VIRTUALIZATION: a hypervisor runs multiple virtual machines on one physical host. Type 1 runs directly on the hardware (datacenter standard), Type 2 runs on top of an existing OS (a laptop). Virtual switches connect VMs to each other and to the physical network. Containers go further, sharing the host kernel and packaging only the application.",
             "WAN: connections between sites. MPLS provides carrier-managed, labelled paths with quality guarantees. SD-WAN uses software to steer traffic across cheaper links, often replacing MPLS. Point-to-point leased lines, broadband and cellular fill the rest. Dedicated Internet Access, which this lab covers hands-on, is the uncontended product a datacenter sells."]
    },
    nums: [
      ["IaaS · PaaS · SaaS", "You manage OS upward / you deploy code / you just use the app"],
      ["public · private · hybrid · community", "The four deployment models"],
      ["Type 1 vs Type 2 hypervisor", "Bare metal (datacenter) vs hosted on an existing OS (desktop)"],
      ["MPLS vs SD-WAN", "Carrier-managed labelled paths with SLAs vs software-steered traffic over cheaper links"],
      ["DIA", "Dedicated Internet Access — uncontended bandwidth with an SLA"],
      ["containers vs VMs", "Share the host kernel, package the app / full guest OS per instance"]
    ],
    real: [
      "This is DCU's product line described in exam vocabulary: colocation, DIA, and interconnects are exactly what this domain calls WAN services and dedicated connectivity.",
      "Your Docker and Portainer work is the container side of this guide — the same concepts the exam asks about abstractly."
    ],
    verify: [
      ["name who manages what", "The fastest way to tell IaaS from PaaS from SaaS in an exam question is to ask where the boundary of your responsibility sits"],
      ["ask contended or dedicated", "Broadband is shared; DIA and leased lines are not. This distinction drives both price and SLA"],
      ["check the path, not just the destination", "Cloud reachability problems are usually the connection method — VPN, direct circuit, or plain internet"]
    ],
    breaks: [
      "Mixing up PaaS and IaaS — if you patch the operating system, it is IaaS.",
      "Assuming hybrid cloud means two providers; it means private plus public, connected.",
      "Treating SD-WAN as a replacement for having any WAN circuit at all — it steers traffic across circuits, it does not create them.",
      "Confusing a virtual switch with a physical one when troubleshooting VM connectivity; the fault is often inside the host.",
      "Selling or buying broadband where the customer expects DIA performance, then being surprised by contention."
    ],
    answer: "Cloud is described by service model and deployment model. IaaS gives you virtual infrastructure, and you manage it from the operating system up. PaaS gives a managed platform for your code. SaaS gives a finished application. Each can be deployed publicly, privately, as a hybrid or shared by a community. Underneath, virtualization uses a hypervisor. Type 1 runs on bare metal in datacenters; Type 2 is hosted on an existing OS. Virtual switches connect the VMs. Containers share the host kernel instead of running full guest operating systems. On the WAN side, MPLS offers carrier-managed paths with guarantees, SD-WAN steers traffic across cheaper links in software, and Dedicated Internet Access provides uncontended bandwidth with an SLA, as opposed to shared broadband.",
    quiz: [
      { q: "You rent virtual machines and are responsible for patching their operating systems. Which service model?",
        opts: ["SaaS", "IaaS", "PaaS"],
        right: 1,
        why: "Responsibility for the OS is the dividing line. IaaS gives you infrastructure and leaves the OS to you. PaaS would manage the OS so you only deploy code; SaaS would give you the finished application." },
      { q: "What distinguishes a Type 1 hypervisor from a Type 2?",
        opts: ["Type 1 supports more VMs", "Type 1 runs directly on the hardware; Type 2 runs on top of an existing operating system", "Type 2 is faster"],
        right: 1,
        why: "Type 1 is bare metal and standard in datacenters because it removes the host OS layer. Type 2 runs as an application on a normal desktop OS, which is convenient but adds overhead." },
      { q: "A customer buys business broadband and complains that throughput drops every evening. What did they actually need?",
        opts: ["A faster router", "Dedicated Internet Access — uncontended bandwidth with an SLA", "A VPN"],
        right: 1,
        why: "Broadband is contended: you share capacity with other subscribers, and evenings are peak. DIA reserves bandwidth end to end and backs it with a service level agreement, which is why it costs more." },
    ],
  },
  {
    id: "troubleshooting",
    title: "Troubleshooting Methodology",
    tag: "Network+ · troubleshooting",
    ready: true,
    conceptual: true,
    problem: {
      text: ["Troubleshooting is the largest domain on Network+, and the exam tests a specific seven-step method, in order, by name.",
             "It is also the skill that separates engineers who fix things from engineers who change things until the symptom moves.",
             "You already practise the doing half in this lab's tickets. This guide gives it the structure the exam wants and real incidents reward."],
      svg: "troubleshooting-problem"
    },
    how: {
      text: ["The seven steps: 1) Identify the problem — gather information, question users, determine what changed. 2) Establish a theory of probable cause, questioning the obvious first. 3) Test the theory. If it is wrong, form a new one; if it is right, move on. 4) Establish a plan of action and identify potential effects.",
             "5) Implement the solution, or escalate if it is beyond your authority or scope. 6) Verify full system functionality and, where possible, implement preventive measures. 7) Document findings, actions and outcomes.",
             "Two steps get skipped in real life and punished on the exam: verifying FULL functionality (not just the reported symptom) and DOCUMENTING. Both are explicitly tested.",
             "Alongside the method sits the divide-and-conquer habit: work the OSI layers deliberately. Confirm the physical link, then layer 2 adjacency, then layer 3 reachability, then the application. Each answer halves the remaining suspects, which is why 'what changed recently' is the single most valuable question you can ask."]
    },
    nums: [
      ["7 steps", "Identify, theorise, test, plan, implement or escalate, verify, document"],
      ["step 6", "Verify FULL functionality — not just the one symptom reported"],
      ["step 7", "Document — explicitly tested, routinely skipped"],
      ["'what changed?'", "The highest-yield question in any incident"],
      ["divide and conquer", "Work the layers; each answer halves the suspect list"]
    ],
    real: [
      "The senior incident mode in this lab is built for exactly this: three faults at once mean fixing one may change nothing visible, which punishes guessing and rewards systematic layer elimination.",
      "In a real major incident the discipline that saves you is re-testing after every single change, one change at a time."
    ],
    verify: [
      ["reproduce before you fix", "A fault you cannot reproduce is a fault you cannot prove you fixed"],
      ["change one thing at a time", "Two simultaneous changes make the result uninterpretable"],
      ["re-test everything, not just the complaint", "Step 6 exists because fixes create new faults"]
    ],
    breaks: [
      "Jumping to a solution before identifying the problem — fixing the wrong thing convincingly.",
      "Changing several things at once, so you never learn which one mattered.",
      "Declaring victory when the reported symptom clears, without checking the rest of the system.",
      "Never documenting, so the next person, possibly you, starts from zero.",
      "Not asking what changed recently — the crime scene is usually the most recent commit."
    ],
    answer: "The method has seven steps, in this order. Identify the problem: gather information and ask what changed. Establish a theory of probable cause. Test that theory. Establish a plan of action and its likely effects. Implement the fix, or escalate. Verify full system functionality and add preventive measures. Finally, document everything. Underneath it runs a divide-and-conquer habit of working the OSI layers in order, since each confirmed layer halves the remaining suspects. The two steps most often skipped in practice and most reliably tested are verifying the whole system rather than the reported symptom, and documenting the outcome.",
    quiz: [
      { q: "You have a theory, you test it, and it turns out to be wrong. What does the methodology say to do next?",
        opts: ["Implement a fix anyway and observe", "Establish a new theory, or escalate", "Restart the affected devices"],
        right: 1,
        why: "A disproven theory sends you back to step 2, not forward to step 5. Implementing a fix for a cause you have disproven is how one fault becomes two." },
      { q: "A user's reported problem is resolved. According to the methodology, what comes before documenting?",
        opts: ["Close the ticket", "Verify full system functionality and implement preventive measures", "Inform management"],
        right: 1,
        why: "Step 6 requires checking that the whole system works, not just the symptom that was reported, and adding prevention where possible. Documentation is step 7, after that verification." },
      { q: "Which question most reliably shortens an incident?",
        opts: ["Who reported it?", "What changed recently?", "How many users are affected?"],
        right: 1,
        why: "Networks that worked and then stopped usually did so because something changed. Recent changes are the highest-probability cause, which is why commit history and change logs are the first place to look." },
    ],
  },
];

var protoView = { page: "list", guide: null };

function protoEl(tag, cls, parent, text){
  var e = document.createElement(tag);
  if(cls) e.className = cls;
  if(text !== undefined) e.textContent = text;
  if(parent) parent.appendChild(e);
  return e;
}

function protoSvg(kind){
  var box = function(x, y, w, label, color){
    return '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="30" rx="5" fill="none" stroke="' + (color || "var(--line)") + '"/>' +
           '<text x="' + (x + w / 2) + '" y="' + (y + 19) + '" fill="var(--text)">' + label + '</text>';
  };
  var open = '<svg viewBox="0 0 560 150" class="pg-svg"><g font-size="11" fill="var(--dim)" text-anchor="middle">';
  var close = '</g></svg>';
  if(kind === "lacp-problem") return open +
    box(20, 45, 70, "SW1") + box(180, 45, 70, "SW2") +
    '<line x1="90" y1="56" x2="180" y2="56" stroke="var(--red)" stroke-width="2"/>' +
    '<line x1="90" y1="70" x2="180" y2="70" stroke="var(--red)" stroke-width="2"/>' +
    '<text x="135" y="35" fill="var(--red)">two bare cables</text>' +
    '<text x="135" y="105" fill="var(--red)">= loop = broadcast storm</text>' +
    box(310, 45, 70, "SW1") + box(470, 45, 70, "SW2") +
    '<line x1="380" y1="56" x2="470" y2="56" stroke="var(--green)" stroke-width="2"/>' +
    '<line x1="380" y1="70" x2="470" y2="70" stroke="var(--green)" stroke-width="2"/>' +
    '<ellipse cx="425" cy="63" rx="40" ry="17" fill="none" stroke="var(--green)" stroke-dasharray="4 3"/>' +
    '<text x="425" y="35" fill="var(--green)">same cables + LACP</text>' +
    '<text x="425" y="105" fill="var(--green)">= one logical link: ae0 \u2713</text>' + close;
  if(kind === "vlan-problem") return open +
    box(230, 20, 100, "one switch") +
    '<rect x="60" y="80" width="180" height="55" rx="6" fill="none" stroke="var(--blue)" stroke-dasharray="5 3"/>' +
    '<text x="150" y="97" fill="var(--blue)">VLAN 10 \u00b7 staff</text>' +
    '<text x="150" y="123">pc-a \u00b7 pc-b \u00b7 printer</text>' +
    '<rect x="320" y="80" width="180" height="55" rx="6" fill="none" stroke="var(--amber)" stroke-dasharray="5 3"/>' +
    '<text x="410" y="97" fill="var(--amber)">VLAN 20 \u00b7 guest</text>' +
    '<text x="410" y="123">laptop \u00b7 phone</text>' +
    '<line x1="255" y1="50" x2="150" y2="80" stroke="var(--blue)"/>' +
    '<line x1="305" y1="50" x2="410" y2="80" stroke="var(--amber)"/>' +
    '<text x="280" y="75" fill="var(--red)">\u2715 no path between them</text>' + close;
  if(kind === "rstp-problem") return open +
    box(245, 15, 70, "ring-1") + box(90, 100, 70, "ring-2") + box(400, 100, 70, "ring-3") +
    '<line x1="255" y1="45" x2="145" y2="100" stroke="var(--green)" stroke-width="2"/>' +
    '<line x1="305" y1="45" x2="415" y2="100" stroke="var(--green)" stroke-width="2"/>' +
    '<line x1="160" y1="115" x2="400" y2="115" stroke="var(--amber)" stroke-width="2" stroke-dasharray="6 4"/>' +
    '<text x="280" y="132" fill="var(--amber)">BLK \u2014 blocked on standby</text>' +
    '<text x="280" y="90" fill="var(--green)">forwarding</text>' +
    '<text x="470" y="30" fill="var(--dim)">loop broken,</text>' +
    '<text x="470" y="45" fill="var(--dim)">backup kept \u2713</text>' + close;
  if(kind === "dia-problem") return open +
    box(20, 60, 80, "customer") + box(160, 60, 90, "your edge") + box(320, 60, 90, "provider") + box(470, 60, 70, "internet") +
    '<line x1="100" y1="75" x2="160" y2="75" stroke="var(--line)"/>' +
    '<line x1="250" y1="75" x2="320" y2="75" stroke="var(--green)" stroke-width="2"/>' +
    '<line x1="410" y1="75" x2="470" y2="75" stroke="var(--line)"/>' +
    '<text x="285" y="55" fill="var(--green)">the handoff /30</text>' +
    '<text x="285" y="105" fill="var(--dim)">.2 (you) \u2500 .1 (them)</text>' +
    '<text x="205" y="120" fill="var(--amber)">NAT lives here</text>' + close;
  if(kind === "dhcp-problem") return open +
    box(60, 45, 80, "laptop") + box(380, 45, 110, "switch \u00b7 irb.10") +
    '<line x1="140" y1="60" x2="380" y2="60" stroke="var(--line)"/>' +
    '<text x="260" y="30" fill="var(--green)">1 DISCOVER \u2192   3 REQUEST \u2192</text>' +
    '<text x="260" y="95" fill="var(--blue)">\u2190 2 OFFER   \u2190 4 ACK (+ gateway, DNS)</text>' +
    '<text x="260" y="125" fill="var(--dim)">the DORA dance \u2014 four packets, zero typing</text>' + close;
  if(kind === "ospf-problem") return open +
    box(60, 20, 70, "hq-r") + box(245, 20, 70, "mid-r") + box(430, 20, 70, "far-r") +
    '<line x1="130" y1="35" x2="245" y2="35" stroke="var(--green)" stroke-width="2"/>' +
    '<line x1="315" y1="35" x2="430" y2="35" stroke="var(--green)" stroke-width="2"/>' +
    '<path d="M 95 50 Q 280 130 465 50" fill="none" stroke="var(--red)" stroke-width="2" stroke-dasharray="6 4"/>' +
    '<text x="280" y="80" fill="var(--red)">\u2715 cable cut at 3 AM</text>' +
    '<text x="280" y="120" fill="var(--green)">routers recompute the map themselves \u2014 traffic takes the top path in seconds</text>' + close;
  if(kind === "bgp-problem") return open +
    box(80, 45, 110, "edge-r1 \u00b7 AS 65010") + box(360, 45, 110, "ISP \u00b7 AS 65000") +
    '<line x1="190" y1="60" x2="360" y2="60" stroke="var(--green)" stroke-width="2"/>' +
    '<text x="275" y="40" fill="var(--green)">eBGP session (TCP 179) \u2014 Established</text>' +
    '<text x="275" y="90" fill="var(--blue)">\u2190 0.0.0.0/0 arrives as [BGP/170]</text>' +
    '<text x="275" y="120" fill="var(--dim)">provider dies \u2192 session drops \u2192 route vanishes. No blackhole.</text>' + close;
  if(kind === "arch-problem") return open +
    box(60, 25, 200, "ROUTING ENGINE (brain)") +
    '<text x="160" y="75" fill="var(--dim)">mgd \u00b7 rpd \u00b7 dcd \u00b7 chassisd</text>' +
    box(60, 95, 200, "PFE (muscle)") +
    '<line x1="160" y1="55" x2="160" y2="95" stroke="var(--amber)" stroke-width="2"/>' +
    '<text x="230" y="80" fill="var(--amber)">forwarding table \u2193</text>' +
    '<line x1="20" y1="110" x2="60" y2="110" stroke="var(--green)" stroke-width="2"/>' +
    '<line x1="260" y1="110" x2="300" y2="110" stroke="var(--green)" stroke-width="2"/>' +
    '<text x="160" y="145" fill="var(--green)">transit traffic crosses the PFE only</text>' +
    '<line x1="380" y1="120" x2="380" y2="45" stroke="var(--blue)" stroke-width="2" stroke-dasharray="5 3"/>' +
    '<text x="452" y="80" fill="var(--blue)">your ssh / ping to the box</text>' +
    '<text x="452" y="98" fill="var(--blue)">= exception traffic \u2192 RE</text>' + close;
  if(kind === "filters-problem") return open +
    box(30, 55, 110, "FILTER") +
    '<text x="85" y="40" fill="var(--dim)">eats PACKETS</text>' +
    '<text x="85" y="110" fill="var(--red)">guest \u2192 mgmt \u2715</text>' +
    box(420, 55, 110, "POLICY") +
    '<text x="475" y="40" fill="var(--dim)">eats ROUTES</text>' +
    '<text x="475" y="110" fill="var(--red)">don\u2019t advertise 10/8 \u2715</text>' +
    '<text x="280" y="60" fill="var(--text)">same term / from / then grammar</text>' +
    '<text x="280" y="80" fill="var(--amber)">different victims</text>' + close;
  if(kind === "subnet-problem") return open +
    '<text x="280" y="30" fill="var(--text)" font-size="13">192.168.10.130 /26</text>' +
    '<rect x="60" y="50" width="110" height="26" rx="4" fill="none" stroke="var(--line)"/>' +
    '<rect x="170" y="50" width="110" height="26" rx="4" fill="none" stroke="var(--line)"/>' +
    '<rect x="280" y="50" width="110" height="26" rx="4" fill="none" stroke="var(--green)" stroke-width="2"/>' +
    '<rect x="390" y="50" width="110" height="26" rx="4" fill="none" stroke="var(--line)"/>' +
    '<text x="115" y="67">.0</text><text x="225" y="67">.64</text>' +
    '<text x="335" y="67" fill="var(--green)">.128 \u2190 .130 lives here</text>' +
    '<text x="445" y="67">.192</text>' +
    '<text x="280" y="100" fill="var(--amber)">magic number: 256 \u2212 192 = 64 \u2192 blocks of 64</text>' +
    '<text x="280" y="125" fill="var(--green)">.130 \u2192 block .128: net .128 \u00b7 bcast .191 \u00b7 62 hosts</text>' + close;
  if(kind === "osi-problem") return open +
    '<g text-anchor="start" font-size="10.5">' +
    '<text x="40" y="30" fill="var(--dim)">L4 segments</text><text x="150" y="30" fill="var(--text)">TCP/UDP \u2014 BGP:179, DHCP:67/68</text>' +
    '<text x="40" y="55" fill="var(--dim)">L3 packets</text><text x="150" y="55" fill="var(--text)">IP \u00b7 routing \u00b7 OSPF \u00b7 ping</text>' +
    '<text x="40" y="80" fill="var(--dim)">L2 frames</text><text x="150" y="80" fill="var(--text)">MAC \u00b7 VLANs \u00b7 LACP \u00b7 RSTP</text>' +
    '<text x="40" y="105" fill="var(--dim)">L1 bits</text><text x="150" y="105" fill="var(--text)">cables \u00b7 optics \u00b7 CRC errors</text>' +
    '<text x="40" y="135" fill="var(--amber)">diagnosis = climbing this ladder one layer at a time</text>' +
    '</g>' + close;
  if(kind === "health-problem") return open +
    '<text x="90" y="18" fill="var(--dim)" font-size="10.5">ask in this order</text>' +
    '<g font-size="10" text-anchor="start">' +
    '<rect x="24" y="28" width="132" height="22" rx="4" fill="none" stroke="var(--line)"/>' +
    '<text x="34" y="43" fill="var(--text)">1  hardware</text>' +
    '<text x="164" y="43" fill="var(--dim)">show chassis alarms</text>' +
    '<rect x="24" y="54" width="132" height="22" rx="4" fill="none" stroke="var(--line)"/>' +
    '<text x="34" y="69" fill="var(--text)">2  control plane</text>' +
    '<text x="164" y="69" fill="var(--dim)">show chassis routing-engine</text>' +
    '<rect x="24" y="80" width="132" height="22" rx="4" fill="none" stroke="var(--line)"/>' +
    '<text x="34" y="95" fill="var(--text)">3  interface</text>' +
    '<text x="164" y="95" fill="var(--dim)">show interfaces terse</text>' +
    '<rect x="24" y="106" width="132" height="22" rx="4" fill="none" stroke="var(--line)"/>' +
    '<text x="34" y="121" fill="var(--text)">4  route</text>' +
    '<text x="164" y="121" fill="var(--dim)">show route terse</text>' +
    '<rect x="24" y="132" width="132" height="22" rx="4" fill="none" stroke="var(--amber)"/>' +
    '<text x="34" y="147" fill="var(--amber)">5  path</text>' +
    '<text x="164" y="147" fill="var(--amber)">ping count n rapid</text>' +
    '</g>' +
    '<path d="M18 39 L18 143" stroke="var(--line)" stroke-width="1" fill="none"/>' +
    '<text x="430" y="18" fill="var(--red)" font-size="10">skipping to 5 is how an hour</text>' +
    '<text x="430" y="30" fill="var(--red)" font-size="10">goes into a dead fan</text>' +
    close;
  if(kind === "pipes-problem") return open +
    '<text x="280" y="20" fill="var(--dim)" font-size="10.5">show interfaces extensive on a 48-port switch</text>' +
    '<rect x="30" y="34" width="150" height="96" rx="4" fill="none" stroke="var(--red)" stroke-width="1.2"/>' +
    '<text x="105" y="52" fill="var(--red)" font-size="10.5">2,100 lines</text>' +
    '<g stroke="var(--line)" stroke-width="1">' +
    '<line x1="45" y1="66" x2="165" y2="66"/><line x1="45" y1="76" x2="158" y2="76"/>' +
    '<line x1="45" y1="86" x2="165" y2="86"/><line x1="45" y1="96" x2="150" y2="96"/>' +
    '<line x1="45" y1="106" x2="165" y2="106"/><line x1="45" y1="116" x2="140" y2="116"/></g>' +
    '<text x="105" y="146" fill="var(--dim)" font-size="10">scrolling is not diagnosis</text>' +
    '<text x="255" y="76" fill="var(--amber)" font-size="13">|</text>' +
    '<text x="255" y="94" fill="var(--amber)" font-size="10">match errors</text>' +
    '<path d="M196 80 L236 80" stroke="var(--amber)" stroke-width="1.2" fill="none"/>' +
    '<path d="M276 80 L316 80" stroke="var(--amber)" stroke-width="1.2" fill="none"/>' +
    '<rect x="330" y="34" width="190" height="96" rx="4" fill="none" stroke="var(--green)" stroke-width="1.2"/>' +
    '<text x="425" y="52" fill="var(--green)" font-size="10.5">3 lines</text>' +
    '<text x="425" y="74" fill="var(--text)" font-size="10">Input errors : 0</text>' +
    '<text x="425" y="90" fill="var(--text)" font-size="10">Input errors : 0</text>' +
    '<text x="425" y="106" fill="var(--red)" font-size="10">Input errors : 48122</text>' +
    '<text x="425" y="146" fill="var(--dim)" font-size="10">the answer, and only the answer</text>' + close;
  if(kind === "cfgedit-problem") return open +
    '<text x="280" y="20" fill="var(--dim)" font-size="10.5">a firewall filter is read top to bottom, first match wins</text>' +
    '<rect x="30" y="34" width="200" height="100" rx="4" fill="none" stroke="var(--red)" stroke-width="1.2"/>' +
    '<text x="130" y="52" fill="var(--red)" font-size="10.5">as typed</text>' +
    '<text x="130" y="74" fill="var(--text)" font-size="10.5">term deny-all</text>' +
    '<text x="130" y="92" fill="var(--dim)" font-size="10.5">term allow-dns</text>' +
    '<text x="130" y="116" fill="var(--red)" font-size="10">never reached \u2014 DNS is dead</text>' +
    '<text x="280" y="78" fill="var(--amber)" font-size="10">insert ... before</text>' +
    '<path d="M246 86 L314 86" stroke="var(--amber)" stroke-width="1.2" fill="none"/>' +
    '<path d="M308 82 L316 86 L308 90" stroke="var(--amber)" stroke-width="1.2" fill="none"/>' +
    '<rect x="330" y="34" width="200" height="100" rx="4" fill="none" stroke="var(--green)" stroke-width="1.2"/>' +
    '<text x="430" y="52" fill="var(--green)" font-size="10.5">after insert</text>' +
    '<text x="430" y="74" fill="var(--text)" font-size="10.5">term allow-dns</text>' +
    '<text x="430" y="92" fill="var(--text)" font-size="10.5">term deny-all</text>' +
    '<text x="430" y="116" fill="var(--green)" font-size="10">same terms, working logic</text>' + close;
  if(kind === "cfgload-problem") return open +
    '<text x="280" y="16" fill="var(--dim)" font-size="10.5">the same paste, two loaders, two very different switches</text>' +
    '<rect x="14" y="30" width="150" height="104" rx="4" fill="none" stroke="var(--line)" stroke-width="1.2"/>' +
    '<text x="89" y="47" fill="var(--text)" font-size="10.5">on the box</text>' +
    '<text x="89" y="66" fill="var(--text)" font-size="10">vlans staff</text>' +
    '<text x="89" y="81" fill="var(--text)" font-size="10">vlans guest</text>' +
    '<text x="89" y="96" fill="var(--text)" font-size="10">interfaces ge-0/0/1</text>' +
    '<text x="89" y="124" fill="var(--amber)" font-size="10">+ paste: vlans voice</text>' +
    '<path d="M168 60 L212 60" stroke="var(--green)" stroke-width="1.2" fill="none"/>' +
    '<path d="M206 56 L214 60 L206 64" stroke="var(--green)" stroke-width="1.2" fill="none"/>' +
    '<text x="190" y="52" fill="var(--green)" font-size="9.5">merge</text>' +
    '<path d="M168 110 L212 110" stroke="var(--red)" stroke-width="1.2" fill="none"/>' +
    '<path d="M206 106 L214 110 L206 114" stroke="var(--red)" stroke-width="1.2" fill="none"/>' +
    '<text x="190" y="126" fill="var(--red)" font-size="9.5">override</text>' +
    '<rect x="216" y="30" width="160" height="50" rx="4" fill="none" stroke="var(--green)" stroke-width="1.2"/>' +
    '<text x="296" y="46" fill="var(--green)" font-size="10">staff \u00b7 guest \u00b7 voice</text>' +
    '<text x="296" y="62" fill="var(--green)" font-size="10">ge-0/0/1 still there</text>' +
    '<text x="296" y="74" fill="var(--dim)" font-size="9.5">added to what was there</text>' +
    '<rect x="216" y="88" width="160" height="50" rx="4" fill="none" stroke="var(--red)" stroke-width="1.2"/>' +
    '<text x="296" y="104" fill="var(--red)" font-size="10">voice</text>' +
    '<text x="296" y="120" fill="var(--red)" font-size="10">everything else gone</text>' +
    '<text x="296" y="132" fill="var(--dim)" font-size="9.5">used instead of what was there</text>' +
    '<rect x="392" y="46" width="154" height="72" rx="4" fill="none" stroke="var(--amber)" stroke-width="1.2"/>' +
    '<text x="469" y="64" fill="var(--amber)" font-size="10.5">either way:</text>' +
    '<text x="469" y="82" fill="var(--text)" font-size="10">it is only the candidate</text>' +
    '<text x="469" y="100" fill="var(--text)" font-size="10">show | compare first</text>' +
    '<text x="469" y="112" fill="var(--dim)" font-size="9.5">commit is the point of no return</text>' + close;
  if(kind === "rib-fib-problem") return '<svg viewBox="0 0 560 200" class="pg-svg"><g font-size="11" fill="var(--dim)" text-anchor="middle">' +
    '<text x="280" y="18" fill="var(--dim)" font-size="10.5">every route the box heard, and the few it will actually use</text>' +
    '<rect x="24" y="32" width="230" height="146" rx="5" fill="none" stroke="var(--blue)" stroke-width="1.2"/>' +
    '<text x="139" y="50" fill="var(--blue)" font-size="11">inet.0 — the routing table</text>' +
    '<text x="139" y="64" fill="var(--dim)" font-size="9.5">routing engine · show route</text>' +
    '<text x="139" y="88" fill="var(--green)" font-size="10">* 10.0.0.0/30 Direct/0</text>' +
    '<text x="139" y="106" fill="var(--dim)" font-size="10">  10.0.0.0/30 Static/5</text>' +
    '<text x="139" y="118" fill="var(--dim)" font-size="9">lost on preference — inactive</text>' +
    '<text x="139" y="138" fill="var(--green)" font-size="10">* 0.0.0.0/0 Static/5</text>' +
    '<text x="139" y="158" fill="var(--red)" font-size="10">192.168.99.0/24 hidden</text>' +
    '<text x="139" y="170" fill="var(--dim)" font-size="9">next hop on no live subnet</text>' +
    '<path d="M258 105 L302 105" stroke="var(--amber)" stroke-width="1.6"/>' +
    '<path d="M296 100 L304 105 L296 110 Z" fill="var(--amber)"/>' +
    '<text x="280" y="96" fill="var(--amber)" font-size="9">winners only</text>' +
    '<rect x="306" y="32" width="230" height="146" rx="5" fill="none" stroke="var(--green)" stroke-width="1.2"/>' +
    '<text x="421" y="50" fill="var(--green)" font-size="11">the forwarding table</text>' +
    '<text x="421" y="64" fill="var(--dim)" font-size="9.5">packet-forwarding engine</text>' +
    '<text x="421" y="78" fill="var(--dim)" font-size="9.5">show route forwarding-table</text>' +
    '<text x="421" y="102" fill="var(--text)" font-size="10">10.0.0.0/30 rslv ge-0/0/0.0</text>' +
    '<text x="421" y="122" fill="var(--text)" font-size="10">default ucst ge-0/0/0.0</text>' +
    '<text x="421" y="150" fill="var(--amber)" font-size="10">two entries, not four</text>' +
    '<text x="421" y="166" fill="var(--dim)" font-size="9.5">this is what forwards your packet</text>' +
    '</g></svg>';
  if(kind === "comments-problem") return open +
    '<text x="280" y="24" fill="var(--dim)" font-size="10.5">six months later, reading someone else\'s switch</text>' +
    '<rect x="40" y="38" width="220" height="86" rx="4" fill="none" stroke="var(--red)" stroke-width="1.2"/>' +
    '<text x="150" y="58" fill="var(--red)" font-size="10.5">without a comment</text>' +
    '<text x="150" y="80" fill="var(--text)" font-size="10.5">ge-0/0/23 { disable; }</text>' +
    '<text x="150" y="104" fill="var(--dim)" font-size="10">"...dare I turn it back on?"</text>' +
    '<rect x="300" y="38" width="220" height="86" rx="4" fill="none" stroke="var(--green)" stroke-width="1.2"/>' +
    '<text x="410" y="58" fill="var(--green)" font-size="10.5">with a comment</text>' +
    '<text x="410" y="78" fill="var(--amber)" font-size="10">/* shut 2026-03-14 \u2014 CUST-4471 */</text>' +
    '<text x="410" y="94" fill="var(--text)" font-size="10.5">ge-0/0/23 { disable; }</text>' +
    '<text x="410" y="114" fill="var(--dim)" font-size="10">"...closed ticket, safe to re-enable"</text>' +
    '<text x="280" y="144" fill="var(--amber)" font-size="10.5">annotate stores the WHY inside the configuration itself</text>' + close;
  if(kind === "maint-problem") return open +
    box(40, 30, 150, "login classes") +
    '<text x="115" y="80" fill="var(--dim)">who may do what</text>' +
    box(205, 30, 150, "rescue config") +
    '<text x="280" y="80" fill="var(--green)">the parachute</text>' +
    box(370, 30, 150, "file system") +
    '<text x="445" y="80" fill="var(--dim)">/config \u00b7 /var/tmp</text>' +
    '<text x="280" y="120" fill="var(--amber)">boring on paper \u00b7 priceless at 3 AM at a remote site</text>' + close;
  if(kind === "cabling-problem") return open +
    '<text x="130" y="28" fill="var(--text)">COPPER (twisted pair)</text>' +
    '<line x1="40" y1="52" x2="220" y2="52" stroke="var(--amber)" stroke-width="3"/>' +
    '<text x="130" y="72">Cat5e 1G \u00b7 Cat6 10G@55m \u00b7 Cat6a 10G@100m</text>' +
    '<text x="130" y="92" fill="var(--red)">hard limit: 100 m</text>' +
    '<text x="420" y="28" fill="var(--text)">FIBER</text>' +
    '<line x1="320" y1="52" x2="520" y2="52" stroke="var(--green)" stroke-width="3"/>' +
    '<text x="420" y="72">single-mode: 9\u00b5m, laser, tens of km</text>' +
    '<text x="420" y="92">multi-mode: 50\u00b5m, LED, hundreds of m</text>' +
    '<text x="280" y="126" fill="var(--dim)">LC \u00b7 SC \u00b7 ST \u00b7 MPO connectors  |  SFP 1G \u00b7 SFP+ 10G \u00b7 QSFP28 100G</text>' + close;
  if(kind === "wireless-problem") return open +
    '<circle cx="120" cy="70" r="42" fill="none" stroke="var(--red)" stroke-dasharray="4 3"/>' +
    '<circle cx="190" cy="70" r="42" fill="none" stroke="var(--red)" stroke-dasharray="4 3"/>' +
    '<text x="155" y="26" fill="var(--red)">same channel = contention</text>' +
    '<text x="155" y="132" fill="var(--red)">both APs on ch 6</text>' +
    '<circle cx="370" cy="70" r="40" fill="none" stroke="var(--green)"/>' +
    '<circle cx="465" cy="70" r="40" fill="none" stroke="var(--green)"/>' +
    '<text x="370" y="74" fill="var(--green)">ch 1</text>' +
    '<text x="465" y="74" fill="var(--green)">ch 6</text>' +
    '<text x="418" y="26" fill="var(--green)">separated channels</text>' +
    '<text x="418" y="132" fill="var(--green)">2.4 GHz: only 1, 6, 11</text>' + close;
  if(kind === "netsec-problem") return open +
    '<path d="M280 20 L330 42 L330 80 Q330 108 280 124 Q230 108 230 80 L230 42 Z" fill="none" stroke="var(--green)" stroke-width="1.5"/>' +
    '<text x="280" y="62" fill="var(--green)">C I A</text>' +
    '<text x="280" y="82" fill="var(--dim)">confidentiality</text>' +
    '<text x="280" y="98" fill="var(--dim)">integrity \u00b7 availability</text>' +
    '<text x="95" y="50" fill="var(--text)">AAA</text>' +
    '<text x="95" y="70">authentication</text><text x="95" y="86">authorization</text><text x="95" y="102">accounting</text>' +
    '<text x="470" y="50" fill="var(--text)">defences</text>' +
    '<text x="470" y="70">port security \u00b7 802.1X</text><text x="470" y="86">DHCP snooping \u00b7 ACLs</text><text x="470" y="102">segmentation \u00b7 VPN</text>' + close;
  if(kind === "cloudwan-problem") return open +
    box(30, 40, 90, "IaaS") + box(140, 40, 90, "PaaS") + box(250, 40, 90, "SaaS") +
    '<text x="185" y="88" fill="var(--dim)">you manage less \u2192</text>' +
    '<line x1="30" y1="100" x2="340" y2="100" stroke="var(--amber)" stroke-width="1.5"/>' +
    '<text x="470" y="40" fill="var(--text)">WAN</text>' +
    '<text x="470" y="60">MPLS \u00b7 SD-WAN</text>' +
    '<text x="470" y="78">leased line \u00b7 DIA</text>' +
    '<text x="470" y="100" fill="var(--dim)">contended vs dedicated</text>' + close;
  if(kind === "troubleshooting-problem") return open +
    '<g font-size="10">' +
    '<text x="70" y="30" fill="var(--text)">1 identify</text>' +
    '<text x="70" y="50" fill="var(--text)">2 theorise</text>' +
    '<text x="70" y="70" fill="var(--text)">3 test theory</text>' +
    '<text x="70" y="90" fill="var(--text)">4 plan</text>' +
    '<text x="70" y="110" fill="var(--text)">5 implement / escalate</text>' +
    '<text x="70" y="130" fill="var(--amber)">6 verify FULL function</text>' +
    '<path d="M180 66 L180 46" stroke="var(--red)" stroke-width="1"/>' +
    '<text x="300" y="60" fill="var(--red)">theory wrong? back to step 2</text>' +
    '<text x="330" y="110" fill="var(--amber)">7 document \u2014 always tested</text>' +
    '<text x="330" y="30" fill="var(--dim)">divide and conquer:</text>' +
    '<text x="330" y="44" fill="var(--dim)">L1 \u2192 L2 \u2192 L3 \u2192 app</text>' +
    '</g>' + close;
  if(kind === "vc-problem") return open +
    box(40, 30, 90, "sw-1") + box(40, 78, 90, "sw-2") +
    '<text x="85" y="122" fill="var(--red)">2 configs, 2 IPs</text>' +
    '<text x="250" y="70" fill="var(--dim)">virtual-chassis</text>' +
    '<path d="M180 70 L320 70" stroke="var(--amber)" stroke-width="1.5"/>' +
    '<path d="M310 65 L320 70 L310 75" fill="none" stroke="var(--amber)" stroke-width="1.5"/>' +
    '<rect x="360" y="24" width="170" height="100" rx="6" fill="none" stroke="var(--green)" stroke-dasharray="5 3"/>' +
    '<text x="445" y="46" fill="var(--green)">one logical switch</text>' +
    '<text x="445" y="70">member 0 \u2014 master</text>' +
    '<text x="445" y="88">member 1 \u2014 backup</text>' +
    '<text x="445" y="112" fill="var(--dim)">ge-1/0/1 = member 1, port 1</text>' + close;
  return "";
}

function protoFindLink(typeA, typeB){
  for(var lid in links){
    var l = links[lid];
    var da = devices[l.a.dev], db = devices[l.b.dev];
    if(!da || !db) continue;
    if(da.type === typeA && db.type === typeB)
      return { pa: portXY(da, l.a.port), pb: portXY(db, l.b.port) };
    if(da.type === typeB && db.type === typeA)
      return { pa: portXY(db, l.b.port), pb: portXY(da, l.a.port) };
  }
  return null;
}
function protoVolley(steps, doneLabel, doneColor){
  var green = cssVar("--green", "#3ecf6e"), blue = cssVar("--blue", "#4a90d9");
  var i = 0;
  var next = function(){
    if(i >= steps.length){
      if(doneLabel){
        var last = steps[steps.length - 1];
        var mid = [(last.p[0][0] + last.p[1][0]) / 2, (last.p[0][1] + last.p[1][1]) / 2];
        floatLabel(mid[0], mid[1], doneLabel, doneColor || green);
        if(typeof SFX !== "undefined") SFX.commit();
      }
      return;
    }
    var st = steps[i];
    runDot(st.p, st.c || (i % 2 === 0 ? green : blue), function(){
      if(st.label) floatLabel(st.p[1][0], st.p[1][1], st.label, st.c || (i % 2 === 0 ? green : blue));
      i++;
      setTimeout(next, 240);
    });
    if(typeof SFX !== "undefined") SFX.blip();
  };
  next();
}
var protoAnims = {
  lacp: { need: "Cable two switches together first.", run: function(){
    var lk = protoFindLink("switch", "switch");
    if(!lk) return false;
    var f = [lk.pa, lk.pb], r = [lk.pb, lk.pa];
    protoVolley([
      { p: f, label: "LACPDU: I'm in ae0" }, { p: r, label: "LACPDU: me too" },
      { p: f, label: "LACPDU" }, { p: r, label: "LACPDU" },
    ], "Collecting distributing \u2713");
    return true;
  } },
  vlan: { need: "Cable two switches together first (the trunk).", run: function(){
    var lk = protoFindLink("switch", "switch");
    if(!lk) return false;
    protoVolley([
      { p: [lk.pa, lk.pb], label: "802.1Q tag added \u2192 stripped" },
      { p: [lk.pb, lk.pa], label: "tagged the other way too" },
    ], "hosts never see the tag");
    return true;
  } },
  rstp: { need: "Cable at least two switches together first.", run: function(){
    var lk = protoFindLink("switch", "switch");
    if(!lk) return false;
    var amber = cssVar("--amber", "#c99a3c");
    protoVolley([
      { p: [lk.pa, lk.pb], label: "BPDU: my root, my cost" },
      { p: [lk.pb, lk.pa], label: "BPDU: mine is better" },
    ], null);
    setTimeout(function(){
      var end = typeof NET !== "undefined" && NET.blocked && NET.blocked.size ? lk.pb : lk.pb;
      floatLabel(end[0], end[1], NET && NET.blocked && NET.blocked.size ? "loser port \u2192 BLK" : "election decides who forwards", amber);
    }, 1400);
    return true;
  } },
  dia: { need: "Cable a router to an ISP first (the handoff).", run: function(){
    var lk = protoFindLink("router", "isp");
    if(!lk) return false;
    protoVolley([
      { p: [lk.pa, lk.pb], label: "out: NAT'd to public address" },
      { p: [lk.pb, lk.pa], label: "reply finds its way back" },
    ], "handoff proven \u2713");
    return true;
  } },
  dhcp: { need: "Cable a host into a switch first.", run: function(){
    var lk = protoFindLink("host", "switch");
    if(!lk) return false;
    var f = [lk.pa, lk.pb], r = [lk.pb, lk.pa];
    protoVolley([
      { p: f, label: "DISCOVER" }, { p: r, label: "OFFER" },
      { p: f, label: "REQUEST" }, { p: r, label: "ACK + gateway + DNS" },
    ], "lease \u2713");
    return true;
  } },
  ospf: { need: "Cable two routers together first.", run: function(){
    var lk = protoFindLink("router", "router");
    if(!lk) return false;
    protoVolley([
      { p: [lk.pa, lk.pb], label: "hello (224.0.0.5)" },
      { p: [lk.pb, lk.pa], label: "hello \u2014 I hear you" },
      { p: [lk.pa, lk.pb], label: "database sync" },
    ], "adjacency Full \u2713");
    return true;
  } },
  bgp: { need: "Cable a router to an ISP first.", run: function(){
    var lk = protoFindLink("router", "isp");
    if(!lk) return false;
    protoVolley([
      { p: [lk.pa, lk.pb], label: "OPEN: I am AS 65010" },
      { p: [lk.pb, lk.pa], label: "OPEN: AS 65000, accepted" },
      { p: [lk.pa, lk.pb], label: "KEEPALIVE" },
      { p: [lk.pb, lk.pa], label: "0.0.0.0/0 [BGP/170]" },
    ], "Established \u2713");
    return true;
  } },
  vrrp: { need: "Cable two routers to the same switch first.", run: function(){
    var lk = protoFindLink("router", "switch");
    if(!lk) return false;
    protoVolley([
      { p: [lk.pa, lk.pb], label: "VRRP advert: I am master, priority 200" },
      { p: [lk.pb, lk.pa], label: "backup listens, stays silent" },
    ], "one virtual address, two routers");
    return true;
  } },
  ecmp: { need: "Cable a router to another router first.", run: function(){
    var lk = protoFindLink("router", "router");
    if(!lk) return false;
    protoVolley([
      { p: [lk.pa, lk.pb], label: "flow A hashes to path 1" },
      { p: [lk.pa, lk.pb], label: "flow B hashes to path 2" },
    ], "both links carrying, per flow");
    return true;
  } },
  vc: { need: "Cable two switches together first (the VCP links).", run: function(){
    var lk = protoFindLink("switch", "switch");
    if(!lk) return false;
    protoVolley([
      { p: [lk.pa, lk.pb], label: "VCP: member 0, routing-engine" },
      { p: [lk.pb, lk.pa], label: "VCP: member 1, routing-engine" },
      { p: [lk.pa, lk.pb], label: "election: lowest id wins" },
    ], "one logical switch");
    return true;
  } },
  ribfib: { need: "Cable a router to a switch or another router first.", run: function(){
    var lk = protoFindLink("router", "switch") || protoFindLink("router", "router") ||
             protoFindLink("switch", "switch");
    if(!lk) return false;
    protoVolley([
      { p: [lk.pa, lk.pb], label: "lookup: longest match in the forwarding table" },
      { p: [lk.pa, lk.pb], label: "resolved next hop \u2192 out this interface" },
    ], "forwarded by the forwarding table, not inet.0");
    return true;
  } },
  lldp: { need: "Cable two switches or routers together first.", run: function(){
    var lk = protoFindLink("switch", "switch") || protoFindLink("router", "switch");
    if(!lk) return false;
    protoVolley([
      { p: [lk.pa, lk.pb], label: "LLDP: I am sw-1, port ge-0/0/1" },
      { p: [lk.pb, lk.pa], label: "LLDP: I am sw-2, port ge-0/0/1" },
    ], "neighbours discovered");
    return true;
  } },
};
var PROTO_GLOW_TYPES = {
  lacp: ["switch"], vlan: ["switch"], rstp: ["switch"],
  dia: ["router", "isp"], dhcp: ["switch", "host"],
  ospf: ["router"], bgp: ["router", "isp"],
  filters: ["switch", "router"], maintenance: ["switch", "router"],
  vrrp: ["router"], ecmp: ["router"], lldp: ["switch", "router"],
  vc: ["switch"], ribfib: ["router", "switch"],
};
function protoGlow(guideId, on){
  if(typeof document.querySelectorAll !== "function") return;
  var types = PROTO_GLOW_TYPES[guideId] || [];
  for(var id in devices){
    if(types.indexOf(devices[id].type) === -1) continue;
    var g = document.querySelector('[data-dev="' + id + '"]');
    if(g) g.classList.toggle("pg-glow", !!on);
  }
}
function protoJumpToScenario(scenId){
  var idx = -1;
  for(var i = 0; i < SCENARIOS.length; i++) if(SCENARIOS[i].id === scenId) idx = i;
  if(idx === -1) return;
  gotoScenario(idx);
  if(typeof setTabletTab === "function") setTabletTab("scen");
}

var protoTimer = null;
function protoStopTimer(){ if(protoTimer){ clearInterval(protoTimer); protoTimer = null; } }

function renderProtoTab(){
  var box = document.getElementById("tab-proto");
  if(!box) return;
  protoStopTimer();
  box.innerHTML = "";
  if(protoView.page === "guide" && protoView.guide) renderProtoGuide(box, protoView.guide);
  else renderProtoList(box);
}

function renderProtoList(box){
  protoEl("h3", "pg-list-title", box, "Field guides");
  protoEl("p", "pg-list-sub", box, "One topic per page, always the same shape: the problem, how it works, what must be true first, how to prove it, what breaks it — and the answer you'd give out loud.");
  var exam = protoEl("div", "pg-exam-map", box);
  var EXAM_MAPS = {
    jncia: [
      ["Junos OS fundamentals", "junos-arch guide + show system processes on any device"],
      ["CLI & configuration basics", "the whole lab — plus commit/rollback in scenarios 4\u20135 and show system commit"],
      ["Operational monitoring", "show commands everywhere; counters + gremlin hunts (Lab menu)"],
      ["Routing fundamentals", "OSPF + BGP guides, static routes in the DIA guide, route preference in the numbers"],
      ["Routing policy & firewall filters", "filters guide — with a live build-and-block exercise"],
      ["Networking fundamentals", "OSI guide + the subnetting drill"],
    ],
    netplus: [
      ["Networking concepts", "OSI, subnetting drill, and the cloud/virtualization/WAN guide"],
      ["Network implementation", "VLANs, RSTP, LACP, ECMP, VRRP and the wireless guide — all with live scenarios"],
      ["Network operations", "cabling & media, LLDP neighbour discovery, DHCP, and the DIA delivery chain"],
      ["Network security", "network security concepts + the hands-on firewall filters exercise"],
      ["Network troubleshooting", "the 7-step methodology guide, plus tickets, gremlins and senior incidents"],
    ],
  };
  var trackId = typeof activeTrackId === "function" ? activeTrackId() : "jncia";
  var trackName = typeof activeTrack === "function" ? activeTrack().name : "JNCIA-Junos";
  protoEl("b", null, exam, trackName + " coverage map");
  (EXAM_MAPS[trackId] || EXAM_MAPS.jncia).forEach(function(r){
    var row = protoEl("div", "pg-exam-row", exam);
    protoEl("span", "pg-exam-dom", row, r[0]);
    protoEl("span", null, row, r[1]);
  });
  if(typeof courseDomainStats === "function"){
    var st = courseDomainStats();
    var rd = protoEl("div", "pg-exam-ready", exam);
    Object.keys(st).forEach(function(dom){
      var d = st[dom];
      var chip = protoEl("span", "pg-ready-chip" + (d.done >= d.total ? " pg-ready-done" : ""), rd,
        dom.split(" ")[0] + " " + d.done + "/" + d.total);
      chip.title = dom;
    });
  }
  var onPath = {};
  if(typeof COURSE !== "undefined")
    COURSE.forEach(function(u){ if(u.g) onPath[u.g] = true; });
  var groups = [
    ["On your " + trackName + " path", PROTO_GUIDES.filter(function(g){ return onPath[g.id]; })],
    ["Exam fundamentals", PROTO_GUIDES.filter(function(g){ return !onPath[g.id] && /JNCIA|Network\+/.test(g.tag); })],
    ["Other protocols", PROTO_GUIDES.filter(function(g){ return !onPath[g.id] && !/JNCIA|Network\+/.test(g.tag); })],
  ].filter(function(gr){ return gr[1].length; });
  groups.forEach(function(gr){
    protoEl("div", "pg-group-h", box, gr[0]);
    gr[1].forEach(function(g){
    var card = protoEl("div", "pg-card" + (g.ready ? "" : " pg-card-soon"), box);
    var top = protoEl("div", "pg-card-top", card);
    protoEl("b", null, top, g.title);
    protoEl("span", "pg-tag", top, g.tag);
    var firstSentence = function(t){
      var s2 = Array.isArray(t) ? (t[0] || "") : t;
      return s2.split(". ")[0] + ".";
    };
    protoEl("div", "pg-card-body", card, g.ready ? firstSentence(g.problem.text) : g.teaser);
    if(g.ready){
      card.onclick = function(){ protoView = { page: "guide", guide: g }; renderProtoTab(); };
    } else {
      protoEl("div", "pg-soon", card, "coming soon");
    }
    });
  });
}

function renderProtoGuide(box, g){
  var back = protoEl("button", "pg-back", box, "\u25c2 All protocols");
  back.onclick = function(){ protoStopTimer(); protoView = { page: "list", guide: null }; renderProtoTab(); };
  protoEl("h3", "pg-title", box, g.title);
  if(typeof prepGuideBanner === "function"){ var pbn = prepGuideBanner(g); if(pbn) box.appendChild(pbn); }
  var n = 0;
  var TIER_GLYPH = {
    lead: '<svg viewBox="0 0 14 14"><path d="M2 3.5 Q7 1.5 12 3.5 L12 11 Q7 9.5 2 11 Z" fill="none" stroke="currentColor" stroke-width="1"/><path d="M7 2.2 L7 10.2" stroke="currentColor" stroke-width="1"/></svg>',
    action: '<svg viewBox="0 0 14 14"><path d="M3 2 L11 7 L3 12 Z" fill="currentColor"/></svg>',
    reference: '<svg viewBox="0 0 14 14"><rect x="2.5" y="2.5" width="9" height="9" fill="none" stroke="currentColor" stroke-width="1"/><path d="M2.5 6 L11.5 6 M6 2.5 L6 11.5" stroke="currentColor" stroke-width=".8"/></svg>',
    answer: '<svg viewBox="0 0 14 14"><path d="M3 4 Q3 2 5 2 L5 5 Q5 6.3 3.7 6.3 L3 6.3" fill="none" stroke="currentColor" stroke-width="1"/><path d="M8 4 Q8 2 10 2 L10 5 Q10 6.3 8.7 6.3 L8 6.3" fill="none" stroke="currentColor" stroke-width="1"/></svg>',
    quiz: '<svg viewBox="0 0 14 14"><circle cx="7" cy="7" r="5" fill="none" stroke="currentColor" stroke-width="1"/><circle cx="7" cy="7" r="1.3" fill="currentColor"/></svg>',
  };
  var sec = function(title, tier){
    n++;
    tier = tier || "reference";
    var d = protoEl("div", "pg-sec pg-tier-" + tier, box);
    var h = protoEl("div", "pg-sec-h", d);
    var ic = document.createElement("span");
    ic.className = "pg-sec-icon";
    ic.innerHTML = TIER_GLYPH[tier] || TIER_GLYPH.reference;
    h.appendChild(ic);
    var lbl = document.createElement("span");
    lbl.className = "pg-sec-label";
    lbl.textContent = n + " \u00b7 " + title;
    h.appendChild(lbl);
    return d;
  };

  var paras = function(box2, t){
    (Array.isArray(t) ? t : [t]).forEach(function(x){ protoEl("p", null, box2, x); });
  };
  var s1 = sec("The problem it solves", "lead");
  paras(s1, g.problem.text);
  if(g.problem.svg){
    var holder = protoEl("div", null, s1);
    holder.innerHTML = protoSvg(g.problem.svg);
  }

  var s2 = sec("How it works", "lead");
  paras(s2, g.how.text);
  var anim = protoAnims[g.id];
  if(anim){
    var ab = protoEl("button", "pg-anim-btn", s2, "\u25b6 Animate this on my canvas");
    var note = protoEl("div", "pg-anim-note", s2, "");
    ab.onclick = function(){
      var ok = anim.run();
      note.textContent = ok ? "Watch the canvas." : anim.need;
    };
  }

  var rows = [];
  if(g.prereqs && g.prereqs.length){
  var s3 = sec("Prerequisites \u2014 live from YOUR lab", "action");
  protoEl("p", "pg-sub", s3, "These check your actual canvas and configs, and update as you work:");
  var list = protoEl("div", "pg-prereqs", s3);
  rows = g.prereqs.map(function(p){
    var row = protoEl("div", "obj pg-linked", list);
    protoEl("div", "dot", row);
    protoEl("span", null, row, p.desc);
    row.onmouseenter = function(){ protoGlow(g.id, true); };
    row.onmouseleave = function(){ protoGlow(g.id, false); };
    return { row: row, test: p.test, was: false };
  });
  var refresh = function(first){
    rows.forEach(function(r){
      var ok = false;
      try{ ok = !!r.test(); }catch(e){}
      r.row.className = "obj" + (ok ? " done" : "");
      if(!first && ok && !r.was && typeof SFX !== "undefined") SFX.ding();
      r.was = ok;
    });
  };
  refresh(true);
  protoTimer = setInterval(function(){
    var tp = document.getElementById("tab-proto");
    if(!tp || tp.style.display === "none"){ protoStopTimer(); return; }
    if(document.hidden || (typeof tabletEl !== "undefined" && tabletEl && !tabletEl.classList.contains("open"))) return;
    refresh(false);
  }, 1200);
  }

  if(g.drill === "subnet"){
    var sd = sec("The drill \u2014 make it automatic", "action");
    var q = null, streak = 0;
    try{ streak = parseInt(localStorage.getItem("junoslab-subnet-streak") || "0", 10); }catch(e){}
    var head = protoEl("div", "pg-drill-q", sd, "");
    var form = protoEl("div", "pg-drill-form", sd);
    var mk = function(label){
      var w = protoEl("label", "pg-drill-field", form);
      protoEl("span", null, w, label);
      var inp = document.createElement("input");
      inp.type = "text"; inp.autocomplete = "off"; inp.spellcheck = false;
      w.appendChild(inp);
      return inp;
    };
    var fNet = mk("network"), fBc = mk("broadcast"), fN = mk("usable hosts");
    var fb = protoEl("div", "pg-drill-fb", sd, "");
    var sk = protoEl("div", "pg-drill-streak", sd, "streak: " + streak);
    var newQ = function(){
      q = subnetDrillQ();
      head.textContent = q.ip + "/" + q.bits + "  \u2014  network, broadcast, usable hosts?";
      [fNet, fBc, fN].forEach(function(i){ i.value = ""; i.className = ""; });
      fb.textContent = "";
      fNet.focus && fNet.focus();
    };
    var checkBtn = protoEl("button", "pg-anim-btn", sd, "Check");
    var nextBtn = protoEl("button", "pg-anim-btn", sd, "New question");
    checkBtn.onclick = function(){
      if(!q) return;
      var okNet = fNet.value.trim() === q.ans.network;
      var okBc = fBc.value.trim() === q.ans.broadcast;
      var okN = parseInt(fN.value.trim(), 10) === q.ans.usable;
      fNet.className = okNet ? "pg-q-right" : "pg-q-wrong";
      fBc.className = okBc ? "pg-q-right" : "pg-q-wrong";
      fN.className = okN ? "pg-q-right" : "pg-q-wrong";
      if(okNet && okBc && okN){
        streak++;
        fb.innerHTML = svgMark("check") + " all three \u2014 that's the exam speed building";
        if(typeof SFX !== "undefined") SFX.ding();
      } else {
        streak = 0;
        var steps = subnetSteps(q.ip, q.bits);
        fb.innerHTML = "";
        var method = protoEl("div", "pg-drill-method", fb, steps.text);
        var ans = protoEl("div", "pg-drill-ans", fb,
          "\u2192 network " + q.ans.network + " \u00b7 broadcast " + q.ans.broadcast + " \u00b7 " +
          q.ans.usable + " usable hosts (mask " + q.ans.mask + ")");
        if(typeof SFX !== "undefined") SFX.womp();
      }
      try{ localStorage.setItem("junoslab-subnet-streak", String(streak)); }catch(e){}
      sk.textContent = "streak: " + streak;
    };
    nextBtn.onclick = newQ;
    newQ();
  }
  if(g.cfg){
    var s4 = sec("Configure it \u2014 the exact commands", "action");
    g.cfg.forEach(function(c){
      var row = protoEl("div", "pg-verify", s4);
      protoEl("code", null, row, c[0]);
      protoEl("div", null, row, c[1]);
    });
  }
  if(g.try && g.try.length){
    var st = sec("Try it right now", "action");
    protoEl("p", "pg-sub", st, "Each button runs the command on a device on your canvas and opens its terminal \u2014 read the real output next to this guide:");
    g.try.forEach(function(tr){
      var row = protoEl("div", "pg-try", st);
      var b = protoEl("button", "pg-try-btn", row, "\u25b8 " + tr[0]);
      protoEl("div", "pg-try-note", row, tr[1]);
      b.onclick = function(){
        var types = PROTO_GLOW_TYPES[g.id] || ["switch", "router"];
        var dev = devices[activeDevice];
        if(!dev || types.indexOf(dev.type) === -1)
          dev = Object.values(devices).find(function(d){ return types.indexOf(d.type) !== -1; });
        if(!dev){
          modalConfirm("No device yet", "Place a " + types[0] + " first (Add menu), then try again.", "OK");
          return;
        }
        openCli(dev.id);
        runCliCommand(dev, tr[0], false);
        if(typeof SFX !== "undefined") SFX.tick();
      };
    });
  }

  if(g.nums){
    var s5 = sec("The numbers to know", "reference");
    var tbl = protoEl("div", "pg-nums", s5);
    g.nums.forEach(function(r){
      var row = protoEl("div", "pg-num-row", tbl);
      protoEl("b", "pg-num-val", row, r[0]);
      protoEl("span", null, row, r[1]);
    });
  }

  var s6 = sec("Verify it", "reference");
  g.verify.forEach(function(v){
    var row = protoEl("div", "pg-verify", s6);
    protoEl("code", null, row, v[0]);
    protoEl("div", null, row, v[1]);
  });

  var s7 = sec("What breaks it", "reference");
  g.breaks.forEach(function(b){ protoEl("div", "pg-break", s7, "\u2715 " + b); });

  if(g.els){
    var s8 = sec("Legacy vs current CLI (the ELS split)", "reference");
    protoEl("p", "pg-sub", s8, "Junos renamed parts of the switching CLI around 12.3/13.x (\u201cEnhanced Layer 2 Software\u201d). This lab teaches current ELS syntax \u2014 the EX4300 dialect. On an older box you may meet:");
    g.els.forEach(function(r){
      var row = protoEl("div", "pg-verify", s8);
      protoEl("code", null, row, r[0]);
      protoEl("div", null, row, r[1]);
    });
    if(g.id === "lacp" && typeof strictOn === "function"){
      var wrap = protoEl("label", "pg-strict", s8);
      var cb = document.createElement("input");
      cb.type = "checkbox";
      cb.checked = strictOn();
      cb.onchange = function(){
        setStrict(cb.checked);
        if(typeof SFX !== "undefined") SFX.tick();
      };
      wrap.appendChild(cb);
      protoEl("span", null, wrap, " Strict real-Junos mode — ae bundles refuse to form until chassis aggregated-devices is configured, exactly like a real EX. Commit warns you when a bundle is orphaned. Applies lab-wide, survives refresh.");
    }
  }

  if(g.real && g.real.length){
    var sr = sec("On your real EX4300", "reference");
    g.real.forEach(function(r){ protoEl("div", "pg-real", sr, r); });
  }
  var s9 = sec("The 30-second answer", "answer");
  protoEl("p", "pg-answer", s9, "\u201c" + g.answer + "\u201d");

  var s10 = sec("Check yourself", "quiz");
  g.quiz.forEach(function(q, qi){
    var qbox = protoEl("div", "pg-q", s10);
    protoEl("div", "pg-q-text", qbox, (qi + 1) + ". " + q.q);
    var why = null;
    var order = q.opts.map(function(_, k){ return k; });
    for(var k = order.length - 1; k > 0; k--){ var j = Math.floor(Math.random() * (k + 1)); var tmp = order[k]; order[k] = order[j]; order[j] = tmp; }
    order.forEach(function(oi){
      var opt = q.opts[oi];
      var b = protoEl("button", "pg-q-opt", qbox, opt);
      b.onclick = function(){
        var correct = oi === q.right;
        b.classList.add(correct ? "pg-q-right" : "pg-q-wrong");
        if(typeof prepRecord === "function" && !qbox.prepRecorded){ qbox.prepRecorded = true; prepRecord("g:" + g.id + ":" + qi, correct, "guide"); }
        if(correct && typeof markQuizDone === "function"){
          var wasNew = !quizDoneSet(g.id).has(String(qi));
          markQuizDone(g.id, qi);
          if(wasNew && typeof awardXp === "function"){
            awardXp(4, g.title + " quiz");
            if(g.quiz && quizDoneSet(g.id).size >= g.quiz.length) awardXp(20, g.title + " mastered");
          }
          if(typeof renderCourseBar === "function") renderCourseBar();
        }
        if(typeof SFX !== "undefined") (correct ? SFX.ding : SFX.womp)();
        if(!why) why = protoEl("div", "pg-q-why", qbox, "");
        why.innerHTML = (correct ? svgMark("check") + " " : "Not quite \u2014 ") + q.why;
        if(correct){
          qbox.querySelectorAll(".pg-q-opt").forEach(function(x){ x.disabled = true; });
        }
      };
    });
  });

  if(typeof prepGuideCheckButton === "function"){
    var cb = prepGuideCheckButton(g);
    if(cb) box.appendChild(cb);
  }
  if(g.scenarioId){
    var pb = protoEl("button", "pg-practice", box, "Practice this → scenario");
    pb.onclick = function(){ protoJumpToScenario(g.scenarioId); };
  }
}
