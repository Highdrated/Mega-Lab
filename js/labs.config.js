const LABS_CONFIG = [
  {
    id: "admle",
    name: "Admle",
    tag: "Microsoft",
    sub: "intune · entra · the sky post",
    path: "labs/admle.html",
    ring: "ring-mid",
    angle: -64,
    glyph: '<path d="M2 12.5h12"/><path d="M8 12.5V4.5"/><path d="M5 6.5l3-3 3 3"/><path d="M4 9.5c-1.5 0-1.5-2 0-2M12 9.5c1.5 0 1.5-2 0-2"/>'
  },
  {
    id: "syncle",
    name: "Syncle",
    tag: "Microsoft",
    sub: "powershell · memory corridor",
    path: "labs/syncle.html",
    ring: "ring-mid",
    angle: -13,
    glyph: '<path d="M8 1.5l5 3v7l-5 3-5-3v-7z"/><path d="M3 4.5l5 3 5-3M8 7.5v7"/>'
  },
  {
    id: "exam-hall",
    name: "Exam hall",
    tag: "Microsoft",
    sub: "ab-650 · sc-500 · md-102 · sprint",
    path: "labs/exam-hall.html",
    ring: "ring-mid",
    angle: 39,
    ref: true,
    glyph: '<path d="M2 6l6-3.5L14 6"/><path d="M3.5 6.5v6M6.5 6.5v6M9.5 6.5v6M12.5 6.5v6M2 13.5h12"/>'
  },
  {
    id: "vigil",
    name: "Vigil",
    tag: "Microsoft",
    sub: "exam AB-650 · microsoft 365 and ai admin",
    path: "labs/vigil.html",
    ring: "ring-mid",
    angle: 39,
    inside: "exam-hall",
    glyph: '<circle cx="8" cy="8" r="6.5"/><ellipse cx="8" cy="8" rx="6.5" ry="2.4" transform="rotate(-18 8 8)"/><circle cx="8" cy="8" r="1.5"/><circle cx="13.4" cy="6.1" r="1"/>'
  },
  {
    id: "controle",
    name: "Controle",
    tag: "Microsoft",
    sub: "exam SC-500 · cloud and ai security",
    path: "labs/controle.html",
    ring: "ring-mid",
    angle: 39,
    inside: "exam-hall",
    glyph: '<path d="M3 14V6l2-1.5L7 6v2h2V6l2-1.5L13 6v8z"/><path d="M7 14v-3h2v3"/>'
  },
  {
    id: "enrolle",
    name: "Enrolle",
    tag: "Microsoft",
    sub: "exam MD-102 · endpoint administrator",
    path: "labs/enrolle.html",
    ring: "ring-mid",
    angle: 39,
    inside: "exam-hall",
    glyph: '<path d="M1.5 8l9-3.5L14.5 8l-4 3.5z"/><path d="M5 6.6L3.5 3h3M5 9.4L3.5 13h3"/>'
  },
  {
    id: "sprint",
    name: "Sprint",
    tag: "Microsoft",
    sub: "all three exams · 90 seconds",
    path: "labs/sprint.html",
    ring: "ring-mid",
    angle: 39,
    inside: "exam-hall",
    glyph: '<path d="M9 1.5L3.5 9H8l-1 5.5L12.5 7H8z"/>'
  },
  {
    id: "junle",
    name: "Junle",
    tag: "Network",
    sub: "junos · castle workstation",
    path: "labs/junle-room.html",
    ring: "ring-mid",
    angle: 90,
    glyph: '<rect x="2" y="2" width="12" height="12"/><path d="M2 6h12M6 2v12M9 9h3v3"/>'
  },
  {
    id: "junos-lab",
    name: "JunOS lab",
    tag: "Network",
    sub: "junos cli · topology",
    path: "labs/junos-lab/index.html",
    ring: "ring-mid",
    angle: 141,
    glyph: '<rect x="1" y="4" width="14" height="8" rx="1.5"/><path d="M4 8h2M7 8h2M10 8h2"/>'
  },
  {
    id: "meridian",
    name: "Meridian",
    tag: "Infrastructure",
    sub: "infra · systems officer on a carrier",
    path: "labs/meridian.html",
    ring: "ring-mid",
    angle: 193,
    glyph: '<circle cx="8" cy="8" r="6"/><path d="M2 8c2.5-2 9.5-2 12 0"/><path d="M8 2v12"/>'
  },
  {
    id: "proxle",
    name: "Proxle",
    tag: "Infrastructure",
    sub: "proxmox · build a cluster by hand",
    path: "labs/proxle.html",
    ring: "ring-mid",
    angle: 244,
    glyph: '<rect x="2" y="2.5" width="12" height="3"/><rect x="2" y="6.5" width="12" height="3"/><rect x="2" y="10.5" width="12" height="3"/><path d="M4 4h1M4 8h1M4 12h1"/>'
  },
  {
    id: "pyle",
    name: "Pyle",
    tag: "Code",
    sub: "python · the train's office car",
    path: "labs/pyle.html",
    ring: "ring-outer",
    angle: -67.5,
    glyph: '<path d="M2.5 5l3 3-3 3"/><path d="M7.5 11.5h6"/>'
  },
  {
    id: "pyle-car",
    name: "Lounge car",
    tag: "Code",
    sub: "python · lounge car, editor and terminal",
    path: "labs/pyle-car/index.html",
    ring: "ring-outer",
    angle: -22.5,
    glyph: '<rect x="1.5" y="3" width="13" height="8" rx="1"/><path d="M4 6l2 1.5L4 9M7.5 9h3M5 13.5h6M8 11v2.5"/>'
  },
  {
    id: "hexle",
    name: "Hexle",
    tag: "Code",
    sub: "html · css · witch village",
    path: "labs/hexle.html",
    ring: "ring-outer",
    angle: 22.5,
    glyph: '<path d="M8 1.5l5.5 3.2v6.6L8 14.5l-5.5-3.2V4.7z"/><path d="M8 5l3 1.7v3.6L8 12l-3-1.7V6.7z"/>'
  },
  {
    id: "spelle",
    name: "Java",
    tag: "Code",
    sub: "javascript · dungeons",
    path: "labs/spelle.html",
    ring: "ring-outer",
    angle: 67.5,
    glyph: '<path d="M3 13L11 5"/><path d="M12 1.5v3M10.5 3h3M13.5 7.5v2M12.5 8.5h2M6.5 2v2M5.5 3h2"/>'
  },
  {
    id: "passle",
    name: "Passle",
    tag: "Code",
    sub: "php · Roux's bistro",
    path: "labs/passle.html",
    ring: "ring-outer",
    angle: 112.5,
    glyph: '<path d="M3 11a5 5 0 0 1 10 0"/><path d="M2 11h12"/><path d="M8 6V5"/>'
  },
  {
    id: "seqle",
    name: "Seqle",
    tag: "Code",
    sub: "sql · bistro",
    path: "labs/seqle.html",
    ring: "ring-outer",
    angle: 157.5,
    glyph: '<rect x="2.5" y="3" width="11" height="10" rx="1"/><path d="M2.5 6.5h11M2.5 9.75h11M6.5 3v10"/>'
  },
  {
    id: "shelle",
    name: "Shelle",
    tag: "Code",
    sub: "zsh · docker",
    path: "labs/shelle.html",
    ring: "ring-outer",
    angle: 202.5,
    glyph: '<path d="M2.5 4l3.5 3-3.5 3"/><path d="M7.5 11.5h6"/>'
  },
  {
    id: "git-lab",
    name: "Git Lab",
    tag: "Code",
    sub: "git",
    path: "labs/git-lab.html",
    ring: "ring-outer",
    angle: 247.5,
    glyph: '<circle cx="4" cy="3.5" r="1.5"/><circle cx="4" cy="12.5" r="1.5"/><circle cx="12" cy="6" r="1.5"/><path d="M4 5v6M12 7.5c0 2.5-3 2.5-8 3.5"/>'
  },
  {
    id: "codex",
    name: "Codex",
    tag: "Library",
    sub: "all labs · microsoft volume inside",
    path: "labs/codex.html",
    ring: "ring-inner",
    angle: -45,
    ref: true,
    glyph: '<path d="M3 3h4a2 2 0 0 1 1 1v9a2 2 0 0 0-1-1H3z"/><path d="M13 3H9a2 2 0 0 0-1 1v9a2 2 0 0 1 1-1h4z"/>'
  },
  {
    id: "mscodex",
    name: "Codex Microsoft",
    tag: "Library",
    sub: "powershell · microsoft 365",
    path: "labs/mscodex.html",
    ring: "ring-inner",
    angle: -45,
    ref: true,
    inside: "codex",
    glyph: '<rect x="2" y="2" width="5" height="5"/><rect x="9" y="2" width="5" height="5"/><rect x="2" y="9" width="5" height="5"/><rect x="9" y="9" width="5" height="5"/>'
  },
  {
    id: "pockle",
    name: "Pockle",
    tag: "Library",
    sub: "pocket · daily reviews · python · subnetting",
    path: "labs/pockle.html",
    ring: "ring-inner",
    angle: 45,
    glyph: '<rect x="4" y="1.5" width="8" height="13" rx="1.5"/><path d="M6 5.5h4M6 8h4M6 10.5h2"/>'
  },
  {
    id: "modle",
    name: "Modle",
    tag: "Library",
    sub: "math for coding",
    path: "labs/modle/index.html",
    ring: "ring-inner",
    angle: 135,
    glyph: '<circle cx="4.5" cy="4.5" r="2"/><circle cx="11.5" cy="11.5" r="2"/><path d="M13 3L3 13"/>'
  },
  {
    id: "opsle",
    name: "Opsle",
    tag: "Library",
    sub: "ops missions · on your Mac",
    path: "labs/opsle.html",
    ring: "ring-inner",
    angle: 225,
    glyph: '<circle cx="4" cy="8" r="2"/><circle cx="12" cy="4" r="2"/><circle cx="12" cy="12" r="2"/><path d="M6 7l4-2M6 9l4 2"/>'
  }
];

const LABS_ARCHIVE = [
  {
    id: "sleeple",
    name: "Sleeple",
    tag: "Python",
    sub: "python · night train",
    path: "labs/sleeple.html",
    ring: "ring-outer",
    angle: -22.5,
    glyph: '<rect x="2" y="4" width="12" height="7" rx="1.5"/><path d="M4.5 7h2M9.5 7h2M1 14h14M5 11v1.5M11 11v1.5"/>'
  },
  {
    id: "webble",
    name: "Webble",
    tag: "Web",
    sub: "motion · css + js",
    path: "labs/webble.html",
    ring: "ring-outer",
    angle: 112.5,
    glyph: '<path d="M2 11c2-6 4-6 6 0s4 6 6 0"/><circle cx="8" cy="5" r="1.5"/>'
  },
  {
    id: "rebble",
    name: "Rebble",
    tag: "Practice",
    sub: "rebuild your projects",
    path: "labs/rebble.html",
    ring: "ring-inner",
    angle: 60,
    glyph: '<rect x="2" y="2" width="12" height="12" rx="1.5"/><path d="M2 6h12M6 6v8"/>'
  }
];
