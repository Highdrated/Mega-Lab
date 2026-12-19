/* ============================================================
   SCENARIO HELPERS
   ============================================================ */
function devsBy(type){ return Object.values(devices).filter(d => d.type === type); }
function byName(n){ return Object.values(devices).find(d => d.name === n); }
function pingOk(devOrName, ip){
  const d = typeof devOrName === "string" ? byName(devOrName) : devOrName;
  if(!d || !validIp(ip || "")) return false;
  return pingRun(d, ip, {}).ok;
}
function hostAccessVlan(h){
  const entry = linksOf(h.id, "eth0")[0];
  if(!entry) return null;
  const l = entry[1];
  const other = l.a.dev === h.id ? l.b : l.a;
  const sw = devices[other.dev];
  if(!sw || sw.type !== "switch") return null;
  const pc = D(sw).portCfg[other.port];
  if(!pc) return null;
  return pc.mode === "access" ? (pc.vlanNames[0] || null) : null;
}
function carriesTraffic(l){ return !!l && l.kind !== "console"; }
function hostOnSwitch(h){
  return linksOf(h.id, "eth0").some(([id, l]) => {
    const other = l.a.dev === h.id ? l.b : l.a;
    return carriesTraffic(l) && devices[other.dev] && devices[other.dev].type === "switch";
  });
}
function nonDefaultVlans(sw){ return Object.keys(D(sw).vlans).filter(v => v !== "default"); }

/* run real config commands + commit on a device (used by scenario setups) */
function cfgDo(devId, cmds){
  const dev = devices[devId];
  dev.cli.mode = "cfg"; dev.cli.editKeys = [];
  for(const c of cmds) cfgExec(dev, c);
  const out = commitCmd(dev, []);
  dev.cli.mode = "op";
  return out;
}
function hostSet(devId, ip, bits, gw){
  const dev = devices[devId];
  dev.cfg.ip = ip; dev.cfg.bits = bits; dev.cfg.gw = gw || null;
}
function cable(aDev, aPort, bDev, bPort, kind){
  links[uid("lk")] = { a: { dev: aDev, port: aPort }, b: { dev: bDev, port: bPort }, kind: kind || "lan" };
}
function wipeLab(){
  devices = {}; links = {}; zones = {}; nextId = 1; openTabs = []; activeDevice = null;
}

/* ============================================================
   SCENARIOS
   ============================================================ */
