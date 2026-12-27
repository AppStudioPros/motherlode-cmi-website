import { upperTailings, luckyFriday } from "./mine-monitoring-records.js";
import { colors, stressDiagram } from "./mine-stress.js";

const axisNames = ["Maximum", "Intermediate", "Minimum"];

function evidence(kind) {
  return `<span class="mi-evidence" data-evidence="${kind}">${kind}</span>`;
}

function sourceLink(url, label) {
  return `<a href="${url}" target="_blank" rel="noopener noreferrer">${label}
    <svg aria-hidden="true" width="13" height="13" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5">
      <path d="M3 13 13 3M5 3h8v8"/>
    </svg></a>`;
}

function checkbox(id, label) {
  return `<label class="mi-toggle"><input data-layer="${id}" type="checkbox" checked>${label}</label>`;
}

function stationButton(observation, index) {
  return `<button data-visit="${index}" type="button" aria-pressed="false">${observation.label}</button>`;
}

function levelControl(label) {
  // These are survey identifiers. The source does not describe a continuous depth profile.
  const choices = luckyFriday.levels.map((record, index) =>
    `<button type="button" data-mine-level="${index}" aria-pressed="false">${record.level}</button>`
  ).join("");
  return `<div class="mi-levels" role="group" aria-label="${label}">
    <span>Surveyed levels</span><div class="mi-options">${choices}</div>
  </div>`;
}

function waterDiagram(record) {
  if (record.waterDepthFt === null) {
    return `${evidence("Historical")}<p class="mi-value">${record.status}</p>
      <span class="mi-visit">Pore-pressure sign · negative</span>`;
  }
  // Draw only the measured ground-to-water distance. Well depths and positions are unreported here.
  return `${evidence("Verified")}<p class="mi-value">≈ ${record.waterDepthFt} ft <small>below local ground</small></p>
    <svg class="mi-diagram mi-water" viewBox="0 0 300 80" aria-hidden="true">
      <path d="M15 14H285" stroke="#a99b73"/><text x="21" y="10">Ground</text>
      <path d="M42 15V64m-4 -45l4 -4l4 4m-8 40l4 4l4 -4" stroke="#97c9b9" fill="none"/>
      <path d="M15 64H285" stroke="#8ac4bc" stroke-dasharray="5 4"/>
      <text x="58" y="43">≈ ${record.waterDepthFt} ft</text><text x="180" y="58">Observed water level</text>
    </svg>`;
}

class MineInstruments extends HTMLElement {
  connectedCallback() {
    if (this.hasChildNodes()) return;
    this.innerHTML = `
      <div class="mi-tools"><fieldset><legend>Layers</legend>
        ${checkbox("water", "Pore-water pressure")}${checkbox("stress", "Rock stress")}${checkbox("thermal", "Temperature")}
      </fieldset></div>
      <div class="mi-cases">
        <section class="mi-case" data-case="water" aria-label="Pore-water pressure at the upper tailings">
          <div class="mi-header"><p class="mi-section">Pore-water pressure · Colorado</p>
            <h3>${upperTailings.site}</h3><p>${upperTailings.siteContext}</p></div>
          <div class="mi-body">
            <div class="mi-stations" role="group" aria-label="Monitoring visit">${upperTailings.observations.map(stationButton).join("")}</div>
            <div class="mi-display" data-water-graphic></div><div data-water-info aria-live="polite"></div>
          </div>
        </section>
        <section class="mi-case stress-case" data-case="stress" aria-label="Rock stress at Lucky Friday Mine">
          <div class="mi-header"><p class="mi-section">${evidence("Historical")} Rock stress · ${luckyFriday.location}</p>
            <h3>${luckyFriday.site}</h3><p>${luckyFriday.method}. A stress survey for Ute–Ulay has yet to be verified.</p></div>
          <div class="mi-body">
            ${levelControl("Mine level")}
            <div class="mi-display"><div data-stress-diagram></div>
              <label class="mi-rotate">Rotate stress axes <input type="range" min="0" max="360" step="5" value="30"></label>
            </div><div data-stress-info aria-live="polite"></div>
          </div>
        </section>
        <p data-empty class="mi-empty" hidden>Select a layer to inspect its field records.</p>
      </div>
      <section data-case="thermal" class="mi-thermal" aria-label="Rock temperature">
        <p class="mi-section">Temperature</p><div data-thermal-level-control>${levelControl("Temperature mine level")}</div>
        <div data-thermal-info aria-live="polite"></div>
      </section>`;
    this.visit = 0;
    this.level = 0;
    this.rotation = 30;
    for (const control of this.querySelectorAll("[data-visit]")) {
      control.addEventListener("click", () => {
        this.visit = Number(control.dataset.visit);
        this.renderWater();
      });
    }
    for (const control of this.querySelectorAll("[data-mine-level]")) {
      control.addEventListener("click", () => {
        this.level = Number(control.dataset.mineLevel);
        this.renderLevel();
      });
    }
    this.querySelector(".mi-rotate input").addEventListener("input", event => {
      this.rotation = Number(event.target.value);
      this.updateDiagram();
    });
    this.querySelectorAll("[data-layer]").forEach(input => input.addEventListener("change", () => this.updateLayers()));
    this.renderWater();
    this.renderLevel();
    this.updateLayers();
  }

