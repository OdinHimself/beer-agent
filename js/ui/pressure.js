import {
  spundCloseSGFromFG,
  spundHoldPressure,
  residualCO2,
} from "../calculators/spunding.js";
import { PSI_TO_BAR } from "../calculators/carbonation.js";
import { yeasts as YEASTS } from "../data/yeasts.js";
import { el, clear, specRow, fmt, sourceLink } from "./dom.js";
import { sources } from "../data/sources.js";

let state = {
  tempC: 18,
  targetVols: 2.5,
  fg: 1.012,
};

export function renderPressure(root) {
  clear(root);
  root.appendChild(buildView());
  recompute();
}

function buildView() {
  return el("section", null, [
    el("h1", null, ["Pressure fermentation & spunding"]),
    el("p", null, [
      "Ferment under pressure to suppress esters at warmer temperatures, or capture CO₂ from the tail of fermentation to naturally carbonate. Two calculations: when to engage the spunding valve, and what set-pressure to hold.",
    ]),

    el("div.card", null, [
      el("h3", null, ["Inputs"]),
      el("div.field-row.cols-3", null, [
        el("div", null, [
          el("label", { for: "p-temp" }, ["Fermentation temp"]),
          el("div.input-with-unit", null, [
            el("input", {
              type: "number",
              id: "p-temp",
              step: "0.5",
              value: state.tempC,
              oninput: (e) => {
                state.tempC = parseFloat(e.target.value);
                recompute();
              },
            }),
            el("span.unit", null, ["°C"]),
          ]),
        ]),
        el("div", null, [
          el("label", { for: "p-fg" }, [
            "Expected FG",
            el("span.label-hint", null, ["recipe target"]),
          ]),
          el("input", {
            type: "number",
            id: "p-fg",
            step: "0.001",
            value: state.fg.toFixed(3),
            oninput: (e) => {
              state.fg = parseFloat(e.target.value);
              recompute();
            },
          }),
        ]),
        el("div", null, [
          el("label", { for: "p-vols" }, [
            "Target CO₂",
            el("span.label-hint", null, ["volumes"]),
          ]),
          el("div.input-with-unit", null, [
            el("input", {
              type: "number",
              id: "p-vols",
              step: "0.1",
              min: "1",
              max: "5",
              value: state.targetVols,
              oninput: (e) => {
                state.targetVols = parseFloat(e.target.value);
                recompute();
              },
            }),
            el("span.unit", null, ["vol"]),
          ]),
        ]),
      ]),
    ]),

    el("div#p-result"),

    el("h2", null, ["Yeast pressure tolerance"]),
    yeastTable(),

    el("h2", null, ["Spunding pressure ranges"]),
    pressureRangesTable(),

    el("div.callout.callout-info", null, [
      el("div.callout-title", null, ["How spunding pressure works"]),
      el("p", null, [
        "Pressure suppresses ester and fusel-alcohol production. Roughly ",
        el("strong", null, ["+5 PSI lets you ferment ~3 °C warmer while staying clean."]),
        " Lager yeasts at 18-22 °C and 12-15 PSI typically produce a near-traditional lager profile in 7-10 days (Brulosophy, Beer & Brewing).",
      ]),
      el("p", null, [
        "For natural carbonation: a sealed fermenter at fermentation temperature retains some CO₂ (about ",
        el("span.mono", null, [`${fmt(residualCO2(state.tempC), 2)} vol`]),
        " at the current temp). The remaining ferment produces ~",
        el("strong", null, ["0.5 vol CO₂ per °P fermented"]),
        " (about 4 SG points). Close the valve at the right gravity to hit your target without overshooting.",
      ]),
    ]),

    el("div.callout.callout-warn", null, [
      el("div.callout-title", null, ["Safety & limits"]),
      el("ul", null, [
        el("li", null, ["Never exceed your fermenter's rated pressure. Fermzilla ≈ 35 PSI; corny kegs PRV opens at 60-80 PSI."]),
        el("li", null, ["Plastic buckets are NOT pressure rated — don't try."]),
        el("li", null, ["Above ~25 PSI yeast can stall. Don't exceed 20 PSI for primary."]),
        el("li", null, ["Hefeweizen, Saison, Tripel — pressure kills the ester/phenol profile that defines the style. Skip pressure for these."]),
        el("li", null, ["Always check the PRV on your spunding valve before pitching."]),
      ]),
    ]),

    el("div.sources", null, [
      el("strong", null, ["Sources"]),
      sourceLink(sources.soundPressureGuide.label, sources.soundPressureGuide.url),
      ", ",
      sourceLink(sources.baBrewing.label, sources.baBrewing.url),
      ", ",
      sourceLink(sources.brulosophyPressureWarm.label, sources.brulosophyPressureWarm.url),
      ", ",
      sourceLink(sources.precisionSpunding.label, sources.precisionSpunding.url),
      ", ",
      sourceLink(sources.braukaiser.label, sources.braukaiser.url),
      ".",
    ]),
  ]);
}

