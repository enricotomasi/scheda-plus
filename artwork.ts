// IDs e file versionati: non sovrascrivere una versione usata nei piani archiviati.
export type Artwork = {
  name: string;
  src: string;
  author: string;
  sourceLabel: string;
  sourceUrl: string;
  license: string;
  licenseUrl: string;
  changes: string;
  frames: {label: string; url: string}[];
};
export const artworks: Readonly<Record<string, Artwork>> = {
  "hack-squat-ev1": {
    "name": "Hack Squat Machine",
    "src": "/artwork/hack-squat-ev1.png",
    "author": "Everkinetic (Greg Priday)",
    "sourceLabel": "github.com/everkinetic/data",
    "sourceUrl": "https://github.com/everkinetic/data/tree/446bb9a3d0c3beb6b84f7c9d77dfc8af707a2ab6/dist/png",
    "license": "CC BY-SA 4.0",
    "licenseUrl": "https://creativecommons.org/licenses/by-sa/4.0/",
    "changes": "Ritaglio e affiancamento di due pose; disegni non alterati.",
    "frames": [
      {
        "label": "0123-relaxation.png",
        "url": "https://github.com/everkinetic/data/blob/446bb9a3d0c3beb6b84f7c9d77dfc8af707a2ab6/dist/png/0123-relaxation.png"
      },
      {
        "label": "0123-tension.png",
        "url": "https://github.com/everkinetic/data/blob/446bb9a3d0c3beb6b84f7c9d77dfc8af707a2ab6/dist/png/0123-tension.png"
      }
    ]
  },
  "incline-smith-ev1": {
    "name": "Panca inclinata 30° Multipower",
    "src": "/artwork/incline-smith-ev1.png",
    "author": "Everkinetic (Greg Priday)",
    "sourceLabel": "github.com/everkinetic/data",
    "sourceUrl": "https://github.com/everkinetic/data/tree/446bb9a3d0c3beb6b84f7c9d77dfc8af707a2ab6/dist/png",
    "license": "CC BY-SA 4.0",
    "licenseUrl": "https://creativecommons.org/licenses/by-sa/4.0/",
    "changes": "Ritaglio e affiancamento di due pose; disegni non alterati.",
    "frames": [
      {
        "label": "0081-relaxation.png",
        "url": "https://github.com/everkinetic/data/blob/446bb9a3d0c3beb6b84f7c9d77dfc8af707a2ab6/dist/png/0081-relaxation.png"
      },
      {
        "label": "0081-tension.png",
        "url": "https://github.com/everkinetic/data/blob/446bb9a3d0c3beb6b84f7c9d77dfc8af707a2ab6/dist/png/0081-tension.png"
      }
    ]
  },
  "seated-leg-curl-ev1": {
    "name": "Leg Curl seduto",
    "src": "/artwork/seated-leg-curl-ev1.png",
    "author": "Everkinetic (Greg Priday)",
    "sourceLabel": "github.com/everkinetic/data",
    "sourceUrl": "https://github.com/everkinetic/data/tree/446bb9a3d0c3beb6b84f7c9d77dfc8af707a2ab6/dist/png",
    "license": "CC BY-SA 4.0",
    "licenseUrl": "https://creativecommons.org/licenses/by-sa/4.0/",
    "changes": "Ritaglio e affiancamento di due pose; disegni non alterati.",
    "frames": [
      {
        "label": "0119-relaxation.png",
        "url": "https://github.com/everkinetic/data/blob/446bb9a3d0c3beb6b84f7c9d77dfc8af707a2ab6/dist/png/0119-relaxation.png"
      },
      {
        "label": "0119-tension.png",
        "url": "https://github.com/everkinetic/data/blob/446bb9a3d0c3beb6b84f7c9d77dfc8af707a2ab6/dist/png/0119-tension.png"
      }
    ]
  },
  "lateral-raise-ev1": {
    "name": "Alzate laterali",
    "src": "/artwork/lateral-raise-ev1.png",
    "author": "Everkinetic (Greg Priday)",
    "sourceLabel": "github.com/everkinetic/data",
    "sourceUrl": "https://github.com/everkinetic/data/tree/446bb9a3d0c3beb6b84f7c9d77dfc8af707a2ab6/dist/png",
    "license": "CC BY-SA 4.0",
    "licenseUrl": "https://creativecommons.org/licenses/by-sa/4.0/",
    "changes": "Ritaglio e affiancamento di due pose; disegni non alterati.",
    "frames": [
      {
        "label": "0018-relaxation.png",
        "url": "https://github.com/everkinetic/data/blob/446bb9a3d0c3beb6b84f7c9d77dfc8af707a2ab6/dist/png/0018-relaxation.png"
      },
      {
        "label": "0018-tension.png",
        "url": "https://github.com/everkinetic/data/blob/446bb9a3d0c3beb6b84f7c9d77dfc8af707a2ab6/dist/png/0018-tension.png"
      }
    ]
  },
  "pushdown-ev1": {
    "name": "Push Down sbarra",
    "src": "/artwork/pushdown-ev1.png",
    "author": "Everkinetic (Greg Priday)",
    "sourceLabel": "github.com/everkinetic/data",
    "sourceUrl": "https://github.com/everkinetic/data/tree/446bb9a3d0c3beb6b84f7c9d77dfc8af707a2ab6/dist/png",
    "license": "CC BY-SA 4.0",
    "licenseUrl": "https://creativecommons.org/licenses/by-sa/4.0/",
    "changes": "Ritaglio e affiancamento di due pose; disegni non alterati.",
    "frames": [
      {
        "label": "0205-relaxation.png",
        "url": "https://github.com/everkinetic/data/blob/446bb9a3d0c3beb6b84f7c9d77dfc8af707a2ab6/dist/png/0205-relaxation.png"
      },
      {
        "label": "0205-tension.png",
        "url": "https://github.com/everkinetic/data/blob/446bb9a3d0c3beb6b84f7c9d77dfc8af707a2ab6/dist/png/0205-tension.png"
      }
    ]
  },
  "leg-press-ev1": {
    "name": "Leg Press 45°",
    "src": "/artwork/leg-press-ev1.png",
    "author": "Everkinetic (Greg Priday)",
    "sourceLabel": "github.com/everkinetic/data",
    "sourceUrl": "https://github.com/everkinetic/data/tree/446bb9a3d0c3beb6b84f7c9d77dfc8af707a2ab6/dist/png",
    "license": "CC BY-SA 4.0",
    "licenseUrl": "https://creativecommons.org/licenses/by-sa/4.0/",
    "changes": "Ritaglio e affiancamento di due pose; disegni non alterati.",
    "frames": [
      {
        "label": "0127-relaxation.png",
        "url": "https://github.com/everkinetic/data/blob/446bb9a3d0c3beb6b84f7c9d77dfc8af707a2ab6/dist/png/0127-relaxation.png"
      },
      {
        "label": "0127-tension.png",
        "url": "https://github.com/everkinetic/data/blob/446bb9a3d0c3beb6b84f7c9d77dfc8af707a2ab6/dist/png/0127-tension.png"
      }
    ]
  },
  "underhand-pulldown-ev1": {
    "name": "Vertical Traction inversa",
    "src": "/artwork/underhand-pulldown-ev1.png",
    "author": "Everkinetic (Greg Priday)",
    "sourceLabel": "github.com/everkinetic/data",
    "sourceUrl": "https://github.com/everkinetic/data/tree/446bb9a3d0c3beb6b84f7c9d77dfc8af707a2ab6/dist/png",
    "license": "CC BY-SA 4.0",
    "licenseUrl": "https://creativecommons.org/licenses/by-sa/4.0/",
    "changes": "Ritaglio e affiancamento di due pose; disegni non alterati.",
    "frames": [
      {
        "label": "0093-relaxation.png",
        "url": "https://github.com/everkinetic/data/blob/446bb9a3d0c3beb6b84f7c9d77dfc8af707a2ab6/dist/png/0093-relaxation.png"
      },
      {
        "label": "0093-tension.png",
        "url": "https://github.com/everkinetic/data/blob/446bb9a3d0c3beb6b84f7c9d77dfc8af707a2ab6/dist/png/0093-tension.png"
      }
    ]
  },
  "leg-extension-ev1": {
    "name": "Leg Extension",
    "src": "/artwork/leg-extension-ev1.png",
    "author": "Everkinetic (Greg Priday)",
    "sourceLabel": "github.com/everkinetic/data",
    "sourceUrl": "https://github.com/everkinetic/data/tree/446bb9a3d0c3beb6b84f7c9d77dfc8af707a2ab6/dist/png",
    "license": "CC BY-SA 4.0",
    "licenseUrl": "https://creativecommons.org/licenses/by-sa/4.0/",
    "changes": "Ritaglio e affiancamento di due pose; disegni non alterati.",
    "frames": [
      {
        "label": "0142-relaxation.png",
        "url": "https://github.com/everkinetic/data/blob/446bb9a3d0c3beb6b84f7c9d77dfc8af707a2ab6/dist/png/0142-relaxation.png"
      },
      {
        "label": "0142-tension.png",
        "url": "https://github.com/everkinetic/data/blob/446bb9a3d0c3beb6b84f7c9d77dfc8af707a2ab6/dist/png/0142-tension.png"
      }
    ]
  },
  "dumbbell-shrug-ev1": {
    "name": "Scrollate con manubri",
    "src": "/artwork/dumbbell-shrug-ev1.png",
    "author": "Everkinetic (Greg Priday)",
    "sourceLabel": "github.com/everkinetic/data",
    "sourceUrl": "https://github.com/everkinetic/data/tree/446bb9a3d0c3beb6b84f7c9d77dfc8af707a2ab6/dist/png",
    "license": "CC BY-SA 4.0",
    "licenseUrl": "https://creativecommons.org/licenses/by-sa/4.0/",
    "changes": "Ritaglio e affiancamento di due pose; disegni non alterati.",
    "frames": [
      {
        "label": "0005-relaxation.png",
        "url": "https://github.com/everkinetic/data/blob/446bb9a3d0c3beb6b84f7c9d77dfc8af707a2ab6/dist/png/0005-relaxation.png"
      },
      {
        "label": "0005-tension.png",
        "url": "https://github.com/everkinetic/data/blob/446bb9a3d0c3beb6b84f7c9d77dfc8af707a2ab6/dist/png/0005-tension.png"
      }
    ]
  },
  "cable-curl-ev1": {
    "name": "Curl cavo basso",
    "src": "/artwork/cable-curl-ev1.png",
    "author": "Everkinetic (Greg Priday)",
    "sourceLabel": "github.com/everkinetic/data",
    "sourceUrl": "https://github.com/everkinetic/data/tree/446bb9a3d0c3beb6b84f7c9d77dfc8af707a2ab6/dist/png",
    "license": "CC BY-SA 4.0",
    "licenseUrl": "https://creativecommons.org/licenses/by-sa/4.0/",
    "changes": "Ritaglio e affiancamento di due pose; disegni non alterati.",
    "frames": [
      {
        "label": "0212-relaxation.png",
        "url": "https://github.com/everkinetic/data/blob/446bb9a3d0c3beb6b84f7c9d77dfc8af707a2ab6/dist/png/0212-relaxation.png"
      },
      {
        "label": "0212-tension.png",
        "url": "https://github.com/everkinetic/data/blob/446bb9a3d0c3beb6b84f7c9d77dfc8af707a2ab6/dist/png/0212-tension.png"
      }
    ]
  },
  "adductor-ev1": {
    "name": "Adductor machine",
    "src": "/artwork/adductor-ev1.png",
    "author": "Everkinetic (Greg Priday)",
    "sourceLabel": "github.com/everkinetic/data",
    "sourceUrl": "https://github.com/everkinetic/data/tree/446bb9a3d0c3beb6b84f7c9d77dfc8af707a2ab6/dist/png",
    "license": "CC BY-SA 4.0",
    "licenseUrl": "https://creativecommons.org/licenses/by-sa/4.0/",
    "changes": "Ritaglio e affiancamento di due pose; disegni non alterati.",
    "frames": [
      {
        "label": "0157-relaxation.png",
        "url": "https://github.com/everkinetic/data/blob/446bb9a3d0c3beb6b84f7c9d77dfc8af707a2ab6/dist/png/0157-relaxation.png"
      },
      {
        "label": "0157-tension.png",
        "url": "https://github.com/everkinetic/data/blob/446bb9a3d0c3beb6b84f7c9d77dfc8af707a2ab6/dist/png/0157-tension.png"
      }
    ]
  },
  "abductor-ev1": {
    "name": "Abductor machine",
    "src": "/artwork/abductor-ev1.png",
    "author": "Everkinetic (Greg Priday)",
    "sourceLabel": "github.com/everkinetic/data",
    "sourceUrl": "https://github.com/everkinetic/data/tree/446bb9a3d0c3beb6b84f7c9d77dfc8af707a2ab6/dist/png",
    "license": "CC BY-SA 4.0",
    "licenseUrl": "https://creativecommons.org/licenses/by-sa/4.0/",
    "changes": "Ritaglio e affiancamento di due pose; disegni non alterati.",
    "frames": [
      {
        "label": "0156-relaxation.png",
        "url": "https://github.com/everkinetic/data/blob/446bb9a3d0c3beb6b84f7c9d77dfc8af707a2ab6/dist/png/0156-relaxation.png"
      },
      {
        "label": "0156-tension.png",
        "url": "https://github.com/everkinetic/data/blob/446bb9a3d0c3beb6b84f7c9d77dfc8af707a2ab6/dist/png/0156-tension.png"
      }
    ]
  },
  "glute-bridge-ev1": {
    "name": "Ponte glutei",
    "src": "/artwork/glute-bridge-ev1.png",
    "author": "Everkinetic (Greg Priday)",
    "sourceLabel": "github.com/everkinetic/data",
    "sourceUrl": "https://github.com/everkinetic/data/tree/446bb9a3d0c3beb6b84f7c9d77dfc8af707a2ab6/dist/png",
    "license": "CC BY-SA 4.0",
    "licenseUrl": "https://creativecommons.org/licenses/by-sa/4.0/",
    "changes": "Ritaglio e affiancamento di due pose; disegni non alterati.",
    "frames": [
      {
        "label": "0109-relaxation.png",
        "url": "https://github.com/everkinetic/data/blob/446bb9a3d0c3beb6b84f7c9d77dfc8af707a2ab6/dist/png/0109-relaxation.png"
      },
      {
        "label": "0109-tension.png",
        "url": "https://github.com/everkinetic/data/blob/446bb9a3d0c3beb6b84f7c9d77dfc8af707a2ab6/dist/png/0109-tension.png"
      }
    ]
  },
  "treadmill-walk-wg1": {
    "name": "Camminata su tapis roulant",
    "src": "/artwork/treadmill-walk-wg1.png",
    "author": "Bryl Lim / Everkinetic",
    "sourceLabel": "github.com/bryllim/workout-guide",
    "sourceUrl": "https://github.com/bryllim/workout-guide/tree/aac599224bb9780305239607ef98540b7e0ce389/packages/workout-guide/assets/walking",
    "license": "CC BY-SA 4.0",
    "licenseUrl": "https://creativecommons.org/licenses/by-sa/4.0/",
    "changes": "Adattamento monocromatico scuro per stampa, ritaglio.",
    "frames": [
      {
        "label": "walking/frame-1.png",
        "url": "https://github.com/bryllim/workout-guide/blob/aac599224bb9780305239607ef98540b7e0ce389/packages/workout-guide/assets/walking/frame-1.png"
      }
    ]
  },
  "stationary-bike-wg1": {
    "name": "Cyclette",
    "src": "/artwork/stationary-bike-wg1.png",
    "author": "Bryl Lim / Everkinetic",
    "sourceLabel": "github.com/bryllim/workout-guide",
    "sourceUrl": "https://github.com/bryllim/workout-guide/tree/aac599224bb9780305239607ef98540b7e0ce389/packages/workout-guide/assets/cycling",
    "license": "CC BY-SA 4.0",
    "licenseUrl": "https://creativecommons.org/licenses/by-sa/4.0/",
    "changes": "Adattamento monocromatico scuro per stampa, ritaglio.",
    "frames": [
      {
        "label": "cycling/frame-1.png",
        "url": "https://github.com/bryllim/workout-guide/blob/aac599224bb9780305239607ef98540b7e0ce389/packages/workout-guide/assets/cycling/frame-1.png"
      }
    ]
  },
  "elliptical-wg1": {
    "name": "Ellittica",
    "src": "/artwork/elliptical-wg1.png",
    "author": "Bryl Lim / Everkinetic",
    "sourceLabel": "github.com/bryllim/workout-guide",
    "sourceUrl": "https://github.com/bryllim/workout-guide/tree/aac599224bb9780305239607ef98540b7e0ce389/packages/workout-guide/assets/elliptical",
    "license": "CC BY-SA 4.0",
    "licenseUrl": "https://creativecommons.org/licenses/by-sa/4.0/",
    "changes": "Adattamento monocromatico scuro per stampa, ritaglio.",
    "frames": [
      {
        "label": "elliptical/frame-1.png",
        "url": "https://github.com/bryllim/workout-guide/blob/aac599224bb9780305239607ef98540b7e0ce389/packages/workout-guide/assets/elliptical/frame-1.png"
      }
    ]
  },
  "rowing-wg1": {
    "name": "Vogatore",
    "src": "/artwork/rowing-wg1.png",
    "author": "Bryl Lim / Everkinetic",
    "sourceLabel": "github.com/bryllim/workout-guide",
    "sourceUrl": "https://github.com/bryllim/workout-guide/tree/aac599224bb9780305239607ef98540b7e0ce389/packages/workout-guide/assets/rowing",
    "license": "CC BY-SA 4.0",
    "licenseUrl": "https://creativecommons.org/licenses/by-sa/4.0/",
    "changes": "Adattamento monocromatico scuro per stampa, ritaglio e affiancamento.",
    "frames": [
      {
        "label": "rowing/frame-3.png",
        "url": "https://github.com/bryllim/workout-guide/blob/aac599224bb9780305239607ef98540b7e0ce389/packages/workout-guide/assets/rowing/frame-3.png"
      },
      {
        "label": "rowing/frame-1.png",
        "url": "https://github.com/bryllim/workout-guide/blob/aac599224bb9780305239607ef98540b7e0ce389/packages/workout-guide/assets/rowing/frame-1.png"
      }
    ]
  },
  "band-pull-apart-wg1": {
    "name": "Band pull-apart",
    "src": "/artwork/band-pull-apart-wg1.png",
    "author": "Bryl Lim / Everkinetic",
    "sourceLabel": "github.com/bryllim/workout-guide",
    "sourceUrl": "https://github.com/bryllim/workout-guide/tree/aac599224bb9780305239607ef98540b7e0ce389/packages/workout-guide/assets/band-pull-apart",
    "license": "CC BY-SA 4.0",
    "licenseUrl": "https://creativecommons.org/licenses/by-sa/4.0/",
    "changes": "Adattamento monocromatico scuro per stampa, ritaglio e affiancamento.",
    "frames": [
      {
        "label": "band-pull-apart/frame-3.png",
        "url": "https://github.com/bryllim/workout-guide/blob/aac599224bb9780305239607ef98540b7e0ce389/packages/workout-guide/assets/band-pull-apart/frame-3.png"
      },
      {
        "label": "band-pull-apart/frame-1.png",
        "url": "https://github.com/bryllim/workout-guide/blob/aac599224bb9780305239607ef98540b7e0ce389/packages/workout-guide/assets/band-pull-apart/frame-1.png"
      }
    ]
  },
  "plank-wg1": {
    "name": "Plank",
    "src": "/artwork/plank-wg1.png",
    "author": "Bryl Lim / Everkinetic",
    "sourceLabel": "github.com/bryllim/workout-guide",
    "sourceUrl": "https://github.com/bryllim/workout-guide/tree/aac599224bb9780305239607ef98540b7e0ce389/packages/workout-guide/assets/plank",
    "license": "CC BY-SA 4.0",
    "licenseUrl": "https://creativecommons.org/licenses/by-sa/4.0/",
    "changes": "Adattamento monocromatico scuro per stampa, ritaglio.",
    "frames": [
      {
        "label": "plank/frame-1.png",
        "url": "https://github.com/bryllim/workout-guide/blob/aac599224bb9780305239607ef98540b7e0ce389/packages/workout-guide/assets/plank/frame-1.png"
      }
    ]
  },
  "side-plank-wg1": {
    "name": "Side plank",
    "src": "/artwork/side-plank-wg1.png",
    "author": "Bryl Lim / Everkinetic",
    "sourceLabel": "github.com/bryllim/workout-guide",
    "sourceUrl": "https://github.com/bryllim/workout-guide/tree/aac599224bb9780305239607ef98540b7e0ce389/packages/workout-guide/assets/side-plank",
    "license": "CC BY-SA 4.0",
    "licenseUrl": "https://creativecommons.org/licenses/by-sa/4.0/",
    "changes": "Adattamento monocromatico scuro per stampa, ritaglio.",
    "frames": [
      {
        "label": "side-plank/frame-1.png",
        "url": "https://github.com/bryllim/workout-guide/blob/aac599224bb9780305239607ef98540b7e0ce389/packages/workout-guide/assets/side-plank/frame-1.png"
      },
      {
        "label": "Everkinetic · fonte originaria (Rasterized on a transparent 512 × 512 canvas, recolored for monochrome display, and vector-traced.)",
        "url": "https://github.com/everkinetic/data/blob/main/dist/svg/0113-tension.svg"
      }
    ]
  },
  "dead-bug-wg1": {
    "name": "Dead bug",
    "src": "/artwork/dead-bug-wg1.png",
    "author": "Bryl Lim / Everkinetic",
    "sourceLabel": "github.com/bryllim/workout-guide",
    "sourceUrl": "https://github.com/bryllim/workout-guide/tree/aac599224bb9780305239607ef98540b7e0ce389/packages/workout-guide/assets/dead-bug",
    "license": "CC BY-SA 4.0",
    "licenseUrl": "https://creativecommons.org/licenses/by-sa/4.0/",
    "changes": "Adattamento monocromatico scuro per stampa, ritaglio e affiancamento.",
    "frames": [
      {
        "label": "dead-bug/frame-3.png",
        "url": "https://github.com/bryllim/workout-guide/blob/aac599224bb9780305239607ef98540b7e0ce389/packages/workout-guide/assets/dead-bug/frame-3.png"
      },
      {
        "label": "dead-bug/frame-1.png",
        "url": "https://github.com/bryllim/workout-guide/blob/aac599224bb9780305239607ef98540b7e0ce389/packages/workout-guide/assets/dead-bug/frame-1.png"
      }
    ]
  },
  "reverse-crunch-wg1": {
    "name": "Reverse crunch",
    "src": "/artwork/reverse-crunch-wg1.png",
    "author": "Bryl Lim / Everkinetic",
    "sourceLabel": "github.com/bryllim/workout-guide",
    "sourceUrl": "https://github.com/bryllim/workout-guide/tree/aac599224bb9780305239607ef98540b7e0ce389/packages/workout-guide/assets/reverse-crunch",
    "license": "CC BY-SA 4.0",
    "licenseUrl": "https://creativecommons.org/licenses/by-sa/4.0/",
    "changes": "Adattamento monocromatico scuro per stampa, ritaglio e affiancamento.",
    "frames": [
      {
        "label": "reverse-crunch/frame-1.png",
        "url": "https://github.com/bryllim/workout-guide/blob/aac599224bb9780305239607ef98540b7e0ce389/packages/workout-guide/assets/reverse-crunch/frame-1.png"
      },
      {
        "label": "Everkinetic · fonte originaria (Rasterized on a transparent 512 × 512 canvas, recolored for monochrome display, and vector-traced.)",
        "url": "https://github.com/everkinetic/data/blob/main/dist/svg/0287-tension.svg"
      },
      {
        "label": "reverse-crunch/frame-3.png",
        "url": "https://github.com/bryllim/workout-guide/blob/aac599224bb9780305239607ef98540b7e0ce389/packages/workout-guide/assets/reverse-crunch/frame-3.png"
      }
    ]
  },
  "seated-dap-fly-sp1": {
    "name": "Croci cavi DAP machine (seduto)",
    "src": "/artwork/seated-dap-fly-sp1.svg",
    "author": "Scheda Plus",
    "sourceLabel": "Scheda Plus",
    "sourceUrl": "/artwork/credits.html#seated-dap-fly-sp1",
    "license": "CC0 1.0",
    "licenseUrl": "https://creativecommons.org/publicdomain/zero/1.0/",
    "changes": "Schema originale a due pose; illustrazione indicativa, non sostituisce le istruzioni del trainer.",
    "frames": []
  },
  "underhand-row-sp1": {
    "name": "Pulley presa inversa",
    "src": "/artwork/underhand-row-sp1.svg",
    "author": "Scheda Plus",
    "sourceLabel": "Scheda Plus",
    "sourceUrl": "/artwork/credits.html#underhand-row-sp1",
    "license": "CC0 1.0",
    "licenseUrl": "https://creativecommons.org/publicdomain/zero/1.0/",
    "changes": "Schema originale a due pose; illustrazione indicativa, non sostituisce le istruzioni del trainer.",
    "frames": []
  },
  "reverse-pec-deck-sp1": {
    "name": "Peck Fly Machine inversa",
    "src": "/artwork/reverse-pec-deck-sp1.svg",
    "author": "Scheda Plus",
    "sourceLabel": "Scheda Plus",
    "sourceUrl": "/artwork/credits.html#reverse-pec-deck-sp1",
    "license": "CC0 1.0",
    "licenseUrl": "https://creativecommons.org/publicdomain/zero/1.0/",
    "changes": "Schema originale a due pose; illustrazione indicativa, non sostituisce le istruzioni del trainer.",
    "frames": []
  },
  "incline-dumbbell-row-sp1": {
    "name": "Rematore manubri su curva",
    "src": "/artwork/incline-dumbbell-row-sp1.svg",
    "author": "Scheda Plus",
    "sourceLabel": "Scheda Plus",
    "sourceUrl": "/artwork/credits.html#incline-dumbbell-row-sp1",
    "license": "CC0 1.0",
    "licenseUrl": "https://creativecommons.org/publicdomain/zero/1.0/",
    "changes": "Schema originale a due pose; illustrazione indicativa, non sostituisce le istruzioni del trainer.",
    "frames": []
  },
  "assisted-dip-sp1": {
    "name": "Parallele guidate",
    "src": "/artwork/assisted-dip-sp1.svg",
    "author": "Scheda Plus",
    "sourceLabel": "Scheda Plus",
    "sourceUrl": "/artwork/credits.html#assisted-dip-sp1",
    "license": "CC0 1.0",
    "licenseUrl": "https://creativecommons.org/publicdomain/zero/1.0/",
    "changes": "Schema originale a due pose; illustrazione indicativa, non sostituisce le istruzioni del trainer.",
    "frames": []
  },
  "close-shoulder-press-sp1": {
    "name": "Shoulder Press stretta",
    "src": "/artwork/close-shoulder-press-sp1.svg",
    "author": "Scheda Plus",
    "sourceLabel": "Scheda Plus",
    "sourceUrl": "/artwork/credits.html#close-shoulder-press-sp1",
    "license": "CC0 1.0",
    "licenseUrl": "https://creativecommons.org/publicdomain/zero/1.0/",
    "changes": "Schema originale a due pose; illustrazione indicativa, non sostituisce le istruzioni del trainer.",
    "frames": []
  },
  "lower-back-machine-sp1": {
    "name": "Lower back machine",
    "src": "/artwork/lower-back-machine-sp1.svg",
    "author": "Scheda Plus",
    "sourceLabel": "Scheda Plus",
    "sourceUrl": "/artwork/credits.html#lower-back-machine-sp1",
    "license": "CC0 1.0",
    "licenseUrl": "https://creativecommons.org/publicdomain/zero/1.0/",
    "changes": "Schema originale a due pose; illustrazione indicativa, non sostituisce le istruzioni del trainer.",
    "frames": []
  },
  "floor-crunch-sp1": {
    "name": "Crunch",
    "src": "/artwork/floor-crunch-sp1.svg",
    "author": "Scheda Plus",
    "sourceLabel": "Scheda Plus",
    "sourceUrl": "/artwork/credits.html#floor-crunch-sp1",
    "license": "CC0 1.0",
    "licenseUrl": "https://creativecommons.org/publicdomain/zero/1.0/",
    "changes": "Schema originale a due pose; illustrazione indicativa, non sostituisce le istruzioni del trainer.",
    "frames": []
  },
  "shrug-v1": {
    "name": "Scrollate con manubri",
    "src": "/shrug-v1.svg",
    "author": "Scheda Plus",
    "sourceLabel": "Scheda Plus",
    "sourceUrl": "/artwork/credits.html#shrug-v1",
    "license": "CC0 1.0",
    "licenseUrl": "https://creativecommons.org/publicdomain/zero/1.0/",
    "changes": "Disegno originale invariato (versione storica).",
    "frames": []
  }
};
const byExactName: Readonly<Record<string,string>> = {
  "Hack Squat Machine": "hack-squat-ev1",
  "Panca inclinata 30° Multipower": "incline-smith-ev1",
  "Leg Curl seduto": "seated-leg-curl-ev1",
  "Alzate laterali": "lateral-raise-ev1",
  "Push Down sbarra": "pushdown-ev1",
  "Leg Press 45°": "leg-press-ev1",
  "Vertical Traction inversa": "underhand-pulldown-ev1",
  "Leg Extension": "leg-extension-ev1",
  "Scrollate con manubri": "dumbbell-shrug-ev1",
  "Curl cavo basso": "cable-curl-ev1",
  "Adductor machine": "adductor-ev1",
  "Abductor machine": "abductor-ev1",
  "Ponte glutei": "glute-bridge-ev1",
  "Camminata su tapis roulant": "treadmill-walk-wg1",
  "Cyclette": "stationary-bike-wg1",
  "Ellittica": "elliptical-wg1",
  "Vogatore": "rowing-wg1",
  "Band pull-apart": "band-pull-apart-wg1",
  "Plank": "plank-wg1",
  "Side plank": "side-plank-wg1",
  "Dead bug": "dead-bug-wg1",
  "Reverse crunch": "reverse-crunch-wg1",
  "Croci cavi DAP machine (seduto)": "seated-dap-fly-sp1",
  "Pulley presa inversa": "underhand-row-sp1",
  "Peck Fly Machine inversa": "reverse-pec-deck-sp1",
  "Rematore manubri su curva": "incline-dumbbell-row-sp1",
  "Parallele guidate": "assisted-dip-sp1",
  "Shoulder Press stretta": "close-shoulder-press-sp1",
  "Lower back machine": "lower-back-machine-sp1",
  "Crunch": "floor-crunch-sp1"
};
const normalized = (name: string) => name.normalize("NFC").trim().replace(/\s+/g," ").toLocaleLowerCase("it");
const byNormalizedName = new Map(Object.entries(byExactName).map(([name,id])=>[normalized(name),id]));
export function artworkIdFor(name: string): string {
  return byNormalizedName.get(normalized(name)) || "";
}
export function artworkById(id: string): Artwork | undefined {
  return Object.hasOwn(artworks,id) ? artworks[id] : undefined;
}
