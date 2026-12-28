# Cross and Caribou historical review

December 28, 2026 · MotherLode CMI

## Decision and status

The previous demonstration attached a modeled 84/100 score and speculative inventory to the real Caribou marker. The recommendation was to separate the exercise from the property and use the public record to design a test. Corey approved that change and publication following release checks. No change to other projects or the mine count was requested.

The [Atlas record](https://www.motherlodecmi.com/demo?pin=caribou&view=3d) now has a null score. The approximate pin locates neither a portal nor a material lot. The homepage, dossier, comparison, briefing and prepared ACI replies leave current inventory, recovery and access unresolved. The synthetic rows and the [Lantern Peak scenario](https://www.motherlodecmi.com/validation#fictional) are separate from the Atlas. The example uses short tons and troy ounces per short ton for silver. The fixed score has no analytical meaning.

## What to demonstrate

1. Open Caribou on the tablet. Use History and Recovery. Follow the link to the [historical exercise](https://www.motherlodecmi.com/validation). The two original historical references remain in the mine record.
2. Run the ledger comparison. I-04 and C-05 are missing, D-02 has a second copy, C-03 conflicts and two entries match. IDs are unique per sample across a single metal and unit in this toy set. No source value is overwritten. A real import would also need property, interval, analyte, units, method and revision controls.
3. Choose a response, edit the reason and reveal the historical comparison. The practice set tests the interface and comparison rules. The recorded choice is temporary and clears on restart or reload. No operator request is sent.
4. Open the public record and expand the Cross Mine flotation table. Higher concentrate grade and lower recovery can occur together. Ask ACI about the two assessment disclosures. Open Lantern Peak and move the silver slider. Scroll back up and check that ACI has switched to the historical scope.
5. Present the proposed operator test as pending. Do not claim CMI discovered the historical gaps, validated a pile, tested original files, or has a partnership with a property owner.

## Evidence and limits

- [SRK, Consolidated Caribou Project, August 2011](https://www.sec.gov/Archives/edgar/data/1044650/000094935311000348/exh99-3_report.htm). Sections 3.6.5–6 distinguish waste rock from the absence of on-property tailings at the time. Section 4.4.2 reports a 1955 Caribou closure. Avoid assigning the separate Cross suspension or project-wide inactivity to Caribou. Table 14.1.9 covers a Cross laboratory test only.
- SRK §12.1 identifies missing infill and underground channel records in the Cross database. The count rose from 4,600 to 7,486 assay values. The difference is 2,886, or 62.7% relative to the earlier count. It measures neither accuracy nor added metal. SRK reports 92% verification of assay data, with 57% of that subset checked against certificates and 43% against logs.
- [2023 8-K](https://www.sec.gov/Archives/edgar/data/773717/000121390023077694/ea185440-8k_american.htm) and [2024 8-K](https://www.sec.gov/Archives/edgar/data/773717/000121390024049465/ea0207319-8k_american.htm). ACRG announced assessments for 2021 and 2022. The signed reports remain outstanding. These disclosures provide no SEC rating.
- [Colorado, November 2024, p. 2](https://dnrweblink.state.co.us/DRMSSearch/0/edoc/1434866/2024-11-15_INSPECTION%20-%20M1977410.pdf#page=2) describes a proposed trial. [Colorado, July 2025, p. 2](https://dnrweblink.state.co.us/DRMSSearch/0/edoc/1454274/2025-08-18_INSPECTION%20-%20M1977410.pdf#page=2) describes historic dumps in the Comstock area. Neither proves current quantity or grade.

## Evidence to request privately

Ask the authorized custodian for the latest signed assessment or its title, date, author, signature and relevant tables. Identify one lot by type, source, dated map and movement history. If the proposed mill trial happened, request shipment records and paired feed, concentrate and tailings results. Verify sharing limits before accepting files. Keep them out of public chat and Git.

For the first blinded review, obtain a redacted earlier spreadsheet and the records it was built from. A reviewer retains the corrected file separately. Use independent manual and assisted reviewers on the same inputs. Define what counts as a missing or conflicting entry before reviewing. Log both reviewers’ findings, ACI suggestions, overrides, reasons and elapsed time before unsealing the correction. Reconcile disputes with originals. Record true and false flags, misses, elapsed minutes and what changed in the decision. Include adverse findings. Use a fresh case to test any revision.

## Release checks

Use Node 24, `npm run build` and `node --test scripts/test-*.mjs`. The local production build passed 35 tests. Chromium checks covered mobile and desktop widths from 320 to 1440 px, old filtered links, both map views, briefing, comparisons, practice decisions, slider bounds and chat scope changes. Service generation was mocked or disabled. Operator confirmation, original-file validation, physical device tests and independent performance results remain open.
