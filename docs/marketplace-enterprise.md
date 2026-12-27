# MotherLode CMI | Marketplace and enterprise demo

The Marketplace and the enterprise case follow the same fictional 18,000 short tons of copper tailings at Copper Basin. The presenting team can start from either route. Use the same tab throughout. The homepage, global navigation, existing inquiry paths, mine atlas and assistant remain in place.

## Presenter walkthrough

1. Open `/marketplace`. Select a map marker, save a listing and use **Records**, **Match** and **Offer**. For a negotiation example, try $420,000 on Silver Peak. The simulated counter is $440,000. Saving a conditional draft makes no commitment.
2. Select **Copper Basin** and **Open 7:42 AM case**. The direct entry is `/enterprise?lot=CB-18`. Summit Metals wants current chemistry by May 10. The March assay predates the April move from Pad A to Pad B. Ridge is booked elsewhere and U-12 needs inspection.
3. Review the crew options and calendar. ACI recommends Cedar for its price. Select Aspen to prioritize time, record why, then approve. This reserves the slot and creates the simulated notifications and requests. It does not clear fieldwork.
4. Open **Safety & access**. Try completing only two checks. Collection stays blocked until site access, crew qualifications and equipment inspection are all recorded. Explore **Messages**, **Equipment**, **Site portfolio** and **Laboratory**. Return to **Command center** to simulate collection.
5. Check **Buyer view** before release. The operator sees the new chemistry while the buyer still sees “Not shared.” Return to the case, share the assay for pilot review or hold it for independent confirmation, and advance to day 30.
6. On June 4 compare ACI's forecast, the supervisor's decision and the simulated outcome. Adopt, revise or defer the suggestion. **Record review** adds the suggestion and response to **Decision log**. Return to the Marketplace listing to see the corresponding buyer status and evidence.
7. **Try another plan** restarts the case. Crew choice and release of evidence are independent decisions. A crew choice never forces release.

## Scenario math

| Plan | Budget | Target | Simulated result | Variance | Time left by May 10 |
| --- | ---: | --- | --- | --- | --- |
| Cedar | $2,450 | May 9 | $2,510 on May 10 | $60 over, one day late | None |
| Aspen | $2,850 | May 8 | $2,730 on May 8 | $120 under, on time | Two days |

Measure variance against the selected plan. The other crew's actual result is unknown in any single run. The separate prior-week site totals exclude CB-18. Chemistry and processor criteria are illustrative. No recovery, economic viability, transaction or revenue is established.

## Demo boundaries

- All companies, sites, dates, records, staff, figures and outcomes in this case are fictional. The map and aerial view are illustrations.
- The demo uses local rules and tab session storage. Offers are transient page state. No live bidding, fieldwork, external texts, email delivery, calendar writes, lab integration, training or persistent enterprise records are involved. The real inquiry links outside the tablet open the visitor's email client.
- The buyer view demonstrates a disclosure rule. It has no authenticated role boundary. Use fictional notes only. A real deployment would require server-side authorization, independent sign-offs and a durable audit history.
- Product decision for this iteration — keep the two experiences standalone under MotherLode CMI. The 30-day ACI follow-up is a scenario for evaluation. Changes to actual operating policy need separate human approval.

## Verification

Run `npm run build` and `node --test scripts/test-*.mjs` with Node 24. Check all four combinations of crew and release choice. On mobile and desktop, verify the expanded tablet, filtered listings, held result, review note, refresh, return to the same lot and restart. No simulated action should make a write request.

The first user test is whether a presenter can complete the case unaided and explain which evidence changed the supervisor's decision. Capture that result separately from the fictional day-30 figures.
