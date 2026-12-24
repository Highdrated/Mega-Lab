const ADM = (() => {
const GM = "Microsoft.Graph.PowerShell.Models.";
const T_MD = GM + "MicrosoftGraphManagedDevice";
const T_DEV = GM + "MicrosoftGraphDevice";
const T_GRP = GM + "MicrosoftGraphGroup";
const E3 = "05e9a617-0261-4cee-bb44-138d3ef5d965";
const DOMAIN = "skypost.onmicrosoft.com";
const ALL_SCOPES = ["User.ReadWrite.All", "Group.ReadWrite.All", "Directory.ReadWrite.All", "Organization.Read.All", "DeviceManagementManagedDevices.ReadWrite.All", "DeviceManagementManagedDevices.PrivilegedOperations.All", "Device.Read.All"];
const MD_READ = ["DeviceManagementManagedDevices.Read.All", "DeviceManagementManagedDevices.ReadWrite.All"];
const MD_PRIV = ["DeviceManagementManagedDevices.PrivilegedOperations.All"];
const GROUP_WRITE = ["Group.ReadWrite.All", "Directory.ReadWrite.All", "Group.Create"];
const SHELF = [
  { serial: "SKP-0014", model: "Skyline 14", maker: "Cumulus Works", name: "DESKTOP-7Q2K4LM" },
  { serial: "SKP-0015", model: "Skyline 14", maker: "Cumulus Works", name: "DESKTOP-B81RTX3" },
  { serial: "SKP-0016", model: "Skyline 16", maker: "Cumulus Works", name: "DESKTOP-M04HZP9" }
];

function obj(type, props) { const o = {}; Object.defineProperty(o, PS.TYPE, { value: type, writable: true }); return Object.assign(o, props || {}); }
function rng(seed) { let s = seed >>> 0; return () => { s = (Math.imul(s, 1664525) + 1013904223) >>> 0; return s / 4294967296; }; }
function guid(r) { const h = () => Math.floor(r() * 16).toString(16); let s = ""; for (const n of [8, 4, 4, 4, 12]) { for (let i = 0; i < n; i++) s += h(); s += "-"; } return s.slice(0, -1); }
function hash(str) { let h = 2166136261; for (let i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }

function sky(s) { return s.replace(/halvardco\.onmicrosoft\.com/gi, DOMAIN).replace(/Halvard & Co/g, "The Sky Post").replace(/Halvard/g, "Sky Post").replace(/halvard/g, "skypost").replace(/HLV-/g, "SKY-"); }
function rename(v, seen) {
  seen = seen || new Set();
  if (!v || typeof v !== "object" || v instanceof Date || seen.has(v)) return v;
  seen.add(v);
  if (v instanceof Map) { for (const [k, x] of v) { if (typeof x === "string") v.set(k, sky(x)); else rename(x, seen); } return v; }
  for (const k of Object.keys(v)) { const x = v[k]; if (typeof x === "string") v[k] = sky(x); else rename(x, seen); }
  return v;
}

function err(msg, cmd, kind) { return new PS.PSErr(msg, { cmd, term: true, kind: kind || "runtime" }); }
function needScope(ctx, cmd, any) {
  if (!ctx.mg) throw err("Authentication needed. Please call Connect-MgGraph.", cmd, "auth");
  if (any && !any.some((s) => ctx.mg.scopes.some((x) => x.toLowerCase() === s.toLowerCase()))) throw err("Insufficient privileges to complete the operation.\n\nStatus: 403 (Forbidden)\nErrorCode: Authorization_RequestDenied", cmd, "scope");
}
function whatIf(ctx, b, op) { if (!b.WhatIf) return false; ctx.host.push({ text: "What if: Performing the operation \"" + op + "\" on target \"" + op + "\"." }); return true; }

function managedFrom(t, d, owner, i) {
  const r = rng(9100 + i * 13);
  const os = d.OperatingSystem === "MacMDM" ? "macOS" : d.OperatingSystem;
  const days = 30 + Math.floor(r() * 500);
  return obj(T_MD, {
    Id: guid(r), ActivationLockBypassCode: null, AndroidSecurityPatchLevel: os === "Android" ? "2026-11-05" : "", AzureAdDeviceId: d.DeviceId, AzureAdRegistered: true,
    ComplianceGracePeriodExpirationDateTime: new Date(253402214400000), ComplianceState: d.IsCompliant === false ? "noncompliant" : "compliant",
    DeviceEnrollmentType: os === "Windows" ? "windowsAzureADJoin" : "userEnrollment", DeviceName: d.DisplayName, EnrolledDateTime: new Date(PS.NOW.getTime() - days * 864e5),
    IsEncrypted: i % 6 !== 5, LastSyncDateTime: d.ApproximateLastSignInDateTime, ManagedDeviceOwnerType: os === "Windows" || os === "macOS" ? "company" : "personal", ManagementAgent: "mdm",
    Manufacturer: os === "Windows" ? "Cumulus Works" : os === "Android" ? "Google" : "Apple", Model: os === "Windows" ? "Skyline 14" : os === "macOS" ? "MacBook Air" : os === "iOS" ? "iPhone" : "Pixel",
    OperatingSystem: os, OSVersion: d.OperatingSystemVersion, SerialNumber: os === "Windows" ? "SKP-" + String(1000 + i * 7) : guid(r).slice(0, 10).toUpperCase(),
    UserDisplayName: owner.DisplayName, UserId: owner.Id, UserPrincipalName: owner.UserPrincipalName
  });
}

function seed(t) {
  rename(t);
  t.domain = DOMAIN;
  t.mdm = { scope: "None", groups: [] };
  t.managed = [];
  t.devices.forEach((d, i) => { if (d.IsManaged) t.managed.push(managedFrom(t, d, t.users[(i * 5) % 43], i)); });
  t.shelf = {};
  for (const s of SHELF) t.shelf[s.serial] = { state: "new", upn: null, err: null };
  return t;
}
function freshTenant() { return seed(new PS.Ctx().t); }
function ctxFor(t, admin) {
  const c = new PS.Ctx(t);
  const fs = {};
  for (const k of Object.keys(c.fs)) fs[sky(k)] = { text: sky(c.fs[k].text), at: c.fs[k].at };
  c.fs = fs;
  if (admin) c.mg = { scopes: ALL_SCOPES.slice(), account: "veyra@" + DOMAIN, quiet: true };
  return c;
}

function userByUpn(t, upn) { const s = String(upn || "").trim().toLowerCase(); return t.users.find((u) => u.UserPrincipalName.toLowerCase() === s); }
function hasIntune(u) { return u.AssignedLicenses.some((l) => l.SkuId === E3); }
function inScope(t, u) { return t.mdm.scope === "All" || (t.mdm.scope === "Some" && t.groups.some((g) => t.mdm.groups.includes(g.g.Id) && g.members.includes(u.Id))); }
function setMdm(t, scope, groups) { t.mdm = { scope, groups: scope === "Some" ? groups.slice() : [] }; }

function enrol(t, serial, upn) {
  const box = SHELF.find((s) => s.serial === serial), slot = t.shelf[serial];
  if (!box || !slot) return { ok: false, code: "nobox" };
  const fail = (code, msg) => { slot.state = "failed"; slot.err = msg; slot.upn = upn; return { ok: false, code, msg }; };
  const u = userByUpn(t, upn);
  if (!u) return fail("nouser", "We couldn't find an account with that username. Try another account.");
  if (!u.AccountEnabled) return fail("blocked", "Your account has been locked. Contact your support person to unlock it, then try again.");
  const scoped = inScope(t, u);
  if (scoped && !hasIntune(u)) return fail("80180018", "Something went wrong.\nThere was an error with your license. You can try to do this again or contact your system administrator with the error code 80180018.");
  const r = rng(hash(serial) + t.devices.length);
  const dev = obj(T_DEV, { AccountEnabled: true, ApproximateLastSignInDateTime: new Date(), DeletedDateTime: null, DeviceId: guid(r), DisplayName: box.name, Id: guid(r), IsCompliant: scoped ? true : null, IsManaged: scoped ? true : null, OperatingSystem: "Windows", OperatingSystemVersion: "10.0.26100.2605", TrustType: "AzureAd" });
  t.devices.push(dev);
  slot.upn = u.UserPrincipalName; slot.err = null; slot.entraId = dev.Id;
  if (!scoped) { slot.state = "joined"; return { ok: true, managed: false }; }
  const md = obj(T_MD, {
    Id: guid(r), ActivationLockBypassCode: null, AndroidSecurityPatchLevel: "", AzureAdDeviceId: dev.DeviceId, AzureAdRegistered: true, ComplianceGracePeriodExpirationDateTime: new Date(253402214400000),
    ComplianceState: "compliant", DeviceEnrollmentType: "windowsAzureADJoin", DeviceName: box.name, EnrolledDateTime: new Date(), IsEncrypted: false, LastSyncDateTime: new Date(), ManagedDeviceOwnerType: "company",
    ManagementAgent: "mdm", Manufacturer: box.maker, Model: box.model, OperatingSystem: "Windows", OSVersion: "10.0.26100.2605", SerialNumber: serial, UserDisplayName: u.DisplayName, UserId: u.Id, UserPrincipalName: u.UserPrincipalName
  });
  md._syncs = 0;
  t.managed.push(md);
  slot.state = "managed"; slot.mdId = md.Id;
  return { ok: true, managed: true };
}
function resetBox(t, serial) { const slot = t.shelf[serial]; if (slot) { slot.state = "new"; slot.err = null; slot.upn = null; } }

function mdFilter(f, cmd) {
  const src = String(f).trim();
  const fields = { devicename: "DeviceName", serialnumber: "SerialNumber", userprincipalname: "UserPrincipalName", operatingsystem: "OperatingSystem", compliancestate: "ComplianceState", manufacturer: "Manufacturer", model: "Model", id: "Id", azureaddeviceid: "AzureAdDeviceId" };
  const bad = () => err("Invalid filter clause: " + src + "\n\nStatus: 400 (BadRequest)\nErrorCode: BadRequest", cmd, "filter");
  const parts = src.split(/\s+and\s+/i).map((p) => {
    let m = /^(\w+)\s+(eq|ne)\s+'((?:[^']|'')*)'$/i.exec(p.trim());
    if (m) { const k = fields[m[1].toLowerCase()]; if (!k) throw bad(); const v = m[3].replace(/''/g, "'").toLowerCase(); const ne = m[2].toLowerCase() === "ne"; return (d) => (String(d[k] === null ? "" : d[k]).toLowerCase() === v) !== ne; }
    m = /^(startswith|contains)\(\s*(\w+)\s*,\s*'((?:[^']|'')*)'\s*\)$/i.exec(p.trim());
    if (m) { const k = fields[m[2].toLowerCase()]; if (!k) throw bad(); const v = m[3].toLowerCase(); const sw = m[1].toLowerCase() === "startswith"; return (d) => { const s = String(d[k] === null ? "" : d[k]).toLowerCase(); return sw ? s.startsWith(v) : s.includes(v); }; }
    throw bad();
  });
  return (d) => parts.every((p) => p(d));
}
function pick(d, props) {
  const c = obj(T_MD, Object.assign({}, d));
  if (props) { const keep = props.map((p) => String(p).toLowerCase()); for (const k of Object.keys(c)) if (!keep.includes(k.toLowerCase()) && k !== "Id") c[k] = null; }
  for (const k of Object.keys(c)) if (k.startsWith("_")) delete c[k];
  return c;
}
const P = (pos, extra) => Object.assign({ kind: "value" }, pos === null ? {} : { pos }, extra || {});
const S = () => ({ kind: "switch" });
function def(name, spec) { spec.name = name; spec.ver = "2.25.0"; spec.ctype = "Function"; PS.CMDS[name.toLowerCase()] = spec; }

