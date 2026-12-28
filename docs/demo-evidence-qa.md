# Demo evidence and walkthrough review

December 27, 2026 · MotherLode CMI

## Decision

A presenter found that choosing a lab decision could erase the case on refresh, buyer answers could include simulated internal costs, and the sample chart could select an adjacent interval. The review also questioned the source for several operating histories. Corey approved correcting the records and behavior, showing four evidence classes, and publishing after verification. The implementation starts from GitHub revision `17005980f50b7756ca341d231db8e9433645f48f`.

## Reading the evidence

| Label | Scope | Example |
| --- | --- | --- |
| Verified | A particular value checked against its cited source | Copper reported in one UU-2 interval |
| Historical | An event, interpretation or context from a dated source | Caribou production in 1953 |
| Modeled | A hypothetical input, calculation or simulated workflow | A tailings estimate or a Copper Basin decision |
| Unverified | Evidence is insufficient to draw the conclusion | Current availability, actual property boundaries or a final closure cause |

Verification attaches to a value, never the whole mine. A dated assay does not establish present grade. A regional marker cannot locate a specific pile or authorize entry. Sale and listing fields use null for unknown. Do not convert an unknown into a negative finding. Modeled recovery methods need mill logs and material-specific testing.

## Record changes

The source links live with the records in `src/app/demo/_data/`. Seven examples have dated context, including the Lamartine district review. The Argo entry uses the state historic register, Phoenix uses an attributed operator account, and the Bobtail, Patch and Russell Gulch entries use USGS records. Caribou keeps the 1948 and 1953 records and adds the [1955 closure and 2011 material review](caribou-validation.md). No closure story is inferred from a last known event. Five other entries require identity and operating records. The historical account of the Alps mine on Quartz Hill cannot be assigned to this pin without confirming the identity. No pins were moved.

The [Ute–Ulay report, Table A1](https://www.atsdr.cdc.gov/HAC/pha/UteUlayWasteRockSite/Ute-UlayMillsiteTailingsandWasteRock_HC%28final%29_07-27-2015_508.pdf#page=50) supplies the three historical copper intervals. A click on a shared edge selects the deeper record. [Bureau of Mines RI 9560, Table 8A and 8D](https://stacks.cdc.gov/view/cdc/10164/cdc_10164_DS1.pdf#page=23) supplies both Lucky Friday stress estimates. Bearing is clockwise from north. Both surveys belong to the Idaho reference mine.

## Checks and boundaries

Run `npm run build` then `node --test scripts/test-*.mjs` with Node 24. Postbuild tests exercise the compiled endpoints with provider calls stubbed or disabled.

- Reopen lab drafts by reload and same-tab Marketplace return. Cross each crew with both choices. Verify the notes, checks, current step and private result. Test an empty decision, Day 30 and deliberate restart separately. Session state survives only where browser tab storage is available.
- Switch from an operator result to Buyer while a reply is pending. Ask about spend and the assay. Only an explicitly shared completed pilot can show the new assay. Buyer mode is a fictional disclosure exercise. Real customer records require independent server authorization.
- Ask about the grade on Mesa Mill, check Copper Basin at every stage and test prices below and above the ask. No offer leaves the demo.
- On desktop and phone, follow a chosen sample into the depth page, tap both sides of each boundary, reload, and compare the reported values. Rotate both surveys. Instrument visibility and rotation are temporary view controls.
- Change evidence on the terrain, reload in 2D and compare two records. Verify that unknown history, simulated grades and dated events stay distinct in the dossier, ACI and the streamed briefing. The copper calculator keeps full precision and rounds the displayed amounts individually.

The local production build passed 24 checks. The browser runs used Chromium at desktop and emulated mobile sizes. They did not use real customer data, paid generation, physical devices, or external delivery. Follow up with an operator for any dated site plans and inventory records before changing an approximate position or assigning current rights.
