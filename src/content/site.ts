/**
 * site.ts: ALL the words, links, images, and data on the site live here.
 *
 * Rules of thumb:
 * - Change text by editing the strings below. You never need to open a component.
 * - Leave a field as "" (empty string) or delete it to hide it on the site.
 * - Image paths are relative to the /public folder, e.g. "/images/drone-02.jpg".
 * - Wrap a word in **double stars** to make it bold (only where noted).
 */

/* ------------------------------------------------------------------ */
/* Types                                                               */
/* ------------------------------------------------------------------ */

export type SiteImage = {
  src: string; // path inside /public, e.g. "/images/drone-02.jpg"
  alt: string; // describe the photo for screen readers
  caption?: string; // optional caption shown under the image
  position?: string; // which part stays in view when cropped, e.g. "70% center" (left/right %, up/down %)
  fit?: "cover" | "contain"; // "contain" shows the whole image with no cropping (good for CAD renders)
  video?: string; // path inside /public, e.g. "/videos/blob-demo.mp4". Turns this into a video; `src` is the still shown before play
};

export type Spec = { label: string; value: string };

export type Project = {
  slug: string; // URL: /projects/<slug>
  partNo: string; // e.g. "KM-001"
  title: string;
  hook: string; // one-line summary shown on the card
  status?: string; // e.g. "BUILT + FLYING". Empty hides the tag.
  date?: string;
  role?: string;
  tools?: string[];
  specs?: Spec[];
  showModel?: boolean; // true = show the interactive 3D drone on the detail page
  story?: {
    build?: string; // "The build"
    wrong?: string; // "What went wrong"
    result?: string; // "Result"
  };
  cover: SiteImage; // the main photo
  demo?: SiteImage; // optional video shown next to the cover on the project page (needs `video`; use a tall cover)
  gallery?: SiteImage[]; // extra photos on the detail page
  // Optional: group photos under small headings instead of one gallery.
  // Use this OR `gallery`. Tall (portrait) photos look best here.
  gallerySections?: GallerySection[];
  galleryNote?: string; // short line shown above the gallery
};

export type GallerySection = {
  title: string;
  note?: string; // optional one-liner under the heading
  shape?: "tall" | "square"; // shape of each frame (default "tall")
  images: SiteImage[];
};

export type Experience = {
  rev: string; // "C", "B", "A"
  company: string;
  role: string;
  location: string;
  dates: string;
  bullets: string[];
};

export type SkillRow = { item: string; category: string; parts: string };

/** One row in the hero feature tree. `match` = node names from the CAD file. */
export type DronePart = {
  id: string;
  label: string; // what the feature tree shows
  meta: string; // grey text on the right of the row
  count?: number; // shown as "(4)" after the label
  match: string[]; // exact node names (or prefixes ending in "*") from scripts/model-report.txt
  added?: boolean; // true = code-built part (not in the CAD file)
  /** When it flies in during the load animation (build order). */
  stage: "bottom" | "standoff" | "fc" | "top" | "screw" | "motor" | "camera" | "battery" | "prop";
  explode?: "up" | "down" | "auto"; // which way it moves in the exploded view (default auto)
  edgeThreshold?: number; // degrees; raise for dense threaded parts, 0 = no edge lines
};

/**
 * Code-built parts (motors, props, electronics). Millimetres, in the CAD's own space
 * after the viewer turns it Y-up and centres it (same numbers as the "PART CENTRES" in model-report.txt).
 * +Z is the front of the drone (camera end).
 */
export type AddedParts = {
  motorPositions: [number, number, number][]; // centre of each motor's base, on top of the arm pad
  motorDiameter: number;
  motorHeight: number;
  propDiameter: number;
  fcCenter: [number, number, number];
  fcSize: [number, number, number];
  cameraPosition: [number, number, number];
  cameraScale: number; // 1 = 12 mm micro camera
  antennaPosition: [number, number, number];
  antennaScale: number;
  batteryPosition: [number, number, number]; // bottom centre of the pack
  batterySize: [number, number, number]; // width, height, length
};