def("Get-MgDeviceManagementManagedDevice", { module: "Microsoft.Graph.DeviceManagement", params: { ManagedDeviceId: P(null), All: S(), Filter: P(null), Top: P(null, { type: "System.Int32" }), Property: P(null, { type: "System.String[]", alias: ["Select"] }) },
  run({ ctx, b, name }) {
    const sub = b.ManagedDeviceId !== undefined ? "Get" : "List";
    needScope(ctx, name + "_" + sub, MD_READ);
    const props = b.Property === undefined ? null : PS.flat(b.Property).flatMap((p) => String(p).split(",")).map((p) => p.trim()).filter(Boolean);
    if (sub === "Get") {
      const id = String(b.ManagedDeviceId).toLowerCase();
      const d = ctx.t.managed.find((x) => x.Id.toLowerCase() === id);
      if (!d) throw err("Not Found\n\nStatus: 404 (NotFound)\nErrorCode: ResourceNotFound", name + "_Get", "notfound404");
      return [pick(d, props)];
    }
    let list = ctx.t.managed.slice();
    if (b.Filter !== undefined) list = list.filter(mdFilter(b.Filter, name + "_List"));
    if (b.Top !== undefined) list = list.slice(0, +b.Top);
    return list.map((d) => pick(d, props));
  } });
