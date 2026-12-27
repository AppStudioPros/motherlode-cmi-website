// Each observation stays attached to its project, station group, depth reference and source.
// Null denotes an unreported quantity. A water level is a length, separate from pore pressure.
const upperReport = "https://www.asrs.us/Publications/Journal/Vol%202%20Issue%201/Tafi-CO.pdf";
const stressReport = "https://stacks.cdc.gov/view/cdc/10164/cdc_10164_DS1.pdf";

export const upperTailings = {
  site: "Ute–Ulay Upper Tailings Impoundments",
  location: "Hinsdale County, Colorado",
  siteContext: "Historical monitoring about one mile upstream of the mine and mill.",
  observations: [
    {
      id: "upper-repository-piezometers",
      station: "Repository piezometers",
      date: "June 12 – July 15, 2009",
      label: "Summer readings",
      pressureKPa: null,
      waterDepthFt: null,
      status: "Interpreted dry",
      detail: "Both vibrating-wire piezometers returned negative readings. The project team interpreted the boreholes as dry. The report gives no numerical pressures or individual gauge depths.",
      source: upperReport + "#page=6",
      sourceLabel: "Piezometer results · p. 228",
    },
    {
      id: "upper-repository-monitoring-wells",
      station: "Two monitoring wells below the repository",
      date: "October 15, 2009",
      label: "Water encounter",
      pressureKPa: null,
      waterDepthFt: 12,
      status: "Water encountered",
      detail: "Water stood about 12 ft below local ground in both wells at drilling. These are separate wells from the summer piezometers. The report gives a water level for this visit.",
      source: upperReport + "#page=16",
      sourceLabel: "Well installation · p. 238",
    },
  ],
};

export const luckyFriday = {
  site: "Lucky Friday Mine",
  location: "Idaho · separate reference mine",
  method: "Estimates from in-situ overcoring",
  source: stressReport + "#page=23",
  sourceLabel: "Stress estimates · RI 9560, Table 8",
  temperatureSource: stressReport + "#page=16",
  levels: [
    {
      level: "4250 level",
      // Principal axes carry magnitude (MPa), bearing clockwise from north, and downwards plunge.
      // RI 9560, printed p. 17, Table 8A. N40°W, S41°W, S68°E.
      table: "A",
      axes: [
        { magnitude: 91, bearing: 320, plunge: 13 },
        { magnitude: 55, bearing: 221, plunge: 33 },
        { magnitude: 37, bearing: 112, plunge: 54 },
      ],
      verticalMPa: 45,
      rockTempC: null,
      note: "The Bureau of Mines reanalyzed the earlier 4250-level overcore measurements.",
    },
    {
      level: "5300 level",
      table: "D",
      axes: [
        { magnitude: 135, bearing: 260, plunge: 34 },
        { magnitude: 73, bearing: 356, plunge: 9 },
        { magnitude: 69, bearing: 99, plunge: 54 },
      ],
      verticalMPa: 90,
      rockTempC: 44,
      note: "The report’s strain-screened estimate describes a local stress concentration at the test site.",
    },
  ],
};
