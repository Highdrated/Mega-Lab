const PIP = "pip.featherwick@" + ADM.DOMAIN;
const GROUP = "SG-Intune-Windows";
const BOX = "SKP-0014";
const pip = (t) => ADM.userByUpn(t, PIP);
const grp = (t) => t.groups.find((g) => g.g.DisplayName.toLowerCase() === GROUP.toLowerCase());
const box = (t) => t.managed.find((d) => d.SerialNumber === BOX);

const STEPS = [
  { n: 0, name: "Entra warm-up", open: true },
  { n: 1, name: "Enrol a laptop", open: true },
  { n: 2, name: "Find and inspect" }, { n: 3, name: "Compliance" }, { n: 4, name: "Configuration" }, { n: 5, name: "Apps" },
  { n: 6, name: "Autopilot" }, { n: 7, name: "Updates" }, { n: 8, name: "Leavers and lost devices" }, { n: 9, name: "Macs and phones" }, { n: 10, name: "Fault-finding" }
];

const TICKETS = [
  {
    id: "user", no: "SP-0001", sys: "Microsoft Entra ID", station: 0,
    kit: [["Connect-MgGraph", "", "Sign in and say which scopes you want"], ["Get-MgUser", "User.Read.All", "Read users. -Filter runs in Graph"], ["New-MgUser", "User.ReadWrite.All", "Create the account. Five required parameters"], ["Disconnect-MgGraph", "", "End the session"]],
    step: 0, from: "Cirra", role: "Postmaster", title: "A new courier starts Monday",
    ask: "Pip Featherwick joins the couriers on Monday. Please make the account so Pip can sign in.",
    facts: [["Display name", "Pip Featherwick"], ["Sign-in name", PIP], ["Department", "Couriers"], ["Job title", "Courier"], ["Usage location", "BE"]],
    brief: [
      { h: "People first, then devices", p: ["Intune manages devices <b>for people</b>. So before any laptop, the person has to exist in <b>Microsoft Entra ID</b>, the identity service.", "One account, one sign-in name. Set the usage location now: without it, no licence can be given later."], d: [["Pip", "a person", 0, [["starts", "Monday"], ["needs", "a laptop"]]], "account in", ["Entra ID", "who are you", 1, [["object", "user"], ["key", "userPrincipalName"], ["cmdlet", "New-MgUser"]]], "tells", ["Intune", "how is the device set up", 0, [["object", "managedDevice"], ["needs", "user + licence"]]]] },
      { h: "The same loop for every change", p: ["Every ticket is graded on these habits. They are how you avoid surprises at work.", "Ask for the smallest scopes, look before you touch, rehearse with <b>-WhatIf</b>, then read it back."], d: [["Connect", "least scopes"], "", ["Get", "look first"], "", ["-WhatIf", "rehearse", 1], "", ["Run", "the change"], "", ["Get", "verify"], "", ["Disconnect", "and log it"]] }
    ],
    learn: "Intune manages devices <b>for people</b>. So before any laptop, the person has to exist in <b>Microsoft Entra ID</b>, the identity service. One account, one sign-in name. The usage location matters later: without it, no licence can be given.",
    scopes: ["User.ReadWrite.All", "User.Read.All"], gui: "Intune admin center: Users > All users > New user > Create new user",
    checks: [
      { text: "The account exists with the right sign-in name", why: "Everything else hangs on this name. A typo here means a second account later.", test: (t) => !!pip(t) },
      { text: "Sign-in is enabled", why: "A disabled account cannot set up a laptop on Monday.", test: (t) => !!pip(t) && pip(t).AccountEnabled === true },
      { text: "Usage location is BE", why: "Microsoft refuses to assign a licence to a user with no usage location.", test: (t) => !!pip(t) && pip(t).UsageLocation === "BE" },
      { text: "Department is Couriers", why: "Groups and reports are built on this later. Fill it in now, not after the fact.", test: (t) => !!pip(t) && String(pip(t).Department || "").toLowerCase() === "couriers" }
    ],
    hints: [
      "Connect first, with only the scope this job needs. Then look before you touch: is there already a Pip?",
      "New-MgUser needs five things: -DisplayName, -UserPrincipalName, -MailNickname, -AccountEnabled and -PasswordProfile (a hashtable with a temporary password).",
      "$pw = @{ Password = 'Sky-Post-2026!'; ForceChangePasswordNextSignIn = $true }\nNew-MgUser -DisplayName 'Pip Featherwick' -UserPrincipalName '" + PIP + "' -MailNickname 'pip.featherwick' -AccountEnabled -PasswordProfile $pw -UsageLocation 'BE' -Department 'Couriers' -JobTitle 'Courier'"
    ],
    solution: [
      "Connect-MgGraph -Scopes 'User.ReadWrite.All'",
      "Get-MgUser -Filter \"startswith(displayName,'Pip')\"",
      "$pw = @{ Password = 'Sky-Post-2026!'; ForceChangePasswordNextSignIn = $true }",
      "New-MgUser -DisplayName 'Pip Featherwick' -UserPrincipalName '" + PIP + "' -MailNickname 'pip.featherwick' -AccountEnabled -PasswordProfile $pw -UsageLocation 'BE' -Department 'Couriers' -JobTitle 'Courier' -WhatIf",
      "New-MgUser -DisplayName 'Pip Featherwick' -UserPrincipalName '" + PIP + "' -MailNickname 'pip.featherwick' -AccountEnabled -PasswordProfile $pw -UsageLocation 'BE' -Department 'Couriers' -JobTitle 'Courier'",
      "Get-MgUser -UserId '" + PIP + "' -Property DisplayName,UsageLocation,Department,AccountEnabled | Format-List DisplayName,UsageLocation,Department,AccountEnabled",
      "Disconnect-MgGraph"
    ],
    reply: "Lovely. Pip's name is on the roster.",
    debrief: "You created an identity in Entra ID. The password is temporary and must be changed at first sign-in, so you never know Pip's real password."
  },
  {
    id: "licence", no: "SP-0002", sys: "Microsoft Entra ID · licensing", station: 1,
    kit: [["Get-MgSubscribedSku", "Organization.Read.All", "The licences the tenant owns, with their SkuId"], ["Set-MgUserLicense", "User.ReadWrite.All", "Add or remove licences. Both lists required"], ["Get-MgUserLicenseDetail", "User.Read.All", "Read back what one user holds"]],
    step: 0, from: "Cirra", role: "Postmaster", title: "Pip needs a licence",
    ask: "Pip needs the same licence as the other couriers: Microsoft 365 E3. It includes Intune.",
    facts: [["User", PIP], ["Licence", "Microsoft 365 E3 (SPE_E3)"]],
    brief: [
      { h: "A licence allows a service", p: ["Microsoft 365 E3 includes <b>Intune</b> and <b>Entra ID P1</b>. No Intune licence means the laptop refuses to enrol.", "In Graph a licence is a <b>SkuId</b>, a long ID. You look it up, you never type it from memory."], d: [["Usage location", "on the user", 0, [["property", "usageLocation"], ["value", "BE"]]], "needed for", ["Microsoft 365 E3", "one licence", 1, [["part", "SPE_E3"], ["id", "SkuId (guid)"], ["cmdlet", "Set-MgUserLicense"]]], "allows", ["Service plans", "inside the licence", 0, [["plan", "Intune"], ["plan", "Entra ID P1"]]]] }
    ],
    learn: "A licence is what <b>allows</b> a person to use a service. Microsoft 365 E3 includes <b>Intune</b> and <b>Entra ID P1</b>. No Intune licence means the laptop refuses to enrol. In Graph a licence is a <b>SkuId</b>, a long ID. You look it up, you never type it from memory.",
    scopes: ["User.ReadWrite.All", "User.Read.All", "Organization.Read.All", "LicenseAssignment.ReadWrite.All", "LicenseAssignment.Read.All"], gui: "Microsoft 365 admin center: Users > Active users > Pip > Licenses and apps",
    checks: [
      { text: "Pip has Microsoft 365 E3", why: "Without it, setting up the laptop ends in error 80180018.", test: (t) => !!pip(t) && ADM.hasIntune(pip(t)) }
    ],
    hints: [
      "Two scopes this time: one to read the licences the Sky Post owns, one to change the user.",
      "Get-MgSubscribedSku shows SkuPartNumber and SkuId. Keep the E3 one in a variable, then use Set-MgUserLicense. It needs both -AddLicenses and -RemoveLicenses.",
      "$e3 = Get-MgSubscribedSku | Where-Object SkuPartNumber -eq 'SPE_E3'\nSet-MgUserLicense -UserId '" + PIP + "' -AddLicenses @{ SkuId = $e3.SkuId } -RemoveLicenses @()"
    ],
    solution: [
      "Connect-MgGraph -Scopes 'User.ReadWrite.All','Organization.Read.All'",
      "Get-MgSubscribedSku | Select-Object SkuPartNumber, SkuId, ConsumedUnits",
      "$e3 = Get-MgSubscribedSku | Where-Object SkuPartNumber -eq 'SPE_E3'",
      "Set-MgUserLicense -UserId '" + PIP + "' -AddLicenses @{ SkuId = $e3.SkuId } -RemoveLicenses @() -WhatIf",
      "Set-MgUserLicense -UserId '" + PIP + "' -AddLicenses @{ SkuId = $e3.SkuId } -RemoveLicenses @()",
      "Get-MgUserLicenseDetail -UserId '" + PIP + "'",
      "Disconnect-MgGraph"
    ],
    reply: "Good. The ledger shows one more seat in use.",
    debrief: "You looked the SkuId up instead of typing it. -RemoveLicenses @() looks odd, but the command insists on both lists, even when one is empty."
  },
  {
    id: "group", no: "SP-0003", sys: "Microsoft Entra ID · groups", station: 2,
    kit: [["Get-MgGroup", "Group.Read.All", "Find groups. -Filter runs in Graph"], ["New-MgGroup", "Group.ReadWrite.All", "Create the group. Four required parameters"], ["New-MgGroupMember", "Group.ReadWrite.All", "Add a member by object Id"], ["Get-MgGroupMember", "Group.Read.All", "Read the members back"]],
    step: 0, from: "Mistral", role: "Workshop sprite", title: "A group for the new laptops",
    ask: "I want one group that says: these people get their Windows laptop managed. Start it with Pip.",
    facts: [["Group name", GROUP], ["Type", "Security, assigned membership"], ["First member", "Pip Featherwick"]],
    brief: [
      { h: "Intune talks to groups", p: ["Intune hands out everything to <b>groups</b>, never to one person at a time.", "A <b>security group</b> is a plain list of members with no mailbox. Build it once and every later setting points at it."], d: [["Pip", "a member", 0, [["added by", "object Id"], ["cmdlet", "New-MgGroupMember"]]], "member of", ["SG-Intune-Windows", "security group", 1, [["mailEnabled", "false"], ["securityEnabled", "true"], ["membership", "assigned"]]], "gets", ["Assignments", "from Intune", 0, [["now", "enrolment scope"], ["later", "policies, apps"]]]] }
    ],
    learn: "Intune hands out everything to <b>groups</b>, never to one person at a time. A <b>security group</b> is a plain list of members with no mailbox. Build the group once and every later setting points at it.",
    scopes: ["Group.ReadWrite.All", "Group.Read.All", "User.Read.All", "User.ReadWrite.All", "GroupMember.ReadWrite.All"], gui: "Intune admin center: Groups > All groups > New group",
    checks: [
      { text: "A security group named " + GROUP + " exists", why: "The name tells the next admin what it is for: SG for security group, then the purpose.", test: (t) => !!grp(t) && grp(t).g.SecurityEnabled === true && grp(t).g.MailEnabled === false },
      { text: "Pip is a member", why: "An empty group changes nothing. Membership is what switches things on for a person.", test: (t) => !!grp(t) && !!pip(t) && grp(t).members.includes(pip(t).Id) }
    ],
    hints: [
      "Check first that the group does not exist yet. Two groups with one name is allowed in Entra, and it is a mess.",
      "New-MgGroup needs -DisplayName, -MailEnabled:$false, -MailNickname and -SecurityEnabled. Members are added by their Id, not their name.",
      "$g = New-MgGroup -DisplayName '" + GROUP + "' -MailEnabled:$false -MailNickname '" + GROUP + "' -SecurityEnabled -Description 'People whose Windows laptop is managed by Intune'\n$u = Get-MgUser -UserId '" + PIP + "'\nNew-MgGroupMember -GroupId $g.Id -DirectoryObjectId $u.Id"
    ],
    solution: [
      "Connect-MgGraph -Scopes 'Group.ReadWrite.All','User.Read.All'",
      "Get-MgGroup -Filter \"displayName eq '" + GROUP + "'\"",
      "New-MgGroup -DisplayName '" + GROUP + "' -MailEnabled:$false -MailNickname '" + GROUP + "' -SecurityEnabled -WhatIf",
      "$g = New-MgGroup -DisplayName '" + GROUP + "' -MailEnabled:$false -MailNickname '" + GROUP + "' -SecurityEnabled -Description 'People whose Windows laptop is managed by Intune'",
      "$u = Get-MgUser -UserId '" + PIP + "'",
      "New-MgGroupMember -GroupId $g.Id -DirectoryObjectId $u.Id",
      "Get-MgGroupMember -GroupId $g.Id | Select-Object Id, @{ n = 'Name'; e = { $_.AdditionalProperties.displayName } }",
      "Disconnect-MgGraph"
    ],
    reply: "Tidy. I will point the workshop at that group.",
    debrief: "The group is the handle. Next week you add ten couriers to it and they get the same treatment, without touching Intune again."
  },
  {
    id: "scope", no: "SP-0004", sys: "Microsoft Intune · enrolment", station: 3, kitHead: ["MDM user scope", "Who enrols", "Use it when"],
    kit: [["None", "Nobody", "Automatic enrolment is off. A new laptop only joins Entra ID"], ["Some", "Members of the chosen groups", "You roll out group by group. The safe default"], ["All", "Everyone who signs in", "Every device is company owned and everyone is licensed"]],
    step: 1, from: "Mistral", role: "Workshop sprite", title: "Switch on automatic enrolment", portalOnly: true,
    ask: "When someone in that group signs in on a new laptop, it should land in Intune on its own. Only that group, please, not the whole tower.",
    facts: [["Setting", "MDM user scope"], ["Value", "Some"], ["Group", GROUP]],
    brief: [
      { h: "Automatic enrolment", p: ["A person signs in on a new Windows laptop with their work account. The laptop joins Entra ID <b>and</b> enrols in Intune in one go.", "The <b>MDM user scope</b> decides for whom: None, Some (a group) or All. This one is a portal job in day-to-day work."], d: [["New laptop", "first sign-in", 0, [["screen", "work or school"], ["account", "the user's own"]]], "joins", ["Entra ID", "always", 0, [["record", "device"], ["trust", "Entra joined"]]], "if in scope", ["Intune", "enrolled", 1, [["record", "managedDevice"], ["needs", "Intune licence"], ["else", "error 80180018"]]]] }
    ],
    learn: "<b>Automatic enrolment</b> means: a person signs in on a new Windows laptop with their work account, and the laptop joins Entra ID <b>and</b> enrols in Intune in one go. The <b>MDM user scope</b> decides for whom: None, Some (a group) or All. This one is a portal job in day-to-day work.",
    scopes: [], gui: "Intune admin center: Devices > Device onboarding > Enrollment > Windows > Automatic Enrollment",
    checks: [
      { text: "MDM user scope is Some", why: "All would enrol every laptop anyone signs in on, private ones included. Start narrow.", test: (t) => t.mdm.scope === "Some" },
      { text: "The scope points at " + GROUP + " only", why: "One clear group is easy to explain and easy to undo.", test: (t) => !!grp(t) && t.mdm.groups.length === 1 && t.mdm.groups[0] === grp(t).g.Id }
    ],
    hints: [
      "This lives under Devices, in the part about onboarding new devices.",
      "Devices > Device onboarding > Enrollment. On the Windows tab, open Automatic Enrollment.",
      "Set MDM user scope to Some, choose " + GROUP + ", leave the WIP user scope on None, then Save."
    ],
    solution: ["Devices > Device onboarding > Enrollment > Windows > Automatic Enrollment", "Read what is set now", "MDM user scope: Some, group " + GROUP, "WIP user scope: None", "Save", "Refresh and read it back"],
    reply: "That is the switch I wanted. Only the couriers' group.",
    debrief: "Nothing visible changed yet. You set a rule that only matters at the moment someone signs in on a new laptop."
  },
  {
    id: "enrol", no: "SP-0005", sys: "Microsoft Intune · devices", station: 4,
    kit: [["Get-MgDeviceManagementManagedDevice", "DeviceManagementManagedDevices.Read.All", "Intune's device list. Filter by serialNumber"], ["Sync-MgDeviceManagementManagedDevice", "DeviceManagementManagedDevices.PrivilegedOperations.All", "Ask one device to check in now"], ["Get-MgDevice", "Device.Read.All", "The Entra ID record of the same laptop"]],
    step: 1, from: "Pip", role: "Courier, first day", title: "Pip's laptop",
    ask: "Hello! I was told there is a laptop for me on the shelf, serial SKP-0014. Could you set it up with me and check that it is managed?",
    facts: [["Laptop", "Serial " + BOX + ", on the shelf"], ["Signs in as", PIP], ["Then", "Find it in Intune and sync it once"]],
    brief: [
      { h: "Four jobs make this one work", p: ["Take the laptop from the shelf and sign in as Pip. If the earlier jobs are right, it enrols on its own.", "Then prove it: find the device in Intune and ask it to <b>sync</b>, which means check in now. A new laptop names itself DESKTOP-something, so search by <b>serial number</b>."], d: [["Account", "ticket 1"], "", ["Licence", "ticket 2"], "", ["Group", "ticket 3"], "", ["Scope", "ticket 4"], "", ["Laptop enrols", "this ticket", 1]] }
    ],
    learn: "Take the laptop from the shelf and sign in as Pip. If the account, the licence, the group and the scope are right, it enrols on its own. Then prove it: find the device in Intune and ask it to <b>sync</b>, which means check in now. A new Windows laptop names itself DESKTOP-something, so search by <b>serial number</b>.",
    scopes: ["DeviceManagementManagedDevices.Read.All", "DeviceManagementManagedDevices.PrivilegedOperations.All", "DeviceManagementManagedDevices.ReadWrite.All"], gui: "Intune admin center: Devices > All devices > the device > Sync",
    checks: [
      { text: "The laptop is enrolled in Intune", why: "Joined to Entra ID alone is not enough. Only an enrolled device gets settings and apps.", test: (t) => !!box(t) },
      { text: "Pip is the primary user", why: "The primary user decides which of Pip's settings and apps follow the laptop.", test: (t) => !!box(t) && box(t).UserPrincipalName.toLowerCase() === PIP },
      { text: "You asked it to sync after enrolment", why: "A sync is the first thing you try when a device looks out of date. Know where it is.", test: (t) => !!box(t) && box(t)._syncs > 0 }
    ],
    hints: [
      "Click the laptop on the shelf. If sign-in fails, read the error. It tells you which earlier job is not finished.",
      "Reading devices and syncing a device are two different scopes. The default table is not helpful, so pick your own columns.",
      "$d = Get-MgDeviceManagementManagedDevice -Filter \"serialNumber eq '" + BOX + "'\"\n$d | Select-Object DeviceName, UserPrincipalName, ComplianceState, LastSyncDateTime\nSync-MgDeviceManagementManagedDevice -ManagedDeviceId $d.Id"
    ],
    solution: [
      "Connect-MgGraph -Scopes 'DeviceManagementManagedDevices.Read.All','DeviceManagementManagedDevices.PrivilegedOperations.All'",
      "Get-MgDeviceManagementManagedDevice -Filter \"serialNumber eq '" + BOX + "'\"",
      "(shelf) sign in on " + BOX + " as " + PIP,
      "$d = Get-MgDeviceManagementManagedDevice -Filter \"serialNumber eq '" + BOX + "'\"",
      "$d | Select-Object DeviceName, UserPrincipalName, ComplianceState, LastSyncDateTime",
      "Sync-MgDeviceManagementManagedDevice -ManagedDeviceId $d.Id -WhatIf",
      "Sync-MgDeviceManagementManagedDevice -ManagedDeviceId $d.Id",
      "Get-MgDeviceManagementManagedDevice -ManagedDeviceId $d.Id | Select-Object DeviceName, LastSyncDateTime",
      "Disconnect-MgGraph"
    ],
    reply: "It says the Sky Post manages this device. Thank you!",
    debrief: "Four small jobs made this one work: account, licence, group, scope. When enrolment fails in real life, you walk back through those same four."
  }
];