let SETUP_BUSY = 0;
const SCENARIOS = [
  {
    id: "basic-connect",
    title: "1. Basic Connectivity",
    desc: "Get two office PCs talking through a switch: add one Windows PC and one Mac. No VLANs, no tricks, just prove the plumbing works.",
    checks: [
      { desc: "At least 1 switch and 2 hosts placed (one Windows PC and one Mac)",
        why: "Ping needs at least two endpoints and something to switch frames between them — this is the minimum topology any test can run on.",
        test: () => devsBy("switch").length >= 1 && devsBy("host").length >= 2 },
      { desc: "Both PCs cabled into the switch",
        why: "An uncabled port carries nothing. Physical connectivity always comes before configuration — Junos can't route packets down a wire that isn't there.",
        test: () => devsBy("host").length >= 2 && devsBy("host").every(hostOnSwitch) },
      { desc: "Both PCs have an IP in the same /24",
        why: "Two hosts can only ARP for each other directly if they believe they're on the same subnet — different subnets would need a router, not a switch.",
        test: () => { const hs = devsBy("host").filter(h => h.cfg.ip);
          return hs.length >= 2 && new Set(hs.map(h => networkOf(h.cfg.ip, 24))).size === 1; } },
      { desc: "ping succeeds between the two PCs",
        why: "This is the actual proof. Cabling and addressing can look correct and still not work — ping is the only check that confirms it.",
        test: () => { const hs = devsBy("host").filter(h => h.cfg.ip);
          return hs.length >= 2 && pingOk(hs[0], hs[1].cfg.ip); } },
    ],
    hints: [
      "Add a switch, then Add > Host twice: choose Windows PC for the first and Mac for the second, because office users sit behind those. If you chose Brand new, in the box, press the PWR button on the switch first: new hardware arrives switched off. Then open the Connect menu, choose LAN / Data (not Console, which is a serial lead and carries no network traffic), and wire each PC to a numbered port on the switch.",
      "Both PCs need an address, each in its own system's words. On the Windows PC: netsh interface ip set address \"Ethernet\" static 10.0.0.1 255.255.255.0. On the Mac: sudo ipconfig set en0 MANUAL 10.0.0.2 255.255.255.0. Type help on a PC if you forget.",
      "If ping still fails: show interfaces terse on the switch — are both ports up, and in the same VLAN (default is fine)?",
    ],
  },
  {
    id: "vlan-split",
    title: "3. VLAN Isolation",
    desc: "Two office PCs (add one Windows PC and one Mac), one switch, different VLANs. The goal is for the ping to FAIL: that is success here. Start here: place one switch, a Windows PC and a Mac, and cable each PC to a switch port.",
    checks: [
      { desc: "Two VLANs exist on a switch (not counting default)",
        why: "Each VLAN is its own separate network inside the switch. Without a second VLAN every port shares one network and there is nothing to keep apart.",
        test: () => devsBy("switch").some(sw => nonDefaultVlans(sw).length >= 2) },
      { desc: "The Windows PC and the Mac sit on access ports in different VLANs",
        why: "The switch decides the VLAN by the port a PC is plugged into. The PC itself never knows. Without each port in its own VLAN both PCs stay together in the default VLAN and the ping keeps working.",
        test: () => { const hs = devsBy("host");
          if(hs.length < 2) return false;
          const vs = hs.map(hostAccessVlan).filter(Boolean);
          return vs.length >= 2 && new Set(vs).size >= 2; } },
      { desc: "Both PCs have IPs configured",
        why: "Both PCs get addresses in the same subnet on purpose. Without that, the ping would fail because of the addresses and prove nothing about the VLANs.",
        test: () => devsBy("host").filter(h => h.cfg.ip).length >= 2 },
      { desc: "Ping between them correctly fails (proves the isolation)",
        why: "The failing ping is the proof that the wall is real. Without testing it you only know the VLANs are configured, not that they block anything.",
        test: () => { const hs = devsBy("host").filter(h => h.cfg.ip);
          if(hs.length < 2) return false;
          if(new Set(hs.map(hostAccessVlan).filter(Boolean)).size < 2) return false;
          return !pingOk(hs[0], hs[1].cfg.ip); } },
    ],
    hints: [
      "A VLAN is a private room inside the switch: ports in different rooms cannot hear each other. Build first: one switch, the Windows PC on ge-0/0/0, the Mac on ge-0/0/1. A brand-new switch needs scenario 2 first (name, root password, commit).",
      "Make the two rooms. On the switch type configure, then set vlans staff vlan-id 10, then set vlans guest vlan-id 20.",
      "Put each PC's port in a room. The pattern is set interfaces ge-0/0/0 unit 0 family ethernet-switching vlan members staff, and the same for ge-0/0/1 with guest, then commit. Type set interfaces ge-0/0/0 ? and let the CLI walk you there.",
      "Give both PCs an address in the same subnet anyway. Windows PC: netsh interface ip set address \"Ethernet\" static 10.0.0.1 255.255.255.0. Mac: sudo ipconfig set en0 MANUAL 10.0.0.2 255.255.255.0.",
      "Now ping 10.0.0.2 from the Windows PC. It must fail, and that is the pass: same wire, same subnet, still unreachable. If it answers, run show vlans on the switch and check which port landed in which VLAN.",
    ],
  },
  {
    id: "rename-switch",
    title: "2. Day-Zero Basics",
    desc: "Every deployment starts here. Add one switch and choose Brand new, in the box, so you see the real first day. Get to its Junos prompt the way you did in scenario 1b, go into configuration mode, give it a name and a root password, and commit. Nothing you type is real until you commit.",
    checks: [
      { desc: "A switch has a root password set",
        why: "A factory-fresh switch lets anyone log in as root with no password. Without setting one, Junos refuses your very first commit, so nothing else can be saved either.",
        test: () => devsBy("switch").some(sw => cfgGet(sw.config, ["system", "root-authentication"])) },
      { desc: "A switch has a committed host-name",
        why: "Junos edits a candidate configuration, and commit is what makes it active. Without the commit your typing is only a draft, and the switch keeps behaving as before.",
        test: () => devsBy("switch").some(sw => cfgGet(sw.config, ["system", "host-name"])) },
    ],
    hints: [
      "Two modes, two prompts. root> is operational mode: looking and testing. Type configure and the prompt becomes root# : configuration mode, where set and commit live. Typing set at the > prompt is refused.",
      "Junos commands are words separated by spaces, each word one level deeper: set, system, host-name, then the value. Type set system host-name rack1-access. The canvas label has not changed yet. Run show | compare to see your pending change.",
      "Now commit. On a factory-fresh switch it is refused, and the error names what is missing. Type set system root-authentication plain-text-password, press Enter, then type a password twice.",
      "commit again. This time it completes, and the label on the canvas changes the moment it does. These three steps, name, root password, commit, are the start of every new switch from here on.",
    ],
  },
  {
    id: "access-distribution",
    title: "4. Access → Distribution Uplink",
    desc: "Classic datacenter shape: a distribution switch uplinked to an access switch, with two office PCs off the switches. Add one Windows PC and one Mac.",
    checks: [
      { desc: "2 switches cabled to each other (the uplink)",
        why: "This cable is the uplink — the one link every host on the access switch depends on to reach anything beyond it.",
        test: () => Object.values(links).some(l => carriesTraffic(l) &&
          devices[l.a.dev] && devices[l.b.dev] &&
          devices[l.a.dev].type === "switch" && devices[l.b.dev].type === "switch") },
      { desc: "At least 2 hosts hanging off the switches (one Windows PC and one Mac)",
        why: "You need traffic to actually cross the uplink to prove it works, not just exist.",
        test: () => devsBy("host").filter(hostOnSwitch).length >= 2 },
      { desc: "The two PCs share one subnet and ping across the uplink",
        why: "This is the real test: the uplink isn't just plugged in, it's actually carrying traffic between two separate switches.",
        test: () => { const hs = devsBy("host").filter(h => h.cfg.ip);
          return hs.length >= 2 && pingOk(hs[0], hs[1].cfg.ip); } },
      { desc: "Both switches renamed to something real (committed host-name)",
        why: "In a real rack, an unlabelled switch is a liability at 2 AM. Naming devices the moment you deploy them is basic hygiene, not decoration.",
        test: () => devsBy("switch").filter(sw => cfgGet(sw.config, ["system", "host-name"])).length >= 2 },
    ],
    hints: [
      "Two switches, one cable between them: that is your uplink. Add a Windows PC and a Mac (Add > Host) and plug one into each switch with a LAN / Data cable, so the ping has to cross the uplink.",
      "Factory-default ports are access ports in vlan default, so the PCs ping as soon as cables and addresses are right. Windows PC: netsh interface ip set address \"Ethernet\" static 10.0.0.1 255.255.255.0. Mac: sudo ipconfig set en0 MANUAL 10.0.0.2 255.255.255.0.",
      "Rename both switches like rack labels (dist-1, acc-1) — set system host-name, commit.",
    ],
  },
  {
    id: "isp-onboarding",
    title: "5. Onboard a Client via ISP",
    desc: "A router with a WAN link to an ISP and a LAN link into your switch. Get a brand-new client PC (add a Windows PC) to the internet, and try pinging 8.8.8.8 once it all works. Start here: place a router, an ISP, a switch and a Windows PC. Cable router ge-0/0/0 to the ISP, router ge-0/0/1 to the switch, and the PC to the switch.",
    checks: [
      { desc: "1 router, 1 ISP node, 1 switch, 1 host placed (the client is a Windows PC)",
        why: "This is the smallest chain an internet handoff needs: a provider, a router, a switch and a user. Without any one of them there is no path from the PC to the internet.",
        test: () => devsBy("router").length >= 1 && devsBy("isp").length >= 1 &&
                    devsBy("switch").length >= 1 && devsBy("host").length >= 1 },
      { desc: "Router cabled to both the ISP and the switch",
        why: "The router is the border between your network and the provider's, so it needs a cable on each side. Without both cables traffic has no way to cross.",
        test: () => { const rt = devsBy("router")[0];
          if(!rt) return false;
          const touches = t => Object.values(links).some(l =>
            [l.a, l.b].some(e => e.dev === rt.id) && [l.a, l.b].some(e => devices[e.dev] && devices[e.dev].type === t));
          return touches("isp") && touches("switch"); } },
      { desc: "Router has an address on both WAN and LAN interfaces",
        why: "An interface only speaks IP once it has an address. Without an address on both sides the router cannot talk to the provider or to the office.",
        test: () => devsBy("router").some(rt => Object.keys(D(rt).l3ports).length >= 2) },
      { desc: "Router has a default route (0.0.0.0/0) at the ISP",
        why: "Without a default route, the router has no idea where to send traffic for destinations it doesn't specifically know — which is almost the entire internet.",
        test: () => devsBy("router").some(rt => D(rt).routes.some(r => r.net === "0.0.0.0" && r.bits === 0)) },
      { desc: "The client PC (with a gateway set) pings the ISP",
        why: "This proves the office side and the line before NAT is added. Without this step a later failure could be the cabling, the gateway or the NAT, and you could not tell which.",
        test: () => { const isp = devsBy("isp")[0];
          const h = devsBy("host").find(x => x.cfg.ip);
          return isp && h && pingOk(h, isp.cfg.ip); } },
      { desc: "Source NAT configured on the router (the internet won't answer 192.168.x)",
        why: "The internet has no route back to a private address. Without NAT the ping leaves fine and the reply never comes back.",
        test: () => devsBy("router").some(rt => (D(rt).natRules || []).length > 0) },
      { desc: "The client PC reaches the internet (ping 8.8.8.8)",
        why: "This is what the customer pays for. Without this final ping you have only proven the parts, not the service.",
        test: () => { const h = devsBy("host").find(x => x.cfg.ip);
          return h && pingOk(h, "8.8.8.8"); } },
    ],
    hints: [
      "Layout, left to right: Windows PC, switch, router, ISP. The client is an office user, so pick Windows PC under Add > Host. Cable it all first.",
      "The router needs one address per side, as in scenario 4c. WAN, in the same /30 as the ISP: set interfaces ge-0/0/0 unit 0 family inet address 203.0.113.2/30. LAN, the gateway for the office: set interfaces ge-0/0/1 unit 0 family inet address 192.168.10.1/24.",
      "Everything the router does not know goes to the provider: set routing-options static route 0.0.0.0/0 next-hop 203.0.113.1, then commit.",
      "The client PC needs an address in the LAN subnet and the router as its gateway. Windows takes both in one line: netsh interface ip set address \"Ethernet\" static 192.168.10.20 255.255.255.0 192.168.10.1. With no gateway the PC cannot leave its own subnet.",
      "Pinging the ISP works but 8.8.8.8 does not: the internet has no way back to a private 192.168 address. NAT fixes that by swapping the PC's address for the router's public one on the way out. It is four lines, and all four start with set security nat source rule-set OFFICE.",
      "First say from where to where, LAN to WAN: set security nat source rule-set OFFICE from interface ge-0/0/1.0, then set security nat source rule-set OFFICE to interface ge-0/0/0.0.",
      "Then say which traffic and what to do with it: set security nat source rule-set OFFICE rule R1 match source-address 192.168.10.0/24, then set security nat source rule-set OFFICE rule R1 then source-nat interface. Commit, ping 8.8.8.8 from the PC and watch the NAT tag on the animation.",
    ],
  },
  {
    id: "interconnect-recovery",
    title: "6. Site Interconnect Recovery",
    desc: "Two sites, one interconnect, and a ticket: 'site B unreachable'. Bring the link back AND prove it end-to-end — a green port LED is not proof.",
    setup(){
      const swA = makeSwitch(120, 120, 8); cfgDo(swA, ["set system host-name site-a-acc1"]);
      const swB = makeSwitch(520, 120, 8); cfgDo(swB, ["set system host-name site-b-acc1"]);
      const hA = makeHost(120, 300); devices[hA].name = "site-a-mgmt"; hostSet(hA, "10.10.10.1", 24);
      const hB = makeHost(520, 300); devices[hB].name = "site-b-mgmt"; hostSet(hB, "10.10.10.2", 24);
      cable(hA, "eth0", swA, "ge-0/0/1");
      cable(hB, "eth0", swB, "ge-0/0/1");
      cable(swA, "ge-0/0/0", swB, "ge-0/0/0", "remote");
      cfgDo(swA, ["set interfaces ge-0/0/0 disable"]);
    },
    checks: [
      { desc: "Both sites placed with the interconnect between them",
        why: "Reproducing the exact topology behind a real ticket is the first step of any investigation — you can't diagnose what you haven't built.",
        test: () => byName("site-a-acc1") && byName("site-b-acc1") },
      { desc: "The interconnect port is admin-up on both ends",
        why: "An interconnect has two owners and two ends — checking only your own side is how half of these tickets get closed and reopened an hour later.",
        test: () => { const a = byName("site-a-acc1"), b = byName("site-b-acc1");
          return a && b && !D(a).portCfg["ge-0/0/0"].disabled && !D(b).portCfg["ge-0/0/0"].disabled; } },
      { desc: "site-a-mgmt pings site-b-mgmt across the interconnect",
        why: "A port showing 'up' proves the physical layer only. Traffic actually crossing the link is the only proof the ticket is truly resolved.",
        test: () => pingOk("site-a-mgmt", "10.10.10.2") },
    ],
    hints: [
      "Load the setup — the interconnect arrives down, like the ticket says.",
      "On site-a-acc1: show interfaces terse. One port is admin down.",
      "configure, then delete interfaces ge-0/0/0 disable, commit. Check BOTH ends — interconnects have two sides.",
      "Now prove it: from site-a-mgmt's shell, ping 10.10.10.2. Link light ≠ connectivity.",
    ],
  },
  {
    id: "access-control-segment",
    title: "7. Physical Access-Control Segment",
    desc: "Door controllers share switches with client gear but live walled off in their own VLAN. Ops needs to reach them; clients must not. Start here: place one switch and three hosts (a Windows client PC, a Linux access-panel and a Linux ops host), and cable all three to the switch.",
    checks: [
      { desc: "Switch has a client VLAN and a separate security VLAN",
        why: "Sharing a switch does not have to mean sharing a network: a VLAN walls the security gear off. Without it every client PC can talk to the door controllers.",
        test: () => devsBy("switch").some(sw => nonDefaultVlans(sw).length >= 2) },
      { desc: "3 hosts placed: a client PC (Windows), an access-panel (Linux, door controllers are small Linux boxes) and an ops host (Linux, the engineer's own machine)",
        why: "One machine stands for each role: the client that must be blocked, the panel to protect and the ops team that needs access. Without all three you cannot test both sides of the wall.",
        test: () => devsBy("host").length >= 3 },
      { desc: "The ops host shares the access-panel's VLAN (non-default)",
        why: "Ops manages the panel, so ops must be inside the panel's VLAN. Without that, the wall you built against clients locks out your own team too.",
        test: () => { const hs = devsBy("host");
          if(hs.length < 3) return false;
          const vs = hs.map(hostAccessVlan);
          return hs.some((h1, i) => hs.some((h2, j) =>
            i !== j && vs[i] && vs[i] === vs[j] && vs[i] !== "default")); } },
      { desc: "The client PC CANNOT reach the access-panel",
        why: "This is the security requirement itself. Without testing it, the wall is only a hope.",
        test: () => { const hs = devsBy("host").filter(h => h.cfg.ip);
          if(hs.length < 3) return false;
          for(const h1 of hs) for(const h2 of hs){
            if(h1 === h2) continue;
            const v1 = hostAccessVlan(h1), v2 = hostAccessVlan(h2);
            if(v1 && v2 && v1 !== v2 && !pingOk(h1, h2.cfg.ip)) return true;
          }
          return false; } },
    ],
    hints: [
      "Three roles, three machines: a Windows PC for the client, a Linux PC for the access-panel and a Linux PC for the ops host. Rename them so you can tell them apart: Rename-Computer -NewName client-pc on Windows, hostname panel on Linux.",
      "Two rooms on the switch, one for clients and one for the security gear: set vlans client vlan-id 10, then set vlans security vlan-id 99.",
      "Client host's port → vlan client. BOTH the panel's port AND the ops host's port → vlan security. That's what gives ops reachability while clients stay blind.",
      "Full port statement: set interfaces ge-0/0/2 unit 0 family ethernet-switching vlan members security, and commit. Give every host an address in one subnet (Linux: ip addr add 10.0.0.2/24 dev eth0, Windows: netsh interface ip set address \"Ethernet\" static 10.0.0.1 255.255.255.0), then prove it with pings from each host.",
    ],
  },
  {
    id: "multi-tenant-vlans",
    title: "8. Multi-Tenant + the Shared Router Trap",
    desc: "Two customers on one switch, one shared gateway router. Here's the trap: a router with interfaces in both subnets will happily route customer A into customer B. VLANs alone don't save you — you need a firewall filter. Start here: place one switch, one router, a Windows PC and a Mac. Cable both PCs and two router ports into the switch.",
    checks: [
      { desc: "Switch has two customer VLANs (not counting default)",
        why: "Two customers on one switch each need their own VLAN. Without that they share one network and see each other's traffic directly.",
        test: () => devsBy("switch").some(sw => nonDefaultVlans(sw).length >= 2) },
      { desc: "Two customer PCs (a Windows PC for customer A, a Mac for customer B): different VLANs, different subnets, gateways set",
        why: "Each customer gets its own subnet and its own gateway. Without different subnets the router plays no part, and this is only the VLAN scenario again.",
        test: () => { const hs = devsBy("host").filter(h => h.cfg.ip && h.cfg.gw);
          if(hs.length < 2) return false;
          const vs = hs.map(hostAccessVlan).filter(Boolean);
          const nets = new Set(hs.map(h => networkOf(h.cfg.ip, 24)));
          return new Set(vs).size >= 2 && nets.size >= 2; } },
      { desc: "Router has a gateway address in each customer subnet",
        why: "A router only forwards between networks it has an address in. Without a leg in each customer subnet, neither customer has a gateway.",
        test: () => devsBy("router").some(rt => Object.keys(D(rt).l3ports).length >= 2) },
      { desc: "Each customer can ping their own gateway",
        why: "This proves the basics before the trap. Without a working gateway the cross-customer test below would fail for the wrong reason.",
        test: () => { const rt = devsBy("router")[0];
          const hs = devsBy("host").filter(h => h.cfg.ip);
          if(!rt || hs.length < 2) return false;
          return hs.every(h => Object.values(D(rt).l3ports).some(p => sameSubnet(p.ip, h.cfg.ip, p.bits) && pingOk(h, p.ip))); } },
      { desc: "Customer A cannot reach Customer B — despite the shared router (firewall filter!)",
        why: "A router with a leg in both subnets forwards between them, VLANs or not. Without a filter that blocks it, customer A reaches customer B through the shared router.",
        test: () => { const hs = devsBy("host").filter(h => h.cfg.ip && h.cfg.gw);
          if(hs.length < 2) return false;
          const [h1, h2] = hs;
          if(networkOf(h1.cfg.ip, 24) === networkOf(h2.cfg.ip, 24)) return false;
          return !pingOk(h1, h2.cfg.ip); } },
    ],
    hints: [
      "Build it open first, see the trap, then close it. Start with two VLANs on the switch, one per customer: set vlans cust-a vlan-id 10, then set vlans cust-b vlan-id 20.",
      "Each customer needs two switch ports in its VLAN: one for its PC and one for a cable to the router. The pattern is set interfaces ge-0/0/0 unit 0 family ethernet-switching vlan members cust-a, once per port, four ports in total, then commit.",
      "The router gets one address per customer, on the port cabled into that customer's VLAN. On the router: set interfaces ge-0/0/0 unit 0 family inet address 10.0.1.1/24, then set interfaces ge-0/0/1 unit 0 family inet address 10.0.2.1/24, and commit.",
      "Each PC needs an address in its own subnet and the router as its gateway. Windows PC for customer A: netsh interface ip set address \"Ethernet\" static 10.0.1.10 255.255.255.0 10.0.1.1. Mac for customer B: networksetup -setmanual \"Ethernet\" 10.0.2.10 255.255.255.0 10.0.2.1.",
      "Ping each gateway, then ping from A to B: it works, and that is the trap. Close it with the filter from scenario 7b: set firewall family inet filter CUST-A-IN term block-cross from destination-address 10.0.2.0/24, then set firewall family inet filter CUST-A-IN term block-cross then discard, then set firewall family inet filter CUST-A-IN term allow then accept.",
      "A filter does nothing until it is attached where customer A's traffic enters the router: set interfaces ge-0/0/0 unit 0 family inet filter input CUST-A-IN. Commit and ping again: the gateway still answers, A to B does not.",
    ],
  },
  {
    id: "irb-intervlan",
    title: "9. Inter-VLAN Routing with irb",
    desc: "Real EX switches route between VLANs themselves — no external router. Give each VLAN an irb gateway and get staff talking to guests, deliberately.",
    checks: [
      { desc: "Two VLANs, each bound to an irb L3 interface",
        why: "Without an irb, a VLAN is purely L2 — switching only. Binding it to an irb is what gives the switch itself a routable presence in that VLAN.",
        test: () => devsBy("switch").some(sw =>
          Object.values(D(sw).vlans).filter(v => v.l3).length >= 2) },
      { desc: "Both irb units have addresses (the two gateways)",
        why: "An irb with no address can't be anyone's gateway — hosts need something real to send their inter-VLAN traffic to.",
        test: () => devsBy("switch").some(sw => Object.keys(D(sw).irbs).length >= 2) },
      { desc: "A PC in each VLAN (a Windows PC in staff, a Mac in guest), with IP and matching gateway",
        why: "The gateway a host is configured with must actually be its own VLAN's irb, or its inter-VLAN traffic has nowhere to go.",
        test: () => { const hs = devsBy("host").filter(h => h.cfg.ip && h.cfg.gw);
          if(hs.length < 2) return false;
          return new Set(hs.map(hostAccessVlan).filter(Boolean)).size >= 2; } },
      { desc: "Cross-VLAN ping succeeds (through the switch's own irb)",
        why: "This proves the switch itself is doing the routing — no separate router device exists here, which is the point of irb on real EX hardware.",
        test: () => { const hs = devsBy("host").filter(h => h.cfg.ip && h.cfg.gw);
          if(hs.length < 2) return false;
          const [h1, h2] = hs;
          if(hostAccessVlan(h1) === hostAccessVlan(h2)) return false;
          return pingOk(h1, h2.cfg.ip); } },
    ],
    hints: [
      "VLANs first: set vlans staff vlan-id 10 / set vlans guest vlan-id 20. Add a Windows PC for staff and a Mac for the guest, one access-ported into each VLAN, in different subnets (10.0.10.x, 10.0.20.x).",
      "The L3 part is two statements per VLAN: set interfaces irb unit 10 family inet address 10.0.10.1/24 and set vlans staff l3-interface irb.10 (commit will refuse one without the other).",
      "Each PC points at its own VLAN's irb as gateway. Windows PC: netsh interface ip set address \"Ethernet\" static 10.0.10.11 255.255.255.0 10.0.10.1. Mac: networksetup -setmanual \"Ethernet\" 10.0.20.11 255.255.255.0 10.0.20.1. Then ping across, and run show route on the switch to see the two Direct routes doing the work.",
    ],
  },
  {
    id: "trunk-span",
    title: "10. Trunking Across Switches",
    desc: "Two access switches, VLANs that exist on both, one cable carrying them all — tagged. This is what every uplink in a real building does.",
    setup(){
      const swA = makeSwitch(120, 120, 8); cfgDo(swA, ["set system host-name acc-east"]);
      const swB = makeSwitch(520, 120, 8); cfgDo(swB, ["set system host-name acc-west"]);
      cable(swA, "ge-0/0/0", swB, "ge-0/0/0");
      const mk = (name, x, y, sw, port, ip) => {
        const h = makeHost(x, y); devices[h].name = name; hostSet(h, ip, 24);
        cable(h, "eth0", sw, port);
      };
      mk("staff-east", 40, 300, swA, "ge-0/0/2", "10.0.10.11");
      mk("guest-east", 220, 300, swA, "ge-0/0/3", "10.0.20.21");
      mk("staff-west", 440, 300, swB, "ge-0/0/2", "10.0.10.12");
      mk("guest-west", 620, 300, swB, "ge-0/0/3", "10.0.20.22");
    },
    checks: [
      { desc: "Both switches define the same two VLANs (staff/guest style)",
        why: "A VLAN tag only means something if BOTH switches agree what VLAN 10 and 20 actually are — mismatched definitions silently break the trunk's purpose.",
        test: () => devsBy("switch").filter(sw => nonDefaultVlans(sw).length >= 2).length >= 2 },
      { desc: "The inter-switch link is a trunk on BOTH ends, carrying both VLANs",
        why: "A trunk is a two-sided agreement. One end in trunk mode and the other in access mode is a classic real-world outage, not a working uplink.",
        test: () => Object.values(links).some(l => {
          const a = devices[l.a.dev], b = devices[l.b.dev];
          if(!a || !b || a.type !== "switch" || b.type !== "switch") return false;
          const pa = D(a).portCfg[l.a.port], pb = D(b).portCfg[l.b.port];
          return pa && pb && pa.mode === "trunk" && pb.mode === "trunk" &&
                 pa.vlanIds.length >= 2 && pb.vlanIds.length >= 2; }) },
      { desc: "Same-VLAN hosts ping across the trunk (staff-east → staff-west)",
        why: "This is the actual deliverable of trunking: one VLAN, stretched cleanly across two physical switches over a single cable.",
        test: () => pingOk("staff-east", "10.0.10.12") && pingOk("guest-east", "10.0.20.22") },
      { desc: "Cross-VLAN still fails (the trunk carries VLANs, it doesn't merge them)",
        why: "A trunk transports VLANs, it does not merge them — if cross-VLAN traffic started working here, something would be misconfigured, not improved.",
        test: () => byName("staff-east") && !pingOk("staff-east", "10.0.20.22") },
    ],
    hints: [
      "On BOTH switches: create vlans staff (10) and guest (20), and put ge-0/0/2 in staff, ge-0/0/3 in guest (access ports).",
      "The uplink ge-0/0/0, on both ends: set interfaces ge-0/0/0 unit 0 family ethernet-switching interface-mode trunk, then vlan members [ staff guest ] (yes, the bracket list works).",
      "Commit both sides. An access-mode uplink would only ever carry ONE vlan untagged — the trunk carries both, tagged. show vlans marks trunk ports with *.",
    ],
  },
  {
    id: "commit-confirmed",
    title: "11. Commit Confirmed — the Safety Net",
    desc: "You're changing a switch you can only reach THROUGH itself. One bad commit and it's a car ride to the datacenter. JunOS has a seatbelt: commit confirmed.",
    setup(){
      const sw = makeSwitch(300, 140, 8);
      const h = makeHost(300, 320); devices[h].name = "mgmt-pc"; hostSet(h, "10.0.0.10", 24);
      cable(h, "eth0", sw, "ge-0/0/1");
    },
    checks: [
      { desc: "A change was committed with commit confirmed",
        why: "commit confirmed is the safety net for changes to a device you can only reach through itself. An ordinary commit gives you no way back if it locks you out.",
        test: () => devsBy("switch").some(sw => sw.stats.usedCommitConfirmed) },
      { desc: "…and then actually confirmed (no rollback timer left running)",
        why: "The safety net only protects you if you forget to confirm. If you meant the change to stick, confirming it is what makes it permanent instead of temporary.",
        test: () => devsBy("switch").some(sw => sw.stats.usedCommitConfirmed && !sw.commitPending) },
      { desc: "The change survived: switch has a committed host-name",
        why: "This proves the whole mechanism worked end to end — the change went live, you confirmed it, and it's genuinely part of the active configuration now.",
        test: () => devsBy("switch").some(sw => sw.stats.usedCommitConfirmed && cfgGet(sw.config, ["system", "host-name"])) },
    ],
    hints: [
      "Make any change — set system host-name remote-core-1 — but don't plain-commit it.",
      "commit confirmed 1 → the change goes live, AND a 1-minute dead-man timer starts (watch the CLI header). If you'd locked yourself out, doing nothing would undo it.",
      "You're not locked out, so confirm it: type commit before the timer runs out. If you wait instead, watch the hostname snap back — that's the rollback saving you.",
    ],
  },
  {
    id: "filtered-segment",
    title: "12. Allowed by Routing, Blocked by Policy",
    desc: "Everything here pings — guest VLAN, ops VLAN, gateways, all routed by the switch. The ticket: guests must stop reaching the ops server, but must keep working otherwise. That's a firewall filter, not a VLAN change.",
    setup(){
      const sw = makeSwitch(300, 120, 8);
      cfgDo(sw, [
        "set system host-name sec-core",
        "set vlans ops vlan-id 10", "set vlans guest vlan-id 20",
        "set interfaces irb unit 10 family inet address 10.0.10.1/24",
        "set interfaces irb unit 20 family inet address 10.0.20.1/24",
        "set vlans ops l3-interface irb.10", "set vlans guest l3-interface irb.20",
        "set interfaces ge-0/0/1 unit 0 family ethernet-switching vlan members ops",
        "set interfaces ge-0/0/2 unit 0 family ethernet-switching vlan members guest",
      ]);
      const s = makeHost(140, 320); devices[s].name = "ops-srv"; hostSet(s, "10.0.10.5", 24, "10.0.10.1");
      const g = makeHost(460, 320); devices[g].name = "guest-pc"; hostSet(g, "10.0.20.7", 24, "10.0.20.1");
      cable(s, "eth0", sw, "ge-0/0/1");
      cable(g, "eth0", sw, "ge-0/0/2");
    },
    checks: [
      { desc: "guest-pc can no longer reach ops-srv (10.0.10.5)",
        why: "This is the actual security requirement from the ticket — everything else in this scenario exists to get here without breaking anything else.",
        test: () => byName("guest-pc") && !pingOk("guest-pc", "10.0.10.5") },
      { desc: "guest-pc still reaches its own gateway (10.0.20.1) — you filtered, not broke",
        why: "A filter that's too broad looks identical to success on the one thing you tested, and silently breaks everything else — this check catches that mistake.",
        test: () => pingOk("guest-pc", "10.0.20.1") },
      { desc: "A firewall filter with a discard/reject term is applied on the switch",
        why: "Confirms the fix is a real, applied filter — not a coincidence of routing, and not a filter that exists in config but was never attached to an interface.",
        test: () => devsBy("switch").some(sw => {
          const applied = JSON.stringify(cfgGet(sw.config, ["interfaces"]) || {}).includes('"filter"');
          const hasDrop = Object.values(D(sw).filters).some(terms => terms.some(t => t.then !== "accept"));
          return applied && hasDrop; }) },
    ],
    hints: [
      "Load the setup and first PROVE the problem: from guest-pc, ping 10.0.10.5 — it works, because irb routing connects the VLANs.",
      "Build the filter on sec-core. The match: set firewall family inet filter GUEST-IN term no-ops from destination-address 10.0.10.0/24. The action: set firewall family inet filter GUEST-IN term no-ops then discard.",
      "The classic mistake: commit that alone and EVERYTHING guest dies — JunOS filters end with an implicit discard. Add set firewall family inet filter GUEST-IN term ok then accept.",
      "Apply it where guest traffic enters L3: set interfaces irb unit 20 family inet filter input GUEST-IN. Commit. Guest→ops dead, guest→gateway alive.",
    ],
  },
  {
    id: "lacp-bundle",
    title: "13. Link Aggregation (LACP)",
    desc: "Two parallel cables between two switches. Right now that's a loop — a broadcast storm (look at it flashing). Bundle them into ae0 with LACP: one logical link, double capacity, and it survives losing a member.",
    setup(){
      const swA = makeSwitch(140, 140, 8); cfgDo(swA, ["set system host-name agg-a"]);
      const swB = makeSwitch(540, 140, 8); cfgDo(swB, ["set system host-name agg-b"]);
      cable(swA, "ge-0/0/0", swB, "ge-0/0/0");
      cable(swA, "ge-0/0/1", swB, "ge-0/0/1");
      const hA = makeHost(140, 320); devices[hA].name = "pc-a"; hostSet(hA, "10.0.0.1", 24);
      const hB = makeHost(540, 320); devices[hB].name = "pc-b"; hostSet(hB, "10.0.0.2", 24);
      cable(hA, "eth0", swA, "ge-0/0/3");
      cable(hB, "eth0", swB, "ge-0/0/3");
    },
    checks: [
      { desc: "Both switches: ge-0/0/0 and ge-0/0/1 are members of ae0",
        why: "Both ends must put the same two ports in the bundle. Without a member on one side, that cable has no partner and stays out of the bundle.",
        test: () => devsBy("switch").filter(sw => D(sw).aes.ae0 && D(sw).aes.ae0.members.length >= 2).length >= 2 },
      { desc: "LACP is configured on both bundles, and both come up",
        why: "LACP is how the two switches agree that these cables belong together. Without lacp active on both bundles they never negotiate and nothing is forwarded.",
        test: () => { const sws = devsBy("switch").filter(sw => D(sw).aes.ae0);
          return sws.length >= 2 && sws.every(sw => NET.aeInfo[sw.id] && NET.aeInfo[sw.id].ae0 && NET.aeInfo[sw.id].ae0.up); } },
      { desc: "No more storm — the loop became one logical link",
        why: "Two loose parallel cables are a loop. Without the bundle every broadcast circles between the switches forever.",
        test: () => NET.stormLinks.size === 0 && Object.keys(links).length > 0 },
      { desc: "pc-a pings pc-b across the bundle",
        why: "Up is not the same as working. Without a ping across it you do not know the bundle carries real traffic.",
        test: () => pingOk("pc-a", "10.0.0.2") },
    ],
    hints: [
      "See the storm first: two parallel L2 paths = a loop. From pc-a, ping 10.0.0.2 and read the error.",
      "A real EX switch will not create ae0 until the chassis is told how many bundles it may have. On BOTH switches: set chassis aggregated-devices ethernet device-count 1.",
      "On BOTH switches, put the ports in the bundle: set interfaces ge-0/0/0 ether-options 802.3ad ae0 (and ge-0/0/1 the same).",
      "The bundle itself needs config on BOTH sides: set interfaces ae0 aggregated-ether-options lacp active plus set interfaces ae0 unit 0 family ethernet-switching. Commit. One side only = 'no LACP partner' in show lacp interfaces.",
      "show lacp interfaces should say Collecting distributing on both members. Ping again — then try disabling one member port and ping once more: still up. That's the point of a LAG.",
    ],
  },
  {
    id: "rstp-loop",
    title: "14. The Loop and the Tree (RSTP)",
    desc: "Three switches cabled in a triangle for redundancy — and the whole segment is a broadcast storm, because nothing is breaking the loop. Turn on RSTP and watch it surgically block exactly one port.",
    setup(){
      const s1 = makeSwitch(300, 60, 8); cfgDo(s1, ["set system host-name ring-1"]);
      const s2 = makeSwitch(120, 240, 8); cfgDo(s2, ["set system host-name ring-2"]);
      const s3 = makeSwitch(500, 240, 8); cfgDo(s3, ["set system host-name ring-3"]);
      cable(s1, "ge-0/0/0", s2, "ge-0/0/0");
      cable(s2, "ge-0/0/1", s3, "ge-0/0/1");
      cable(s3, "ge-0/0/0", s1, "ge-0/0/1");
      const hA = makeHost(60, 420); devices[hA].name = "pc-2"; hostSet(hA, "10.0.0.2", 24);
      const hB = makeHost(560, 420); devices[hB].name = "pc-3"; hostSet(hB, "10.0.0.3", 24);
      cable(hA, "eth0", s2, "ge-0/0/4");
      cable(hB, "eth0", s3, "ge-0/0/4");
    },
    checks: [
      { desc: "RSTP enabled on all three switches",
        why: "RSTP only breaks a loop if EVERY switch in it participates — one switch left out keeps flooding regardless of what the other two do.",
        test: () => devsBy("switch").length >= 3 && devsBy("switch").every(sw => D(sw).rstp) },
      { desc: "The storm is gone",
        why: "This is the direct consequence of RSTP doing its job — the loop that was flooding the segment is now broken.",
        test: () => Object.keys(links).length > 0 && NET.stormLinks.size === 0 },
      { desc: "Exactly the redundant path is blocked (a port shows BLK)",
        why: "RSTP doesn't remove the redundant cable, it holds one port in reserve — this confirms the algorithm found and blocked exactly the one path that would complete the loop.",
        test: () => NET.blocked.size >= 1 },
      { desc: "pc-2 pings pc-3 — the ring works, minus the loop",
        why: "This proves the topology is still fully connected — RSTP removed the LOOP, not the redundancy or the connectivity.",
        test: () => pingOk("pc-2", "10.0.0.3") },
    ],
    hints: [
      "Ping from pc-2 first and read the storm error. The flashing links ARE the packet, endlessly.",
      "On each of the three switches: configure, set protocols rstp, commit.",
      "The instant the last one commits, the storm dies and one port goes amber — show spanning-tree interface shows who blocked (ALT/BLK) and who the root bridge is.",
      "Unplug one of the OTHER triangle cables (delete mode) and watch the blocked port take over. That's why the loop was built in the first place.",
    ],
  },
  {
    id: "storm-control",
    title: "15. Storm Control — the Backstop",
    desc: "Same double-cable loop as the LACP lab — but this time you're not allowed to rebuild it. Deploy storm control so the switch protects itself: when the storm hits, the port shuts down.",
    setup(){
      const swA = makeSwitch(140, 140, 8); cfgDo(swA, ["set system host-name edge-a"]);
      const swB = makeSwitch(540, 140, 8); cfgDo(swB, ["set system host-name edge-b"]);
      cable(swA, "ge-0/0/0", swB, "ge-0/0/0");
      cable(swA, "ge-0/0/1", swB, "ge-0/0/1");
      const hA = makeHost(140, 320); devices[hA].name = "pc-a"; hostSet(hA, "10.0.0.1", 24);
      const hB = makeHost(540, 320); devices[hB].name = "pc-b"; hostSet(hB, "10.0.0.2", 24);
      cable(hA, "eth0", swA, "ge-0/0/3");
      cable(hB, "eth0", swB, "ge-0/0/3");
    },
    checks: [
      { desc: "A storm-control profile with action-shutdown exists and is bound to a port",
        why: "A profile that exists in config but isn't bound to an interface protects nothing — storm control has to actually be attached to the port carrying the risk.",
        test: () => devsBy("switch").some(sw =>
          Object.values(D(sw).stormProfiles).some(p => p.shutdown) &&
          Object.values(D(sw).portCfg).some(pc => pc.storm)) },
      { desc: "The backstop fired: a port is error-disabled",
        why: "This confirms storm control actually triggered under real storm conditions, not just that it was configured and never tested.",
        test: () => devsBy("switch").some(sw => Object.keys(sw.errDisabled).length > 0) },
      { desc: "The storm is contained",
        why: "The whole point of the backstop — the runaway traffic causing the storm has been physically stopped at the port level.",
        test: () => Object.keys(links).length > 0 && NET.stormLinks.size === 0 },
      { desc: "pc-a still pings pc-b (over the surviving cable)",
        why: "Storm control shutting down ONE port shouldn't take down the whole network — this proves the fix was surgical, not a bigger outage than the problem.",
        test: () => pingOk("pc-a", "10.0.0.2") },
    ],
    hints: [
      "Define the profile on one switch: set forwarding-options storm-control-profiles kill-storms all action-shutdown.",
      "Bind it to one of the looped ports: set interfaces ge-0/0/1 unit 0 family ethernet-switching storm-control kill-storms. Commit.",
      "The storm slams into the port and the port shuts itself down — show interfaces terse marks it error-disabled. Loop broken, one path survives, hosts still ping.",
      "Recovery, when you fix the physical loop for real: clear ethernet-switching error-disable ge-0/0/1.",
    ],
  },
  {
    id: "asymmetric-routing",
    title: "16. The Reply That Never Came Back",
    desc: "HQ can send packets to the branch — and every ping still times out. Forward path ≠ round trip: the branch router has no route BACK. The nastiest class of ticket there is.",
    setup(){
      const r1 = makeRouter(140, 120, 4); cfgDo(r1, [
        "set system host-name hq-rtr",
        "set interfaces ge-0/0/0 unit 0 family inet address 10.0.0.1/24",
        "set interfaces ge-0/0/1 unit 0 family inet address 192.168.100.1/30",
        "set routing-options static route 10.0.1.0/24 next-hop 192.168.100.2",
      ]);
      const r2 = makeRouter(540, 120, 4); cfgDo(r2, [
        "set system host-name branch-rtr",
        "set interfaces ge-0/0/0 unit 0 family inet address 10.0.1.1/24",
        "set interfaces ge-0/0/1 unit 0 family inet address 192.168.100.2/30",
      ]);
      cable(r1, "ge-0/0/1", r2, "ge-0/0/1", "remote");
      const s1 = makeSwitch(140, 280, 8); const s2 = makeSwitch(540, 280, 8);
      cable(r1, "ge-0/0/0", s1, "ge-0/0/0");
      cable(r2, "ge-0/0/0", s2, "ge-0/0/0");
      const h1 = makeHost(140, 430); devices[h1].name = "hq-pc"; hostSet(h1, "10.0.0.10", 24, "10.0.0.1");
      const h2 = makeHost(540, 430); devices[h2].name = "branch-pc"; hostSet(h2, "10.0.1.10", 24, "10.0.1.1");
      cable(h1, "eth0", s1, "ge-0/0/2");
      cable(h2, "eth0", s2, "ge-0/0/2");
    },
    checks: [
      { desc: "The two-site topology is in place",
        why: "Reproducing the exact topology behind a real ticket is the first step of any investigation — you can't diagnose what you haven't built.",
        test: () => byName("hq-rtr") && byName("branch-rtr") && byName("hq-pc") && byName("branch-pc") },
      { desc: "branch-rtr has a route back to HQ's subnet (10.0.0.0/24)",
        why: "This is the actual missing piece: a router can forward a packet FORWARD perfectly and still have no route to send the reply BACK.",
        test: () => { const r = byName("branch-rtr");
          return r && D(r).routes.some(rt => sameSubnet("10.0.0.10", rt.net, rt.bits)); } },
      { desc: "hq-pc pings branch-pc — the round trip finally closes",
        why: "Ping only succeeds if BOTH directions work — this is the proof that the asymmetry, the classic 'I can send but not receive' fault, is actually fixed.",
        test: () => pingOk("hq-pc", "10.0.1.10") },
    ],
    hints: [
      "From hq-pc: ping 10.0.1.10 and READ the error — it tells you the ping reached the far side and the reply died on the way back.",
      "traceroute 10.0.1.10 from hq-pc gets all the way there. So the forward path is innocent. Now show route on branch-rtr: how would it send anything to 10.0.0.0/24?",
      "The fix is one line on branch-rtr: set routing-options static route 10.0.0.0/24 next-hop 192.168.100.1. Commit. Every ping is two paths — always check the way back.",
    ],
  },
  {
    id: "nat-edge",
    title: "17. NAT at the Edge",
    desc: "Routes are perfect, the gateway answers, the ISP answers — and 8.8.8.8 still times out. Welcome to the most-Googled problem in networking: the internet cannot reply to a private address. Fix it with source NAT.",
    setup(){
      const rt = makeRouter(340, 100, 4); const isp = makeIsp(600, 60, "203.0.113.1");
      const sw = makeSwitch(160, 260, 8); const h = makeHost(160, 420);
      cfgDo(rt, [
        "set system host-name edge-1",
        "set interfaces ge-0/0/0 unit 0 family inet address 203.0.113.2/30",
        "set interfaces ge-0/0/1 unit 0 family inet address 192.168.50.1/24",
        "set routing-options static route 0.0.0.0/0 next-hop 203.0.113.1",
      ]);
      devices[h].name = "client-pc"; hostSet(h, "192.168.50.10", 24, "192.168.50.1");
      cable(rt, "ge-0/0/0", isp, "wan0", "remote");
      cable(rt, "ge-0/0/1", sw, "ge-0/0/0");
      cable(h, "eth0", sw, "ge-0/0/1");
    },
    checks: [
      { desc: "Baseline holds: client-pc pings the ISP edge (203.0.113.1)",
        why: "Confirms routing and the physical path already work, so any failure past this point is specifically a NAT problem, not something more basic.",
        test: () => pingOk("client-pc", "203.0.113.1") },
      { desc: "A source NAT rule-set is committed on the router",
        why: "This is the only fix that makes sense here — routing was already proven to work, so the missing piece has to be translation, not reachability.",
        test: () => devsBy("router").some(rt => (D(rt).natRules || []).length > 0) },
      { desc: "client-pc reaches the internet (8.8.8.8)",
        why: "This is the actual deliverable of NAT — a private address, invisible to the internet, now reaching it because its source is being rewritten to something public.",
        test: () => pingOk("client-pc", "8.8.8.8") },
    ],
    hints: [
      "Reproduce first: from client-pc, ping 203.0.113.1 (works) then 8.8.8.8 (fails). READ the failure — it names the exact problem: a private source address.",
      "On edge-1, say where the traffic comes from and where it leaves. Inside: set security nat source rule-set OFFICE from interface ge-0/0/1.0. Outside: set security nat source rule-set OFFICE to interface ge-0/0/0.0.",
      "The rule itself. Who: set security nat source rule-set OFFICE rule R1 match source-address 192.168.50.0/24. What happens to them: set security nat source rule-set OFFICE rule R1 then source-nat interface. Then commit.",
      "Ping 8.8.8.8 again and watch the router: the NAT tag shows your source being rewritten to 203.0.113.2 on the way out. show security nat source lists the rule.",
    ],
  },
  {
    id: "dhcp-serve",
    title: "18. DHCP — Stop Typing Addresses",
    desc: "A fresh laptop joins the staff VLAN. Nobody hand-types IPs in a real office: build an address pool on the switch, bind the DHCP server to the VLAN's irb, and let dhclient do the rest.",
    setup(){
      const sw = makeSwitch(300, 140, 8);
      cfgDo(sw, [
        "set system host-name staff-sw",
        "set vlans staff vlan-id 10",
        "set interfaces irb unit 10 family inet address 10.0.10.1/24",
        "set vlans staff l3-interface irb.10",
        "set interfaces ge-0/0/1 unit 0 family ethernet-switching vlan members staff",
      ]);
      const h = makeHost(300, 320); devices[h].name = "laptop";
      cable(h, "eth0", sw, "ge-0/0/1");
    },
    checks: [
      { desc: "An address pool is committed (network, a range, and a router option)",
        why: "A DHCP server with no pool has nothing to hand out — the pool IS the promise the server can make to clients.",
        test: () => devsBy("switch").some(sw => (D(sw).pools || []).some(p => p.ranges.length && p.router)) },
      { desc: "The DHCP server is bound to irb.10 (the staff VLAN's gateway)",
        why: "DHCP DISCOVER is a broadcast that never crosses a VLAN boundary — the server has to be listening INSIDE the VLAN it's serving, not just configured somewhere on the box.",
        test: () => devsBy("switch").some(sw => D(sw).dhcpIfs && D(sw).dhcpIfs.has("irb.10")) },
      { desc: "laptop got a lease: address in 10.0.10.0/24 plus a gateway, via DHCP",
        why: "This proves the whole DORA exchange completed correctly — an address alone isn't enough if the gateway never arrived with it.",
        test: () => { const h = byName("laptop");
          return !!(h && h.cfg.viaDhcp && h.cfg.ip && sameSubnet(h.cfg.ip, "10.0.10.0", 24) && h.cfg.gw); } },
      { desc: "laptop pings its gateway (the lease actually works)",
        why: "A lease can be technically valid and still be useless if the address, mask or gateway don't actually work together — this is the real-world test.",
        test: () => pingOk("laptop", "10.0.10.1") },
    ],
    hints: [
      "Try dhclient eth0 on the laptop first — no offers. Nothing is serving this segment yet.",
      "The pool, on staff-sw, is three lines. The network: set access address-assignment pool STAFF family inet network 10.0.10.0/24. First address to hand out: set access address-assignment pool STAFF family inet range r1 low 10.0.10.100. Last one: set access address-assignment pool STAFF family inet range r1 high 10.0.10.199.",
      "Clients also need to learn their gateway from the lease: set access address-assignment pool STAFF family inet dhcp-attributes router 10.0.10.1.",
      "Turn the server on where the VLAN lives: set system services dhcp-local-server group LAN interface irb.10. Commit, dhclient eth0 again, and watch the DISCOVER/OFFER/REQUEST/ACK dots fly. show dhcp server binding shows the lease.",
    ],
  },
  {
    id: "ospf-backbone",
    title: "19. OSPF — Routes That Route Themselves",
    desc: "Three sites in a triangle. You could hand-write six static routes and update them at every change — or turn on OSPF and let the routers learn the map themselves, including surviving a cut cable.",
    setup(){
      const r1 = makeRouter(140, 100, 4); const r2 = makeRouter(420, 60, 4); const r3 = makeRouter(620, 200, 4);
      cfgDo(r1, ["set system host-name hq-r",
        "set interfaces ge-0/0/1 unit 0 family inet address 10.9.12.1/30",
        "set interfaces ge-0/0/2 unit 0 family inet address 10.9.13.1/30",
        "set interfaces ge-0/0/0 unit 0 family inet address 10.1.0.1/24"]);
      cfgDo(r2, ["set system host-name mid-r",
        "set interfaces ge-0/0/1 unit 0 family inet address 10.9.12.2/30",
        "set interfaces ge-0/0/2 unit 0 family inet address 10.9.23.1/30"]);
      cfgDo(r3, ["set system host-name far-r",
        "set interfaces ge-0/0/2 unit 0 family inet address 10.9.23.2/30",
        "set interfaces ge-0/0/1 unit 0 family inet address 10.9.13.2/30",
        "set interfaces ge-0/0/0 unit 0 family inet address 10.3.0.1/24"]);
      cable(r1, "ge-0/0/1", r2, "ge-0/0/1", "remote");
      cable(r2, "ge-0/0/2", r3, "ge-0/0/2", "remote");
      cable(r1, "ge-0/0/2", r3, "ge-0/0/1", "remote");
      const s1 = makeSwitch(140, 280, 8); const s2 = makeSwitch(620, 360, 8);
      cable(r1, "ge-0/0/0", s1, "ge-0/0/0");
      cable(r3, "ge-0/0/0", s2, "ge-0/0/0");
      const h1 = makeHost(140, 430); devices[h1].name = "hq-pc"; hostSet(h1, "10.1.0.10", 24, "10.1.0.1");
      const h2 = makeHost(620, 500); devices[h2].name = "far-pc"; hostSet(h2, "10.3.0.10", 24, "10.3.0.1");
      cable(h1, "eth0", s1, "ge-0/0/2");
      cable(h2, "eth0", s2, "ge-0/0/2");
    },
    checks: [
      { desc: "OSPF enabled on all three routers (transit links, plus the LANs)",
        why: "OSPF only maps the parts that take part. Without OSPF on every router and link, the missing piece stays invisible to the others.",
        test: () => devsBy("router").length >= 3 &&
          devsBy("router").every(rt => Object.keys(D(rt).ospf || {}).length >= 2) },
      { desc: "Adjacencies are Full — every router has two neighbors",
        why: "Full means two routers have swapped their complete maps. Without Full, no routes are learned across that link.",
        test: () => devsBy("router").every(rt => (D(rt).ospfNeighbors || []).length >= 2) },
      { desc: "hq-r learned the far LAN via OSPF (no statics anywhere)",
        why: "The route must be learned, not typed. Without that, a cut cable would still need you to rewrite routes by hand.",
        test: () => { const r = byName("hq-r");
          return !!(r && (D(r).ospfRoutes || []).some(x => x.net === "10.3.0.0")); } },
      { desc: "hq-pc pings far-pc across the learned routes",
        why: "A route in the table is a promise and a ping is the proof. Without it you do not know the learned path carries traffic.",
        test: () => pingOk("hq-pc", "10.3.0.10") },
    ],
    hints: [
      "There are zero static routes here — show route on hq-r knows only its own subnets. That's the problem OSPF solves.",
      "On each router, enable OSPF on the transit interfaces: set protocols ospf area 0 interface ge-0/0/1.0 (and ge-0/0/2.0). Commit, then show ospf neighbor: Full means the adjacency formed. Full takes a few seconds to appear, so run the command again if you see another state.",
      "The LANs must be advertised too, but hosts shouldn't hear hellos: set protocols ospf area 0 interface ge-0/0/0.0 passive on hq-r and far-r.",
      "When hq-pc pings far-pc, run traceroute — then unplug the direct hq↔far link and traceroute again. The path re-routes through mid-r by itself. That's the whole point.",
    ],
  },
  {
    id: "rogue-switch",
    title: "20. The Rogue Switch",
    desc: "Someone in accounting plugged a cheap unmanaged switch into the wall port to get more sockets. Port security exists for exactly this: cap the port at one MAC address and let it shut itself down when the second one appears.",
    setup(){
      const sw = makeSwitch(280, 120, 8);
      cfgDo(sw, [
        "set system host-name acc-1",
        "set vlans staff vlan-id 10",
        "set interfaces irb unit 10 family inet address 10.0.10.1/24",
        "set vlans staff l3-interface irb.10",
        "set interfaces ge-0/0/1 unit 0 family ethernet-switching vlan members staff",
        "set interfaces ge-0/0/3 unit 0 family ethernet-switching vlan members staff",
      ]);
      const legit = makeHost(120, 300); devices[legit].name = "desk-pc"; hostSet(legit, "10.0.10.5", 24, "10.0.10.1");
      cable(legit, "eth0", sw, "ge-0/0/1");
      const dumb = makeSwitch(480, 300, 5); cfgDo(dumb, ["set system host-name not-ours"]);
      cable(dumb, "ge-0/0/0", sw, "ge-0/0/3");
      const r1 = makeHost(420, 460); devices[r1].name = "rogue-pc1"; hostSet(r1, "10.0.10.201", 24, "10.0.10.1");
      const r2 = makeHost(580, 460); devices[r2].name = "rogue-pc2"; hostSet(r2, "10.0.10.202", 24, "10.0.10.1");
      cable(r1, "eth0", dumb, "ge-0/0/1");
      cable(r2, "eth0", dumb, "ge-0/0/2");
    },
    checks: [
      { desc: "MAC limit of 1 with packet-action shutdown committed on acc-1 ge-0/0/3",
        why: "This is the actual defense — without both the limit AND the shutdown action configured, the switch has no way to notice or react to a second device appearing.",
        test: () => { const sw = byName("acc-1");
          const lim = sw && D(sw).macLimit && D(sw).macLimit["ge-0/0/3"];
          return !!(lim && lim.limit === 1 && lim.shutdown); } },
      { desc: "The trap fired: ge-0/0/3 is error-disabled",
        why: "Configuring the defense isn't enough on its own — this proves it actually activated under a real violation, not just sitting there unused.",
        test: () => { const sw = byName("acc-1"); return !!(sw && sw.errDisabled["ge-0/0/3"]); } },
      { desc: "desk-pc is unaffected and still pings the gateway",
        why: "Port security should punish the specific violating port, not the whole network — this confirms the blast radius was exactly one port.",
        test: () => pingOk("desk-pc", "10.0.10.1") },
    ],
    hints: [
      "Right now both rogue PCs happily ping 10.0.10.1 through the wall port. One port, many MAC addresses — that's the tell.",
      "Arm the port on acc-1: set switch-options interface ge-0/0/3 interface-mac-limit 1 and set switch-options interface ge-0/0/3 packet-action shutdown. Commit.",
      "MAC learning happens on traffic: ping the gateway from rogue-pc1 (first MAC — fine), then from rogue-pc2. The second MAC trips the limit and the port error-disables itself. show log messages on acc-1 tells the story.",
      "Note who did NOT go down: desk-pc. Port security punishes the port, not the network.",
    ],
  },
  {
    id: "wireless-office",
    title: "21. The Wireless Office",
    desc: "No cable for the laptop — it joins the staff VLAN over the air. The AP is just a bridge: same VLAN, same DHCP, same gateway. The radio replaces the patch cable, and nothing else changes.",
    setup(){
      const sw = makeSwitch(220, 120, 8);
      cfgDo(sw, [
        "set system host-name office-sw",
        "set vlans staff vlan-id 10",
        "set interfaces irb unit 10 family inet address 10.0.10.1/24",
        "set vlans staff l3-interface irb.10",
        "set interfaces ge-0/0/2 unit 0 family ethernet-switching vlan members staff",
        "set access address-assignment pool STAFF family inet network 10.0.10.0/24",
        "set access address-assignment pool STAFF family inet range r1 low 10.0.10.100",
        "set access address-assignment pool STAFF family inet range r1 high 10.0.10.199",
        "set access address-assignment pool STAFF family inet dhcp-attributes router 10.0.10.1",
        "set system services dhcp-local-server group LAN interface irb.10",
      ]);
      const ap = makeAp(520, 170, "office-wifi", "AP34", 165);
      cable(ap, "eth0", sw, "ge-0/0/2");
      const h = makeHost(560, 280);
      devices[h].name = "laptop";
    },
    checks: [
      { desc: "laptop is associated with office-wifi (no cable involved)",
        why: "Association is the wireless equivalent of plugging in a cable — nothing else on this checklist can work until the radio link itself exists.",
        test: () => { const h = byName("laptop"); return !!(h && wifiLinkOf(h.id)); } },
      { desc: "laptop got address and gateway via DHCP, over the air",
        why: "This proves the AP is truly acting as a transparent bridge — the exact same DHCP process that works over copper works identically over the radio link.",
        test: () => { const h = byName("laptop");
          return !!(h && h.cfg.viaDhcp && h.cfg.ip && sameSubnet(h.cfg.ip, "10.0.10.0", 24) && h.cfg.gw); } },
      { desc: "laptop pings its gateway across the wireless bridge",
        why: "The final proof that wireless isn't a separate, special network — it's the same staff VLAN, same gateway, just without a patch cable.",
        test: () => pingOk("laptop", "10.0.10.1") },
    ],
    hints: [
      "On the laptop: wifi scan. The dashed circle around the AP is its coverage — the laptop starts inside it.",
      "wifi join office-wifi associates. The dotted blue line that appears is the wireless link standing in for a cable.",
      "From here it is an ordinary DHCP story: dhclient eth0, then ping 10.0.10.1. For fun, drag the laptop outside the circle, wifi leave, and try joining again.",
    ],
  },
  {
    id: "hot-room",
    title: "22. The Hot Room",
    desc: "The ticket reads: 'core switch and router unreachable since 06:00'. Nothing is miscabled and no config changed — the room simply cooked. Every watt a device draws becomes heat; without cooling, the temperature climbs until the gear protects itself with a thermal shutdown. Fix the room, not the network.",
    setup(){
      const z = { id: uid("zn"), name: "Server room", x: 60, y: 70, w: 540, h: 380, hue: 2, kind: "building" };
      zones[z.id] = z;
      const r = { id: uid("zn"), name: "Rack A1", x: 90, y: 120, w: 190, h: 300, hue: 0, kind: "rack" };
      zones[r.id] = r;
      const sw = makeSwitch(110, 170, 48, "EX4300-48T");
      cfgDo(sw, ["set system host-name core-sw"]);
      const rt = makeRouter(110, 260, 12, "MX204");
      cfgDo(rt, ["set system host-name big-rtr"]);
      const h1 = makeHost(380, 160); devices[h1].name = "crunch-1"; hostSet(h1, "10.0.0.11", 24);
      const h2 = makeHost(380, 260); devices[h2].name = "crunch-2"; hostSet(h2, "10.0.0.12", 24);
      cable(h1, "eth0", sw, "ge-0/0/1");
      cable(h2, "eth0", sw, "ge-0/0/2");
    },
    checks: [
      { desc: "A cooling unit is running inside the server room",
        why: "A CRAC placed outside the room it's meant to cool does nothing for the heat actually building up inside — placement matters as much as capacity.",
        test: () => Object.values(devices).some(d => d.type === "crac" && d.powered !== false && !d.failed &&
          (() => { const z = zoneOf(d.id); return !!(z && z.name === "Server room"); })()) },
      { desc: "Room temperature back under 28°C",
        why: "This is the actual root cause finally addressed — the devices didn't fail from bad config, they thermally protected themselves from an overheating room.",
        test: () => { const z = Object.values(zones).find(z2 => z2.name === "Server room");
          return !!(z && THERMAL.zones[z.id] && THERMAL.zones[z.id].temp <= 28); } },
      { desc: "core-sw and big-rtr powered up and staying up",
        why: "Powering the devices back on before the room is actually cool just trips the same thermal shutdown again — this confirms the fix held, not just that a button was pressed.",
        test: () => { const a = byName("core-sw"), b = byName("big-rtr");
          return !!(a && b && a.powered !== false && b.powered !== false); } },
    ],
    hints: [
      "Open core-sw and read show log messages — chassisd wrote down exactly why it died: TEMPERATURE CRITICAL, thermal shutdown. The building header shows the room temperature live.",
      "Do the arithmetic the room did: the header chip climbs 1 degree for every 25 W of uncooled heat. A 48-port switch, an MX204 and two compute hosts is far more than an uncooled room can shed.",
      "Add > Power & cooling > Cooling unit — and place it INSIDE the Server room walls (a CRAC in the corridor cools the corridor). The in-row 10 kW unit is plenty.",
      "Watch the temperature chip fall, then press the power buttons on core-sw and big-rtr. If you power them up before cooling the room, they will just trip again — which is exactly what real chassis protection does.",
    ],
  },
  {
    id: "name-and-serve",
    title: "23. Name and Serve",
    desc: "Everything so far moved packets. Now make them mean something: a rack server runs DNS and a web page, and a client reaches it BY NAME — which is how every real connection begins. You will learn the two ways 'the site is down' can lie to you.",
    setup(){
      const sw = makeSwitch(240, 120, 8);
      cfgDo(sw, [
        "set system host-name office-sw",
        "set vlans staff vlan-id 10",
        "set interfaces irb unit 10 family inet address 10.0.10.1/24",
        "set vlans staff l3-interface irb.10",
        "set interfaces ge-0/0/1 unit 0 family ethernet-switching vlan members staff",
        "set interfaces ge-0/0/2 unit 0 family ethernet-switching vlan members staff",
      ]);
      const srv = makeServer(460, 120);
      devices[srv].name = "web-1"; devices[srv].role = "Linux server · web + DNS";
      devices[srv].cfg.ip = "10.0.10.80"; devices[srv].cfg.bits = 24; devices[srv].cfg.gw = "10.0.10.1";
      const h = makeHost(240, 300);
      devices[h].name = "client-pc";
      hostSet(h, "10.0.10.21", 24, "10.0.10.1");
      cable(srv, "eth0", sw, "ge-0/0/1");
      cable(h, "eth0", sw, "ge-0/0/2");
    },
    checks: [
      { desc: "web-1 is serving: both dns and http running",
        why: "A server that isn't running the service can be perfectly reachable on the network and still refuse every connection — the service has to actually be listening.",
        test: () => { const s2 = byName("web-1");
          return !!(s2 && s2.cfg.services && s2.cfg.services.dns && s2.cfg.services.http); } },
      { desc: "A DNS record exists: web.lab points at web-1's address",
        why: "Without a record, 'web.lab' is just a string nobody knows how to translate — DNS is the lookup table that makes a name mean an address.",
        test: () => { const s2 = byName("web-1");
          return !!(s2 && s2.cfg.records && s2.cfg.records["web.lab"] === "10.0.10.80"); } },
      { desc: "client-pc knows who to ask: nameserver set to 10.0.10.80",
        why: "A client with no nameserver configured has no one to ask — the name resolution step can't even begin.",
        test: () => { const h2 = byName("client-pc"); return !!(h2 && h2.cfg.ns === "10.0.10.80"); } },
      { desc: "curl web.lab works end to end: resolve, connect, 200 OK",
        why: "This is the real end-to-end test — proving resolution, routing, AND the service itself all worked together, not just one piece in isolation.",
        test: () => { const h2 = byName("client-pc");
          return !!(h2 && curlCheck(h2, "web.lab").ok); } },
    ],
    hints: [
      "On web-1: service start dns and service start http. A server is just a computer that LISTENS — without a service running, a perfectly reachable machine says connection refused.",
      "Publish the name on web-1: dns add web.lab 10.0.10.80. Names are a lookup table somebody wrote — you just became that somebody.",
      "On client-pc: nameserver 10.0.10.80, then nslookup web.lab. Every by-name connection starts with this question, before a single byte goes to the website.",
      "curl web.lab — then break it both ways on purpose: service stop dns (names die while the site runs), service stop http (names resolve, connection refused). Learning to tell those apart is the whole lesson.",
    ],
  },
  {
    id: "ops-production",
    title: "24. Run It Like Production",
    desc: "The network works — now run it the way engineers actually do: manage switches over SSH instead of walking to the rack, and stream every box's log to one server. You will also lock yourself out on purpose, because everyone does it once.",
    setup(){
      const sw = makeSwitch(240, 120, 8);
      cfgDo(sw, [
        "set system host-name office-sw",
        "set vlans staff vlan-id 10",
        "set interfaces irb unit 10 family inet address 10.0.10.1/24",
        "set vlans staff l3-interface irb.10",
        "set interfaces ge-0/0/1 unit 0 family ethernet-switching vlan members staff",
        "set interfaces ge-0/0/2 unit 0 family ethernet-switching vlan members staff",
      ]);
      const srv = makeServer(460, 120);
      devices[srv].name = "ops-1"; devices[srv].role = "Linux server · monitoring";
      devices[srv].cfg.ip = "10.0.10.90"; devices[srv].cfg.bits = 24; devices[srv].cfg.gw = "10.0.10.1";
      const h = makeHost(240, 300);
      devices[h].name = "admin-pc";
      hostSet(h, "10.0.10.31", 24, "10.0.10.1");
      cable(srv, "eth0", sw, "ge-0/0/1");
      cable(h, "eth0", sw, "ge-0/0/2");
    },
    checks: [
      { desc: "office-sw accepts SSH: system services ssh is committed",
        why: "Without this line committed, the switch simply refuses every SSH connection attempt — it's the on/off switch for remote management entirely.",
        test: () => { const sw2 = byName("office-sw");
          return !!(sw2 && cfgGet(sw2.config, ["system", "services", "ssh"])); } },
      { desc: "admin-pc can actually reach it on port 22",
        why: "Enabling the service on the switch is only half of it — this proves the path between admin-pc and the switch on that specific port genuinely works.",
        test: () => { const sw2 = byName("office-sw"), h2 = byName("admin-pc");
          if(!sw2 || !h2 || !cfgGet(sw2.config, ["system", "services", "ssh"])) return false;
          try{ return pingRun(h2, "10.0.10.1", { proto: "tcp" }).ok; }catch(e){ return false; } } },
      { desc: "office-sw streams its log: syslog host 10.0.10.90, and ops-1 runs the syslog service",
        why: "A switch's own local log disappears the moment it reboots or fails — centralizing it is what lets you investigate an incident AFTER the device that caused it is gone.",
        test: () => { const sw2 = byName("office-sw"), s2 = byName("ops-1");
          return !!(sw2 && s2 && cfgGet(sw2.config, ["system", "syslog", "host", "10.0.10.90"]) &&
            s2.cfg.services && s2.cfg.services.syslog); } },
      { desc: "ops-1 has received at least one line FROM office-sw (make some noise: commit something)",
        why: "Configuring syslog forwarding proves nothing until a real message actually arrives — this is the only check that confirms the pipe is truly flowing.",
        test: () => { const s2 = byName("ops-1");
          return !!(s2 && (s2.syslog || []).some(ln => ln.includes("office-sw"))); } },
    ],
    hints: [
      "On office-sw (console): set system services ssh, commit. Then from admin-pc try ssh 10.0.10.1 — first BEFORE the commit to see connection refused, then after.",
      "On ops-1: service start syslog. On office-sw: set system syslog host 10.0.10.90 any any, commit.",
      "The log only fills when something happens — commit any small change on office-sw, then read log on ops-1 and find the line tagged office-sw.",
      "For the full rite of passage: ssh in from admin-pc, then set interfaces ge-0/0/2 disable, commit. Read what happens. Recover on the console (delete interfaces ge-0/0/2 disable, commit) — and next time, use commit confirmed 5.",
    ],
  },
  {
    id: "speak-bgp",
    title: "25. Speak BGP to Your Provider",
    desc: "Until now you TYPED your default route. Real edges LEARN it: your router and the ISP exchange routes over BGP, the protocol the whole internet runs on. Bring the session up and watch 0.0.0.0/0 arrive on its own.",
    setup(){
      const r = makeRouter(320, 140, 4);
      cfgDo(r, [
        "set system host-name edge-r1",
        "set interfaces ge-0/0/0 unit 0 family inet address 203.0.113.2/30",
        "set interfaces ge-0/0/1 unit 0 family inet address 10.0.50.1/24",
        "set security nat source rule-set OFFICE from interface ge-0/0/1.0",
        "set security nat source rule-set OFFICE to interface ge-0/0/0.0",
        "set security nat source rule-set OFFICE rule R1 match source-address 10.0.50.0/24",
        "set security nat source rule-set OFFICE rule R1 then source-nat interface",
      ]);
      const isp = makeIsp(560, 140, "203.0.113.1");
      const h = makeHost(320, 320);
      devices[h].name = "office-pc";
      hostSet(h, "10.0.50.20", 24, "10.0.50.1");
      cable(r, "ge-0/0/0", isp, "wan0");
      cable(h, "eth0", r, "ge-0/0/1");
    },
    checks: [
      { desc: "edge-r1 has a name in the BGP world: routing-options autonomous-system",
        why: "BGP identifies every network by its AS number — without one, your router has no identity to offer the provider during the session setup.",
        test: () => { const r2 = byName("edge-r1"); return !!(r2 && r2.d && r2.d.as); } },
      { desc: "The session is Established (show bgp summary — and read the reason column while it is not)",
        why: "Nothing else in this scenario can work until the session itself is up — Established is the gate everything downstream depends on.",
        test: () => { const r2 = byName("edge-r1");
          return !!(r2 && r2.d && (r2.d.bgpPeers || []).some(p => p.state === "Established")); } },
      { desc: "A default route was LEARNED, not typed: show route says [BGP/170], and no static default exists",
        why: "This is the whole point of running BGP here. A typed static route can't tell that the provider went down. A LEARNED route disappears the moment the session does, so you never send traffic into a black hole.",
        test: () => { const r2 = byName("edge-r1");
          if(!r2) return false;
          if((r2.d.routes || []).some(rt => rt.net === "0.0.0.0")) return false;
          const lk = routeLookup(r2, "8.8.8.8");
          return !!(lk && lk.proto === "bgp"); } },
      { desc: "office-pc reaches 8.8.8.8 across the learned route (NAT is already set up for you)",
        why: "The final proof that the whole chain — BGP session, learned route, and NAT — genuinely delivers working internet access, not just a route sitting unused in a table.",
        test: () => { const h2 = byName("office-pc");
          try{ return !!(h2 && pingRun(h2, "8.8.8.8", {}).ok); }catch(e){ return false; } } },
    ],
    hints: [
      "Ask the provider first: open the ISP node and run show bgp — it literally prints the three statements it expects from you, including its AS number.",
      "On edge-r1: set routing-options autonomous-system 65010 (any private AS 64512-65534 works), then set protocols bgp group EXT type external, set protocols bgp group EXT peer-as 65001, set protocols bgp group EXT neighbor 203.0.113.1, commit.",
      "show bgp summary after every change. Idle means YOUR side is incomplete (the reason column says what is missing); Active means it is trying and failing — wrong peer-as, or no path. Get the peer-as wrong once on purpose and read the mismatch message.",
      "When it says Established: show route. The default is tagged [BGP/170] — learned. Delete nothing, type nothing; from office-pc, ping 8.8.8.8. If the provider ever went away, the route would leave with it. That is the point.",
    ],
  },
  {
    id: "keep-lights-on",
    title: "26. Keep the Lights On",
    desc: "Networks fail physically before they fail logically. This building has two power problems hiding in plain sight: an access point cabled to a switch that cannot feed it, and zero minutes of battery for when the grid blinks. Find both, fix both, then prove it with a live outage drill.",
    setup(){
      const zid = "z_" + uid("scn");
      zones[zid] = { id: zid, name: "HQ", x: 120, y: 60, w: 520, h: 360, hue: 2, kind: "building" };
      const sw = makeSwitch(160, 110, 24);
      devices[sw].model = "EX3400-24T";   // a fine switch — with zero PoE
      cfgDo(sw, [
        "set system host-name hq-sw",
        "set vlans staff vlan-id 10",
        "set interfaces irb unit 10 family inet address 10.0.10.1/24",
        "set vlans staff l3-interface irb.10",
        "set interfaces ge-0/0/1 unit 0 family ethernet-switching vlan members staff",
        "set interfaces ge-0/0/2 unit 0 family ethernet-switching vlan members staff",
      ]);
      const srv = makeServer(160, 240);
      devices[srv].name = "fileserver-1"; devices[srv].role = "NAS · file share";
      devices[srv].cfg.ip = "10.0.10.80"; devices[srv].cfg.bits = 24; devices[srv].cfg.gw = "10.0.10.1";
      const ap = makeAp(420, 130, "hq-wifi", "AP34", 165);
      const h = makeHost(420, 300);
      devices[h].name = "laptop-1";
      cable(srv, "eth0", sw, "ge-0/0/1");
      cable(ap, "eth0", sw, "ge-0/0/2");
    },
    checks: [
      { desc: "hq-wifi has power (it is drawn dark: NO POWER — a PoE-less switch feeds it nothing)",
        why: "An AP with no power is not a network problem at all — it's a power delivery problem wearing a wireless costume, and no amount of Wi-Fi config fixes it.",
        test: () => { const ap2 = Object.values(devices).find(d => d.type === "ap" && d.cfg.ssid === "hq-wifi");
          return !!(ap2 && !POE.denied[ap2.id]); } },
      { desc: "HQ has a UPS, sized for the whole infrastructure load (open the UPS status to compare)",
        why: "A UPS that's too small for the load it protects fails exactly when you need it — sizing it against the real load is the whole point of buying one.",
        test: () => { const z = Object.values(zones).find(z2 => z2.name === "HQ");
          if(!z) return false;
          const load = z.gridDown ? (z.outageLoad || 0)
            : buildingInfra(z).filter(d => d.powered !== false).reduce((a, d) => a + drawOf(d), 0);
          const cap = upsCapOf(z);
          return cap > 0 && load > 0 && load <= cap; } },
      { desc: "The drill is LIVE: grid power is out right now (the building's grid button)",
        why: "A UPS that has never been tested under a real outage is a UPS you're only hoping works — the drill is what actually proves it.",
        test: () => { const z = Object.values(zones).find(z2 => z2.name === "HQ");
          return !!(z && z.gridDown); } },
      { desc: "And everything survived: switch and server still up on battery",
        why: "This is the actual deliverable of the whole exercise — infrastructure staying online through a power event is the entire reason a UPS exists.",
        test: () => { const sw2 = byName("hq-sw"), s2 = byName("fileserver-1");
          const z = Object.values(zones).find(z2 => z2.name === "HQ");
          return !!(z && z.gridDown && sw2 && s2 && sw2.powered !== false && s2.powered !== false); } },
    ],
    hints: [
      "The AP first: laptop-1's wifi scan finds nothing, and the canvas says NO POWER over the AP. EX3400-24T supplies no PoE. Two real fixes: tap the AP's port and fit an FS.com injector, or replace the switch with a P-model (EX2300-24P). The injector is 20 euro; check show poe interface either way.",
      "Now the battery: Add > UPS, drop it in HQ (click it into the rack if you have one). Open its status — it compares its capacity to the building's real load. The 1000 W unit carries this room; do the arithmetic before you buy, like a real build.",
      "Drill it: click grid on the HQ header. Watch the status row — if you skipped the UPS, everything dies (and the AP dies WITH the switch, injector or not, because the switch behind it is down).",
      "While the outage runs: laptop-1 still works (laptop battery), wifi still works (switch on UPS), fileserver-1 still answers. Click OUTAGE to restore the grid. This drill — load, battery, verify — is exactly what a real ops team does yearly.",
    ],
  },
  ...SITE_SCENARIOS,
  ...COLO_SCENARIOS,
  ...BGP_SCENARIOS,
];
applyBridges(SCENARIOS);
// setups cable things up after their commits — make every setup leave the
// derived network state (NET) consistent, no matter who calls it
SCENARIOS.forEach(s => {
  if(!s.setup) return;
  const orig = s.setup;
  s.setup = function(){
    SETUP_BUSY++;
    try{ orig.call(this); }finally{ SETUP_BUSY--; }
    rebuildAllDerived();
  };
});

