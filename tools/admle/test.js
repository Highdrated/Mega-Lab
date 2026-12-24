const fs = require("fs"), path = require("path"), vm = require("vm");
const here = __dirname;
const src = ["../syncle/engine.js", "intune.js", "content.js"].map((f) => fs.readFileSync(path.join(here, f), "utf8")).join("\n") + "\nglobalThis.X = { PS, ADM, TICKETS, PIP, GROUP, BOX, LEGACY, STEPS };";
const box = { console, module: undefined };
vm.createContext(box);
vm.runInContext(src, box);
const { PS, ADM, TICKETS, PIP, LEGACY } = box.X;
let fail = 0, n = 0;
const ok = (c, msg) => { n++; if (!c) { fail++; console.log("FAIL", msg); } };
const run = (ctx, s) => { const r = PS.run(s, ctx); r.text = r.host.map((h) => h.err || h.text || "").join("\n") + PS.formatOut(r.out, 120) + (r.error ? r.error.text() : ""); r.bad = !!r.error || r.host.some((h) => h.err); return r; };
const passed = (T, t) => t.checks.map((c) => c.test(T));

{
  const T = ADM.freshTenant(), ctx = ADM.ctxFor(T);
  ok(JSON.stringify(T.users.map((u) => u.UserPrincipalName)).indexOf("halvard") < 0, "no old domain in users");
  ok(T.users.every((u) => u.UserPrincipalName.endsWith("skypost.onmicrosoft.com")), "all users on the sky post domain");
  ok(!/halvard/i.test(JSON.stringify(Object.keys(ctx.fs)) + Object.values(ctx.fs).map((f) => f.text).join("")), "files renamed");
  ok(T.managed.length === T.devices.filter((d) => d.IsManaged).length, "managed devices seeded");
  for (const t of TICKETS) ok(passed(T, t).every((x) => !x), "ticket " + t.id + " starts with every check open");
  ok(run(ctx, "Get-MgDeviceManagementManagedDevice").text.includes("Authentication needed"), "managed devices need a sign-in");
  run(ctx, "Connect-MgGraph -Scopes 'User.Read.All' -NoWelcome");
  ok(run(ctx, "Get-MgDeviceManagementManagedDevice").text.includes("403"), "managed devices need their own scope");
  ok(run(ctx, "New-MgGroup -DisplayName x -MailEnabled:$false -MailNickname x -SecurityEnabled").text.includes("403"), "New-MgGroup needs a group scope");
  ok(run(ctx, "Get-AzureADUser").text.includes("not recognized"), "old module is not recognised");
  ok(LEGACY.some(([re]) => re.test("Get-AzureADUser -All $true")), "old module gets a coach note");
  run(ctx, "Connect-MgGraph -Scopes 'Group.ReadWrite.All' -NoWelcome");
  ok(run(ctx, "New-MgGroup -DisplayName x -MailNickname x -SecurityEnabled").text.includes("mailEnabled"), "New-MgGroup wants mailEnabled");
  ok(run(ctx, "New-MgGroup -DisplayName x -MailEnabled -MailNickname x -SecurityEnabled").text.includes("mail-enabled"), "mail-enabled security group refused");
  const before = T.groups.length;
  ok(!run(ctx, "New-MgGroup -DisplayName x -MailEnabled:$false -MailNickname x -SecurityEnabled -WhatIf").bad && T.groups.length === before, "WhatIf creates nothing");
  ok(!run(ctx, "New-MgGroup -DisplayName x -MailEnabled:$false -MailNickname x -SecurityEnabled").bad && T.groups.length === before + 1, "group created");
  ok(run(ctx, "New-MgGroup -DisplayName y -MailEnabled:$false -MailNickname x -SecurityEnabled").text.includes("already exists"), "duplicate mailNickname refused");
  ok(/New-MgGroup/.test(run(ctx, "Get-Command New-MgGroup").text), "Get-Command knows New-MgGroup");
  ok(/Select-Object/.test(run(ctx, "Get-Help Get-MgDeviceManagementManagedDevice -Examples").text), "Get-Help has examples");
  ok(!/halvard/i.test(run(ctx, "Get-Help Get-MgUser -Examples").text), "help examples use the sky post domain");
}

