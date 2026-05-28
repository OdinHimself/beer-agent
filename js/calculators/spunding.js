// Spunding (pressure fermentation natural carbonation) calculator.
//
// Two related calculations:
//
// 1. The "rule of thumb" form: each 1 °Plato (≈ 4 SG points) of remaining
//    fermentables produces ~0.5 vols CO2 when fermented in a sealed system.
//    Source: Braukaiser, "Accurately Calculating Sugar Additions for
//    Carbonation" — https://braukaiser.com/wiki/index.php/Accurately_Calculating_Sugar_Additions_for_Carbonation
//
//    NB: the popular "0.5 vols per gravity point" shorthand is off by ~4x.
//    We use the °Plato form everywhere.
//
// 2. Residual CO2 from temperature: at atmospheric pressure, beer holds
//    some dissolved CO2 dependent on temperature. Approximate (Braukaiser):
//       V_residual ≈ 1.266 - 0.022 * T_C
//    (~0.85 vols at 20 °C; ~1.27 vols at 0 °C)
//
// Combined: V_target ≈ V_residual(T) + 0.5 × ΔPlato_remaining_sealed

import { carbonationPSI } from "./carbonation.js";

export function sgToPlato(sg) {
  return (
    -616.868 + 1111.14 * sg - 630.272 * sg * sg + 135.997 * sg * sg * sg
  );
}

export function platoToSG(plato) {
  return 1 + plato / (258.6 - (plato / 258.2) * 227.1);
}

/** Approximate residual CO2 (vol) in beer at atmospheric pressure. */
export function residualCO2(tempC) {
  return Math.max(0, 1.266 - 0.022 * tempC);
}

/**
 * Given target carbonation and fermentation temperature, return the
 * gravity point delta from FG at which to engage the spunding valve.
 *
 * Math:
 *   volsFromFerm  = targetVols - residual(T_C)
 *   °P needed     = volsFromFerm / 0.5
 *   SG points     = °P × 4   (rounded)
 *
 * @returns { sgPointsFromFG: number, gravityFromFG: number, platoFromFG: number }
 */
export function spundCloseSGFromFG(targetVolumes, fermTempC) {
  const residual = residualCO2(fermTempC);
  const volsFromFerm = Math.max(0, targetVolumes - residual);
  const platoNeeded = volsFromFerm / 0.5;
  const sgPoints = Math.round(platoNeeded * 4);
  return {
    sgPointsFromFG: sgPoints,
    gravityFromFG: sgPoints / 1000,
    platoFromFG: platoNeeded,
    residualVolumes: residual,
  };
}

/**
 * Once the spunding valve is set / closed, the head pressure required
 * to hold `targetVolumes` at the fermentation temperature.
 */
export function spundHoldPressure(tempC, targetVolumes) {
  return carbonationPSI(tempC, targetVolumes);
}