  updateLayers() {
    const visible = new Set();
    for (const control of this.querySelectorAll("[data-layer]")) {
      const layer = control.dataset.layer;
      this.querySelector(`[data-case="${layer}"]`).hidden = !control.checked;
      if (control.checked) visible.add(layer);
    }
    this.querySelector("[data-empty]").hidden = visible.size > 0;
    this.querySelector("[data-thermal-level-control]").hidden = visible.has("stress");
    this.querySelector(".mi-cases").hidden = visible.size === 1 && visible.has("thermal");
  }

  renderWater() {
    const record = upperTailings.observations[this.visit];
    this.querySelectorAll("[data-visit]").forEach(control => {
      control.setAttribute("aria-pressed", String(Number(control.dataset.visit) === this.visit));
    });
    this.querySelector("[data-water-graphic]").innerHTML = waterDiagram(record);
    this.querySelector("[data-water-info]").innerHTML = `<span class="mi-visit">${record.date}</span>
      <strong>${record.station}</strong><p class="mi-note">${record.detail}</p>
      ${sourceLink(record.source, record.sourceLabel)}`;
  }

  updateDiagram() {
    this.querySelector("[data-stress-diagram]").innerHTML = stressDiagram(luckyFriday.levels[this.level], this.rotation);
    this.querySelector(".mi-rotate input").setAttribute("aria-valuetext", this.rotation + " degrees");
  }

  renderLevel() {
    const level = luckyFriday.levels[this.level];
    this.querySelectorAll("[data-mine-level]").forEach(control => {
      control.setAttribute("aria-pressed", String(Number(control.dataset.mineLevel) === this.level));
    });
    this.updateDiagram();
    const readings = level.axes.map((axis, i) => `<div class="mi-result"><span class="mi-row">
      <i class="mi-axis" aria-hidden="true" style="--axis:${colors[i]}"></i><span>${axisNames[i]} principal stress
        <span class="mi-direction">${axis.bearing}° azimuth · ${axis.plunge}° plunge</span></span></span>
      <b>${axis.magnitude} MPa</b></div>`).join("");
    this.querySelector("[data-stress-info]").innerHTML = `${readings}
      <div class="mi-result mi-rule"><span>Vertical stress</span><b>${level.verticalMPa} MPa</b></div>
      <p class="mi-note">${level.note}</p>
      ${sourceLink(luckyFriday.source, luckyFriday.sourceLabel + level.table)}`;
    const rockTemperature = level.rockTempC === null
      ? `${evidence("Unverified")} <strong>Unreported</strong>`
      : `${evidence("Verified")} <strong>${level.rockTempC} °C</strong> ${sourceLink(luckyFriday.temperatureSource, "Test-site rock temperature · p. 10")}`;
    this.querySelector("[data-thermal-info]").innerHTML = `<p>${luckyFriday.site} · ${level.level} &nbsp; ${rockTemperature}</p>
      <p class="mi-caption">${evidence("Unverified")} Ute–Ulay · No verified downhole temperature log in the cited records.</p>`;
  }
}
customElements.define("mine-instruments", MineInstruments);