/* ============================================================
   TICKET GENERATOR (fault injection)
   ============================================================ */
function buildTicketBase(){
  wipeLab();
  const core = makeSwitch(320, 200, 10); const acc1 = makeSwitch(120, 380, 8); const acc2 = makeSwitch(560, 380, 8);
  const edge = makeRouter(340, 60, 4); const isp = makeIsp(600, 40, "203.0.113.1");
  cable(core, "ge-0/0/0", acc1, "ge-0/0/0");
  cable(core, "ge-0/0/1", acc2, "ge-0/0/0");
  cable(core, "ge-0/0/7", edge, "ge-0/0/0");
  cable(edge, "ge-0/0/1", isp, "wan0", "remote");
  const trunkCmds = sw => [
    "set vlans staff vlan-id 10", "set vlans guest vlan-id 20",
    `set interfaces ge-0/0/0 unit 0 family ethernet-switching interface-mode trunk`,
    `set interfaces ge-0/0/0 unit 0 family ethernet-switching vlan members staff`,
    `set interfaces ge-0/0/0 unit 0 family ethernet-switching vlan members guest`,
  ];
  cfgDo(acc1, ["set system host-name acc-1", ...trunkCmds(acc1),
    "set interfaces ge-0/0/2 unit 0 family ethernet-switching vlan members staff",
    "set interfaces ge-0/0/3 unit 0 family ethernet-switching vlan members guest"]);
  cfgDo(acc2, ["set system host-name acc-2", ...trunkCmds(acc2),
    "set interfaces ge-0/0/2 unit 0 family ethernet-switching vlan members staff"]);
  cfgDo(core, [
    "set system host-name core-1",
    "set vlans staff vlan-id 10", "set vlans guest vlan-id 20", "set vlans transit vlan-id 99",
    "set interfaces ge-0/0/0 unit 0 family ethernet-switching interface-mode trunk",
    "set interfaces ge-0/0/0 unit 0 family ethernet-switching vlan members [ staff guest ]",
    "set interfaces ge-0/0/1 unit 0 family ethernet-switching interface-mode trunk",
    "set interfaces ge-0/0/1 unit 0 family ethernet-switching vlan members [ staff guest ]",
    "set interfaces ge-0/0/7 unit 0 family ethernet-switching vlan members transit",
    "set interfaces irb unit 10 family inet address 10.0.10.1/24",
    "set interfaces irb unit 20 family inet address 10.0.20.1/24",
    "set interfaces irb unit 99 family inet address 10.0.99.2/30",
    "set vlans staff l3-interface irb.10", "set vlans guest l3-interface irb.20", "set vlans transit l3-interface irb.99",
    "set routing-options static route 0.0.0.0/0 next-hop 10.0.99.1",
  ]);
  cfgDo(edge, [
    "set system host-name edge-r",
    "set interfaces ge-0/0/0 unit 0 family inet address 10.0.99.1/30",
    "set interfaces ge-0/0/1 unit 0 family inet address 203.0.113.2/30",
    "set routing-options static route 0.0.0.0/0 next-hop 203.0.113.1",
    "set routing-options static route 10.0.10.0/24 next-hop 10.0.99.2",
    "set routing-options static route 10.0.20.0/24 next-hop 10.0.99.2",
    "set security nat source rule-set OFFICE from interface ge-0/0/0.0",
    "set security nat source rule-set OFFICE to interface ge-0/0/1.0",
    "set security nat source rule-set OFFICE rule R1 match source-address 10.0.0.0/8",
    "set security nat source rule-set OFFICE rule R1 then source-nat interface",
  ]);
  const mkpc = (name, x, y, sw, port, ip, gw) => {
    const h = makeHost(x, y); devices[h].name = name; hostSet(h, ip, 24, gw);
    cable(h, "eth0", sw, port);
  };
  mkpc("staff-pc1", 40, 540, acc1, "ge-0/0/2", "10.0.10.11", "10.0.10.1");
  mkpc("guest-pc1", 220, 540, acc1, "ge-0/0/3", "10.0.20.21", "10.0.20.1");
  mkpc("staff-pc2", 560, 540, acc2, "ge-0/0/2", "10.0.10.12", "10.0.10.1");
  rebuildAllDerived();
  return { core, acc1, acc2, edge, isp };
}
const SEVERITY_ORDER = ["routine", "urgent", "critical"];
const SEVERITY_XP = { routine: 20, urgent: 40, critical: 70 };
function ticketMaxSeverity(faults){
  return faults.reduce((best, f) =>
    SEVERITY_ORDER.indexOf(f.severity) > SEVERITY_ORDER.indexOf(best) ? f.severity : best, "routine");
}
function ticketSeverityLabel(faults){
  return ticketMaxSeverity(faults).toUpperCase();
}
function ticketXpValue(faults){
  return faults.reduce((sum, f) => sum + (SEVERITY_XP[f.severity] || 15), 0);
}
const CONTRACT_XP = { 1: 45, 2: 80, 3: 130 };
var xpChallengeToken = null;
var xpChallengeAwarded = false;
const TICKET_FAULTS = [
  { id: "trunk-down",
    severity: "critical",
    ticket: "Rack A is dark — staff-pc1 AND guest-pc1 both report total loss of connectivity. Rack B is fine.",
    apply: ids => cfgDo(ids.acc1, ["set interfaces ge-0/0/0 disable"]),
    fix: ids => cfgDo(ids.acc1, ["delete interfaces ge-0/0/0 disable"]),
    hint: "Both VLANs in one rack at once smells like the uplink, not a VLAN. show interfaces terse on acc-1.",
    reveal: "acc-1's uplink ge-0/0/0 was admin-disabled — delete interfaces ge-0/0/0 disable, commit." },
  { id: "wrong-vlan",
    severity: "routine",
    ticket: "staff-pc1 can't reach anything — not even its own gateway 10.0.10.1. The guest next to it is fine.",
    apply: ids => cfgDo(ids.acc1, [
      "delete interfaces ge-0/0/2 unit 0 family ethernet-switching vlan members staff",
      "set interfaces ge-0/0/2 unit 0 family ethernet-switching vlan members guest"]),
    fix: ids => cfgDo(ids.acc1, [
      "delete interfaces ge-0/0/2 unit 0 family ethernet-switching vlan members guest",
      "set interfaces ge-0/0/2 unit 0 family ethernet-switching vlan members staff"]),
    hint: "One machine, gateway unreachable, neighbors fine → look at ITS port. show vlans on acc-1: which VLAN is ge-0/0/2 in?",
    reveal: "staff-pc1's port (acc-1 ge-0/0/2) was moved into vlan guest — its 10.0.10.x address lives in the staff subnet." },
  { id: "trunk-missing-vlan",
    severity: "urgent",
    ticket: "Every guest in rack A is down. Staff in rack A are fine. Rack B unaffected.",
    apply: ids => cfgDo(ids.core, ["delete interfaces ge-0/0/0 unit 0 family ethernet-switching vlan members guest"]),
    fix: ids => cfgDo(ids.core, ["set interfaces ge-0/0/0 unit 0 family ethernet-switching vlan members guest"]),
    hint: "One VLAN, one rack → the trunk between them stopped carrying that VLAN. Compare show vlans on core-1 vs acc-1: is guest on BOTH ends of the rack-A trunk?",
    reveal: "core-1's trunk to acc-1 (ge-0/0/0) stopped carrying vlan guest. Re-add it to the members list and commit." },
  { id: "wrong-gw",
    severity: "routine",
    ticket: "staff-pc2 reaches machines in its own subnet, but nothing beyond — no other VLANs, no internet.",
    apply: () => { const h = byName("staff-pc2"); if(h) h.cfg.gw = "10.0.10.254"; },
    fix: () => { const h = byName("staff-pc2"); if(h) h.cfg.gw = "10.0.10.1"; },
    hint: "Local works, remote doesn't → first hop. On staff-pc2: ip route. Does that gateway actually exist?",
    reveal: "staff-pc2's default gateway was 10.0.10.254 — nothing owns that address. The real gateway is 10.0.10.1." },
  { id: "no-default",
    severity: "critical",
    ticket: "Site-wide: everything internal pings fine, but the internet is dead for everyone.",
    apply: ids => cfgDo(ids.core, ["delete routing-options static route 0.0.0.0/0"]),
    fix: ids => cfgDo(ids.core, ["set routing-options static route 0.0.0.0/0 next-hop 10.0.99.1"]),
    hint: "Internal fine + internet dead for ALL VLANs → the shared default route. show route on core-1: where's 0.0.0.0/0?",
    reveal: "core-1 lost its default route toward edge-r (0.0.0.0/0 next-hop 10.0.99.1)." },
  { id: "no-return",
    severity: "urgent",
    ticket: "Guests can ping their gateway and even core addresses, but the internet times out — for guests only.",
    apply: ids => cfgDo(ids.edge, ["delete routing-options static route 10.0.20.0/24"]),
    fix: ids => cfgDo(ids.edge, ["set routing-options static route 10.0.20.0/24 next-hop 10.0.99.2"]),
    hint: "traceroute 8.8.8.8 from guest-pc1 — it LEAVES. So the loss is on the way back. show route on edge-r: can it send anything to 10.0.20.0/24?",
    reveal: "edge-r lost its return route to 10.0.20.0/24 — guest packets got out, the replies had nowhere to go." },
  { id: "filter-block",
    severity: "critical",
    ticket: "Every guest is down hard — gateway unreachable. Staff untouched. It started right after a 'security change'.",
    apply: ids => cfgDo(ids.core, [
      "set firewall family inet filter GUEST-IN term q from source-address 10.0.20.0/24",
      "set firewall family inet filter GUEST-IN term q then discard",
      "set interfaces irb unit 20 family inet filter input GUEST-IN"]),
    fix: ids => cfgDo(ids.core, [
      "delete interfaces irb unit 20 family inet filter input GUEST-IN",
      "delete firewall family inet filter GUEST-IN"]),
    hint: "'After a security change' — show configuration on core-1 and look at the firewall stanza, then at what irb.20 has applied.",
    reveal: "A filter GUEST-IN on core-1 irb.20 discards all guest traffic (and its implicit end-discard eats whatever's left). Remove it or rewrite it with an accept term." },
  { id: "nat-missing",
    severity: "critical",
    ticket: "Internet is dead for the whole site. Internal traffic is fine — and traceroute from any PC LEAVES the building and dies somewhere out there.",
    apply: ids => cfgDo(ids.edge, ["delete security nat source rule-set OFFICE"]),
    fix: ids => cfgDo(ids.edge, [
      "set security nat source rule-set OFFICE from interface ge-0/0/0.0",
      "set security nat source rule-set OFFICE to interface ge-0/0/1.0",
      "set security nat source rule-set OFFICE rule R1 match source-address 10.0.0.0/8",
      "set security nat source rule-set OFFICE rule R1 then source-nat interface"]),
    hint: "Forward path fine, dies beyond the edge, ALL VLANs at once — the internet can't route your private addresses back. What translates them? show security nat source on edge-r.",
    reveal: "edge-r lost its source NAT rule-set — private 10.x sources were leaving untranslated, so no reply could ever return." },

  { id: "irb-unbound",
    severity: "urgent",
    ticket: "Staff can talk to each other fine, but nobody in staff can reach guest, core services, or the internet. Everything else is normal.",
    apply: ids => cfgDo(ids.core, ["delete vlans staff l3-interface irb.10"]),
    fix: ids => cfgDo(ids.core, ["set vlans staff l3-interface irb.10"]),
    hint: "Intra-VLAN fine, everything ROUTED broken, only staff affected \u2192 that VLAN's gateway binding. show vlans on core-1: does vlan staff still point at an l3-interface?",
    reveal: "core-1's vlan staff lost its l3-interface binding to irb.10 \u2014 the VLAN kept switching, but stopped routing. Re-bind it and commit." },
  { id: "acc2-trunk-missing-staff",
    severity: "critical",
    ticket: "Rack B is dark \u2014 every machine there, no exceptions. Rack A is untouched.",
    apply: ids => cfgDo(ids.core, ["delete interfaces ge-0/0/1 unit 0 family ethernet-switching vlan members staff"]),
    fix: ids => cfgDo(ids.core, ["set interfaces ge-0/0/1 unit 0 family ethernet-switching vlan members staff"]),
    hint: "Whole rack dark, other rack fine \u2192 the trunk feeding that rack. show vlans on core-1 for the acc-2 uplink (ge-0/0/1) \u2014 is staff still a member?",
    reveal: "core-1's trunk to acc-2 (ge-0/0/1) had 'staff' pulled from its VLAN members \u2014 acc-2's only VLAN vanished from the wire." },
  { id: "nat-scope-too-narrow",
    severity: "urgent",
    ticket: "Guests can't reach the internet \u2014 traceroute LEAVES the building and dies out there. Staff are completely fine.",
    apply: ids => cfgDo(ids.edge, [
      "delete security nat source rule-set OFFICE rule R1 match source-address 10.0.0.0/8",
      "set security nat source rule-set OFFICE rule R1 match source-address 10.0.10.0/24"]),
    fix: ids => cfgDo(ids.edge, [
      "delete security nat source rule-set OFFICE rule R1 match source-address 10.0.10.0/24",
      "set security nat source rule-set OFFICE rule R1 match source-address 10.0.0.0/8"]),
    hint: "Forward path leaves fine, only ONE vlan affected, reply never comes back \u2192 NAT is translating some sources but not this one. show security nat source on edge-r \u2014 what does rule R1 actually match?",
    reveal: "edge-r's NAT rule R1 was narrowed to match only 10.0.10.0/24 (staff) \u2014 guest's 10.0.20.0/24 sources were leaving untranslated and dying at the internet's doorstep." },
];
let currentTicket = null;