def("Sync-MgDeviceManagementManagedDevice", { module: "Microsoft.Graph.DeviceManagement.Actions", whatif: true, params: { ManagedDeviceId: P(null, { req: true }), PassThru: S() },
  run({ ctx, b, name }) {
    needScope(ctx, name + "_Sync", MD_PRIV);
    const id = String(b.ManagedDeviceId).toLowerCase();
    const d = ctx.t.managed.find((x) => x.Id.toLowerCase() === id);
    if (!d) throw err("Not Found\n\nStatus: 404 (NotFound)\nErrorCode: ResourceNotFound", name + "_Sync", "notfound404");
    if (whatIf(ctx, b, name + "_Sync")) return [];
    d.LastSyncDateTime = new Date(); d._syncs = (d._syncs || 0) + 1;
    return b.PassThru ? [true] : [];
  } });
def("New-MgGroup", { module: "Microsoft.Graph.Groups", whatif: true, params: { DisplayName: P(null), MailEnabled: S(), MailNickname: P(null), SecurityEnabled: S(), Description: P(null), GroupTypes: P(null, { type: "System.String[]" }) },
  run({ ctx, b, name }) {
    const cmd = name + "_CreateExpanded";
    needScope(ctx, cmd, GROUP_WRITE);
    const need = (p, v) => { if (v === undefined || v === "") throw err("A value is required for property '" + p + "' of resource 'Group'.\n\nStatus: 400 (BadRequest)\nErrorCode: Request_BadRequest", cmd, "newgroup-missing"); };
    need("displayName", b.DisplayName); need("mailEnabled", b.MailEnabled); need("mailNickname", b.MailNickname); need("securityEnabled", b.SecurityEnabled);
    const nick = String(b.MailNickname);
    if (/[\s@()\\[\]";:<>,]/.test(nick)) throw err("Invalid value specified for property 'mailNickname' of resource 'Group'.\n\nStatus: 400 (BadRequest)\nErrorCode: Request_BadRequest", cmd, "newgroup-nick");
    if (ctx.t.groups.some((g) => String(g.g.MailNickname).toLowerCase() === nick.toLowerCase())) throw err("Another object with the same value for property mailNickname already exists.\n\nStatus: 400 (BadRequest)\nErrorCode: Request_BadRequest", cmd, "newgroup-dup");
    const types = b.GroupTypes === undefined ? [] : PS.flat(b.GroupTypes).map(String);
    if (b.MailEnabled && !types.includes("Unified")) throw err("The service does not currently support writes of mail-enabled groups. Please ensure that the mail-enablement property is unset and the security-enablement property is set.\n\nStatus: 400 (BadRequest)\nErrorCode: Request_BadRequest", cmd, "newgroup-mail");
    if (whatIf(ctx, b, cmd)) return [];
    const g = obj(T_GRP, { Classification: null, CreatedDateTime: new Date(), Description: b.Description === undefined ? null : String(b.Description), DisplayName: String(b.DisplayName), GroupTypes: types, Id: guid(rng(ctx.t.groups.length * 131 + 7)), Mail: types.includes("Unified") ? nick + "@" + ctx.t.domain : null, MailEnabled: !!b.MailEnabled, MailNickname: nick, SecurityEnabled: !!b.SecurityEnabled, Visibility: types.includes("Unified") ? "Private" : null });
    ctx.t.groups.push({ g, members: [] });
    return [obj(T_GRP, Object.assign({}, g))];
  } });

PS.DISPLAY[T_MD] = ["Id", "ActivationLockBypassCode", "AndroidSecurityPatchLevel", "AzureAdDeviceId", "AzureAdRegistered"];
PS.DISPLAY[T_GRP] = PS.DISPLAY[T_GRP] || ["DisplayName", "Id", "MailNickname", "Description", "GroupTypes"];
PS.PROPTYPES[T_MD] = { AzureAdRegistered: "System.Nullable[bool]", ComplianceGracePeriodExpirationDateTime: "System.Nullable[datetime]", EnrolledDateTime: "System.Nullable[datetime]", IsEncrypted: "System.Nullable[bool]", LastSyncDateTime: "System.Nullable[datetime]" };

if (typeof HELP !== "undefined") {
  rename(HELP);
  HELP["Get-MgDeviceManagementManagedDevice"] = { syn: "Gets the devices that Intune manages.", ex: [
    ["Pick your own columns", "Get-MgDeviceManagementManagedDevice -All | Select-Object DeviceName, UserPrincipalName, ComplianceState, LastSyncDateTime", "The default table shows the first few properties in alphabetical order, which is rarely what you want."],
    ["One laptop by serial number", "Get-MgDeviceManagementManagedDevice -Filter \"serialNumber eq 'SKP-0014'\"", "The filter runs in Graph. Needs DeviceManagementManagedDevices.Read.All."]] };
  HELP["Sync-MgDeviceManagementManagedDevice"] = { syn: "Asks one managed device to check in with Intune now.", ex: [
    ["Rehearse first", "Sync-MgDeviceManagementManagedDevice -ManagedDeviceId $d.Id -WhatIf", "Shows what would happen and changes nothing."],
    ["Sync", "Sync-MgDeviceManagementManagedDevice -ManagedDeviceId $d.Id", "Needs DeviceManagementManagedDevices.PrivilegedOperations.All. Read access is not enough."]] };
  const more = {
    "New-MgUser": { syn: "Creates a user in Microsoft Entra ID.", ex: [
      ["Temporary password first", "$pw = @{ Password = 'Temp-Pass-2026!'; ForceChangePasswordNextSignIn = $true }", "The person must change it at first sign-in."],
      ["Create the user", "New-MgUser -DisplayName 'Wren Alder' -UserPrincipalName 'wren.alder@skypost.onmicrosoft.com' -MailNickname 'wren.alder' -AccountEnabled -PasswordProfile $pw -UsageLocation 'BE'", "Five are required: DisplayName, UserPrincipalName, MailNickname, AccountEnabled, PasswordProfile. Needs User.ReadWrite.All."]] },
    "Set-MgUserLicense": { syn: "Adds or removes licences for a user.", ex: [
      ["Add one licence", "Set-MgUserLicense -UserId wren.alder@skypost.onmicrosoft.com -AddLicenses @{ SkuId = $sku.SkuId } -RemoveLicenses @()", "Both lists are required, even when one is empty. The user needs a usage location first."]] },
    "New-MgGroupMember": { syn: "Adds a member to a group.", ex: [
      ["Add a user", "New-MgGroupMember -GroupId $g.Id -DirectoryObjectId $u.Id", "Both are object Ids, not names. Needs Group.ReadWrite.All."]] },
    "Get-MgGroup": { syn: "Gets groups from Microsoft Entra ID.", ex: [
      ["Find a group by name", "Get-MgGroup -Filter \"displayName eq 'SG-VPN-Users'\"", "The filter runs in Graph. Needs Group.Read.All."]] },
    "Get-MgGroupMember": { syn: "Gets the members of a group.", ex: [
      ["Members with their names", "Get-MgGroupMember -GroupId $g.Id | Select-Object Id, @{ n = 'Name'; e = { $_.AdditionalProperties.displayName } }", "Members come back as directory objects. The name sits in AdditionalProperties."]] }
  };
  for (const k of Object.keys(more)) if (!HELP[k]) HELP[k] = more[k];
  HELP["New-MgGroup"] = { syn: "Creates a group in Microsoft Entra ID.", ex: [
    ["Security group", "New-MgGroup -DisplayName 'SG-Example' -MailEnabled:$false -MailNickname 'SG-Example' -SecurityEnabled", "All four are required. -MailEnabled:$false is how you pass false to a switch."]] };
}

return { GM, T_MD, E3, DOMAIN, SHELF, ALL_SCOPES, freshTenant, ctxFor, userByUpn, hasIntune, inScope, setMdm, enrol, resetBox, sky };
})();