for (const mode of ["ps", "gui"]) {
  const T = ADM.freshTenant(), ctx = ADM.ctxFor(T), pctx = ADM.ctxFor(T, true);
  if (mode === "ps") {
    for (const t of TICKETS) {
      for (const line of t.solution) {
        if (t.portalOnly) continue;
        if (line.startsWith("(shelf)")) { const r = ADM.enrol(T, "SKP-0014", PIP); ok(r.ok && r.managed, "shelf sign-in enrols: " + JSON.stringify(r)); continue; }
        const r = run(ctx, line);
        ok(!r.bad, t.id + " solution line runs clean: " + line + "\n  -> " + r.text.slice(0, 300));
      }
      if (t.portalOnly) { const g = T.groups.find((x) => x.g.DisplayName === "SG-Intune-Windows"); ADM.setMdm(T, "Some", [g.g.Id]); }
      ok(passed(T, t).every(Boolean), t.id + " checks pass after its solution: " + passed(T, t));
      ok(!ctx.mg || t.portalOnly, t.id + " solution ends disconnected");
    }
  } else {
    const p = (s) => { const r = run(pctx, s); ok(!r.bad, "portal command runs: " + s + " -> " + r.text.slice(0, 200)); };
    p("New-MgUser -DisplayName 'Pip Featherwick' -UserPrincipalName '" + PIP + "' -MailNickname 'pip.featherwick' -AccountEnabled -PasswordProfile @{ Password = 'Sky-abc123-2026!'; ForceChangePasswordNextSignIn = $true } -UsageLocation 'BE' -Department 'Couriers' -JobTitle 'Courier'");
    p("Set-MgUserLicense -UserId '" + PIP + "' -AddLicenses @{ SkuId = '" + ADM.E3 + "' } -RemoveLicenses @()");
    p("$g = New-MgGroup -DisplayName 'SG-Intune-Windows' -MailEnabled:$false -MailNickname 'SG-Intune-Windows' -SecurityEnabled -Description 'x'");
    p("New-MgGroupMember -GroupId $g.Id -DirectoryObjectId '" + ADM.userByUpn(T, PIP).Id + "'");
    ADM.setMdm(T, "Some", [T.groups.find((x) => x.g.DisplayName === "SG-Intune-Windows").g.Id]);
    ok(ADM.enrol(T, "SKP-0014", PIP).managed === true, "gui path enrols");
    p("Sync-MgDeviceManagementManagedDevice -ManagedDeviceId '" + T.managed.find((d) => d.SerialNumber === "SKP-0014").Id + "'");
    for (const t of TICKETS) ok(passed(T, t).every(Boolean), t.id + " checks pass on the portal path");
  }
}