/* ------------------------------------------------------------------ */
/* Site / SEO                                                          */
/* ------------------------------------------------------------------ */

export const site = {
  name: "Kuba Mroczek",
  title: "Kuba Mroczek | Mechanical Engineer, University of Michigan",
  description:
    "MechE student at the University of Michigan. I design, machine, and build drones, machines, and things that move.",
  url: "https://kubamroczek.com",
  email: "kmroczek@umich.edu",
  linkedin: "https://www.linkedin.com/in/kubamroczek0/",
  instagram: "https://www.instagram.com/kubamroczek.0/",
  location: "Ann Arbor, MI",
  resumePath: "/Kuba_Mroczek_Resume.pdf",
  availability: "",
  university: "University of Michigan",
};

/* ------------------------------------------------------------------ */
/* Hero                                                                */
/* ------------------------------------------------------------------ */

export const hero = {
  label: "PORTFOLIO / REV 2026.11",
  subline: "MechE @ Michigan. I design, machine, and build things that move.",
  primaryCta: "Download resume",
  secondaryCta: "See the builds",
  statusBar: [
    "University of Michigan",
    "Ann Arbor, MI",
    "3 engineering internships",
  ],
  // Labels that appear on leader lines when you scroll the exploded view.
  // `part` is the feature-tree id the leader line points at.
  explodeCallouts: [
    { text: "$98.74 total build", part: "battery" },
    { text: "4 frame revisions", part: "top-plate" },
    { text: "18000KV x4", part: "motor" },
    { text: "Tuned in Betaflight", part: "fc" },
    { text: "Custom carbon fiber", part: "x-brace" },
  ],
};

/* ------------------------------------------------------------------ */
/* 3D drone model                                                      */
/* ------------------------------------------------------------------ */

