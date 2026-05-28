import {
  carbonationPSI,
  carbonationVolumes,
  timeToCarbonate,
  carbonationChart,
  C_TO_F,
  F_TO_C,
  PSI_TO_BAR,
  BAR_TO_PSI,
} from "../calculators/carbonation.js";
import { el, clear, specRow, fmt, sourceLink } from "./dom.js";
import { sources } from "../data/sources.js";

let state = {
  tempUnit: "C",
  pressureUnit: "PSI",
  tempC: 4,
  volumes: 2.5,
  method: "set-and-forget",
};

const STYLE_TARGETS = [
  { name: "Cask ale", min: 1.0, max: 1.5 },
  { name: "English bitter (keg)", min: 1.5, max: 2.0 },
  { name: "Nitro stout (CO₂ only)", min: 1.0, max: 1.4 },
  { name: "British stout / porter", min: 1.8, max: 2.4 },
  { name: "American IPA / Pale", min: 2.2, max: 2.6 },
  { name: "NEIPA / Hazy", min: 2.4, max: 2.6 },
  { name: "American lager / Pilsner", min: 2.4, max: 2.7 },
  { name: "Märzen / Helles / Bock", min: 2.4, max: 2.6 },
  { name: "Kölsch", min: 2.4, max: 2.7 },
  { name: "Belgian Dubbel", min: 2.5, max: 3.0 },
  { name: "Tripel / Strong Golden", min: 3.0, max: 4.0 },
  { name: "Saison", min: 3.0, max: 4.5 },
  { name: "Hefeweizen / Witbier", min: 3.0, max: 4.5 },
  { name: "Berliner Weisse / Gose", min: 3.0, max: 4.0 },
];

export function renderCarbonation(root) {
  clear(root);
  root.appendChild(buildView());
  recompute();
}

function buildView() {
  return el("section", null, [
    el("h1", null, ["Force carbonation"]),
    el("p.muted", null, [
      "Calculator uses an ASBC-derived polynomial that agrees with the standard charts within 0.3 PSI across the homebrew range. Enter your beer temperature and target carbonation; you'll get the head-space pressure to apply.",
    ]),

    el("div.card", null, [
      el("h3", null, ["Inputs"]),
      el("div.field-row", null, [
        buildTempField(),
        buildVolumesField(),
      ]),
      el("div.field", null, [
        el("label", null, ["Carbonation method"]),
        el("div.segmented", null,
          [
            { id: "set-and-forget", label: "Set & forget" },
            { id: "burst", label: "Burst @ 30 PSI" },
            { id: "shake", label: "Shake / rock" },
          ].map((m) =>
            el(
              "button",
              {
                type: "button",
                "data-method": m.id,
                class: state.method === m.id ? "active" : "",
                onclick: () => {
                  state.method = m.id;
                  recompute();
                },
              },
              [m.label]
            )
          )
        ),
      ]),
    ]),

    el("div#carb-result"),

    el("h2", null, ["Quick-pick by style"]),
    el("div.grid.grid-styles#style-targets", null,
      STYLE_TARGETS.map((s) => styleTarget(s))
    ),

    el("h2", null, ["PSI reference chart"]),
    referenceChart(),

    el("div.callout.callout-warn", null, [
      el("div.callout-title", null, ["Method warnings"]),
      el("ul", null, [
        el("li", null, [
          "Shake/rock at 30 PSI is fast (≈30-60 min) but overshoots easily — always use a check valve.",
        ]),
        el("li", null, [
          "Burst at 30 PSI for 24-36 h gets you ~75 % carbonated; drop to serving pressure for 3-4 days to finish.",
        ]),
        el("li", null, [
          "Beer must be cold (≤4 °C) for absorption — carbonating warm wastes CO₂.",
        ]),
        el("li", null, [
          "Serving line length must match serving pressure. ~5 ft of 3/16″ line per ~10 PSI is a starting point.",
        ]),
      ]),
    ]),

    el("div.sources", null, [
      el("strong", null, ["Sources"]),
      sourceLink(sources.brewersFriendCalc.label, sources.brewersFriendCalc.url),
      ", ",
      sourceLink(sources.brewersFriendChart.label, sources.brewersFriendChart.url),
      ", ",
      sourceLink(sources.brainLube.label, sources.brainLube.url),
      ", ",
      sourceLink(sources.homebrewAnswersCarb.label, sources.homebrewAnswersCarb.url),
      ".",
    ]),
  ]);
}

function buildTempField() {
  const wrap = el("div", null, [
    el("label", null, [
      "Beer temperature",
      el("span.label-hint", null, ["serving temp"]),
    ]),
    el("div.field-row", null, [
      el("div.input-with-unit", null, [
        el("input", {
          type: "number",
          id: "temp-input",
          step: "0.5",
          value: state.tempUnit === "C" ? state.tempC : C_TO_F(state.tempC),
          oninput: onTempInput,
        }),
        el("span.unit", null, [state.tempUnit === "C" ? "°C" : "°F"]),
      ]),
      el("div.segmented", null, [
        el(
          "button",
          {
            type: "button",
            class: state.tempUnit === "C" ? "active" : "",
            onclick: () => setTempUnit("C"),
          },
          ["°C"]
        ),
        el(
          "button",
          {
            type: "button",
            class: state.tempUnit === "F" ? "active" : "",
            onclick: () => setTempUnit("F"),
          },
          ["°F"]
        ),
      ]),
    ]),
  ]);
  return wrap;
}