{
  const T = ADM.freshTenant(), pctx = ADM.ctxFor(T, true);
  ok(ADM.enrol(T, "SKP-0014", "nobody@skypost.onmicrosoft.com").code === "nouser", "unknown account refused");
  run(pctx, "New-MgUser -DisplayName 'Pip Featherwick' -UserPrincipalName '" + PIP + "' -MailNickname 'pip.featherwick' -AccountEnabled -PasswordProfile @{ Password = 'Sky-abc123-2026!' } -UsageLocation 'BE'");
  const u = ADM.userByUpn(T, PIP);
  let r = ADM.enrol(T, "SKP-0014", PIP);
  ok(r.ok && r.managed === false && T.shelf["SKP-0014"].state === "joined", "scope None: joined to Entra only");
  ok(!T.managed.some((d) => d.SerialNumber === "SKP-0014"), "scope None: nothing in Intune");
  ADM.setMdm(T, "All", []);
  r = ADM.enrol(T, "SKP-0015", PIP);
  ok(!r.ok && r.code === "80180018" && T.shelf["SKP-0015"].state === "failed", "in scope without a licence: 80180018");
  ok(!T.devices.some((d) => d.DisplayName === "DESKTOP-B81RTX3"), "licence error leaves no Entra device");
  run(pctx, "Set-MgUserLicense -UserId '" + PIP + "' -AddLicenses @{ SkuId = '" + ADM.E3 + "' } -RemoveLicenses @()");
  ADM.resetBox(T, "SKP-0015");
  ok(ADM.enrol(T, "SKP-0015", PIP).managed === true, "with the licence it enrols");
  run(pctx, "Update-MgUser -UserId '" + PIP + "' -AccountEnabled:$false");
  ok(ADM.enrol(T, "SKP-0016", PIP).code === "blocked", "blocked account refused");
  const c = ADM.ctxFor(T);
  run(c, "Connect-MgGraph -Scopes 'DeviceManagementManagedDevices.Read.All' -NoWelcome");
  ok(run(c, "Get-MgDeviceManagementManagedDevice -Filter \"serialNumber eq 'SKP-0015'\" | Select-Object DeviceName, UserPrincipalName").text.includes("DESKTOP-B81RTX3"), "filter by serial finds the laptop");
  ok(run(c, "(Get-MgDeviceManagementManagedDevice -Filter \"operatingSystem eq 'Windows'\").Count").text.trim() !== "0", "filter by operating system");
  ok(run(c, "Get-MgDeviceManagementManagedDevice -Filter \"colour eq 'blue'\"").text.includes("Invalid filter clause"), "unknown filter field is refused");
  ok(run(c, "Get-MgDeviceManagementManagedDevice -ManagedDeviceId nope").text.includes("404"), "unknown device id is a 404");
  const id = T.managed.find((d) => d.SerialNumber === "SKP-0015").Id;
  ok(run(c, "Sync-MgDeviceManagementManagedDevice -ManagedDeviceId " + id).text.includes("403"), "sync needs the privileged scope");
  run(c, "Connect-MgGraph -Scopes 'DeviceManagementManagedDevices.PrivilegedOperations.All' -NoWelcome");
  ok(!run(c, "Sync-MgDeviceManagementManagedDevice -ManagedDeviceId " + id + " -WhatIf").bad && !T.managed.find((d) => d.Id === id)._syncs, "sync WhatIf changes nothing");
  ok(!run(c, "Sync-MgDeviceManagementManagedDevice -ManagedDeviceId " + id).bad && T.managed.find((d) => d.Id === id)._syncs === 1, "sync counts");
  ok(!/_syncs/.test(run(c, "Get-MgDeviceManagementManagedDevice -ManagedDeviceId " + id + " | Format-List *").text), "internal fields stay hidden");
}

for (const t of TICKETS) {
  for (const sl of t.brief) { const words = sl.p.join(" ").replace(/<[^>]+>/g, "").split(/\s+/).length; ok(words <= 60, t.id + " briefing slide stays short (" + words + ")"); ok(sl.d.filter((x) => typeof x === "string").every((x) => x.length <= 12), t.id + " arrow labels fit"); }
  ok(t.ask.split(/\s+/).length <= 45, t.id + " ask stays short");
  ok(t.hints.length === 3 && t.checks.length > 0 && t.solution.length > 0, t.id + " has three hints, checks and a solution");
}
const all = fs.readFileSync(path.join(here, "content.js"), "utf8") + fs.readFileSync(path.join(here, "app.js"), "utf8") + fs.readFileSync(path.join(here, "template.html"), "utf8") + fs.readFileSync(path.join(here, "intune.js"), "utf8");
ok(!/[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}]/u.test(all), "no emoji");
ok(!/kaatje|datacenter united|dcoostkamp|\bdcu\b/i.test(all), "no real names");
console.log(fail ? "FAIL " + fail + " of " + n : "ALL OK " + n);
process.exit(fail ? 1 : 0);