function ticketScenario(faults){
  return {
    id: "ticket",
    title: "Trouble Ticket — " + ticketSeverityLabel(faults),
    severity: ticketMaxSeverity(faults),
    desc: faults.map(f => "“" + f.ticket + "”").join("\n\n") +
      "\n\nEverything below should be green when the network is healthy again.",
    isTicket: true,
    checks: [
      { desc: "staff-pc1 ↔ staff-pc2 (cross-rack, same VLAN)", test: () => pingOk("staff-pc1", "10.0.10.12") },
      { desc: "staff-pc1 → guest-pc1 (routed via core irb)", test: () => pingOk("staff-pc1", "10.0.20.21") },
      { desc: "staff-pc1 → internet (8.8.8.8)", test: () => pingOk("staff-pc1", "8.8.8.8") },
      { desc: "staff-pc2 → internet (8.8.8.8)", test: () => pingOk("staff-pc2", "8.8.8.8") },
      { desc: "guest-pc1 → internet (8.8.8.8)", test: () => pingOk("guest-pc1", "8.8.8.8") },
    ],
    hints: [
      "Work the ticket like a real one: reproduce first. Ping from the machine in the complaint and read the exact error — this lab's errors point at the layer that failed.",
      "Then divide: one host or many? One VLAN or all? One rack or the site? Each answer halves the suspects.",
      "show log messages on a suspect device — the most recent commit is usually the crime scene.",
      ...faults.map(f => f.hint),
    ],
  };
}
async function generateTicket(){
  if(Object.keys(devices).length &&
     !(await modalConfirm("Generate a practice ticket?", "This replaces the current canvas with the standard two-rack site, then breaks something. Your scenario progress is kept.", "Break my network")))
    return;
  if(typeof pushUndo === "function") pushUndo();
  const ids = buildTicketBase();
  const n = Math.random() < 0.25 ? 2 : 1;
  const pool = TICKET_FAULTS.slice();
  const faults = [];
  for(let i = 0; i < n; i++)
    faults.push(pool.splice(Math.floor(Math.random() * pool.length), 1)[0]);
  faults.forEach(f => f.apply(ids));
  rebuildAllDerived();
  currentTicket = { ids, faults };
  currentScenario = ticketScenario(faults);
  xpChallengeToken = "ticket:" + uid("t");
  xpChallengeAwarded = false;
  hintIndex = 0;
  document.getElementById("hint-list").innerHTML = "";
  resetHintBtn();
  document.getElementById("solution-btn").style.display = "block";
  document.getElementById("scenario-select").selectedIndex = -1;
  if(typeof openTablet === "function") openTablet("scen");
  renderScenarioMeta();
  touchState();
}