// Built from scripts/model-report.txt (run `npm run model:inspect` to regenerate it).
// The Fusion export is 36 bodies: 4 carbon fiber + 32 steel. Fusion writes OBJ in cm;
// the viewer converts to mm, turns Z-up into Y-up, centres it, and scales it to fit.
// Motors, props, FC, camera, antenna, and battery are not in the export, so they are
// code-built (added: true) and placed using `addedParts` below.
export const droneModel = {
  path: "/models/drone.glb" as string | null, // set to null to use the fallback procedural drone
  documentName: "Drone_V1.2.1 (Assembly)",
  revision: "REV 4",
  rotationOffsetDeg: 0, // spin the drone around the vertical axis (degrees)
  parts: [
    // raw: "Arms" (283 x 283 x 6 mm X-frame, the largest carbon plate)
    { id: "arms", label: "Arms", meta: "carbon fiber", match: ["Arms"], stage: "bottom" },
    // raw: "X-Brace" (56 x 56 x 2 mm, under the arms)
    { id: "x-brace", label: "X-Brace", meta: "carbon fiber", match: ["X-Brace"], stage: "bottom" },
    // raw: "Main Plate" (38 x 221 x 3 mm, on top of the arms)
    { id: "main-plate", label: "Main_Plate", meta: "carbon fiber", match: ["Main_Plate"], stage: "bottom" },
    // raw: "Standoff 1" (top plate and standoff columns modelled as one carbon body)
    { id: "top-plate", label: "Standoff_1", meta: "carbon fiber", match: ["Standoff_1"], stage: "top", explode: "up" },
    // raw: "Body1", "Body1:1" ... "Body1:15" (socket head screws: 5.7 mm head, 9.65 mm long, top and bottom of the stack)
    {
      id: "screws",
      label: "Screw",
      meta: "steel",
      count: 16,
      match: ["Body1", ...Array.from({ length: 15 }, (_, i) => `Body1_${i + 1}`)],
      stage: "screw",
    },
    // raw: "Body1:16" ... "Body1:23" (13.65 mm long, through X-Brace, Arms, and Main Plate)
    {
      id: "bolts",
      label: "Bolt",
      meta: "steel",
      count: 8,
      match: Array.from({ length: 8 }, (_, i) => `Body1_${i + 16}`),
      stage: "screw",
      explode: "down",
    },
    // raw: "Body1:24" ... "Body1:31" (threaded, 11k triangles each)
    {
      id: "nuts",
      label: "Nut",
      meta: "steel",
      count: 8,
      match: Array.from({ length: 8 }, (_, i) => `Body1_${i + 24}`),
      stage: "screw",
      explode: "up",
      edgeThreshold: 70,
    },
    { id: "fc", label: "FC_ESC_AIO", meta: "BetaFPV Matrix 1S", match: [], added: true, stage: "fc" },
    { id: "motor", label: "Motor", meta: "T-Motor 18000KV", count: 4, match: [], added: true, stage: "motor" },
    { id: "prop", label: "Prop", meta: "2 in", count: 4, match: [], added: true, stage: "prop" },
    { id: "camera", label: "Camera_VTX", meta: "FPV", match: [], added: true, stage: "camera" },
    { id: "battery", label: "Battery", meta: "1S LiPo", match: [], added: true, stage: "battery" },
    // Any CAD node that matches nothing above is put in a "hardware" group automatically.
    // If that happens after a re-export, add: { id: "hardware", label: "Hardware", meta: "steel", match: [], stage: "screw" }
  ] as DronePart[],
  // Computed from the "Arms" geometry: the motor pads are ~44 mm across, centred 160 mm out
  // along each diagonal (x = z = 113.1 mm), and the top face of the arms is at y = -14.
  // Sizes are scaled to this frame so the added parts sit on the pads properly.
  addedParts: {
    motorPositions: [
      [113.1, -14, 113.1],
      [-113.1, -14, 113.1],
      [113.1, -14, -113.1],
      [-113.1, -14, -113.1],
    ],
    motorDiameter: 34,
    motorHeight: 24,
    propDiameter: 178,
    fcCenter: [0, -6, 3.5],
    fcSize: [26, 1.6, 26],
    cameraPosition: [0, 4, 112],
    cameraScale: 1.6,
    antennaPosition: [0, 22.5, -96],
    antennaScale: 1.8,
    batteryPosition: [0, 22.5, 6],
    batterySize: [30, 18, 82],
  } as AddedParts | null,
};

/* ------------------------------------------------------------------ */
/* Projects                                                            */
/* ------------------------------------------------------------------ */

