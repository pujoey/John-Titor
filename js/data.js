/*
 data.js — Phase 0: ALL game content is declarative data.
 No logic lives here. Story is keyed scenes, not magic counters.
 Techs/facilities are arrays, not loose globals.

 Rate note: the 2015 code added `researchRate` to researchPt every 100 ms.
 Phase 0 states rates honestly as tokens per SECOND, so every rate below is
 the original value x10. Costs and relative balance are unchanged.
 (The currency was renamed Research Points -> Tokens in the AI-era retheme;
 the internal state field is still named `rp` so old saves keep working.)
*/

/***************** CHARACTERS ***************/
var CHARACTERS = {
  you: {
    name: "You",
    head: "./images/characters/you-head.webp",
    talking: "./images/characters/you-talking.webm"
  },
  john: {
    name: "John Titor",
    head: "./images/characters/john-titor-head.webp",
    talking: "./images/characters/john-titor-talking.webm",
    // John's "voice": the GW150914 black-hole chirp texture.
    // Played under his lines (the transparent talking .webm is silent).
    voice: "./voices/john-titor-blackhole-voice.mp3"
  },
  amelia: {
    name: "Amelia",
    head: "./images/characters/amelia-head.webp",
    talking: "./images/characters/amelia-talking.webm"
  }
};

/***************** FACILITIES ***************/
var FACILITIES = [
  { id: "computer", name: "AI Laptop", cost: 0, ratePerSec: 0.17,
    blurb: "Click to deploy an agent",
    icon: "./images/icons/computer.png", src: "./images/background/bg03a4.jpg",
    imgPos: [0, 0, 1024, 576] },
  { id: "lab", name: "Data Center", cost: 30, ratePerSec: 10,
    blurb: "GB300 NVL72 rack",
    icon: "./images/icons/lab.png", src: "./images/background/lab3.jpg",
    imgPos: [0, 0, 4000, 2400] },
  { id: "cern", name: "CERN", cost: 100, ratePerSec: 300,
    blurb: "Singularity research",
    icon: "./images/icons/cern.png", src: "./images/background/cern.jpg",
    imgPos: [0, 0, 1600, 823] },
  { id: "timeMachine", name: "Time Machine", cost: 1000, ratePerSec: 2000,
    blurb: "Requires C204",
    icon: "./images/icons/timeMachineIcon.png", src: "./images/background/timemachine.jpg",
    imgPos: [0, 0, 1920, 1080], triggersEnding: true }
];

/***************** TECHNOLOGIES ***************/
/* Home computer upgrade line (Phase 1, plan §5.1/§5.2). Levels do NOT stack:
   only the current machine's rate counts. Specs are real BOMs; the "real"
   line is measured/estimated real-world LLM throughput, printed in the
   upgrade panel next to the (log-curve) game rate. */
var HOME_LEVELS = [
  { level: 1, name: "AI Laptop", cost: 0, ratePerSec: 0.17,
    real: "~150 tok/s \u00b7 single-stream, 7B class",
    specs: [["CPU", "1\u00d7 Intel Core Ultra 9 285H"],
            ["GPU", "1\u00d7 RTX 5080 Laptop \u00b7 16 GB GDDR7"],
            ["NPU", "Intel AI Boost \u00b7 13 TOPS"],
            ["Memory", "2\u00d7 32 GB LPDDR5X = 64 GB"],
            ["Storage", "1\u00d7 2 TB NVMe SSD"]] },
  { level: 2, name: "Gaming Rig", cost: 8, ratePerSec: 1,
    real: "~2,600 tok/s \u00b7 est., dual-card batched serving",
    specs: [["CPU", "1\u00d7 AMD Ryzen 7 9800X3D"],
            ["GPU", "2\u00d7 RTX 5090 \u00b7 32 GB each = 64 GB"],
            ["Memory", "2\u00d7 32 GB DDR5-6000 = 64 GB"],
            ["Storage", "1\u00d7 2 TB Gen5 NVMe SSD"],
            ["PSU", "1600 W"]] },
  { level: 3, name: "W775 Workstation", cost: 25, ratePerSec: 4,
    real: "20 PFLOPS FP4 \u00b7 peak AI performance",
    specs: [["CPU", "1\u00d7 NVIDIA Grace 72-Core \u00b7 GB300 Desktop Superchip"],
            ["GPU", "1\u00d7 NVIDIA Blackwell Ultra \u00b7 252 GB HBM3e"],
            ["Memory", "496 GB LPDDR5X + 252 GB HBM3e = 748 GB coherent"],
            ["Storage", "2\u00d7 M.2 Gen6 x4 + 2\u00d7 M.2 Gen5 x4"],
            ["Network", "2\u00d7 400 Gb/s QSFP (ConnectX-8) + 10 GbE"],
            ["PSU", "1600 W Platinum \u00b7 closed-loop liquid cooling"]] },
  { level: 4, name: "G894 Home Server", cost: 60, ratePerSec: 25,
    real: "1.8 TB/s NVLink GPU-to-GPU \u00b7 HGX B300",
    specs: [["CPU", "2\u00d7 AMD EPYC 9555 (9005-series)"],
            ["GPU", "8\u00d7 NVIDIA B300 SXM (HGX) \u00b7 288 GB HBM3e each = 2,304 GB"],
            ["Memory", "24\u00d7 32 GB DDR5 ECC RDIMM = 768 GB"],
            ["Storage", "4\u00d7 3.84 TB U.2 Gen5 NVMe (8 bays) + 2\u00d7 M.2"],
            ["Network", "ConnectX-8 onboard \u00b7 8\u00d7 800 Gb/s OSFP"],
            ["PSU", "12\u00d7 3000 W Titanium redundant"]] }
];