/* ============================================================
   CONTRACT MODE — generated build briefs ("set up an office for…")
   ============================================================ */
const CONTRACT_COMPANIES = [
  "Northwyrm Logistics", "Bluetide Harbour Media", "Cedarhollow Accounting", "Moonfang Dental",
  "Ironroot Games", "Brightwyrm Tutoring", "Marrowgear Robotics", "Fjordwyrm Analytics",
];
const CONTRACT_DEPTS = [
  { name: "engineering", vlan: 10 }, { name: "sales", vlan: 20 }, { name: "finance", vlan: 30 },
  { name: "guests", vlan: 40 }, { name: "ops", vlan: 50 }, { name: "cameras", vlan: 60 },
];
function generateContractSpec(tier, rand){
  rand = rand || Math.random;
  const pick = a => a[Math.floor(rand() * a.length) % a.length];
  const pool = CONTRACT_DEPTS.slice();
  const take = () => pool.splice(Math.floor(rand() * pool.length) % pool.length, 1)[0];
  const nDepts = tier === 3 ? 3 : 2;
  const depts = Array.from({ length: nDepts }, take)
    .map(d => ({ ...d, hosts: 1 + Math.floor(rand() * 2), net: `10.0.${d.vlan}.0` }));
  if(tier === 3 && !depts.some(d => d.name === "guests"))
    depts[nDepts - 1] = { name: "guests", vlan: 40, hosts: 1, net: "10.0.40.0" };
  return { tier, company: pick(CONTRACT_COMPANIES), depts };
}
function contractScenario(spec){
  const { tier, depts, company } = spec;
  const deptHosts = d => devsBy("host").filter(h =>
    h.cfg.ip && sameSubnet(h.cfg.ip, d.net, 24) && hostAccessVlan(h) === d.name);
  const checks = [];
  checks.push({ desc: "A switch is placed and renamed (committed host-name)",
    test: () => devsBy("switch").some(sw => cfgGet(sw.config, ["system", "host-name"])) });
  for(const d of depts){
    checks.push({ desc: `${d.name}: vlan "${d.name}" (id ${d.vlan}) exists on a switch`,
      test: () => devsBy("switch").some(sw => D(sw).vlans[d.name] && D(sw).vlans[d.name].id === d.vlan) });
    checks.push({ desc: `${d.name}: ${d.hosts} host(s) on access ports in vlan ${d.name}, addressed in ${d.net}/24`,
      test: () => deptHosts(d).length >= d.hosts });
    if(d.hosts >= 2) checks.push({ desc: `${d.name}: its hosts can reach each other`,
      test: () => { const hs = deptHosts(d); return hs.length >= 2 && pingOk(hs[0], hs[1].cfg.ip); } });
  }
  if(tier === 1){
    checks.push({ desc: "Departments are isolated from each other (pings fail both ways)",
      test: () => {
        const a = deptHosts(depts[0])[0], b = deptHosts(depts[1])[0];
        return !!(a && b) && !pingOk(a, b.cfg.ip) && !pingOk(b, a.cfg.ip);
      } });
  }
  if(tier >= 2){
    for(const d of depts)
      checks.push({ desc: `${d.name}: online — a ${d.name} host reaches the internet (8.8.8.8)`,
        test: () => deptHosts(d).some(h => pingOk(h, "8.8.8.8")) });
  }
  if(tier === 3){
    checks.push({ desc: "Two switches, one trunk carrying all three vlans (both ends)",
      test: () => Object.values(links).some(l => {
        const a = devices[l.a.dev], b = devices[l.b.dev];
        if(!a || !b || a.type !== "switch" || b.type !== "switch") return false;
        const pa = D(a).portCfg[l.a.port], pb = D(b).portCfg[l.b.port];
        return pa && pb && pa.mode === "trunk" && pb.mode === "trunk" &&
               pa.vlanIds.length >= 3 && pb.vlanIds.length >= 3;
      }) });
    const guests = depts.find(d => d.name === "guests");
    const others = depts.filter(d => d !== guests);
    checks.push({ desc: "guests: walled off from the other departments, but still online",
      test: () => {
        const g = deptHosts(guests)[0];
        if(!g || !pingOk(g, "8.8.8.8")) return false;
        return others.every(o => { const oh = deptHosts(o)[0]; return oh && !pingOk(g, oh.cfg.ip); });
      } });
  }
  const brief = depts.map(d => `  ${d.name} — vlan ${d.vlan}, subnet ${d.net}/24, ${d.hosts} host(s)`).join("\n");
  const tierName = tier === 1 ? "Small office" : tier === 2 ? "Office with internet" : "Two-room campus";
  return {
    id: "contract-tier" + tier,
    title: `Contract: ${company}`,
    isContract: true,
    desc: `${tierName} build for ${company}. Empty canvas, your design.\n\nDepartments:\n${brief}\n\n` + (
      tier === 1 ? "Requirement: each department reaches itself and NOT the other." :
      tier === 2 ? "Requirement: every department gets internet access — router, ISP uplink, gateways, default routes, and source NAT (the internet won't answer private addresses)." :
      "Requirement: everyone online across both rooms, and guests walled off from the other departments by policy (filters), without losing their internet."),
    checks,
    hints: [
      "Sketch the plan before touching the canvas: one vlan + one /24 per department, gateway at .1 by convention.",
      tier === 1
        ? "One switch does it: define the vlans, then put each department's hosts on access ports in their vlan."
        : "Gateways can be irb units on the switch (set vlans <dept> l3-interface irb.<n>) or router legs — irb scales better as departments grow. And don't forget source NAT on the edge router, or 8.8.8.8 will never answer.",
      tier === 3
        ? "Isolation-with-internet means routing exists but policy forbids it: a filter on the guests' gateway — discard toward the other subnets, then accept the rest."
        : "Prove each requirement with pings from the hosts as you build — the objectives update live.",
    ],
  };
}