function yeastTable() {
  const rows = Object.values(YEASTS).map((y) =>
    el("tr", null, [
      el("td", null, [y.name]),
      el("td", null, [y.type]),
      el("td", null, [
        y.pressureTolerant
          ? el("span.tag.tag-pressure", null, ["Tolerant"])
          : el("span.tag.tag-warn", null, ["Avoid"]),
      ]),
      el("td", null, [`${y.tempC[0]}-${y.tempC[1]} °C`]),
      el("td", null, [y.notes]),
    ])
  );
  return el("div.table-wrap", null, [
    el("table", null, [
      el("thead", null, [
        el("tr", null, [
          el("th", null, ["Strain"]),
          el("th", null, ["Type"]),
          el("th", null, ["Pressure"]),
          el("th", null, ["Temp"]),
          el("th", null, ["Notes"]),
        ]),
      ]),
      el("tbody", null, rows),
    ]),
  ]);
}

function pressureRangesTable() {
  const rows = [
    ["Ales — ester suppression", "8–12 PSI", "0.55–0.83 bar", "Mild pressure to clean up warm ales"],
    ["Lagers — warm pressure", "12–15 PSI", "0.83–1.03 bar", "18–22 °C with W-34/70, Diamond, NovaLager"],
    ["High-gravity / DIPA", "10–12 PSI", "0.69–0.83 bar", "Aids attenuation, mellow profile"],
    ["Natural carb / spunding", "12–25 PSI", "0.83–1.72 bar", "Set to target CO₂ at ferm temp"],
    ["Don't go above", "25 PSI / 1.7 bar", "—", "Yeast stress; equipment limits"],
  ];
  return el("div.table-wrap", null, [
    el("table", null, [
      el("thead", null, [
        el("tr", null, [
          el("th", null, ["Scenario"]),
          el("th.num", null, ["PSI"]),
          el("th.num", null, ["bar"]),
          el("th", null, ["Comment"]),
        ]),
      ]),
      el(
        "tbody",
        null,
        rows.map((r) =>
          el("tr", null, [
            el("td", null, [r[0]]),
            el("td.num", null, [r[1]]),
            el("td.num", null, [r[2]]),
            el("td", null, [r[3]]),
          ])
        )
      ),
    ]),
  ]);
}

function recompute() {
  const out = document.getElementById("p-result");
  if (!out) return;
  clear(out);

  if (!Number.isFinite(state.tempC) || !Number.isFinite(state.fg) || !Number.isFinite(state.targetVols)) {
    return;
  }

  const closeAt = spundCloseSGFromFG(state.targetVols, state.tempC);
  const closeSG = state.fg + closeAt.gravityFromFG;
  const psi = spundHoldPressure(state.tempC, state.targetVols);
  const bar = PSI_TO_BAR(psi);

  out.appendChild(
    el("div.result", null, [
      el("h3", null, ["Close the spunding valve at"]),
      el("div.result-row", null, [
        el("div", null, [
          el("span.result-big", null, [fmt(closeSG, 3)]),
          el("span.result-unit", null, [" SG"]),
        ]),
        el("div", null, [
          el("span.result-big", null, [`+${closeAt.sgPointsFromFG}`]),
          el("span.result-unit", null, [" points above FG"]),
        ]),
      ]),
      el("p", null, [
        `Residual CO₂ at ${fmt(state.tempC, 1)} °C ≈ ${fmt(closeAt.residualVolumes, 2)} vol. `,
        `Remaining ferment needs to contribute ${fmt(state.targetVols - closeAt.residualVolumes, 2)} vol = ${fmt(closeAt.platoFromFG, 2)} °P.`,
      ]),

      el("h3", null, ["Hold pressure"]),
      el("div.result-row", null, [
        el("div", null, [
          el("span.result-big", null, [fmt(psi, 1)]),
          el("span.result-unit", null, [" PSI"]),
        ]),
        el("div", null, [
          el("span.result-big", null, [fmt(bar, 2)]),
          el("span.result-unit", null, [" bar"]),
        ]),
      ]),
      el("p", null, [
        `Set the spunding valve to relieve at ${fmt(psi, 1)} PSI to maintain ${fmt(state.targetVols, 2)} vol CO₂ in solution at ${fmt(state.tempC, 1)} °C.`,
      ]),
    ])
  );
}