var TECHS = [
  { id: "tech1", name: "Multi-Agent Systems", cost: 5, ratePerSec: 0.05,
    track: "Time Travel", icon: "./images/technology/tech002.png",
    voice: "./voices/angels.mp3", scene: "afterTech1",
    description: "What's more important, the data or the jazz? Sure, sure, 'Information should be free' and all that - but anyone can set information free. The jazz is in how you do it, what you do it to, and in almost getting caught without getting caught. The data is 1's and 0's. Life is the jazz. <br> -- Datatech Sinder Roze , 'Infobop'" },
  { id: "tech2", name: "Advanced Subatomic Theory", cost: 20, ratePerSec: 0.12,
    track: "Time Travel", icon: "./images/technology/tech012.png",
    voice: "./voices/univ.mp3", scene: null,
    description: "The substructure of the universe regresses infinitely towards smaller and smaller components. Behind atoms we find electrons, and behind electrons, quarks. Each layer unraveled reveals new secrets, but also new mysteries. <br> -- Academician Prokhor Zakharov , 'For I Have Tasted the Fruit'" },
  { id: "tech3", name: "Social Psych", cost: 40, ratePerSec: 0.12,
    track: "Hoax", icon: "./images/technology/tech004.png",
    voice: "./voices/tech4.mp3", scene: "afterHoaxTech",
    description: "If you can discover a better way of life than office-holding for your future rulers, a well-governed city becomes a possibility. For only in such a state will those rule who are truly rich, not in gold, but in the wealth that makes happiness—a good and wise life. <br> -- Plato , 'The Republic'" },
  { id: "tech4", name: "Applied Physics", cost: 50, ratePerSec: 0.12,
    track: "Time Travel", icon: "./images/technology/tech003.png",
    voice: "./voices/tech3.mp3", scene: null,
    description: "Scientific theories are judged by the coherence they lend to our natural experience and the simplicity with which they do so. The grand principle of the heavens balances on the razor's edge of truth. <br> -- Comissioner Pravin Lal , 'A History of Science'" },
  { id: "tech5", name: "Intellectual Integrity", cost: 50, ratePerSec: 0.12,
    track: "Hoax", icon: "./images/technology/proj004.png",
    voice: "./voices/tech37.mp3", scene: null,
    description: "Man's unfailing capacity to believe what he prefers to be true rather than what the evidence shows to be likely and possible has always astounded me. We long for a caring Universe which will save us from our childish mistakes, and in the face of mountains of evidence to the contrary we will pin all our hopes on the slimmest of doubts. God has not been proven not to exist, therefore he must exist. <br> -- Academician Prokhor Zakharov , 'For I Have Tasted the Fruit'" },
  { id: "tech6", name: "Secrets of the Human Brain", cost: 60, ratePerSec: 0.12,
    track: "Hoax", icon: "./images/technology/proj009.png",
    voice: "./voices/tech48.mp3", scene: null,
    description: "There are only two ways in which we can account for a necessary agreement of experience with the concepts of its objects: either experience makes these concepts possible or these concepts make experience possible. <br> -- Immanuel Kant , 'Critique of Pure Reason'" },
  { id: "tech7", name: "Ethical Calculus", cost: 70, ratePerSec: 0.12,
    track: "Hoax", icon: "./images/technology/proj024.png",
    voice: "./voices/tech44.mp3", scene: null,
    description: "Some vices miss what is right because they are deficient, others because they are excessive, in feelings or in actions, while virtue finds and chooses the mean. <br> -- Aristotle , 'Nichomachean Ethics'" }
];

