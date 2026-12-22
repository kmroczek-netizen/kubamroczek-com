# Editing kubamroczek.com

Everything you'd normally want to change lives in **one file: `src/content/site.ts`**.
You should never need to open a component to change words, links, or photos.

## Run it on your computer

You need Node.js (already installed). In a terminal, in this folder:

```
npm install        # first time only
npm run dev        # open http://localhost:3000, page reloads as you edit
```

To test the real production build:

```
npm run build
npm start          # http://localhost:3000
```

## Change text

Open `src/content/site.ts` and edit the strings. Sections are labelled with comments
(Site / SEO, Hero, Projects, About, Resume, Contact). A few tips:

- Leave a field as `""` (empty) to hide it. For example, `status: ""` hides the status tag.
- In the About paragraphs, a project's `role`, and its write-up (`build`, `wrong`, `result`),
  `**word**` makes a word bold and `__word__` underlines it.
- Don't use em dashes. Use a period, comma, colon, or "to".

## Swap or add a photo

1. Put the image in `public/images/` (JPG or PNG, around 2000 px wide is plenty).
2. Use exactly the file name `site.ts` expects (for example `drone-02.jpg`), or change the
   `src` in `site.ts` to your new file name.
3. Update the `alt` text so it describes the photo.
4. If the crop cuts off the wrong part, add `position` to that photo in `site.ts`, e.g.
   `position: "72% center"` (left/right first, then up/down). The About photo and the
   headshot already use this.

If a file is missing, the site shows a hatched CAD-style placeholder with the file path,
never a broken image. These are the files it looks for right now:

```
public/images/drone-01.jpg      drone in your hand (FPV camera + yellow mounts)
public/images/drone-02.jpg      full drone on carpet (cover)
public/images/drone-cad-01.jpg  Fusion 360 render (shown uncropped: fit "contain")
public/images/ebike-01.jpg      bike torn down on the driveway
public/images/ebike-02.jpg      fitting the battery and controller
public/images/ebike-03.jpg      motor + chain at the rear wheel (cover)
public/images/ebike-04.jpg      top view of the motor and chain
public/images/ebike-05.jpg      stripped frame in the old purple/orange paint
public/images/ebike-06.jpg      assembled blue bike
public/images/cnc-01.jpg        end mill cutting a part (Milled parts)
public/images/cnc-02.jpg        two octagonal machined parts (cover)
public/images/cnc-03.jpg        long stepped shaft (Turned shafts and pins)
public/images/cnc-04.jpg        threaded rod (Turned shafts and pins)
public/images/cnc-05.jpg        turned pin (Turned shafts and pins)
public/images/cnc-06.jpg        batch of stepped parts (Batch runs)
public/images/cnc-07.jpg        cross-drilled cups (Batch runs)
public/images/cnc-08.jpg        split clamp on the table (Split clamp)
public/images/cnc-09.jpg        split clamp in hand (Split clamp)
public/images/cnc-10.jpg        milled block (Milled parts)
public/images/blob-01.jpg       finished Blob with the touchscreen on (cover)
public/images/blob-cad-01.jpg   Design A CAD (Design)
public/images/blob-cad-02.jpg   Design B CAD (Design)
public/images/blob-02.jpg       ring gear and pinion (Base and gear drive)
public/images/blob-03.jpg       shaft and bearing (Base and gear drive)
public/images/blob-04.jpg       turntable and stepper (Base and gear drive)
public/images/blob-05.jpg       feed roller and motor (Card shooter and electronics)
public/images/blob-06.jpg       driver boards in their stand (Card shooter and electronics)
public/images/blob-07.jpg       bench wiring (Coming together)
public/images/blob-08.jpg       first full assembly (Coming together)
public/images/blob-*-poster.jpg stills shown before each Blob video plays
public/images/about-nyc.jpg     you on the Brooklyn Bridge
public/images/headshot.jpg      headshot (shown round in Contact)
```

Missing-photo checks happen at build time, so after adding photos restart `npm run dev`
(or redeploy) to see them.

## Add a video