async function generateSeniorTicket(){
  if(Object.keys(devices).length &&
     !(await modalConfirm("Senior incident?",
       "Multi-fault incident: THREE independent faults at once, no hints about how many. You must rule out layers systematically rather than find one obvious break.\n\nThis replaces the canvas with the standard two-rack site.",
       "Page me in")))
    return;
  if(typeof pushUndo === "function") pushUndo();
  const ids = buildTicketBase();
  const pool = TICKET_FAULTS.slice();
  const faults = [];
  for(let i = 0; i < 3 && pool.length; i++)
    faults.push(pool.splice(Math.floor(Math.random() * pool.length), 1)[0]);
  faults.forEach(f => f.apply(ids));
  rebuildAllDerived();
  currentTicket = { ids, faults, senior: true };
  currentScenario = ticketScenario(faults);
  currentScenario.title = "Senior Incident \u2014 multi-fault";
  currentScenario.desc = "Multiple independent faults are live at once. Symptoms will overlap and mislead \u2014 fixing one may not visibly change anything until another is also fixed.\n\n" +
    currentScenario.desc +
    "\n\nWork it like a real major incident: establish what DOES work, divide by layer, and re-test after every single change.";
  xpChallengeToken = "senior:" + uid("s");
  xpChallengeAwarded = false;
  hintIndex = 0;
  document.getElementById("hint-list").innerHTML = "";
  resetHintBtn();
  document.getElementById("solution-btn").style.display = "block";
  document.getElementById("scenario-select").selectedIndex = -1;
  if(typeof openTablet === "function") openTablet("scen");
  renderScenarioMeta();
  touchState();
}
async function generateContract(){
  const tier = await modalChoice("New contract", "Pick the job size — the brief is generated, the canvas is yours.", [
    { value: 1, label: "Small office", desc: "One switch, two departments, strict isolation" },
    { value: 2, label: "Office with internet", desc: "Adds a router, ISP uplink, gateways and default routes" },
    { value: 3, label: "Two-room campus", desc: "Two switches, a trunk, three departments, policy-based guest isolation" },
  ]);
  if(tier === null) return;
  if(Object.keys(devices).length &&
     !(await modalConfirm("Clear the canvas?", "Contracts are built from scratch — the current lab will be wiped. Scenario progress is kept.", "Clear and start")))
    return;
  if(typeof pushUndo === "function") pushUndo();
  wipeLab();
  rebuildAllDerived();
  currentScenario = contractScenario(generateContractSpec(tier));
  currentTicket = null;
  xpChallengeToken = "contract:" + uid("c");
  xpChallengeAwarded = false;
  hintIndex = 0;
  document.getElementById("hint-list").innerHTML = "";
  resetHintBtn();
  document.getElementById("scenario-select").selectedIndex = -1;
  if(typeof openTablet === "function") openTablet("scen");
  renderScenarioMeta();
  touchState();
}
document.getElementById("contract-btn").onclick = () => { if(typeof SFX !== "undefined") SFX.ticket(); generateContract(); };