export const projects: Project[] = [
  {
    slug: "blob-card-dealer",
    partNo: "KM-004",
    title: "Blob the Card Dealer",
    hook: "An automatic card dealer. Pick a deal on the touchscreen and Blob spins around the table, shooting out cards.",
    status: "BUILT + DEALING",
    date: "Fall 2026",
    role: "**__Mechanical team lead__** on a 7-person ME/EE build for Theta Tau. CAD, 3D printing, and assembly.",
    tools: ["Onshape", "3D printing", "Gear design", "Arduino Uno"],
    specs: [
      { label: "Controller", value: "Arduino Uno, runs the dealing logic" },
      { label: "Interface", value: "TFT LCD touchscreen to set up and start a deal" },
      { label: "Rotation", value: "Stepper motor driving a pinion around a fixed ring gear" },
      { label: "Card shooter", value: "DC gearmotor with a rubber-ringed feed roller" },
      { label: "Structure", value: "3D printed base, turntable, legs, and card box" },
    ],
    story: {
      build:
        "Blob had one job: deal cards so nobody at the table has to. It started as two designs in CAD, one with an open card tray and one with a closed box, and the closed box won. The base is a 3D printed plate with a ring gear built into it. A stepper motor rides on the turntable and drives a small pinion around that ring, so the whole top half spins on a shaft and bearing. Up top, a DC gearmotor turns a roller wrapped in rubber rings that grabs a card and shoots it out the front slot. An Arduino Uno runs the dealing logic, and a touchscreen on the front lets you set up the deal and start it.",
      wrong:
        "Spinning a machine full of wires means the cords want to wrap around it. Two fixes came up: a slip ring, or turning almost a full circle and then rotating back. Cord wrapping is still on the list of limitations, along with gear noise, a card box that's tight to reach into, and a shooter that isn't perfectly consistent. The next version would get greased gears, cords routed closer to the center, a larger case, and a better motor and shooter.",
      result: "It works. Tap Deal and Blob turns from spot to spot, shooting cards out to each one.",
    },
    cover: {
      src: "/images/blob-01.jpg",
      alt: "Blob, a pink 3D printed card dealer with a loaded deck and a touchscreen showing Deal and Settings buttons",
      position: "center top",
    },
    demo: {
      src: "/images/blob-demo-poster.jpg",
      video: "/videos/blob-demo.mp4",
      alt: "Blob turning on its base and dealing cards across a table",
      caption: "Demo: Blob dealing a round",
    },
    gallerySections: [
      {
        title: "Design",
        shape: "square",
        images: [
          { src: "/images/blob-cad-01.jpg", alt: "Design A, with an open card tray", fit: "contain" },
          { src: "/images/blob-cad-02.jpg", alt: "Design B, with a closed card box. This is the one that got built", fit: "contain" },
          { src: "/images/blob-cad-motion-poster.jpg", video: "/videos/blob-cad-motion.mp4", alt: "CAD motion study of the gear drive" },
        ],
      },
      {
        title: "Base and gear drive",
        images: [
          { src: "/images/blob-02.jpg", alt: "3D printed base with its ring gear and pinion", position: "center 45%" },
          { src: "/images/blob-03.jpg", alt: "Center shaft and bearing mounted in the base" },
          { src: "/images/blob-04.jpg", alt: "Turntable with its legs and stepper motor" },
        ],
      },
      {
        title: "Card shooter and electronics",
        images: [
          { src: "/images/blob-printing-poster.jpg", video: "/videos/blob-printing.mp4", alt: "Printing the card holder" },
          { src: "/images/blob-05.jpg", alt: "Feed roller with rubber rings on its DC gearmotor" },
          { src: "/images/blob-06.jpg", alt: "Motor driver boards in their printed stand" },
        ],
      },
      {
        title: "Coming together",
        images: [
          { src: "/images/blob-07.jpg", alt: "Wiring laid out on the bench" },
          { src: "/images/blob-08.jpg", alt: "First full assembly, held together with tape" },
        ],
      },
    ],
  },
  {
    slug: "fpv-drone",
    showModel: true,
    partNo: "KM-001",
    title: "2-Inch FPV Drone",
    hook: "A flying micro quad I designed and built from scratch for $98.74.",
    status: "BUILT + FLYING",
    date: "Fall 2026",
    role: "Solo project. Frame design, component selection, soldering, assembly, and tuning.",
    tools: ["Fusion 360", "Betaflight", "Soldering", "Electronics", "Prototyping"],
    specs: [
      { label: "Total cost", value: "$98.74" },
      { label: "Frame", value: "Custom carbon fiber, 4 CAD revisions" },
      { label: "CAD", value: "Fusion 360 (Drone V1.2.1)" },
      { label: "Flight controller", value: "BetaFPV Matrix 1S" },
      { label: "Motors", value: "T-Motor 18000KV (x4)" },
      { label: "Hardware", value: "McMaster-Carr, AliExpress" },
      { label: "Firmware", value: "Betaflight" },
    ],
    story: {
      build:
        "I started this as an independent project, designing a 7-inch FPV frame in Fusion 360. Then I made the call to pivot to a 2-inch design, because a smaller platform cuts prototyping costs and lets me iterate faster. I took the airframe through 4 CAD revisions and made it with standardized mounting interfaces. From there I ran the physical build end to end: I mounted the motors (2 CW, 2 CCW), soldered the motor leads to the flight controller, bound the receiver to my transmitter, and wired in the FPV camera and VTX. Before the first flight I ran a motor test with the props off and configured everything in Betaflight.",
      wrong:
        "On my first power-up I plugged in the battery without checking my connections which caused the esc to start smoking and I had to throw the whole drone out of my window. Lesson learned: a smoke stopper goes on before the first battery, every time.",
      result: "It's built, it flies, and the whole thing came in under my $100 budget at $98.74.",
    },
    cover: {
      src: "/images/drone-02.jpg",
      alt: "Finished 2-inch FPV drone with carbon fiber frame and yellow mounts",
      position: "center 55%",
    },
    gallery: [
      { src: "/images/drone-01.jpg", alt: "Close-up of the drone's wiring" },
      { src: "/images/drone-cad-01.jpg", alt: "Fusion 360 render of the 2-inch frame", fit: "contain" },
    ],
  },
  {
    slug: "e-bike",
    partNo: "KM-002",
    title: "Electric Bike Conversion",
    hook: "I turned a regular bike into an e-bike, powered through a gear I machined myself.",
    status: "",
    date: "",
    role: "Solo build. Design, CNC machining, mechanical integration, wiring, and testing.",
    tools: ["CNC machining", "Fusion 360", "Chain drive", "Wiring"],
    story: {
      build:
        "I sourced a motor online, then designed and CNC machined a custom gear to mount on the rear wheel so a chain could carry power from the motor to the wheel. From there I integrated everything: adapting the chain, wiring the motor, controller, and throttle, and mounting the battery so the whole system is functional and secure. I also set it up so the throttle works while I'm pedaling, which meant the motor drive had to coexist with the stock drivetrain without fighting it.",
    },
    cover: {
      src: "/images/ebike-03.jpg",
      alt: "Electric motor on its mounting bracket, chained to the sprocket on the rear wheel",
      position: "center 51%",
    },
    gallery: [
      { src: "/images/ebike-05.jpg", alt: "The stripped bike frame, in its old purple and orange paint", position: "center 57%" },
      { src: "/images/ebike-01.jpg", alt: "Bike fully torn down with parts laid out", position: "center 18%" },
      { src: "/images/ebike-04.jpg", alt: "Top view of the motor and the chain running to the rear-wheel sprocket", position: "center 57%" },
      { src: "/images/ebike-02.jpg", alt: "Fitting the battery pack and motor controller on the frame", position: "center 38%" },
      { src: "/images/ebike-06.jpg", alt: "The assembled and painted bike pre-build" },
    ],
  },
  {
    slug: "cnc-parts",
    partNo: "KM-003",
    title: "Precision CNC Parts",
    hook: "Parts I've programmed, machined, and inspected to tolerances as tight as ±0.0002 in.",
    status: "",
    date: "2024 to 2026",
    role: "Machine shop work at Astemo Americas and Three M Tool and Machine, plus personal projects. CAM programming, CNC operation, inspection, and quality checks.",
    tools: ["Mastercam", "CNC mill + lathe", "GD&T", "CMM", "Keyence VR-6000"],
    specs: [
      { label: "Tightest tolerance held", value: "±0.0002 in" },
      { label: "Machines", value: "Okuma, Mazak, Gildemeister CTX400, Parker-Majestic and Okamoto surface grinders" },
      { label: "Inspection", value: "Zeiss CMM, Keyence VR-6000 3D profilometer, calibrated gauges" },
      { label: "Parts inspected at Astemo", value: "100+" },
    ],
    story: {
      build:
        "A collection of parts I've machined and inspected, from my work as a Machine Shop Intern at Astemo Americas and my own personal builds. Each one starts from a drawing and ends at a finished part. Along the way I've dealt with the real constraints CAD hides: fixturing, tool access, material behavior, and surface finish. I used GD&T to check every feature against the print before a part moves on.",
    },
    cover: {
      src: "/images/cnc-02.jpg",
      alt: "Two finished octagonal machined parts on a wooden table",
      position: "center 50%",
    },
    galleryNote:
      "A sample, not the full set. A lot of the parts I've made never got a photo, so what's here is just the work I happened to capture.",
    gallerySections: [
      {
        title: "Turned shafts and pins",
        images: [
          { src: "/images/cnc-03.jpg", alt: "Long aluminum shaft with a steps" },
          { src: "/images/cnc-04.jpg", alt: "Aluminum piston rod" },
          { src: "/images/cnc-05.jpg", alt: "Other side of the piston rod", position: "center 40%" },
        ],
      },
      {
        title: "Batch runs",
        images: [
          { src: "/images/cnc-06.jpg", alt: "Stepped parts cut out", position: "center 45%" },
          { src: "/images/cnc-07.jpg", alt: "Cups with cross-drilled holes", position: "center 40%" },
        ],
      },
      {
        title: "Split clamp",
        images: [
          { src: "/images/cnc-08.jpg", alt: "Two-piece split clamp", position: "center 45%" },
          { src: "/images/cnc-09.jpg", alt: "Two-piece split clamp view two ", position: "center 60%" },
        ],
      },
      {
        title: "Milled parts",
        images: [
          { src: "/images/cnc-01.jpg", alt: "End mill cutting a feature for a fixture", position: "center 35%" },
          { src: "/images/cnc-10.jpg", alt: "Milled two part fixture, fitting together", position: "center 30%" },
        ],
      },
    ],
  },
];