const LEGACY = [
  [/^\s*(Connect-AzureAD|Connect-MsolService)\b/i, "The AzureAD and MSOnline modules are retired. Sign in with Connect-MgGraph -Scopes '...' instead."],
  [/^\s*Get-(AzureADUser|MsolUser)\b/i, "Old module. The Graph command is Get-MgUser."],
  [/^\s*New-(AzureADUser|MsolUser)\b/i, "Old module. The Graph command is New-MgUser."],
  [/^\s*Set-(AzureADUser|MsolUser)\b/i, "Old module. The Graph command is Update-MgUser."],
  [/^\s*Set-(AzureADUserLicense|MsolUserLicense)\b/i, "Old module. The Graph command is Set-MgUserLicense."],
  [/^\s*(Get|New)-(AzureADGroup|MsolGroup)\b/i, "Old module. The Graph commands are Get-MgGroup and New-MgGroup."],
  [/^\s*Add-(AzureADGroupMember|MsolGroupMember)\b/i, "Old module. The Graph command is New-MgGroupMember."],
  [/^\s*Get-(AzureADDevice|MsolDevice)\b/i, "Old module. Get-MgDevice lists Entra devices. Get-MgDeviceManagementManagedDevice lists Intune devices."],
  [/^\s*Get-IntuneManagedDevice\b/i, "That is the old Intune PowerShell module. Use Get-MgDeviceManagementManagedDevice."]
];
