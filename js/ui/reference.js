import { el, clear, sourceLink, specRow } from "./dom.js";
import { sources, sourcesList } from "../data/sources.js";

export function renderReference(root) {
  clear(root);
  root.appendChild(
    el("section", null, [
      el("h1", null, ["Reference"]),
      el("p.muted", null, [
        "Quick-look protocols for the steps that happen between FG and the glass.",
      ]),

      dryHopSection(),
      coldCrashSection(),
      diacetylSection(),
      hopCreepSection(),
      sourcesSection(),
    ])
  );
}

function dryHopSection() {
  return el("section", null, [
    el("h2", null, ["Dry hopping"]),
    el("div.card", null, [
      el("h3", null, ["Timing"]),
      el("ul", null, [
        el("li", null, [
          el("strong", null, ["Biotransformation (day 2-4)"]),
          " — small charge while yeast is active. Hops + active yeast = stone-fruit / citrus transformations (geraniol → β-citronellol). Critical for NEIPA.",
        ]),
        el("li", null, [
          el("strong", null, ["Post-fermentation (FG reached)"]),
          " — cleaner hop aroma, less yeast-driven character. Classic West Coast approach.",
        ]),
        el("li", null, [
          el("strong", null, ["Double dry hop"]),
          " — ~1/3 at high krausen, ~2/3 after FG. Modern NEIPA standard.",
        ]),
      ]),
      el("h3", null, ["Rates"]),
      el("div.table-wrap", null, [
        el("table", null, [
          el("thead", null, [
            el("tr", null, [
              el("th", null, ["Style"]),
              el("th.num", null, ["g/L"]),
              el("th", null, ["Notes"]),
            ]),
          ]),
          el("tbody", null, [
            tableRow(["English Pale / IPA", "2 – 4", "Subtle, restrained hop nose"]),
            tableRow(["American Pale Ale", "4 – 6", "Standard pale"]),
            tableRow(["American IPA / WCIPA", "6 – 10", "Aroma-dominant"]),
            tableRow(["NEIPA / Hazy", "10 – 15", "Sweet spot ~12 g/L homebrew"]),
            tableRow(["Double IPA", "12 – 20", "Cloudwater DDH ~16 g/L"]),
            tableRow(["Triple IPA", "20 – 30", "Saturation point ~25 g/L"]),
          ]),
        ]),
      ]),
      el("h3", null, ["Temperature"]),
      el("p", null, [
        "Warm dry hop (18-20 °C): max oil extraction, but pulls polyphenols / grassy notes faster. Cold dry hop (1-4 °C): cleaner, requires 5-7+ days contact. BrewDog reports 14 °C as the optimum.",
      ]),
    ]),
  ]);
}

function coldCrashSection() {
  return el("section", null, [
    el("h2", null, ["Cold crash"]),
    el("div.card", null, [
      el("div.spec-list", null, [
        specRow("Standard target", "0 – 1 °C (32 – 34 °F)"),
        specRow("Soft crash", "7 – 15 °C — intermediate step before full crash"),
        specRow("Duration", "24 – 48 h adequate for clarification"),
        specRow("Speed", "Brulosophy: gradual vs immediate ≈ no detectable difference"),
      ]),
      el("h3", null, ["Suckback mitigations (non-pressurized)"]),
      el("ul", null, [
        el("li", null, ["Pre-pressurize to 5 PSI before crashing (best — pressure-capable vessel)"]),
        el("li", null, ["CO₂ balloon / mylar bag on the airlock"]),
        el("li", null, ["Sanitizer + StarSan in the airlock (worst case, at least sanitary)"]),
        el("li", null, ["Closed transfer to purged keg under CO₂ — gold standard for hazy IPA"]),
      ]),
    ]),
  ]);
}

function diacetylSection() {
  return el("section", null, [
    el("h2", null, ["Diacetyl rest"]),
    el("div.card", null, [
      el("h3", null, ["When you need it"]),
      el("ul", null, [
        el("li", null, ["All lagers (cold ferm slows VDK reuptake)"]),
        el("li", null, ["English yeasts with low diacetyl tolerance (WLP002, Wyeast 1968)"]),
        el("li", null, ["Hop-crept dry-hopped beers — diacetyl from creep needs cleanup"]),
      ]),
      el("h3", null, ["Protocol"]),
      el("div.spec-list", null, [
        specRow("Trigger", "~75 % attenuation, or 2-3 SG points from expected FG"),
        specRow("Temperature", "18 – 20 °C (65 – 68 °F)"),
        specRow("Duration", "2 – 4 days"),
        specRow("Ramp", "Immediate jump or gradual — Brulosophy finds no difference"),
      ]),
      el("h3", null, ["Forced diacetyl test"]),
      el("ol", null, [
        el("li", null, ["Pour two ~100 ml samples into sealed jars"]),
        el("li", null, ["Heat one to 60-70 °C for 15-20 min (NO BOIL — drives off diacetyl, false negative)"]),
        el("li", null, ["Cool both to room temp"]),
        el("li", null, ["Smell both. If heated smells buttery and unheated does not → rest not done. If similar → rest complete."]),
      ]),
    ]),
  ]);
}

function hopCreepSection() {
  return el("section", null, [
    el("h2", null, ["Hop creep"]),
    el("div.card", null, [
      el("p", null, [
        "Hops contain amylolytic enzymes (alpha- and beta-amylase) that break unfermentable dextrins into fermentables in already-finished beer. Residual yeast then ferments them — dropping FG further, spiking CO₂ (bottle bombs / overcarb), and generating new diacetyl that the now-dormant yeast can't clean up.",
      ]),
      el("h3", null, ["Mitigations"]),
      el("ul", null, [
        el("li", null, ["3-5 day warm rest at 20 °C after final dry hop before crashing — lets yeast consume creep sugars and clean diacetyl"]),
        el("li", null, ["Cryo Hops / lupulin powder — lower enzyme load than whole or T90 pellets"]),
        el("li", null, ["Dry hop cold (1-4 °C) — slows enzyme activity"]),
        el("li", null, ["Avoid diastaticus (STA1+) yeasts — catastrophic combo with heavy dry hopping"]),
        el("li", null, ["For commercial: bromelain enzyme rest after dry hop"]),
      ]),
    ]),
  ]);
}

function tableRow(cells) {
  return el(
    "tr",
    null,
    cells.map((c, i) =>
      el(i === 1 ? "td.num" : "td", null, [c])
    )
  );
}

function sourcesSection() {
  return el("section", null, [
    el("h2", null, ["All sources"]),
    el("p.muted", null, [
      "Every data point in this app was cross-checked against these sources. Click through to dig deeper.",
    ]),
    el(
      "ul",
      null,
      sourcesList.map((s) =>
        el("li", null, [sourceLink(s.label, s.url)])
      )
    ),
  ]);
}
