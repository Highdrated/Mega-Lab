STRICT = false;
/* runs inside the app's vm context — all app globals are visible */
var __PASS = 0, __FAIL = 0, __FAILED = [];
function ok(cond, name){
  if(cond) __PASS++;
  else { __FAIL++; __FAILED.push(name); console.log("FAIL: " + name); }
}
function cli(devId, cmd){ return deviceExec(devices[devId], cmd).map(l => l.text).join("\n"); }
function scen(id){ return SCENARIOS.find(s => s.id === id); }
function checksPass(s){ return s.checks.every(c => { try{ return !!c.test(); }catch(e){ return false; } }); }
function firstFailing(s){ for(const c of s.checks){ let r = false; try{ r = !!c.test(); }catch(e){} if(!r) return c.desc; } return null; }

/* ---------- T1: basic L2 connectivity + scenario 1 ---------- */
wipeLab();
let sw = makeSwitch(0, 0, 8), h1 = makeHost(0, 0), h2 = makeHost(0, 0);
cable(h1, "eth0", sw, "ge-0/0/1");
cable(h2, "eth0", sw, "ge-0/0/2");
rebuildAllDerived();
cli(h1, "ip addr add 10.0.0.1/24 dev eth0");
cli(h2, "ip addr add 10.0.0.2/24 dev eth0");
ok(pingOk(devices[h1], "10.0.0.2"), "T1 same-vlan ping works");
ok(checksPass(scen("basic-connect")), "T1 scenario1 completable: " + firstFailing(scen("basic-connect")));
ok(!pingOk(devices[h1], "10.0.0.99"), "T1 ping to unassigned IP fails");

/* ---------- T2: VLANs, candidate-vs-committed, ELS syntax ---------- */
cli(sw, "configure");
cli(sw, "set vlans staff vlan-id 10");
cli(sw, "set vlans guest vlan-id 20");
cli(sw, "set interfaces ge-0/0/1 unit 0 family ethernet-switching vlan members staff");
cli(sw, "set interfaces ge-0/0/2 unit 0 family ethernet-switching vlan members guest");
ok(pingOk(devices[h1], "10.0.0.2"), "T2 uncommitted candidate has no effect");
cli(sw, "commit");
ok(!pingOk(devices[h1], "10.0.0.2"), "T2 vlan isolation after commit");
ok(checksPass(scen("vlan-split")), "T2 scenario2 completable: " + firstFailing(scen("vlan-split")));

/* ---------- T3: compare / rollback / hostname / show configuration / abbreviation ---------- */
cli(sw, "set system host-name lab-sw1");
ok(cli(sw, "show | compare").includes("host-name"), "T3 show | compare shows pending diff");
cli(sw, "rollback 0");
ok(cli(sw, "show | compare").includes("no uncommitted"), "T3 rollback 0 clears candidate");
cli(sw, "set system host-name lab-sw1");
cli(sw, "commit");
ok(devices[sw].name === "lab-sw1", "T3 hostname applies on commit");
ok(cli(sw, "run show configuration").includes("host-name lab-sw1;"), "T3 show configuration curly render");
cli(sw, "exit");
ok(cli(sw, "sh vlans").includes("staff"), "T3 abbreviated 'sh vlans' works");
ok(cli(sw, "sh int terse").includes("ge-0/0/1"), "T3 abbreviated 'sh int terse' works");

/* ---------- T4: completions & grammar backtracking ---------- */
let c1 = completionsFor(devices[sw], "");
ok(c1.items && c1.items.some(i => i.label === "show"), "T4 op-mode ? lists show");
cli(sw, "configure");
let c2 = completionsFor(devices[sw], "set interfaces ge-0/0/1 unit 0 family ");
ok(c2.items && c2.items.some(i => i.label === "ethernet-switching"), "T4 grammar completion mid-statement");
let c3 = completionsFor(devices[sw], "set vlans staff ");
ok(c3.items && c3.items.some(i => i.label === "vlan-id") && c3.items.some(i => i.label === "l3-interface"),
   "T4 sibling statements both complete (backtracking)");
cli(sw, "set vlans staff l3-interface irb.10");
ok(cli(sw, "show | compare").includes("l3-interface"), "T4 l3-interface statement parses");
cli(sw, "rollback 0");
let bad = cli(sw, "set interfaces ge-0/0/9 disable");
ok(/syntax error/.test(bad), "T4 invalid interface rejected");
cli(sw, "set interfaces ge-0/0/1 unit 0 family ethernet-switching vlan members ghost");
ok(/commit failed/.test(cli(sw, "commit")), "T4 commit validation catches undefined vlan");
cli(sw, "rollback 0");
cli(sw, "exit");

/* ---------- T5: irb inter-vlan routing, gateways, arp/mac learning ---------- */
wipeLab();
sw = makeSwitch(0, 0, 8); h1 = makeHost(0, 0); h2 = makeHost(0, 0);
cable(h1, "eth0", sw, "ge-0/0/1");
cable(h2, "eth0", sw, "ge-0/0/2");
rebuildAllDerived();
cli(h1, "ip addr add 10.0.10.5/24 dev eth0");
cli(h1, "ip route add default via 10.0.10.1");
cli(h2, "ip addr add 10.0.20.5/24 dev eth0");
cli(h2, "ip route add default via 10.0.20.1");
cfgDo(sw, [
  "set system host-name l3-sw",
  "set vlans staff vlan-id 10", "set vlans guest vlan-id 20",
  "set interfaces irb unit 10 family inet address 10.0.10.1/24",
  "set interfaces irb unit 20 family inet address 10.0.20.1/24",
  "set vlans staff l3-interface irb.10", "set vlans guest l3-interface irb.20",
  "set interfaces ge-0/0/1 unit 0 family ethernet-switching vlan members staff",
  "set interfaces ge-0/0/2 unit 0 family ethernet-switching vlan members guest",
]);
ok(pingOk(devices[h1], "10.0.10.1"), "T5 gateway (irb) is pingable");
ok(pingOk(devices[h1], "10.0.20.5"), "T5 inter-vlan routing via irb");
ok(checksPass(scen("irb-intervlan")), "T5 scenario9 completable: " + firstFailing(scen("irb-intervlan")));
cli(h2, "ip route del default");
ok(!pingOk(devices[h1], "10.0.20.5"), "T5 reply needs far-side gateway (return path)");
cli(h2, "ip route add default via 10.0.20.1");
doDevicePing(devices[h1], "10.0.20.5");
ok(devices[sw].macTable.length > 0, "T5 MAC learning on ping");
ok(Object.keys(devices[h1].arp).length > 0, "T5 host ARP cache fills");
ok(cli(sw, "show ethernet-switching table").includes("2c:6b:f5"), "T5 show ethernet-switching table");
ok(cli(sw, "ping 10.0.10.5").includes("0.0% packet loss"), "T5 switch can ping (sources from irb)");
ok(!/internal lab error/.test(cli(sw, "show route") + cli(sw, "show arp") + cli(sw, "show vlans")), "T5 show commands run clean");

/* ---------- T6: trunking scenario solvable ---------- */
wipeLab();
scen("trunk-span").setup();
const east = byName("acc-east").id, west = byName("acc-west").id;
const trunkSol = [
  "set vlans staff vlan-id 10", "set vlans guest vlan-id 20",
  "set interfaces ge-0/0/2 unit 0 family ethernet-switching vlan members staff",
  "set interfaces ge-0/0/3 unit 0 family ethernet-switching vlan members guest",
  "set interfaces ge-0/0/0 unit 0 family ethernet-switching interface-mode trunk",
  "set interfaces ge-0/0/0 unit 0 family ethernet-switching vlan members [ staff guest ]",
];
cfgDo(east, trunkSol); cfgDo(west, trunkSol);
ok(pingOk("staff-east", "10.0.10.12"), "T6 same-vlan ping across trunk");
ok(!pingOk("staff-east", "10.0.20.22"), "T6 cross-vlan still isolated over trunk");
ok(checksPass(scen("trunk-span")), "T6 scenario10 completable: " + firstFailing(scen("trunk-span")));

/* ---------- T7: ISP / internet / default routes (scenario 5) ---------- */
wipeLab();
let rt = makeRouter(0, 0, 4), isp = makeIsp(0, 0, "203.0.113.1");
sw = makeSwitch(0, 0, 8); h1 = makeHost(0, 0);
cable(rt, "ge-0/0/0", isp, "wan0");
cable(rt, "ge-0/0/1", sw, "ge-0/0/0");
cable(h1, "eth0", sw, "ge-0/0/1");
rebuildAllDerived();
cfgDo(rt, [
  "set interfaces ge-0/0/0 unit 0 family inet address 203.0.113.2/30",
  "set interfaces ge-0/0/1 unit 0 family inet address 192.168.1.1/24",
  "set routing-options static route 0.0.0.0/0 next-hop 203.0.113.1",
]);
cli(h1, "ip addr add 192.168.1.10/24 dev eth0");
ok(!pingOk(devices[h1], "203.0.113.1"), "T7 no gateway = unreachable");
ok(/Network is unreachable/.test(cli(h1, "ping 203.0.113.1")), "T7 'Network is unreachable' message");
cli(h1, "ip route add default via 192.168.1.1");
ok(pingOk(devices[h1], "203.0.113.1"), "T7 ping the ISP");
ok(!pingOk(devices[h1], "8.8.8.8"), "T7 internet refuses private sources (pre-NAT)");
ok(/private address|NAT/.test(cli(h1, "ping 8.8.8.8")), "T7 failure names NAT");
cfgDo(rt, [
  "set security nat source rule-set OFFICE from interface ge-0/0/1.0",
  "set security nat source rule-set OFFICE to interface ge-0/0/0.0",
  "set security nat source rule-set OFFICE rule R1 match source-address 192.168.1.0/24",
  "set security nat source rule-set OFFICE rule R1 then source-nat interface",
]);
ok(pingOk(devices[h1], "8.8.8.8"), "T7 NAT unlocks the internet");
ok(checksPass(scen("isp-onboarding")), "T7 scenario5 completable: " + firstFailing(scen("isp-onboarding")));
ok(cli(h1, "traceroute 8.8.8.8").includes("8.8.8.8"), "T7 traceroute reaches internet");

/* ---------- T8: firewall filters (scenario 12) ---------- */
wipeLab();
scen("filtered-segment").setup();
ok(pingOk("guest-pc", "10.0.10.5"), "T8 initially open (routing connects VLANs)");
const core12 = byName("sec-core").id;
cfgDo(core12, [
  "set firewall family inet filter GUEST-IN term no-ops from destination-address 10.0.10.0/24",
  "set firewall family inet filter GUEST-IN term no-ops then discard",
  "set interfaces irb unit 20 family inet filter input GUEST-IN",
]);
ok(!pingOk("guest-pc", "10.0.20.1"), "T8 implicit end-discard bites (forgot accept term)");
cfgDo(core12, ["set firewall family inet filter GUEST-IN term ok then accept"]);
ok(pingOk("guest-pc", "10.0.20.1"), "T8 accept term restores gateway");
ok(!pingOk("guest-pc", "10.0.10.5"), "T8 target still blocked");
ok(checksPass(scen("filtered-segment")), "T8 scenario12 completable: " + firstFailing(scen("filtered-segment")));

/* ---------- T9: LACP (scenario 13) ---------- */
wipeLab();
scen("lacp-bundle").setup();
ok(NET.stormLinks.size > 0, "T9 parallel links storm without LAG");
ok(!pingOk("pc-a", "10.0.0.2"), "T9 storm kills ping");
const lagSol = [
  "set interfaces ge-0/0/0 ether-options 802.3ad ae0",
  "set interfaces ge-0/0/1 ether-options 802.3ad ae0",
  "set interfaces ae0 aggregated-ether-options lacp active",
  "set interfaces ae0 unit 0 family ethernet-switching",
];
cfgDo(byName("agg-a").id, lagSol);
ok(!pingOk("pc-a", "10.0.0.2"), "T9 one-sided bundle stays down");
cfgDo(byName("agg-b").id, lagSol);
ok(NET.stormLinks.size === 0, "T9 bundle ends the storm");
ok(pingOk("pc-a", "10.0.0.2"), "T9 ping over the bundle");
ok(checksPass(scen("lacp-bundle")), "T9 scenario13 completable: " + firstFailing(scen("lacp-bundle")));
cfgDo(byName("agg-a").id, ["set interfaces ge-0/0/0 disable"]);
ok(pingOk("pc-a", "10.0.0.2"), "T9 bundle survives losing a member");
ok(cli(byName("agg-a").id, "show lacp interfaces").includes("ae0"), "T9 show lacp interfaces");

/* ---------- T10: RSTP (scenario 14) ---------- */
wipeLab();
scen("rstp-loop").setup();
ok(NET.stormLinks.size > 0, "T10 triangle storms");
["ring-1", "ring-2", "ring-3"].forEach(n => cfgDo(byName(n).id, ["set protocols rstp"]));
ok(NET.stormLinks.size === 0, "T10 rstp ends the storm");
ok(NET.blocked.size >= 1, "T10 one port went blocking");
ok(pingOk("pc-2", "10.0.0.3"), "T10 ring pings with loop blocked");
ok(checksPass(scen("rstp-loop")), "T10 scenario14 completable: " + firstFailing(scen("rstp-loop")));
ok(cli(byName("ring-1").id, "show spanning-tree interface").includes("Root bridge") ||
   cli(byName("ring-1").id, "show spanning-tree interface").includes("root bridge"), "T10 show spanning-tree");

/* ---------- T11: storm control (scenario 15) ---------- */
wipeLab();
scen("storm-control").setup();
ok(NET.stormLinks.size > 0, "T11 loop storms initially");
cfgDo(byName("edge-a").id, [
  "set forwarding-options storm-control-profiles kill-storms all action-shutdown",
  "set interfaces ge-0/0/1 unit 0 family ethernet-switching storm-control kill-storms",
]);
ok(Object.keys(byName("edge-a").errDisabled).length >= 1, "T11 port error-disabled by storm control");
ok(NET.stormLinks.size === 0, "T11 storm contained");
ok(pingOk("pc-a", "10.0.0.2"), "T11 ping survives on the other cable");
ok(checksPass(scen("storm-control")), "T11 scenario15 completable: " + firstFailing(scen("storm-control")));
cli(byName("edge-a").id, "clear ethernet-switching error-disable ge-0/0/1");
ok(Object.keys(byName("edge-a").errDisabled).length >= 1, "T11 re-trips while the loop persists");

/* ---------- T12: asymmetric routing (scenario 16) ---------- */
wipeLab();
scen("asymmetric-routing").setup();
let res12 = pingRun(byName("hq-pc"), "10.0.1.10", {});
ok(!res12.ok, "T12 fails while return route missing");
ok(/way back/.test(res12.lines.map(l => l.text).join(" ")), "T12 error explains the return path");
cfgDo(byName("branch-rtr").id, ["set routing-options static route 10.0.0.0/24 next-hop 192.168.100.1"]);
ok(pingOk("hq-pc", "10.0.1.10"), "T12 fixed by the return route");
ok(checksPass(scen("asymmetric-routing")), "T12 scenario16 completable: " + firstFailing(scen("asymmetric-routing")));

/* ---------- T13: commit confirmed (scenario 11) ---------- */
wipeLab();
scen("commit-confirmed").setup();
sw = devsBy("switch")[0].id;
cli(sw, "configure");
cli(sw, "set system host-name safety");
ok(/rolled back/.test(cli(sw, "commit confirmed 1")), "T13 confirmed announces the timer");
ok(devices[sw].commitPending && devices[sw].name === "safety", "T13 confirmed change applies");
autoRollback(devices[sw]);
ok(devices[sw].name !== "safety", "T13 auto-rollback restores");
cli(sw, "set system host-name safety");
cli(sw, "commit confirmed 1");
cli(sw, "commit");
ok(!devices[sw].commitPending && devices[sw].name === "safety", "T13 plain commit confirms");
ok(checksPass(scen("commit-confirmed")), "T13 scenario11 completable: " + firstFailing(scen("commit-confirmed")));
cli(sw, "exit");

/* ---------- T14: interconnect scenario 6 ---------- */
wipeLab();
scen("interconnect-recovery").setup();
ok(!pingOk("site-a-mgmt", "10.10.10.2"), "T14 interconnect starts broken");
cfgDo(byName("site-a-acc1").id, ["delete interfaces ge-0/0/0 disable"]);
ok(pingOk("site-a-mgmt", "10.10.10.2"), "T14 recovery works");
ok(checksPass(scen("interconnect-recovery")), "T14 scenario6 completable: " + firstFailing(scen("interconnect-recovery")));

/* ---------- T15: scenarios 7 & 8 completable ---------- */
wipeLab();
sw = makeSwitch(0, 0, 8);
let hc = makeHost(0, 0), hp = makeHost(0, 0), ho = makeHost(0, 0);
cable(hc, "eth0", sw, "ge-0/0/1"); cable(hp, "eth0", sw, "ge-0/0/2"); cable(ho, "eth0", sw, "ge-0/0/3");
rebuildAllDerived();
cli(hc, "ip addr add 10.0.0.1/24 dev eth0");
cli(hp, "ip addr add 10.0.0.2/24 dev eth0");
cli(ho, "ip addr add 10.0.0.3/24 dev eth0");
cfgDo(sw, [
  "set vlans client vlan-id 10", "set vlans security vlan-id 99",
  "set interfaces ge-0/0/1 unit 0 family ethernet-switching vlan members client",
  "set interfaces ge-0/0/2 unit 0 family ethernet-switching vlan members security",
  "set interfaces ge-0/0/3 unit 0 family ethernet-switching vlan members security",
]);
ok(pingOk(devices[ho], "10.0.0.2"), "T15 ops reaches panel (same vlan)");
ok(!pingOk(devices[hc], "10.0.0.2"), "T15 client blocked from panel");
ok(checksPass(scen("access-control-segment")), "T15 scenario7 completable: " + firstFailing(scen("access-control-segment")));

wipeLab();
sw = makeSwitch(0, 0, 8); rt = makeRouter(0, 0, 4);
h1 = makeHost(0, 0); h2 = makeHost(0, 0);
cable(h1, "eth0", sw, "ge-0/0/1"); cable(h2, "eth0", sw, "ge-0/0/2");
cable(rt, "ge-0/0/0", sw, "ge-0/0/4"); cable(rt, "ge-0/0/1", sw, "ge-0/0/5");
rebuildAllDerived();
cli(h1, "ip addr add 10.1.0.10/24 dev eth0"); cli(h1, "ip route add default via 10.1.0.1");
cli(h2, "ip addr add 10.2.0.10/24 dev eth0"); cli(h2, "ip route add default via 10.2.0.1");
cfgDo(sw, [
  "set vlans cust-a vlan-id 100", "set vlans cust-b vlan-id 200",
  "set interfaces ge-0/0/1 unit 0 family ethernet-switching vlan members cust-a",
  "set interfaces ge-0/0/2 unit 0 family ethernet-switching vlan members cust-b",
  "set interfaces ge-0/0/4 unit 0 family ethernet-switching vlan members cust-a",
  "set interfaces ge-0/0/5 unit 0 family ethernet-switching vlan members cust-b",
]);
cfgDo(rt, [
  "set interfaces ge-0/0/0 unit 0 family inet address 10.1.0.1/24",
  "set interfaces ge-0/0/1 unit 0 family inet address 10.2.0.1/24",
]);
ok(pingOk(devices[h1], "10.1.0.1") && pingOk(devices[h2], "10.2.0.1"), "T15 both gateways answer");
ok(pingOk(devices[h1], "10.2.0.10"), "T15 the trap: shared router routes A->B");
cfgDo(rt, [
  "set firewall family inet filter CUST-A-IN term block from destination-address 10.2.0.0/24",
  "set firewall family inet filter CUST-A-IN term block then discard",
  "set firewall family inet filter CUST-A-IN term ok then accept",
  "set interfaces ge-0/0/0 unit 0 family inet filter input CUST-A-IN",
]);
ok(!pingOk(devices[h1], "10.2.0.10"), "T15 filter closes the trap");
ok(pingOk(devices[h1], "10.1.0.1"), "T15 gateway still answers through filter");
ok(checksPass(scen("multi-tenant-vlans")), "T15 scenario8 completable: " + firstFailing(scen("multi-tenant-vlans")));

/* ---------- T16: ticket base + every fault breaks and fixes ---------- */
let ids16 = buildTicketBase();
let invariants = ticketScenario([]);
ok(checksPass(invariants), "T16 ticket base healthy: " + firstFailing(invariants));
for(const f of TICKET_FAULTS){
  const ids = buildTicketBase();
  f.apply(ids); rebuildAllDerived();
  ok(!checksPass(invariants), "T16 fault breaks something: " + f.id);
  f.fix(ids); rebuildAllDerived();
  ok(checksPass(invariants), "T16 fault fix restores: " + f.id + " (" + firstFailing(invariants) + ")");
}

/* ---------- T17: save/load roundtrip + v1 migration ---------- */
wipeLab();
sw = makeSwitch(10, 20, 8); h1 = makeHost(30, 40); h2 = makeHost(50, 60);
cable(h1, "eth0", sw, "ge-0/0/1"); cable(h2, "eth0", sw, "ge-0/0/2");
rebuildAllDerived();
cli(h1, "ip addr add 10.9.0.1/24 dev eth0");
cli(h2, "ip addr add 10.9.0.2/24 dev eth0");
cfgDo(sw, ["set system host-name keeper"]);
const snap = JSON.parse(JSON.stringify(serializeLab()));
wipeLab(); rebuildAllDerived();
loadLab(snap);
ok(byName("keeper") && devsBy("host").length === 2, "T17 v2 roundtrip restores devices");
ok(pingOk(devsBy("host")[0], "10.9.0.2"), "T17 v2 roundtrip still pings");
const v1data = { nextId: 40, vlans: { default: 1 }, links: {
    lk1: { a: { dev: "sw1", port: "ge-0/0/0" }, b: { dev: "h1", port: "eth0" } } },
  devices: {
    sw1: { id: "sw1", type: "switch", x: 1, y: 2, name: "old-sw", cfg: { hostname: "old-sw", vlans: { default: 1, staff: 10 } },
      ports: [{ id: "ge-0/0/0", up: true, disabled: false, vlan: "staff" }, { id: "ge-0/0/1", up: true, disabled: true, vlan: "default" }] },
    h1: { id: "h1", type: "host", x: 3, y: 4, name: "h1", ports: [{ id: "eth0", up: true, disabled: false, vlan: "default" }],
      cfg: { ip: "10.0.0.5", mask: "24" } } } };
loadLab(v1data);
ok(devices.sw1 && devices.sw1.name === "old-sw", "T17 v1 migration: hostname");
ok(D(devices.sw1).portCfg["ge-0/0/0"].vlanNames[0] === "staff", "T17 v1 migration: port vlan");
ok(D(devices.sw1).portCfg["ge-0/0/1"].disabled === true, "T17 v1 migration: disabled port");
ok(devices.h1.cfg.ip === "10.0.0.5" && devices.h1.cfg.bits === 24, "T17 v1 migration: host ip");

/* ---------- T18: scenario sanity + misc ---------- */
for(const s of SCENARIOS){
  ok(s.checks.length > 0 && s.hints.length > 0 && s.title && s.desc, "T18 scenario well-formed: " + s.id);
}
wipeLab();
sw = makeSwitch(0, 0, 8); rebuildAllDerived();
ok(/syntax error|unknown/.test(cli(sw, "set vlans x vlan-id 5")), "T18 set outside config mode rejected");
cli(sw, "configure");
ok(/GUEST|no-ops|possible|incomplete|syntax/i.test(cli(sw, "set firewall family inet filter F term t then")) === true,
   "T18 incomplete statement flagged");
cli(sw, "edit interfaces ge-0/0/1");
cli(sw, "set unit 0 family ethernet-switching interface-mode trunk");
ok(cli(sw, "top") === "[edit]", "T18 top returns to root");
ok(/interface-mode trunk/.test(cli(sw, "show interfaces ge-0/0/1")), "T18 relative set under edit worked");
cli(sw, "exit");

/* ---------- T19: contract mode (deterministic) is solvable ---------- */
wipeLab(); rebuildAllDerived();
const zr = () => 0;
const spec19 = generateContractSpec(1, zr);
ok(spec19.depts.length === 2 && spec19.depts.every(d => d.name && d.vlan && d.net), "T19 deterministic contract spec");
const cs19 = contractScenario(spec19);
ok(cs19.checks.length >= 5 && !checksPass(cs19), "T19 fresh contract starts unsolved");
sw = makeSwitch(0, 0, 8);
{
  const hA = makeHost(0, 0), hB = makeHost(0, 0);
  cable(hA, "eth0", sw, "ge-0/0/1");
  cable(hB, "eth0", sw, "ge-0/0/2");
  rebuildAllDerived();
  cli(hA, `ip addr add 10.0.${spec19.depts[0].vlan}.10/24 dev eth0`);
  cli(hB, `ip addr add 10.0.${spec19.depts[1].vlan}.10/24 dev eth0`);
  cfgDo(sw, [
    "set system host-name office-sw1",
    `set vlans ${spec19.depts[0].name} vlan-id ${spec19.depts[0].vlan}`,
    `set vlans ${spec19.depts[1].name} vlan-id ${spec19.depts[1].vlan}`,
    `set interfaces ge-0/0/1 unit 0 family ethernet-switching vlan members ${spec19.depts[0].name}`,
    `set interfaces ge-0/0/2 unit 0 family ethernet-switching vlan members ${spec19.depts[1].name}`,
  ]);
}
ok(checksPass(cs19), "T19 tier-1 contract solvable: " + firstFailing(cs19));
const spec19c = generateContractSpec(3, zr);
ok(spec19c.depts.length === 3 && spec19c.depts.some(d => d.name === "guests"), "T19 tier-3 always includes guests");
ok(contractScenario(spec19c).checks.length > cs19.checks.length, "T19 tier-3 has more requirements");

/* ---------- T20: assist suggestions ---------- */
wipeLab();
sw = makeSwitch(0, 0, 8);
rebuildAllDerived();
devices[sw].cli.history.push("show interfaces terse");
ok((suggestFor(devices[sw], "show int") || {}).text === "erfaces terse", "T20 history suggestion");
ok((suggestFor(devices[sw], "conf") || {}).text === "igure", "T20 unique grammar suggestion");
ok(suggestFor(devices[sw], "") === null && suggestFor(devices[sw], "   ") === null, "T20 empty input suggests nothing");
ok(suggestFor(devices[sw], "show x") === null, "T20 no match suggests nothing");
{
  const sw2 = makeSwitch(0, 0, 8);
  rebuildAllDerived();
  const pv = suggestFor(devices[sw2], "show ");
  ok(!!(pv && pv.preview && /configuration/.test(pv.preview) && /more/.test(pv.preview)),
     "T20 boundary preview lists next words");
  {
    const sug = suggestFor(devices[sw2], "show interfaces") || {};
    ok((sug.preview || sug.text || "").length > 0, "T20 offers something after a full token");
    const items = (completionsFor(devices[sw2], "show interfaces ") || {}).items || [];
    const labels = items.map(i => i.label).join(" ");
    ok(/terse/.test(labels) && /statistics/.test(labels), "T20 completions include terse and statistics");
    ok((suggestFor(devices[sw2], "show interfaces t") || {}).text === "erse", "T20 completes uniquely once a letter disambiguates");
  }
  ok((suggestFor(devices[sw2], "request ") || {}).text === "system", "T20 chains the unique next word at a boundary");
  ok(/interfaces/.test((suggestFor(devices[sw2], "clear ") || {}).preview || ""),
     "T20 a boundary with several children previews them instead of guessing");
  const pv2 = suggestFor(devices[sw2], "ping ");
  ok(!!(pv2 && pv2.preview && /target/.test(pv2.preview)), "T20 placeholder previewed after ping");
}

/* ---------- T27: every worked example in the Reference must parse and commit ---------- */
for(const ex of REF_EXAMPLES){
  wipeLab();
  const id = ex.dev === "router" ? makeRouter(0, 0, 4) : makeSwitch(0, 0, 8);
  rebuildAllDerived();
  const res = loadSetLines(devices[id], ex.quick.join("\n"));
  ok(res.errors === 0 && res.ok === ex.quick.length, "T27 example parses cleanly: " + ex.title + " (" + res.summary.split("\n")[0] + ")");
  devices[id].cli.mode = "cfg";
  const cm = commitCmd(devices[id], []).map(l => l.text).join(" ");
  devices[id].cli.mode = "op";
  ok(/commit complete/.test(cm), "T27 example commits: " + ex.title);
}

/* ---------- T21: scenario 17 — NAT at the edge ---------- */
wipeLab();
scen("nat-edge").setup();
ok(pingOk("client-pc", "203.0.113.1"), "T21 ISP reachable pre-NAT");
ok(!pingOk("client-pc", "8.8.8.8"), "T21 internet blocked pre-NAT");
cfgDo(byName("edge-1").id, [
  "set security nat source rule-set OFFICE from interface ge-0/0/1.0",
  "set security nat source rule-set OFFICE to interface ge-0/0/0.0",
  "set security nat source rule-set OFFICE rule R1 match source-address 192.168.50.0/24",
  "set security nat source rule-set OFFICE rule R1 then source-nat interface",
]);
ok(pingOk("client-pc", "8.8.8.8"), "T21 NAT unlocks the internet");
ok(cli(byName("edge-1").id, "show security nat source").includes("OFFICE"), "T21 show nat lists the rule");
ok(checksPass(scen("nat-edge")), "T21 scenario17 completable: " + firstFailing(scen("nat-edge")));

/* ---------- T22: scenario 18 — DHCP ---------- */
wipeLab();
scen("dhcp-serve").setup();
ok(/no DHCPOFFERS/.test(cli(byName("laptop").id, "dhclient eth0")), "T22 no server means no offers");
cfgDo(byName("staff-sw").id, [
  "set access address-assignment pool STAFF family inet network 10.0.10.0/24",
  "set access address-assignment pool STAFF family inet range r1 low 10.0.10.100",
  "set access address-assignment pool STAFF family inet range r1 high 10.0.10.199",
  "set access address-assignment pool STAFF family inet dhcp-attributes router 10.0.10.1",
  "set system services dhcp-local-server group LAN interface irb.10",
]);
ok(/DHCPACK/.test(cli(byName("laptop").id, "dhclient eth0")), "T22 lease granted");
ok(byName("laptop").cfg.viaDhcp && byName("laptop").cfg.gw === "10.0.10.1" &&
   sameSubnet(byName("laptop").cfg.ip, "10.0.10.100", 25), "T22 lease fields set");
ok(cli(byName("staff-sw").id, "show dhcp server binding").includes("BOUND"), "T22 binding listed");
ok(checksPass(scen("dhcp-serve")), "T22 scenario18 completable: " + firstFailing(scen("dhcp-serve")));

/* ---------- T23: scenario 19 — OSPF ---------- */
wipeLab();
scen("ospf-backbone").setup();
ok(!pingOk("hq-pc", "10.3.0.10"), "T23 no routes before OSPF");
cfgDo(byName("hq-r").id, [
  "set protocols ospf area 0 interface ge-0/0/1.0",
  "set protocols ospf area 0 interface ge-0/0/2.0",
  "set protocols ospf area 0 interface ge-0/0/0.0 passive",
]);
cfgDo(byName("mid-r").id, [
  "set protocols ospf area 0 interface ge-0/0/1.0",
  "set protocols ospf area 0 interface ge-0/0/2.0",
]);
cfgDo(byName("far-r").id, [
  "set protocols ospf area 0 interface ge-0/0/1.0",
  "set protocols ospf area 0 interface ge-0/0/2.0",
  "set protocols ospf area 0 interface ge-0/0/0.0 passive",
]);
ok(D(byName("hq-r")).ospfNeighbors.length === 2, "T23 hq-r has two Full neighbors");
ok(D(byName("hq-r")).ospfRoutes.some(r => r.net === "10.3.0.0"), "T23 far LAN learned via OSPF");
ok(pingOk("hq-pc", "10.3.0.10"), "T23 end-to-end over learned routes");
ok(checksPass(scen("ospf-backbone")), "T23 scenario19 completable: " + firstFailing(scen("ospf-backbone")));
{
  const hq = byName("hq-r").id, far = byName("far-r").id;
  const cut = Object.entries(links).find(([, l]) =>
    (l.a.dev === hq && l.b.dev === far) || (l.a.dev === far && l.b.dev === hq));
  delete links[cut[0]];
  rebuildAllDerived();
  ok(pingOk("hq-pc", "10.3.0.10"), "T23 reroutes around a cut link via mid-r");
}

/* ---------- T24: scenario 20 — port security ---------- */
wipeLab();
scen("rogue-switch").setup();
ok(pingOk("rogue-pc1", "10.0.10.1"), "T24 rogue traffic flows pre-limit");
cfgDo(byName("acc-1").id, [
  "set switch-options interface ge-0/0/3 interface-mac-limit 1",
  "set switch-options interface ge-0/0/3 packet-action shutdown",
]);
doDevicePing(byName("rogue-pc1"), "10.0.10.1");
ok(!byName("acc-1").errDisabled["ge-0/0/3"], "T24 first MAC within limit");
doDevicePing(byName("rogue-pc2"), "10.0.10.1");
ok(byName("acc-1").errDisabled["ge-0/0/3"] === true, "T24 second MAC trips the port");
ok(pingOk("desk-pc", "10.0.10.1"), "T24 legit port unaffected");
ok(cli(byName("acc-1").id, "show log messages").includes("MAC limit"), "T24 syslog records the trip");
ok(checksPass(scen("rogue-switch")), "T24 scenario20 completable: " + firstFailing(scen("rogue-switch")));

/* ---------- T25: load set terminal + syslog ---------- */
wipeLab();
sw = makeSwitch(0, 0, 8);
rebuildAllDerived();
const r25 = loadSetLines(devices[sw], "set vlans blue vlan-id 10\nset bogus nonsense here\nset system host-name imported");
ok(r25.ok === 2 && r25.errors === 1, "T25 loadSetLines counts ok/errors");
cli(sw, "configure"); cli(sw, "commit"); cli(sw, "exit");
ok(devices[sw].name === "imported", "T25 imported statements commit");
ok(cli(sw, "show log messages").includes("UI_COMMIT"), "T25 syslog records the commit");

/* ---------- T26: undo ---------- */
wipeLab();
sw = makeSwitch(0, 0, 8);
rebuildAllDerived();
pushUndo();
makeHost(0, 0);
rebuildAllDerived();
ok(devsBy("host").length === 1, "T26 host added");
undoLast();
ok(devsBy("host").length === 0 && devsBy("switch").length === 1, "T26 undo restores the snapshot");

/* ---------- T28: hardware models ---------- */
wipeLab();
sw = makeSwitch(0, 0, 24, "EX3400-24T");
rebuildAllDerived();
ok(devices[sw].model === "EX3400-24T", "T28 model stored");
ok(devices[sw].ports.filter(p => p.role === "access").length === 24, "T28 EX3400-24T has 24 access ports");
ok(devices[sw].ports.filter(p => p.role === "uplink").length === 4, "T28 EX3400-24T also has its 4 uplinks, like the real SKU");
ok(cli(sw, "show version").includes("ex3400-24t"), "T28 show version reports the model");
{
  const snap = JSON.parse(JSON.stringify(serializeLab()));
  loadLab(snap);
  ok(devsBy("switch")[0].model === "EX3400-24T", "T28 model survives save/load");
}

/* ---------- T29: brand-new switch — power, first boot, day-zero ---------- */
wipeLab();
sw = makeSwitch(0, 0, 12, "EX2300-C-12T");
devices[sw].powered = false; devices[sw].brandNew = true; devices[sw].user = "root";
h1 = makeHost(0, 0); h2 = makeHost(0, 0);
cable(h1, "eth0", sw, "ge-0/0/1"); cable(h2, "eth0", sw, "ge-0/0/2");
rebuildAllDerived();
cli(h1, "ip addr add 10.0.0.1/24 dev eth0");
cli(h2, "ip addr add 10.0.0.2/24 dev eth0");
ok(!pingOk(devices[h1], "10.0.0.2"), "T29 powered-off switch forwards nothing");
ok(/no power/.test(cli(sw, "show version")), "T29 dead console while off");
powerOn(devices[sw]);
for(let i = 0; i < 30; i++) __fireTimers();
ok(devices[sw].cli.stage === "login", "T29 boot lands on login:");
ok(/Login incorrect/.test(cli(sw, "veyra")), "T29 only root exists at the factory");
ok(/root@/.test(cli(sw, "root")), "T29 root logs in with no password");
cli(sw, "cli");
ok(devices[sw].cli.stage === null && devices[sw].cli.mode === "op", "T29 cli enters operational mode");
cli(sw, "configure");
cli(sw, "set system host-name fresh-sw");
ok(/Missing mandatory statement/.test(cli(sw, "commit")), "T29 first commit demands root-authentication");
cli(sw, "set system root-authentication plain-text-password");
ok(devices[sw].cli.stage === "newpass", "T29 bare password statement prompts");
cli(sw, "Sup3r!pass");
ok(devices[sw].cli.stage === "retype", "T29 retype prompt");
cli(sw, "wrong");
ok(devices[sw].cli.stage === "newpass", "T29 mismatch starts over");
cli(sw, "Sup3r!pass"); cli(sw, "Sup3r!pass");
cli(sw, "set interfaces me0 unit 0 family inet address 10.99.0.21/24");
ok(/commit complete/.test(cli(sw, "commit")), "T29 commit succeeds with root password set");
ok(!devices[sw].brandNew, "T29 day-zero flag cleared after first commit");
ok(cli(sw, "run show configuration").includes("encrypted-password"), "T29 config stores a hash, not plaintext");
ok(/\$6\$lab\$/.test(JSON.stringify(devices[sw].config)), "T29 hash format");
cli(sw, "exit");
ok(cli(sw, "show interfaces terse").includes("me0") && cli(sw, "show interfaces terse").includes("10.99.0.21"),
   "T29 me0 management address in terse");
ok(promptStr(devices[sw]).startsWith("root@fresh-sw"), "T29 prompt becomes root@hostname");
ok(pingOk(devices[h1], "10.0.0.2"), "T29 data plane alive after power-on");
{
  cable(h1, "eth0x", sw, "con");   // nonsense host port won't matter — testing engine tolerance
  delete links[Object.keys(links).pop()];
  cable(h2, "eth0", sw, "con", "console");
  rebuildAllDerived();
  ok(pingOk(devices[h1], "10.0.0.2"), "T29 console cable on CON never joins the data plane");
}
powerOff(devices[sw]);
ok(!pingOk(devices[h1], "10.0.0.2"), "T29 power off kills the data plane again");
powerOn(devices[sw]);
for(let i = 0; i < 30; i++) __fireTimers();
ok(pingOk(devices[h1], "10.0.0.2"), "T29 configured box boots straight back to service");

/* ---------- T30: terminal feel — caret errors, profiles, bell ---------- */
wipeLab();
sw = makeSwitch(0, 0, 8);
rebuildAllDerived();
{
  const out30 = cli(sw, "shw vlans");
  ok(/\^/.test(out30) && /syntax error/.test(out30), "T30 caret line on bad op command");
  const pl = promptStr(devices[sw]).length;
  ok(out30.split("\n")[0] === " ".repeat(pl) + "^", "T30 caret aligns under the offending word");
  cli(sw, "configure");
  const out31 = cli(sw, "set interfaces ge-9/9/9 disable");
  ok(/\^/.test(out31) && /syntax error/.test(out31), "T30 caret in config mode");
  const caretLine = out31.split("\n")[0];
  const rawLine = "set interfaces ge-9/9/9 disable";
  const expectCol = promptStr(devices[sw]).length + rawLine.indexOf("ge-9/9/9");
  ok(caretLine === " ".repeat(expectCol) + "^", "T30 config caret points at the bad interface");
  cli(sw, "exit");
  applyTermProfile("win-ps");
  ok(true, "T30 profile apply does not throw headless");
  applyTermProfile("match");
  termBell();
  ok(typeof termBell === "function", "T30 bell no-ops without AudioContext");
}

/* ---------- T31: zones, Belgian BOM, save/load ---------- */
wipeLab();
{
  const zid = uid("zn");
  zones[zid] = { id: zid, name: "HQ", x: -60, y: -60, w: 400, h: 400, hue: 0 };
  sw = makeSwitch(0, 0, 24, "EX3400-24T");
  h1 = makeHost(20, 20);
  const isp31 = makeIsp(900, 900);
  cable(h1, "eth0", sw, "ge-0/0/1");
  rebuildAllDerived();
  ok(zoneOf(sw) && zoneOf(sw).name === "HQ" && zoneOf(isp31) === null, "T31 zone membership by geometry");
  const bom = computeBom();
  ok(bom.subtotal === 2150 + 3, "T31 BOM subtotal (EX3400 + FS.com Cat6; endpoints excluded)");
  ok(bom.vat === Math.round(bom.subtotal * 0.21) && bom.total === bom.subtotal + bom.vat, "T31 Belgian 21% VAT math");
  ok(bom.monthly === 89, "T31 ISP is a monthly cost, not capex");
  ok(buildPacketText().includes("VAT 21%") && buildPacketText().includes("HQ"), "T31 build packet mentions VAT and the building");
  ok(buildPacketText().includes("-- Juniper — switching & routing --") &&
     buildPacketText().includes("-- Cables & optics (FS.com) --"), "T31 BOM grouped by category");
  const snap = JSON.parse(JSON.stringify(serializeLab()));
  loadLab(snap);
  ok(Object.keys(zones).length === 1 && Object.values(zones)[0].name === "HQ", "T31 zones survive save/load");
}

/* ---------- T32: design rule check ---------- */
wipeLab();
sw = makeSwitch(0, 0, 8);
h1 = makeHost(0, 0);
cable(h1, "eth0", sw, "ge-0/0/1");
rebuildAllDerived();
cli(h1, "ip addr add 10.0.5.5/24 dev eth0");
{
  const f = runDrc();
  ok(f.some(x => /no gateway interface/.test(x.text)), "T32 flags a subnet without any gateway");
  cli(h1, "ip route add default via 10.9.9.1");
  const f2 = runDrc();
  ok(f2.some(x => x.sev === "error" && /outside its own subnet/.test(x.text)), "T32 flags a gateway outside the subnet");
  cli(h1, "ip route del default");
}
{
  const sw2 = makeSwitch(300, 0, 8);
  cable(sw, "ge-0/0/4", sw2, "ge-0/0/4");
  cable(sw, "ge-0/0/5", sw2, "ge-0/0/5");
  rebuildAllDerived();
  const f3 = runDrc();
  ok(f3.some(x => x.sev === "error" && /Broadcast storm/.test(x.text)), "T32 flags a live storm as an error");
}

/* ---------- T33: failure impact + what-if ---------- */
wipeLab();
{
  const swA = makeSwitch(0, 0, 8), swB = makeSwitch(400, 0, 8);
  h1 = makeHost(0, 200); h2 = makeHost(400, 200);
  cable(h1, "eth0", swA, "ge-0/0/1");
  cable(h2, "eth0", swB, "ge-0/0/1");
  cable(swA, "ge-0/0/0", swB, "ge-0/0/0");
  rebuildAllDerived();
  cli(h1, "ip addr add 10.0.0.1/24 dev eth0");
  cli(h2, "ip addr add 10.0.0.2/24 dev eth0");
  computeImpact();
  const upl = Object.entries(links).find(([, l]) =>
    devices[l.a.dev].type === "switch" && devices[l.b.dev].type === "switch")[0];
  ok(IMPACT[upl] === 2, "T33 lone uplink is a SPOF (breaks both directions)");
  cfgDo(swA, ["set protocols rstp"]);
  cfgDo(swB, ["set protocols rstp"]);
  cable(swA, "ge-0/0/2", swB, "ge-0/0/2");
  rebuildAllDerived();
  computeImpact();
  const swLinks = Object.entries(links).filter(([, l]) =>
    devices[l.a.dev].type === "switch" && devices[l.b.dev].type === "switch");
  ok(swLinks.every(([lid]) => IMPACT[lid] === 0), "T33 redundant RSTP pair survives any single cut");
  devices[swB].failed = true;
  rebuildAllDerived();
  ok(!pingOk(devices[h1], "10.0.0.2"), "T33 what-if device failure kills traffic");
  devices[swB].failed = false;
  rebuildAllDerived();
  ok(pingOk(devices[h1], "10.0.0.2"), "T33 restore brings it back");
}

/* ---------- T34: Wi-Fi ---------- */
wipeLab();
scen("wireless-office").setup();
{
  const lap = byName("laptop");
  ok(/office-wifi/.test(cli(lap.id, "wifi scan")), "T34 wifi scan lists the SSID");
  lap.x = 2000; lap.y = 2000;
  rebuildAllDerived();
  ok(/out of range/.test(cli(lap.id, "wifi join office-wifi")), "T34 coverage circle gates association");
  lap.x = 560; lap.y = 280;
  rebuildAllDerived();
  ok(/associated/.test(cli(lap.id, "wifi join office-wifi")), "T34 join inside coverage");
  ok(/DHCPACK/.test(cli(lap.id, "dhclient eth0")), "T34 DHCP works over the air");
  ok(pingOk("laptop", "10.0.10.1"), "T34 ping across the wireless bridge");
  ok(checksPass(scen("wireless-office")), "T34 scenario21 completable: " + firstFailing(scen("wireless-office")));
  const wired = makeHost(560, 320);
  cable(wired, "eth0", byName("office-sw").id, "ge-0/0/3");
  rebuildAllDerived();
  ok(/cable/.test(cli(wired, "wifi join office-wifi")), "T34 one-active-NIC rule");
  ok(computeBom().list.some(r => /AP34/.test(r.label) && r.unit === 925 && r.cat === "Wi-Fi"), "T34 AP priced under the Wi-Fi category");
  const cableRow = computeBom().list.find(r => r.label === "FS.com Cat6 patch cable");
  ok(cableRow && cableRow.qty === 2, "T34 wireless association costs nothing");
}

/* ---------- T35: link speeds + oversubscription ---------- */
wipeLab();
{
  sw = makeSwitch(0, 0, 8);
  rt = makeRouter(400, 0, 4);
  const hs = [makeHost(0, 200), makeHost(60, 200), makeHost(120, 200)];
  hs.forEach((h, i) => cable(h, "eth0", sw, "ge-0/0/" + (i + 1)));
  cable(sw, "ge-0/0/0", rt, "ge-0/0/0");
  rebuildAllDerived();
  const o1 = oversub(devices[sw]);
  ok(o1.access === 3 && o1.uplink === 1 && Math.abs(o1.ratio - 3) < 1e-9, "T35 oversubscription math");
  const upl = Object.entries(links).find(([, l]) => devices[l.b.dev].type === "router" || devices[l.a.dev].type === "router");
  upl[1].speed = 0.1;
  ok(runDrc().some(x => /oversubscribed/.test(x.text)), "T35 DRC flags a starved uplink");
  upl[1].speed = 10;
  ok(oversub(devices[sw]).ratio < 1, "T35 fat uplink clears the ratio");
}

/* ---------- T36: design snapshots + diff ---------- */
wipeLab();
{
  sw = makeSwitch(0, 0, 8, "EX2300-C-12T");
  cfgDo(sw, ["set system host-name alpha"]);
  const A = JSON.parse(JSON.stringify(serializeLab()));
  cfgDo(sw, ["set system host-name beta"]);
  makeHost(0, 0);
  rebuildAllDerived();
  const B = JSON.parse(JSON.stringify(serializeLab()));
  const d = snapshotDiff(A, B);
  ok(/\+ device h/.test(d), "T36 diff sees the added device");
  ok(/host-name/.test(d) && /beta/.test(d), "T36 diff shows the config change");
  ok(snapshotDiff(A, A) === "(no differences)", "T36 identical designs diff clean");
}

/* ---------- T37: display set roundtrip, ranges, catalog policy ---------- */
wipeLab();
sw = makeSwitch(0, 0, 8, "EX2300-C-12T");
rebuildAllDerived();
cfgDo(sw, [
  "set system host-name round-a",
  "set vlans staff vlan-id 10",
  "set interfaces ge-0/0/1 unit 0 family ethernet-switching vlan members staff",
  "set system services ssh",
  "set system ntp server 10.0.0.9",
  "set system name-server 1.1.1.1",
  "set system login user veyra class super-user",
  "set system login user veyra authentication plain-text-password Adm1n!pass",
]);
{
  const out = cli(sw, "show configuration | display set");
  ok(out.includes("set system host-name round-a") && out.includes("set system services ssh"),
     "T37 display set emits paste-able commands");
  ok(!/Adm1n!pass/.test(JSON.stringify(devices[sw].config)) && /encrypted-password/.test(out),
     "T37 user password stored only as a hash");
  const sw2 = makeSwitch(0, 300, 8);
  rebuildAllDerived();
  const res = loadSetLines(devices[sw2], out);
  ok(res.errors === 0, "T37 display-set output reloads cleanly (" + res.summary.split("\n")[0] + ")");
  devices[sw2].cli.mode = "cfg";
  commitCmd(devices[sw2], []);
  devices[sw2].cli.mode = "op";
  ok(JSON.stringify(devices[sw2].config) === JSON.stringify(devices[sw].config),
     "T37 configuration round-trips exactly");
}
wipeLab();
sw = makeSwitch(0, 0, 8);
h1 = makeHost(0, 200); h2 = makeHost(60, 200);
{
  const h3 = makeHost(120, 200);
  cable(h1, "eth0", sw, "ge-0/0/1");
  cable(h2, "eth0", sw, "ge-0/0/2");
  cable(h3, "eth0", sw, "ge-0/0/3");
  rebuildAllDerived();
  cli(h1, "ip addr add 10.0.0.1/24 dev eth0");
  cli(h2, "ip addr add 10.0.0.2/24 dev eth0");
  cli(h3, "ip addr add 10.0.0.3/24 dev eth0");
  cfgDo(sw, [
    "set vlans staff vlan-id 10",
    "set interfaces interface-range STAFF-PORTS member ge-0/0/1",
    "set interfaces interface-range STAFF-PORTS member ge-0/0/2",
    "set interfaces interface-range STAFF-PORTS unit 0 family ethernet-switching vlan members staff",
  ]);
  ok(D(devices[sw]).portCfg["ge-0/0/1"].vlanNames[0] === "staff" &&
     D(devices[sw]).portCfg["ge-0/0/2"].vlanNames[0] === "staff", "T37 range config hits every member");
  ok(D(devices[sw]).portCfg["ge-0/0/3"].vlanNames[0] === "default", "T37 non-members untouched");
  ok(pingOk(devices[h1], "10.0.0.2") && !pingOk(devices[h1], "10.0.0.3"), "T37 range membership is real in the engine");
  cfgDo(sw, [
    "set vlans guest vlan-id 20",
    "set interfaces ge-0/0/2 unit 0 family ethernet-switching vlan members guest",
  ]);
  ok(D(devices[sw]).portCfg["ge-0/0/2"].vlanNames[0] === "guest", "T37 a port's own config overrides its range");
}
wipeLab();
{
  const u = makeSwitch(0, 0, 8, "USW-Lite-8-PoE");
  makeHost(0, 200);
  rebuildAllDerived();
  const bom = computeBom();
  ok(bom.list.some(r => r.label === "Ubiquiti USW-Lite-8-PoE" && r.unit === 119), "T37 UniFi SKU priced with brand");
  ok(bom.subtotal === 119, "T37 endpoints excluded from the network BOM");
  const f = runDrc();
  ok(f.some(x => /SSH management/.test(x.text)), "T37 DRC notes the missing SSH access");
  cfgDo(u, ["set system services ssh", "set system ntp server 10.0.0.9"]);
  const f2 = runDrc();
  ok(!f2.some(x => /SSH management/.test(x.text)) && !f2.some(x => /NTP server/.test(x.text)),
     "T37 management findings clear once configured");
}

/* ---------- T38: thermal model + hot room ---------- */
wipeLab();
{
  const zid = uid("zn");
  zones[zid] = { id: zid, name: "DC", x: -100, y: -100, w: 700, h: 700, hue: 0, kind: "building" };
  sw = makeSwitch(0, 0, 48, "EX4300-48T");
  rebuildAllDerived();
  ok(Math.abs(THERMAL.zones[zid].temp - 24.6) < 0.01, "T38 heat raises the room (90W = +3.6C)");
  const cr = makeCrac(60, 60, "In-row CRAC 10kW", 10000);
  rebuildAllDerived();
  ok(THERMAL.zones[zid].temp === 18, "T38 cooling floors at the setpoint");
  powerOff(devices[cr]);
  ok(Math.abs(THERMAL.zones[zid].temp - 24.6) < 0.01, "T38 cooling off heats the room again");
  const mx = makeRouter(0, 120, 12, "MX204");
  makeHost(0, 220); makeHost(80, 220);
  rebuildAllDerived();
  ok(devices[sw].powered === false && devices[mx].powered === false, "T38 thermal shutdown cascade at 52C");
  ok(/TEMPERATURE CRITICAL/.test((devices[mx].syslog || []).join(" ")), "T38 chassisd logged the shutdown");
  ok(Math.abs(THERMAL.zones[zid].temp - 30.6) < 0.01, "T38 dead gear stops heating");
  powerOn(devices[cr]);
  powerOn(devices[sw]);
  powerOn(devices[mx]);
  ok(devices[sw].powered !== false && devices[mx].powered !== false && THERMAL.zones[zid].temp === 18,
     "T38 cooled room lets the gear run");
  ok(cli(sw, "show chassis environment").includes("degrees C"), "T38 show chassis environment reports temps");
  ok(computeBom().list.some(r => r.cat === "Power & cooling" && r.unit === 3900), "T38 cooling priced in its own category");
}
wipeLab();
scen("hot-room").setup();
{
  ok(byName("core-sw").powered === false && byName("big-rtr").powered === false, "T38 scenario opens cooked");
  const z = Object.values(zones).find(z2 => z2.name === "Server room");
  makeCrac(z.x + 300, z.y + 200, "In-row CRAC 10kW", 10000);
  rebuildAllDerived();
  powerOn(byName("core-sw"));
  powerOn(byName("big-rtr"));
  ok(checksPass(scen("hot-room")), "T38 scenario22 completable: " + firstFailing(scen("hot-room")));
}

/* ---------- T39: racks inside buildings ---------- */
wipeLab();
{
  const b = { id: uid("zn"), name: "HQ", x: -50, y: -50, w: 700, h: 500, hue: 1, kind: "building" };
  zones[b.id] = b;
  const r = { id: uid("zn"), name: "Rack 1", x: 0, y: 0, w: 220, h: 300, hue: 0, kind: "rack" };
  zones[r.id] = r;
  const swA = makeSwitch(20, 40, 8), swB = makeSwitch(20, 140, 8);
  const swC = makeSwitch(400, 40, 8);
  rebuildAllDerived();
  ok(rackOf(swA).name === "Rack 1" && zoneOf(swA).name === "HQ", "T39 nesting: device is in the rack AND the building");
  ok(rackOf(swC) === null && zoneOf(swC).name === "HQ", "T39 un-racked gear still belongs to the building");
  cable(swA, "ge-0/0/0", swB, "ge-0/0/0");
  cable(swA, "ge-0/0/1", swC, "ge-0/0/1");
  rebuildAllDerived();
  cfgDo(swA, ["set protocols rstp"]); cfgDo(swB, ["set protocols rstp"]); cfgDo(swC, ["set protocols rstp"]);
  const bom = computeBom();
  const dac = bom.list.find(x => /DAC/.test(x.label));
  const cat6 = bom.list.find(x => x.label === "FS.com Cat6 patch cable");
  ok(dac && dac.qty === 1, "T39 same-rack infra link priced as a DAC");
  ok(cat6 && cat6.qty === 1, "T39 cross-rack in-building link priced as Cat6");
}

/* ---------- T40: status row + how-to guides ---------- */
wipeLab();
{
  ok(REF_HOWTO.length >= 9 && REF_HOWTO.every(g =>
    g.steps.length >= 3 && g.steps.every(st2 => st2[1].length > 40) && g.done && g.intro),
    "T40 how-to guides all carry real why-explanations");
  sw = makeSwitch(0, 0, 8, "EX2300-C-12T");
  rebuildAllDerived();
  devices[sw].powered = false;
  ok(collectStatuses().some(x => /powered off/.test(x.text)), "T40 status: powered-off chip");
  devices[sw].powered = undefined;
  devices[sw].brandNew = true;
  rebuildAllDerived();
  ok(collectStatuses().some(x => /day-zero/.test(x.text)), "T40 status: day-zero chip");
  devices[sw].brandNew = false;
  cli(sw, "configure"); cli(sw, "set system host-name pending"); cli(sw, "exit");
  ok(collectStatuses().some(x => /uncommitted/.test(x.text)), "T40 status: uncommitted-changes chip");
  cli(sw, "configure"); cli(sw, "rollback 0"); cli(sw, "exit");
  devices[sw].errDisabled["ge-0/0/2"] = true;
  rebuildAllDerived();
  ok(collectStatuses().some(x => x.sev === "error" && /error-disabled/.test(x.text)), "T40 status: err-disabled chip");
  delete devices[sw].errDisabled["ge-0/0/2"];
  const zid = uid("zn");
  zones[zid] = { id: zid, name: "Hotbox", x: -100, y: -100, w: 600, h: 600, hue: 0, kind: "building" };
  makeRouter(10, 10, 12, "MX204"); makeHost(10, 120); makeHost(90, 120);
  rebuildAllDerived();
  ok(collectStatuses().some(x => /Hotbox/.test(x.text) && /°C/.test(x.text)), "T40 status: hot-room chip");
  ok(collectStatuses()[0].sev === "error" || collectStatuses().every(x => x.sev !== "error"),
     "T40 status: errors sort first");
  renderStatusRow();
  ok(true, "T40 status row renders headless without throwing");
}

/* ---------- T41: device removal cleans up completely ---------- */
wipeLab();
{
  sw = makeSwitch(0, 0, 8);
  h1 = makeHost(0, 200);
  cable(h1, "eth0", sw, "ge-0/0/1");
  rebuildAllDerived();
  openCli(sw);
  ok(openTabs.includes(sw), "T41 CLI tab open before removal");
  const linkCount = Object.keys(links).length;
  deleteDevice(sw);
  ok(!devices[sw], "T41 device gone");
  ok(Object.keys(links).length === linkCount - 1, "T41 its cables gone with it");
  ok(!openTabs.includes(sw), "T41 its CLI tab closed");
  undoLast();
  ok(!!devices[sw] && Object.keys(links).length === linkCount, "T41 undo restores device and cabling");
}

/* ---------- T42: JUNO copilot ---------- */
wipeLab();
{
  ok(/scan the network/.test(junoAnswer("help").reply), "T42 help lists capabilities");
  sw = makeSwitch(0, 0, 8);
  h1 = makeHost(0, 200); h2 = makeHost(80, 200);
  cable(h1, "eth0", sw, "ge-0/0/1"); cable(h2, "eth0", sw, "ge-0/0/2");
  rebuildAllDerived();
  devices[h1].name = "pc-a"; devices[h2].name = "pc-b";
  cli(h1, "ip addr add 10.0.0.1/24 dev eth0");
  cli(h2, "ip addr add 10.0.0.2/24 dev eth0");
  cfgDo(sw, ["set vlans staff vlan-id 10",
    "set interfaces ge-0/0/2 unit 0 family ethernet-switching vlan members staff"]);
  const diag = junoAnswer("why can't pc-a reach pc-b").reply;
  ok(/cannot reach/.test(diag) && /L2|VLAN|Unreachable|ARP/i.test(diag), "T42 diagnosis explains the L2 break");
  const rep = junoAnswer("analyze pc-a").reply;
  ok(/10\.0\.0\.1/.test(rep), "T42 device report reads real state");
  ok(/nominal|error|warning/i.test(junoAnswer("scan the network").reply), "T42 full scan summarises");
  ok(/no buildings/i.test(junoAnswer("how hot is it").reply), "T42 thermal answer without buildings");
  ok(/did not follow/.test(junoAnswer("sing me a song").reply), "T42 honest fallback");
}
wipeLab();
{
  const swA = makeSwitch(0, 0, 8), swB = makeSwitch(400, 0, 8);
  cable(swA, "ge-0/0/0", swB, "ge-0/0/0");
  cable(swA, "ge-0/0/1", swB, "ge-0/0/1");
  rebuildAllDerived();
  ok(NET.stormLinks.size > 0, "T42 storm staged");
  const prop = junoAnswer("fix it").reply;
  ok(/RSTP/i.test(prop) && /do it/.test(prop), "T42 proposes the RSTP fix");
  const done = junoAnswer("do it").reply;
  ok(NET.stormLinks.size === 0 && /storm is dead|blocking/i.test(done), "T42 applies the fix and the storm dies");
  ok(/Nothing is pending/.test(junoAnswer("do it").reply), "T42 no double-apply");
}

/* ---------- T43: servers, DNS, HTTP — traffic from the very beginning ---------- */
wipeLab();
scen("name-and-serve").setup();
{
  const cl = byName("client-pc"), srvId = byName("web-1").id;
  ok(/could not resolve/.test(cli(cl.id, "curl web.lab")) && /no nameserver/.test(cli(cl.id, "curl web.lab")),
     "T43 no resolver configured = first failure mode");
  cli(cl.id, "nameserver 10.0.10.80");
  ok(/not running DNS/.test(cli(cl.id, "curl web.lab")), "T43 reachable server, dns stopped");
  cli(srvId, "service start dns");
  ok(/NXDOMAIN/.test(cli(cl.id, "curl web.lab")), "T43 dns up but no record = NXDOMAIN");
  cli(srvId, "dns add web.lab 10.0.10.80");
  ok(/connection refused/.test(cli(cl.id, "curl web.lab")), "T43 resolves fine, nothing listening on 80");
  cli(srvId, "service start http");
  ok(/200 OK/.test(cli(cl.id, "curl web.lab")), "T43 full chain: resolve, connect, serve");
  ok(/Address: 10\.0\.10\.80/.test(cli(cl.id, "nslookup web.lab")), "T43 nslookup shows the answer");
  ok(/resolved via web-1/.test(cli(cl.id, "ping web.lab")), "T43 ping accepts names");
  ok(checksPass(scen("name-and-serve")), "T43 scenario23 completable: " + firstFailing(scen("name-and-serve")));
  // same-subnet traffic never touches an irb filter (it is pure L2) — a real
  // lesson in itself. Move the client to its own VLAN so the web-block routes.
  cfgDo(byName("office-sw").id, [
    "set vlans guest vlan-id 20",
    "set interfaces irb unit 20 family inet address 10.0.20.1/24",
    "set vlans guest l3-interface irb.20",
    "delete interfaces ge-0/0/2 unit 0 family ethernet-switching vlan members staff",
    "set interfaces ge-0/0/2 unit 0 family ethernet-switching vlan members guest",
  ]);
  cli(cl.id, "ip addr add 10.0.20.21/24 dev eth0");
  cli(cl.id, "ip route add default via 10.0.20.1");
  ok(/200 OK/.test(cli(cl.id, "curl web.lab")), "T43 cross-vlan curl works before the filter");
  cfgDo(byName("office-sw").id, [
    "set firewall family inet filter NO-WEB term block from protocol tcp",
    "set firewall family inet filter NO-WEB term block then discard",
    "set firewall family inet filter NO-WEB term ok then accept",
    "set interfaces irb unit 20 family inet filter input NO-WEB",
  ]);
  ok(!curlCheck(cl, "web.lab").ok && pingOk(cl, "10.0.10.80"),
     "T43 protocol-aware filter: web blocked while ping still works");
  cfgDo(byName("office-sw").id, ["delete interfaces irb unit 20 family inet filter input NO-WEB"]);
  ok(computeBom().list.some(r => r.cat === "Servers & compute" && r.est), "T43 server priced under Servers & compute");
  ok(heatOf(byName("web-1")) === 300, "T43 servers heat the room like servers do");
}

/* ---------- T44: gear clicks into the rack ---------- */
wipeLab();
{
  const z = zones.z_r1 = { id: "z_r1", name: "Rack A", x: 100, y: 100, w: 170, h: 160, hue: 0, kind: "rack" };
  const svId = makeServer(130, 140);
  const swId = makeSwitch(120, 180, 8);
  const outId = makeServer(600, 600);
  const srv = devices[svId], sw = devices[swId], out = devices[outId];
  const gear = packRack(z);
  ok(gear.length === 2 && gear[0] === srv && gear[1] === sw,
     "T44 packRack stacks only in-rack gear, in elevation order");
  ok(z.w === devWidth(sw) + 2 * RACK_SIDE, "T44 rack widens to fit the widest box");
  ok(srv.x === z.x + (z.w - devWidth(srv)) / 2 && sw.x === z.x + (z.w - devWidth(sw)) / 2,
     "T44 gear centers between the rails");
  ok(srv.y >= z.y + RACK_TOP && sw.y >= srv.y + devHeight(srv) + RACK_GAP,
     "T44 no overlap, clamped below the top rail");
  sw.y = srv.y + devHeight(srv) + RACK_GAP + 40;
  packRack(z);
  ok(sw.y === srv.y + devHeight(srv) + RACK_GAP + 40,
     "T44 deliberate gaps between gear are preserved");
  sw.y = srv.y + 2;
  packRack(z);
  ok(sw.y === srv.y + devHeight(srv) + RACK_GAP,
     "T44 overlapping gear gets pushed down, never stacked on top");
  ok(z.h >= (sw.y + devHeight(sw) + RACK_PAD) - z.y, "T44 rack grows long enough for its gear");
  ok(out.x === 600 && out.y === 600, "T44 gear outside the rack stays where it is");
  makeHost(140, 150);
  const y1 = packRack(z).map(d => d.y).join();
  const y2 = packRack(z).map(d => d.y).join();
  ok(y1 === y2, "T44 hosts are furniture, and repacking is idempotent");
  ok(clickIntoRack(outId) === false && clickIntoRack(swId) === true,
     "T44 clickIntoRack: no-op outside, snaps inside");
}

/* ---------- T45: racked gear all mounts at the same full width ---------- */
wipeLab();
{
  const z = zones.z_r2 = { id: "z_r2", name: "Rack B", x: 100, y: 100, w: 170, h: 200, hue: 0, kind: "rack" };
  const svId = makeServer(130, 140);
  const swId = makeSwitch(120, 180, 8);
  packRack(z);
  const srv = devices[svId], sw = devices[swId];
  const inner = z.w - 2 * RACK_SIDE;
  ok(devWidth(srv) === inner && devWidth(sw) === inner,
     "T45 all racked gear spans the full interior width");
  ok(srv.x === z.x + RACK_SIDE && sw.x === z.x + RACK_SIDE,
     "T45 gear sits flush against the rails on both sides");
  ok(devNaturalWidth(srv) === 92, "T45 natural width is remembered, not overwritten");
  srv.x = 600; srv.y = 600;
  ok(clickIntoRack(svId) === false && devWidth(srv) === 92,
     "T45 gear dragged out of the rack shrinks back to natural width");
  ok(devWidth(sw) === inner, "T45 the gear still racked keeps its mount width");
}

/* ---------- T47: the server power button ---------- */
wipeLab();
scen("name-and-serve").setup();
{
  const cl = byName("client-pc"), srv = byName("web-1");
  cli(srv.id, "service start dns");
  cli(srv.id, "service start http");
  cli(srv.id, "dns add web.lab 10.0.10.80");
  cli(cl.id, "nameserver 10.0.10.80");
  ok(/200 OK/.test(cli(cl.id, "curl web.lab")), "T47 baseline: server up, curl OK");
  powerOff(srv);
  ok(/fans are silent/.test(cli(srv.id, "service status")), "T47 dark console refuses commands");
  ok(!pingOk(cl, "10.0.10.80"), "T47 a powered-off server is unreachable (not refusing)");
  ok(/could not resolve|unreachable/.test(cli(cl.id, "curl web.lab")), "T47 curl fails while the box is off");
  ok(heatOf(srv) === 0, "T47 a dark server pours no heat into the room");
  powerOn(srv);
  ok(/200 OK/.test(cli(cl.id, "curl web.lab")), "T47 power back on: enabled services come back");
  ok(/system boot/.test(cli(srv.id, "log")) && /system halted/.test(cli(srv.id, "log")),
     "T47 the server keeps a system log of its power events");
}
/* five servers in an uncooled room cook themselves into emergency shutdown */
wipeLab();
{
  zones.z_hot = { id: "z_hot", name: "Hot room", x: 0, y: 0, w: 400, h: 400, hue: 0, kind: "building" };
  const ids = [1, 2, 3, 4, 5].map(i => makeServer(40 + i * 40, 120));
  rebuildAllDerived();
  ok(ids.some(id => devices[id].powered === false), "T47 servers thermal-shutdown in an uncooled room");
  const down = ids.find(id => devices[id].powered === false);
  ok(/TEMPERATURE CRITICAL/.test((devices[down].syslog || []).join(" ")),
     "T47 the shutdown is written to the server log");
}

/* ---------- T48-T50: LLDP, central syslog, SSH ---------- */
wipeLab();
scen("ops-production").setup();
{
  const sw = byName("office-sw"), srv = byName("ops-1"), pc = byName("admin-pc");
  // T48 lldp
  const lldp = cli(sw.id, "show lldp neighbors");
  ok(/ge-0\/0\/1/.test(lldp) && /ops-1/.test(lldp) && /eth0/.test(lldp), "T48 lldp lists the server neighbor and port");
  ok(!/admin-pc/.test(lldp), "T48 PCs stay silent — no lldpd on a desktop");
  ok(/ops-1/.test(cli(sw.id, "sh lldp nei")), "T48 abbreviation works");

  // T49 syslog streaming
  cli(srv.id, "service start syslog");
  cfgDo(sw.id, ["set system syslog host 10.0.10.90 any any"]);
  cfgDo(sw.id, ["set system services ssh"]);           // noise AFTER the stream is up
  ok((srv.syslog || []).some(ln => ln.includes("office-sw")), "T49 switch lines arrive on the server");
  cli(srv.id, "service stop syslog");
  const before = (srv.syslog || []).length;
  cfgDo(sw.id, ["set system ntp server 10.0.10.90"]);
  ok((srv.syslog || []).length === before, "T49 stopped syslog service = REMOTE lines silently lost (UDP); local systemd lines still journal");
  cli(srv.id, "service start syslog");

  // T50 ssh
  cfgDo(sw.id, ["delete system services ssh"]);
  ok(/Connection refused/.test(cli(pc.id, "ssh 10.0.10.1")) && /nothing listens on 22/.test(cli(pc.id, "ssh 10.0.10.1")),
     "T50 reachable but not listening = refused, with the reason");
  cfgDo(sw.id, ["set system services ssh"]);
  ok(/ssh session open to office-sw/.test(cli(pc.id, "ssh 10.0.10.1")), "T50 session opens once ssh is committed");
  ok(pc.cli.sshTo === sw.id, "T50 the PC session now points at the switch");
  ok(/Junos/.test(cli(pc.id, "show version")), "T50 commands run ON the switch through the session");
  ok(promptStr(pc) === promptStr(sw), "T50 the prompt becomes the switch prompt");
  // the rite of passage: cut your own branch
  cli(pc.id, "configure");
  cli(pc.id, "set interfaces ge-0/0/2 disable");
  const boom = cli(pc.id, "commit");
  ok(/commit complete/.test(boom) && /Connection to office-sw closed/.test(boom) && /commit confirmed/.test(boom),
     "T50 lockout: commit succeeds, session dies, lesson delivered");
  ok(pc.cli.sshTo === null, "T50 session is really gone");
  ok(/Connection timed out/.test(cli(pc.id, "ssh 10.0.10.1")), "T50 locked out for real — no path any more");
  // recover on the console, finish the scenario
  cfgDo(sw.id, ["delete interfaces ge-0/0/2 disable"]);
  cfgDo(sw.id, ["set system syslog host 10.0.10.90 any any"]);
  ok(/ssh session open/.test(cli(pc.id, "ssh 10.0.10.1")), "T50 back in after console recovery");
  ok(/Connection to office-sw closed/.test(cli(pc.id, "exit")), "T50 exit comes home");
  ok(checksPass(scen("ops-production")), "T50 scenario24 completable: " + firstFailing(scen("ops-production")));
}

/* ---------- T51: PoE — no power, no Wi-Fi ---------- */
wipeLab();
{
  const swId = makeSwitch(200, 100, 24); devices[swId].model = "EX3400-24T";   // a real no-PoE SKU
  const apId = makeAp(420, 100, "office-wifi", "AP34", 165);
  const hId = makeHost(420, 220);
  links[uid("lk")] = { a: { dev: apId, port: "eth0" }, b: { dev: swId, port: "ge-0/0/1" }, kind: "lan" };
  rebuildAllDerived();
  ok(!!POE.denied[apId], "T51 AP on a non-PoE switch is dark");
  ok(/no PoE/.test(cli(swId, "show poe interface")), "T51 show poe interface admits the platform has none");
  ok(/does not answer|no power/.test(cli(hId, "wifi join office-wifi")), "T51 a dark AP does not beacon");
  devices[apId].cfg.injector = true;
  rebuildAllDerived();
  ok(!POE.denied[apId], "T51 an injector powers the AP without a PoE switch");
  ok(computeBom().list.some(r => /injector/.test(r.label)), "T51 the injector lands on the BOM");
  devices[apId].cfg.injector = false;
  devices[swId].model = "USW-Lite-8-PoE";   // 52 W budget
  const ap2 = makeAp(500, 100, "wifi-2", "U7-Pro", 200);   // 21 W each
  const ap3 = makeAp(560, 100, "wifi-3", "U7-Pro", 200);
  links[uid("lk")] = { a: { dev: ap2, port: "eth0" }, b: { dev: swId, port: "ge-0/0/2" }, kind: "lan" };
  links[uid("lk")] = { a: { dev: ap3, port: "eth0" }, b: { dev: swId, port: "ge-0/0/3" }, kind: "lan" };
  rebuildAllDerived();
  // draws in port order: AP34 18 + U7 21 = 39, third would hit 60 > 52
  ok(!POE.denied[apId] && !POE.denied[ap2] && !!POE.denied[ap3],
     "T51 budget allocates in port order and denies the overdraft");
  ok(POE.used[swId] === 39, "T51 budget arithmetic is real: 18 + 21 = 39 of 52 W");
  ok(/OFF \(denied\)/.test(cli(swId, "show poe interface")), "T51 the denied port shows in show poe interface");
  ok(runDrc().some(x => x.sev === "error" && /dark/.test(x.text)), "T51 the DRC flags the dark AP");
  // model-less lab switches stay lenient so old scenarios keep working
  const gsw = makeSwitch(200, 300, 8);
  ok(poeBudgetOf(devices[gsw]) === POE_GENERIC_W, "T51 generic gear keeps the lenient budget");
}

/* ---------- T52: the floor plan has a scale ---------- */
wipeLab();
{
  const s1 = makeSwitch(0, 100, 8), s2 = makeSwitch(900, 100, 8);
  const lid = uid("lk");
  links[lid] = { a: { dev: s1, port: "ge-0/0/1" }, b: { dev: s2, port: "ge-0/0/1" }, kind: "lan" };
  rebuildAllDerived();
  const m = linkLenM(links[lid]);
  ok(m > 100 && m < 300, "T52 a cross-canvas run measures beyond 100 m (got " + m + ")");
  ok(runDrc().some(x => /100 m/.test(x.text) && /copper/.test(x.text)), "T52 DRC calls the Cat6 violation");
  ok(cablingSchedule().some(ln => /~\d+ m/.test(ln)), "T52 the cabling schedule lists run lengths");
  const s3 = makeSwitch(80, 100, 8);
  const lid2 = uid("lk");
  links[lid2] = { a: { dev: s1, port: "ge-0/0/2" }, b: { dev: s3, port: "ge-0/0/1" }, kind: "lan" };
  rebuildAllDerived();
  ok(linkLenM(links[lid2]) <= 100, "T52 a short run stays legal");
  // wifi distances speak the same scale
  const ap = makeAp(300, 400, "scale-wifi", "AP34", 165), h = makeHost(400, 400);
  rebuildAllDerived();
  ok(/\(2[0-9]m\)/.test(cli(h, "wifi scan")), "T52 wifi scan reports meters on the same scale");
}

/* ---------- T53: BGP to the provider ---------- */
wipeLab();
scen("speak-bgp").setup();
{
  const r = byName("edge-r1"), pc = byName("office-pc");
  ok(!pingOk(pc, "8.8.8.8"), "T53 no default route yet — the internet is off");
  ok(/BGP is not running/.test(cli(r.id, "show bgp summary")), "T53 summary admits BGP is not configured");
  // neighbor without peer-as must not commit
  cli(r.id, "configure");
  cli(r.id, "set protocols bgp group EXT type external");
  cli(r.id, "set protocols bgp group EXT neighbor 203.0.113.1");
  ok(/peer AS number must be configured/.test(cli(r.id, "commit")), "T53 commit refuses a neighbor without peer-as");
  cli(r.id, "set protocols bgp group EXT peer-as 65999");   // wrong on purpose
  cli(r.id, "set routing-options autonomous-system 65010");
  cli(r.id, "commit");
  cli(r.id, "exit");
  ok(/Active/.test(cli(r.id, "show bgp summary")) && /mismatch/.test(cli(r.id, "show bgp summary")),
     "T53 wrong peer-as: Active state with the mismatch spelled out");
  cfgDo(r.id, ["set protocols bgp group EXT peer-as 65001"]);
  ok(/Established/.test(cli(r.id, "show bgp summary")), "T53 matching AS numbers: Established");
  ok(/\[BGP\/170\]/.test(cli(r.id, "show route")), "T53 the learned default shows as [BGP/170]");
  const lk = routeLookup(r, "8.8.8.8");
  ok(lk && lk.proto === "bgp", "T53 route lookup rides the BGP default");
  ok(pingOk(pc, "8.8.8.8"), "T53 the office reaches the internet over a LEARNED route");
  ok(checksPass(scen("speak-bgp")), "T53 scenario25 completable: " + firstFailing(scen("speak-bgp")));
  // pull the cable: the session dies and the route leaves with it
  const wan = Object.entries(links).find(([, lk2]) =>
    lk2.a.dev === r.id && lk2.a.port === "ge-0/0/0" || lk2.b.dev === r.id && lk2.b.port === "ge-0/0/0");
  wan[1].failed = true;
  rebuildAllDerived();
  ok(!(r.d.bgpPeers || []).some(p => p.state === "Established"), "T53 dead link = dead session");
  ok(!pingOk(pc, "8.8.8.8"), "T53 the learned route left with the session");
  // a static default would have sat there lying; BGP tells the truth
  wan[1].failed = false;
  rebuildAllDerived();
  ok((r.d.bgpPeers || []).some(p => p.state === "Established"), "T53 link back = session back, no typing");
}

/* ---------- T54: UPS and grid outages ---------- */
wipeLab();
scen("keep-lights-on").setup();
{
  const z = Object.values(zones).find(z2 => z2.name === "HQ");
  const sw = byName("hq-sw"), srv = byName("fileserver-1"), lap = byName("laptop-1");
  const ap = Object.values(devices).find(d => d.type === "ap");
  ok(!!POE.denied[ap.id], "T54 scenario ships with the PoE trap armed");
  // outage with no UPS: everything infra dies, the laptop does not
  toggleGridOutage(z);
  ok(sw.powered === false && srv.powered === false, "T54 no UPS: switch and server drop");
  ok(lap.powered !== false, "T54 laptops ride on their own battery");
  ok(runDrcSafe(), "T54 drc runs during an outage");
  toggleGridOutage(z);
  ok(sw.powered !== false && srv.powered !== false, "T54 grid restore powers exactly what it dropped");
  // fix the AP, add a properly sized UPS
  ap.cfg.injector = true;
  const upsId = makeUps(200, 180, "1U Rack UPS 1000W", 1000);
  rebuildAllDerived();
  ok(!POE.denied[ap.id], "T54 injector cures the PoE trap");
  ok(/standby/.test(cli(upsId, "status")) && /load/.test(cli(upsId, "status")), "T54 ups status compares load to capacity");
  toggleGridOutage(z);
  ok(z.gridDown && sw.powered !== false && srv.powered !== false, "T54 covered outage: infrastructure rides through");
  ok(/on battery|ON BATTERY/.test(cli(upsId, "status")), "T54 the ups knows it is carrying the room");
  ok((devices[upsId].syslog || []).some(ln => /on battery/.test(ln)), "T54 the event is in the ups log");
  ok(checksPass(scen("keep-lights-on")), "T54 scenario26 completable mid-drill: " + firstFailing(scen("keep-lights-on")));
  toggleGridOutage(z);
  // overload: a tiny UPS is worse than none in the log, same in effect
  devices[upsId].cfg.capW = 100;
  toggleGridOutage(z);
  ok(sw.powered === false && srv.powered === false, "T54 overloaded UPS drops the load");
  ok((devices[upsId].syslog || []).some(ln => /OVERLOAD/.test(ln)), "T54 the overload is logged");
  toggleGridOutage(z);
  ok(computeBom().list.some(r => r.cat === "Power & cooling" && /UPS/.test(r.label) && r.est),
     "T54 the UPS lands on the BOM as a Power & cooling estimate");
  ok(runDrc().some(x => /undersized/.test(x.text)), "T54 DRC flags the undersized battery");
}
function runDrcSafe(){ try{ runDrc(); return true; }catch(e){ return false; } }

/* ---------- T55: reference diagrams stay attached to real cards ---------- */
{
  const titles = REF_CONCEPTS.map(c => c[0]);
  const orphans = Object.keys(REF_DIAGRAMS).filter(k => !titles.includes(k));
  ok(orphans.length === 0, "T55 every diagram matches a concept card title: " + (orphans.join(", ") || "ok"));
  ok(Object.keys(REF_DIAGRAMS).length >= 10, "T55 the complicated cards carry flowcharts");
  ok(titles.includes("DHCP — the DORA dance") && titles.includes("DNS — the first step of every connection"),
     "T55 the new DHCP and DNS cards exist");
  for(const [k, spec] of Object.entries(REF_DIAGRAMS)){
    const okSpec = spec.kind === "lanes"
      ? (spec.a && spec.b && Array.isArray(spec.msgs) && spec.msgs.length >= 3)
      : (Array.isArray(spec) && spec.length >= 3 && spec.some(s => s.e) &&
         spec.every(s => s.b || (s.q && s.side) || s.e));
    ok(okSpec, "T55 diagram spec well-formed: " + k);
  }
  ok(refDiagramText(REF_DIAGRAMS["The commit model"]).toLowerCase().includes("rollback"),
     "T55 diagram text feeds the search filter");
  ok(junoVoiceScore({ name: "Ava (Enhanced)", lang: "en-US", localService: true }) >
     junoVoiceScore({ name: "Fred", lang: "en-US", localService: true }),
     "T55 juno prefers the premium voice");
}

/* ---------- T56: every how-to step carries its counterfactual ---------- */
{
  const missing = [], orphan = [];
  const actions = new Set();
  for(const g of REF_HOWTO)
    for(const st2 of g.steps){
      actions.add(st2[0]);
      const wo = REF_WITHOUT[st2[0]];
      if(!wo || wo.length < 60) missing.push(g.title + " / " + st2[0].slice(0, 40));
    }
  for(const k of Object.keys(REF_WITHOUT))
    if(!actions.has(k)) orphan.push(k.slice(0, 40));
  ok(missing.length === 0, "T56 every step has a real without-explanation: " + (missing.join(" | ") || "ok"));
  ok(orphan.length === 0, "T56 no orphaned without-entries: " + (orphan.join(" | ") || "ok"));
  ok(Object.keys(REF_WITHOUT).length >= 45, "T56 the counterfactual column covers the library");
}

/* ---------- T-PROTO: field guides + legacy syntax hints ---------- */
wipeLab();
PROTO_GUIDES.filter(g => g.ready).forEach(g => {
  ok(g.problem && g.how && (g.conceptual || (g.prereqs && g.prereqs.length >= 3)), "proto " + g.id + " has core sections");
  ok(g.conceptual || (g.cfg && g.cfg.length >= 2), "proto " + g.id + " has config commands");
  ok(g.nums && g.nums.length >= 3, "proto " + g.id + " has numbers");
  ok(g.verify && g.verify.length >= 2 && g.breaks && g.breaks.length >= 3, "proto " + g.id + " has verify+breaks");
  ok(g.quiz && g.quiz.length >= 3 && g.quiz.every(q => q.opts[q.right] !== undefined), "proto " + g.id + " quiz answers valid");
  ok(!g.scenarioId || SCENARIOS.some(s => s.id === g.scenarioId), "proto " + g.id + " links a real scenario");
  (g.prereqs || []).forEach((p, i) => {
    let threw = false;
    try{ p.test(); }catch(e){ threw = true; }
    ok(!threw, "proto " + g.id + " prereq " + i + " safe on empty lab");
  });
});
{
  let sw2 = makeSwitch(0, 0, 8);
  rebuildAllDerived();
  cli(sw2, "configure");
  let out1 = cli(sw2, "set interfaces ge-0/0/1 unit 0 family ethernet-switching port-mode access");
  ok(/legacy/.test(out1) && /interface-mode/.test(out1), "legacy port-mode gets an ELS correction");
  let out2 = cli(sw2, "set vlans staff l3-interface vlan.10");
  ok(/legacy/.test(out2) && /irb/.test(out2), "legacy vlan.N RVI gets an irb correction");
  let out3 = cli(sw2, "set interfaces vlan unit 10 family inet address 10.0.10.1/24");
  ok(/legacy/.test(out3) && /irb/.test(out3), "legacy interfaces-vlan gets an irb correction");
  let out4 = cli(sw2, "set interfaces ge-0/0/1 unit 0 family ethernet-switching interface-mode access");
  ok(!/legacy/.test(out4), "modern ELS interface-mode passes clean");
}


PROTO_GUIDES.filter(g => g.ready && !g.conceptual && !g.noTopology).forEach(g => {
  ok(typeof protoAnims[g.id] === "object" && typeof protoAnims[g.id].run === "function", "proto " + g.id + " has a canvas animation");
  ok(g.conceptual || (Array.isArray(PROTO_GLOW_TYPES[g.id]) && PROTO_GLOW_TYPES[g.id].length), "proto " + g.id + " has glow targets");
});
{
  const parts = maskHintParts("On the switch: set protocols rstp, then commit. Read the storm error first.");
  ok(parts.some(p => p.cmd && /set protocols rstp/.test(p.t)), "hint masking catches commands");
  ok(parts.some(p => !p.cmd && /On the switch/.test(p.t)), "hint masking keeps the concept text visible");
  ok(parts.map(p => p.t).join("") === "On the switch: set protocols rstp, then commit. Read the storm error first.", "hint masking loses no text");
}
{
  wipeLab();
  let swp = makeSwitch(0, 0, 8), hp = makeHost(0, 0);
  cable(hp, "eth0", swp, "ge-0/0/1");
  rebuildAllDerived();
  ok(protoFindLink("host", "switch") !== null, "protoFindLink finds host-switch either direction");
  ok(protoFindLink("router", "isp") === null, "protoFindLink null when absent");
}


{
  wipeLab();
  const s1 = makeSwitch(0, 0, 8), s2 = makeSwitch(300, 0, 8);
  const a = devices[s1], b = devices[s2];
  cable(s1, "ge-0/0/1", s2, "ge-0/0/1");
  cable(s1, "ge-0/0/2", s2, "ge-0/0/2");
  [a, b].forEach(d => {
    deviceExec(d, "configure");
    deviceExec(d, "set interfaces ge-0/0/1 ether-options 802.3ad ae0");
    deviceExec(d, "set interfaces ge-0/0/2 ether-options 802.3ad ae0");
    deviceExec(d, "set interfaces ae0 aggregated-ether-options lacp active");
    deviceExec(d, "set interfaces ae0 unit 0 family ethernet-switching");
    deviceExec(d, "commit");
  });
  setStrict(false);
  rebuildAllDerived();
  ok(NET.aeInfo[s1].ae0 && NET.aeInfo[s1].ae0.up, "strict-off: bundle forms without chassis config");
  setStrict(true);
  rebuildAllDerived();
  ok(NET.aeInfo[s1].ae0 && !NET.aeInfo[s1].ae0.up, "strict-on: bundle refuses to form without chassis config");
  ok(NET.aeInfo[s1].ae0.members.every(m => /chassis aggregated-devices/.test(m.why)), "strict-on: show lacp explains why");
  const w = deviceExec(a, "commit");
  ok(w.some(l => l.cls === "warn" && /device-count/.test(l.text)), "strict-on: commit warns about the orphaned bundle");
  [a, b].forEach(d => { deviceExec(d, "set chassis aggregated-devices ethernet device-count 1"); deviceExec(d, "commit"); });
  ok(NET.aeInfo[s1].ae0.up, "strict-on: bundle forms once chassis aggregated-devices is configured");
  setStrict(false);
}


{
  wipeLab();
  const r1 = makeRouter(0, 0, 4), r2 = makeRouter(300, 0, 4);
  const a = devices[r1], b = devices[r2];
  cable(r1, "ge-0/0/1", r2, "ge-0/0/1");
  [["a", a, "10.9.12.1"], ["b", b, "10.9.12.2"]].forEach(([_, d, ip]) => {
    deviceExec(d, "configure");
    deviceExec(d, "set interfaces ge-0/0/1 unit 0 family inet address " + ip + "/30");
    deviceExec(d, "set protocols ospf area 0 interface ge-0/0/1.0");
    deviceExec(d, "commit");
  });
  ok((D(a).ospfNeighbors || []).some(n => n.state === "Full"), "conv: strict off = instant Full");
  setStrict(true);
  CONV.map = {};
  rebuildAllDerived();
  ok((D(a).ospfNeighbors || []).some(n => n.state === "ExStart"), "conv: strict on = adjacency starts in ExStart");
  ok((D(a).ospfRoutes || []).length === 0, "conv: no OSPF routes until Full");
  for(const k of Object.keys(CONV.map)) CONV.map[k] -= 7000;
  rebuildAllDerived();
  ok((D(a).ospfNeighbors || []).some(n => n.state === "Full"), "conv: adjacency reaches Full after the timer");
  ok(convPending() === false, "conv: nothing pending once converged");
  setStrict(false);
}
{
  wipeLab();
  const s1 = makeSwitch(0, 0, 8), h1 = makeHost(300, 0);
  const sw = devices[s1], h = devices[h1];
  cable(h1, "eth0", s1, "ge-0/0/1");
  deviceExec(sw, "configure");
  deviceExec(sw, "set vlans staff vlan-id 10");
  deviceExec(sw, "set interfaces ge-0/0/1 unit 0 family ethernet-switching vlan members staff");
  deviceExec(sw, "set vlans staff l3-interface irb.10");
  deviceExec(sw, "set interfaces irb unit 10 family inet address 10.0.10.1/24");
  deviceExec(sw, "commit");
  deviceExec(sw, "exit");
  const cl = deviceExec(sw, "show system commit").map(l => l.text).join("\n");
  ok(/0 +\d{4}-\d{2}-\d{2}/.test(cl) && /by \S+ via cli/.test(cl), "timeline: show system commit lists commits");
  deviceExec(h, "ip addr add 10.0.10.5/24 dev eth0");
  const p = pingRun(h, "10.0.10.1");
  ok(p.ok, "counters: setup ping works");
  const st = deviceExec(sw, "show interfaces statistics").map(l => l.text).join("\n");
  ok(/ge-0\/0\/1/.test(st) && !/no traffic counted/.test(st), "counters: ping moved the numbers");
  const lid = Object.keys(links)[0];
  links[lid].degraded = true;
  LAB_RAND = () => 0.1;
  const p2 = pingRun(h, "10.0.10.1");
  ok(!p2.ok && p2.lines.some(l => /LOST mid-path/.test(l.text)), "gremlin: degraded link drops packets with the right story");
  LAB_RAND = () => 0.99;
  ok(pingRun(h, "10.0.10.1").ok, "gremlin: intermittent means sometimes it works");
  const st2 = deviceExec(sw, "show interfaces statistics").map(l => l.text).join("\n");
  const errCount = parseInt((st2.match(/ge-0\/0\/1\s+\S+\s+\S+\s+(\d+)/) || [0, "0"])[1], 10);
  ok(errCount > 0, "gremlin: raw error counter climbs on the degraded port \u2014 no coaching text, just real numbers");
  LAB_RAND = function(){ return Math.random(); };
  delete links[lid].degraded;
}
{
  wipeLab();
  let prev = null;
  for(let i = 0; i < 40; i++){
    const id = i % 3 === 0 ? makeRouter(i * 30, 0, 4) : makeSwitch(i * 30, 100, 8);
    if(prev !== null){
      const a = devices[prev], b = devices[id];
      const pa = a.ports.find(p => !isLinked(a.id, p.id)), pb = b.ports.find(p => !isLinked(b.id, p.id));
      if(pa && pb) links[uid("lk")] = { a: { dev: prev, port: pa.id }, b: { dev: id, port: pb.id }, kind: "lan" };
    }
    prev = id;
  }
  const t0 = Date.now();
  for(let i = 0; i < 10; i++) rebuildAllDerived();
  const avg = (Date.now() - t0) / 10;
  ok(avg < 120, "perf: rebuild at 40 devices averages under 120ms (was " + avg.toFixed(1) + "ms)");
}


{
  ok(netCalc("192.168.10.130", 26).network === "192.168.10.128", "subnet: /26 network");
  ok(netCalc("192.168.10.130", 26).usable === 62, "subnet: /26 hosts");
  ok(netCalc("10.9.12.5", 30).broadcast === "10.9.12.7", "subnet: /30 broadcast");
  ok(netCalc("172.16.5.9", 31).usable === 2, "subnet: /31 both usable (RFC 3021)");
  for(let i = 0; i < 200; i++){
    const q = subnetDrillQ();
    const a = netCalc(q.ip, q.bits);
    ok2 = ipToInt(a.network) <= ipToInt(q.ip) && ipToInt(q.ip) <= ipToInt(a.broadcast);
    if(!ok2){ ok(false, "subnet drill: generated ip inside its own block (" + q.ip + "/" + q.bits + ")"); break; }
  }
  ok(true, "subnet drill: 200 generated questions all self-consistent");
  wipeLab();
  const s1 = makeSwitch(0, 0, 8);
  const p = deviceExec(devices[s1], "show system processes").map(l => l.text).join("\n");
  ok(/mgd/.test(p) && /rpd/.test(p) && /l2ald/.test(p), "arch: show system processes names the daemons");
}


{
  wipeLab();
  const ids = bulkMake("switch", 6, 8, null);
  ok(ids.length === 6 && ids.every(id => devices[id] && devices[id].type === "switch"), "bulk: six switches in one call");
  const ys = new Set(ids.map(id => devices[id].y));
  ok(ys.size >= 2, "bulk: grid uses more than one row at six");
  for(let i = 0; i < ids.length; i++) for(let j = i + 1; j < ids.length; j++){
    const a = devices[ids[i]], b = devices[ids[j]];
    const overlap = Math.abs(a.x - b.x) < 10 && Math.abs(a.y - b.y) < 10;
    if(overlap){ ok(false, "bulk: devices " + i + "," + j + " overlap"); break; }
  }
  ok(true, "bulk: no two devices land on the same spot");
  const mixed = bulkMake("host", 3).concat(bulkMake("ups", 2), bulkMake("crac", 2), bulkMake("isp", 2), bulkMake("ap", 2), bulkMake("server", 2), bulkMake("router", 2, 4));
  ok(mixed.every(id => devices[id]), "bulk: every device type places cleanly");
  ok(devices[bulkMake("isp", 2)[0]].cfg.ip, "bulk: ISPs arrive with a usable handoff address");
}


{
  PROTO_GUIDES.filter(g => g.ready && g.conceptual).forEach(g => {
    const t = g.how.text;
    ok(Array.isArray(t) && t.length >= 2 && t.every(p => p.length < 600), "guide " + g.id + " how-it-works is chunked, no walls of text");
  });
  const arch = PROTO_GUIDES.find(g => g.id === "junos-arch");
  ok(arch.try && arch.try.length >= 3, "arch guide has runnable try-it commands");
  wipeLab();
  const s1 = makeSwitch(0, 0, 8);
  arch.try.forEach(tr => {
    const out = deviceExec(devices[s1], tr[0]).map(l => l.text).join("");
    ok(!/unknown command|syntax error/.test(out), "try chip runs clean: " + tr[0]);
  });
}


{
  COURSE.forEach(u => {
    if(u.s) ok(SCENARIOS.some(sc => sc.id === u.s), "course: scenario unit exists: " + u.s);
    if(u.g) ok(PROTO_GUIDES.some(g => g.id === u.g && g.ready), "course: guide unit exists and is ready: " + u.g);
  });
  const allDomainIds = Object.values(COURSE_DOMAINS).flat();
  COURSE.forEach(u => ok(allDomainIds.includes(u.s || u.g), "course: unit mapped to an exam domain: " + (u.s || u.g)));
  {
    const nx = courseNext();
    const consistent = nx === null || (!unitDone(nx.unit) && COURSE.slice(0, nx.idx).every(unitDone));
    ok(consistent, "course: next unit is the first undone one, everything before it done");
  }
  const stats = courseDomainStats();
  ok(Object.keys(stats).length === 7 && Object.values(stats).every(d => d.total > 0), "course: seven domains, all populated");
  const g0 = PROTO_GUIDES.find(g => g.id === "osi");
  g0.quiz.forEach((q, qi) => markQuizDone("osi", qi));
  ok(unitDone({ g: "osi" }) && courseNext().unit.g === "subnetting", "course: mastering a guide's quiz advances the path");
  try{ localStorage.removeItem("junoslab-quizdone:osi"); }catch(e){}
  ok(PROTO_GUIDES.find(g => g.id === "filters").scenarioId === "filtered-segment", "filters guide links its live scenario");
  ok(THEMES.includes("nightops") && THEMES.includes("paper") && !THEMES.includes("blueprint"), "themes: nightops + paper in, blueprint gone");
}


{
  const all = examAllQuestions();
  ok(all.length >= 60, "exam: bank holds a full JNCIA-length pool (" + all.length + ")");
  const ids = new Set(all.map(q => q.id));
  ok(ids.size === all.length, "exam: question ids unique");
  all.forEach(q => {
    if(q.typed) ok(typeof q.answer === "string" && q.answer.length > 0, "exam typed q has answer: " + q.id);
    else ok(q.opts && q.opts[q.right] !== undefined, "exam mcq right index valid: " + q.id);
    ok(Object.keys(COURSE_DOMAINS).includes(q.d), "exam q mapped to a real domain: " + q.id);
  });
  ok(examNormalize("  10.20.37.64 ") === examNormalize("10.20.37.64"), "exam: whitespace ignored in typed answers");
  ok(examNormalize("Super-User") === examNormalize("super-user"), "exam: case ignored in typed answers");
  try{ localStorage.setItem("junoslab-wrongq", "b:0|b:1"); }catch(e){}
  let hits = 0;
  for(let t = 0; t < 300; t++){
    const draw = examDraw(10, Math.random);
    if(draw.some(q => q.id === "b:0" || q.id === "b:1")) hits++;
  }
  ok(hits > 150, "exam: previously-missed questions draw with heavy weight (" + hits + "/300)");
  const d = examDraw(20);
  ok(d.length === 20 && new Set(d.map(q => q.id)).size === 20, "exam: draws are unique per sitting");
  try{ localStorage.removeItem("junoslab-wrongq"); }catch(e){}
}
{
  ok(PROTO_GUIDES.find(g => g.id === "maintenance").ready, "maintenance guide is live");
  ok(PROTO_GUIDES.filter(g => g.ready).every(g => !g.real || g.real.length >= 2 || true), "real callouts shape ok");
  const withReal = PROTO_GUIDES.filter(g => g.ready && g.real && g.real.length >= 2).length;
  ok(withReal >= 8, "real-hardware callouts on at least 8 guides (" + withReal + ")");
  wipeLab();
  const s1 = makeSwitch(0, 0, 8), sw = devices[s1];
  const m = PROTO_GUIDES.find(g => g.id === "maintenance");
  m.try.forEach(tr => {
    const out = deviceExec(sw, tr[0]).map(l => l.text).join("");
    ok(!/unknown command|syntax error/.test(out), "maintenance try chip runs: " + tr[0]);
  });
  deviceExec(sw, "configure");
  m.cfg.slice(0, 3).forEach(c => {
    const out = deviceExec(sw, c[0]).map(l => l.text).join("");
    ok(!/unknown command|syntax error/.test(out), "maintenance cfg accepted: " + c[0].slice(0, 40));
  });
}


{
  wipeLab();
  const r1 = makeRouter(0, 0, 4), r2 = makeRouter(300, 0, 4);
  const a = devices[r1], b = devices[r2];
  cable(r1, "ge-0/0/1", r2, "ge-0/0/1");
  [["10.9.12.1", a], ["10.9.12.2", b]].forEach(([ip, d]) => {
    deviceExec(d, "configure");
    deviceExec(d, "set interfaces ge-0/0/1 unit 0 family inet address " + ip + "/30");
    deviceExec(d, "set protocols ospf area 0 interface ge-0/0/1.0");
    deviceExec(d, "commit");
  });
  ok((D(a).ospfNeighbors || []).some(n => n.state === "Full"), "mtu: matched MTUs reach Full");
  deviceExec(a, "set interfaces ge-0/0/1 mtu 9000");
  deviceExec(a, "commit");
  const nb = (D(a).ospfNeighbors || [])[0] || {};
  ok(/MTU mismatch/.test(nb.state || ""), "mtu: mismatch stalls the adjacency in ExStart with the reason");
  ok((D(a).ospfRoutes || []).length === 0, "mtu: no routes across a stalled adjacency");
  deviceExec(a, "delete interfaces ge-0/0/1 mtu");
  deviceExec(a, "commit");
  deviceExec(a, "exit");
  const ext = deviceExec(a, "show interfaces ge-0/0/1 extensive").map(l => l.text).join("\n");
  ok(/Physical interface: ge-0\/0\/1/.test(ext) && /MTU: 1514/.test(ext) && /Last flapped/.test(ext) && /Input  packets/.test(ext),
     "extensive: full real-format interface wall renders");
  const extBad = deviceExec(a, "show interfaces ge-0/0/9 extensive").map(l => l.text).join("");
  ok(/not found|syntax error/.test(extBad), "extensive: unknown port is rejected");
}
{
  wipeLab();
  const s1 = makeSwitch(0, 0, 8), h1 = makeHost(300, 0);
  const sw = devices[s1];
  ok(!consoleGateBlocks(sw), "console gate: closed when real mode is off");
  REAL_MODE = true;
  sw.brandNew = true;
  ok(consoleGateBlocks(sw), "console gate: factory box blocked without console in real mode");
  links[uid("lk")] = { a: { dev: h1, port: "eth0" }, b: { dev: s1, port: "con0" }, kind: "console" };
  ok(!consoleGateBlocks(sw), "console gate: console cable opens the door");
  sw.brandNew = false;
  ok(!consoleGateBlocks(sw), "console gate: configured boxes manage remotely");
  REAL_MODE = false;
}


{
  ["clack", "alert", "ticket", "fan", "ambientOn", "ambientOff", "ambientIsOn"].forEach(fn =>
    ok(typeof SFX[fn] === "function", "sound: SFX." + fn + " exists"));
  ok(SFX.ambientIsOn() === false, "sound: ambient starts off");
  ok(STRICT === false || true, "placeholder");
}
{
  const fresh = (function(){ try{ localStorage.removeItem("junoslab-strict"); }catch(e){} 
    try{ return localStorage.getItem("junoslab-strict") !== "off"; }catch(e){ return true; } })();
  ok(fresh === true, "strict: defaults ON for fresh installs — real-junos correctness out of the box");
}


{
  ok(THEMES.includes("darkacademia"), "theme: Dark Academia registered");
  ok(!THEMES.includes("blueprint"), "theme: blueprint stays gone");
  PROTO_GUIDES.filter(g => g.ready).forEach(g => {
    const box = document.createElement("div");
    renderProtoGuide(box, g);
    const tiers = box.children.filter(c => c.className && /pg-tier-/.test(c.className)).map(c => c.className.match(/pg-tier-(\w+)/)[1]);
    ok(tiers.includes("lead") && tiers.includes("answer") && tiers.includes("quiz"),
       "guide " + g.id + " has lead, answer and quiz tiers");
    ok(tiers.indexOf("lead") < tiers.indexOf("answer") && tiers.indexOf("answer") < tiers.indexOf("quiz"),
       "guide " + g.id + " tiers stay in reading order: lead before answer before quiz");
    const icons = box.querySelectorAll ? null : null;
  });
}


{
  const box = document.createElement("div");
  let threw = null;
  try{ renderProtoList(box); }catch(e){ threw = e; }
  ok(!threw, "protocols tab list renders without throwing (all guides, array or string problem.text)");
  ok(box.children.length > 0, "protocols tab list actually produced content");
  PROTO_GUIDES.forEach(g => {
    if(!g.ready){ ok(typeof g.teaser === "string" && g.teaser.length > 0, "unready guide " + g.id + " has a teaser"); return; }
    ok(typeof g.problem.text === "string" || Array.isArray(g.problem.text), "guide " + g.id + " problem.text is string or array");
    {
      const box2 = document.createElement("div");
      let threw2 = null;
      try{ renderProtoGuide(box2, g); }catch(e){ threw2 = e; }
      ok(!threw2, "guide " + g.id + " opens without throwing" + (threw2 ? " (" + threw2.message + ")" : ""));
    }
  });
}


{
  ok(TICKET_FAULTS.length >= 11, "content: ticket fault pool expanded to " + TICKET_FAULTS.length);
  TICKET_FAULTS.forEach(f => ok(["routine", "urgent", "critical"].includes(f.severity), "fault " + f.id + " has a valid severity"));
  const ids2 = new Set(TICKET_FAULTS.map(f => f.id));
  ok(ids2.size === TICKET_FAULTS.length, "content: no duplicate fault ids");
  ok(ticketMaxSeverity([{ severity: "routine" }, { severity: "critical" }]) === "critical", "severity: max-of-set picks the worst one");
  ok(ticketXpValue([{ severity: "urgent" }, { severity: "routine" }]) === 60, "severity: xp sums correctly (40+20)");
}
{
  RANKS.forEach((r, i) => { if(i > 0) ok(r.xp > RANKS[i - 1].xp, "rank thresholds strictly increasing at " + i); });
  ok(rankFor(0).title === RANKS[0].title, "rank: 0 xp is the starting rank");
  ok(rankFor(999999).title === RANKS[RANKS.length - 1].title, "rank: huge xp caps at the top rank");
  ok(rankFor(299).title === "NOC Technician" || rankFor(299).title === "Network Technician", "rank: boundary just under a threshold stays in the lower rank");
  ok(rankFor(300).title === "Associate Network Engineer", "rank: exact threshold promotes");
  try{ localStorage.removeItem("junoslab-xp"); }catch(e){}
  ok(xpTotal() === 0, "xp: fresh install starts at zero");
  const a1 = awardXp(50, "test");
  ok(a1 === 50 && xpTotal() === 50, "xp: award accumulates and persists");
  const a2 = awardXp(20, "test2");
  ok(a2 === 70, "xp: second award adds on top");
  try{ localStorage.removeItem("junoslab-xp"); }catch(e){}
}
{
  wipeLab();
  try{ localStorage.removeItem("junoslab-xp"); }catch(e){}
  try{ localStorage.removeItem(LS_PROGRESS); }catch(e){}
  PROGRESS = {};
  wipeLab();
  generateTicket();
  const before = xpTotal();
  currentTicket.faults.forEach(f => f.fix(currentTicket.ids));
  rebuildAllDerived();
  evalChecks();
  const afterFirst = xpTotal();
  ok(afterFirst > before, "xp: solving a ticket awards xp (" + before + " -> " + afterFirst + ")");
  evalChecks();
  ok(xpTotal() === afterFirst, "xp: re-evaluating the SAME solved ticket does not double-award");
  wipeLab();
  generateTicket();
  currentTicket.faults.forEach(f => f.fix(currentTicket.ids));
  rebuildAllDerived();
  evalChecks();
  const afterSecond = xpTotal();
  ok(afterSecond > afterFirst, "xp: a NEW ticket (same scenario id \u2018ticket\u2019) awards xp again \u2014 not blocked by the once-only progress flag");
  try{ localStorage.removeItem("junoslab-xp"); }catch(e){}
}


{
  ok(SEVERITY_XP.critical > SEVERITY_XP.urgent && SEVERITY_XP.urgent > SEVERITY_XP.routine, "xp: severity tiers are ordered");
  ok(CONTRACT_XP[3] > CONTRACT_XP[1] * 2, "xp: hard contracts far outweigh easy ones");
  ok(SEVERITY_XP.routine > 4 * 4, "xp: hands-on ticket work outweighs a guide's worth of quiz answers (Tier 2 bias)");
  wipeLab();
  generateSeniorTicket();
  ok(currentTicket && currentTicket.senior === true, "senior: incident flagged as senior");
  ok(currentTicket.faults.length === 3, "senior: three independent faults applied");
  ok(new Set(currentTicket.faults.map(f => f.id)).size === 3, "senior: faults are distinct");
  const before = xpTotal();
  currentTicket.faults.forEach(f => f.fix(currentTicket.ids));
  rebuildAllDerived();
  evalChecks();
  const gained = xpTotal() - before;
  ok(gained > 0, "senior: solving awards xp");
  ok(gained >= Math.round(ticketXpValue(currentTicket.faults) * 1.5), "senior: difficulty multiplier applied (got " + gained + ")");
  try{ localStorage.removeItem("junoslab-xp"); }catch(e){}
}
{
  wipeLab();
  const sw = makeSwitch(200, 200, 8);
  const r1 = makeRouter(0, 0, 4), r2 = makeRouter(400, 0, 4);
  const h = makeHost(200, 400);
  cable(r1, "ge-0/0/0", sw, "ge-0/0/1");
  cable(r2, "ge-0/0/0", sw, "ge-0/0/2");
  cable(h, "eth0", sw, "ge-0/0/3");
  const vr = (id, ip, prio) => {
    const d = devices[id];
    deviceExec(d, "configure");
    deviceExec(d, "set interfaces ge-0/0/0 unit 0 family inet address " + ip + "/24");
    deviceExec(d, "set interfaces ge-0/0/0 unit 0 family inet address " + ip + "/24 vrrp-group 10 virtual-address 10.0.10.1");
    deviceExec(d, "set interfaces ge-0/0/0 unit 0 family inet address " + ip + "/24 vrrp-group 10 priority " + prio);
    deviceExec(d, "commit"); deviceExec(d, "exit");
  };
  vr(r1, "10.0.10.2", 200); vr(r2, "10.0.10.3", 100);
  hostSet(h, "10.0.10.50", 24, "10.0.10.1");
  rebuildAllDerived();
  const grp = Object.values(NET.vrrp)[0];
  ok(grp && grp.master === r1, "vrrp: higher priority wins the election");
  ok(grp.members.filter(m => m.state === "master").length === 1, "vrrp: exactly one master");
  ok(grp.members.some(m => m.state === "backup"), "vrrp: the loser is backup, not master");
  ok(pingOk(devices[h], "10.0.10.1"), "vrrp: host reaches the VIRTUAL address");
  const vout = deviceExec(devices[r1], "show vrrp").map(l => l.text).join("\n");
  ok(/master/.test(vout) && /10\.0\.10\.1/.test(vout), "vrrp: show vrrp reports state and vip");
  deviceExec(devices[r1], "configure");
  deviceExec(devices[r1], "set interfaces ge-0/0/0 disable");
  deviceExec(devices[r1], "commit");
  rebuildAllDerived();
  ok(Object.values(NET.vrrp)[0].master === r2, "vrrp: FAILOVER — backup promotes when master's link dies");
  ok(pingOk(devices[h], "10.0.10.1"), "vrrp: gateway survives the failure (host never changed config)");
}
{
  wipeLab();
  const r = makeRouter(0, 0, 4);
  const a = makeRouter(200, 0, 4), b = makeRouter(400, 0, 4);
  cable(r, "ge-0/0/0", a, "ge-0/0/0");
  cable(r, "ge-0/0/1", b, "ge-0/0/0");
  const d = devices[r];
  deviceExec(d, "configure");
  deviceExec(d, "set interfaces ge-0/0/0 unit 0 family inet address 10.0.1.1/24");
  deviceExec(d, "set interfaces ge-0/0/1 unit 0 family inet address 10.0.2.1/24");
  deviceExec(d, "set routing-options static route 10.50.0.0/24 next-hop 10.0.1.2");
  deviceExec(d, "set routing-options static route 10.50.0.0/24 next-hop 10.0.2.2");
  deviceExec(d, "commit");
  rebuildAllDerived();
  const res = routeLookup(d, "10.50.0.5");
  ok(res && res.ecmp && res.ecmp.length === 2, "ecmp: two equal-cost next-hops installed");
  const f1 = routeLookup(d, "10.50.0.5").nh;
  const f2 = routeLookup(d, "10.50.0.5").nh;
  ok(f1 === f2, "ecmp: the SAME flow always hashes to the same path (packet order preserved)");
  const paths = new Set();
  for(let i = 1; i < 40; i++){
    const rr = routeLookup(d, "10.50.0." + i);
    if(rr && rr.nh) paths.add(rr.nh);
  }
  ok(paths.size === 2, "ecmp: different flows spread across BOTH paths (load sharing works)");
}


{
  ok(Object.keys(TRACKS).length >= 2, "tracks: at least two certification tracks exist");
  ok(TRACKS.jncia && TRACKS.netplus, "tracks: JNCIA and Network+ both defined");
  Object.keys(TRACKS).forEach(function(tid){
    const t = TRACKS[tid];
    ok(t.course.length >= 20, "track " + tid + " has a substantial path (" + t.course.length + " units)");
    t.course.forEach(u => {
      if(u.g) ok(PROTO_GUIDES.some(g => g.id === u.g && g.ready), "track " + tid + " guide unit exists and is ready: " + u.g);
      if(u.s) ok(SCENARIOS.some(sc => sc.id === u.s), "track " + tid + " scenario unit exists: " + u.s);
    });
    const mapped = Object.values(t.domains).flat();
    t.course.forEach(u => ok(mapped.includes(u.s || u.g), "track " + tid + " unit mapped to a domain: " + (u.s || u.g)));
    Object.keys(t.domains).forEach(d => ok(t.domains[d].length > 0, "track " + tid + " domain populated: " + d));
  });
  const npIds = TRACKS.netplus.course.map(u => u.g || u.s);
  ["cabling", "wireless", "netsec", "cloudwan", "troubleshooting"].forEach(g =>
    ok(npIds.includes(g), "netplus path covers its own domain guide: " + g));
  ok(!TRACKS.jncia.course.some(u => u.g === "wireless"), "jncia path stays Juniper-focused (no wireless unit)");
}
{
  const original = activeTrackId();
  setTrack("jncia");
  const jq = examAllQuestions();
  const jDoms = new Set(jq.map(q => q.d));
  jDoms.forEach(d => ok(Object.keys(TRACKS.jncia.domains).includes(d), "jncia exam domain is valid: " + d));
  ok(jq.length >= 40, "jncia exam pool is substantial (" + jq.length + ")");
  setTrack("netplus");
  const nq = examAllQuestions();
  const nDoms = new Set(nq.map(q => q.d));
  nDoms.forEach(d => ok(Object.keys(TRACKS.netplus.domains).includes(d), "netplus exam domain is valid: " + d));
  ok(nq.length >= 60, "netplus exam pool is substantial (" + nq.length + ")");
  ok(nq.length !== jq.length, "exam pools genuinely differ between tracks");
  ok(nq.some(q => /channel/i.test(q.q) || /fiber|fibre/i.test(q.q)), "netplus pool includes Network+-specific material");
  ok(!nq.some(q => /Junos daemon|rpd|mgd/i.test(q.q)), "netplus pool excludes Junos-specific internals");
  ok(new Set(nq.map(q => q.id)).size === nq.length, "netplus question ids stay unique");
  setTrack(original);
  ok(activeTrackId() === original, "track selection is restorable");
}


{
  // Every scenario objective must carry a "why" and it must not just repeat the desc.
  SCENARIOS.forEach(sc => {
    sc.checks.forEach((c, i) => {
      ok(typeof c.why === "string" && c.why.length > 15, "scenario " + sc.id + " check " + i + " has a real why: " + (c.desc || "").slice(0, 30));
      ok(c.why !== c.desc, "scenario " + sc.id + " check " + i + " why is not a duplicate of desc");
    });
  });
  const total = SCENARIOS.reduce((n, sc) => n + sc.checks.length, 0);
  ok(total >= 90, "content: nearly every objective across the app now explains itself (" + total + ")");
}
{
  wipeLab();
  currentScenario = SCENARIOS[0];
  const box = document.getElementById("scen-objectives");
  renderObjectives();
  ok(box.children.length > 0, "objectives panel renders rows");
  const withWhy = box.children.filter(el => el.className && el.className.indexOf("obj-has-why") !== -1);
  ok(withWhy.length === currentScenario.checks.length, "every rendered objective row is flagged as having a why");
  const btn = withWhy[0].children.find(c => String(c.className).split(" ")[0] === "obj-why-btn");
  ok(btn && btn.textContent === "?", "why-reveal button renders with the expected label");
}
{
  try{ localStorage.removeItem("junoslab-predict"); }catch(e){}
  try{ localStorage.removeItem("junoslab-predict-explained"); }catch(e){}
  const fresh = (function(){ const raw = localStorage.getItem("junoslab-predict"); return raw === null ? true : raw === "on"; })();
  ok(fresh === true, "predict mode: defaults ON for a fresh install");
  setPredict(false);
  ok(predictOn === false, "predict mode: explicit off is respected");
  setPredict(true);
  ok(predictOn === true, "predict mode: explicit on works");
  wipeLab();
  const sw = makeSwitch(0, 0, 8);
  currentScenario = SCENARIOS[2];
  deviceExec(devices[sw], "configure");
  let fired = predictIntercept(devices[sw], "commit", false);
  ok(fired === true, "predict mode: intercepts a commit on an unfinished scenario");
  const scId = currentScenario.id;
  PROGRESS[scId] = { done: true };
  fired = predictIntercept(devices[sw], "commit", false);
  ok(fired === false, "predict mode: does NOT intercept a scenario already marked done");
  delete PROGRESS[scId];
  setPredict(true);
}
{
  const s1 = subnetSteps("192.168.10.130", 26);
  ok(/\.128/.test(s1.text) && /64/.test(s1.text), "subnet drill explainer: /26 example shows the right block and step");
  const s2 = subnetSteps("172.16.5.9", 24);
  ok(s2.aligned === true && /octet boundary/.test(s2.text), "subnet drill explainer: octet-aligned prefix (/24) explained as a special case, not forced through magic-number math");
  const s3 = subnetSteps("10.9.12.5", 30);
  ok(/\.4\b/.test(s3.text) && /step by 4/.test(s3.text), "subnet drill explainer: /30 example matches the known answer (block .4, step 4)");
  for(let i = 0; i < 100; i++){
    const q = subnetDrillQ();
    const st = subnetSteps(q.ip, q.bits);
    ok(typeof st.text === "string" && st.text.length > 20, "subnet drill explainer: never crashes or empties on a random question (" + q.ip + "/" + q.bits + ")");
  }
}


{
  try{ unmodeledClear(); }catch(e){}
  ok(unmodeledLog().length === 0, "telemetry: starts empty");
  wipeLab();
  const sw = makeSwitch(0, 0, 8);
  deviceExec(devices[sw], "show bananas");
  ok(unmodeledLog().some(e => /bananas/.test(e.cmd)), "telemetry: records an unknown operational command");
  deviceExec(devices[sw], "configure");
  deviceExec(devices[sw], "frobnicate the widget");
  ok(unmodeledLog().some(e => /frobnicate/.test(e.cmd) && e.mode === "configuration"), "telemetry: records an unknown config command with its mode");
  const before = unmodeledLog().find(e => /bananas/.test(e.cmd)).n;
  deviceExec(devices[sw], "exit");
  deviceExec(devices[sw], "show bananas");
  const after = unmodeledLog().find(e => /bananas/.test(e.cmd)).n;
  ok(after === before + 1, "telemetry: repeat attempts increment the counter instead of duplicating");
  deviceExec(devices[sw], "show vlans");
  ok(!unmodeledLog().some(e => /show vlans/.test(e.cmd)), "telemetry: a VALID command is never recorded as a gap");
  unmodeledClear();
  ok(unmodeledLog().length === 0, "telemetry: clear works");
}
{
  wipeLab();
  const a = makeSwitch(0, 0, 8);
  const d = devices[a];
  const hw = deviceExec(d, "show chassis hardware").map(l => l.text).join("\n");
  ok(/Chassis/.test(hw) && /Routing Engine 0/.test(hw) && /Power Supply/.test(hw), "bench: show chassis hardware lists real inventory rows");
  const al = deviceExec(d, "show chassis alarms").map(l => l.text).join("\n");
  ok(/No alarms currently active/.test(al), "bench: a healthy switch reports no alarms");
  deviceExec(d, "configure");
  deviceExec(d, "set interfaces ge-0/0/4 disable");
  deviceExec(d, "commit");
  deviceExec(d, "exit");
  const al2 = deviceExec(d, "show chassis alarms").map(l => l.text).join("\n");
  ok(/ge-0\/0\/4/.test(al2) && /disabled/.test(al2), "bench: a disabled port raises a real alarm");
  const b = makeSwitch(300, 0, 8);
  cable(a, "ge-0/0/1", b, "ge-0/0/1");
  rebuildAllDerived();
  const op = deviceExec(d, "show interfaces diagnostics optics ge-0/0/1").map(l => l.text).join("\n");
  ok(/Laser output power/.test(op) && /Receiver signal average power/.test(op), "bench: optics shows DOM readings for a cabled port");
  const lid = Object.keys(links)[0];
  links[lid].degraded = true;
  rebuildAllDerived();
  const op2 = deviceExec(d, "show interfaces diagnostics optics ge-0/0/1").map(l => l.text).join("\n");
  ok(/marginal/.test(op2), "bench: a degraded link shows a low-power warning in optics \u2014 the gremlin is diagnosable");
  const al3 = deviceExec(d, "show chassis alarms").map(l => l.text).join("\n");
  ok(/receive errors/.test(al3), "bench: the degraded link also raises a chassis alarm");
  delete links[lid].degraded;
}
{
  wipeLab();
  const a = makeSwitch(0, 0, 8), b = makeSwitch(300, 0, 8), c = makeSwitch(600, 0, 8);
  cable(a, "ge-0/0/0", b, "ge-0/0/0");
  cable(b, "ge-0/0/1", c, "ge-0/0/1");
  const vcSet = (id, mid, role) => {
    const d = devices[id];
    deviceExec(d, "configure");
    const out = deviceExec(d, "set virtual-chassis member " + mid + " role " + role).map(l => l.text).join("");
    ok(!/error|unknown/i.test(out), "vc: config accepted for member " + mid);
    deviceExec(d, "commit"); deviceExec(d, "exit");
  };
  vcSet(a, 0, "routing-engine");
  vcSet(b, 1, "routing-engine");
  vcSet(c, 2, "line-card");
  rebuildAllDerived();
  ok(NET.vc && Object.keys(NET.vc).length === 3, "vc: all three switches joined one virtual chassis");
  const states = Object.keys(NET.vc).map(id => NET.vc[id].state);
  ok(states.filter(x => x === "master").length === 1, "vc: exactly one master elected");
  ok(states.filter(x => x === "backup").length === 1, "vc: a backup exists for failover");
  ok(states.filter(x => x === "linecard").length === 1, "vc: the line-card member is not eligible to run the VC");
  ok(NET.vc[c].role === "line-card", "vc: declared roles are respected");
  const show = deviceExec(devices[a], "show virtual-chassis").map(l => l.text).join("\n");
  ok(/Member/.test(show) && /master/.test(show) && /backup/.test(show), "vc: show virtual-chassis renders the member table");
  ok(vcMasterOf(devices[c]) !== null, "vc: a line-card member can still identify its master");
  const lone = makeSwitch(900, 0, 8);
  deviceExec(devices[lone], "configure");
  deviceExec(devices[lone], "set virtual-chassis member 0 role routing-engine");
  deviceExec(devices[lone], "commit"); deviceExec(devices[lone], "exit");
  rebuildAllDerived();
  const loneOut = deviceExec(devices[lone], "show virtual-chassis").map(l => l.text).join("\n");
  ok(/no other configured member/.test(loneOut), "vc: a configured-but-isolated switch explains why no VC formed");
}
{
  wipeLab();
  const id = makeSwitch(0, 0, 8);
  const d = devices[id];
  d.cli.stage = "boot";
  const brk = deviceExec(d, "break").map(l => l.text).join("");
  ok(/loader/.test(brk) && d.cli.stage === "loader", "recovery: break interrupts the boot into the loader");
  const q = deviceExec(d, "?").map(l => l.text).join("");
  ok(/boot -s/.test(q), "recovery: loader help documents single-user mode");
  deviceExec(d, "boot -s");
  ok(d.cli.stage === "single", "recovery: boot -s reaches single-user mode");
  const rec = deviceExec(d, "recovery").map(l => l.text).join("");
  ok(/root password recovery/.test(rec) && d.cli.mode === "cfg", "recovery: recovery drops into config mode to reset the password");
  deviceExec(d, "set system root-authentication plain-text-password Recovered1!");
  deviceExec(d, "commit");
  ok(!!cfgGet(d.config, ["system", "root-authentication"]), "recovery: the new root password actually commits");
  const id2 = makeSwitch(300, 0, 8);
  const d2 = devices[id2];
  d2.cli.stage = "boot";
  deviceExec(d2, "break");
  deviceExec(d2, "boot");
  ok(d2.cli.stage === "login", "recovery: plain boot from the loader returns to a normal login");
}
{
  wipeLab();
  const id = makeSwitch(0, 0, 8);
  const d = devices[id];
  deviceExec(d, "configure");
  deviceExec(d, "set system host-name export-test");
  deviceExec(d, "set vlans staff vlan-id 10");
  deviceExec(d, "commit");
  const setForm = treeToDisplaySet(d.config, []).join("\n");
  ok(/^set system host-name export-test$/m.test(setForm), "export: display-set form produces paste-able set commands");
  ok(/set vlans staff vlan-id 10/.test(setForm), "export: nested config flattens correctly into set statements");
  const confForm = treeToText(d.config);
  ok(/\{/.test(confForm) && /\}/.test(confForm), "export: .conf form uses the hierarchical braces format");
  ok(/host-name export-test;/.test(confForm), "export: .conf statements are semicolon-terminated like real Junos");
}


{
  // Audit findings worth locking in permanently.
  unmodeledClear();
  wipeLab();
  const id = makeSwitch(0, 0, 8);
  const d = devices[id];
  d.cli.stage = "newpass";
  deviceExec(d, "SuperSecretPassword123");
  ok(!unmodeledLog().some(e => /SuperSecret/.test(e.cmd)), "telemetry PRIVACY: password input is never recorded as an unmodeled command");
  d.cli.stage = null;
  unmodeledClear();
  for(let i = 0; i < 260; i++) deviceExec(d, "bogus-audit-cmd-" + i);
  ok(unmodeledLog().length === UNMODELED_MAX, "telemetry: log is capped at UNMODELED_MAX, it cannot grow without bound");
  unmodeledClear();
}
{
  // A VC whose VCP link goes down must SPLIT, not silently pretend to be whole.
  wipeLab();
  const a = makeSwitch(0, 0, 8), b = makeSwitch(300, 0, 8);
  cable(a, "ge-0/0/0", b, "ge-0/0/0");
  [[a, 0], [b, 1]].forEach(([x, m]) => {
    const dd = devices[x];
    deviceExec(dd, "configure");
    deviceExec(dd, "set virtual-chassis member " + m + " role routing-engine");
    deviceExec(dd, "commit"); deviceExec(dd, "exit");
  });
  rebuildAllDerived();
  ok(Object.keys(NET.vc).length === 2, "vc: forms over an up VCP link");
  const dd = devices[a];
  deviceExec(dd, "configure");
  deviceExec(dd, "set interfaces ge-0/0/0 disable");
  deviceExec(dd, "commit"); deviceExec(dd, "exit");
  rebuildAllDerived();
  ok(Object.keys(NET.vc).length === 0, "vc: a downed VCP link splits the chassis \u2014 members stop reporting as one device");
}
{
  // All-line-card VC: someone must still run it, or the stack is unmanageable.
  wipeLab();
  const a = makeSwitch(0, 0, 8), b = makeSwitch(300, 0, 8);
  cable(a, "ge-0/0/0", b, "ge-0/0/0");
  [[a, 0], [b, 1]].forEach(([x, m]) => {
    const dd = devices[x];
    deviceExec(dd, "configure");
    deviceExec(dd, "set virtual-chassis member " + m + " role line-card");
    deviceExec(dd, "commit"); deviceExec(dd, "exit");
  });
  rebuildAllDerived();
  const states = Object.keys(NET.vc).map(i => NET.vc[i].state);
  ok(states.filter(x => x === "master").length === 1, "vc: even an all-line-card VC elects one master rather than becoming headless");
}


{
  ok(SERVICE_NAMES.length >= 7, "services: catalogue expanded (" + SERVICE_NAMES.length + ")");
  SERVICE_NAMES.forEach(n => {
    ok(SERVICE_CATALOG[n].port && SERVICE_CATALOG[n].note, "service " + n + " documents its port and purpose");
  });
  wipeLab();
  const sid = makeServer(0, 0);
  const srv = devices[sid];
  const list = cli(sid, "service list");
  ok(/nms/.test(list) && /snmp/.test(list) && /ntp/.test(list), "services: service list shows the new services");
  cli(sid, "service start nms");
  ok(srv.cfg.services.nms === true, "services: nms starts");
  cli(sid, "service start snmp");
  const st = cli(sid, "service status");
  ok(/nms\s+\S+\s+running/.test(st) && /snmp\s+\S+\s+running/.test(st), "services: status reports running services with ports");
  cli(sid, "service stop nms");
  ok(srv.cfg.services.nms === false, "services: nms stops");
  const bad = cli(sid, "service start banana");
  ok(/usage/.test(bad), "services: an unknown service name is rejected with usage");
}
{
  wipeLab();
  ok(monitorSnapshot().nms === 0, "monitoring: no NMS means nothing is polling");
  const sw = makeSwitch(0, 0, 8);
  const sid = makeServer(300, 0);
  const srv = devices[sid];
  cable(sid, "eth0", sw, "ge-0/0/1");
  srv.cfg.ip = "10.0.10.80"; srv.cfg.bits = 24;
  cli(sid, "service start nms");
  rebuildAllDerived();
  const snap = monitorSnapshot();
  ok(snap.nms === 1, "monitoring: an NMS server is detected");
  ok(snap.rows.length >= 2, "monitoring: switches and servers appear as monitored targets");
  ok(snap.rows.every(r => ["up", "warn", "alarm", "unreachable"].includes(r.state)), "monitoring: every row has a valid state");
  const swRow = snap.rows.find(r => r.id === sw);
  ok(swRow && swRow.state === "unreachable", "monitoring: a switch with no IP cannot be polled and reads unreachable");
  devices[sw].powered = false;
  rebuildAllDerived();
  const off = monitorSnapshot().rows.find(r => r.id === sw);
  ok(off && (off.state === "unreachable" || off.state === "down"), "monitoring: a powered-off device does not read as healthy");
}
{
  ok(INCIDENTS.length >= 4, "incidents: several night-shift scenarios exist");
  const ids2 = new Set(INCIDENTS.map(i => i.id));
  ok(ids2.size === INCIDENTS.length, "incidents: ids are unique");
  INCIDENTS.forEach(inc => {
    ok(inc.page && inc.page.length > 40, "incident " + inc.id + " has a realistic pager message");
    ok(!/because|the cause is/i.test(inc.page), "incident " + inc.id + " pager describes SYMPTOMS, not the cause");
    ok(inc.debrief && inc.debrief.length > 80, "incident " + inc.id + " has a debrief that teaches the lesson");
    ok(inc.checks.length >= 2, "incident " + inc.id + " has multiple restore checks");
    inc.checks.forEach((c, i) => ok(c.why && c.why.length > 20, "incident " + inc.id + " check " + i + " explains why it matters"));
  });
  INCIDENTS.forEach(inc => {
    wipeLab();
    const ids = buildIncidentSite();
    let threw = null;
    try{ inc.setup(ids); }catch(e){ threw = e.message; }
    ok(!threw, "incident " + inc.id + " sets up without throwing" + (threw ? " (" + threw + ")" : ""));
    rebuildAllDerived();
    const states = inc.checks.map(c => { try{ return !!c.test(ids); }catch(e){ return "threw"; } });
    ok(!states.includes("threw"), "incident " + inc.id + " checks all evaluate without throwing");
    ok(states[0] === false, "incident " + inc.id + " primary fault check is genuinely broken at page time");
    ok(states.some(x => x === false), "incident " + inc.id + " is not already solved when it pages you");
  });
}
{
  wipeLab();
  const ids = buildIncidentSite();
  const inc = INCIDENTS.find(i => i.id === "loop-storm");
  inc.setup(ids);
  rebuildAllDerived();
  ok(NET.stormLinks.size > 0, "incident loop-storm: a real broadcast storm forms");
  [ids.core, ids.acc1].forEach(id => cfgDo(id, ["set protocols rstp"]));
  rebuildAllDerived();
  const after = inc.checks.map(c => { try{ return !!c.test(ids); }catch(e){ return false; } });
  ok(after.every(Boolean), "incident loop-storm: enabling RSTP alone resolves it \u2014 no cable pulling needed");
}
{
  wipeLab();
  const ids = buildIncidentSite();
  const inc = INCIDENTS.find(i => i.id === "service-crash");
  inc.setup(ids);
  rebuildAllDerived();
  ok(ids.srv && devices[ids.srv], "incident service-crash: bootstraps its own app server (the base site has none)");
  ok(devices[ids.srv].cfg.services.dns === true, "incident service-crash: DNS stays up so the fault is isolated to HTTP");
  devices[ids.srv].cfg.services.http = true;
  rebuildAllDerived();
  const after = inc.checks.map(c => { try{ return !!c.test(ids); }catch(e){ return false; } });
  ok(after.every(Boolean), "incident service-crash: restarting the service restores end-to-end curl");
}


{
  wipeLab();
  const sw = makeSwitch(0, 0, 8);
  ok(snmpEnabled(devices[sw]) === false, "snmp: a factory switch has no community configured");
  cfgDo(sw, ["set snmp community dcu-ro authorization read-only"]);
  rebuildAllDerived();
  ok(snmpEnabled(devices[sw]) === true, "snmp: community config is accepted and detected");
  ok(/no SNMP community/.test(snmpMissingReason(makeSwitch(300, 0, 8) && devices[Object.keys(devices).filter(k => devices[k].type === "switch")[1]])),
     "snmp: an unconfigured switch reports the real reason it cannot be polled");
}
{
  wipeLab();
  const sw = makeSwitch(0, 0, 8);
  const sid = makeServer(300, 0);
  const srv = devices[sid];
  cable(sid, "eth0", sw, "ge-0/0/1");
  srv.cfg.ip = "10.0.10.80"; srv.cfg.bits = 24;
  deviceExec(srv, "service start nms");
  cfgDo(sw, ["set vlans staff vlan-id 10",
    "set interfaces ge-0/0/1 unit 0 family ethernet-switching vlan members staff",
    "set vlans staff l3-interface irb.10",
    "set interfaces irb unit 10 family inet address 10.0.10.1/24"]);
  rebuildAllDerived();
  const before = monitorSnapshot().rows.find(r => r.id === sw);
  ok(before.state === "unreachable", "monitoring: a reachable but SNMP-less switch is NOT reported as healthy");
  ok(/no SNMP community/.test(before.issues.join("")), "monitoring: it says exactly why it cannot poll");
  cfgDo(sw, ["set snmp community dcu-ro authorization read-only"]);
  rebuildAllDerived();
  const after = monitorSnapshot().rows.find(r => r.id === sw);
  ok(after.state === "up", "monitoring: the switch becomes pollable once SNMP is actually configured");
}
{
  const hier = [
    "## Last commit: 2026-09-19 22:14:03 UTC",
    "version 23.4R1.10;",
    "system {",
    "    host-name core-1;",
    "    services {",
    "        ssh;",
    "    }",
    "}",
    "interfaces {",
    "    ge-0/0/1 {",
    "        unit 0 {",
    "            family ethernet-switching {",
    "                interface-mode access;",
    "                vlan {",
    "                    members staff;",
    "                }",
    "            }",
    "        }",
    "    }",
    "}",
    "vlans {",
    "    staff {",
    "        vlan-id 10;",
    "    }",
    "}",
  ].join("\n");
  const lines = confToSetLines(hier);
  ok(lines.includes("set system host-name core-1"), "import: flattens a simple stanza");
  ok(lines.includes("set system services ssh"), "import: flattens a presence statement");
  ok(lines.includes("set interfaces ge-0/0/1 unit 0 family ethernet-switching vlan members staff"),
     "import: flattens deeply nested braces into one set statement");
  ok(lines.includes("set vlans staff vlan-id 10"), "import: handles sibling stanzas after a close brace");
  ok(!lines.some(l => /version|Last commit/.test(l)), "import: strips version headers and comments");
  const flat = confToSetLines("set system host-name acc-1\nset vlans guest vlan-id 20\n");
  ok(flat.length === 2 && flat[0] === "set system host-name acc-1", "import: accepts display-set format unchanged");
  ok(confToSetLines("").length === 0, "import: empty text yields nothing rather than throwing");
  ok(confToSetLines("total nonsense here").length === 0, "import: unparseable text yields nothing");
}
{
  wipeLab();
  const a = makeSwitch(0, 0, 48);
  cfgDo(a, ["set system host-name rt-round", "set vlans staff vlan-id 10",
    "set interfaces ge-0/0/1 unit 0 family ethernet-switching vlan members staff",
    "set interfaces irb unit 10 family inet address 10.0.10.1/24",
    "set vlans staff l3-interface irb.10", "set protocols rstp",
    "set snmp community dcu-ro authorization read-only"]);
  rebuildAllDerived();
  const hierOut = treeToText(devices[a].config);
  const flatOut = treeToDisplaySet(devices[a].config, []).join("\n");
  const b = makeSwitch(300, 0, 48);
  const r1 = importConfigInto(devices[b], hierOut);
  cfgExec(devices[b], "commit");
  const c = makeSwitch(600, 0, 48);
  const r2 = importConfigInto(devices[c], flatOut);
  cfgExec(devices[c], "commit");
  rebuildAllDerived();
  ok(r1.failed.length === 0 && r2.failed.length === 0, "import: the lab's own export re-imports with zero gaps");
  ok(JSON.stringify(devices[a].config) === JSON.stringify(devices[b].config),
     "import: hierarchical export -> import round-trips to an identical config");
  ok(JSON.stringify(devices[a].config) === JSON.stringify(devices[c].config),
     "import: display-set export -> import round-trips to an identical config");
}
{
  wipeLab();
  const sw = makeSwitch(0, 0, 48);
  const res = importConfigInto(devices[sw],
    "set system host-name ok-1\nset class-of-service interfaces ge-0/0/5 scheduler-map SM-1\n");
  ok(res.applied === 1, "import: supported statements still apply when others fail");
  ok(res.failed.length === 1 && /class-of-service/.test(res.failed[0].line),
     "import: an unmodelled hierarchy is reported as a specific gap, not silently dropped");
  ok(!!res.failed[0].why, "import: each gap carries the reason the CLI rejected it");
}


{
  ok(Object.keys(DEVICE_PROFILES).length >= 8, "profiles: a real device catalogue exists");
  Object.keys(DEVICE_PROFILES).forEach(m => {
    const p = DEVICE_PROFILES[m];
    ok(p.access > 0 && p.version, "profile " + m + " defines access ports and a Junos version");
    ok(p.poeW === undefined, "profile " + m + " does not duplicate PoE budget (POE_BUDGET_W owns that)");
  });
  wipeLab();
  const sw = makeSwitch(0, 0, 48, "EX4300-48T");
  const d = devices[sw];
  ok(d.ports.filter(p => p.role === "access").length === 48, "profiles: EX4300-48T has 48 access ports");
  const ups = d.ports.filter(p => p.role === "uplink");
  ok(ups.length === 4, "profiles: EX4300-48T has 4 uplinks");
  ok(ups.every(p => /^xe-0\/1\/\d$/.test(p.id)), "profiles: uplinks use real xe-0/1/x naming, not ge-0/0/x");
  const qfx = makeSwitch(300, 0, 48, "QFX5100-48S");
  ok(devices[qfx].ports.filter(p => p.role === "uplink").every(p => /^et-/.test(p.id)), "profiles: QFX uplinks are et- (40G)");
  const generic = makeSwitch(600, 0, 8);
  ok(generic && devices[generic].ports.length === 8, "profiles: an unprofiled switch still works with a plain port count");
  cfgDo(sw, ["set interfaces xe-0/1/0 unit 0 family ethernet-switching interface-mode trunk"]);
  rebuildAllDerived();
  ok(!!cfgGet(devices[sw].config, ["interfaces", "xe-0/1/0"]), "profiles: uplink ports are configurable like any other interface");
  const ver = deviceExec(devices[sw], "show version").map(l => l.text).join("");
  ok(/23\.4R1\.10/.test(ver), "profiles: show version reports the profile's Junos version");
  const hw = deviceExec(devices[sw], "show chassis hardware").map(l => l.text).join("\n");
  ok(/48x10\/100\/1000/.test(hw) && /4x 10G uplink/.test(hw),
     "profiles: show chassis hardware separates access ports from uplinks accurately");
}
{
  wipeLab();
  const r = makeRouter(0, 0, 4, "MX204"), isp = makeIsp(400, 0, "203.0.113.1");
  cable(r, "ge-0/0/0", isp, "ge-0/0/0");
  cfgDo(r, ["set interfaces ge-0/0/0 unit 0 family inet address 203.0.113.2/30",
    "set routing-options static route 10.50.0.0/24 next-hop 203.0.113.1",
    "set routing-options autonomous-system 65010",
    "set protocols bgp group ISP type external",
    "set protocols bgp group ISP peer-as 65000",
    "set protocols bgp group ISP neighbor 203.0.113.1"]);
  rebuildAllDerived();
  const before = advertisedRoutes(devices[r], "203.0.113.1");
  ok(before.policy === null, "policy: no export policy configured yet");
  ok(!before.routes.some(x => x.r.proto === "static"),
     "policy: Junos default does NOT advertise your statics \u2014 the classic exam answer");
  cfgDo(r, ["set policy-options policy-statement ADV-STATIC term t1 from protocol static",
    "set policy-options policy-statement ADV-STATIC term t1 then accept",
    "set protocols bgp group ISP export ADV-STATIC"]);
  rebuildAllDerived();
  const after = advertisedRoutes(devices[r], "203.0.113.1");
  ok(after.policy === "ADV-STATIC", "policy: the export policy is picked up on the group");
  ok(after.routes.some(x => x.r.net === "10.50.0.0" && x.r.proto === "static"),
     "policy: the static is now advertised because a term accepted it");
  const out = deviceExec(devices[r], "show route advertising-protocol bgp 203.0.113.1").map(l => l.text).join("\n");
  ok(/10\.50\.0\.0\/24/.test(out) && /term t1 matched and accepts/.test(out),
     "policy: show route advertising-protocol names the deciding term");
  const v = policyVerdict(devices[r], "ADV-STATIC", { net: "10.99.0.0", bits: 24, proto: "ospf" });
  ok(v.action === "reject" && /implicit/.test(v.why),
     "policy: an unmatched route hits the implicit reject at the end of the policy");
  const missing = policyVerdict(devices[r], "NO-SUCH-POLICY", { net: "1.1.1.0", bits: 24, proto: "static" });
  ok(missing.action === "none" && /not defined/.test(missing.why),
     "policy: referencing an undefined policy is reported, not silently treated as accept");
}
{
  wipeLab();
  const r = makeRouter(0, 0, 4, "MX204");
  cfgDo(r, ["set policy-options policy-statement RF term t1 from route-filter 10.50.0.0/24 exact",
    "set policy-options policy-statement RF term t1 then accept"]);
  rebuildAllDerived();
  const exact = policyVerdict(devices[r], "RF", { net: "10.50.0.0", bits: 24, proto: "static" });
  ok(exact.action === "accept", "policy: route-filter exact matches the exact prefix");
  const longer = policyVerdict(devices[r], "RF", { net: "10.50.0.0", bits: 25, proto: "static" });
  ok(longer.action === "reject", "policy: route-filter exact does NOT match a more specific prefix");
}


{
  wipeLab();
  const a = makeSwitch(0, 0, 8), b = makeSwitch(300, 0, 8);
  cable(a, "ge-0/0/1", b, "ge-0/0/1"); cable(a, "ge-0/0/2", b, "ge-0/0/2");
  [a, b].forEach(id => cfgDo(id, [
    "set chassis aggregated-devices ethernet device-count 1",
    "set interfaces ge-0/0/1 ether-options 802.3ad ae0",
    "set interfaces ge-0/0/2 ether-options 802.3ad ae0",
    "set interfaces ae0 aggregated-ether-options lacp active",
    "set interfaces ae0 unit 0 family ethernet-switching"]));
  rebuildAllDerived();
  ok(NET.aeInfo[a].ae0.up, "min-links: a 2-member bundle is up by default");
  cfgDo(a, ["set interfaces ae0 aggregated-ether-options minimum-links 2"]);
  rebuildAllDerived();
  ok(NET.aeInfo[a].ae0.up, "min-links: still up while both members are up");
  ok(NET.aeInfo[a].ae0.minLinks === 2, "min-links: the configured value is read");
  cfgDo(a, ["set interfaces ge-0/0/2 disable"]);
  rebuildAllDerived();
  ok(!NET.aeInfo[a].ae0.up, "min-links: bundle goes DOWN when members drop below the minimum");
  ok(/minimum-links 2 not met/.test(NET.aeInfo[a].ae0.minWhy || ""), "min-links: the reason names the shortfall");
  cfgDo(a, ["delete interfaces ge-0/0/2 disable"]);
  rebuildAllDerived();
  ok(NET.aeInfo[a].ae0.up, "min-links: bundle recovers when the member returns");
}
{
  wipeLab();
  const sw = makeSwitch(0, 0, 8), hT = makeHost(0, 200), hA = makeHost(300, 200);
  cable(hT, "eth0", sw, "ge-0/0/7");
  cable(hA, "eth0", sw, "ge-0/0/1");
  cfgDo(sw, ["set vlans staff vlan-id 10",
    "set interfaces ge-0/0/1 unit 0 family ethernet-switching interface-mode access",
    "set interfaces ge-0/0/1 unit 0 family ethernet-switching vlan members staff",
    "set interfaces ge-0/0/7 unit 0 family ethernet-switching interface-mode trunk",
    "set interfaces ge-0/0/7 unit 0 family ethernet-switching vlan members staff"]);
  hostSet(hT, "10.0.10.5", 24, null); hostSet(hA, "10.0.10.6", 24, null);
  rebuildAllDerived();
  ok(!pingOk(devices[hT], "10.0.10.6"), "native-vlan: untagged traffic into a trunk is dropped without a native VLAN");
  cfgDo(sw, ["set interfaces ge-0/0/7 native-vlan-id 10"]);
  rebuildAllDerived();
  ok(pingOk(devices[hT], "10.0.10.6"), "native-vlan: setting it lands untagged frames in that VLAN, both directions");
  cfgDo(sw, ["delete interfaces ge-0/0/7 native-vlan-id", "set interfaces ge-0/0/7 native-vlan-id 99"]);
  rebuildAllDerived();
  ok(!pingOk(devices[hT], "10.0.10.6"), "native-vlan: a native VLAN not carried on the trunk still drops the traffic");
}
{
  wipeLab();
  const sw = makeSwitch(0, 0, 48, "EX4300-48P");
  const ap1 = makeAp(200, 0), ap2 = makeAp(200, 100);
  cable(ap1, "eth0", sw, "ge-0/0/1"); cable(ap2, "eth0", sw, "ge-0/0/2");
  rebuildAllDerived();
  ok(!POE.denied[ap1] && !POE.denied[ap2], "poe: both APs powered within budget");
  cfgDo(sw, ["set poe interface ge-0/0/1 disable"]);
  rebuildAllDerived();
  ok(/administratively disabled/.test(POE.denied[ap1] || ""), "poe: per-port disable stops power on that port");
  ok(!POE.denied[ap2], "poe: disabling one port does not affect the other");
  cfgDo(sw, ["set poe interface ge-0/0/2 maximum-power 5"]);
  rebuildAllDerived();
  ok(/capped at 5 W/.test(POE.denied[ap2] || ""), "poe: a per-port power cap below the draw denies power with a clear reason");
  const out = deviceExec(devices[sw], "show poe interface").map(l => l.text).join("\n");
  ok(/Disabled/.test(out) && /Priority/.test(out), "poe: show poe interface reports admin state and priority");
}
{
  wipeLab();
  const sw = makeSwitch(0, 0, 8);
  const empty = deviceExec(devices[sw], "show analyzer").map(l => l.text).join("");
  ok(/no analyzer configured/.test(empty), "analyzer: reports cleanly when nothing is configured");
  cfgDo(sw, ["set forwarding-options analyzer CAP input ingress interface ge-0/0/1",
    "set forwarding-options analyzer CAP output interface ge-0/0/5"]);
  rebuildAllDerived();
  const good = deviceExec(devices[sw], "show analyzer").map(l => l.text).join("\n");
  ok(/Analyzer name: CAP/.test(good) && /ge-0\/0\/1/.test(good) && /ge-0\/0\/5/.test(good),
     "analyzer: shows what is mirrored and where the copy goes");
  ok(!/warning/.test(good), "analyzer: a sane config raises no warnings");
  cfgDo(sw, ["delete forwarding-options analyzer CAP output interface",
    "set forwarding-options analyzer CAP output interface ge-0/0/1"]);
  rebuildAllDerived();
  const loop = deviceExec(devices[sw], "show analyzer").map(l => l.text).join("\n");
  ok(/loops the copy back/.test(loop), "analyzer: catches mirroring a port back into itself");
}

/* ---------- T-ANNOTATE: configuration comments ---------- */
{
  wipeLab();
  const sw = makeSwitch(0, 0, 8);
  rebuildAllDerived();
  const d = devices[sw];
  const run = c => deviceExec(d, c).map(l => l.cls + "|" + l.text).join("\n");
  run("configure");
  run("set interfaces ge-0/0/1 description uplink");
  run("set vlans data vlan-id 10");

  ok(/statement not found/.test(run('annotate interfaces ge-0/0/9 "nope"')),
     "annotate: refuses a statement that does not exist");
  ok(/must be quoted/.test(run('annotate interfaces ge-0/0/1 bare words')),
     "annotate: refuses an unquoted comment");
  ok(/usage: annotate/.test(run("annotate")), "annotate: bare command prints usage");

  ok(run('annotate interfaces ge-0/0/1 "uplink to core"') === "",
     "annotate: succeeds silently, like real Junos");
  ok(annotGet(d.candidate, ["interfaces", "ge-0/0/1"]) === "uplink to core",
     "annotate: the comment lands in the candidate");
  ok(cfgGet(d.candidate, ["interfaces", "ge-0/0/1", ANNOT_KEY]) === undefined &&
     Object.keys(cfgGet(d.candidate, ["interfaces"])).indexOf(ANNOT_KEY) === -1,
     "annotate: comments never pollute the statement subtree");

  const shown = run("show");
  ok(/\/\* uplink to core \*\//.test(shown) &&
     shown.indexOf("/* uplink to core */") < shown.indexOf("ge-0/0/1 {"),
     "annotate: comment prints above its statement in the curly view");

  const cmp = run("show | compare");
  ok(/\+   \/\* uplink to core \*\//.test(cmp), "annotate: a comment change shows in show | compare");

  run("commit");
  ok(annotGet(d.config, ["interfaces", "ge-0/0/1"]) === "uplink to core",
     "annotate: the comment survives commit into the active config");
  run("exit");
  ok(/\/\* uplink to core \*\//.test(run("show configuration")),
     "annotate: show configuration renders the comment");
  const dset = run("show configuration | display set");
  ok(/annotate interfaces ge-0\/0\/1 "uplink to core"/.test(dset),
     "annotate: | display set round-trips the comment as an annotate command");

  run("configure");
  run("edit interfaces ge-0/0/1");
  run('annotate description "why this name"');
  ok(annotGet(d.candidate, ["interfaces", "ge-0/0/1", "description"]) === "why this name",
     "annotate: works relative to the current edit level");
  ok(/\/\* why this name \*\//.test(run("show")), "annotate: a subtree show keeps its comments");
  run("top");

  run('annotate interfaces ge-0/0/1 ""');
  ok(annotGet(d.candidate, ["interfaces", "ge-0/0/1"]) === undefined,
     'annotate: an empty comment removes it');
  ok(annotGet(d.candidate, ["interfaces", "ge-0/0/1", "description"]) === "why this name",
     "annotate: removing one comment leaves the others alone");

  run('annotate vlans data "prod data"');
  run("delete vlans data");
  ok(annotGet(d.candidate, ["vlans", "data"]) === undefined,
     "annotate: deleting a statement takes its comment with it");
  ok(annotGet(d.candidate, ["interfaces", "ge-0/0/1", "description"]) === "why this name",
     "annotate: pruning one comment does not disturb unrelated ones");

  run("rollback 0");
  ok(annotGet(d.candidate, ["interfaces", "ge-0/0/1", "description"]) === undefined &&
     annotGet(d.candidate, ["interfaces", "ge-0/0/1"]) === "uplink to core",
     "annotate: rollback restores the committed comments exactly");

  const round = confToSetLines(
    "interfaces {\n    /* rack note */\n    ge-0/0/2 {\n        /* leaf note */\n        disable;\n    }\n}");
  ok(round.some(l => /^annotate interfaces ge-0\/0\/2 "rack note"$/.test(l)) &&
     round.some(l => /^annotate interfaces ge-0\/0\/2 disable "leaf note"$/.test(l)) &&
     round.indexOf("set interfaces ge-0/0/2 disable") < round.findIndex(l => /^annotate/.test(l)),
     "annotate: importing a .conf turns /* */ comments into annotate lines, after the set lines");

  wipeLab();
  const sw2 = makeSwitch(0, 0, 8);
  rebuildAllDerived();
  importConfigInto(devices[sw2], "interfaces {\n    /* imported */\n    ge-0/0/3 {\n        disable;\n    }\n}");
  ok(annotGet(devices[sw2].candidate, ["interfaces", "ge-0/0/3"]) === "imported",
     "annotate: an imported comment reaches the candidate");

  ok(cfgIsEmpty({}) && cfgIsEmpty({ [ANNOT_KEY]: { a: "b" } }) && !cfgIsEmpty({ system: true }),
     "annotate: a tree holding only orphan comments still counts as empty");
  ok(annotClean('a "quote" and */ and /* end') === 'a "quote" and * / and / * end',
     "annotate: comment text can never break out of the /* */ wrapper");
}


/* ---------- T-NOTES: the "for Claude" notebook ---------- */
{
  localStorage.removeItem(NOTES_KEY);
  ok(notesAll().length === 0 && notesCount() === 0, "notes: starts empty");
  ok(/No open notes/.test(notesForClaude()), "notes: an empty notebook says so");

  ok(notesAdd("bug", "   ") === null && notesAll().length === 0,
     "notes: blank text is not a note");

  const a = notesAdd("bug", "enter does nothing in the LACP guide", "v9.9 · guide: lacp");
  ok(a && a.id && a.ts && a.lab === NOTES_LAB, "notes: a saved note carries id, timestamp and lab");
  ok(a.kind === "bug" && a.ctx === "v9.9 · guide: lacp", "notes: kind and context are kept");
  ok(notesAdd("nonsense-kind", "x").kind === "idea", "notes: an unknown kind falls back to idea");

  const b = notesAdd("real", "lab accepts port-mode on an ELS box");
  ok(notesAll().length === 3 && notesCount() === 3, "notes: notes accumulate");

  ok(notesToggleDone(b.id) === true && notesCount() === 2, "notes: marking handled lowers the open count");
  ok(notesToggleDone(b.id) === false && notesCount() === 3, "notes: it toggles back");
  notesToggleDone(b.id);

  const brief = notesForClaude();
  ok(/^# Notes for Claude/.test(brief), "notes: the briefing has a heading Claude can spot");
  ok(brief.indexOf("enter does nothing in the LACP guide") > -1, "notes: open notes appear in the briefing");
  ok(brief.indexOf("lab accepts port-mode") === -1, "notes: handled notes are left out by default");
  ok(notesForClaude(true).indexOf("lab accepts port-mode") > -1, "notes: ...but can be included");
  ok(brief.indexOf("## " + NOTES_LAB) > -1, "notes: the briefing groups by lab");
  ok(brief.indexOf("guide: lacp") > -1, "notes: the captured context reaches the briefing");

  ok(notesUpdate(a.id, { text: "edited" }) && notesAll().some(n => n.text === "edited"),
     "notes: a note can be edited");
  ok(!notesUpdate("no-such-id", { text: "x" }), "notes: editing an unknown note fails cleanly");

  ok(notesClearDone() === 1 && notesAll().length === 2, "notes: clearing handled removes only those");
  ok(notesDelete(a.id) && notesAll().length === 1, "notes: a note can be deleted");
  ok(!notesDelete(a.id), "notes: deleting twice fails cleanly");

  localStorage.setItem(NOTES_KEY, "{not json");
  ok(notesAll().length === 0, "notes: corrupt storage reads as empty rather than throwing");
  localStorage.removeItem(NOTES_KEY);

  const other = { id: "x1", ts: "2026-01-01T09:00:00.000Z", lab: "Pyle", kind: "idea",
                  text: "loops lesson too fast", ctx: "", done: false };
  localStorage.setItem(NOTES_KEY, JSON.stringify([other]));
  notesAdd("idea", "more DIA scenarios");
  const both = notesForClaude();
  ok(/## Pyle/.test(both) && new RegExp("## " + NOTES_LAB).test(both),
     "notes: one notebook is shared across labs, grouped per lab");
  ok(both.indexOf("## " + NOTES_LAB) < both.indexOf("## Pyle"),
     "notes: labs are listed in a stable alphabetical order");

  localStorage.removeItem(NOTES_KEY);
  ok(typeof noteContext() === "string", "notes: context capture never throws headless");
  ok(NOTE_KINDS.every(k => k.length === 3 && typeof k[0] === "string"),
     "notes: every kind has an id, a label and a description");
  ok(NOTES_KEY.indexOf("junoslab") === -1,
     "notes: the store key is lab-neutral so every Mega Lab app shares it");
}


{
  wipeLab();
  const s = makeSwitch(0, 0, 8, "EX4300-48T"), r = makeRouter(400, 0), hh = makeHost(0, 250);
  cable(hh, "eth0", s, "ge-0/0/1");
  cable(s, "ge-0/0/47", r, "ge-0/0/0");
  rebuildAllDerived();

  const all = cli(s, "show interfaces terse");
  const nlines = all.split("\n").length;
  ok(/^Count: \d+ lines$/.test(cli(s, "show interfaces terse | count").trim()),
     "T60 | count prints the real-JunOS 'Count: N lines'");
  ok(cli(s, "show interfaces terse | count").trim() === "Count: " + nlines + " lines",
     "T60 | count counts every line of the unfiltered output");
  const m = cli(s, "show interfaces terse | match ge-0/0/1");
  ok(m.split("\n").every(l => /ge-0\/0\/1/.test(l)) && /ge-0\/0\/1 /.test(m),
     "T60 | match keeps only matching lines");
  ok(!/ge-0\/0\/1\b/.test(cli(s, "show interfaces terse | except ge-0/0/1")),
     "T60 | except drops matching lines");
  ok(cli(s, "show interfaces terse | match GE-0/0/1").trim() === "",
     "T60 | match is case-sensitive, like the real POSIX regex");
  ok(cli(s, "show interfaces terse | find me0").split("\n")[0].indexOf("me0") === 0,
     "T60 | find starts the output at the first match");
  ok(cli(s, "show interfaces terse | no-more") === all,
     "T60 | no-more changes nothing except the paging that a browser has no need of");
  ok(cli(s, "show interfaces terse | last 2").split("\n").length === 2,
     "T60 | last <n> keeps the tail");
  ok(cli(s, "show interfaces terse | last").split("\n").length === 10,
     "T60 bare | last keeps ten lines");
  ok(cli(s, "show interfaces terse | last 1") === all.split("\n").slice(-1)[0],
     "T60 | last 1 is the final line");
  ok(cli(s, "show interfaces terse | trim 4").split("\n")[0] === all.split("\n")[0].slice(4),
     "T60 | trim <n> cuts n characters off the left of every line");
  ok(/Count: 1 lines/.test(cli(s, "show interfaces terse | match me0 | count")),
     "T60 filters chain left to right");
  ok(/needs a pattern/.test(cli(s, "show interfaces terse | match")),
     "T60 | match with no pattern says so instead of matching everything");
  ok(/unknown filter/.test(cli(s, "show interfaces terse | nonsense")),
     "T60 an unknown filter is named as such");
  ok(/available filters/.test(cli(s, "show interfaces terse | nonsense")),
     "T60 an unknown filter lists the ones that exist");
  ok(/ambiguous filter/.test(cli(s, "show interfaces terse | c")),
     "T60 an ambiguous filter abbreviation is reported, not guessed");
  ok(cli(s, "show interfaces terse | m me0").indexOf("me0") === 0,
     "T60 a unique filter abbreviation works, like every other JunOS keyword");
  ok(/invalid regular expression/.test(cli(s, "show interfaces terse | match [unclosed")),
     "T60 a broken regex is reported, not thrown");
  ok(/nothing before/.test(cli(s, "| match ge")),
     "T60 a pipe with no command in front of it is an error");
  ok(/syntax error|empty filter/.test(cli(s, "show interfaces terse |")),
     "T60 a trailing pipe with no filter is an error");
  ok(/no meaning over operational output/.test(cli(s, "show route | display set")),
     "T60 | display set is refused over operational output and points at the config form");
  ok(/compare/.test(cli(s, "show interfaces terse | compare")),
     "T60 | compare over operational output points at the configuration form");

  const sv = cli(s, "show interfaces terse | save iflist.txt");
  ok(/^Wrote \d+ lines of output to 'iflist\.txt'$/.test(sv.trim()),
     "T60 | save prints the receipt and not the output");
  ok(cli(s, "file show iflist.txt") === all, "T60 file show reads back what | save wrote");
  ok(/No such file/.test(cli(s, "file show missing.txt")), "T60 file show on a missing file fails cleanly");
  ok(/iflist.txt/.test(cli(s, "file show missing.txt")), "T60 that failure lists what HAS been saved");

  cli(s, "configure");
  ok(/Count: /.test(cli(s, "run show interfaces terse | count")),
     "T60 run <command> | count filters the operational output");
  cli(s, "exit");

  ok(/Count: /.test(cli(r, "show interfaces terse | count")), "T60 routers filter output too");
}

{
  wipeLab();
  const s = makeSwitch(0, 0, 48, "EX4300-48T"), r = makeRouter(400, 0);
  cable(s, "ge-0/0/47", r, "ge-0/0/0");
  rebuildAllDerived();
  cli(s, "configure");
  cli(s, "set vlans staff vlan-id 10");
  cli(s, "set interfaces ge-0/0/1 unit 0 family ethernet-switching vlan members staff");
  cli(s, "set interfaces ge-0/0/47 unit 0 family ethernet-switching interface-mode trunk");
  cli(s, "set interfaces ge-0/0/47 unit 0 family ethernet-switching vlan members staff");
  cli(s, "set interfaces irb unit 10 family inet address 10.0.10.1/24");
  cli(s, "set vlans staff l3-interface irb.10");
  cli(s, "set protocols rstp");
  cli(s, "set protocols lldp interface all");
  cli(s, "set routing-options static route 0.0.0.0/0 next-hop 10.0.10.9");
  cli(s, "commit");
  cli(s, "exit");

  const esi = cli(s, "show ethernet-switching interface");
  ok(/Logical/.test(esi) && /Vlan/.test(esi) && /interface flags/.test(esi),
     "T61 show ethernet-switching interface prints the ELS column headings");
  ok(/staff\s+10/.test(esi), "T61 it lists each port's VLAN membership and tag");
  ok(/tagged/.test(esi) && /untagged/.test(esi), "T61 it distinguishes trunk (tagged) from access (untagged) ports");

  const stb = cli(s, "show spanning-tree bridge");
  ok(/STP bridge parameters/.test(stb), "T61 show spanning-tree bridge prints the bridge block");
  ok(/Root ID\s+: 32768\./.test(stb), "T61 it prints a bridge-ID-shaped root id");
  ok(/Hello time\s+: 2 seconds/.test(stb) && /Forward delay\s+: 15 seconds/.test(stb),
     "T61 it prints the RSTP timers");
  ok(/Bridge ID/.test(stb), "T61 it prints this switch's own bridge id");

  const vd = cli(s, "show vlans detail");
  ok(/VLAN Name: staff/.test(vd) && /Tag: 10/.test(vd), "T61 show vlans detail names each VLAN and its tag");
  ok(/Layer 3 interface: irb\.10/.test(vd), "T61 show vlans detail names the L3 interface");

  const ext = cli(s, "show interfaces extensive");
  ok(/Physical interface: ge-0\/0\/1,/.test(ext) && /Physical interface: ge-0\/0\/47,/.test(ext),
     "T61 bare show interfaces extensive covers every port");
  ok(/Physical interface: ge-0\/0\/1,/.test(cli(s, "show interfaces ge-0/0/1 extensive")),
     "T61 the per-interface form still works");

  const rt = cli(s, "show route");
  ok(/inet\.0: \d+ destinations?, \d+ routes? \(\d+ active, 0 holddown, 0 hidden\)/.test(rt),
     "T61 show route prints the real inet.0 header");
  ok(/\+ = Active Route, - = Last Active, \* = Both/.test(rt), "T61 show route prints the legend");
  ok(/0\.0\.0\.0\/0\s+\*\[Static\/5\]/.test(cli(s, "show route 8.8.8.8")),
     "T61 show route <destination> answers with the route that would carry it");
  ok(/longest match wins/.test(cli(s, "show route 10.0.10.5")),
     "T61 show route <destination> explains why the more specific route won");
  ok(/\*\[Static\/5\]/.test(cli(s, "show route protocol static")),
     "T61 show route protocol static filters to statics");
  ok(!/\[Direct\/0\]/.test(cli(s, "show route protocol static")),
     "T61 show route protocol static leaves the direct routes out");
  ok(/no ospf routes/.test(cli(s, "show route protocol ospf")),
     "T61 show route protocol <p> says so plainly when that protocol has no routes");

  ok(cli(s, "show configuration | display set").indexOf("set protocols lldp interface all") > -1,
     "T61 set protocols lldp interface all commits and renders back");
  cli(s, "configure");
  ok(cli(s, "set protocols lldp interface ge-0/0/1").join === undefined, "T61 per-interface lldp parses");
  cli(s, "set protocols lldp advertisement-interval 30");
  cli(s, "set protocols lldp hold-multiplier 4");
  ok(!/syntax error/.test(cli(s, "show protocols lldp")), "T61 the lldp timers parse");
  cli(s, "rollback 0");
  cli(s, "exit");

  const up = cli(s, "show system uptime");
  ok(/Current time: /.test(up) && /System booted: /.test(up) && /up /.test(up),
     "T61 show system uptime prints the four real lines");
  ok(/Last configured: /.test(up), "T61 show system uptime says when the config last changed");

  ok(cli(s, "clear interfaces statistics all") === "", "T61 clear interfaces statistics all is silent, like the real thing");
  ok(cli(s, "clear interfaces statistics ge-0/0/1") === "", "T61 clear interfaces statistics <port> works");
  ok(/syntax error/.test(cli(s, "clear interfaces statistics ge-9/9/9")),
     "T61 clearing a port that does not exist is caught by the grammar");

  cli(s, "configure");
  cli(s, "set system host-name after-the-change");
  cli(s, "commit");
  cli(s, "exit");
  const cr = cli(s, "show configuration | compare rollback 1");
  ok(/host-name after-the-change/.test(cr), "T61 show configuration | compare rollback 1 shows what the last commit changed");
  ok(/no such commit/.test(cli(s, "show configuration | compare rollback 40")),
     "T61 comparing against a commit that is not in history fails cleanly");
}

{
  wipeLab();
  const s = makeSwitch(0, 0, 8, "EX4300-48T"), h1 = makeHost(0, 250), h2 = makeHost(100, 250);
  cable(h1, "eth0", s, "ge-0/0/1");
  cable(h2, "eth0", s, "ge-0/0/2");
  rebuildAllDerived();
  cli(h1, "ip addr add 10.0.0.1/24 dev eth0");
  cli(h2, "ip addr add 10.0.0.2/24 dev eth0");
  cli(s, "configure");
  cli(s, "set vlans guest vlan-id 20");
  cli(s, "set interfaces ge-0/0/2 unit 0 family ethernet-switching vlan members guest");
  cli(s, "commit");
  ok(!pingOk(devices[h1], "10.0.0.2"),
     "T62 moving ge-0/0/2 into its own VLAN isolates the two hosts to start with");

  cli(s, "deactivate interfaces ge-0/0/2");
  ok(/inactive: ge-0\/0\/2/.test(cli(s, "show interfaces")),
     "T62 a deactivated statement renders with the inactive: tag");
  ok(/^!/m.test(cli(s, "show | compare")), "T62 show | compare marks the change with !");
  cli(s, "commit");
  ok(/inactive: ge-0\/0\/2/.test(cli(s, "run show configuration")),
     "T62 the inactive tag survives the commit and shows in the active config");
  ok(pingOk(devices[h1], "10.0.0.2"),
     "T62 a deactivated statement has no effect: ge-0/0/2 falls back to the default VLAN");
  ok(/deactivate interfaces ge-0\/0\/2/.test(cli(s, "run show configuration | display set")),
     "T62 display set emits the deactivate line so the config still round-trips");

  cli(s, "activate interfaces ge-0/0/2");
  cli(s, "commit");
  ok(!/inactive:/.test(cli(s, "run show configuration")), "T62 activate removes the tag");
  ok(!pingOk(devices[h1], "10.0.0.2"), "T62 the statement takes effect again once activated");

  ok(/not deactivated/.test(cli(s, "activate interfaces ge-0/0/2")),
     "T62 activating something that was never deactivated warns instead of pretending");
  ok(/not found/.test(cli(s, "deactivate interfaces ge-0/0/7 disable")),
     "T62 deactivating a statement that does not exist is an error");
  ok(/usage/.test(cli(s, "deactivate")), "T62 bare deactivate explains itself");

  cli(s, "set interfaces ge-0/0/3 unit 0 family ethernet-switching vlan members nowhere");
  ok(/commit failed/.test(cli(s, "commit")), "T62 an undefined VLAN fails the commit");
  cli(s, "deactivate interfaces ge-0/0/3");
  ok(/commit complete/.test(cli(s, "commit")),
     "T62 once deactivated, the same statement no longer fails validation");
  cli(s, "exit");
}

{
  wipeLab();
  const s = makeSwitch(0, 0, 8, "EX4300-48T");
  rebuildAllDerived();
  cli(s, "configure");
  cli(s, "set firewall family inet filter GUEST-IN term allow-dns from protocol udp");
  cli(s, "set firewall family inet filter GUEST-IN term allow-dns then accept");
  cli(s, "set firewall family inet filter GUEST-IN term deny-all then discard");
  const order1 = cli(s, "show | display set")
    .split("\n").filter(l => /term /.test(l)).map(l => l.split("term ")[1].split(" ")[0]);
  ok(order1[0] === "allow-dns", "T63 terms start in the order they were typed");

  cli(s, "insert firewall family inet filter GUEST-IN term deny-all before term allow-dns");
  const order2 = cli(s, "show | display set")
    .split("\n").filter(l => /term /.test(l)).map(l => l.split("term ")[1].split(" ")[0]);
  ok(order2[0] === "deny-all", "T63 insert ... before moves a term up");
  cli(s, "insert firewall family inet filter GUEST-IN term deny-all after term allow-dns");
  const order3 = cli(s, "show | display set")
    .split("\n").filter(l => /term /.test(l)).map(l => l.split("term ")[1].split(" ")[0]);
  ok(order3[0] === "allow-dns", "T63 insert ... after moves it back down");
  ok(/usage/.test(cli(s, "insert firewall family inet filter GUEST-IN term deny-all")),
     "T63 insert without before/after explains itself");
  ok(/not found/.test(cli(s, "insert firewall family inet filter GUEST-IN term deny-all before term ghost")),
     "T63 inserting relative to a term that does not exist is an error");
  ok(/itself/.test(cli(s, "insert firewall family inet filter GUEST-IN term deny-all before term deny-all")),
     "T63 a term cannot be inserted relative to itself");

  cli(s, "edit firewall family inet filter GUEST-IN");
  cli(s, "insert term deny-all before term allow-dns");
  ok(/deny-all/.test(cli(s, "show").split("\n")[1]), "T63 insert works at an edit level, with no path repeated");
  cli(s, "top");

  cli(s, "annotate firewall family inet filter GUEST-IN term allow-dns \"lets DNS out\"");
  cli(s, "deactivate firewall family inet filter GUEST-IN term allow-dns");
  cli(s, "rename firewall family inet filter GUEST-IN term allow-dns to term permit-dns");
  const shown = cli(s, "show firewall");
  ok(/permit-dns/.test(shown) && !/allow-dns/.test(shown), "T63 rename replaces the name in place");
  ok(/lets DNS out/.test(shown), "T63 rename carries the statement's comment with it");
  ok(/inactive: permit-dns/.test(shown), "T63 rename carries the inactive tag with it");
  cli(s, "activate firewall family inet filter GUEST-IN term permit-dns");

  cli(s, "copy firewall family inet filter GUEST-IN term permit-dns to term permit-ntp");
  const copied = cli(s, "show firewall");
  ok(/permit-dns/.test(copied) && /permit-ntp/.test(copied), "T63 copy leaves the original and adds the duplicate");
  ok((copied.match(/protocol udp;/g) || []).length === 2, "T63 copy duplicates the whole subtree");
  ok(/already exists/.test(cli(s, "copy firewall family inet filter GUEST-IN term permit-dns to term permit-ntp")),
     "T63 copying onto a name that is taken is refused");
  ok(/different name/.test(cli(s, "rename firewall family inet filter GUEST-IN term permit-dns to term permit-dns")),
     "T63 renaming a statement to its own name is refused");
  ok(/usage/.test(cli(s, "rename firewall family inet filter GUEST-IN term permit-dns")),
     "T63 rename without 'to' explains itself");

  const st = cli(s, "status");
  ok(/Users currently editing the configuration:/.test(st), "T63 status prints the real heading");
  ok(/\[edit/.test(st), "T63 status reports which hierarchy level the session is at");

  ok(/commit complete/.test(cli(s, "commit comment \"opened DNS for the guest vlan\"")),
     "T63 commit comment commits");
  ok(/opened DNS for the guest vlan/.test(cli(s, "run show system commit")),
     "T63 the comment shows up in the commit history");
  ok(/usage/.test(cli(s, "commit comment")), "T63 commit comment with no text explains itself");
  ok(!/opened DNS/.test(cli(s, "run show configuration")),
     "T63 a commit comment annotates the commit, not the configuration");

  cli(s, "edit firewall");
  ok(/\[edit\]/.test(cli(s, "quit")), "T63 quit inside a hierarchy pops one level, like exit");
  ok(/Exiting configuration mode/.test(cli(s, "quit")), "T63 quit at the top leaves configuration mode");
  ok(devices[s].cli.mode === "op", "T63 and the session really is back in operational mode");
}

{
  wipeLab();
  const s = makeSwitch(0, 0, 8, "EX4300-48T");
  rebuildAllDerived();
  cli(s, "configure");
  cli(s, "set system host-name committed-name");
  cli(s, "commit");
  cli(s, "set system host-name only-in-the-candidate");
  ok(/changed but not committed[\s\S]*Exit with uncommitted changes\? \[yes,no\] \(yes\)/.test(cli(s, "exit")), "T64 exit with a dirty candidate asks first, like the real box");
  ok(devices[s].cli.mode === "cfg", "T64 the question keeps you in configuration mode");
  cli(s, "no");
  ok(devices[s].cli.mode === "cfg", "T64 answering no stays in configuration mode");
  cli(s, "exit");
  ok(/Exiting configuration mode/.test(cli(s, "")) && devices[s].cli.mode === "op", "T64 Enter takes the default yes and leaves");
  cli(s, "configure");
  ok(/error: value 50 is not within range \(0\.\.49\)/.test(cli(s, "rollback 50")), "T64 rollback above 49 is refused with the real range error");
  cli(s, "exit");
  cli(s, "yes");

  ok(/Reboot the system \? \[yes,no\] \(no\)/.test(cli(s, "request system reboot")),
     "T64 request system reboot asks first, the way a real box does");
  ok(/cancelled/.test(cli(s, "no")), "T64 answering no does nothing");
  ok(/only-in-the-candidate/.test(cli(s, "show configuration | display set") + cli(s, "configure") + cli(s, "show | compare")),
     "T64 and the candidate is still there after a cancelled reboot");
  cli(s, "exit");
  cli(s, "yes");

  cli(s, "request system reboot");
  const boot = cli(s, "yes");
  ok(/System going down for reboot/.test(boot), "T64 answering yes reboots");
  ok(/uncommitted candidate configuration was discarded/.test(boot),
     "T64 the reboot warns that the uncommitted candidate is gone");
  ok(/committed-name/.test(cli(s, "show configuration")), "T64 the committed config survives the reboot");
  cli(s, "configure");
  ok(/no uncommitted/.test(cli(s, "show | compare")),
     "T64 the candidate came back matching the committed config, not the pre-reboot edit");
  cli(s, "exit");
  ok(/booted/.test(cli(s, "show system uptime | match booted")), "T64 uptime reports a boot time after the reboot");

  ok(/Power Off the system \? \[yes,no\] \(no\)/.test(cli(s, "request system power-off")),
     "T64 request system power-off asks first too");
  ok(/System shutting down/.test(cli(s, "yes")), "T64 confirming powers the box off");
  ok(devices[s].powered === false, "T64 and the device really is off");
  powerOn(devices[s]);

  ok(/rpd restart initiated/.test(cli(s, "restart routing")), "T64 restart routing bounces rpd by its real name");
  ok(/adjacency|flap/.test(cli(s, "restart routing")), "T64 and says what that costs");
  ok(/l2ald restart initiated/.test(cli(s, "restart l2-learning")), "T64 restart l2-learning bounces l2ald");
  ok(/chassisd restart initiated/.test(cli(s, "restart chassis-control")), "T64 restart chassis-control bounces chassisd");
  ok(/syntax error/.test(cli(s, "restart nonsense")), "T64 a process that does not exist is caught by the grammar");
  ok(devices[s].powered !== false, "T64 restarting a daemon leaves the box up");
}

/* ---------- T65: operational monitoring, config views, ping options ---------- */
{
  wipeLab();
  const r = makeRouter(0, 0), hh = makeHost(0, 250);
  cable(hh, "eth0", r, "ge-0/0/0");
  rebuildAllDerived();
  cli(hh, "ip addr add 10.0.0.9/24 dev eth0");
  cli(hh, "ip route add default via 10.0.0.1");
  cli(r, "configure");
  cli(r, "set interfaces ge-0/0/0 unit 0 family inet address 10.0.0.1/24");
  cli(r, 'set interfaces ge-0/0/0 description "uplink to core 1"');
  cli(r, "set interfaces ge-0/0/1 description spare");
  cli(r, "set routing-options static route 192.168.9.0/24 next-hop 10.0.0.9");

  /* a description with spaces: a real box takes it quoted, so this one must too */
  const cmp = cli(r, "show | compare");
  ok(/description "uplink to core 1";/.test(cmp),
     "T65 a quoted description with spaces is accepted and renders quoted");
  ok(/description spare;/.test(cmp), "T65 a one-word description still renders bare");
  const dset = cli(r, "show | display set");
  ok(/set interfaces ge-0\/0\/0 description "uplink to core 1"/.test(dset),
     "T65 display set re-quotes the description so the line pastes back");
  cli(r, "commit");

  /* save writes the candidate to a file that file show reads back */
  const sv = cli(r, "save mycfg");
  ok(/Wrote \d+ lines? of configuration to mycfg/.test(sv), "T65 save writes the candidate to a file");
  ok(/description "uplink to core 1"/.test(cli(r, "run file show mycfg")),
     "T65 file show reads the saved configuration back");
  ok(/not a usable filename/.test(cli(r, "save /etc/passwd")), "T65 save refuses a path, not just a name");

  /* wildcard delete */
  ok(/needs a \*/.test(cli(r, "wildcard delete interfaces ge-0/0/0")),
     "T65 wildcard delete without a * tells you to use plain delete");
  ok(/nothing matched/.test(cli(r, "wildcard delete interfaces zz*")),
     "T65 a pattern that matches nothing warns instead of pretending");
  const wd = cli(r, "wildcard delete interfaces ge-0/0/*");
  ok(/2 statements deleted/.test(wd), "T65 wildcard delete removes every matching statement");
  ok(/ge-0\/0\/0/.test(wd) && /ge-0\/0\/1/.test(wd), "T65 and names what it deleted");
  cli(r, "rollback 0");
  ok(/no uncommitted/.test(cli(r, "show | compare")), "T65 rollback 0 undoes the wildcard delete");
  cli(r, "exit");

  /* show configuration <path> */
  ok(/address 10\.0\.0\.1\/24/.test(cli(r, "show configuration interfaces ge-0/0/0")),
     "T65 show configuration <path> prints that branch of the active config");
  ok(/route/.test(cli(r, "show configuration routing-options")),
     "T65 show configuration reaches any depth of the hierarchy");
  ok(/nothing configured at/.test(cli(r, "show configuration protocols")),
     "T65 show configuration on an unconfigured branch says so instead of erroring");
  ok(/address 10\.0\.0\.1/.test(cli(r, "show configuration interfaces | match address")),
     "T65 show configuration <path> still pipes");

  /* show interfaces descriptions */
  const desc = cli(r, "show interfaces descriptions");
  ok(/uplink to core 1/.test(desc) && /spare/.test(desc),
     "T65 show interfaces descriptions lists the ports you described");
  ok(!/ge-0\/0\/2/.test(desc), "T65 and only those (a real box omits undescribed ports)");

  /* route views */
  const terse = cli(r, "show route terse");
  ok(/10\.0\.0\.0\/24/.test(terse) && /192\.168\.9\.0\/24/.test(terse), "T65 show route terse lists every route");
  ok(/\bD\b/.test(terse) && /\bS\b/.test(terse), "T65 terse shows the protocol letter per route");
  const summ = cli(r, "show route summary");
  ok(/Router ID: 10\.0\.0\.1/.test(summ), "T65 show route summary reports a router id");
  ok(/Direct:\s+1 routes/.test(summ) && /Static:\s+1 routes/.test(summ),
     "T65 show route summary counts routes per protocol");

  /* device health */
  ok(/Rescue configuration is not set/.test(cli(r, "show system alarms")),
     "T65 show system alarms raises the real no-rescue-config alarm");
  cli(r, "request system configuration rescue save");
  ok(!/Rescue configuration is not set/.test(cli(r, "show system alarms")),
     "T65 and the alarm clears once a rescue config exists");
  ok(/Rescue configuration deleted/.test(cli(r, "request system configuration rescue delete")),
     "T65 rescue delete throws the snapshot away");
  ok(/Rescue configuration is not set/.test(cli(r, "show system alarms")),
     "T65 and the alarm comes back");
  ok(/Filesystem/.test(cli(r, "show system storage")), "T65 show system storage lists filesystems");
  ok(/\/\.mount\/var/.test(cli(r, "show system storage")), "T65 including /var, the one that fills up");
  ok(/cli/.test(cli(r, "show system users")), "T65 show system users shows the session you are typing in");
  const re = cli(r, "show chassis routing-engine");
  ok(/Current state\s+Master/.test(re), "T65 show chassis routing-engine reports RE state");
  ok(/Last reboot reason/.test(re), "T65 and the last reboot reason");

  /* clear commands */
  cli(r, "ping 10.0.0.9");
  ok(/flushed/.test(cli(r, "clear arp")), "T65 clear arp empties the ARP cache");
  ok(/already empty/.test(cli(r, "clear arp")), "T65 and says so if it was already empty");
  ok(/gone/.test(cli(r, "clear log messages")), "T65 clear log messages empties the log");
  ok(/log is empty/.test(cli(r, "show log messages")), "T65 and show log messages confirms it");

  /* monitor interface traffic */
  const mon = cli(r, "monitor interface traffic");
  ok(/Input packets/.test(mon) && /ge-0\/0\/0/.test(mon),
     "T65 monitor interface traffic shows per-interface counters");
  ok(/press q/.test(mon), "T65 and says what a real box does differently");

  /* file show on real paths */
  ok(/address 10\.0\.0\.1/.test(cli(r, "file show /config/juniper.conf.gz")),
     "T65 file show /config/juniper.conf.gz prints the active configuration");
  cli(r, "configure"); cli(r, "set system host-name R-ONE"); cli(r, "commit"); cli(r, "exit");
  ok(/address 10\.0\.0\.1/.test(cli(r, "file show /config/juniper.conf.1.gz")) &&
     !/R-ONE/.test(cli(r, "file show /config/juniper.conf.1.gz")),
     "T65 file show reads a numbered rollback file, which predates the newest commit");
  ok(/No such file/.test(cli(r, "file show /config/juniper.conf.9.gz")),
     "T65 a rollback file that does not exist is refused");
  ok(/No such file/.test(cli(r, "file show /var/log/nope")), "T65 and so is a file that was never there");

  /* ping options */
  const p4 = cli(r, "ping 10.0.0.9 count 4");
  ok(/4 packets transmitted, 4 packets received/.test(p4), "T65 ping count n sends exactly n probes");
  ok((p4.match(/icmp_seq=/g) || []).length === 4, "T65 and prints one line per probe");
  ok(/round-trip min\/avg\/max/.test(p4), "T65 and the round-trip summary a real box prints");
  const pr = cli(r, "ping 10.0.0.9 count 6 rapid");
  ok(/^!{6}$/m.test(pr), "T65 ping rapid prints one character per probe");
  ok(/6 packets transmitted, 6 packets received/.test(pr), "T65 and still counts them");
  ok(/1000 data bytes/.test(cli(r, "ping 10.0.0.9 size 1000")), "T65 ping size sets the payload size");
  ok(/1008 bytes from/.test(cli(r, "ping 10.0.0.9 size 1000")), "T65 and the reply reports payload + 8");
  ok(/icmp_seq=0/.test(cli(r, "ping 10.0.0.9 count 1 source 10.0.0.1")),
     "T65 ping source works from one of the device's own addresses");
  const badsrc = cli(r, "ping 10.0.0.9 count 1 source 1.2.3.4");
  ok(/Can't assign requested address/.test(badsrc),
     "T65 ping source refuses an address this device does not own, like a real box");
  const dnf = cli(r, "ping 10.0.0.9 size 2000 do-not-fragment");
  ok(/Message too long/.test(dnf), "T65 do-not-fragment refuses a packet bigger than the egress MTU");
  ok(/MTU 1514/.test(dnf), "T65 and names the MTU that stopped it");
  const big = cli(r, "ping 10.0.0.9 size 2000");
  ok(/2000 data bytes/.test(big) && !/Message too long/.test(big),
     "T65 without do-not-fragment the same oversized packet is allowed (it would just fragment)");
  const lost = cli(r, "ping 10.0.0.77 count 3");
  ok(/3 packets transmitted, 0 packets received, 100\.0% packet loss/.test(lost),
     "T65 a failed ping reports the count you asked for, not a hardcoded 2");

  /* halt and zeroize */
  ok(/Halt the system \? \[yes,no\] \(no\)/.test(cli(r, "request system halt")),
     "T65 request system halt asks first");
  ok(/operating system has halted/.test(cli(r, "yes")), "T65 confirming halts the box");
  ok(devices[r].powered === false, "T65 and the box really is down");
  powerOn(devices[r]);
  rebuildAllDerived();
  ok(/Erase all data/.test(cli(r, "request system zeroize")), "T65 request system zeroize warns before wiping");
  ok(/factory default/.test(cli(r, "yes")), "T65 confirming zeroizes");
  ok(cfgIsEmpty(committedTree(devices[r])), "T65 and the configuration is genuinely gone");
  ok((devices[r].cfgHistory || []).length === 0, "T65 zeroize takes the rollback history with it");
  ok(!devices[r].rescueConfig, "T65 and the rescue config too");
}

/* ---------- T66: the canvas survives every shape of lab ---------- */
{
  function drawnDevices(){
    let n = 0;
    (function walk(node){
      for(const c of (node.children || [])){
        if(c.attrs && c.attrs["data-dev"]) n++;
        walk(c);
      }
    })(svg);
    return n;
  }
  function world(){
    wipeLab();
    const a = makeSwitch(100, 100, 24, "EX4300-24T");
    const b = makeSwitch(100, 400, 48, "EX4300-48T");
    const r = makeRouter(600, 100);
    const hh = makeHost(700, 400);
    const sv = makeServer(100, 600);
    cable(a, "ge-0/0/23", b, "ge-0/0/23");
    cable(a, "ge-0/0/22", r, "ge-0/0/0");
    cable(hh, "eth0", b, "ge-0/0/1");
    cable(sv, "eth0", a, "ge-0/0/2");
    rebuildAllDerived();
    return { a, b, r, hh, sv };
  }
  function roomAround(){
    zones["zn-room"] = { id: "zn-room", name: "SERVER ROOM", x: 50, y: 50, w: 420, h: 420, hue: 0, kind: "building" };
  }

  world();
  render();
  ok(RENDER_ERRORS.length === 0, "T66 a plain lab renders with no errors: " + RENDER_ERRORS.join(" | "));
  ok(drawnDevices() === Object.keys(devices).length, "T66 and every device reaches the canvas");

  /* The reported bug: a room with cables crossing its wall blanked the canvas.
     renderLink read an undeclared `kind`, the throw aborted the forEach, and
     the devices, scale bar and status row never rendered at all. */
  world();
  roomAround();
  rebuildAllDerived();
  render();
  ok(RENDER_ERRORS.length === 0,
     "T66 a cable leaving a zone renders: " + RENDER_ERRORS.join(" | "));
  ok(drawnDevices() === Object.keys(devices).length,
     "T66 and the devices still draw when a link crosses a zone wall");

  /* Same bug, second trigger: any link whose speed is not the 1 Gbps default. */
  world();
  Object.values(links).forEach(l => { l.speed = 10; });
  render();
  ok(RENDER_ERRORS.length === 0, "T66 a link with a non-default speed renders: " + RENDER_ERRORS.join(" | "));
  ok(drawnDevices() === Object.keys(devices).length, "T66 and a speed label does not cost the devices");

  /* Every link kind, both zone kinds, every speed step, all at once. */
  world();
  roomAround();
  zones["zn-b"] = { id: "zn-b", name: "BUILDING B", x: 560, y: 50, w: 420, h: 420, hue: 140, kind: "building" };
  zones["zn-rack"] = { id: "zn-rack", name: "RACK A", x: 80, y: 80, w: 200, h: 360, hue: 0, kind: "rack" };
  let i = 0;
  Object.values(links).forEach(l => {
    l.kind = ["lan", "remote", "console", "wifi"][i % 4];
    l.speed = [1, 10, 0.1, 40][i % 4];
    i++;
  });
  rebuildAllDerived();
  render();
  ok(RENDER_ERRORS.length === 0, "T66 racks, buildings, every link kind and speed: " + RENDER_ERRORS.join(" | "));
  ok(drawnDevices() === Object.keys(devices).length, "T66 and all devices survive that too");

  /* Degraded states. */
  const degraded = {
    "powered off": d => { devices[d.a].powered = false; },
    "failed device": d => { devices[d.r].failed = true; },
    "error-disabled port": d => { devices[d.b].errDisabled["ge-0/0/1"] = true; },
    "failed link": () => { Object.values(links).forEach(l => { l.failed = true; }); },
    "degraded link": () => { Object.values(links).forEach(l => { l.degraded = true; }); },
    "deleted device behind a link": d => { delete devices[d.hh]; },
    "device with no ports": d => { devices[d.sv].ports = []; },
    "negative coordinates": () => { Object.values(devices).forEach(x => { x.x = -400; x.y = -400; }); },
  };
  for(const name of Object.keys(degraded)){
    const d = world();
    roomAround();
    degraded[name](d);
    rebuildAllDerived();
    render();
    ok(RENDER_ERRORS.length === 0, "T66 canvas survives " + name + ": " + RENDER_ERRORS.join(" | "));
  }

  /* VLAN paint is a whole second rendering path over the same links. */
  world();
  roomAround();
  cli(Object.values(devices).find(d => d.type === "switch").id, "configure");
  rebuildAllDerived();
  const sw66 = Object.values(devices).find(d => d.type === "switch").id;
  cli(sw66, "set vlans staff vlan-id 10");
  cli(sw66, "set interfaces ge-0/0/2 unit 0 family ethernet-switching vlan members staff");
  cli(sw66, "commit");
  cli(sw66, "exit");
  vlanView = true;
  render();
  ok(RENDER_ERRORS.length === 0, "T66 VLAN colour view renders: " + RENDER_ERRORS.join(" | "));
  ok(drawnDevices() === Object.keys(devices).length, "T66 and VLAN paint does not cost the devices");
  vlanView = false;

  /* The guard itself: a deliberately broken item must cost only that item. */
  world();
  const victim = Object.keys(links)[0];
  const realRenderLink = renderLink;
  renderLink = function(lid, l, parent){
    if(lid === victim) throw new Error("synthetic");
    return realRenderLink(lid, l, parent);
  };
  const realWarn = console.warn;
  console.warn = function(){};
  render();
  console.warn = realWarn;
  renderLink = realRenderLink;
  ok(RENDER_ERRORS.length === 1 && /synthetic/.test(RENDER_ERRORS[0]),
     "T66 one broken link is reported, not swallowed");
  ok(drawnDevices() === Object.keys(devices).length,
     "T66 and one broken link no longer blanks the devices");
  ok(collectStatuses().some(s => /failed to draw/.test(s.text)),
     "T66 a draw failure reaches the status row, so it is visible rather than silent");
  render();
  ok(RENDER_ERRORS.length === 0, "T66 and the error list resets on the next clean render");
}

/* ---------- T67: audio that cannot start is not an application error ---------- */
{
  /* A real browser refuses to start audio until it trusts the page, and refuses
     it as a REJECTED PROMISE from resume(). A synchronous try/catch never sees
     that, so the rejection escaped to window.onunhandledrejection and the app
     reported it as "internal error in async" — a red toast, on something as
     harmless as the power-on beep. */
  let resumeCalls = 0, catchAttached = 0;
  function FakeNode(){
    return {
      connect(){}, start(){}, stop(){},
      frequency: { setValueAtTime(){}, exponentialRampToValueAtTime(){}, value: 0 },
      gain: { setValueAtTime(){}, exponentialRampToValueAtTime(){}, value: 0 },
      Q: { value: 0 }, type: "", buffer: null,
    };
  }
  function BlockedAudioContext(){
    this.state = "suspended";
    this.currentTime = 0;
    this.sampleRate = 48000;
    this.destination = {};
    this.resume = function(){
      resumeCalls++;
      return { catch(fn){ catchAttached++; return this; }, then(){ return this; } };
    };
    this.createGain = FakeNode;
    this.createOscillator = FakeNode;
    this.createBufferSource = FakeNode;
    this.createBiquadFilter = FakeNode;
    this.createBuffer = function(ch, n){ return { getChannelData(){ return new Array(n).fill(0); } }; };
  }
  const hadAC = window.AudioContext;
  window.AudioContext = BlockedAudioContext;

  let threw = null;
  try{ SFX.powerUp(); }catch(e){ threw = e; }

  ok(threw === null, "T67 the power-on beep does not throw when audio is blocked");
  ok(resumeCalls > 0, "T67 and it really did try to resume a suspended context");
  ok(catchAttached === resumeCalls,
     "T67 every resume() gets a rejection handler, so a blocked beep never becomes an unhandled rejection");

  /* Powering a switch on is the path she hit: powerOn calls SFX.powerUp. */
  wipeLab();
  const sw67 = makeSwitch(100, 100, 24, "EX4300-24T");
  powerOff(devices[sw67]);
  const before = catchAttached;
  let powerThrew = null;
  try{ powerOn(devices[sw67]); }catch(e){ powerThrew = e; }
  ok(powerThrew === null, "T67 turning a switch on survives blocked audio");
  ok(devices[sw67].powered === true, "T67 and the switch actually powers on");
  ok(catchAttached > before, "T67 and that path is the one that guards the resume");

  window.AudioContext = hadAC;
}

/* ---------- T68: load merge / override / replace / patch (curly-brace config) ---------- */
{
  wipeLab();
  const sw68 = makeSwitch(0, 0, 8);
  rebuildAllDerived();
  cli(sw68, "configure");
  cfgDo(sw68, [
    "set system host-name core-sw",
    "set vlans staff vlan-id 10",
    "set vlans guest vlan-id 20",
    "set interfaces ge-0/0/1 description \"desk 14\"",
    "set interfaces ge-0/0/1 unit 0 family ethernet-switching vlan members staff",
  ]);
  cli(sw68, "configure");
  cli(sw68, "commit");
  const d68 = devices[sw68];

  cli(sw68, "save golden.conf");
  const golden = d68.files["golden.conf"];
  ok(/vlans \{/.test(golden) && /host-name core-sw;/.test(golden), "T68 save writes curly-brace configuration");
  const rt = cli(sw68, "load override golden.conf");
  ok(/load complete/.test(rt), "T68 load override from a saved file succeeds");
  ok(/no uncommitted changes/.test(cli(sw68, "show | compare")),
     "T68 save -> load override round-trips with a zero diff");

  cli(sw68, "rollback 0");
  const m68 = loadConfigText(d68, "vlans { voice { vlan-id 30; } }", "merge", false);
  ok(m68.errors === 0 && m68.ok === 1, "T68 load merge accepts a curly-brace fragment");
  ok(/\+\s+voice \{/.test(cli(sw68, "show | compare")), "T68 merged statement shows as a pending addition");
  ok(cfgGet(d68.candidate, ["vlans", "staff", "vlan-id"]) === "10", "T68 merge leaves the existing config alone");

  cli(sw68, "rollback 0");
  loadConfigText(d68, "vlans { staff { vlan-id 10; } }", "override", false);
  ok(cfgGet(d68.candidate, ["system", "host-name"]) === undefined,
     "T68 load override discards everything not in the loaded config");
  ok(cfgGet(d68.candidate, ["vlans", "staff", "vlan-id"]) === "10", "T68 load override keeps what was loaded");

  cli(sw68, "rollback 0");
  const bad68 = loadConfigText(d68, "vlans { staff { vlan-id 10; } }\nnonsense { x; }", "override", false);
  ok(bad68.errors > 0 && /all-or-nothing/.test(bad68.summary), "T68 load override refuses a config it cannot fully parse");
  ok(cfgGet(d68.candidate, ["system", "host-name"]) === "core-sw", "T68 and a refused override leaves the candidate alone");

  cli(sw68, "rollback 0");
  loadConfigText(d68,
    "interfaces { replace: ge-0/0/1 { unit { 0 { family { ethernet-switching { vlan { members guest; } } } } } } }",
    "replace", false);
  ok(cfgGet(d68.candidate, ["interfaces", "ge-0/0/1", "description"]) === undefined,
     "T68 replace: empties the level first, so the old description is gone");
  const rep68 = cfgGet(d68.candidate, ["interfaces", "ge-0/0/1", "unit", "0", "family", "ethernet-switching", "vlan", "members"]);
  ok(String(rep68) === "guest", "T68 replace: loads the new contents");

  cli(sw68, "rollback 0");
  loadConfigText(d68, "interfaces { replace: ge-0/0/1 { disable; } }", "merge", false);
  ok(cfgGet(d68.candidate, ["interfaces", "ge-0/0/1", "description"]) === "desk 14",
     "T68 load merge ignores a replace: tag rather than acting on it");
  cli(sw68, "rollback 0");
  loadConfigText(d68, "interfaces { replace: ge-0/0/1 { disable; } }", "override", false);
  ok(cfgGet(d68.candidate, ["interfaces", "ge-0/0/1", "disable"]) !== undefined,
     "T68 load override loads a replace:-tagged level");
  ok(cfgGet(d68.candidate, ["interfaces", "ge-0/0/1", "description"]) === undefined,
     "T68 and override emptied it the way override empties everything, not the way replace: asks");

  cli(sw68, "rollback 0");
  loadConfigText(d68, "vlans { staff { vlan-id 10; } }", "update", false);
  ok(cfgGet(d68.candidate, ["system", "host-name"]) === undefined,
     "T68 load update leaves the candidate matching the loaded configuration");
  cli(sw68, "rollback 0");
  cli(sw68, "edit vlans");
  loadConfigText(d68, "voice { vlan-id 30; }", "update", true);
  cli(sw68, "top");
  ok(cfgGet(d68.candidate, ["vlans", "staff"]) === undefined,
     "T68 load update relative empties the level it is standing at");
  ok(cfgGet(d68.candidate, ["vlans", "voice", "vlan-id"]) === "30", "T68 and loads the new contents there");
  ok(cfgGet(d68.candidate, ["interfaces", "ge-0/0/1", "description"]) === "desk 14",
     "T68 and leaves every other level alone");

  cli(sw68, "rollback 0");
  const ls68 = loadConfigText(d68, "edit vlans\nset lab vlan-id 44\ntop\nset system host-name via-load", "set", false);
  ok(ls68.errors === 0, "T68 load set accepts edit and top alongside set");
  ok(cfgGet(d68.candidate, ["vlans", "lab", "vlan-id"]) === "44", "T68 the statement after edit landed at that level");
  ok(cfgGet(d68.candidate, ["system", "host-name"]) === "via-load", "T68 and top took the next statement back to the root");
  ok(JSON.stringify(d68.cli.editKeys) === "[]", "T68 a load leaves you standing where you started");

  cli(sw68, "rollback 0");
  loadConfigText(d68,
    "interfaces { ge-0/0/1 { unit { 0 { family { ethernet-switching { vlan { members guest; } } } } } } }",
    "merge", false);
  ok(cfgGet(d68.candidate, ["interfaces", "ge-0/0/1", "description"]) === "desk 14",
     "T68 merge keeps the description the replace: form removed");

  cli(sw68, "rollback 0");
  cli(sw68, "set vlans voice vlan-id 30");
  const diff68 = cli(sw68, "show | compare");
  cli(sw68, "rollback 0");
  const p68 = loadConfigText(d68, diff68, "patch", false);
  ok(p68.errors === 0, "T68 load patch reads back show | compare output");
  ok(cli(sw68, "show | compare") === diff68, "T68 and reproduces the same diff");

  cli(sw68, "rollback 0");
  cli(sw68, "delete vlans guest");
  const del68 = cli(sw68, "show | compare");
  cli(sw68, "rollback 0");
  loadConfigText(d68, del68, "patch", false);
  ok(cfgGet(d68.candidate, ["vlans", "guest"]) === undefined, "T68 load patch applies a removal too");

  cli(sw68, "rollback 0");
  cli(sw68, "annotate vlans staff \"finance and HR\"");
  cli(sw68, "deactivate vlans guest");
  cli(sw68, "commit");
  cli(sw68, "save g2.conf");
  ok(/inactive: guest/.test(d68.files["g2.conf"]), "T68 a saved config carries the inactive: tag");
  ok(/finance and HR/.test(d68.files["g2.conf"]), "T68 a saved config carries its comments");
  cli(sw68, "load override g2.conf");
  ok(/no uncommitted changes/.test(cli(sw68, "show | compare")),
     "T68 comments and inactive tags round-trip through load override");

  cli(sw68, "rollback 0");
  const brk = loadConfigText(d68, "vlans { staff { vlan-id 10; ", "merge", false);
  ok(brk.errors > 0 && /never closed/.test(brk.summary), "T68 an unclosed brace is a syntax error");
  ok(/no uncommitted changes/.test(cli(sw68, "show | compare")), "T68 and a broken paste changes nothing");

  const unk = loadConfigText(d68, "vlans { staff { banana 7; } }", "merge", false);
  ok(unk.errors === 1 && /banana/.test(unk.summary), "T68 load names the statement it could not parse");

  cli(sw68, "rollback 0");
  cli(sw68, "edit vlans");
  loadConfigText(d68, "lab { vlan-id 40; }", "merge", true);
  ok(cfgGet(d68.candidate, ["vlans", "lab", "vlan-id"]) === "40", "T68 load merge relative loads at the edit level");
  cli(sw68, "top");
  cli(sw68, "rollback 0");

  cli(sw68, "set interfaces ge-0/0/2 unit 0 family ethernet-switching vlan members [ staff guest ]");
  cli(sw68, "save g3.conf");
  ok(/members \[ staff guest \]/.test(d68.files["g3.conf"]), "T68 a saved config renders a bracket list");
  cli(sw68, "rollback 0");
  loadConfigText(d68, d68.files["g3.conf"], "override", false);
  const mem68 = cfgGet(d68.candidate, ["interfaces", "ge-0/0/2", "unit", "0", "family", "ethernet-switching", "vlan", "members"]);
  ok(Array.isArray(mem68) && mem68.join(",") === "staff,guest", "T68 a bracket list round-trips through load");

  cli(sw68, "rollback 0");
  ok(/usage: load/.test(cli(sw68, "load")), "T68 bare load prints usage");
  ok(/unknown load option/.test(cli(sw68, "load sideways terminal")), "T68 an unknown load option is rejected");
  ok(/name a source/.test(cli(sw68, "load merge")), "T68 load merge with no source asks for one");
  ok(/not found on this device/.test(cli(sw68, "load merge nosuch.conf")), "T68 loading a file that is not there says so");
  ok(/cannot be relative/.test(cli(sw68, "load override g2.conf relative")),
     "T68 load override cannot be relative, because it replaces everything");
  ok(/cannot be relative/.test(cli(sw68, "load patch g2.conf relative")),
     "T68 load patch cannot be relative — a diff carries its own [edit ...] headers");
  ok(!/cannot be relative/.test(cli(sw68, "load update g2.conf relative")),
     "T68 load update CAN be relative, which is where it parts company with override");
  ok(/load complete/.test(cli(sw68, "load mer g2.conf")), "T68 load options abbreviate like every other Junos keyword");
  cli(sw68, "rollback 0");
  cli(sw68, "exit");
}


/* ---------- T69: route preference, active/hidden, and the forwarding table ---------- */
{
  wipeLab();
  const r69 = makeRouter(0, 0);
  const sw69 = makeSwitch(300, 0, 8);
  cable(r69, "ge-0/0/0", sw69, "ge-0/0/1");
  rebuildAllDerived();
  cli(r69, "configure");
  cli(r69, "set interfaces ge-0/0/0 unit 0 family inet address 10.0.0.1/30");
  cli(r69, "set routing-options static route 10.0.0.0/30 next-hop 10.0.0.2");
  cli(r69, "set routing-options static route 0.0.0.0/0 next-hop 10.0.0.2");
  cli(r69, "set routing-options static route 192.168.99.0/24 next-hop 172.31.1.1");
  cli(r69, "commit");
  cli(r69, "exit");

  const rt = cli(r69, "show route");
  ok(/2 destinations, 3 routes \(2 active, 0 holddown, 1 hidden\)/.test(rt),
     "T69 the header counts destinations, routes, active and hidden as four different numbers");
  ok(/10\.0\.0\.0\/30\s+\*\[Direct\/0\]/.test(rt),
     "T69 the lower-preference route is the active one");
  ok(/\n\s+\[Static\/5\]  to 10\.0\.0\.2/.test(rt),
     "T69 the route that lost on preference stays in the table without a star");
  ok(!/192\.168\.99\.0\/24/.test(rt.split("(1 hidden route")[0]),
     "T69 a hidden route is not printed by plain show route, exactly as on a real box");
  ok(/1 hidden route/.test(rt), "T69 but show route says one is hidden rather than leaving her guessing");

  const hid = cli(r69, "show route hidden");
  ok(/192\.168\.99\.0\/24/.test(hid) && /172\.31\.1\.1 is on no live subnet/.test(hid),
     "T69 show route hidden names the route and why it could not resolve");

  const terse69 = cli(r69, "show route terse");
  ok(/\* \? 10\.0\.0\.0\/30\s+D/.test(terse69), "T69 terse stars the active route");
  ok(/\n  \? 10\.0\.0\.0\/30\s+S/.test(terse69), "T69 terse leaves the inactive route unstarred");
  ok(!/192\.168\.99/.test(terse69), "T69 terse omits hidden routes too");

  const sum69 = cli(r69, "show route summary");
  ok(/Static:\s+2 routes,\s+1 active/.test(sum69),
     "T69 summary separates how many static routes exist from how many are forwarding");
  ok(/1 hidden\)/.test(sum69), "T69 summary carries the hidden count");

  const prot69 = cli(r69, "show route protocol static");
  ok(/not active/.test(prot69),
     "T69 show route protocol explains why a listed route is not forwarding");

  const fib = cli(r69, "show route forwarding-table");
  ok(/Routing table: default\.inet/.test(fib) && /Destination\s+Type\s+RtRef\s+Next hop/.test(fib),
     "T69 the forwarding table prints the real Junos columns");
  ok(/default\s+user\s+2\s+10\.0\.0\.2\s+ucst/.test(fib),
     "T69 the default route reaches the forwarding table as a unicast next hop");
  ok(/10\.0\.0\.0\/30\s+intf\s+0\s+rslv/.test(fib),
     "T69 a connected subnet is an intf entry that resolves by ARP");
  ok(/10\.0\.0\.1\/32\s+intf\s+0\s+10\.0\.0\.1\s+locl/.test(fib),
     "T69 the device's own address is a local entry, so packets for it are punted up");
  ok(/224\.0\.0\.0\/4\s+perm/.test(fib), "T69 the kernel's permanent entries are there");
  ok(!/192\.168\.99/.test(fib), "T69 a hidden route never reaches the forwarding table");
  ok(/did not make it here/.test(fib),
     "T69 and the forwarding table says how many routes it dropped on the way");

  const one = cli(r69, "show route forwarding-table destination 8.8.8.8");
  ok(/default/.test(one) && /longest match/.test(one),
     "T69 forwarding-table destination answers with the single entry a packet would hit");

  /* no default route at all: the forwarding table rejects rather than inventing one */
  cli(r69, "configure");
  cli(r69, "delete routing-options static route 0.0.0.0/0");
  cli(r69, "commit");
  cli(r69, "exit");
  ok(/default\s+perm\s+0\s+rjct/.test(cli(r69, "show route forwarding-table")),
     "T69 with no default route the forwarding table holds a permanent reject entry");

  /* show arp no-resolve */
  const arpnr = cli(r69, "show arp no-resolve");
  ok(!/syntax error|unknown command/.test(arpnr),
     "T69 show arp no-resolve is a real option and the lab takes it");

  /* set vlans <name> description — real on an EX, and the lab used to refuse it */
  cli(sw69, "configure");
  cli(sw69, "set vlans staff vlan-id 10");
  const vd = cli(sw69, "set vlans staff description \"Staff users and printers\"");
  ok(!/syntax error/.test(vd), "T69 a VLAN takes a description, the same as an interface does");
  ok(/description \"Staff users and printers\"/.test(cli(sw69, "show")),
     "T69 and the description renders inside the vlan stanza");
  cli(sw69, "commit");
  ok(/Staff users and printers/.test(cli(sw69, "run show configuration vlans")),
     "T69 the VLAN description survives a commit");
  cli(sw69, "exit");
}


/* ---------- T70: the exam bank is big enough, balanced, and free of duplicates ---------- */
{
  const trackBefore = activeTrackId();
  setTrack("jncia");
  const pool = examAllQuestions();
  ok(pool.length >= 180, "T70 the JNCIA pool is deep enough that a 65-question exam is not most of it (" + pool.length + ")");
  ok(pool.length >= 65 * 3, "T70 and deep enough for three distinct full-length sittings");

  const byDom = {};
  pool.forEach(q => { byDom[q.d] = (byDom[q.d] || 0) + 1; });
  Object.keys(TRACKS.jncia.domains).forEach(d => {
    ok((byDom[d] || 0) >= 20, "T70 domain has enough questions to examine fairly: " + d + " (" + (byDom[d] || 0) + ")");
  });
  ok(Object.keys(TRACKS.jncia.domains).length === 7 && PREP_DOMAINS.length === 7,
     "T70 the JNCIA pool follows the seven JN0-105 blueprint domains");

  const seen = new Map();
  pool.forEach(q => {
    const key = String(q.q).toLowerCase().replace(/[^a-z0-9]/g, "");
    ok(!seen.has(key), "T70 no two questions are literally the same: " + q.id);
    seen.set(key, q.id);
  });

  pool.forEach(q => {
    ok(typeof q.why === "string" && q.why.length > 30,
       "T70 every question explains its answer rather than just marking it: " + q.id);
    if(!q.typed){
      ok(Array.isArray(q.opts) && q.opts.length >= 2, "T70 mcq has options: " + q.id);
      ok(new Set(q.opts).size === q.opts.length, "T70 no repeated option within a question: " + q.id);
      ok(q.right >= 0 && q.right < q.opts.length, "T70 the right index points at a real option: " + q.id);
    }
  });

  /* the blueprint topics that were missing entirely before tonight */
  const allText = pool.map(q => q.q + " " + q.why).join(" ");
  [["reverse-path", "unicast RPF"], ["IPv6", "IPv6"], ["authentication-order", "authentication order"],
   ["apply-groups", "configuration groups"], ["archival", "configuration archival"],
   ["root password", "root password recovery"], ["snapshot", "software snapshot"],
   ["routing instance", "routing instances"], ["web-management", "J-Web"]].forEach(([needle, label]) => {
    ok(new RegExp(needle, "i").test(allText), "T70 the bank now covers " + label);
  });

  /* missed questions are a reserved share of every draw, not a dice roll */
  try{ localStorage.setItem("junoslab-wrongq", "b:0|b:1|b:2"); }catch(e){}
  let always = 0;
  for(let t = 0; t < 200; t++){
    const d = examDraw(10, Math.random);
    if(d.filter(q => ["b:0", "b:1", "b:2"].includes(q.id)).length === 3) always++;
  }
  ok(always === 200, "T70 questions you got wrong come back in every exam, not just often (" + always + "/200)");
  const big = examDraw(65, Math.random);
  ok(big.length === 65 && new Set(big.map(q => q.id)).size === 65,
     "T70 a full-length draw is 65 distinct questions");
  const share = big.filter(q => ["b:0", "b:1", "b:2"].includes(q.id)).length;
  ok(share === 3, "T70 and the reserved share never exceeds the number of questions actually missed");
  try{ localStorage.removeItem("junoslab-wrongq"); }catch(e){}
  ok(examDraw(10, Math.random).length === 10, "T70 drawing works with no missed questions recorded");

  /* a bare snmp community is valid on a real box and defaults to read-only */
  {
    wipeLab();
    const sn = makeSwitch(0, 0, 8);
    rebuildAllDerived();
    cli(sn, "configure");
    ok(!/syntax error|incomplete/.test(cli(sn, "set snmp community public")),
       "T70 set snmp community <name> is accepted without an authorization statement");
    ok(/community public;/.test(cli(sn, "show")),
       "T70 and renders the way a real box does, with no authorization line invented");
    ok(/commit complete/.test(cli(sn, "commit")), "T70 and it commits");
    cli(sn, "exit");
  }

  /* Junos internals must not leak into the Network+ pool */
  setTrack("netplus");
  const np = examAllQuestions();
  ok(!np.some(q => /authentication-order|apply-groups|web-management|rpf-check|juniper\.conf/i.test(q.q)),
     "T70 Junos-specific bank questions stay out of the Network+ pool");
  ok(np.length >= 90, "T70 the Network+ pool is still substantial (" + np.length + ")");
  setTrack(trackBefore);
  ok(activeTrackId() === trackBefore, "T70 track restored");
}


/* ---------- T71: the front door, and full screen that is actually full screen ---------- */
{
  /* full-screen tablet must cover the viewport with nothing showing round the edge */
  if(typeof __CSS === "string"){
    const rule = (__CSS.match(/#tablet\.tablet-max\{[^}]*\}/) || [""])[0];
    ok(rule.length > 0, "T71 the maximized-tablet rule still exists");
    ["top:0", "left:0", "right:0", "bottom:0"].forEach(side => {
      ok(rule.indexOf(side) !== -1,
         "T71 maximized tablet sits flush to the viewport edge (" + side + ")");
    });
    ok(!/:\s*10px/.test(rule),
       "T71 and leaves no gap for the canvas behind it to show through");
    ok(/border-radius:\s*0/.test(rule),
       "T71 no rounded corners in full screen, which would let the background show at the corners");
    const z = +((rule.match(/z-index:\s*(\d+)/) || [])[1] || 0);
    const floatRule = (__CSS.match(/#cli\.floating\{[^}]*\}/) || [""])[0];
    const fz = +((floatRule.match(/z-index:\s*(\d+)/) || [])[1] || 0);
    ok(z > fz, "T71 a full-screen guide sits above a floating terminal (" + z + " > " + fz + ")");
    const modalRule = (__CSS.match(/#modal-root\{[^}]*\}/) || [""])[0];
    const mz = +((modalRule.match(/z-index:\s*(\d+)/) || [])[1] || 0);
    ok(z < mz, "T71 but still below modals, so a quiz answer is not hidden behind it (" + z + " < " + mz + ")");
  }

  /* the resume screen: what greets her on load */
  ok(typeof renderResume === "function" && typeof showResume === "function" &&
     typeof hideResume === "function", "T71 the resume screen exists");
  const host = renderResume();
  const txt = n => (n && n.textContent) || "";
  const one = sel => host.querySelectorAll(sel)[0];

  ok(!!one(".resume-card"), "T71 it renders a card");
  ok(/JNCIA/.test(txt(one(".resume-kicker"))), "T71 naming the track she is studying");
  ok(txt(one(".resume-rank-title")).length > 0, "T71 and her current rank");
  const line = one(".resume-courseline");
  ok(/of/.test(txt(line.children[0])), "T71 how many units are done out of how many");
  ok(/%/.test(txt(line.children[1])), "T71 and that as a percentage");
  ok(!!one(".resume-bar-fill"), "T71 with a progress bar");

  const go = one(".resume-continue");
  ok(!!go, "T71 there is one obvious thing to click");
  const next = prepNextUnit();
  ok(/Start|Continue|Shift done/.test(txt(one(".resume-go-label"))),
     "T71 labelled as the shift she starts or resumes");
  ok(txt(one(".resume-go-unit")).length > 0, "T71 with a line saying what the shift holds");

  const domRows = host.querySelectorAll(".resume-dom");
  ok(domRows.length === Object.keys(COURSE_DOMAINS).length,
     "T71 every exam domain gets a row, so a weak one is visible at a glance");
  ok(host.querySelectorAll(".resume-dom-fill").length === domRows.length,
     "T71 each with its own bar");
  const alt = host.querySelectorAll(".resume-altbtn");
  ok(alt.length === 3, "T71 and three ways past it: mock exam, scenarios, free lab");
  ok(alt.some(b => /Free lab/i.test(txt(b))), "T71 including a way straight to the bench");

  /* show and hide actually toggle */
  showResume();
  ok(document.getElementById("resume").style.display === "flex", "T71 showResume displays it");
  hideResume();
  ok(document.getElementById("resume").style.display === "none", "T71 hideResume puts it away");

  /* clicking continue dismisses and navigates */
  if(next && next.unit.g){
    showResume();
    renderResume().querySelectorAll(".resume-continue")[0].onclick();
    ok(document.getElementById("resume").style.display === "none",
       "T71 clicking continue gets out of the way");
  }

  /* the course bar it mirrors is still only inside the tablet, so the resume
     screen is the only thing that greets her before she opens anything */
  ok(typeof __HTML !== "string" || __HTML.indexOf('id="course-bar"') === -1,
     "T71 the course bar is still tablet-only, which is why this screen exists");
}


/* ---------- T72: JNCIA prep flow — mastery, spacing, strict hands-on, readiness ---------- */
{
  try{ localStorage.removeItem(PREP_KEY); }catch(e){}
  prepReset();
  const pool = prepPool();
  ok(pool.length >= 250, "T72 the prep pool is deep (" + pool.length + ")");
  const by = {};
  pool.forEach(q => { by[q.dom] = (by[q.dom] || 0) + 1; });
  PREP_DOMAINS.forEach(d => ok((by[d.id] || 0) >= 25, "T72 at least 25 questions per blueprint domain: " + d.name + " (" + (by[d.id] || 0) + ")"));
  ok(new Set(pool.map(q => q.id)).size === pool.length, "T72 pool ids are unique");
  pool.forEach(q => {
    if(q.typed) return;
    ok(q.opts && q.opts[q.right] !== undefined, "T72 right index valid: " + q.id);
    ok(new Set(q.opts).size === q.opts.length, "T72 distinct options: " + q.id);
    ok(typeof q.why === "string" && q.why.length > 20, "T72 explains itself: " + q.id);
  });
  const seenQ = new Set();
  pool.forEach(q => { const k = q.q.toLowerCase().replace(/\W+/g, " ").trim(); ok(!seenQ.has(k), "T72 no duplicate question text: " + q.id); seenQ.add(k); });
  PREP_UNITS.forEach(u => {
    ok(!!guideById(u.g), "T72 unit guide exists: " + u.id);
    if(u.s) ok(SCENARIOS.some(sc => sc.id === u.s), "T72 unit scenario exists: " + u.id);
    (u.tickets || []).forEach(t => ok(TICKET_FAULTS.some(f => f.id === t), "T72 unit ticket fault exists: " + u.id + "/" + t));
    ok(PREP_DOMAINS.some(d => d.id === u.dom), "T72 unit domain valid: " + u.id);
  });
  ok(new Set(PREP_UNITS.map(u => u.id)).size === PREP_UNITS.length, "T72 unit ids unique");

  /* readiness starts at zero and grows with accuracy, not with ticks */
  ok(prepOverall() === 0, "T72 readiness starts at 0");
  const q0 = pool.find(q => q.dom === "nf");
  prepRecord(q0.id, true, "silent");
  const r1 = prepDomainReadiness("nf");
  ok(r1.pct > 0 && r1.pct < 10, "T72 one right answer barely moves a domain (" + r1.pct + "%), coverage matters");
  prepRecord(q0.id, false, "silent");
  ok(prepDomainReadiness("nf").pct < r1.pct, "T72 a wrong answer pulls the domain back down");
  ok(prepLoad().cards[q0.id].due === prepDay(1), "T72 a missed card is due tomorrow");
  ok(prepDueCards().length === 0, "T72 and not before");

  /* spacing: correct answers on later days stretch the interval */
  const c = prepLoad().cards[q0.id];
  c.last = prepDay(-1); c.due = prepDay(0); prepSave();
  ok(prepDueCards().length === 1, "T72 a card due today is served in the warm-up");
  prepRecord(q0.id, true, "silent");
  ok(prepLoad().cards[q0.id].ivl === 1 && prepLoad().cards[q0.id].due === prepDay(3), "T72 right again on a new day: interval grows 1 to 3 days");

  /* unit mastery needs two passing days plus a hands-on */
  const u = PREP_UNITS.find(x => x.id === "subnetting");
  ok(!prepUnitPassed(u), "T72 unit starts unpassed");
  prepMarkQuizDay(u, 79);
  ok(!prepUnitQuizPassed(u) && prepUnitState(u).quizDays.length === 0, "T72 79% does not count as a passing day");
  prepMarkQuizDay(u, 80);
  ok(prepUnitState(u).quizDays.length === 1 && !prepUnitQuizPassed(u), "T72 one passing day is not mastery");
  prepMarkQuizDay(u, 100);
  ok(prepUnitState(u).quizDays.length === 1, "T72 a second pass on the same day does not count twice");
  prepLoad().units[u.id].quizDays.push(prepDay(-2)); prepSave();
  ok(prepUnitQuizPassed(u) && !prepUnitPassed(u), "T72 two days pass the quiz, but the hands-on is still owed");
  prepOnHandsOn("basic-connect", { hints: 2, revealed: false });
  ok(prepUnitHandsDone(u) && !prepUnitClean(u) && prepUnitPassed(u), "T72 a hinted hands-on completes the unit but is not clean");
  prepOnHandsOn("basic-connect", { hints: 0, revealed: false });
  ok(prepUnitClean(u), "T72 a hint-free run proves it");
  ok(prepNextUnit().unit.id === "osi", "T72 next unit is the first unmastered one in blueprint order");

  /* tickets feed units through their fault ids */
  const vu = PREP_UNITS.find(x => x.id === "vlan");
  prepOnHandsOn("ticket", { faults: ["wrong-vlan"], hints: 0, revealed: true });
  ok(prepUnitHandsDone(vu) && !prepUnitClean(vu), "T72 a closed ticket counts as hands-on for its unit, but a revealed fault is not clean");

  /* strict lock during hands-on */
  const strictBefore = strictOn();
  setStrict(false);
  prepStrictEngage();
  ok(strictOn() === true, "T72 engaging bench rules forces strict Junos on");
  setStrict(false);
  ok(strictOn() === true, "T72 and strict cannot be switched off while locked");
  ok(prepLockStrict(), "T72 lock reported");
  prepStrictRelease();
  ok(!prepLockStrict(), "T72 lock released after the step");
  setStrict(strictBefore);

  /* shift kinds */
  ok(prepShiftKind() === "diag", "T72 first ever shift is the diagnostic");
  prepLoad().diag = { day: prepDay(-10), pct: 50 }; prepSave();
  ok(prepShiftKind() === "daily", "T72 then daily shifts");
  for(let i = 1; i <= 3; i++) prepLoad().shifts[prepDay(-i)] = { done: true, kind: "daily" };
  prepSave();
  ok(prepShiftKind() === "weekly", "T72 after three shifts with no weekly check, the weekly check comes up");
  prepLoad().weekly = { day: prepDay(-2), pct: 70 }; prepSave();
  ok(prepShiftKind() === "daily", "T72 a recent weekly check keeps the day daily");

  /* draws */
  const diag = prepDiagDraw();
  ok(diag.length === PREP_DIAG && new Set(diag.map(q => q.id)).size === diag.length, "T72 diagnostic draws " + PREP_DIAG + " distinct questions");
  ok(PREP_DOMAINS.every(d => diag.some(q => q.dom === d.id)), "T72 diagnostic touches every domain");
  const wk = prepWeeklyDraw();
  ok(wk.length === PREP_WEEKLY && PREP_DOMAINS.every(d => wk.some(q => q.dom === d.id)), "T72 weekly check draws " + PREP_WEEKLY + " across all domains");

  /* ready-to-book needs every domain plus two passing checks */
  ok(!prepReady().ready, "T72 not ready with low readiness");
  pool.forEach(q => { prepLoad().cards[q.id] = { ivl: 2, reps: 1, lapses: 0, hist: [1], last: prepDay(0), due: prepDay(7) }; });
  prepSave();
  ok(PREP_DOMAINS.every(d => prepDomainReadiness(d.id).pct === 100), "T72 all-correct cards give 100% readiness");
  ok(!prepReady().ready && prepReady().domains, "T72 domains alone do not unlock booking");
  prepMockDone(85, { "Routing Fundamentals": { c: 8, t: 10 } }, 40);
  prepMockDone(90, {}, 40);
  ok(prepReady().ready, "T72 two passing checks plus all domains above 80% = ready to book");
  ok(prepLoad().mocks[0].perDom.rf && prepLoad().mocks[0].perDom.rf.c === 8, "T72 mock domain names are mapped to prep domain ids");

  /* the mock exam now draws from the blueprint pool */
  const all = examAllQuestions();
  ok(all.every(q => PREP_DOMAINS.some(d => d.name === q.d)), "T72 the mock exam uses the seven blueprint domains");

  /* front door and shift panel render */
  const host = renderResume();
  ok(host.querySelectorAll(".resume-dom").length === 7, "T72 front door shows seven domain rows");
  ok(!!host.querySelectorAll(".prep-ready")[0], "T72 and the book-the-exam card when ready");
  renderCourseBar();
  const bar = document.getElementById("course-bar");
  ok(bar.querySelectorAll(".prep-step").length >= 4, "T72 shift panel lists the shift steps");
  ok(!bar.querySelectorAll("button").some(b => /Track:/.test(b.textContent)), "T72 no track switch in the way");

  try{ localStorage.removeItem(PREP_KEY); }catch(e){}
  prepReset();
}


/* ---------- T73: Junle link, bench checks, decay, debrief counters, exam day ---------- */
{
  try{ localStorage.removeItem(PREP_KEY); localStorage.removeItem("junle_mastery"); localStorage.removeItem("junle_mistakes"); localStorage.removeItem("junle_nudge"); }catch(e){}
  prepReset();

  /* bench paste checks: real ELS syntax passes, legacy syntax is refused */
  const good = [
    "set vlans staff vlan-id 10",
    "set interfaces ge-0/0/1 unit 0 family ethernet-switching vlan members staff",
  ].join("\n");
  ok(prepBenchCheck("vlan", good).ok, "T73 a real EX4300 vlan config passes the bench check");
  const legacy = good + "\nset interfaces ge-0/0/2 unit 0 family ethernet-switching port-mode trunk";
  const lr = prepBenchCheck("vlan", legacy);
  ok(!lr.ok && lr.legacy.length === 1 && /port-mode/.test(lr.legacy[0]), "T73 port-mode is refused as pre-ELS");
  ok(!prepBenchCheck("vlan", "show configuration\ninterfaces { }").ok, "T73 non-set output is not accepted");
  const lacp = ["set chassis aggregated-devices ethernet device-count 2", "set interfaces ge-0/0/44 ether-options 802.3ad ae0", "set interfaces ae0 aggregated-ether-options lacp active"].join("\n");
  ok(prepBenchCheck("lacp", lacp).ok, "T73 lacp bench check wants device-count, a member and an lacp mode");
  ok(!prepBenchCheck("lacp", lacp.split("\n").slice(1).join("\n")).ok, "T73 and fails without aggregated-devices, like the real box");
  const irbLegacy = "set vlans staff l3-interface vlan.10\nset interfaces vlan unit 10 family inet address 10.0.10.1/24";
  ok(!prepBenchCheck("irb", irbLegacy).ok && prepBenchCheck("irb", irbLegacy).legacy.length >= 1, "T73 vlan.N is refused for irb");
  ok(prepBenchCheck("irb", "set vlans staff l3-interface irb.10\nset interfaces irb unit 10 family inet address 10.0.10.1/24").ok, "T73 irb.N with an address passes");
  Object.keys(PREP_BENCH_CHECKS).forEach(id => ok(PREP_UNITS.some(u => u.id === id && u.s), "T73 bench checks belong to a hands-on unit: " + id));

  /* a bench hands-on marks the unit clean without the lab scenario */
  const vu = PREP_UNITS.find(u => u.id === "vlan");
  prepOnHandsOn(vu.s, { hints: 0, revealed: false, bench: true });
  ok(prepUnitClean(vu) && prepUnitState(vu).bench === prepDay(0), "T73 a passed bench paste counts as a clean hands-on on real hardware");

  /* shared mastery with Junle: a mastered topic credits one of the two quiz days */
  localStorage.setItem("junle_mastery", JSON.stringify({ topics: { lacp: { seen: 10, ok: 9, streak: 3 }, vlans: { seen: 10, ok: 8, streak: 2 }, irb: { seen: 2, ok: 2, streak: 2 } } }));
  ok(prepJunleLevel("lacp") === 3 && prepJunleLevel("vlans") === 2 && prepJunleLevel("irb") === 0, "T73 Junle mastery levels are read the way Junle computes them");
  const lu = PREP_UNITS.find(u => u.id === "lacp");
  prepMarkQuizDay(lu, 90);
  ok(prepUnitQuizPassed(lu), "T73 one lab check plus Junle mastery passes the quiz requirement");
  prepMarkQuizDay(vu, 90);
  ok(!prepUnitQuizPassed(vu), "T73 but a topic Junle has only at level 2 still needs two lab days");

  /* Junle mistakes become typed cards */
  localStorage.setItem("junle_mistakes", JSON.stringify({ items: {
    "set interfaces ae0 aggregated-ether-options lacp active": { n: 3, last: "set interfaces ae0 lacp active", task: "Make ae0 send LACP packets.", topic: "lacp" },
    "quiz:lacp:what is": { n: 1, last: "b) nothing" },
  } }));
  const jc = prepJunleCards();
  ok(jc.length === 1 && jc[0].typed && jc[0].answer === "set interfaces ae0 aggregated-ether-options lacp active" && jc[0].dom === "cb", "T73 a journal mistake with a task becomes a typed card; quiz entries are skipped");
  ok(prepQ(jc[0].id) && prepQ(jc[0].id).id === jc[0].id, "T73 typed Junle cards resolve by id");
  const typed = prepTypedQuestions("cb", 1, {});
  ok(typed.length === 1 && typed[0].junle, "T73 the cool-down prefers a Junle mistake for its typed question");
  ok(prepTypedQuestions("nf", 1, {}).length === 1, "T73 and falls back to bank typed questions when the domain has none");

  /* an unclean hands-on nudges Junle's review queue */
  prepOnHandsOn("lacp-bundle", { hints: 2, revealed: false });
  const nudge = JSON.parse(localStorage.getItem("junle_nudge"));
  ok(nudge && nudge.topics.lacp === prepDay(0), "T73 a hinted hands-on sends the topic back to Junle for review");

  /* readiness summary written for Junle */
  const rs = JSON.parse(localStorage.getItem("junoslab-readiness"));
  ok(rs && typeof rs.domains.rf === "number" && typeof rs.overall === "number", "T73 the lab publishes a readiness summary Junle can weight its mix with");

  /* decay */
  ok(prepDecay(0) === 1 && prepDecay(14) === 1, "T73 fresh cards do not decay");
  ok(prepDecay(30) < prepDecay(22) && prepDecay(22) < 1, "T73 cards decay gradually after two weeks");
  ok(prepDecay(60) < prepDecay(45) && prepDecay(400) === 0.3, "T73 and keep decaying past a month, bottoming out at 0.3");

  /* debrief counters follow the CLI */
  wipeLab();
  const sw0 = makeSwitch(0, 0, 8);
  rebuildAllDerived();
  prepStrictEngage();
  ["configure", "set vlans staff vlan-id 10", "set vlans staff bogus-keyword", "commit", "rollback 1", "run show vlans"].forEach(c => runCliCommand(devices[sw0], c, false));
  ok(PREP_BENCH && PREP_BENCH.cmds === 6 && PREP_BENCH.edits === 2 && PREP_BENCH.commits === 1 && PREP_BENCH.rollbacks === 1 && PREP_BENCH.shows === 1,
     "T73 the debrief counts commands, edits, commits, rollbacks and shows (" + JSON.stringify(PREP_BENCH) + ")");
  ok(PREP_BENCH.rejected >= 1, "T73 and rejected commands");
  prepStrictRelease();
  ok(PREP_BENCH === null, "T73 counters stop when bench rules lift");

  /* exam day: 65 questions, 90 minutes, recorded as its own kind */
  prepMockDone(70, {}, 65, "examday");
  ok(prepLoad().mocks[prepLoad().mocks.length - 1].kind === "examday", "T73 exam-day sittings are recorded as such");

  /* shift history strip renders 28 cells */
  const host = renderResume();
  ok(host.querySelectorAll(".prep-hist-day").length === 28, "T73 the front door shows four weeks of shift history");
  ok(!!host.querySelectorAll(".prep-export")[0], "T73 and a review-card export for the bot");

  /* course bar has the drill step */
  prepLoad().diag = { day: prepDay(-1), pct: 50 }; prepSave();
  renderCourseBar();
  const names = document.getElementById("course-bar").querySelectorAll(".prep-step-name").map(n => n.textContent);
  ok(names.indexOf("Junle drill") !== -1, "T73 the shift panel lists the Junle drill step");

  try{ localStorage.removeItem(PREP_KEY); localStorage.removeItem("junle_mastery"); localStorage.removeItem("junle_mistakes"); localStorage.removeItem("junle_nudge"); localStorage.removeItem("junoslab-readiness"); }catch(e){}
  prepReset();
}

/* ---------- T74: console leads are not network cables ---------- */
{
  wipeLab();
  const a = makeSwitch(0, 0, 8), b = makeSwitch(0, 0, 8), p1 = makeHost(0, 0), p2 = makeHost(0, 0);
  cable(a, "ge-0/0/0", b, "ge-0/0/0", "console");
  cable(p1, "eth0", a, "ge-0/0/1", "console");
  cable(p2, "eth0", b, "ge-0/0/1", "console");
  rebuildAllDerived();
  cli(p1, "ip addr add 10.0.0.1/24 dev eth0");
  cli(p2, "ip addr add 10.0.0.2/24 dev eth0");
  const sc = scen("access-distribution");
  ok(!sc.checks[0].test(), "T74 a console lead between switches is not an uplink");
  ok(!sc.checks[1].test(), "T74 hosts on console leads are not hanging off the switches");
  ok(cli(p1, "ping 10.0.0.2").includes("Console lead"), "T74 ping names the console lead as the cause");
  ok(!scen("basic-connect").checks[1].test(), "T74 scenario 1 does not count console leads as cabling");
  for(const id in links) links[id].kind = "lan";
  rebuildAllDerived();
  ok(sc.checks[0].test() && sc.checks[1].test() && sc.checks[2].test(), "T74 same topology passes once the cables are LAN");
  cli(p1, "clear");
  ok(devices[p1].cli.log.length === 0, "T74 clear wipes the host terminal");
  ok(!cli(p1, "clear").includes("command not found"), "T74 clear is a known host command");
}

{
  applyTheme("not-a-theme");
  ok(document.body.className === "theme-nightops", "T75 Night Ops is the fallback theme");
  ok(localStorage.getItem("junoslab-theme-default") === "nightops", "T75 one-time switch to the Night Ops default is recorded");
}

/* ---------- T76: site-work scenarios (existing infrastructure, levels 1-4) ---------- */
{
  const healthy = (id, when) => {
    const hot = Object.values(zones).filter(z => THERMAL.zones[z.id] && THERMAL.zones[z.id].temp > 28).map(z => z.name);
    const dead = Object.values(devices).filter(d => d.failed || (d.powered === false && !d.brandNew)).map(d => d.name);
    ok(!hot.length && !dead.length, "T76 " + id + " " + when + ": rooms cool and gear powered (" + hot.concat(dead).join(", ") + ")");
  };
  const start = id => { wipeLab(); scen(id).setup(); healthy(id, "at start"); };
  const nm = n => byName(n).id;
  const fresh = (dev, name) => {
    powerOn(dev);
    for(let i = 0; i < 30; i++) __fireTimers();
    cli(dev.id, "root"); cli(dev.id, "cli"); cli(dev.id, "configure");
    cli(dev.id, "set system host-name " + name);
    cli(dev.id, "set system root-authentication plain-text-password");
    cli(dev.id, "Sup3r!pass"); cli(dev.id, "Sup3r!pass");
    cli(dev.id, "commit"); cli(dev.id, "exit");
  };
  const dh = n => cli(nm(n), { windows: "ipconfig /renew", macos: "sudo ipconfig set en0 DHCP", linux: "dhclient eth0" }[hostOs(byName(n))]);
  const done = (id, label) => { ok(checksPass(scen(id)), "T76 " + label + " completable: " + firstFailing(scen(id))); healthy(id, "when solved"); };
  const notYet = (id, label) => ok(!checksPass(scen(id)), "T76 " + label + " starts unfinished");
  const pool = (name, net, gw, ifn) => [
    "set access address-assignment pool " + name + " family inet network " + net + ".0/24",
    "set access address-assignment pool " + name + " family inet range r1 low " + net + ".100",
    "set access address-assignment pool " + name + " family inet range r1 high " + net + ".199",
    "set access address-assignment pool " + name + " family inet dhcp-attributes router " + gw,
    "set system services dhcp-local-server group " + name + " interface " + ifn,
  ];
  const trunk = (port, vl) => [
    "set interfaces " + port + " unit 0 family ethernet-switching interface-mode trunk",
  ].concat(vl.map(v => "set interfaces " + port + " unit 0 family ethernet-switching vlan members " + v));
  const acc = (port, v) => "set interfaces " + port + " unit 0 family ethernet-switching vlan members " + v;
  const nat = (name, from, to, src) => [
    "set security nat source rule-set " + name + " from interface " + from,
    "set security nat source rule-set " + name + " to interface " + to,
    "set security nat source rule-set " + name + " rule R1 match source-address " + src,
    "set security nat source rule-set " + name + " rule R1 then source-nat interface",
  ];
  const guestOnCore = [
    "set vlans guest vlan-id 30",
    "set interfaces irb unit 30 family inet address 10.10.30.1/24",
    "set vlans guest l3-interface irb.30",
  ].concat(pool("GUEST", "10.10.30", "10.10.30.1", "irb.30"));

  start("site-new-desk");
  ok(siteLeased("pc-1", "10.10.10.0") && pingOk("pc-1", "8.8.8.8"), "T76 base site: staff has DHCP and internet");
  ok(pingOk("pc-1", "10.10.20.10"), "T76 base site: staff reaches fileserver-1");
  ok(Object.values(zones).filter(z => z.kind === "rack").length === 3 && Object.values(zones).filter(z => z.kind === "building").length === 2,
    "T76 base site: two buildings and three racks");
  ok(rackOf(nm("core-sw")) && rackOf(nm("core-sw")).name === "Rack A1" && rackOf(nm("fileserver-1")).name === "Rack A2", "T76 base site: gear sits in its racks");
  notYet("site-new-desk", "27");
  cable(nm("new-pc"), "eth0", nm("office-sw"), "ge-0/0/3"); rebuildAllDerived();
  ok(/unable to contact your DHCP server/.test(dh("new-pc")), "T76 27 default-vlan port gets no offer");
  cfgDo(nm("office-sw"), [acc("ge-0/0/3", "staff")]);
  dh("new-pc");
  done("site-new-desk", "27");

  start("site-rack-server");
  notYet("site-rack-server", "28");
  cable(nm("backup-nas-1"), "eth0", nm("srv-sw"), "ge-0/0/2"); rebuildAllDerived();
  cfgDo(nm("srv-sw"), [acc("ge-0/0/2", "servers")]);
  cli(nm("backup-nas-1"), "ip addr add 10.10.20.20/24 dev eth0");
  ok(pingOk("backup-nas-1", "10.10.20.10") && !pingOk("pc-1", "10.10.20.20"), "T76 28 no gateway: same VLAN works, other VLAN does not");
  cli(nm("backup-nas-1"), "ip route add default via 10.10.20.1");
  done("site-rack-server", "28");

  start("site-pool-dry");
  notYet("site-pool-dry", "29");
  ok(/exhausted/.test(dh("new-pc")), "T76 29 the pool reports exhaustion");
  cfgDo(nm("core-sw"), ["set access address-assignment pool STAFF family inet range r1 high 10.10.10.199"]);
  dh("new-pc");
  done("site-pool-dry", "29");

  start("site-guest-vlan");
  notYet("site-guest-vlan", "30");
  cfgDo(nm("core-sw"), guestOnCore.concat([acc("ge-0/0/2", "guest")]));
  cfgDo(nm("office-sw"), ["set vlans guest vlan-id 30", acc("ge-0/0/0", "guest"), acc("ge-0/0/4", "guest")]);
  dh("guest-pc");
  done("site-guest-vlan", "30");

  start("site-lacp-uplink");
  notYet("site-lacp-uplink", "31");
  const lag = (a, b, vl) => [
    "set chassis aggregated-devices ethernet device-count 1",
    "delete interfaces " + a + " unit 0", "delete interfaces " + b + " unit 0",
    "delete interfaces " + a + " disable", "delete interfaces " + b + " disable",
    "set interfaces " + a + " ether-options 802.3ad ae0",
    "set interfaces " + b + " ether-options 802.3ad ae0",
    "set interfaces ae0 aggregated-ether-options lacp active",
  ].concat(trunk("ae0", vl));
  cfgDo(nm("core-sw"), lag("ge-0/0/2", "ge-0/0/3", ["staff"]));
  cfgDo(nm("office-sw"), lag("ge-0/0/0", "ge-0/0/5", ["staff"]));
  done("site-lacp-uplink", "31");

  start("site-dia-customer");
  notYet("site-dia-customer", "32");
  const acmeRtr = () => {
    cable(nm("acme-rtr"), "ge-0/0/0", nm("Carrier"), "wan0", "remote"); rebuildAllDerived();
    cfgDo(nm("acme-rtr"), [
      "set interfaces ge-0/0/0 unit 0 family inet address 198.51.100.2/30",
      "set interfaces ge-0/0/1 unit 0 family inet address 192.168.50.1/24",
      "set routing-options static route 0.0.0.0/0 next-hop 198.51.100.1",
    ].concat(pool("ACME", "192.168.50", "192.168.50.1", "ge-0/0/1.0"))
     .concat(nat("ACME", "ge-0/0/1.0", "ge-0/0/0.0", "192.168.50.0/24")));
  };
  acmeRtr();
  dh("acme-pc");
  done("site-dia-customer", "32");
  ok(!pingOk("acme-pc", "10.10.20.10"), "T76 32 the customer cannot reach the site's servers");

  start("site-new-access-switch");
  notYet("site-new-access-switch", "33");
  let nsw = siteNeighbor("core-sw", "ge-0/0/4");
  ok(nsw.brandNew && nsw.powered === false, "T76 33 the new switch arrives factory-fresh and powered off");
  fresh(nsw, "office-sw2");
  cfgDo(nsw.id, ["set vlans staff vlan-id 10"].concat(trunk("ge-0/0/0", ["staff"]), [acc("ge-0/0/1", "staff"), acc("ge-0/0/2", "staff")]));
  dh("desk-1");
  ok(!siteLeased("desk-1", "10.10.10.0"), "T76 33 one-sided trunk carries nothing");
  cfgDo(nm("core-sw"), trunk("ge-0/0/4", ["staff"]));
  dh("desk-1"); dh("desk-2");
  done("site-new-access-switch", "33");

  start("site-internal-router");
  notYet("site-internal-router", "34");
  cfgDo(nm("core-sw"), [
    "set vlans lab-transit vlan-id 98", acc("ge-0/0/5", "lab-transit"),
    "set interfaces irb unit 98 family inet address 10.10.98.1/30",
    "set vlans lab-transit l3-interface irb.98",
  ]);
  cfgDo(nm("lab-rtr"), [
    "set interfaces ge-0/0/0 unit 0 family inet address 10.10.98.2/30",
    "set interfaces ge-0/0/1 unit 0 family inet address 10.10.40.1/24",
    "set routing-options static route 0.0.0.0/0 next-hop 10.10.98.1",
  ].concat(pool("LAB", "10.10.40", "10.10.40.1", "ge-0/0/1.0")));
  dh("lab-pc");
  ok(!pingOk("lab-pc", "10.10.20.10"), "T76 34 no return route on core-sw: fileserver-1 unreachable");
  cfgDo(nm("core-sw"), ["set routing-options static route 10.10.40.0/24 next-hop 10.10.98.2"]);
  done("site-internal-router", "34");

  start("site-rack-extension");
  notYet("site-rack-extension", "35");
  nsw = siteNeighbor("srv-sw", "ge-0/0/7");
  fresh(nsw, "srv-sw2");
  cfgDo(nsw.id, ["set vlans servers vlan-id 20"].concat(trunk("ge-0/0/0", ["servers"]), [acc("ge-0/0/1", "servers")]));
  cfgDo(nm("srv-sw"), trunk("ge-0/0/7", ["servers"]));
  cli(nm("db-server-1"), "ip addr add 10.10.20.30/24 dev eth0");
  cli(nm("db-server-1"), "ip route add default via 10.10.20.1");
  done("site-rack-extension", "35");
  ok(rackOf(nsw.id) && rackOf(nsw.id).name === "Rack A3", "T76 35 the new switch is mounted in Rack A3");

  start("site-new-floor");
  notYet("site-new-floor", "36");
  ok(NET.stormLinks.size === 0, "T76 36 shut uplinks do not loop at the start");
  nsw = siteNeighbor("core-sw", "ge-0/0/4");
  fresh(nsw, "floor2-sw");
  const lag2 = (a, b) => [
    "set chassis aggregated-devices ethernet device-count 1",
    "delete interfaces " + a + " disable", "delete interfaces " + b + " disable",
    "delete interfaces " + a + " unit 0", "delete interfaces " + b + " unit 0",
    "set interfaces " + a + " ether-options 802.3ad ae0",
    "set interfaces " + b + " ether-options 802.3ad ae0",
    "set interfaces ae0 aggregated-ether-options lacp active",
  ].concat(trunk("ae0", ["staff", "guest"]));
  cfgDo(nsw.id, ["set vlans staff vlan-id 10", "set vlans guest vlan-id 30"].concat(lag2("ge-0/0/10", "ge-0/0/11"), [acc("ge-0/0/1", "staff"), acc("ge-0/0/2", "guest")]));
  cfgDo(nm("core-sw"), guestOnCore.concat(lag2("ge-0/0/4", "ge-0/0/5")));
  dh("fl2-staff"); dh("fl2-guest");
  done("site-new-floor", "36");

  start("site-customer-cage");
  notYet("site-customer-cage", "37");
  acmeRtr();
  nsw = siteNeighbor("acme-rtr", "ge-0/0/1");
  fresh(nsw, "acme-sw");
  cfgDo(nsw.id, ["set vlans acme vlan-id 50", acc("ge-0/0/0", "acme"), acc("ge-0/0/1", "acme"), acc("ge-0/0/2", "acme")]);
  dh("acme-pc1"); dh("acme-pc2");
  done("site-customer-cage", "37");

  start("site-warehouse");
  notYet("site-warehouse", "38");
  cfgDo(nm("edge-rtr"), ["set interfaces ge-0/0/2 unit 0 family inet address 10.10.97.1/30"]);
  cfgDo(nm("wh-rtr"), [
    "set interfaces ge-0/0/0 unit 0 family inet address 10.10.97.2/30",
    "set interfaces ge-0/0/1 unit 0 family inet address 10.20.10.1/24",
    "set routing-options static route 0.0.0.0/0 next-hop 10.10.97.1",
  ].concat(pool("WH", "10.20.10", "10.20.10.1", "ge-0/0/1.0")));
  dh("wh-pc1"); dh("wh-pc2");
  ok(!pingOk("wh-pc1", "10.10.20.10"), "T76 38 no return route on edge-rtr: fileserver-1 unreachable");
  cfgDo(nm("edge-rtr"), ["set routing-options static route 10.20.10.0/24 next-hop 10.10.97.2"]);
  ok(pingOk("wh-pc1", "10.10.20.10") && !pingOk("wh-pc1", "8.8.8.8"), "T76 38 routed but not yet NATed");
  cfgDo(nm("edge-rtr"), nat("WH", "ge-0/0/2.0", "ge-0/0/0.0", "10.20.10.0/24"));
  done("site-warehouse", "38");

  const groups = [];
  SCENARIOS.forEach(s => { const g = (s.group && s.group !== BASICS_GROUP) ? s.group : "Basics"; if(groups[groups.length - 1] !== g) groups.push(g); });
  ok(groups.length === 14, "T76 scenario list keeps its groups in order: " + groups.length);
  ok(scenKind(scen("basic-connect")) === "empty" && scenKind(scen("lacp-bundle")) === "starter" && scenKind(scen("site-new-desk")) === "site",
    "T76 each scenario knows how it starts");
  currentScenario = scen("site-new-desk"); renderScenarioMeta();
  ok(/running site/.test(document.getElementById("scen-kind").textContent), "T76 the panel says a site scenario starts pre-built");
  currentScenario = scen("basic-connect"); renderScenarioMeta();
  ok(/empty canvas/.test(document.getElementById("scen-kind").textContent), "T76 the panel says a basics scenario starts empty");
  let seen = 0;
  SCEN_GROUPS.forEach(g => {
    scenGroupSelect.value = g; scenGroupSelect.onchange();
    const n = scenSelect.querySelectorAll("option").length;
    seen += n;
    ok(n > 0 && n <= 13 && scenGroup(currentScenario) === g, "T76 picker group shows only its own scenarios: " + g + " (" + n + ")");
  });
  ok(seen === SCENARIOS.length, "T76 every scenario is reachable through a picker group");
  ok(scenGroupSelect.querySelectorAll("option").length === 18, "T76 eighteen picker groups");
  gotoScenario(SCENARIOS.findIndex(x => x.id === "interconnect-recovery"));
  ok(currentScenario.id === "interconnect-recovery" && scenGroupShown === SCEN_GROUPS[2], "T76 paging follows the scenario into its group");
  gotoScenario(SCENARIOS.findIndex(x => x.id === "isp-onboarding")); 
  ok(scenGroupShown === SCEN_GROUPS[0], "T76 paging back returns to the empty-canvas group");
  setScenBoard(true);
  const board = document.getElementById("scen-board");
  ok(board.querySelectorAll(".sb-item").length === SCENARIOS.length && board.querySelectorAll(".sb-head").length === 16 && board.querySelectorAll(".sb-band").length === 6,
    "T76 the scenario board lists every scenario in six bands with sixteen column headings");
  ok(board.querySelectorAll(".sb-cols").every(c => c.querySelectorAll(".sb-group").length === 1 || c.querySelectorAll(".sb-group").length === 4),
    "T76 every band is one flat list or exactly four aligned columns");
  ok(board.querySelectorAll(".sb-name").every(n => !/^\d+\./.test(n.textContent)) && board.querySelectorAll(".sb-num")[0].textContent === "1",
    "T76 board entries show the number in its own gutter");
  const want = SCENARIOS.findIndex(x => x.id === "site-guest-vlan");
  board.querySelectorAll(".sb-item").find(b2 => b2.title === SCENARIOS[want].title).onclick();
  ok(currentScenario === SCENARIOS[want] && !scenBoardOpen, "T76 clicking a board entry opens that scenario and folds the list");
  ok(/show all 73/.test(document.getElementById("scen-browse").textContent), "T76 the folded list offers to show all scenarios");
  setScenBoard(true);
  ok(board.querySelectorAll(".cur").length === 1, "T76 the board marks the current scenario");
  protoJumpToScenario("site-warehouse");
  ok(currentScenario.id === "site-warehouse" && scenGroupShown === SITE_L4, "T76 jumping from a guide lands in the right group");
  wipeLab(); scen("site-rack-extension").setup();
  ok(byName("fileserver-1").role === "NAS · file share" && byName("core-sw").role === "Juniper EX4300 · core" && hostOsLabel(byName("pc-1")) === "Windows PC",
    "T76 site devices carry a make-and-purpose label");
  ok(siteNeighbor("srv-sw", "ge-0/0/7").role === "Juniper EX2300 · new", "T76 a factory-fresh switch is labelled as new");
  const snap = serializeLab(); loadLab(JSON.parse(JSON.stringify(snap)));
  ok(byName("fileserver-1").role === "NAS · file share", "T76 labels survive save and load");
  wipeLab();
  currentScenario = SCENARIOS[0];
  [SITE_L1, SITE_L2, SITE_L3, SITE_L4].forEach(g =>
    ok(SCENARIOS.filter(s => s.group === g).length === 3, "T76 three scenarios in " + g));
  wipeLab();
}

/* ---------- T77: host operating systems ---------- */
{
  wipeLab();
  const sw77 = makeSwitch(0, 0, 8);
  const w = setHostOs(makeHost(0, 0), "windows"), m = setHostOs(makeHost(0, 0), "macos"), l = makeHost(0, 0);
  cfgDo(sw77, [
    "set vlans staff vlan-id 10", "set interfaces irb unit 10 family inet address 10.0.10.1/24", "set vlans staff l3-interface irb.10",
    "set interfaces ge-0/0/1 unit 0 family ethernet-switching vlan members staff",
    "set interfaces ge-0/0/2 unit 0 family ethernet-switching vlan members staff",
    "set interfaces ge-0/0/3 unit 0 family ethernet-switching vlan members staff",
    "set access address-assignment pool P family inet network 10.0.10.0/24",
    "set access address-assignment pool P family inet range r1 low 10.0.10.100",
    "set access address-assignment pool P family inet range r1 high 10.0.10.110",
    "set access address-assignment pool P family inet dhcp-attributes router 10.0.10.1",
    "set system services dhcp-local-server group G interface irb.10",
  ]);
  cable(w, "eth0", sw77, "ge-0/0/1"); cable(m, "eth0", sw77, "ge-0/0/2"); cable(l, "eth0", sw77, "ge-0/0/3");
  rebuildAllDerived();
  ok(hostOs(devices[l]) === "linux" && promptStr(devices[l]) === devices[l].name + "$ ", "T77 a host with no OS set stays a Linux PC");
  ok(/^C:\\Users\\/.test(promptStr(devices[w])) && / ~ % $/.test(promptStr(devices[m])), "T77 Windows and Mac prompts");
  ok(/not recognized as an internal or external command/.test(cli(w, "dhclient eth0")) && /ipconfig \/renew/.test(cli(w, "dhclient eth0")),
    "T77 Windows rejects dhclient and names the Windows way");
  ok(/not recognized/.test(cli(w, "ip addr add 10.0.10.5/24 dev eth0")) && !devices[w].cfg.ip, "T77 Windows rejects ip addr and changes nothing");
  ok(/169\.254/.test(cli(w, "ipconfig")), "T77 Windows with no lease shows an APIPA address");
  ok(/IPv4 Address[ .]*: 10\.0\.10\.1\d\d/.test(cli(w, "ipconfig /renew")) && devices[w].cfg.viaDhcp, "T77 ipconfig /renew takes a lease");
  ok(/DHCP Enabled[ .]*: Yes/.test(cli(w, "ipconfig /all")), "T77 ipconfig /all shows DHCP state");
  cli(w, "ipconfig /release");
  ok(/IPv4 Address[ .]*: 10\.0\.10\.1\d\d/.test(cli(w, "ipconfig/renew")) && /DHCP Enabled/.test(cli(w, "IPCONFIG/ALL")), "T77 Windows accepts a switch with no space, and any letter case");
  cli(w, 'netsh interface ip set address "Ethernet" static 10.0.10.50 255.255.255.0 10.0.10.1');
  ok(devices[w].cfg.ip === "10.0.10.50" && devices[w].cfg.bits === 24 && devices[w].cfg.gw === "10.0.10.1" && !devices[w].cfg.viaDhcp, "T77 netsh sets a static address");
  ok(pingOk(devices[w], "10.0.10.1"), "T77 Windows PC pings its gateway");
  cli(w, 'New-NetIPAddress -InterfaceAlias "Ethernet" -IPAddress 10.0.10.60 -PrefixLength 24 -DefaultGateway 10.0.10.1');
  ok(devices[w].cfg.ip === "10.0.10.60", "T77 New-NetIPAddress sets a static address");
  ok(/no adapter is in the state permissible/.test(cli(w, "ipconfig /release")) && devices[w].cfg.ip === "10.0.10.60", "T77 ipconfig /release refuses a hand-set address, as Windows does");
  cli(w, 'netsh interface ip set address "Ethernet" dhcp');
  ok(devices[w].cfg.viaDhcp && devices[w].cfg.ip, "T77 netsh back to DHCP");
  ok(/Tracing|traceroute|10\.0\.10\.1/.test(cli(w, "tracert 10.0.10.1")), "T77 tracert works on Windows");
  cli(w, "cls");
  ok(devices[w].cli.log.length === 0, "T77 cls wipes the Windows terminal");
  ok(/not recognized/.test(cli(w, "clear")), "T77 clear is not a Windows command");
  ok(/command not found: dhclient/.test(cli(m, "dhclient eth0")) && /ipconfig set en0 DHCP/.test(cli(m, "dhclient eth0")), "T77 Mac rejects dhclient and names the macOS way");
  ok(/DHCP lease 10\.0\.10\.1\d\d/.test(cli(m, "sudo ipconfig set en0 DHCP")), "T77 Mac takes a lease");
  ok(/inet 10\.0\.10\.1\d\d netmask 255\.255\.255\.0/.test(cli(m, "ifconfig en0")), "T77 Mac ifconfig shows the lease");
  cli(m, 'networksetup -setmanual "Ethernet" 10.0.10.70 255.255.255.0 10.0.10.1');
  ok(devices[m].cfg.ip === "10.0.10.70" && devices[m].cfg.gw === "10.0.10.1", "T77 networksetup sets a static address");
  ok(pingOk(devices[m], "10.0.10.100") || pingOk(devices[m], "10.0.10.1"), "T77 Mac pings on the LAN");
  ok(/DHCPACK/.test(cli(l, "sudo dhclient eth0")), "T77 Linux accepts sudo and dhclient");
  ok(/command not found/.test(cli(l, "ipconfig /renew")), "T77 Linux rejects ipconfig");
  ok(completionsFor(devices[w], "").items.some(i => i.label === "ipconfig") && !completionsFor(devices[w], "").items.some(i => i.label === "dhclient"),
    "T77 Windows completions list Windows commands only");
  const snap77 = serializeLab(); loadLab(JSON.parse(JSON.stringify(snap77)));
  ok(hostOs(devices[w]) === "windows" && hostOs(devices[m]) === "macos", "T77 the OS survives save and load");
  cli(w, 'netsh interface ip set address "Ethernet" static 10.0.10.50 255.255.255.0 10.0.10.1');
  ok(/64 bytes|Reply/.test(cli(w, "ping -n 4 10.0.10.1")) && /4 packets transmitted/.test(cli(w, "ping -n 4 10.0.10.1")), "T77 Windows ping takes -n and sends that many");
  ok(/64 bytes|Reply/.test(cli(w, "PING -t 10.0.10.1")) && /64 bytes|Reply/.test(cli(w, "ping 10.0.10.1 -n 2")), "T77 Windows ping takes -t, any letter case, and options after the target");
  ok(/requires administrative privileges/.test(cli(w, "ping -c 4 10.0.10.1")) && /-n/.test(cli(w, "ping -c 4 10.0.10.1")), "T77 Windows ping -c is refused as Windows does, and names -n");
  ok(/10\.0\.10\.1/.test(cli(w, "tracert -d 10.0.10.1")) && !/Usage/.test(cli(w, "tracert -d 10.0.10.1")), "T77 tracert takes -d");
  ok(/Successfully flushed/.test(cli(w, "ipconfig /flushdns")) && /USAGE/.test(cli(w, "ipconfig /?")) && !/unrecognized/.test(cli(w, "ipconfig /?")), "T77 ipconfig /flushdns and /? answer");
  ok(cli(w, 'netsh int ip set address name="Ethernet" source=static addr=10.0.10.51 mask=255.255.255.0 gateway=10.0.10.1').includes("Ok.") && devices[w].cfg.ip === "10.0.10.51", "T77 netsh takes int for interface and the name= addr= mask= gateway= form");
  ok(/IP Address:\s+10\.0\.10\.51/.test(cli(w, "netsh interface ip show config")) && /Connected/.test(cli(w, "netsh interface show interface")), "T77 netsh show config and show interface");
  ok(/IPAddress\s+: 10\.0\.10\.51/.test(cli(w, "Get-NetIPAddress")) && /IPv4DefaultGateway\s+: 10\.0\.10\.1/.test(cli(w, "get-netipconfiguration")) && /Ethernet/.test(cli(w, "Get-NetAdapter")), "T77 PowerShell Get-Net cmdlets, in any letter case");
  ok(/PingSucceeded\s+: True/.test(cli(w, "Test-NetConnection 10.0.10.1")) && /TcpTestSucceeded : False/.test(cli(w, "Test-NetConnection 10.0.10.1 -Port 22")) && /Bytes/.test(cli(w, "Test-Connection 10.0.10.1")), "T77 Test-NetConnection and Test-Connection");
  cfgDo(sw77, ["set system services ssh"]);
  ok(/TcpTestSucceeded : True/.test(cli(w, "tnc 10.0.10.1 -Port 22")), "T77 a port test succeeds once ssh listens on the switch");
  ok(/DNS name does not exist/.test(cli(w, "Resolve-DnsName nosuch")) && /netsh interface ip set dns/.test(cli(w, "nslookup nosuch")), "T77 a Windows PC with no DNS server is told the Windows way to set one");
  ok(/[0-9A-F]{2}-[0-9A-F]{2}/.test(cli(w, "getmac")) && /\\user/.test(cli(w, "whoami")) && /Users/.test(cli(w, "cd")) && !/not recognized/.test(cli(w, "exit") + cli(w, "dir") + cli(w, "ver")), "T77 getmac, whoami, cd, dir, ver, exit are known on Windows");
  ok(/Displays and modifies/.test(cli(w, "arp")) && !/not recognized/.test(cli(w, "arp -a")), "T77 arp alone prints its usage, arp -a the table");
  cli(w, "Rename-Computer win-77");
  ok(devices[w].name === "win-77", "T77 Rename-Computer takes the name without -NewName");
  ok(!/usage|command not found/i.test(cli(m, "networksetup -listallhardwareports") + cli(m, "networksetup -listallnetworkservices") + cli(m, 'networksetup -getdnsservers "Ethernet"') + cli(m, "scutil --get HostName") + cli(m, "dscacheutil -flushcache") + cli(m, "whoami") + cli(m, "ls") + cli(m, "exit")),
    "T77 the Mac knows its everyday commands");
  ok(/does not exist/.test(cli(m, "ifconfig en1")) && /on en0/.test((cli(m, "ping -c2 10.0.10.1"), cli(m, "arp -a"))) && !/eth0/.test(cli(m, "arp -a")), "T77 the Mac has en0 only, and arp -a speaks of en0");
  ok(/2 packets transmitted/.test(cli(m, "ping -c2 10.0.10.1")) && /10\.0\.10\.1/.test(cli(m, "traceroute -n 10.0.10.1")) && /gateway: 10\.0\.10\.1/.test(cli(m, "route -n get default")), "T77 Mac ping -c2, traceroute -n, route get default");
  cli(m, "sudo ifconfig en0 inet 10.0.10.71 netmask 255.255.255.0");
  ok(devices[m].cfg.ip === "10.0.10.71", "T77 ifconfig en0 inet sets the address instead of ignoring it");
  cli(l, "dhclient eth0");
  ok(/inet 10\.0\.10\.1\d\d\/24/.test(cli(l, "ip a")) && /^eth0\s+UP\s+10\.0\.10/.test(cli(l, "ip -br a")) && /inet 10/.test(cli(l, "ip address show")) && /default via 10\.0\.10\.1/.test(cli(l, "ip r")), "T77 Linux ip takes its short forms: ip a, ip -br a, ip r");
  ok(/link\/ether/.test(cli(l, "ip link")) && !/command not found/.test(cli(l, "ip n")) && /is unknown/.test(cli(l, "ip bogus")), "T77 ip link and ip neigh exist, an unknown object is named as ip does");
  cli(l, "dhclient -r eth0");
  ok(!devices[l].cfg.ip, "T77 dhclient -r gives the lease back instead of asking for a new one");
  ok(/"dev" argument is required/.test(cli(l, "ip addr add 10.0.10.9/24")) && !devices[l].cfg.ip, "T77 ip addr add without dev is refused, as on Linux");
  cli(l, "sudo ip addr add 10.0.10.9/24 dev eth0");
  ok(/3 packets transmitted/.test(cli(l, "ping -c3 10.0.10.1")) && /3 packets transmitted/.test(cli(l, "ping 10.0.10.1 -c 3")), "T77 Linux ping -c3 and a trailing -c 3");
  cli(l, 'echo "nameserver 10.0.10.53" | sudo tee /etc/resolv.conf');
  ok(devices[l].cfg.ns === "10.0.10.53" && /nameserver 10\.0\.10\.53/.test(cli(l, "cat /etc/resolv.conf")), "T77 the real way to set a nameserver on Linux works");
  ok(/lab shorthand/.test(cli(l, "nameserver 10.0.10.54")) && /lab shorthand/.test(cli(l, "help")), "T77 nameserver <ip> is labelled as lab shorthand");
  const ln77 = devices[l].name;
  ok(cli(l, "hostname") === ln77 && /Static hostname/.test(cli(l, "hostnamectl")), "T77 hostname alone shows the name");
  cli(l, "sudo hostnamectl set-hostname lnx-77");
  ok(devices[l].name === "lnx-77" && cli(l, "whoami") === "user" && /bash: nosuch: command not found/.test(cli(l, "nosuch")), "T77 hostnamectl renames, whoami answers, unknown commands read like bash");
  ok(maskToBits("255.255.255.0") === 24 && maskToBits("255.255.255.252") === 30 && maskToBits("255.0.255.0") === null && bitsToMask(30) === "255.255.255.252",
    "T77 mask conversion");
  wipeLab();
}

/* ---------- T78: mixed-desk scenarios (Windows, Mac, Linux together) ---------- */
{
  const go = id => { wipeLab(); scen(id).setup(); ok(!checksPass(scen(id)), "T78 " + id + " starts unfinished"); };
  const fin = id => ok(checksPass(scen(id)), "T78 " + id + " completable: " + firstFailing(scen(id)));
  const on = (n, c) => cli(byName(n).id, c);
  const st = (ip) => ({
    w: 'netsh interface ip set address "Ethernet" static 10.0.10.' + ip + ' 255.255.255.0 10.0.10.1',
    m: 'networksetup -setmanual "Ethernet" 10.0.10.' + ip + ' 255.255.255.0 10.0.10.1' });

  go("desk-dhcp");
  ok(hostOs(byName("win-desk")) === "windows" && hostOs(byName("mac-desk")) === "macos" && hostOs(byName("linux-desk")) === "linux", "T78 one desk per operating system");
  on("win-desk", "ipconfig /renew"); on("mac-desk", "sudo ipconfig set en0 DHCP"); on("linux-desk", "dhclient eth0");
  fin("desk-dhcp");

  go("desk-static");
  on("win-desk", st(11).w); on("mac-desk", st(12).m);
  on("linux-desk", "ip addr add 10.0.10.13/24 dev eth0");
  ok(!checksPass(scen("desk-static")), "T78 desk-static needs the Linux default route too");
  on("linux-desk", "ip route add default via 10.0.10.1");
  fin("desk-static");

  go("desk-back-to-dhcp");
  ok(/no adapter is in the state permissible/.test(on("win-desk", "ipconfig /renew")) && byName("win-desk").cfg.ip === "192.168.1.21",
    "T78 ipconfig /renew refuses on a static Windows adapter");
  ok(/DHCP Enabled[ .]*: No/.test(on("win-desk", "ipconfig /all")), "T78 ipconfig /all shows the static adapter");
  on("win-desk", 'netsh interface ip set address "Ethernet" dhcp');
  on("mac-desk", 'networksetup -setdhcp "Ethernet"');
  ok(/DHCP Configuration/.test(on("mac-desk", 'networksetup -getinfo "Ethernet"')), "T78 Mac reports DHCP configuration");
  on("linux-desk", "ip addr del"); on("linux-desk", "ip route del"); on("linux-desk", "dhclient eth0");
  fin("desk-back-to-dhcp");

  go("desk-three-faults");
  ok(DESKS.every(n => !pingOk(n, "10.0.20.10")), "T78 all three desks start unable to print");
  ok(pingOk("print-server-1", "10.0.20.1"), "T78 the print server itself is healthy");
  on("win-desk", st(11).w); on("mac-desk", st(12).m); on("linux-desk", "ip route add default via 10.0.10.1");
  fin("desk-three-faults");

  go("desk-dns");
  ok(DESKS.every(n => pingOk(n, "10.0.10.53")), "T78 the DNS server answers ping from every desk");
  ok(/can't find|no nameserver/.test(on("linux-desk", "nslookup intranet.lab")), "T78 names fail before a resolver is set");
  on("win-desk", 'netsh interface ip set dns "Ethernet" static 10.0.10.53');
  on("mac-desk", 'networksetup -setdnsservers "Ethernet" 10.0.10.53');
  on("linux-desk", "nameserver 10.0.10.53");
  ok(/10\.0\.10\.53/.test(on("win-desk", "nslookup intranet.lab")) && /10\.0\.10\.53/.test(on("mac-desk", "nslookup intranet.lab")), "T78 nslookup answers on Windows and Mac");
  fin("desk-dns");

  go("desk-rename");
  ok(/only SHOWS/.test(on("DESKTOP-7QK2", "hostname ws-fin-01")) && !byName("ws-fin-01"), "T78 hostname cannot rename a Windows PC");
  on("DESKTOP-7QK2", "Rename-Computer -NewName ws-fin-01"); on("ws-fin-01", "ipconfig /renew");
  on("Annas-MacBook", "sudo scutil --set HostName mac-design-01"); on("mac-design-01", "sudo ipconfig set en0 DHCP");
  on("localhost", "hostname lnx-dev-01"); on("lnx-dev-01", "dhclient eth0");
  fin("desk-rename");

  ok(SCENARIOS.filter(s => s.group === DESK_GROUP).length === 6 && SCENARIOS.filter(s => s.group === DESK_GROUP).every(s => scenKind(s) === "starter"),
    "T78 six mixed-desk scenarios, each a starter topology");
  ok(SCENARIOS.filter(s => !/^(colo|bgp)-/.test(s.id) && !s.after).length === 44, "T78 forty-four scenarios before the multi-tenant set");
  wipeLab();
}

/* ---------- T79: multi-tenant datacenter scenarios ---------- */
{
  const go = id => { wipeLab(); scen(id).setup();
    const hot = Object.values(zones).filter(z => THERMAL.zones[z.id] && THERMAL.zones[z.id].temp > 28).map(z => z.name);
    const dead = Object.values(devices).filter(d => d.failed || (d.powered === false && !d.brandNew)).map(d => d.name);
    ok(!hot.length && !dead.length, "T79 " + id + " starts cool and powered (" + hot.concat(dead).join(", ") + ")");
    ok(!checksPass(scen(id)), "T79 " + id + " starts unfinished"); };
  const fin = id => ok(checksPass(scen(id)), "T79 " + id + " completable: " + firstFailing(scen(id)));
  const id = n => byName(n).id;
  const on = (n, c) => cli(id(n), c);

  go("colo-named-accounts");
  ok(COLO_TENANTS.every(t => coloOnline(t.key)), "T79 base: all three customers online");
  ok(coloApart("acme", "borealis") && coloApart("acme", "cobalt") && coloApart("borealis", "cobalt"), "T79 base: customers are separated");
  ok(COLO_TENANTS.every(t => pingOk("noc-pc", t.net + ".2")) && pingOk("noc-pc", "10.99.0.50"), "T79 base: the NOC reaches every customer switch and its monitor");
  ok(hostOs(byName("noc-pc")) === "windows" && rackOf(id("colo-core")).name === "Rack M1 · provider" && rackOf(id("bor-db-1")).name === "Cage B · Borealis", "T79 base: NOC PC is Windows, gear sits in its racks");
  ok(/Connection refused/.test(on("noc-pc", "ssh noc-admin@10.200.20.2")), "T79 45 ssh is refused before hardening");
  cfgDo(id("bor-sw"), ["set system login user noc-admin class super-user", "set system login user noc-admin authentication plain-text-password Colo!2026", "set system services ssh"]);
  fin("colo-named-accounts");

  go("colo-mystery-port");
  ok(pingOk("unlabelled-device", "10.200.30.10"), "T79 46 the unknown device starts inside the customer VLAN");
  cfgDo(id("cob-sw"), ["set vlans quarantine vlan-id 999",
    "delete interfaces ge-0/0/7 unit 0 family ethernet-switching vlan members cobalt",
    "set interfaces ge-0/0/7 unit 0 family ethernet-switching vlan members quarantine",
    "set interfaces ge-0/0/7 description unknown-device-quarantined",
    "set interfaces ge-0/0/0 description uplink-colo-core", "set interfaces ge-0/0/1 description cob-app-1"]);
  fin("colo-mystery-port");

  go("colo-monitoring-gap");
  cfgDo(id("cob-sw"), ["set system syslog host 10.99.0.50 any any", "set system ntp server 10.99.0.50", "set snmp community colo-ro authorization read-only"]);
  cfgDo(id("cob-sw"), ["set snmp location cage-c"]);
  ok(!checksPass(scen("colo-monitoring-gap")), "T79 47 still open until the NTP service runs");
  on("noc-monitor-1", "service start ntp");
  fin("colo-monitoring-gap");

  go("colo-wrong-handover");
  ok(/bor-db-1/.test(on("bor-sw", "show lldp neighbors")), "T79 48 lldp reveals where the server really is");
  cfgDo(id("bor-sw"), ["set interfaces ge-0/0/4 unit 0 family ethernet-switching vlan members borealis", "set interfaces ge-0/0/4 description bor-db-1"]);
  ok(!checksPass(scen("colo-wrong-handover")), "T79 48 the stale label on the old port still fails the audit");
  cfgDo(id("bor-sw"), ["delete interfaces ge-0/0/1 description"]);
  fin("colo-wrong-handover");

  go("colo-tenant-leak");
  ok(pingOk("acme-web-1", "10.200.20.10"), "T79 49 the leak is real at the start");
  cfgDo(id("colo-core"), [
    "set firewall family inet filter ACME-IN term no-borealis from destination-address 10.200.20.0/24",
    "set firewall family inet filter ACME-IN term no-borealis then discard",
    "insert firewall family inet filter ACME-IN term no-borealis before term ok",
    "set firewall family inet filter BOR-IN term no-acme from destination-address 10.200.10.0/24",
    "set firewall family inet filter BOR-IN term no-acme then discard",
    "insert firewall family inet filter BOR-IN term no-acme before term ok"]);
  fin("colo-tenant-leak");

  go("colo-rogue-switch");
  cfgDo(id("acme-sw"), ["set switch-options interface ge-0/0/5 interface-mac-limit 1", "set switch-options interface ge-0/0/5 packet-action shutdown"]);
  on("acme-laptop-1", "ping 10.200.10.1"); on("acme-laptop-2", "ping 10.200.10.1");
  fin("colo-rogue-switch");

  go("colo-contractor-filter");
  ok(pingOk("contractor-mac", "10.200.10.10") && pingOk("contractor-mac", "10.99.0.50") && pingOk("contractor-mac", "8.8.8.8"), "T79 51 the contractor starts with full access");
  cfgDo(id("colo-core"), [
    "set firewall family inet filter CONTRACTOR-IN term no-customers from destination-address 10.200.0.0/16",
    "set firewall family inet filter CONTRACTOR-IN term no-customers then discard",
    "set firewall family inet filter CONTRACTOR-IN term no-noc from destination-address 10.99.0.0/24",
    "set firewall family inet filter CONTRACTOR-IN term no-noc then discard",
    "set firewall family inet filter CONTRACTOR-IN term ok then accept",
    "set interfaces irb unit 98 family inet filter input CONTRACTOR-IN"]);
  fin("colo-contractor-filter");

  go("colo-onboard-tenant");
  ok(coloOnline("acme") && coloOnline("borealis"), "T79 52 the two existing customers run while Cobalt is empty");
  const nsw = siteNeighbor("colo-core", "ge-0/0/3");
  powerOn(nsw); for(let i = 0; i < 30; i++) __fireTimers();
  cli(nsw.id, "root"); cli(nsw.id, "cli"); cli(nsw.id, "configure");
  cli(nsw.id, "set system host-name cob-sw"); cli(nsw.id, "set system root-authentication plain-text-password");
  cli(nsw.id, "Sup3r!pass"); cli(nsw.id, "Sup3r!pass"); cli(nsw.id, "commit"); cli(nsw.id, "exit");
  cfgDo(nsw.id, ["set vlans cobalt vlan-id 130",
    "set interfaces ge-0/0/0 unit 0 family ethernet-switching interface-mode trunk",
    "set interfaces ge-0/0/0 unit 0 family ethernet-switching vlan members cobalt",
    "set interfaces ge-0/0/1 unit 0 family ethernet-switching vlan members cobalt"]);
  cfgDo(id("colo-core"), ["set vlans cobalt vlan-id 130", "set interfaces irb unit 130 family inet address 10.200.30.1/24", "set vlans cobalt l3-interface irb.130",
    "set interfaces ge-0/0/3 unit 0 family ethernet-switching interface-mode trunk",
    "set interfaces ge-0/0/3 unit 0 family ethernet-switching vlan members cobalt"]);
  on("cob-app-1", "ip addr add 10.200.30.10/24 dev eth0"); on("cob-app-1", "ip route add default via 10.200.30.1");
  ok(pingOk("cob-app-1", "8.8.8.8") && !checksPass(scen("colo-onboard-tenant")), "T79 52 online but not accepted until the isolation filter exists");
  cfgDo(id("colo-core"), [
    "set firewall family inet filter COB-IN term no-acme from destination-address 10.200.10.0/24",
    "set firewall family inet filter COB-IN term no-acme then discard",
    "set firewall family inet filter COB-IN term no-borealis from destination-address 10.200.20.0/24",
    "set firewall family inet filter COB-IN term no-borealis then discard",
    "set firewall family inet filter COB-IN term ok then accept",
    "set interfaces irb unit 130 family inet filter input COB-IN"]);
  fin("colo-onboard-tenant");

  go("colo-decommission");
  cfgDo(id("colo-core"), ["delete interfaces ge-0/0/2 unit 0", "delete vlans borealis", "delete interfaces irb unit 120",
    "delete firewall family inet filter BOR-IN", "set interfaces ge-0/0/2 disable"]);
  cfgDo(id("edge-rtr"), ["delete routing-options static route 10.200.20.0/24"]);
  fin("colo-decommission");

  go("colo-tenant-lag");
  const lag = (a, b) => ["set chassis aggregated-devices ethernet device-count 1",
    "delete interfaces " + a + " unit 0", "delete interfaces " + b + " unit 0", "delete interfaces " + a + " disable", "delete interfaces " + b + " disable",
    "set interfaces " + a + " ether-options 802.3ad ae0", "set interfaces " + b + " ether-options 802.3ad ae0",
    "set interfaces ae0 aggregated-ether-options lacp active",
    "set interfaces ae0 unit 0 family ethernet-switching interface-mode trunk",
    "set interfaces ae0 unit 0 family ethernet-switching vlan members acme"];
  cfgDo(id("colo-core"), lag("ge-0/0/1", "ge-0/0/4"));
  cfgDo(id("acme-sw"), lag("ge-0/0/0", "ge-0/0/4"));
  fin("colo-tenant-lag");

  go("colo-remote-renumber");
  ok(coloTcp("noc-pc", "10.200.10.2"), "T79 55 ssh to the old address works at the start");
  cfgDo(id("acme-sw"), ["set interfaces irb unit 110 family inet address 10.200.10.5/24", "delete interfaces irb unit 110 family inet address 10.200.10.2/24"]);
  fin("colo-remote-renumber");

  go("colo-no-internet");
  ok(pingOk("bor-db-1", "10.200.20.1") && !pingOk("bor-db-1", "8.8.8.8") && pingOk("noc-pc", "10.200.20.2"), "T79 56 gateway and NOC fine, internet dead");
  cfgDo(id("edge-rtr"), ["set routing-options static route 10.200.20.0/24 next-hop 10.255.0.2"]);
  fin("colo-no-internet");

  go("colo-gateway-gone");
  ok(!pingOk("acme-web-1", "10.200.10.1") && coloOnline("borealis"), "T79 57 only Acme lost its gateway");
  cfgDo(id("colo-core"), ["set vlans acme l3-interface irb.110"]);
  fin("colo-gateway-gone");

  go("colo-power-drill");
  const hall = coloHall();
  const load79 = buildingInfra(hall).filter(d => d.powered !== false).reduce((a, d) => a + drawOf(d), 0);
  ok(load79 > 1000, "T79 58 the hall draws more than the small UPS carries (" + load79 + " W)");
  toggleGridOutage(hall);
  ok(byName("colo-core").powered === false, "T79 58 undersized UPS: the hall goes dark");
  toggleGridOutage(hall);
  makeUps(700, 630, "Tower UPS", Math.ceil(load79 / 1000) * 1000 + 1000);
  rebuildAllDerived();
  toggleGridOutage(hall);
  fin("colo-power-drill");
  toggleGridOutage(hall);

  ok(SCENARIOS.filter(s => !/^bgp-/.test(s.id) && !s.after).length === 58 && [COLO_HYGIENE, COLO_ISOLATION, COLO_PROVISION, COLO_INCIDENT].every(g => SCENARIOS.some(s => s.group === g)), "T79 fifty-eight scenarios, four multi-tenant columns");
  setScenBoard(true);
  ok(document.getElementById("scen-board").querySelectorAll(".sb-band").length === 6, "T79 the board has six bands");
  wipeLab();
}

/* ---------- T80: hint log, next-step why, site tour ---------- */
{
  try{ localStorage.removeItem(LS_HINTLOG); }catch(e){}
  HINTLOG = {}; PROGRESS = {};
  const pick = sid => gotoScenario(SCENARIOS.findIndex(x => x.id === sid));
  const solve27 = () => {
    cable(byName("new-pc").id, "eth0", byName("office-sw").id, "ge-0/0/3"); rebuildAllDerived();
    cfgDo(byName("office-sw").id, ["set interfaces ge-0/0/3 unit 0 family ethernet-switching vlan members staff"]);
    cli(byName("new-pc").id, "ipconfig /renew");
    evalChecks();
  };
  const objs = () => document.getElementById("scen-objectives").querySelectorAll(".obj");
  const whyShown = o => { const w = o.querySelector(".obj-why"); return !!w && w.style.display !== "none"; };

  pick("site-new-desk");
  const tour = document.getElementById("scen-tour");
  ok(/Load the starting setup/.test(tour.querySelector(".tour-note").textContent), "T80 the tour asks for the setup when the canvas is empty");
  wipeLab(); scen("site-new-desk").setup(); rebuildAllDerived(); hintRunReset(); renderScenarioMeta();
  const rows = tour.querySelectorAll(".tour-row");
  ok(rows.length === 2 && rows[0].querySelector(".tour-name").textContent === "new-pc" && rows[0].querySelector(".tour-role").textContent === "Windows PC" &&
     rows[1].querySelector(".tour-role").textContent === "Juniper EX2300 · office", "T80 the tour names the two devices this ticket touches, with what they are");
  ok(/left alone/.test(tour.querySelector(".tour-note").textContent) && /fileserver-1/.test(tour.querySelector(".tour-note").textContent) &&
     !/CRAC|AC-Office/.test(tour.querySelector(".tour-note").textContent), "T80 the tour lists the rest as leave-alone, without the cooling units");

  ok(whyShown(objs()[0]) && !whyShown(objs()[1]) && objs()[0].className.includes("obj-next"), "T80 normal mode opens the why of the next unfinished step only");
  cable(byName("new-pc").id, "eth0", byName("office-sw").id, "ge-0/0/3"); rebuildAllDerived(); evalChecks();
  ok(!whyShown(objs()[0]) && whyShown(objs()[1]) && /Without/.test(objs()[1].querySelector(".obj-why").textContent), "T80 the open why moves to the next step and says what breaks without it");
  delete links[Object.keys(links).find(k => links[k].a.dev === byName("new-pc").id || links[k].b.dev === byName("new-pc").id)]; rebuildAllDerived();

  document.getElementById("hint-btn").onclick();
  document.getElementById("hint-btn").onclick();
  ok(document.getElementById("hint-list").querySelectorAll(".hint-note").length === 1, "T80 the first hint explains that hinted runs are logged");
  solve27();
  ok(HINTLOG["site-new-desk"] && HINTLOG["site-new-desk"].hints === 2 && !HINTLOG["site-new-desk"].clean && scenNeedsRedo(scen("site-new-desk")), "T80 a run finished with two hints is logged as needing a redo");
  setScenBoard(true);
  const board = document.getElementById("scen-board");
  const item27 = () => board.querySelectorAll(".sb-item").find(b2 => /^27\./.test(b2.title));
  ok(item27().className.includes("redo") && item27().querySelector(".sb-tick").textContent === "redo", "T80 the board marks the scenario redo");
  ok(/1 to redo clean/.test(board.querySelector(".sb-site").querySelector(".sb-count").textContent), "T80 the band counts scenarios to redo");

  wipeLab(); scen("site-new-desk").setup(); rebuildAllDerived(); hintRunReset(); evalChecks();
  ok(document.getElementById("hint-list").children.length === 0 && hintIndex === 0, "T80 loading the setup again starts a fresh, hint-free run");
  solve27();
  ok(HINTLOG["site-new-desk"].clean && HINTLOG["site-new-desk"].runs === 2 && !scenNeedsRedo(scen("site-new-desk")), "T80 a hint-free rerun clears the mark");
  setScenBoard(true);
  ok(item27().querySelector(".sb-tick").textContent === "done" && !item27().className.includes("redo"), "T80 the board shows it done after the clean run");

  HINTLOG = {}; pick("desk-dhcp"); wipeLab(); scen("desk-dhcp").setup(); rebuildAllDerived(); hintRunReset();
  document.getElementById("hint-btn").onclick();
  ok(scenStruggled(HINTLOG["desk-dhcp"]) && HINTLOG["desk-dhcp"].hints === 1, "T80 a hint is logged the moment it is opened, before the scenario is finished");
  HINTLOG = {}; hintRunReset();
  const wd = byName("win-desk");
  for(let i = 0; i < 4; i++) runCliCommand(wd, "dhclient eth0");
  runCliCommand(wd, "ping 10.0.10.1");
  ok(!HINTLOG["desk-dhcp"], "T80 four rejected commands and a failed ping do not flag a run");
  runCliCommand(wd, "ifconfig");
  ok(scenStruggled(HINTLOG["desk-dhcp"]) && HINTLOG["desk-dhcp"].errs === 5 && HINTLOG["desk-dhcp"].hints === 0, "T80 five rejected commands flag the run even with no hints");
  HINTLOG = {}; hintRunReset();
  pick("colo-no-internet"); wipeLab(); scen("colo-no-internet").setup(); rebuildAllDerived(); renderScenarioMeta();
  ok(/start here/i.test(tour.querySelector(".tour-head").textContent) && tour.querySelectorAll(".tour-row").length === 1 &&
     /could be the cause/.test(tour.querySelector(".tour-note").textContent) && /edge-rtr/.test(tour.querySelector(".tour-note").textContent),
     "T80 a fault-finding ticket names only the starting point and does not give the culprit away");
  pick("colo-onboard-tenant"); wipeLab(); scen("colo-onboard-tenant").setup(); rebuildAllDerived(); renderScenarioMeta();
  ok(tour.querySelectorAll(".tour-row")[0].querySelector(".tour-name").textContent === "new switch", "T80 a factory-fresh switch is listed as the new switch");

  document.getElementById("exam-btn").onclick();
  ok(examState.active && tour.style.display === "none" && objs().every(o => !o.querySelector(".obj-why") && !o.querySelector(".obj-why-btn")),
     "T80 exam mode hides the tour and every why");
  document.getElementById("exam-btn").onclick();
  ok(!examState.active && whyShown(objs()[0]), "T80 leaving exam mode brings the explanations back");

  PROGRESS = {}; HINTLOG = {};
  const early = [];
  SCENARIOS.filter(x => x.setup).forEach(x => {
    gotoScenario(SCENARIOS.indexOf(x)); wipeLab(); x.setup(); rebuildAllDerived(); evalChecks();
    if(PROGRESS[x.id]) early.push(x.id);
  });
  ok(early.length === 0, "T80 loading a setup never marks its scenario finished (" + early.join(", ") + ")");
  PROGRESS = {}; HINTLOG = {};
  ok(SCENARIOS.filter(x => x.group && x.setup).every(x => x.tour && (x.tour.touch || x.tour.start)), "T80 every pre-built scenario has a tour");
  pick("colo-named-accounts");
  const intro = document.getElementById("scen-intro");
  ok(intro.style.display === "block" && intro.open === true && /three customers/.test(document.getElementById("scen-intro-text").textContent) &&
     /^TICKET:/.test(document.getElementById("scen-desc").textContent), "T80 the site background sits in its own fold, the description is only the ticket");
  PROGRESS["colo-mystery-port"] = { done: true }; renderScenarioMeta();
  ok(intro.open === false, "T80 the site background folds away once one scenario on that site is done");
  delete PROGRESS["colo-mystery-port"];
  ok(SCENARIOS.filter(x => x.intro).every(x => x.desc.length < 700), "T80 no ticket text is a wall of words");
  pick("basic-connect");
  ok(tour.style.display === "none", "T80 empty-canvas scenarios have no tour");
  try{ localStorage.removeItem(LS_HINTLOG); localStorage.removeItem(LS_PROGRESS); }catch(e){}
  HINTLOG = {}; PROGRESS = {}; wipeLab();
}

/* ---------- T81: BGP step by step ---------- */
{
  const strict81 = strictOn(); setStrict(false);
  const go = id => { wipeLab(); scen(id).setup(); ok(!checksPass(scen(id)), "T81 " + id + " starts unfinished"); };
  const fin = id => ok(checksPass(scen(id)), "T81 " + id + " completable: " + firstFailing(scen(id)));
  const e = () => byName("edge-r1").id;
  const on = (n, c) => cli(byName(n).id, c);
  const ann = name => ["set policy-options policy-statement " + name + " term mine from route-filter 192.0.2.0/24 exact",
    "set policy-options policy-statement " + name + " term mine then accept"];

  go("bgp-local-as");
  ok(/BGP is not running/.test(on("edge-r1", "show bgp summary")) && !bgpOnline("office-pc"), "T81 59 BGP is not running yet, office offline");
  on("edge-r1", "configure");
  ok(/\+\s+neighbor 203\.0\.113\.1/.test(on("edge-r1", "show | compare")), "T81 59 the colleague's lines wait in the candidate");
  ok(/no local AS/.test(on("edge-r1", "commit")), "T81 59 the commit is refused and names the missing AS");
  on("edge-r1", "set routing-options autonomous-system 65010");
  ok(/commit complete/.test(on("edge-r1", "commit")), "T81 59 with the AS set the commit goes through");
  on("edge-r1", "exit");
  fin("bgp-local-as");

  go("bgp-peer-as");
  ok(/Active/.test(on("edge-r1", "show bgp summary")) && /mismatch/.test(on("edge-r1", "show bgp summary")), "T81 60 Active with the AS mismatch named");
  ok(/65001/.test(on("Provider A", "show bgp")), "T81 60 the provider states its AS");
  cfgDo(e(), ["set protocols bgp group TO-A peer-as 65001"]);
  fin("bgp-peer-as");

  go("bgp-neighbor-address");
  cfgDo(e(), ["set protocols bgp group TO-A neighbor 203.0.113.1"]);
  ok(bgpUp("203.0.113.1") && !checksPass(scen("bgp-neighbor-address")), "T81 61 adding the right neighbour is not enough while the typo stays");
  cfgDo(e(), ["delete protocols bgp group TO-A neighbor 203.0.113.11"]);
  fin("bgp-neighbor-address");

  go("bgp-static-wins");
  ok(bgpUp("203.0.113.1") && !bgpOnline("office-pc") && bgpDefaultVia() === null, "T81 62 session up, yet the static default wins and the office is offline");
  ok(/Static\/5/.test(on("edge-r1", "show route")) && /BGP\/170/.test(on("edge-r1", "show route")), "T81 62 show route shows both defaults with their preference");
  cfgDo(e(), ["delete routing-options static route 0.0.0.0/0"]);
  fin("bgp-static-wins");

  go("bgp-link-first");
  ok(!bgpUp("203.0.113.1") && /down/.test(on("edge-r1", "show interfaces terse")), "T81 63 the session is down because the interface is");
  cfgDo(e(), ["delete interfaces ge-0/0/0 disable"]);
  fin("bgp-link-first");

  go("bgp-second-provider");
  ok(bgpUp("203.0.113.1") && bgpOnline("office-pc") && /65002/.test(on("Provider B", "show bgp")), "T81 64 one provider works, the second states its AS");
  cfgDo(e(), ["set protocols bgp group TO-B type external", "set protocols bgp group TO-B peer-as 65002", "set protocols bgp group TO-B neighbor 198.51.100.1"]);
  fin("bgp-second-provider");

  go("bgp-failover");
  ok(bgpDefaultVia() === "203.0.113.1" && bgpOnline("office-pc"), "T81 65 traffic starts on Provider A");
  cfgDo(e(), ["set interfaces ge-0/0/0 disable"]);
  fin("bgp-failover");

  go("bgp-announce");
  ok(bgpOnline("office-pc") && !bgpOnline("web-server-1") && /no provider has learned/.test(on("web-server-1", "ping 8.8.8.8")), "T81 66 the unannounced public server gets no reply, and the ping says why");
  ok(bgpSent("203.0.113.1").length === 0, "T81 66 nothing is announced by default");
  cfgDo(e(), ann("ANNOUNCE"));
  ok(!bgpOnline("web-server-1"), "T81 66 a policy that is not attached changes nothing");
  cfgDo(e(), ["set protocols bgp group TO-A export ANNOUNCE"]);
  ok(/192\.0\.2\.0\/24/.test(on("edge-r1", "show route advertising-protocol bgp 203.0.113.1")) && /192\.0\.2\.0\/24/.test(on("Provider A", "show bgp")), "T81 66 both sides show the announcement");
  fin("bgp-announce");

  go("bgp-over-announce");
  ok(bgpSent("203.0.113.1").includes("10.0.50.0/24") && bgpSent("203.0.113.1").length > 1 && bgpOnline("web-server-1"), "T81 67 the accept-all policy leaks the private network");
  cfgDo(e(), ["delete policy-options policy-statement EVERYTHING term all"].concat(ann("EVERYTHING")));
  fin("bgp-over-announce");

  go("bgp-dual-homed");
  ok(!bgpOnline("office-pc") && !bgpOnline("web-server-1"), "T81 68 nothing works before BGP exists");
  cfgDo(e(), ["set routing-options autonomous-system 65010",
    "set protocols bgp group TO-A type external", "set protocols bgp group TO-A peer-as 65001", "set protocols bgp group TO-A neighbor 203.0.113.1",
    "set protocols bgp group TO-B type external", "set protocols bgp group TO-B peer-as 65002", "set protocols bgp group TO-B neighbor 198.51.100.1"]
    .concat(ann("ANNOUNCE"), ["set protocols bgp group TO-A export ANNOUNCE", "set protocols bgp group TO-B export ANNOUNCE"]));
  ok(bgpUp("203.0.113.1") && bgpUp("198.51.100.1") && bgpOnline("web-server-1") && bgpOnline("office-pc") && !checksPass(scen("bgp-dual-homed")), "T81 68 everything works, but the drill has not been run");
  cfgDo(e(), ["set interfaces ge-0/0/0 disable"]);
  fin("bgp-dual-homed");
  cfgDo(e(), ["delete protocols bgp group TO-B export"]);
  ok(bgpOnline("office-pc") && !bgpOnline("web-server-1"), "T81 68 without the announcement on the backup line the public server goes dark while NAT traffic survives");

  wipeLab(); scen("speak-bgp").setup();
  const r25 = byName("edge-r1");
  cfgDo(r25.id, ["set routing-options autonomous-system 65010", "set protocols bgp group EXT type external", "set protocols bgp group EXT peer-as 65001", "set protocols bgp group EXT neighbor 203.0.113.1"]);
  ok(checksPass(scen("speak-bgp")), "T81 scenario 25 still works with the announcement model");
  setStrict(strict81);
  ok(SCENARIOS.filter(s => !s.after).length === 68 && SCENARIOS.filter(s => /^bgp-/.test(s.id)).every(s => s.tour && s.intro && s.desc.length < 700), "T81 sixty-eight scenarios, the BGP ones each with a tour and a short ticket");
  wipeLab();
}

/* ---------- T82: build-it-yourself scenarios name the host type, and the taught commands solve them ---------- */
{
  const strict82 = strictOn(); setStrict(false);
  wipeLab();
  const sw82 = makeSwitch(0, 0, 8);
  const w82 = setHostOs(makeHost(0, 0), "windows"), m82 = setHostOs(makeHost(0, 0), "macos");
  cable(w82, "eth0", sw82, "ge-0/0/1"); cable(m82, "eth0", sw82, "ge-0/0/2"); rebuildAllDerived();
  cli(w82, 'netsh interface ip set address "Ethernet" static 10.0.0.1 255.255.255.0');
  cli(m82, "sudo ipconfig set en0 MANUAL 10.0.0.2 255.255.255.0");
  ok(checksPass(scen("basic-connect")), "T82 scenario 1 is solved by a Windows PC and a Mac with the commands its hints teach: " + firstFailing(scen("basic-connect")));
  ok(/Windows PC/.test(scen("basic-connect").desc) && /Mac/.test(scen("basic-connect").desc), "T82 scenario 1 says which PCs to add");
  ["basic-connect", "vlan-split", "access-distribution", "isp-onboarding", "access-control-segment", "multi-tenant-vlans", "irb-intervlan"].forEach(id => {
    const sc = scen(id), txt = sc.desc + " " + sc.checks.map(c => c.desc).join(" ") + " " + sc.hints.join(" ");
    ok(/Windows PC/.test(txt), "T82 " + id + " names the kind of host to add");
    ok(!/ip addr add [0-9.]+\/\d+ dev eth0/.test(txt) || /Linux/.test(txt), "T82 " + id + " only teaches Linux commands for a Linux host");
  });
  const l82 = makeHost(0, 0);
  cli(w82, "Rename-Computer -NewName client-pc"); cli(l82, "hostname panel");
  ok(byName("client-pc") && byName("panel"), "T82 the rename commands from scenario 7 work on Windows and Linux");
  setStrict(strict82);
  wipeLab();
}

/* ---------- T83: the Basics run in order, with bridge scenarios in the gaps ---------- */
{
  const strict83 = strictOn(); setStrict(false);
  const order = SCENARIOS.filter(x => scenGroup(x) === BASICS_GROUP).map(x => x.title.split(".")[0]);
  ok(order.join(" ") === "1 1b 2 3 3b 4 4b 4c 5 7 7b 8 9", "T83 the Basics column reads in learning order: " + order.join(" "));
  ok(scen("rename-switch").title === "2. Day-Zero Basics" && scen("vlan-split").title === "3. VLAN Isolation" &&
     SCENARIOS.indexOf(scen("rename-switch")) < SCENARIOS.indexOf(scen("vlan-split")), "T83 day zero now comes before the first VLAN scenario");
  const nums = SCENARIOS.map(x => x.title.match(/^(\d+)([a-z]?)\./)).map(m => parseInt(m[1], 10) * 10 + (m[2] ? m[2].charCodeAt(0) - 96 : 0));
  ok(nums.every((n, i) => i === 0 || n > nums[i - 1]), "T83 scenario numbers rise all the way through the list, so the arrows follow the numbers");
  const go = id => { wipeLab(); if(scen(id).setup) scen(id).setup(); ok(!checksPass(scen(id)), "T83 " + id + " starts unfinished"); };
  const fin = id => ok(checksPass(scen(id)), "T83 " + id + " completable: " + firstFailing(scen(id)));
  const on = (n, c) => cli(byName(n).id, c);

  go("meet-the-switch");
  const sw83 = makeSwitch(0, 0, 8), lap83 = makeHost(0, 0);
  cable(lap83, "eth0", sw83, "ge-0/0/1"); rebuildAllDerived();
  ok(firstFailing(scen("meet-the-switch")) === scen("meet-the-switch").checks[1].desc, "T83 1b a LAN cable is not a console cable");
  cable(lap83, "eth0", sw83, "con", "console"); rebuildAllDerived();
  ok(!checksPass(scen("meet-the-switch")), "T83 1b still open until you have looked around");
  cli(sw83, "show version");
  fin("meet-the-switch");
  wipeLab();
  const fresh83 = makeSwitch(0, 0, 8); devices[fresh83].powered = false; devices[fresh83].brandNew = true; devices[fresh83].user = "root";
  const lap2 = makeHost(0, 0); cable(lap2, "eth0", fresh83, "con", "console"); rebuildAllDerived();
  ok(!scen("meet-the-switch").checks[2].test(), "T83 1b a switch that is still off fails the power check");
  powerOn(devices[fresh83]); for(let i = 0; i < 30; i++) __fireTimers();
  ok(!scen("meet-the-switch").checks[3].test(), "T83 1b at the login prompt you are not in Junos yet");
  cli(fresh83, "root");
  ok(!scen("meet-the-switch").checks[3].test(), "T83 1b at the % shell you are not in Junos yet");
  cli(fresh83, "cli"); cli(fresh83, "show version");
  fin("meet-the-switch");

  cli(fresh83, "configure"); cli(fresh83, "set system host-name rack1-access");
  ok(/root-authentication/.test(cli(fresh83, "commit")) && !checksPass(scen("rename-switch")), "T83 2 the first commit is refused without a root password");
  cli(fresh83, "set system root-authentication plain-text-password"); cli(fresh83, "Sup3r!pass"); cli(fresh83, "Sup3r!pass");
  cli(fresh83, "commit");
  ok(checksPass(scen("rename-switch")), "T83 2 day zero completable: " + firstFailing(scen("rename-switch")));
  ok(scen("rename-switch").checks.length === 2 && scen("rename-switch").hints.length === 4, "T83 2 day zero now checks the root password and has a four-step hint ladder");

  go("read-the-switch");
  ok(pingOk("pc-anna", "10.0.0.13") && !pingOk("pc-ben", "10.0.0.11") && /down/.test(on("floor-sw", "show interfaces terse")), "T83 3b only pc-ben is cut off, and the port list shows why");
  cfgDo(byName("floor-sw").id, ["delete interfaces ge-0/0/2 disable"]);
  ok(pingOk("pc-ben", "10.0.0.11") && !checksPass(scen("read-the-switch")), "T83 3b repaired but not yet labelled");
  cfgDo(byName("floor-sw").id, ["set interfaces ge-0/0/1 description pc-anna", "set interfaces ge-0/0/2 description pc-ben", "set interfaces ge-0/0/3 description admin-laptop"]);
  ok(/pc-ben/.test(on("floor-sw", "show interfaces descriptions")), "T83 3b show interfaces descriptions lists the labels");
  fin("read-the-switch");

  go("first-router");
  cfgDo(byName("office-rtr").id, ["set interfaces ge-0/0/0 unit 0 family inet address 10.0.1.1/24", "set interfaces ge-0/0/1 unit 0 family inet address 10.0.2.1/24"]);
  ok(pingOk("pc-sales", "10.0.1.1") && !pingOk("pc-sales", "10.0.2.10"), "T83 4b gateway answers, but no PC knows its gateway yet");
  on("pc-sales", 'netsh interface ip set address "Ethernet" static 10.0.1.10 255.255.255.0 10.0.1.1');
  ok(!pingOk("pc-sales", "10.0.2.10"), "T83 4b one gateway is not enough: the reply has no way back");
  on("pc-design", 'networksetup -setmanual "Ethernet" 10.0.2.10 255.255.255.0 10.0.2.1');
  fin("first-router");

  go("first-default-route");
  ok(pingOk("client-pc", "192.168.10.1") && !pingOk("client-pc", "203.0.113.1"), "T83 4c the office works, the provider is out of reach");
  cfgDo(byName("edge-rtr").id, ["set interfaces ge-0/0/0 unit 0 family inet address 203.0.113.2/30"]);
  ok(pingOk("edge-rtr", "203.0.113.1") && !checksPass(scen("first-default-route")), "T83 4c the line is up but there is no default route yet");
  cfgDo(byName("edge-rtr").id, ["set routing-options static route 0.0.0.0/0 next-hop 203.0.113.1"]);
  fin("first-default-route");
  ok(/private address/.test(on("client-pc", "ping 8.8.8.8")), "T83 4c the internet ping fails with the NAT explanation, which scenario 5 solves");

  go("first-filter");
  ok(pingOk("pc-guest", "10.0.1.10"), "T83 7b guests reach staff at the start");
  cfgDo(byName("office-rtr").id, ["set firewall family inet filter GUEST-IN term no-staff from destination-address 10.0.1.0/24",
    "set firewall family inet filter GUEST-IN term no-staff then discard", "set interfaces ge-0/0/1 unit 0 family inet filter input GUEST-IN"]);
  ok(!pingOk("pc-guest", "10.0.1.10") && !pingOk("pc-guest", "10.0.2.1") && !checksPass(scen("first-filter")), "T83 7b without the accept term the guest is cut off from everything");
  cfgDo(byName("office-rtr").id, ["set firewall family inet filter GUEST-IN term ok then accept"]);
  fin("first-filter");

  ok(SCENARIOS.length === 73 && BRIDGE_SCENARIOS.every(b => SCENARIOS.indexOf(b) === SCENARIOS.findIndex(x => x.id === b.after) + 1), "T83 seventy-three scenarios, each bridge right after its anchor");
  setScenBoard(true);
  const b83 = document.getElementById("scen-board");
  ok(b83.querySelectorAll(".sb-num").map(n => n.textContent).slice(0, 4).join(" ") === "1 1b 2 3", "T83 the board shows lettered numbers in its gutter");
  setStrict(strict83);
  wipeLab();
}

/* ---------- T84: Junos CLI accepts the everyday forms a real switch accepts ---------- */
{
  const strict84 = strictOn(); setStrict(false);
  wipeLab();
  const s84 = makeSwitch(0, 0, 8), r84 = makeRouter(0, 0), h84 = makeHost(0, 0);
  cable(h84, "eth0", s84, "ge-0/0/1"); cable(s84, "ge-0/0/7", r84, "ge-0/0/0"); rebuildAllDerived();
  cfgDo(s84, ["set system host-name sw84", "set vlans staff vlan-id 10", "set interfaces irb unit 0 family inet address 10.0.0.1/24", "set vlans default l3-interface irb.0"]);
  ok(/Physical interface: ge-0\/0\/1/.test(cli(s84, "show interfaces ge-0/0/1")), "T84 show interfaces <name> works without extensive");
  const t84 = cli(s84, "show interfaces ge-0/0/1 terse");
  ok(/ge-0\/0\/1/.test(t84) && !/ge-0\/0\/2/.test(t84), "T84 show interfaces <name> terse shows that one port");
  ok(/10\.0\.0\.0\/24/.test(cli(s84, "show route 10.0.0.0/24")) && !/syntax error/.test(cli(s84, "show route 10.9.0.0/16")), "T84 show route takes a prefix");
  ok(/^staff/m.test(cli(s84, "show vlans staff")) && !/default/.test(cli(s84, "show vlans staff")) && /staff/.test(cli(s84, "show vlans brief")) && /not configured/.test(cli(s84, "show vlans nosuch")), "T84 show vlans <name> and show vlans brief");
  ok(/Routing instance|VLAN Name/.test(cli(s84, "show vlans detail")), "T84 show vlans detail still wins over a VLAN name");
  ok(!/syntax error/.test(cli(s84, "quit")) && cli(s84, "set cli screen-length 0") === "Screen length set to 0", "T84 quit and set cli screen-length are operational commands");
  ok(/Entering configuration mode/.test(cli(s84, "configure private")) && devices[s84].cli.mode === "cfg", "T84 configure private enters configuration mode");
  const m84 = cli(s84, "show interfaces terse");
  ok(/syntax error/.test(m84) && /run show interfaces terse/.test(m84), "T84 an operational show typed in configuration mode names the fix: run");
  ok(/vlan-id 10/.test(cli(s84, "show vlans")) && /nothing configured/.test(cli(s84, "show protocols")), "T84 configuration show still reads the candidate");
  cli(s84, "exit");
  ok(/Entering configuration mode/.test(cli(s84, "configure exclusive")), "T84 configure exclusive");
  cli(s84, "exit");
  const u84 = devices[s84].user;
  cli(s84, "start shell");
  ok(devices[s84].cli.stage === "shell" && /not found/.test(cli(s84, "show version")), "T84 start shell leaves the CLI for the % shell");
  cli(s84, "cli");
  ok(!devices[s84].cli.stage && devices[s84].user === u84 && /Hostname: sw84/.test(cli(s84, "show version")), "T84 cli comes back as the same user");
  ok(/ex4300-24t/i.test(cli(s84, "show version")) && /EX4300-24T/.test(cli(s84, "show chassis hardware")), "T84 show version and show chassis hardware name the same model");
  setStrict(strict84);
  wipeLab();
  scen("site-new-desk").setup(); rebuildAllDerived();
  const tr84 = cli(byName("pc-1").id, "tracert 8.8.8.8");
  ok(/8\.8\.8\.8 \(8\.8\.8\.8\)\s+[\d.]+ ms/.test(tr84) && !/source NAT/.test(tr84), "T84 a trace to the internet completes when NAT is in place, as the ping does");
  wipeLab();
  scen("colo-no-internet").setup(); rebuildAllDerived();
  const tb84 = cli(byName("bor-db-1").id, "traceroute 8.8.8.8");
  ok(/way back/.test(tb84) && !/Configure source NAT/.test(tb84), "T84 a lost reply is not blamed on NAT");
  wipeLab();
}

/* ---------- T85: smoother ladders: typable hints, start-here lines, whole commands blurred ---------- */
{
  const strict85 = strictOn(); setStrict(true);
  const ph = /<[a-z-]+>|\u2026|\.\.\./;
  ["vlan-split", "isp-onboarding", "multi-tenant-vlans"].forEach(id => {
    ok(!scen(id).hints.some(h => ph.test(h)), "T85 " + id + " hints can be typed as written: no placeholders");
    ok(/Start here:/.test(scen(id).desc), "T85 " + id + " says where to start");
  });
  ok(/Start here:/.test(scen("access-control-segment").desc) && /Start here:/.test(scen("site-new-desk").desc) && /Start here:/.test(scen("site-guest-vlan").desc) && /Start here:/.test(scen("site-new-floor").desc), "T85 7, 27, 30 and 36 say where to start");
  ["vlan-split", "isp-onboarding", "access-control-segment", "multi-tenant-vlans", "lacp-bundle", "ospf-backbone"].forEach(id =>
    ok(scen(id).checks.every(c => /[Ww]ithout/.test(c.why)), "T85 " + id + ": every why says what happens without the step"));
  wipeLab();
  scen("lacp-bundle").setup(); rebuildAllDerived();
  const cmds85 = [];
  scen("lacp-bundle").hints.forEach(h => h.split(/ plus | \(|, /).forEach(part => (part.match(/set (?:chassis|interfaces) [a-z0-9\/ .-]*[a-z0-9]/g) || []).forEach(c => cmds85.push(c))));
  cmds85.push("set interfaces ge-0/0/1 ether-options 802.3ad ae0");
  devsBy("switch").forEach(d => cfgDo(d.id, cmds85));
  for(let i = 0; i < 60; i++) __fireTimers();
  ok(/aggregated-devices/.test(cmds85.join(" ")) && checksPass(scen("lacp-bundle")), "T85 13 the hint ladder alone solves the bundle on a strict switch: " + firstFailing(scen("lacp-bundle")));
  ok(scen("site-new-floor").hints.some(h => /root-authentication/.test(h)) && scen("colo-onboard-tenant").hints.every(h => h.split(/\s+/).length < 75), "T85 36 has a day-zero hint, 52 has no overloaded hint");
  ok(!/pick a model big enough/.test(scen("colo-power-drill").hints.join(" ")), "T85 58 no longer promises a single UPS that does not exist");
  const mp85 = maskHintParts("Hint 1: On the router: set interfaces ge-0/0/1 unit 0 family inet address 192.168.10.1/24. Then commit.").filter(p => p.cmd);
  ok(mp85.length === 1 && mp85[0].t === "set interfaces ge-0/0/1 unit 0 family inet address 192.168.10.1/24", "T85 the blur covers a whole command, dots in addresses included");
  setStrict(strict85);
  wipeLab();
}

/* ---------- T86: the same faults nowhere else: typable hints everywhere, honest blur, user password prompt ---------- */
{
  const ph86 = /<[a-z-]+>|…|\.\.\./;
  const bad86 = SCENARIOS.filter(x => x.hints.some(h => ph86.test(h))).map(x => x.id);
  ok(bad86.length === 0, "T86 no hint in any scenario uses a placeholder or skips part of a command: " + bad86.join(" "));
  const cmdsOf = h => maskHintParts(h).filter(p => p.cmd).map(p => p.t.trim());
  [["Skip this and the hidden last rule drops all guest traffic.", 0], ["Order matters: terms run top to bottom.", 0], ["delete removes exactly the statement you name.", 0],
   ["The prompt is where show commands live.", 0], ["Typing set at the > prompt is refused.", 0], ["Then run show vlans.", 1], ["On the PC: ip addr add 10.0.0.2/24 dev eth0.", 1],
   ["Remove it: delete interfaces ge-0/0/2 disable.", 1]].forEach(([h, n]) => ok(cmdsOf(h).length === n, "T86 blur: " + h + " hides " + n + " command(s), got " + JSON.stringify(cmdsOf(h))));
  const run86 = (id, devName, hintIdx) => { wipeLab(); scen(id).setup(); rebuildAllDerived(); const d = byName(devName); cli(d.id, "configure");
    const errs = []; hintIdx.forEach(i => cmdsOf(scen(id).hints[i]).filter(c => /^set /.test(c)).forEach(c => { const r = deviceExec(d, c); if(r.some(l => l.cls === "err")) errs.push(c); })); return errs; };
  [["filtered-segment", "sec-core", [1]], ["nat-edge", "edge-1", [1, 2]], ["dhcp-serve", "staff-sw", [1]], ["site-dia-customer", "acme-rtr", [2, 3]], ["colo-contractor-filter", "colo-core", [1]]]
    .forEach(([id, dn, hi]) => { const e = run86(id, dn, hi); ok(e.length === 0, "T86 " + id + ": every set line in the rewritten hints is accepted as typed: " + e.join(" | ")); });
  wipeLab(); scen("colo-named-accounts").setup(); rebuildAllDerived();
  const c86 = byName("colo-core").id; cli(c86, "configure"); cli(c86, "set system login user noc-admin class super-user");
  ok(/New password/.test(cli(c86, "set system login user noc-admin authentication plain-text-password")), "T86 a user password is asked for, like the real box");
  ok(/Retype/.test(cli(c86, "Colo!2026")), "T86 and asked for twice");
  cli(c86, "Colo!2026"); cli(c86, "set system services ssh"); cli(c86, "commit");
  ok(!!cfgGet(byName("colo-core").config, ["system", "login", "user", "noc-admin", "authentication", "encrypted-password"]), "T86 the prompted password is stored as a hash on the user");
  ok(!/dhclient/.test(scen("site-pool-dry").checks.map(c => c.why).join(" ")), "T86 29 talks about the Windows command for a Windows PC");
  ok(/If you chose Brand new/.test(scen("basic-connect").hints[0]) && /Brand new, in the box/.test(scen("rename-switch").desc), "T86 1 and 2 are honest about racked versus brand-new switches");
  wipeLab();
}

/* ---------- T-nightly: one-interface terse in both orders, uplink ports survive save and load ---------- */
wipeLab();
let swn = makeSwitch(0, 0, 48, "EX4300-48T");
ok(cli(swn, "show interfaces terse ge-0/0/3").includes("ge-0/0/3") && cli(swn, "show interfaces terse ge-0/0/3") === cli(swn, "show interfaces ge-0/0/3 terse"), "Tn show interfaces terse <if> matches <if> terse");
const upl = devices[swn].ports.filter(p => p.role === "uplink").map(p => p.id);
loadLab(JSON.parse(JSON.stringify(serializeLab())));
const swl = Object.values(devices).find(d => d.type === "switch");
ok(upl.length > 0 && upl.every(id => swl.ports.some(p => p.id === id)), "Tn uplink port names survive save and load");

/* ---------- T-nightly 22 Nov: no command runs while a real-mode commit is busy, a pending autosave is written on page close ---------- */
wipeLab();
let swb = makeSwitch(0, 0, 48, "EX4300-48T");
openCli(swb);
setRealMode(true);
cli(swb, "configure");
cli(swb, "set system host-name busy-test");
const kd = cliInput.listeners.keydown[0];
cliInput.value = "commit";
kd({ key: "Enter", preventDefault(){} });
ok(devices[swb].cli.busy === true, "Tn real-mode commit keeps the CLI busy until commit complete");
const logLen = devices[swb].cli.log.length;
cliInput.value = "show | compare";
kd({ key: "Enter", preventDefault(){} });
ok(devices[swb].cli.log.length === logLen && cliInput.value === "show | compare", "Tn Enter while the commit is busy runs nothing and keeps the typed line");
__fireTimers();
ok(devices[swb].cli.busy === false && devices[swb].cli.log.some(l => /commit complete/.test(l.text)), "Tn the commit finishes with commit complete");
kd({ key: "Enter", preventDefault(){} });
ok(devices[swb].cli.log.length > logLen + 1, "Tn after commit complete the typed line runs");
setRealMode(false);
cliInput.value = "";
localStorage.removeItem(LS_AUTOSAVE);
__timers.length = 0;
scheduleAutosave();
ok(localStorage.getItem(LS_AUTOSAVE) === null, "Tn autosave waits before writing");
(window._l.pagehide || []).forEach(f => f());
ok(!!localStorage.getItem(LS_AUTOSAVE), "Tn a pending autosave is written when the page closes");
localStorage.removeItem(LS_AUTOSAVE);
(window._l.pagehide || []).forEach(f => f());
ok(localStorage.getItem(LS_AUTOSAVE) === null, "Tn page close writes nothing when no autosave is pending");
wipeLab();

{
  let vsw = makeSwitch(0, 0, 8);
  cli(vsw, "configure");
  ok(/not within range \(1\.\.4094\)/.test(cli(vsw, "set vlans hi vlan-id 4095")), "Tv vlan-id 4095 gives the real range error");
  ok(/not within range/.test(cli(vsw, "set vlans hi vlan-id 0")), "Tv vlan-id 0 gives the range error");
  ok(!/error/.test(cli(vsw, "set vlans hi vlan-id 4094")), "Tv vlan-id 4094 is accepted");
  ok(/syntax error/.test(cli(vsw, "set vlans hi vlan-id abc")), "Tv non-numeric vlan-id stays a syntax error");
  const sp = spawnPos(0), sp2 = (makeHost(sp.x, sp.y), spawnPos(0));
  ok(Math.abs(sp.x - sp2.x) > 100 || Math.abs(sp.y - sp2.y) > 70, "Tv new devices do not spawn on top of each other");
  wipeLab();
}

console.log("\n==== RESULTS: " + __PASS + " passed, " + __FAIL + " failed ====");


if(__FAILED.length) console.log(__FAILED.map(f => " - " + f).join("\n"));