/* ============================================================
   SCENARIO PANEL / PROGRESS / EXAM MODE
   ============================================================ */
let currentScenario = SCENARIOS[0];
let hintIndex = 0;
let PROGRESS = {};
try{ PROGRESS = JSON.parse(localStorage.getItem(LS_PROGRESS) || "{}") || {}; }catch(e){ PROGRESS = {}; }
let examState = { active: false, start: 0 };

const SCEN_KINDS = {
  empty: { tag: "empty canvas", text: "Starts from an empty canvas: you place and cable everything yourself" },
  starter: { tag: "starter topology", text: "Starts from a small pre-built topology: load the setup, then finish it" },
  site: { tag: "existing site", text: "Starts from a full running site with buildings and racks: load the setup, then work the ticket" },
};
function scenKind(s){ return s.kind || (s.group ? "site" : (s.setup ? "starter" : "empty")); }
const scenSelect = document.getElementById("scenario-select");
const scenGroupSelect = document.getElementById("scenario-group");
const SCEN_GROUPS = [BASICS_GROUP, "Starter topology: switching", "Starter topology: routing and WAN",
  "Starter topology: services", "Starter topology: safety and operations", SITE_L1, SITE_L2, SITE_L3, SITE_L4, DESK_GROUP,
  COLO_HYGIENE, COLO_ISOLATION, COLO_PROVISION, COLO_INCIDENT, BGP_L1, BGP_L2, BGP_L3, BGP_L4];
const SCEN_TOPIC = {
  "trunk-span": 1, "lacp-bundle": 1, "rstp-loop": 1, "storm-control": 1, "rogue-switch": 1,
  "interconnect-recovery": 2, "asymmetric-routing": 2, "nat-edge": 2, "ospf-backbone": 2, "speak-bgp": 2,
  "dhcp-serve": 3, "wireless-office": 3, "name-and-serve": 3,
};
function scenGroup(s){ return s.group || (s.setup ? SCEN_GROUPS[SCEN_TOPIC[s.id] || 4] : SCEN_GROUPS[0]); }
let scenGroupShown = SCEN_GROUPS[0];
function renderScenSelect(){
  const idx = SCENARIOS.indexOf(currentScenario);
  if(idx >= 0 && !currentScenario.isTicket) scenGroupShown = scenGroup(currentScenario);
  scenGroupSelect.innerHTML = "";
  SCEN_GROUPS.forEach(g => {
    const inG = SCENARIOS.filter(s => scenGroup(s) === g);
    const opt = document.createElement("option");
    opt.value = g;
    opt.textContent = g + "  (" + inG.filter(s => PROGRESS[s.id] && PROGRESS[s.id].done).length + "/" + inG.length + " done)";
    scenGroupSelect.appendChild(opt);
  });
  scenGroupSelect.value = scenGroupShown;
  scenGroupSelect.selectedIndex = SCEN_GROUPS.indexOf(scenGroupShown);
  scenSelect.innerHTML = "";
  let pos = -1, n = 0;
  SCENARIOS.forEach((s, i) => {
    if(scenGroup(s) !== scenGroupShown) return;
    const opt = document.createElement("option");
    opt.value = i;
    opt.textContent = (PROGRESS[s.id] && PROGRESS[s.id].done ? "✓ " : "") + s.title;
    scenSelect.appendChild(opt);
    if(i === idx) pos = n;
    n++;
  });
  const live = currentScenario.isTicket || idx < 0;
  scenSelect.selectedIndex = live ? -1 : pos;
  if(!live) scenSelect.value = String(idx);
  renderScenBoard();
}
let scenBoardOpen = true;
try{ scenBoardOpen = localStorage.getItem("junoslab-scen-board") !== "closed"; }catch(e){}
function setScenBoard(open){
  scenBoardOpen = !!open;
  try{ localStorage.setItem("junoslab-scen-board", scenBoardOpen ? "open" : "closed"); }catch(e){}
  renderScenBoard();
}
function tourResolve(token){
  const all = Object.values(devices);
  if(token === "@fresh") return all.filter(d => d.brandNew || /· new$/.test(d.role || ""));
  if(token === "@hosts") return all.filter(d => d.type === "host");
  if(token === "@ups") return all.filter(d => d.type === "ups");
  const d = byName(token);
  return d ? [d] : [];
}
function tourLabel(d){
  if(d.role) return d.role;
  if(d.type === "host") return hostOsLabel(d);
  return { switch: "Junos switch", router: "Junos router", server: "Server", isp: "Internet provider", crac: "Cooling", ups: "UPS battery", ap: "Wi-Fi access point" }[d.type] || d.type;
}
function tourGlow(dev){
  const g = document.querySelector('[data-dev="' + dev.id + '"]');
  if(!g || !g.classList) return;
  g.classList.add("tour-glow");
  setTimeout(() => { if(g.classList) g.classList.remove("tour-glow"); }, 1600);
}
function renderSiteTour(){
  const box = document.getElementById("scen-tour");
  if(!box) return;
  box.innerHTML = "";
  const t = currentScenario.tour;
  if(!t || examState.active){ box.style.display = "none"; return; }
  box.style.display = "block";
  const keys = t.touch || t.start || [];
  const picked = [];
  keys.forEach(k => tourResolve(k).forEach(d => { if(picked.indexOf(d) < 0) picked.push(d); }));
  box.appendChild(sbEl("div", "tour-head", t.touch ? "This ticket touches" : "Fault-finding ticket: start here"));
  if(!picked.length){
    box.appendChild(sbEl("div", "tour-note", "Load the starting setup below to see the site."));
    return;
  }
  picked.forEach(d => {
    const row = sbEl("button", "tour-row");
    row.appendChild(sbEl("span", "tour-name", d.brandNew ? "new switch" : d.name));
    row.appendChild(sbEl("span", "tour-role", tourLabel(d)));
    row.title = "Show " + d.name + " on the canvas";
    row.onclick = () => tourGlow(d);
    box.appendChild(row);
  });
  const rest = Object.values(devices).filter(d => picked.indexOf(d) < 0 && d.type !== "crac" && d.type !== "ups");
  if(rest.length)
    box.appendChild(sbEl("div", "tour-note", (t.touch ? "Everything else can be left alone: " : "Everything else is on the canvas too, and any of it could be the cause: ") + rest.map(d => d.name).join(", ") + "."));
}
const SCEN_BANDS = [
  { key: "empty", title: "Basics, in order", note: "Start here, top to bottom", groups: [0] },
  { key: "starter", title: "Starter topology", note: "A small setup is loaded, you finish it", groups: [1, 2, 3, 4] },
  { key: "site", title: "Existing site", note: "A full datacenter and office is running, you work a ticket", groups: [5, 6, 7, 8] },
  { key: "colo", title: "Multi-tenant datacenter", note: "One hall, three customers and your NOC: real provider tickets", groups: [10, 11, 12, 13] },
  { key: "bgp", title: "BGP step by step", note: "One idea per scenario, from a single session to two providers and your own network. BGP 1 to 7 are short: one router, a few commands each", groups: [14, 15, 16, 17] },
  { key: "desks", title: "Mixed desks", note: "Windows, Mac and Linux side by side: same job, three sets of commands. Short and gentle: a good next step right after Basics 1 to 4b", groups: [9] },
];
function scenGroupShort(g){
  const t = g.slice(g.indexOf(":") + 1).trim();
  return t.charAt(0).toUpperCase() + t.slice(1);
}
function scenDone(s){ return !!(PROGRESS[s.id] && PROGRESS[s.id].done); }
function sbEl(tag, cls, text){
  const e = document.createElement(tag);
  if(cls) e.className = cls;
  if(text !== undefined) e.textContent = text;
  return e;
}
function renderScenBoard(){
  const board = document.getElementById("scen-board");
  const btn = document.getElementById("scen-browse");
  if(!board || !btn) return;
  const idx = SCENARIOS.indexOf(currentScenario);
  const live = currentScenario.isTicket || idx < 0;
  btn.textContent = (live ? "Live ticket" : currentScenario.title) + (scenBoardOpen ? "  (hide list)" : "  (show all " + SCENARIOS.length + ")");
  board.style.display = scenBoardOpen ? "block" : "none";
  board.innerHTML = "";
  if(!scenBoardOpen) return;
  SCEN_BANDS.forEach(band => {
    const all = SCENARIOS.filter(s => band.groups.includes(SCEN_GROUPS.indexOf(scenGroup(s))));
    const doneN = all.filter(scenDone).length;
    const row = sbEl("section", "sb-band sb-" + band.key);
    const rail = sbEl("div", "sb-rail");
    rail.appendChild(sbEl("div", "sb-band-title", band.title));
    rail.appendChild(sbEl("div", "sb-band-note", band.note));
    const meter = sbEl("div", "sb-meter");
    const fill = sbEl("div", "sb-meter-fill");
    fill.style.width = Math.round(doneN / all.length * 100) + "%";
    meter.appendChild(fill);
    rail.appendChild(meter);
    const redoN = all.filter(s => scenDone(s) && scenNeedsRedo(s)).length;
    rail.appendChild(sbEl("div", "sb-count", doneN + " of " + all.length + " done" + (redoN ? ", " + redoN + " to redo clean" : "")));
    row.appendChild(rail);
    const cols = sbEl("div", "sb-cols" + (band.groups.length === 1 ? " sb-flat" : ""));
    band.groups.forEach(gi => {
      const g = SCEN_GROUPS[gi];
      const col = sbEl("div", "sb-group");
      if(band.groups.length > 1) col.appendChild(sbEl("div", "sb-head", scenGroupShort(g)));
      const list = sbEl("div", "sb-list");
      SCENARIOS.forEach((s, i) => {
        if(scenGroup(s) !== g) return;
        const m = s.title.match(/^(\d+[a-z]?)\.\s*(.*)$/);
        const redo = scenDone(s) && scenNeedsRedo(s);
        const it = sbEl("button", "sb-item" + (scenDone(s) ? " done" : "") + (redo ? " redo" : "") + (!live && i === idx ? " cur" : ""));
        it.appendChild(sbEl("span", "sb-num", m ? m[1] : ""));
        it.appendChild(sbEl("span", "sb-name", m ? m[2] : s.title));
        it.appendChild(sbEl("span", "sb-tick", redo ? "redo" : (scenDone(s) ? "done" : "")));
        it.title = s.title + (redo ? " (finished with " + (HINTLOG[s.id].hints || 0) + " hint" + (HINTLOG[s.id].hints === 1 ? "" : "s") + " and " + (HINTLOG[s.id].errs || 0) + " rejected command" + (HINTLOG[s.id].errs === 1 ? "" : "s") + ": redo it clean)" : "");
        it.onclick = () => { scenBoardOpen = false; try{ localStorage.setItem("junoslab-scen-board", "closed"); }catch(e){} pickScenario(i); };
        list.appendChild(it);
      });
      col.appendChild(list);
      cols.appendChild(col);
    });
    row.appendChild(cols);
    board.appendChild(row);
  });
}
function renderScenarioMeta(){
  document.getElementById("scen-title").textContent = currentScenario.title;
  document.getElementById("scen-desc").textContent = currentScenario.desc;
  const introEl = document.getElementById("scen-intro");
  if(introEl){
    const has = !!currentScenario.intro && !examState.active;
    introEl.style.display = has ? "block" : "none";
    document.getElementById("scen-intro-text").textContent = has ? currentScenario.intro : "";
    if(has){
      const band = SCEN_BANDS.find(b => b.groups.includes(SCEN_GROUPS.indexOf(scenGroup(currentScenario))));
      const known = !!band && SCENARIOS.some(s => scenDone(s) && band.groups.includes(SCEN_GROUPS.indexOf(scenGroup(s))));
      introEl.open = !known;
    }
  }
  renderSiteTour();
  const kindEl = document.getElementById("scen-kind");
  if(kindEl){
    const live = currentScenario.isTicket || SCENARIOS.indexOf(currentScenario) < 0;
    kindEl.textContent = live ? "" : SCEN_KINDS[scenKind(currentScenario)].text;
    kindEl.className = live ? "" : "kind-" + scenKind(currentScenario);
    kindEl.style.display = live ? "none" : "block";
  }
  document.getElementById("load-setup-btn").style.display =
    (currentScenario.setup && !examState.active) ? "block" : "none";
  document.getElementById("hint-btn").style.display = examState.active ? "none" : "block";
  document.getElementById("solution-btn").style.display = currentScenario.isTicket ? "block" : "none";
  const pn = document.getElementById("scen-pageno");
  if(pn){
    const i = SCENARIOS.indexOf(currentScenario);
    pn.textContent = i >= 0 ? `page ${i + 1} of ${SCENARIOS.length}`
      : currentScenario.isTicket ? "active ticket" : "active contract";
  }
  renderObjectives();
}
let sfxObjState = { id: null, done: 0 };
let objFreshSeen = { id: null, set: {} };
function renderObjectives(){
  const objDiv = document.getElementById("scen-objectives");
  objDiv.innerHTML = "";
  let all = currentScenario.checks.length > 0;
  let doneCount = 0;
  let nextShown = false;
  const exam = examState.active;
  if(objFreshSeen.id !== currentScenario.id){ objFreshSeen = { id: currentScenario.id, set: {} }; }
  currentScenario.checks.forEach((c, ci) => {
    let done = false;
    try{ done = !!c.test(); }catch(e){ done = false; }
    if(done) doneCount++;
    if(!done) all = false;
    const isNext = !done && !nextShown && !exam;
    if(isNext) nextShown = true;
    let fresh = false;
    if(done){
      if(!objFreshSeen.set[ci]) objFreshSeen.set[ci] = Date.now();
      fresh = Date.now() - objFreshSeen.set[ci] < 1200;
    } else if(objFreshSeen.set[ci]) delete objFreshSeen.set[ci];
    const el2 = document.createElement("div");
    el2.className = "obj" + (done ? " done" : "") + (fresh ? " obj-fresh" : "") + (c.why && !exam ? " obj-has-why" : "") + (isNext ? " obj-next" : "");
    const dot = document.createElement("div"); dot.className = "dot";
    const span = document.createElement("span"); span.textContent = c.desc;
    el2.append(dot, span);
    if(c.why && !exam){
      const q = document.createElement("button");
      q.className = "obj-why-btn";
      q.type = "button";
      q.textContent = "?";
      q.title = "Why does this matter?";
      const whyEl = document.createElement("div");
      whyEl.className = "obj-why";
      whyEl.textContent = c.why;
      whyEl.style.display = isNext ? "block" : "none";
      if(isNext) q.classList.add("obj-why-open");
      q.onclick = (e) => {
        e.stopPropagation();
        const open = whyEl.style.display !== "none";
        whyEl.style.display = open ? "none" : "block";
        q.classList.toggle("obj-why-open", !open);
        if(!open && typeof SFX !== "undefined") SFX.tick();
      };
      el2.appendChild(q);
      el2.appendChild(whyEl);
    }
    objDiv.appendChild(el2);
  });
  if(sfxObjState.id !== currentScenario.id){
    sfxObjState = { id: currentScenario.id, done: doneCount };
  } else {
    if(doneCount > sfxObjState.done && !all){
      if(typeof SFX !== "undefined") SFX.ding();
      if(typeof nocEvent === "function" && nocEvent) nocEvent("objective");
    }
    sfxObjState.done = doneCount;
  }
  return all;
}
function evalChecks(){
  if(!document.getElementById("tab-scen")) return;
  if(SETUP_BUSY) return;
  const all = renderObjectives();
  if(all && (currentScenario.isTicket || currentScenario.isContract) && !xpChallengeAwarded){
    xpChallengeAwarded = true;
    if(typeof prepOnHandsOn === "function" && currentScenario.isTicket && currentTicket)
      prepOnHandsOn("ticket", { faults: currentTicket.faults.map(f => f.id), hints: hintIndex, revealed: !!currentTicket.revealed });
    if(typeof awardXp === "function"){
      if(currentScenario.isTicket)
        awardXp(Math.round(ticketXpValue(currentTicket.faults) * (currentTicket.senior ? 1.5 : 1)), currentScenario.title);
      else awardXp(CONTRACT_XP[currentScenario.id.replace("contract-tier", "")] || 30, currentScenario.title);
    }
  }
  if(!all && hintRunLogged === currentScenario.id && !Object.keys(devices).length) hintRunReset();
  if(all && Object.keys(devices).length){
    const id = currentScenario.id;
    const first = !(PROGRESS[id] && PROGRESS[id].done);
    if(!currentScenario.isTicket && !currentScenario.isContract && SCENARIOS.indexOf(currentScenario) >= 0 && hintRunLogged !== id){
      hintRunLogged = id;
      hintLogRecord(id);
      if(!first) renderScenSelect();
    }
    if(!currentScenario.isTicket && !currentScenario.isContract && prepHandsFired !== id && typeof prepOnHandsOn === "function"){
      prepHandsFired = id;
      prepOnHandsOn(id, { hints: hintIndex, revealed: false });
    }
    if(first){
      PROGRESS[id] = { done: true, at: Date.now() };
      if(examState.active){
        PROGRESS[id].examSeconds = Math.round((Date.now() - examState.start) / 1000);
      }
      try{ localStorage.setItem(LS_PROGRESS, JSON.stringify(PROGRESS)); }catch(e){}
      renderScenSelect();
      if(typeof SFX !== "undefined") SFX.fanfare();
      if(typeof nocEvent === "function" && nocEvent) nocEvent("done", currentScenario.title);
      if(typeof courseOnComplete === "function") setTimeout(function(){ courseOnComplete(currentScenario.id); }, 400);
      if(typeof incidentDebrief === "function" && typeof currentIncident !== "undefined" && currentIncident)
        setTimeout(function(){ incidentDebrief(); }, 900);
      if(typeof awardXp === "function" && !(currentScenario.isTicket || currentScenario.isContract))
        awardXp(20, currentScenario.title);
      document.getElementById("scen-objectives").classList.add("done-flash");
      setTimeout(() => document.getElementById("scen-objectives").classList.remove("done-flash"), 1100);
    }
    if(examState.active){
      const secs = Math.round((Date.now() - examState.start) / 1000);
      examState.active = false;
      document.getElementById("exam-btn").classList.remove("active");
      document.getElementById("exam-timer").style.display = "none";
      modalConfirm("Exam passed", `"${currentScenario.title}" completed in ${Math.floor(secs / 60)}m ${secs % 60}s — with no hints and no pre-built setup.`, "Nice");
      renderScenarioMeta();
    }
  }
}
function resetHintBtn(){
  const b = document.getElementById("hint-btn");
  b.disabled = false;
  b.textContent = "Give me a hint";
}
let prepHandsFired = null;
const LS_HINTLOG = "junoslab-hintlog";
let HINTLOG = {};
try{ HINTLOG = JSON.parse(localStorage.getItem(LS_HINTLOG) || "{}") || {}; }catch(e){ HINTLOG = {}; }
let hintReveals = 0, hintRunLogged = null, runErrs = 0;
const RUN_ERR_LIMIT = 5;
const RUN_ERR_RE = /syntax error|unknown command|not recognized|command not found|missing argument|statement is incomplete|usage:/i;
function hintLogSave(){ try{ localStorage.setItem(LS_HINTLOG, JSON.stringify(HINTLOG)); }catch(e){} }
function hintRunReset(){
  hintIndex = 0; hintReveals = 0; hintRunLogged = null; runErrs = 0;
  const list = document.getElementById("hint-list");
  if(list) list.innerHTML = "";
  resetHintBtn();
}
function hintLogRecord(id){
  const prev = HINTLOG[id] || { runs: 0, clean: false };
  const rec = { runs: (prev.runs || 0) + 1, clean: !!prev.clean, hints: hintIndex, reveals: hintReveals, errs: runErrs, at: Date.now() };
  if(hintIndex === 0 && runErrs < RUN_ERR_LIMIT) rec.clean = true;
  HINTLOG[id] = rec;
  hintLogSave();
}
function hintLogTouch(){
  if(currentScenario.isTicket || currentScenario.isContract || SCENARIOS.indexOf(currentScenario) < 0) return;
  if(hintIndex === 0 && runErrs < RUN_ERR_LIMIT) return;
  const id = currentScenario.id;
  const prev = HINTLOG[id] || { runs: 0, clean: false };
  if(prev.clean) return;
  prev.hints = Math.max(prev.hints || 0, hintIndex);
  prev.errs = Math.max(prev.errs || 0, runErrs);
  prev.at = Date.now();
  HINTLOG[id] = prev;
  hintLogSave();
}
function scenStruggled(h){ return !!(h && !h.clean && (h.hints > 0 || (h.errs || 0) >= RUN_ERR_LIMIT)); }
function scenNeedsRedo(s){ return scenStruggled(HINTLOG[s.id]); }
const LS_OOPS = "junoslab-oops", OOPS_MAX = 80;
let OOPS = { items: {} };
try{ const o = JSON.parse(localStorage.getItem(LS_OOPS) || "null"); if(o && o.items) OOPS = o; }catch(e){}
let oopsPending = [];
function oopsDist(a, b){
  const m = a.length, n = b.length; let prev = Array.from({ length: n + 1 }, (_, j) => j);
  for(let i = 1; i <= m; i++){
    const cur = [i];
    for(let j = 1; j <= n; j++) cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    prev = cur;
  }
  return prev[n];
}
function oopsNote(raw, failed){
  const c = String(raw || "").trim().replace(/\s+/g, " ");
  if(!c || c.length < 3) return;
  if(failed){
    oopsPending.push({ c, left: 4 });
    if(oopsPending.length > 4) oopsPending.shift();
    return;
  }
  oopsPending.forEach(p => p.left--);
  oopsPending = oopsPending.filter(p => p.left > 0);
  if(!oopsPending.length) return;
  let best = -1, bestR = 1;
  oopsPending.forEach((p, i) => {
    if(p.c === c) return;
    const r = oopsDist(p.c.toLowerCase(), c.toLowerCase()) / Math.max(p.c.length, c.length);
    if(r < bestR){ bestR = r; best = i; }
  });
  if(best < 0 || bestR > 0.4) return;
  const typed = oopsPending[best].c;
  oopsPending.splice(best, 1);
  const prev = OOPS.items[c] || { n: 0 };
  OOPS.items[c] = { want: c, typed, task: (currentScenario && currentScenario.title) || "", n: (prev.n || 0) + 1, at: Date.now() };
  const keys = Object.keys(OOPS.items);
  if(keys.length > OOPS_MAX) keys.sort((x, y) => OOPS.items[x].at - OOPS.items[y].at).slice(0, keys.length - OOPS_MAX).forEach(k => delete OOPS.items[k]);
  try{ localStorage.setItem(LS_OOPS, JSON.stringify(OOPS)); }catch(e){}
}
(function(){
  if(typeof runCliCommand !== "function") return;
  const orig = runCliCommand;
  runCliCommand = function(dev, raw, masked){
    const r = orig.apply(this, arguments);
    try{
      const failed = !!(String(raw || "").trim() && !masked && Array.isArray(r) && r.some(l => l && l.cls === "err" && RUN_ERR_RE.test(String(l.text || ""))));
      if(failed){
        runErrs++;
        hintLogTouch();
      }
      if(!masked && Array.isArray(r)) oopsNote(raw, r.some(l => l && l.cls === "err"));
    }catch(e){}
    return r;
  };
})();
function scenRedoList(){ return SCENARIOS.filter(s => scenDone(s) && scenNeedsRedo(s)); }
scenSelect.onchange = () => pickScenario(parseInt(scenSelect.value, 10));
scenGroupSelect.onchange = () => {
  const g = SCEN_GROUPS.includes(scenGroupSelect.value) ? scenGroupSelect.value : SCEN_GROUPS[0];
  pickScenario(SCENARIOS.findIndex(s => scenGroup(s) === g));
};
function pickScenario(i){
  currentScenario = SCENARIOS[i] || SCENARIOS[0];
  try{ localStorage.setItem("junoslab-scen-current", currentScenario.id); }catch(e){}
  currentTicket = null;
  prepHandsFired = null;
  hintRunReset();
  if(examState.active){
    examState.active = false;
    document.getElementById("exam-btn").classList.remove("active");
    document.getElementById("exam-timer").style.display = "none";
  }
  renderScenSelect();
  renderScenarioMeta();
}
document.getElementById("toggle-scenario").onclick = () => {
  if(typeof toggleTablet === "function") toggleTablet("scen");
};
function gotoScenario(i){
  const n = SCENARIOS.length;
  pickScenario(((i % n) + n) % n);
}
document.getElementById("scen-browse").onclick = () => setScenBoard(!scenBoardOpen);
document.getElementById("scen-prev").onclick = () => {
  const i = SCENARIOS.indexOf(currentScenario);
  gotoScenario((i < 0 ? 0 : i) - 1);
};
document.getElementById("scen-next").onclick = () => {
  const i = SCENARIOS.indexOf(currentScenario);
  gotoScenario((i < 0 ? -1 : i) + 1);
};
function maskHintParts(text){
  const re = /(\b(?:(?:set|delete)\s+(?!the\b|a\b|an\b|at\b|it\b|this\b|mode\b|removes\b|line\b|lines\b|of\b)|show\s+(?!commands\b|the\b|a\b|it\b|you\b)|run\s+(?=show\b|ping\b|traceroute\b)|ip\s+(?=a\b|addr|route\b|r\b|link\b|n\b|neigh|-)|(?:dhclient|traceroute|ipconfig|sudo|netsh|tracert|networksetup)\s+)(?:[^.!?]|\.(?=\S))*)/g;
  const parts = [];
  let last = 0, m;
  while((m = re.exec(text))){
    if(m.index > last) parts.push({ t: text.slice(last, m.index), cmd: false });
    parts.push({ t: m[1], cmd: true });
    last = m.index + m[1].length;
  }
  if(last < text.length) parts.push({ t: text.slice(last), cmd: false });
  return parts;
}
document.getElementById("hint-btn").onclick = () => {
  if(hintIndex >= currentScenario.hints.length) return;
  const div = document.createElement("div");
  div.className = "hint-line";
  const parts = maskHintParts(`Hint ${hintIndex + 1}: ${currentScenario.hints[hintIndex]}`);
  parts.forEach(p => {
    if(!p.cmd){ div.appendChild(document.createTextNode(p.t)); return; }
    const sp = document.createElement("span");
    sp.className = "hint-cmd";
    sp.textContent = p.t;
    sp.title = "Try it from the idea first — click to reveal the command";
    sp.onclick = () => { if(!sp.classList.contains("revealed")) hintReveals++; sp.classList.add("revealed"); };
    div.appendChild(sp);
  });
  if(hintIndex === 0 && SCENARIOS.indexOf(currentScenario) >= 0){
    const note = document.createElement("div");
    note.className = "hint-note";
    note.textContent = "Hints are fine. This run is logged as a hinted run. The scenario shows as redo on the board, and its topics come up first in Pockle and in Junle's Rehearsal, until you finish it once without hints.";
    document.getElementById("hint-list").appendChild(note);
  }
  document.getElementById("hint-list").appendChild(div);
  hintIndex++;
  hintLogTouch();
  if(hintIndex >= currentScenario.hints.length){
    const b = document.getElementById("hint-btn");
    b.textContent = "No more hints — you've got everything";
    b.disabled = true;
  }
};
document.getElementById("load-setup-btn").onclick = async () => {
  if(!currentScenario.setup) return;
  if(Object.keys(devices).length &&
     !(await modalConfirm("Load this scenario's setup?", "This replaces whatever is on the canvas with the scenario's starting topology.", "Load it")))
    return;
  if(typeof pushUndo === "function") pushUndo();
  wipeLab();
  currentScenario.setup();
  rebuildAllDerived();
  hintRunReset();
  touchState();
  renderScenarioMeta();
};
document.getElementById("exam-btn").onclick = () => {
  examState.active = !examState.active;
  document.getElementById("exam-btn").classList.toggle("active", examState.active);
  document.getElementById("exam-timer").style.display = examState.active ? "block" : "none";
  if(examState.active){
    examState.start = Date.now();
    if(typeof nocEvent === "function" && nocEvent) nocEvent("exam");
    document.getElementById("hint-list").innerHTML = "";
    hintIndex = 0;
    resetHintBtn();
  }
  renderScenarioMeta();
};
function updateExamTimer(){
  if(!examState.active) return;
  const s = Math.round((Date.now() - examState.start) / 1000);
  document.getElementById("exam-timer").textContent =
    `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")} — no hints, no setup. All objectives green = pass.`;
}
document.getElementById("ticket-btn").onclick = () => { if(typeof SFX !== "undefined") SFX.ticket(); generateTicket(); };
document.getElementById("senior-btn").onclick = () => { if(typeof SFX !== "undefined") SFX.alert(); generateSeniorTicket(); };
document.getElementById("night-btn").onclick = () => { if(typeof pickIncident === "function") pickIncident(); };
document.getElementById("solution-btn").onclick = () => {
  if(!currentTicket) return;
  currentTicket.revealed = true;
  modalConfirm("The fault(s)", currentTicket.faults.map(f => "• " + f.reveal).join("\n"), "Got it");
};

