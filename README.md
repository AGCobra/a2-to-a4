# Print an A2 poster on six A4 sheets

[Open the PDF tiler](https://agcobra.github.io/a2-to-a4/) or save this repository and open `docs/index.html` offline. Choose a JPEG, PNG or WebP. Download and print all six pages at 100% on single-sided A4. Check the 50 mm bar first.

The 420 × 594 mm picture uses two portrait and four landscape crops. A staggered join leaves 5 mm or more around the outside of each print and at least 10 mm to match neighboring crops. [See the coordinates and proof](https://poster-tile-planner.vercel.app/a2-on-a4).

The browser makes one 2,520 × 3,564 JPEG and embeds it once. Each PDF page clips a different region. No uploads or external libraries. Run `node check.cjs` to verify the geometry.