/* ------------------------------------------------------------------ */
/* About                                                               */
/* ------------------------------------------------------------------ */

export const about = {
  label: "ENGINEER. MAKER. GOALKEEPER.",
  heading: "Curious by nature. Hands-on by choice.",
  photo: {
    src: "/images/about-nyc.jpg",
    alt: "Kuba standing on the Brooklyn Bridge in New York City",
    caption: "Brooklyn Bridge, NYC",
    position: "72% center",
  } as SiteImage,
  // **word** = bold
  paragraphs: [
    "I'm Kuba, a mechanical engineering student at the University of Michigan. I like taking an idea out of my head, and into the real world.",
    "**Experienced** in CAD design, manufacturing optimization, CNC operation, custom fabrication and mechanical systems. **Passionate** about robotics, fpv drones, fast cars, futuristic tech and ai development.",
  ],
  band: {
    label: "KM-GK / OFF THE BENCH",
    heading: "Calm under pressure.",
    paragraphs: [
      "I play goalkeeper for the University of Michigan club soccer team, ranked #3 in the country, and for MDA Lions at the semi-pro level. In goal and in the shop, I'm learning to read what's coming, make a decision, and own the result.",
      "Off the field, I've helped give back through Fleece and Thank You, where we distributed 1,000+ blankets, and Leveling the Playing Field, a youth charity that gets kids into sports.",
    ],
  },
};

