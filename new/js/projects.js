/* The project list: order here is the order of Previous / Next and of the homepage project scroll.
   live: false hides a project everywhere on the site: no Previous / Next links point to it,
   and its own page sends visitors back to the homepage.

   Homepage project scroll (js/project-scroll.js):
     client + tags = the three pills, in order: agency, design type 1, design type 2
                     (from Figma ProjectSelection_v1a and Sam's demos).
     seq           = the object's full turn from Sam's AE export (frame 000 = rest pose).
                     loop = frames in one seamless turn, when the last frame repeats the first.
                     ease = the turn was rendered with an ease (After Effects bezier); evened out in code.
     x, y, w, h    = where those frames sit on the 1920x1080 frame artboard at the rest pose
                     (y is negative when the object already pokes over the top edge).

   Phones and tablets (js/mobile-home.js, Figma Mobile - Home+ProjectSelection):
     m = the still on the project card: Sam's export (src), placed like the Figma frame: top-left
         corner (x, y) and size (w, h) in Figma px, measured from the card's top-left corner.
         cut = optional [x, y, w, h] box (card px) trimmed off the still (Figma "Subtract").

   Order (Nov 12, Sam): Google Ads leads, on advice from a motion art director who reviewed the book.

   Composer: cleared by Whipsaw for the site (Oct 30, 2026). */
// Phone stills (m): placed from Figma Mobile - Home+ProjectSelection_v2 (633:684, 634:813, 634:727), Nov 16,
// in px of that 402-wide frame. m.rot tilts a still.
// m.spin (Sam, Nov 28): the phone turntable, 60 frames from img/projects (every 3rd, starting at the
// resting pose), drawn at scale s and angle rot, centred on cx, cy (Figma px on the 402 x 821 phone artboard).
// Order (Sam, Nov 19): Spotify, Google Ads, LISTEN, Composer. AT&T goes in once its turntable is rendered.
window.PROJECTS = [
  // Spotify (BYTE): Sam's Blender turntable SpotifyMug_turntable_v02, cropped to the full turn. Placed to
  // match Figma ProjectSelection_v2 (633:583): mug body tilted 13.3deg, 1.39x, handle on the right
  // (frame 31). Case study: spotify.html (Nov 17).
  { id: 'spotify',    title: 'Spotify',    href: 'spotify.html',    live: true,
    client: 'BYTE', tags: ['Design', 'Motion'],
    seq: { path: 'img/projects/spotify', frames: 180, x: 541.2, y: -511.1, w: 925.8, h: 1511.5, rest: 31, rot: 13.3 },
    // Phone still: frame 31 with the same tilt baked in (no Figma phone frame for Spotify yet)
    m: { src: 'img/mobile/spotify.webp', x: 52, y: 92, w: 306, h: 664,
         spin: { path: 'img/mobile/spin/spotify', s: 0.6182, rot: 13.5, cx: 228.2, cy: 420.7, fw: 667, fh: 1089 } } },   // Nov 19 carousel: 85%, lower, clear of the logo
  { id: 'google-ads', title: 'Google Ads', href: 'google-ads.html', live: true,
    client: 'Entropico', tags: ['Design', 'Motion'],
    // Placed to match Figma Website Design > ProjectSelection_v2 (633:537), Nov 16: frame 1, 6% larger, tilted -1deg
    seq: { path: 'img/projects/google-ads', frames: 180, loop: 179, x: 386.7, y: -106.8, w: 1106.6, h: 1146.9, rest: 1, rot: -1 },
    m: { src: 'img/mobile/google-ads.webp', x: -107, y: 121.5, w: 620, h: 654.9,
         spin: { path: 'img/mobile/spin/google-ads', s: 0.5132, rot: 4, cx: 202.1, cy: 435.2, fw: 1044, fh: 1082 } } },
  // LISTEN (Figma: Playground > ProjectSelection_v1a 116:89). Sam's plate sequence placed to match the
  // Figma frame: plate scaled 101% at (-13, -104), cropped to the object's full turn.
  { id: 'listen',     title: 'Listen Mag', href: 'listen.html',     live: true,
    client: 'Listen Mag', tags: ['Social', 'Motion'],
    seq: { path: 'img/projects/listen', frames: 180, x: 399.1, y: -2, w: 1065, h: 1196, ease: [0.333, 0, 0.667, 1] },
    m: { src: 'img/mobile/listen.webp', x: -26.8, y: 199, w: 473.3, h: 538.3,
         spin: { path: 'img/mobile/spin/listen', s: 0.45, rot: -1, cx: 216.5, cy: 465.5, fw: 1065, fh: 1196 } } },   // Nov 19: fitted to Figma 688:229 (frame 0)
  { id: 'composer',   title: 'Composer',   href: 'composer.html',   live: true,
    client: 'Whipsaw', tags: ['Art Direction', 'Motion'],
    // Placed to match Figma ProjectSelection_v2 (633:506), Nov 16: lands on frame 114 (turned to show the
    // cylinder on the left, as in the Figma), 4% larger, tilted 1deg
    seq: { path: 'img/projects/composer', frames: 180, x: 489, y: 7.7, w: 962, h: 1217.8, rest: 12, rot: 1 },   // Sam, Nov 19: starts on this pose (tube on the right, badge to the front)
    m: { src: 'img/mobile/composer.webp', x: 7.8, y: 179.8, w: 392.7, h: 587,
         spin: { path: 'img/mobile/spin/composer', s: 0.54, rot: 14, cx: 217, cy: 502, fw: 925, fh: 1171 } } },   // Nov 19: fitted to Figma 688:258 (frame 20, 14deg)
];

// Site menu (Sam, Dec 18): one list for every menu on the site. Desktop: the Menu pill in the glass footer
// (js/nav.js). Phones: the Menu button in the header and the same pill (js/mobile-menu.js).
window.SITE_MENU = [['Home', 'index.html'], ['Projects', 'projects.html'], ['About', 'about.html'], ['Contact', 'contact.html']];
