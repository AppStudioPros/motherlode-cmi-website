# MotherLode CMI field review

December 27, 2026 · Design preview

## Decision

Corey approved the CMI website redesign and suggested putting the demo inside the tablet. The first implementation keeps a working terrain view in the homepage and gives presenters a larger version of the same workspace. The separate Mine Atlas still handles detailed site review. The investor presentation, Reservoir and the production branch stay separate.

## Short walkthrough

1. On the homepage, drag the terrain around Caribou or use the arrow keys. Select **Launch demo** to expand the same view.
2. Select **History**. Follow the links for 1948, 1953, the 1955 closure and the 2011 material review. The cause and any final closure date remain unresolved.
3. Select **Recovery** to see why the inventory is unresolved. In **ACI review**, enter a nonconfidential reason and choose an action. No request goes out. Open the [historical record check](caribou-validation.md) to compare practice rows or try the separate fictional inputs.
4. Switch to Lamartine. The record documents dump processing in 1951–52 and leaves the current inventory open. Select **Full atlas** to carry the site into its 3D view.
5. On the homepage, compare three historical Ute–Ulay samples. Open the separate depth profile. The samples predate site changes in 2013.
6. In **Tailings & Recovery**, vary copper grade, recovery, price or processing cost. Reduce the grade to its minimum to see a shortfall even at full recovery. Reset for the next presentation.

## Boundaries

- The hero landscape is an illustration. The tablet uses the same local elevation grids and mine IDs as the atlas, with exaggerated relief. Markers are references, especially the Lamartine regional reference.
- An example grade, tonnage or score is a screening assumption. The dossier flags overlapping inventories for Bobtail and Glory Hole. Published measurements are linked separately.
- The ACI exercise uses written scenarios and holds notes in memory by mine for the current page. Reloading or leaving the page clears them. There is no model request, learning, saved decision or actual lab outcome in this exercise.
- The copper scenario is independent of every named site and covers processing cost only. A laboratory assay, a recovery test and a commercial feasibility study address different questions.

## Checks and next observation

The production-mode local build passed. Browser checks covered all twelve terrain files, failure and retry, map controls, selecting a mine, expansion and return, note isolation, both decisions, the full atlas handoff, the comparison warning, sample selection, depth view, recovery sliders, menus and public page links. The calculator tests run with `node --test scripts/test-recovery.mjs`. No forms were delivered, external AI calls made or live data changed during these checks.

The next useful test is an unaided walkthrough by someone who did not build the site. Record where they hesitate and whether they can distinguish a documented event, a screening assumption and an unverified outcome. A proposed follow-up is to compare predictions against authorized laboratory results once a real case is available.

## Release follow-up

Corey approved the tablet for production, then asked to keep the visual ACI chat and the earlier terrain map. The original Lamartine orbit now sits beside its history at `/#terrain`. The tablet still opens on Caribou. The six-node ACI launcher uses the CMI chat endpoint for typed questions and local guides for its four shortcuts. No site notes from the tablet are sent to chat.

The local browser checks cover the launcher, the shortcut to the rotating terrain, pausing and resuming, reduced motion, site handoff and a simulated chat response. A paid AI response was outside the release test.