/* ------------------------------------------------------------------ */
/* Resume                                                              */
/* ------------------------------------------------------------------ */

export const education = {
  school: "University of Michigan, Ann Arbor, MI",
  degree: "B.S.E. Mechanical Engineering",
  graduation: "",
  coursework: "Physics Mechanics, Solid Mechanics, Material Behaviors, Dynamics and Vibrations, DFM",
  involvement:
    "Theta Tau Professional Engineering Fraternity, UMich Club Soccer (ranked #3 in the U.S.), MDA Lions Semi-Pro Soccer, Fleece and Thank You (1,000+ blankets distributed), Leveling the Playing Field Youth Charity",
};

// Newest first.
export const experience: Experience[] = [
  {
    rev: "C",
    company: "Astemo Ltd.",
    role: "Machine Shop Intern",
    location: "Farmington Hills, MI",
    dates: "May 2026 to Sep 2026",
    bullets: [
      "Designed fixtures and test setups, including a Subaru Impreza mount base jig, revising part CAD for manufacturability and writing the Mastercam CNC mill program that machines all of its features.",
      "Programmed CNC lathe toolpaths in Mastercam for damper piston rods and bushings, then set up and ran jobs independently from start to finish, reusing programs across matching front and rear rod features.",
      "Calibrated 8 paired dampers by tuning compression and rebound piston stacks to match left/right force curves to performance specs, then installed and validated the assemblies on a Chevy Tahoe test vehicle.",
      'Inspected 100+ machined production parts to ±0.001" using calibrated gauges and a Keyence VR-6000 3D profilometer, catching 10+ tolerance discrepancies and revising inspection checkpoints to reduce rework.',
    ],
  },
  {
    rev: "B",
    company: "Three M Tool and Machine",
    role: "Manufacturing Engineering Intern",
    location: "Commerce, MI",
    dates: "Summers 2024 and 2025",
    bullets: [
      "Wrote CNC programs in Mastercam and modeled jaw, chuck, and fixture components in SolidWorks that were put into production use, supporting runs of up to 200 parts per day.",
      "Cut setup and cycle time by restructuring Mastercam programs with clear logic and commented parameters, making them quick for operators to read and adjust at the machine.",
      'Held tolerances to ±0.0002" across 3 CNC platforms (Okuma, Mazak, Gildemeister CTX400) and 2 surface grinders (Parker-Majestic, Okamoto), verifying parts through checklist-driven Zeiss CMM inspections.',
    ],
  },
  {
    rev: "A",
    company: "AM General",
    role: "Mechanical Engineering Intern",
    location: "Auburn Hills, MI",
    dates: "Jun 2025 to Jul 2025",
    bullets: [
      "Audited 3 production CAD models against manufacturing requirements and recommended design-for-manufacturability (DFM) changes to simplify assembly and speed up the build process.",
      "Approved assembly readiness for 3 Humvee and MIMIC prototypes by inspecting door, truck bed, windshield, and rear differential installations against assembly specifications.",
      "Updated Teamcenter Visualization models to reflect engineering design changes, keeping CAD documentation accurate for downstream engineering and production teams.",
    ],
  },
];

