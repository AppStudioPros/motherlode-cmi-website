# MotherLode terrain atlas

The homepage card opens the existing demo. The canvas keeps the featured record in view during its orbit. Reduced-motion mode uses a still view. The grade or recommendation buttons filter both visible markers and the record selector. Choose a record and use **Explore in 3D** to inspect local ground relief. **Back to overview** restores the prior selection, filter, and camera frame. The compass switches dragging between pan and orbit in 3D. A two-finger pinch or the zoom buttons change scale.

## Elevation and coordinates

Each checked-in JSON surface contains a 55 × 55 grid, its WGS84 bounds and integer ground elevations in metres. Grids come from the public [Mapzen elevation tiles on AWS](https://registry.opendata.aws/terrain-tiles/). Vertical exaggeration is for visualization. The renderer projects each record at its coordinates and interpolates its surface height from the same grid. Terrain is served from this site without a map token. Source attribution and upstream data information are available from the [dataset provider](https://github.com/tilezen/joerd/blob/master/docs/attribution.md).

## Rebuilding

Run `python scripts/build-atlas-terrain.py` from an environment with Python 3, Pillow, and network access to the public elevation bucket. The script caches source tiles in the system temporary directory. Review data and rendered views before committing updated grids. The website itself uses the checked-in assets and does not run this step during deployment.

## Mine records and scan integration

The atlas reads the same twelve representative Colorado mine records as the scanner (`src/app/demo/_data/mines-seed.json`). Lamartine follows the scanner record throughout. Predicted bycatch and estimated remaining grades describe demo records. Evidence dropdowns reproduce the source labels and ranges. **Open site scan** selects the same record in the existing scan workflow. A completed scan shows its local terrain before the existing chat.
