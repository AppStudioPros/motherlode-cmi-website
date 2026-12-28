# MotherLode terrain atlas

The homepage tablet opens on Caribou. **Full atlas** carries the selected record into its 3D view. The rotating map in **Mine history** links directly to the Freeland–Lamartine district. It uses the original orbit, offers play and pause, and starts still when the viewer prefers reduced motion. The six-node ACI launcher opens the website assistant. Quick topics are local guides. Typed questions use the existing chat endpoint.

In the full Mine Atlas, the grade or recommendation buttons filter both visible markers and the record selector. Choose a mine and use **Scan this mine**. Its screening metrics appear beside the picker before the same map flies into local terrain. Selecting a metric opens its exact evidence field. **Back to overview** restores the prior selection, filter, and camera frame. The compass switches dragging between pan and orbit in 3D. A two-finger pinch or the zoom buttons change scale.

## Elevation and coordinates

Each terrain asset contains a 193 × 193 elevation grid, WGS84 bounds, and a 55 × 55 compatibility grid. The renderer decodes the dense elevations and interpolates light across triangles. The local patches span about 8.5 km, with samples about 44 m apart. Basin and corridor overview spacing varies with the footprint. Grids come from the public [Mapzen elevation tiles on AWS](https://registry.opendata.aws/terrain-tiles/). Vertical exaggeration is for visualization. The renderer projects each record at its coordinates and interpolates its surface height from the same grid. Terrain is served from this site without a map token. Source attribution and upstream data information are available from the [dataset provider](https://github.com/tilezen/joerd/blob/master/docs/attribution.md).

## Rebuilding

Run `python scripts/build-atlas-terrain.py` from an environment with Python 3, Pillow, and network access to the public elevation bucket. The script caches source tiles in the system temporary directory. Review data and rendered views before committing updated grids. The website itself uses the checked-in assets and does not run this step during deployment.

## Mine records and scan integration

The atlas and scanner both read the twelve representative Colorado records in `src/app/demo/_data/mines-seed.json`. Choose a mine and use **Scan this mine**. [Caribou](caribou-validation.md) and Lamartine show dated records and unresolved evidence without scores. Other examples label modeled inputs. The camera moves from the marker into the same local terrain. Metric selections open the corresponding stored evidence field. The initial result uses the bundled record and terrain, with no external service call.

After the result, the mine dossier provides optional source review, side-by-side comparison, and site-scoped ACI chat. The eight review themes inherited from the original CMI demo expose record excerpts and identify sources for follow-up. Choosing **Generate site briefing** streams the selected themes and an opportunity assessment through the existing scan API. Caribou and Lamartine always use record-based summaries. Scored records can use the configured synthesis provider when available. Economic diligence identifies missing test and cost inputs. Comparison and sharing work without synthesis credentials. Share links reopen the selected 3D result, including support for the legacy `#site=<id>` format. Changing the active result clears the previous dossier and cancels outstanding client requests.

## Inspecting terrain and records

A marker in the picker selects a mine for screening. A marker in the local view opens the corresponding record evidence. A small leader line connects crowded markers to their exact map positions. The compact map readout and full record inspector share the selected evidence category and field. Grade and recommendation filters apply to the markers and record picker.

Click or tap ground relief to sample its interpolated elevation. **Measure A–B** collects two ground points and draws a distance and elevation profile with a movable cursor. Keyboard users can focus the terrain, move the crosshair with the arrow keys, and press Enter to sample. Map sections measure surface relief only. The profile does not infer a subsurface deposit or well path.

## Ute–Ulay depth field case

Pick a mine and run **Scan this mine** to see its screening metrics, local terrain, evidence, and dossier. On the result map, **Ute–Ulay depth** sits beside **3D** and **2D**. It opens a separate dialog for field references, starting with the Ute–Ulay millsite in Hinsdale County. This historical field case sits outside the twelve Front Range screening records. Its surface pin identifies the approximate mine and mill complex. The depth diagram shows three discrete environmental soil intervals from borehole UU-2, with a link to the original copper measurements in Table A1 of the [Colorado health consultation](https://www.atsdr.cdc.gov/HAC/pha/UteUlayWasteRockSite/Ute-UlayMillsiteTailingsandWasteRock_HC%28final%29_07-27-2015_508.pdf#page=50).

The public demo at `/demo` and the standalone Ute–Ulay case at `/demo/depth?mode=depth` share the site's header and footer. Previously shared standalone field-case links redirect to that page. The map dialog loads `public/atlas/field-depth.html` as a same-origin frame. The underlying atlas stays mounted in its original state and pauses any camera flight. The field case’s **Back to Surface**, the dialog’s close control, and Escape all restore the same screen position and focus to the launcher. New terrain, interval or source updates belong in the site-specific asset with its attribution.

### Instrument records in the depth pop-out

Choose **Pressure & temperature** inside Ute–Ulay depth. The original **Borehole samples** tab retains the millsite UU-2 copper intervals. The independent pore-water, rock stress and temperature controls use records in `public/atlas/mine-monitoring-records.js`. Each field case preserves its own project, station, source and depth reference.

At the Ute–Ulay upper tailings, the [DRMS/BLM reclamation report](https://www.asrs.us/Publications/Journal/Vol%202%20Issue%201/Tafi-CO.pdf) describes the summer 2009 vibrating-wire observations on printed page 228 and a water level at two different wells on page 238. The chart depicts the rounded ground-to-water distance observed on October 15. Numeric pressure and individual sensor elevations are unreported. The upstream project and the millsite soil investigation have distinct locations and borehole identifiers.

The [Bureau of Mines Lucky Friday survey](https://stacks.cdc.gov/view/cdc/10164/cdc_10164_DS1.pdf#page=23) provides a separate Idaho reference for in-situ stress. Table 8A and 8D provide the principal magnitudes, their bearings and downward plunges, and the vertical stress at two named mine levels. The rotatable axes use those orientations and a common magnitude scale. The project reported 44 °C mine rock at its 5300-level test site (printed p. 10). Mine-level identifiers are retained as published. Values between levels are unmeasured.

Corey flagged the two-stop slider because it suggested values between surveys. The Lucky Friday selector now shows both survey names as buttons. Check that the selected level follows the temperature layer when rock stress is hidden. Returning to 4250 must show an unreported temperature and retain the independent axis rotation.
