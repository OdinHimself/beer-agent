import { getStyle, categories } from "../data/styles.js";
import { getYeast } from "../data/yeasts.js";
import { buildTimeline } from "../calculators/timeline.js";
import { carbonationPSI, C_TO_F, PSI_TO_BAR } from "../calculators/carbonation.js";
import { spundCloseSGFromFG, spundHoldPressure } from "../calculators/spunding.js";
import { el, clear, specRow, sourceLink, fmt } from "./dom.js";

export function renderStyle(root, match) {
  clear(root);
  const id = decodeURIComponent(match[1]);
  const style = getStyle(id);
  if (!style) {
    root.appendChild(
      el("div.callout.callout-warn", null, [
        el("div.callout-title", null, ["Unknown style"]),
        el("div", null, [`No style with id "${id}".`]),
        el("p", null, [
          el("a", { href: "#/" }, ["Back to style picker"]),
        ]),
      ])
    );
    return;
  }

  const cat = categories[style.category];

  root.appendChild(
    el("section", null, [
      el("p", null, [el("a", { href: "#/" }, ["← All styles"])]),
      el("div.tag", null, [`BJCP ${style.bjcp} — ${cat?.label ?? ""}`]),
      el("h1", null, [style.name]),
      el("p", null, [style.summary]),

      renderWarnings(style),

      el("h2", null, ["Vital statistics"]),
      vitalStats(style),

      el("h2", null, ["Recommended yeast"]),
      yeastList(style),

      el("h2", null, ["Fermentation plan"]),
      fermentationSummary(style),

      style.pressureFermentation?.recommended ? pressurePlan(style) : null,

      el("h2", null, ["Force carbonation"]),
      carbonationPlan(style),

      el("h2", null, ["Day-by-day timeline"]),
      timelineList(style),

      el("h2", null, ["Notes"]),
      stylesNotes(style),
    ])
  );
}

function renderWarnings(style) {
  const items = [];
  if (style.hopCreepWarning) {
    items.push(
      el("div.callout.callout-warn", null, [
        el("div.callout-title", null, ["Hop creep risk"]),
        el("div", null, [
          "Heavy dry hops on residual yeast can re-ferment dextrins and spike CO2 + diacetyl. Add a 3-5 day warm rest at ~20 °C after the final dry hop, then crash. Avoid diastaticus (STA1+) yeast.",
        ]),
      ])
    );
  }
  if (style.diastaticusWarning) {
    items.push(
      el("div.callout.callout-warn", null, [
        el("div.callout-title", null, ["Diastaticus warning"]),
        el("div", null, [
          "This style typically uses STA1+ yeast (super-attenuating). If you bottle-condition with priming sugar after dry-hopping, you risk bottle bombs. Keg under CO2 instead, or prime with strict gravity confirmation.",
        ]),
      ])
    );
  }
  if (style.pressureFermentation && !style.pressureFermentation.recommended) {
    const note = style.pressureFermentation.note;
    if (note) {
      items.push(
        el("div.callout.callout-info", null, [
          el("div.callout-title", null, ["Pressure ferm caution"]),
          el("div", null, [note]),
        ])
      );
    }
  }
  return items.length ? el("div", null, items) : null;
}

function vitalStats(style) {
  return el("div.spec-list", null, [
    specRow("OG", `${fmt(style.og[0], 3)} – ${fmt(style.og[1], 3)}`),
    specRow("FG", `${fmt(style.fg[0], 3)} – ${fmt(style.fg[1], 3)}`),
    specRow("ABV", `${fmt(style.abv[0], 1)}–${fmt(style.abv[1], 1)} %`),
    specRow("IBU", `${style.ibu[0]} – ${style.ibu[1]}`),
    specRow(
      "Carbonation",
      `${fmt(style.targetCO2[0], 1)} – ${fmt(style.targetCO2[1], 1)} vol CO₂`
    ),
  ]);
}

