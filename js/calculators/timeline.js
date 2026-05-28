// Generates a day-by-day post-brew timeline from a style descriptor.
// The style object provides the raw protocol; this turns it into a
// concrete list of scheduled steps with day numbers and notes.
//
// Style schema fields used:
//   primaryDays:        [min, max]  - active primary fermentation length
//   diacetylRest:       { triggerDay, durationDays, tempC }  | null
//   dryHopSchedule:     [{ day, rate_g_per_L, note }]        | []
//   coldCrashDays:      number | null   - days at near-freezing
//   conditioningDays:   number | null   - lagering / extended cold storage
//   packagingDay:       computed if missing
//
// Returns: Array<{ dayLabel, title, detail }>

export function buildTimeline(style, options = {}) {
  const startDay = 0;
  const steps = [];

  // Day 0 — pitch
  steps.push({
    dayLabel: "Day 0",
    title: "Pitch yeast",
    detail: `Pitch healthy ${style.recommendedYeasts?.[0]?.name ?? "yeast"} at the bottom of the recommended temp range (${style.fermentationTempC?.[0]}–${style.fermentationTempC?.[1]} °C). Aerate well unless dry yeast was pitched dry into oxygen-rich wort.`,
  });

  // Active fermentation
  const [primMin, primMax] = style.primaryDays ?? [5, 10];
  const primaryEnd = primMin;

  steps.push({
    dayLabel: "Day 1–3",
    title: "Active fermentation",
    detail: `Expect visible krausen within 12-36 h. Hold ${style.fermentationTempC?.[0]}–${style.fermentationTempC?.[1]} °C. ${style.pressureFermentation ? `If pressure fermenting, set spunding valve at ${style.pressureFermentation.psi ?? "10-15"} PSI.` : "Keep airlock active."}`,
  });

  // Biotransformation dry hop (if scheduled at day 2-4)
  const earlyHop = (style.dryHopSchedule ?? []).find((h) => h.day <= 4);
  if (earlyHop) {
    steps.push({
      dayLabel: `Day ${earlyHop.day}`,
      title: "Biotransformation dry hop",
      detail: `Add ${earlyHop.rate_g_per_L} g/L while yeast is still active for biotransformation. ${earlyHop.note ?? ""}`,
    });
  }

  // Diacetyl rest (lagers)
  if (style.diacetylRest) {
    const dr = style.diacetylRest;
    steps.push({
      dayLabel: `Day ${dr.triggerDay}`,
      title: "Diacetyl rest",
      detail: `Once ~75 % attenuation reached (2-3 SG points from FG), ramp up to ${dr.tempC} °C and hold for ${dr.durationDays} day(s). This lets the yeast clean up diacetyl and acetaldehyde.`,
    });
  }

  // End of primary
  steps.push({
    dayLabel: `Day ${primaryEnd}-${primMax}`,
    title: "Confirm terminal gravity",
    detail: `Take two hydrometer readings 24 h apart. Target FG ${style.finalGravity?.[0]?.toFixed(3)}–${style.finalGravity?.[1]?.toFixed(3)}. Don't move on until gravity is stable.`,
  });

  // Late dry hop(s)
  (style.dryHopSchedule ?? [])
    .filter((h) => h.day > 4)
    .forEach((h) => {
      steps.push({
        dayLabel: `Day ${h.day}`,
        title: `Dry hop addition (${h.rate_g_per_L} g/L)`,
        detail: h.note ?? `Add at ${h.tempC ?? "fermentation"} °C and hold ${h.durationDays ?? 2-3} days.`,
      });
    });

  // Cold crash
  if (style.coldCrashDays != null) {
    const crashStart = primMax + 1;
    steps.push({
      dayLabel: `Day ${crashStart}`,
      title: "Cold crash",
      detail: `Drop to 0-2 °C over 12-24 h and hold for ${style.coldCrashDays} day(s) to drop yeast and hop matter. ${style.pressureFermentation ? "Pressure-rated vessels are safe; otherwise mitigate suckback (CO2 capture bag, sanitizer cup, or one-way valve)." : "Watch for suckback if not on CO2."}`,
    });
  }

  // Packaging
  const packagingDay = (style.packagingDay ?? primMax + (style.coldCrashDays ?? 0) + 2);
  steps.push({
    dayLabel: `Day ${packagingDay}`,
    title: "Package",
    detail: `Transfer under CO2 to keg/bottle. Target carbonation: ${style.targetCO2?.[0]} – ${style.targetCO2?.[1]} volumes CO2.`,
  });

  // Conditioning / lagering
  if (style.conditioningDays) {
    steps.push({
      dayLabel: `Day ${packagingDay + 1}+`,
      title: style.conditioningLabel ?? "Conditioning",
      detail: `Hold cold for ${style.conditioningDays} day(s) before drinking. Flavor will smooth and clarify.`,
    });
  }

  return steps;
}
