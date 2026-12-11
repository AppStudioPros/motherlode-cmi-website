# MotherLode terrain atlas

The homepage card opens the existing demo. The canvas keeps the featured record in view during its orbit. Reduced-motion mode uses a still view. The grade or recommendation buttons filter both visible markers and the record selector. Choose a record and use **Explore in 3D** to inspect local ground relief. **Back to overview** restores the prior selection, filter, and camera frame. The compass switches dragging between pan and orbit in 3D. A two-finger pinch or the zoom buttons change scale.

## Elevation and coordinates

Each terrain asset contains a 193 × 193 elevation grid, WGS84 bounds, and a 55 × 55 compatibility grid. The renderer decodes the dense elevations and interpolates light across triangles. The local patches span about 8.5 km, with samples about 44 m apart. Basin and corridor overview spacing varies with the footprint. Grids come from the public [Mapzen elevation tiles on AWS](https://registry.opendata.aws/terrain-tiles/). Vertical exaggeration is for visualization. The renderer projects each record at its coordinates and interpolates its surface height from the same grid. Terrain is served from this site without a map token. Source attribution and upstream data information are available from the [dataset provider](https://github.com/tilezen/joerd/blob/master/docs/attribution.md).

## Rebuilding

Run `python scripts/build-atlas-terrain.py` from an environment with Python 3, Pillow, and network access to the public elevation bucket. The script caches source tiles in the system temporary directory. Review data and rendered views before committing updated grids. The website itself uses the checked-in assets and does not run this step during deployment.

## Mine records and scan integration

The atlas reads the same twelve representative Colorado mine records as the scanner (`src/app/demo/_data/mines-seed.json`). Lamartine follows the scanner record throughout. Predicted bycatch and estimated remaining grades describe demo records. The record inspector exposes the available mineral estimates, geology, workings, and conditions. Every field retains its demo-record units and context. **Open site scan** selects the same record in the existing scan workflow. A completed scan shows its local terrain before the existing chat.

## Inspecting terrain and records

A marker opens the corresponding record evidence in 2D and 3D. A small leader line connects crowded markers to their exact map positions. The compact map readout and full record inspector share the selected evidence category and field. Grade and recommendation filters apply to the markers and record picker.

Click or tap ground relief to sample its interpolated elevation. **Measure A–B** collects two ground points and draws a distance and elevation profile with a movable cursor. Keyboard users can focus the terrain, move the crosshair with the arrow keys, and press Enter to sample. Map sections measure surface relief only. The profile does not infer a subsurface deposit or well path.