function yeastList(style) {
  const yeasts = (style.yeasts || []).map(getYeast).filter(Boolean);
  if (!yeasts.length) return el("p.muted", null, ["No specific yeast picked."]);
  return el(
    "div.grid.grid-2",
    null,
    yeasts.map((y) =>
      el("div.card", null, [
        el("h3", null, [y.vendor]),
        el("div", null, [el("strong", null, [y.name])]),
        el("div.spec-list", null, [
          specRow(
            "Temp range",
            `${y.tempC[0]}–${y.tempC[1]} °C  (${fmt(C_TO_F(y.tempC[0]), 0)}–${fmt(C_TO_F(y.tempC[1]), 0)} °F)`
          ),
          specRow("Attenuation", `${y.attenuation[0]}–${y.attenuation[1]} %`),
          specRow(
            "Pressure tolerant",
            y.pressureTolerant ? "Yes" : "Not recommended"
          ),
          y.diastaticus ? specRow("Diastaticus", "Yes — STA1+ super-attenuator") : null,
        ]),
        el("p.muted", null, [y.notes]),
        el(
          "p",
          null,
          [sourceLink("Manufacturer spec sheet ↗", y.sourceUrl)]
        ),
      ])
    )
  );
}

function fermentationSummary(style) {
  const ferm = style.fermentationTempC;
  const primary = style.primaryDays;
  const list = [
    specRow(
      "Primary temp",
      `${ferm[0]}–${ferm[1]} °C  (${fmt(C_TO_F(ferm[0]), 0)}–${fmt(C_TO_F(ferm[1]), 0)} °F)`
    ),
    specRow("Primary duration", `${primary[0]}–${primary[1]} days`),
  ];
  if (style.diacetylRest) {
    const dr = style.diacetylRest;
    list.push(
      specRow(
        "Diacetyl rest",
        `~day ${dr.triggerDay}: ramp to ${dr.tempC} °C for ${dr.durationDays} day(s) when ~75 % attenuated`
      )
    );
  }
  if (style.coldCrashDays) {
    list.push(specRow("Cold crash", `${style.coldCrashDays} day(s) at 0–2 °C`));
  } else {
    list.push(specRow("Cold crash", "Skip — package straight off primary"));
  }
  if (style.conditioningDays) {
    list.push(
      specRow(
        style.conditioningLabel || "Conditioning",
        `${style.conditioningDays} day(s) cold`
      )
    );
  }
  return el("div.spec-list", null, list);
}

function pressurePlan(style) {
  const p = style.pressureFermentation;
  return el("section", null, [
    el("h2", null, ["Under pressure"]),
    el("div.callout.callout-info", null, [
      el("div.callout-title", null, ["Recommended approach"]),
      el("div", null, [
        `Set the spunding valve to ${p.psi[0]}-${p.psi[1]} PSI (${fmt(PSI_TO_BAR(p.psi[0]), 2)}-${fmt(PSI_TO_BAR(p.psi[1]), 2)} bar). `,
        p.warmTempC
          ? `Ferment warmer than traditional: ${p.warmTempC[0]}-${p.warmTempC[1]} °C — pressure suppresses esters that would otherwise blow out at this temp.`
          : "",
        p.note ? ` ${p.note}` : "",
      ]),
    ]),
    spundingHint(style),
  ]);
}

