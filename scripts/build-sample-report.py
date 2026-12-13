"""Rebuild public/sample-report.pdf from the reviewed Lamartine record.

Requires Python Playwright and its Chromium browser (playwright install chromium).
Set CHROMIUM_EXECUTABLE to use an existing local Chromium installation.
"""
import json
import os
from datetime import date
from html import escape
from pathlib import Path
from urllib.parse import urlencode

from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]
RECORD = ROOT / "src/app/demo/_data/lamartine-review.json"
OUTPUT = ROOT / "public/sample-report.pdf"

PRINT_STYLE = """
  @page { size: Letter; margin: .68in .78in; }
  * { box-sizing: border-box; }
  body { margin: 0; color: #242927; font: 11pt/1.49 Arial, "Liberation Sans", sans-serif; }
  header { display: flex; justify-content: space-between; align-items: baseline;
    padding-bottom: 10pt; border-bottom: 2pt solid #92662c; }
  .brand { font-weight: bold; color: #42311e; }
  .date { font-size: 9.5pt; color: #444942; }
  h1, h2, p { margin: 0; }
  h1 { margin: 2pt 0 0; font: bold 32pt/1.1 Georgia, "Liberation Serif", serif; }
  .type { margin-top: 21pt; color: #754d22; font-size: 9.5pt; font-weight: bold;
    letter-spacing: 1.1pt; text-transform: uppercase; }
  .district { margin-top: 5pt; color: #3a473f; }
  section { margin-top: 18pt; }
  h2 { font-size: 13pt; margin-bottom: 4pt; }
  .finding { margin-top: 19pt; border-left: 3pt solid #92662c; padding: 8pt 0 8pt 13pt; }
  .finding p { font: 15pt/1.35 Georgia, "Liberation Serif", serif; }
  ul { margin: 4pt 0 0; padding-left: 18pt; }
  li { padding-left: 2pt; }
  a { color: #155146; text-underline-offset: 2pt; }
  .sources { padding-top: 12pt; border-top: 1pt solid #b8bdb6; }
  .sources p { margin: 4pt 0; }
  .sources span { font-size: 9.5pt; color: #444942; }
"""

def render_report(record):
    text = {key: escape(value) for key, value in record.items() if isinstance(value, str)}
    revised = date.fromisoformat(record["revised"]).strftime("%B %d, %Y")
    unresolved = "".join(f"<li>{escape(item)}</li>" for item in record["unresolved"])
    query = urlencode({"pin": record["id"], "view": "3d"})
    demo = escape(f"https://motherlodecmi.com/demo?{query}")
    return f"""<!doctype html><html lang="en"><head><meta charset="utf-8">
    <title>{text['name']} | MotherLode CMI screening report</title>
    <style>{PRINT_STYLE}</style></head><body>
    <header><span class="brand">MotherLode CMI</span><span class="date">Reviewed {revised}</span></header>
    <main><p class="type">Sample screening report</p>
    <h1>{text['name']}</h1><p class="district">{text['district']}</p>
    <section class="finding"><h2>Historical finding</h2><p>{text['finding']}</p></section>
    <section><h2>What this changes</h2><p>A screening team needs to establish which material
    remains after milling before it can interpret a new sample. The historical account describes
    the shaft dump. The atlas marker represents the district.</p></section>
    <section><h2>Still to verify</h2><ul>{unresolved}</ul></section>
    <section><h2>Recommended next step</h2><p>{text['nextStep']}</p></section>
    <section class="sources"><h2>Source and site record</h2>
    <p><a href="{text['sourceURL']}">{text['sourceTitle']}, p. {text['sourcePage']}</a><br>
    <span>Geology and Ore Deposits of the Freeland–Lamartine District, Clear Creek County, Colorado</span></p>
    <p><a href="{text['publicationURL']}">USGS publication record</a> · <a href="{demo}">Open the Lamartine record in the CMI atlas</a></p></section>
    </main></body></html>"""

def main():
    record = json.loads(RECORD.read_text(encoding="utf-8"))
    with sync_playwright() as playwright:
        browser = playwright.chromium.launch(executable_path=os.environ.get("CHROMIUM_EXECUTABLE"))
        page = browser.new_page()
        page.set_content(render_report(record))
        page.pdf(path=OUTPUT, prefer_css_page_size=True, print_background=True, tagged=True,
                 outline=True, display_header_footer=False)
        browser.close()

if __name__ == "__main__":
    main()