Videos live in `public/videos/`. In `site.ts`, take any gallery photo and add
`video: "/videos/your-file.mp4"` to it. Its `src` becomes the still people see before
they press play. Videos have no autoplay, start muted, and only download when played.

- Use **MP4 (H.264)**, not the `.MOV` straight off an iPhone, which many browsers can't
  play. Keep each one under about 10 MB.
- Check what's in the background first: faces, names, open browser tabs.
- To put a video beside the main photo at the top of a project page, use `demo` (see the
  Blob project). It works best with a tall cover photo.

## Add a project

To group a project's photos under small headings (like the CNC page), use
`gallerySections` instead of `gallery`: each section has a `title`, an optional `note`,
and its own `images`. Add `shape: "square"` to a section for square frames (good for CAD). `galleryNote` adds a line above the whole gallery.

Copy one of the objects in the `projects` array in `site.ts`, paste it at the end, and
change it. Give it a new `slug` (lowercase, dashes, e.g. `"robot-arm"`) and `partNo`
(e.g. `"KM-005"`). Its page at `/projects/robot-arm` is created automatically, and the
"Next build" links loop through every project in order. On the home page, the first
project is the big flagship sheet; the rest alternate wide and narrow in a staggered pair, and a last one with no partner gets a full-width sheet.
Update `sections.projects.dimension` (e.g. `"5 BUILDS"`) too.

## Replace the resume PDF

Overwrite `public/Kuba_Mroczek_Resume.pdf` with the new file (same name). Every resume
button on the site points at it. Keep the phone number off the web version.

## The 3D drone

- The real geometry comes from your Fusion 360 export in `assets-src/drone/`.
  To update it: export OBJ + MTL from Fusion into that folder (any file name), then run

  ```
  npm run model:inspect   # writes scripts/model-report.txt (part names, sizes, units)
  npm run model:build     # writes public/models/drone.glb
  ```

  The build keeps every Fusion body as its own node so highlighting and exploding work.
- **From your CAD (36 bodies):** Arms, X-Brace, Main Plate, Standoff 1 (top plate +
  standoff columns, one carbon body), 16 socket head screws, 8 bolts, 8 threaded nuts.
- **Code-built (not in the export):** motors, props, FC/ESC board, FPV camera, VTX
  antenna, battery. Their positions and sizes are plain numbers in
  `droneModel.addedParts` in `site.ts`. Nudge them there (millimetres; +Y is up,
  +Z is the front/camera end).
- Feature tree rows are `droneModel.parts`. `match` lists the node names from
  `scripts/model-report.txt` (Fusion's `Body1:3` becomes `Body1_3`). Any body that
  matches nothing goes into a group with id `"hardware"`; add a row with that id if a
  re-export ever leaves parts unmatched.
- `rotationOffsetDeg` turns the drone if you want it to face a different way.
- Set `droneModel.path` to `null` to show the built-in procedural 2-inch quad instead.
- Explode callout text is in `hero.explodeCallouts`.

Note on scale: Fusion exports OBJ in centimetres, and this export measures about
284 mm across the arms (motor pads ~320 mm apart diagonally), which is 7-inch class,
not 2-inch. The viewer scales any model to fit, so it looks right either way, and the
code-built parts are sized to match the frame. If you have the 2-inch V1.2.1 file, export
it and run the two commands above.

## Colours and fonts

Colours are defined once in `src/app/globals.css` under `@theme` (paper, panel, grid,
ink, graphite, aluminum, layout-blue). Fonts are set up in `src/app/layout.tsx`.

## Check before you deploy

```
npm run lint
npm run build
npm start                 # in one terminal
npm run qa:shots          # in another: screenshots to qa/screenshots/, lists console errors
```

## Deploy (Vercel)

1. Push this folder to a GitHub repo.
2. On vercel.com, "Add New Project", import the repo, keep the defaults, Deploy.
3. In the project's Settings > Domains, add `kubamroczek.com` and follow the DNS steps.
4. In the Analytics tab, enable Web Analytics (it's cookieless; it only runs on Vercel).

Every push to the main branch redeploys automatically.