function spundingHint(style) {
  // Show when to engage the spunding valve to naturally carbonate to target.
  const targetVols = (style.targetCO2[0] + style.targetCO2[1]) / 2;
  const fermTempC = style.pressureFermentation?.warmTempC
    ? (style.pressureFermentation.warmTempC[0] +
        style.pressureFermentation.warmTempC[1]) /
      2
    : (style.fermentationTempC[0] + style.fermentationTempC[1]) / 2;
  const result = spundCloseSGFromFG(targetVols, fermTempC);
  const fgMid = (style.fg[0] + style.fg[1]) / 2;
  const closeAt = fgMid + result.gravityFromFG;
  const psi = spundHoldPressure(fermTempC, targetVols);

  return el("div.card", null, [
    el("h3", null, ["Natural carbonation via spunding"]),
    el("div.spec-list", null, [
      specRow(
        "Close the valve at",
        `~${fmt(closeAt, 3)} SG (≈ ${result.sgPointsFromFG} gravity points above FG ${fmt(fgMid, 3)})`
      ),
      specRow(
        "Hold pressure",
        `${fmt(psi, 1)} PSI (${fmt(PSI_TO_BAR(psi), 2)} bar) at ${fmt(fermTempC, 1)} °C → ${fmt(targetVols, 2)} vol CO₂`
      ),
    ]),
    el("p.muted", null, [
      "Math uses the °Plato form (0.5 vol CO₂ per 1 °P fermented sealed) + residual CO₂ at fermentation temperature. Source: Braukaiser.",
    ]),
  ]);
}

function carbonationPlan(style) {
  // Compute set-and-forget PSI at typical serving temp (4 °C / 39 °F) for
  // each end of the style's CO2 target.
  const servingC = 4;
  const psiLow = carbonationPSI(servingC, style.targetCO2[0]);
  const psiHigh = carbonationPSI(servingC, style.targetCO2[1]);

  return el("div.card", null, [
    el("h3", null, ["Set-and-forget at serving temperature"]),
    el("div.spec-list", null, [
      specRow("Target CO₂", `${fmt(style.targetCO2[0], 1)} – ${fmt(style.targetCO2[1], 1)} vol`),
      specRow(
        "Pressure @ 4 °C",
        `${fmt(psiLow, 1)} – ${fmt(psiHigh, 1)} PSI  (${fmt(PSI_TO_BAR(psiLow), 2)} – ${fmt(PSI_TO_BAR(psiHigh), 2)} bar)`
      ),
      specRow("Time", "7–14 days at serving pressure"),
    ]),
    el("p.muted", null, [
      "Need other temperatures or methods? Use the ",
      el("a", { href: "#/carbonation" }, ["force-carbonation calculator"]),
      ".",
    ]),
  ]);
}

function timelineList(style) {
  const steps = buildTimeline(style);
  return el(
    "div.timeline",
    null,
    steps.map((s) =>
      el("div.timeline-step", null, [
        el("div.timeline-day", null, [s.dayLabel]),
        el("div.timeline-title", null, [s.title]),
        el("div.timeline-detail", null, [s.detail]),
      ])
    )
  );
}

function stylesNotes(style) {
  const notes = [];
  if (style.dryHopSchedule?.length) {
    const total = style.dryHopSchedule.reduce(
      (s, h) => s + h.rate_g_per_L,
      0
    );
    notes.push(
      el("li", null, [
        `Total dry-hop load: ${fmt(total, 1)} g/L (across ${style.dryHopSchedule.length} addition${style.dryHopSchedule.length > 1 ? "s" : ""}).`,
      ])
    );
  }
  if (style.diacetylRest) {
    notes.push(
      el("li", null, [
        "Always do a forced diacetyl test before packaging cold-conditioned styles — heat a sealed sample to 60–70 °C for 15 min, cool, smell.",
      ])
    );
  }
  if (style.coldCrashDays && !style.pressureFermentation?.recommended) {
    notes.push(
      el("li", null, [
        "Suckback risk on cold crash — use a CO₂-charged balloon on the airlock, or transfer to a purged keg under pressure.",
      ])
    );
  }
  if (style.conditioningDays && style.conditioningDays >= 21) {
    notes.push(
      el("li", null, [
        `Conditioning matters: this style needs ~${style.conditioningDays} days cold before peak flavor.`,
      ])
    );
  }
  if (!notes.length) return el("p.muted", null, ["Nothing exotic — follow the timeline."]);
  return el("ul", null, notes);
}