function buildVolumesField() {
  return el("div", null, [
    el("label", { for: "vols-input" }, [
      "Target CO₂",
      el("span.label-hint", null, ["volumes"]),
    ]),
    el("div.input-with-unit", null, [
      el("input", {
        type: "number",
        id: "vols-input",
        step: "0.1",
        min: "0.5",
        max: "5",
        value: state.volumes,
        oninput: onVolsInput,
      }),
      el("span.unit", null, ["vol"]),
    ]),
  ]);
}

function styleTarget(s) {
  return el(
    "button.style-card",
    {
      type: "button",
      onclick: () => {
        state.volumes = (s.min + s.max) / 2;
        const input = document.getElementById("vols-input");
        if (input) input.value = state.volumes;
        recompute();
      },
    },
    [
      el("span.name", null, [s.name]),
      el("span.meta", null, [`${fmt(s.min, 1)} – ${fmt(s.max, 1)} vol`]),
    ]
  );
}

function referenceChart() {
  const chart = carbonationChart();
  const table = el("table");
  const thead = el("thead");
  const headRow = el("tr", null, [
    el("th", null, ["Temp"]),
    ...chart.volumes.map((v) => el("th.num", null, [`${fmt(v, 1)} vol`])),
  ]);
  thead.appendChild(headRow);
  table.appendChild(thead);

  const tbody = el("tbody");
  for (const row of chart.rows) {
    const tr = el("tr", null, [
      el("th", null, [`${fmt(row.tempC, 0)} °C / ${fmt(row.tempF, 0)} °F`]),
      ...row.psi.map((p) => el("td.num", null, [`${fmt(p, 1)}`])),
    ]);
    tbody.appendChild(tr);
  }
  table.appendChild(tbody);
  return el("div.table-wrap", null, [table]);
}

function onTempInput(e) {
  const v = parseFloat(e.target.value);
  if (!Number.isFinite(v)) return;
  state.tempC = state.tempUnit === "C" ? v : F_TO_C(v);
  recompute();
}

function onVolsInput(e) {
  const v = parseFloat(e.target.value);
  if (!Number.isFinite(v)) return;
  state.volumes = v;
  recompute();
}

function setTempUnit(unit) {
  state.tempUnit = unit;
  const input = document.getElementById("temp-input");
  if (input) {
    input.value = unit === "C" ? fmt(state.tempC, 1) : fmt(C_TO_F(state.tempC), 1);
  }
  document.querySelectorAll(".input-with-unit .unit").forEach((u, i) => {
    if (i === 0) u.textContent = unit === "C" ? "°C" : "°F";
  });
  // Active state on segmented:
  document
    .querySelectorAll(".segmented")
    .forEach((seg) =>
      seg.querySelectorAll("button").forEach((btn) =>
        btn.classList.toggle(
          "active",
          btn.textContent === (unit === "C" ? "°C" : "°F") ||
            btn.dataset.method === state.method
        )
      )
    );
  recompute();
}

function recompute() {
  const out = document.getElementById("carb-result");
  if (!out) return;
  clear(out);

  // Highlight active method:
  document
    .querySelectorAll('button[data-method]')
    .forEach((b) => b.classList.toggle("active", b.dataset.method === state.method));

  const psi = carbonationPSI(state.tempC, state.volumes);
  const bar = PSI_TO_BAR(psi);
  const time = timeToCarbonate(state.method);

  let methodNote = "";
  if (state.method === "burst") {
    methodNote =
      "Apply 30 PSI for 24-36 h (no shaking), then drop to serving pressure (calculated above) for another 3-4 days.";
  } else if (state.method === "shake") {
    methodNote =
      "Set regulator to 30 PSI, lay keg on side, rock 60-120 s. Then drop to serving pressure. Risk of overcarbonation.";
  } else {
    methodNote =
      "Connect at the calculated PSI and wait. The cleanest, most consistent method.";
  }

  out.appendChild(
    el("div.result", null, [
      el("h3", null, ["Required head pressure"]),
      el("div.result-row", null, [
        el("div", null, [
          el("span.result-big", null, [fmt(psi, 1)]),
          el("span.result-unit", null, [" PSI"]),
        ]),
        el("div", null, [
          el("span.result-big", null, [fmt(bar, 2)]),
          el("span.result-unit", null, [" bar"]),
        ]),
        el("div", null, [
          el("span.result-big", null, [
            `${fmt(time.min, time.min < 1 ? 2 : 0)}–${fmt(time.max, 0)}`,
          ]),
          el("span.result-unit", null, [
            time.max < 1 ? " hours" : " days",
          ]),
        ]),
      ]),
      el("p", null, [methodNote]),
    ])
  );
}
