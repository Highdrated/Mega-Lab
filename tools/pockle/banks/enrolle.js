POCKET.register({
  id: "enrolle",
  name: "Enrolle",
  topic: "MD-102",
  href: "enrolle.html",
  keys: ["enrolle.v1"],
  units: [
    {"id":"a1","title":"Berth A · Join types"},
    {"id":"a2","title":"Berth A · dsregcmd and groups"},
    {"id":"b1","title":"Berth B · Automatic enrolment"},
    {"id":"b2","title":"Berth B · Restrictions and limits"},
    {"id":"c1","title":"Berth C · Push certificate and personal devices"},
    {"id":"c2","title":"Berth C · Automated device enrollment"},
    {"id":"d1","title":"Berth D · Managed Google Play and work profiles"},
    {"id":"d2","title":"Berth D · Company Android devices"}
  ],
  done: function (get) {
try { var s = get("enrolle.v1"); if (!s || typeof s !== "object" || !s.done || typeof s.done !== "object") return []; var need = {a1:"l4", a2:"l6", b1:"b4", b2:"b6", c1:"c1", c2:"c4", d1:"d1", d2:"d4"}; return Object.keys(need).filter(function (u) { return !!s.done[need[u]]; }); } catch (e) { return []; }
},
  sample: {
    "enrolle.v1": "{\"done\":{\"l0\":true,\"l1\":true,\"l2\":true,\"l3\":true,\"l4\":true,\"l5\":true,\"l6\":true,\"l7\":true,\"b0\":true,\"b1\":true,\"b2\":true},\"plates\":11,\"streak\":1,\"lastDay\":\"\",\"mistakes\":[],\"theme\":\"drafting\",\"current\":\"b3\"}"
  },
  sampleDone: ["a1","a2"],
  cards: [
    {"u":"a1","q":"A welder signs in to a company laptop with her work account. The yard has no servers. What is the laptop?","o":["Entra joined","Entra registered","Entra hybrid joined"],"a":0,"why":"Company-owned, work account, cloud only. That is Entra joined."},
    {"u":"a1","q":"A personal laptop runs Windows 11 Home. Which identity can it get?","o":["Entra joined","Entra hybrid joined","Entra registered"],"a":2,"why":"Home cannot join. It can only be registered."},
    {"u":"a1","q":"Which account do people use to sign in to a hybrid joined device?","o":["Their on-premises AD account","A personal Microsoft account","A shared yard account"],"a":0,"why":"A hybrid joined device is joined to on-premises AD. So people sign in with their AD account."},
    {"u":"a1","q":"Which join does Microsoft recommend for new company Windows devices?","o":["Entra hybrid joined","Entra registered","Entra joined"],"a":2,"why":"A plain Entra join. Pick hybrid only when something still needs on-premises AD."},
    {"u":"a1","q":"Who owns an Entra registered device?","o":["The person","The company","Microsoft"],"a":0,"why":"Registered is for personal devices: my device, work account added."},
    {"u":"a2","q":"dsregcmd /status shows WorkplaceJoined : YES. The other two lines say NO. What is the device?","o":["Entra joined","Entra registered","Entra hybrid joined"],"a":1,"why":"WorkplaceJoined means a work account was added. That is a registered device."},
    {"u":"a2","q":"Why does dsregcmd still print AzureAdJoined?","o":["It checks Azure VMs only","AzureAd is the old name of Entra ID","It is a second, separate service"],"a":1,"why":"Entra ID used to be called Azure AD. The output kept the old name."},
    {"u":"a2","q":"Where do you run dsregcmd /status?","o":["In the Intune admin center","In the Entra admin center","On the Windows device itself"],"a":2,"why":"It is a command you type on the device you want to check."},
    {"u":"a2","q":"In a dynamic rule, what does -eq mean?","o":["Equals","Not equal","Contains"],"a":0,"why":"A rule is property, operator, value. -eq is the operator for equals."},
    {"u":"a2","q":"Who adds devices to an Assigned group?","o":["You, by hand","A rule, on its own","Intune, at enrolment"],"a":0,"why":"Assigned means by hand. In a dynamic group, a rule does the work."},
    {"u":"b1","q":"The tenant has Intune but only Entra ID Free. Do Windows devices enrol automatically?","o":["Yes, always","No, people must start enrolment themselves","Only hybrid joined ones"],"a":1,"why":"Automatic enrolment needs Entra ID P1 or P2. Without it, people enrol by hand."},
    {"u":"b1","q":"The pilot group enrolled fine. Which MDM user scope comes next?","o":["None","Some","All"],"a":2,"why":"Start with Some and a small pilot group. Move to All when it works."},
    {"u":"b1","q":"A device is joined in Entra ID but not enrolled. Which step is missing before policies arrive?","o":["Enrolment in Intune","A second join","A Windows licence"],"a":0,"why":"Join gives the identity. Enrolment brings the device under Intune management."},
    {"u":"b2","q":"Which restriction sets how many devices one person may enrol?","o":["Device platform restriction","Device limit restriction","MDM user scope"],"a":1,"why":"The device limit restriction counts devices. The platform restriction decides which kinds may enrol."},
    {"u":"b2","q":"Where do you set Maximum number of devices per user?","o":["Entra admin center, Device settings","Intune admin center, Enrollment","Windows Settings on the device"],"a":0,"why":"It is an Entra setting. The Intune one is the device limit restriction."},
    {"u":"b2","q":"Intune allows 5 devices per person. Entra allows 10. How many can a person enrol?","o":["5","10","15"],"a":0,"why":"The lower number is the one people hit. Intune stops the sixth device."},
    {"u":"b2","q":"You want a new restriction policy to beat the default one. What does it need?","o":["The same name","An Entra ID P2 licence","A higher priority"],"a":2,"why":"The default policy applies to everyone until a policy with a higher priority is assigned."},
    {"u":"c1","q":"Who gives you the Apple MDM push certificate?","o":["Microsoft","Apple","Google"],"a":1,"why":"You request it from Apple and add it to Intune."},
    {"u":"c1","q":"The push certificate is no longer active. What happens to new iPhone enrolments?","o":["They still work","Only iPads enrol","They fail"],"a":2,"why":"Every Apple enrolment method depends on an active push certificate."},
    {"u":"c1","q":"Which personal Apple option leaves the device itself unenrolled?","o":["Device enrollment","Account-driven user enrollment","App protection (MAM)"],"a":2,"why":"App protection manages only the work apps. The device is not enrolled."},
    {"u":"c1","q":"Which personal Apple option gives Intune the most control?","o":["Device enrollment","Account-driven user enrollment","App protection (MAM)"],"a":0,"why":"Device enrollment manages the whole device. The other two manage less, so the owner keeps more privacy."},
    {"u":"c2","q":"Can a device enrollment manager account enrol ADE devices?","o":["Yes","No"],"a":1,"why":"ADE does not work with device enrollment manager accounts."},
    {"u":"c2","q":"Under which Intune page does the ADE token go?","o":["Automatic Enrollment","Enrollment program tokens","Managed Google Play"],"a":1,"why":"Devices > Enrollment > Apple > Enrollment program tokens."},
    {"u":"c2","q":"A school wants ADE for its iPads. Where are they registered?","o":["Apple School Manager","Managed Google Play","The Company Portal app"],"a":0,"why":"Schools use Apple School Manager. Companies use Apple Business Manager."},
    {"u":"d1","q":"Does a personal Android phone need a factory reset to get a work profile?","o":["Yes, always","No"],"a":1,"why":"The work profile is added next to her own apps. Nothing is wiped."},
    {"u":"d1","q":"Can Intune manage the personal photos on a phone with a work profile?","o":["Yes, all of them","Only after a reset","No, they stay outside the work profile"],"a":2,"why":"Intune manages only the work profile. Personal apps and photos stay outside it."},
    {"u":"d2","q":"COSU is the short name for which type?","o":["Dedicated","Fully managed","Corporate-owned work profile"],"a":0,"why":"Corporate-owned, single use: a kiosk or scanner with no user."},
    {"u":"d2","q":"COPE means corporate-owned, personally enabled. Which type is that?","o":["Fully managed","Dedicated","Corporate-owned work profile"],"a":2,"why":"The company owns it, and the user may keep some personal apps."},
    {"u":"d2","q":"Which two methods enrol company Android phones in bulk, straight out of the box?","o":["QR code and NFC","Zero-touch and Knox Mobile Enrollment","Company Portal and the Play Store"],"a":1,"why":"Zero-touch and Knox Mobile Enrollment are the bulk methods. QR code and NFC suit a few devices by hand."},
    {"u":"d2","q":"Why block Android device administrator enrolment?","o":["It costs extra","It only works on Samsung","Google deprecated it"],"a":2,"why":"It is the old way to manage Android. Block it with a device platform restriction."}
  ]
});