/* ============================================================
   BOOT
   ============================================================ */
function boot(){
  rebuildAllDerived();
  renderScenSelect();
  renderScenarioMeta();
  render();
  let saved = null;
  try{ saved = JSON.parse(localStorage.getItem(LS_AUTOSAVE) || "null"); }catch(e){}
  if(saved && saved.devices && saved.devices.length){
    modalConfirm("Resume previous lab?", "An autosaved lab from your last session is available. Resume it, or start fresh?", "Resume")
      .then(yes => {
        if(yes){
          loadLab(saved);
          let sid = null;
          try{ sid = localStorage.getItem("junoslab-scen-current"); }catch(e){}
          const si = sid ? SCENARIOS.findIndex(x => x.id === sid) : -1;
          if(si > 0 && currentScenario === SCENARIOS[0]) pickScenario(si);
        }
        else if(yes === false){ try{ localStorage.removeItem(LS_AUTOSAVE); }catch(e){} }
      });
  }
}
boot();

let predictOn = true;
try{
  const raw = localStorage.getItem("junoslab-predict");
  predictOn = raw === null ? true : raw === "on";
}catch(e){}
function setPredict(on){
  predictOn = on;
  try{ localStorage.setItem("junoslab-predict", on ? "on" : "off"); }catch(e){}
  const b = document.getElementById("predict-btn");
  if(b){ b.textContent = "Predict mode: " + (on ? "on" : "off"); b.classList.toggle("active", on); }
}
function passingCount(){
  if(!currentScenario || !currentScenario.checks) return 0;
  return currentScenario.checks.filter(c => { try{ return !!c.test(); }catch(e){ return false; } }).length;
}
function predictIntercept(dev, raw, masked){
  if(!predictOn || examState.active) return false;
  if(!dev || dev.cli.mode !== "cfg" || dev.cli.stage) return false;
  const t = raw.trim();
  if(!/^com(m(it?)?)?(\s+confirmed(\s+\d+)?)?$/.test(t) && !/^commit(\s+and-quit)?$/.test(t)) return false;
  if(!currentScenario || !currentScenario.checks || !currentScenario.checks.length) return false;
  if(currentScenario.id && PROGRESS[currentScenario.id] && PROGRESS[currentScenario.id].done) return false;
  const before = passingCount();
  if(before >= currentScenario.checks.length) return false;
  let firstEver = false;
  try{ firstEver = !localStorage.getItem("junoslab-predict-explained"); }catch(e){}
  if(firstEver){ try{ localStorage.setItem("junoslab-predict-explained", "1"); }catch(e){} }
  const intro = firstEver
    ? "First time seeing this: before every commit in a scenario you haven't finished yet, the lab asks you to predict the effect. Guessing wrong is fine \u2014 it's the fastest way to find a gap in your mental model. (Toggle it off any time with the Predict mode button.)\n\n"
    : "";
  modalChoice("Predict before you commit",
    intro + "What do you expect this commit to change for \u201c" + currentScenario.title + "\u201d?", [
    { value: "more", label: "Progress \u2014 more objectives will pass", desc: "The config I staged moves the scenario forward" },
    { value: "same", label: "No visible change yet", desc: "Necessary groundwork, but no objective flips on its own" },
    { value: "less", label: "Something will break", desc: "I am knowingly committing something disruptive" },
  ]).then(pred => {
    runCliCommand(dev, raw, masked);
    if(pred === null) return;
    setTimeout(() => {
      const after = passingCount();
      const actual = after > before ? "more" : after < before ? "less" : "same";
      const right = pred === actual;
      const what = actual === "more" ? `objectives went ${before} \u2192 ${after} \u2014 progress`
        : actual === "less" ? `objectives went ${before} \u2192 ${after} \u2014 something regressed`
        : `objectives stayed at ${before}`;
      if(typeof SFX !== "undefined") (right ? SFX.ding : SFX.womp)();
      const div = document.createElement("div");
      div.className = "hint-line " + (right ? "predict-right" : "predict-wrong");
      div.innerHTML = (right ? svgMark("check") + " Called it: " : svgMark("cross") + " Prediction missed: ") + what +
        (right ? "" : ". A missed prediction is a gap in the mental model \u2014 worth a look at show | compare before the next one.");
      document.getElementById("hint-list").prepend(div);
    }, 60);
  });
  return true;
}
(function(){
  const row = typeof document.querySelector === "function" ? document.querySelector(".scen-toprow") : null;
  if(row){
    const b = document.createElement("button");
    b.id = "predict-btn";
    b.title = "Before each commit in a scenario, guess the effect \u2014 then see if you were right";
    b.onclick = () => setPredict(!predictOn);
    row.appendChild(b);
  }
  setPredict(predictOn);
})();