export const skills: SkillRow[] = [
  { item: "01", category: "CAD", parts: "SolidWorks, Onshape, Fusion 360, NX" },
  { item: "02", category: "CAM", parts: "Mastercam" },
  { item: "03", category: "Code", parts: "Python, MATLAB, C++, Arduino IDE" },
  { item: "04", category: "PLM", parts: "Teamcenter" },
  { item: "05", category: "Machining", parts: "CNC mill + lathe, Surface grinding, GD&T, CMM" },
  { item: "06", category: "Fabrication", parts: "Soldering, 3D printing, Laser cutting, Sheet metal bending" },
];

/* ------------------------------------------------------------------ */
/* Contact + footer                                                    */
/* ------------------------------------------------------------------ */

export const contact = {
  heading: "Let's build something.",
  line: "I'm always up for a good conversation!",
  headshot: { src: "/images/headshot.jpg", alt: "Headshot of Kuba Mroczek smiling", position: "center 38%" } as SiteImage,
};

export const footer = {
  drawnBy: "K. MROCZEK",
  checkedBy: "K. MROCZEK",
  revision: "improving everyday",
  sheet: "SHEET 1 OF 1",
};

/* ------------------------------------------------------------------ */
/* Section labels (the small mono labels + dimension lines)            */
/* ------------------------------------------------------------------ */

export const sections = {
  projects: { id: "projects", index: "02", label: "BUILDS", heading: "Things I've built", dimension: "4 BUILDS" },
  about: { id: "about", index: "03", label: "ABOUT", dimension: "1 PERSON" },
  resume: { id: "resume", index: "04", label: "RESUME", heading: "Experience", dimension: "3 INTERNSHIPS" },
  contact: { id: "contact", index: "05", label: "CONTACT", dimension: "" },
};

export const nav = [
  { id: "projects", label: "Builds" },
  { id: "about", label: "About" },
  { id: "resume", label: "Resume" },
  { id: "contact", label: "Contact" },
];