/***************** STORY SCENES ***************/
/* A scene is an ordered list of lines. char: null = narration / no portrait. */
var SCENES = {
  intro: [
    { char: "john", text: "Slack Message: Hi, my name is John Titor. Do you have a min?" },
    { char: "john", text: "John: I saw your post on the Time Travel Portal Forum which led me to you." },
    { char: "john", text: "John: This may come as a shock to you, but I am a TIME TRAVELER." },
    { char: "john", text: "John: I was just about to give up hope on anyone knowing who Tipler or Kerr was on this worldline." },
    { char: "john", text: "John: The basics for time travel start at CERN in about a year and end in 2034 with the first 'time machine' built by GE." },
    { char: "john", text: "John: Too bad you know nothing about time travel or I'd teach you how to build a time machine." },
    { char: "john", text: "John: If you still want to know about time travel, then why don't you start by learning the basics of time travel first?" },
    { char: "john", text: "(Click on the computer to deploy your first agent)" },
    { char: "you", text: "You: That was a weird conversation." },
    { char: "you", text: "You: Could he really be telling the truth, or is this just an eloborate HOAX?" },
    { char: "you", text: "You: I guess I will follow his advice to do some research on my own for now..." },
    { char: "amelia", text: "(Your sister Amelia, taps you on the back)" },
    { char: "amelia", text: "Amelia: AWESOME SAUCE!!!!!" },
    { char: "amelia", text: "Amelia: Oh, sorry to spy on you but I overheard everything..." },
    { char: "amelia", text: "Amelia: Do you think John's a REAL time traveler?" },
    { char: "amelia", text: "Amelia: Tell you what I'll help you do some research too." },
    { char: "amelia", text: "Amelia: I am not as smart as you but I will do my best!!" },
    { char: null, text: "( Each click on the computer deploys a new AI agent into your swarm — and each deployment generates +1 token. )" },
    { char: null, text: "( The goal of the game is to generate as many tokens as possible, then spend them like money to research new technologies and build new facilities. )" },
    { char: null, text: "( Hover mouse over the icons on the upper right to find more info. )" },
    { char: null, text: "( Amelia's agents join your swarm too, adding 0.017 to your token generation rate continuously. )" },
    { char: null, text: "( BE SURE TO THANK AMELIA! )" }
  ],
  afterTech1: [
    { char: "john", text: "John: Congratulation, I've noticed your effort on researching 'Multi-Agent Systems'." },
    { char: "john", text: "John: Being able to coordinate many agents at once — each one searching, testing, and cross-checking the others..." },
    { char: "john", text: "John: ... and a swarm is only as smart as what it shares. Sites such as IEEE, Quora, or Stackoverflow will be critical to your research on time travel." },
    { char: "you", text: "You: John, wait! Don't you think it's time to let me in on the secret of time travel?" },
    { char: "you", text: "You: ...OR is this all a big HOAX?" },
    { char: "john", text: "John: ...Fine, here's a list for basic systems for a gravity distortion system that will allow time travel." },
    { char: "john", text: "John: Magnetic housing units for dual microsignularities, Electron injection manifold to alter mass and gravity of microsingularities." },
    { char: "john", text: "John: Cooling and x-ray venting system, and lastly, gravity sensors (VGL system)" },
    { char: "john", text: "John: Like I said, all in due time... Keep up the good work." }
  ],
  afterHoaxTech: [
    { char: "amelia", text: "Amelia: Hey Bro, I see that you researched 'Social Psych'." },
    { char: "amelia", text: "Amelia: When you research a tech that belongs to TRACK: HOAX." },
    { char: "amelia", text: "Amelia: You will progress the game in the path to debunk John Titor's story as a HOAX." },
    { char: "amelia", text: "Amelia: You will have to make a choice how the game ends." },
    { char: "amelia", text: "Amelia: Research tech on the TRACK: TIME TRAVEL will bring you closer to build a time machine." },
    { char: "amelia", text: "Amelia: Make sure you mouseover the research ICONs to find out which TRACK the tech belongs to." }
  ],
  endingTimeTravel: [
    { char: "you", text: "You: Finally, the time machine is built" },
    { char: "you", text: "You: It took tremendous effort for the whole team." },
    { char: "you", text: "You: Oh, well, let's start the time machine." },
    { char: null, text: "Computer: Starting initiate sequence...please type in password" },
    { char: "you", text: "You: g..i..t..c..h..e..c..k..o..u..t..m..a..s..t..e..r.. and ENTER!!" }
  ]
};
