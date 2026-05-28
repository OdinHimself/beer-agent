// Force carbonation math.
//
// We use the Henry's-law-based formula from Brain Lube / "Gas Laws of
// Beer" (brainlubeonline.com), which is the ASBC-derived solubility
// curve in closed form:
//
//   k(T_F) = 0.01821 + 0.090115 * exp(-(T_F - 32) / 43.11)
//   PSI(T_F, V) = (V + 0.003342) / k(T_F) - 14.695
//
// where V is desired CO2 volumes, T_F is beer temperature in °F, and
// 14.695 PSI is barometric pressure at sea level. Cross-checked against
// the standard Kegerators / Brewer's Friend chart — agrees within ~1 PSI
// across 0-15 °C and 1.5-3.5 vol CO2.
//
// Source: https://brainlubeonline.com/GasLawsBeer.html

export const C_TO_F = (c) => (c * 9) / 5 + 32;
export const F_TO_C = (f) => ((f - 32) * 5) / 9;
export const PSI_TO_BAR = (psi) => psi * 0.0689476;
export const BAR_TO_PSI = (bar) => bar / 0.0689476;

const BARO_PSI = 14.695;

function henryK(tempF) {
  return 0.01821 + 0.090115 * Math.exp(-(tempF - 32) / 43.11);
}

/**
 * Returns head-space PSI required to achieve the target CO2 volumes
 * at the given beer temperature. Henry's-law form (brainlubeonline).
 *
 * @param {number} tempC - Beer temperature in Celsius
 * @param {number} volumesCO2 - Target dissolved CO2 (volumes, vol/vol)
 * @returns {number} PSI (gauge pressure)
 */
export function carbonationPSI(tempC, volumesCO2) {
  const k = henryK(C_TO_F(tempC));
  return (volumesCO2 + 0.003342) / k - BARO_PSI;
}

/**
 * Inverse: given temperature and applied PSI, return the volumes of CO2
 * the beer will equilibrate to. Solved numerically via bisection so we
 * don't need to invert the polynomial algebraically.
 */
export function carbonationVolumes(tempC, psi) {
  let lo = 0.5;
  let hi = 5.0;
  for (let i = 0; i < 60; i++) {
    const mid = (lo + hi) / 2;
    const p = carbonationPSI(tempC, mid);
    if (p < psi) lo = mid;
    else hi = mid;
  }
  return (lo + hi) / 2;
}

/**
 * Estimate days to reach equilibrium with "set and forget" method.
 * Empirical: cold beer at serving pressure usually hits target in 7-14 days.
 * Pure rule-of-thumb numbers, not a physics model.
 *
 * @param {"set-and-forget"|"burst"|"shake"} method
 */
export function timeToCarbonate(method) {
  switch (method) {
    case "set-and-forget":
      return { min: 7, max: 14, label: "Set and forget at serving pressure" };
    case "burst":
      return {
        min: 1,
        max: 2,
        label: "Burst at 30 PSI, then reduce to serving pressure",
      };
    case "shake":
      return {
        min: 0.02, // ~30 minutes
        max: 0.04, // ~1 hour
        label: "Rock/shake the keg at 30 PSI",
      };
    default:
      return { min: 0, max: 0, label: "Unknown method" };
  }
}

/**
 * Reference chart values for the carbonation tables UI.
 * Returns a grid of PSI values at temperature × CO2 volume crosses.
 */
export function carbonationChart({
  tempsC = [0, 2, 4, 6, 8, 10, 12, 14, 16],
  volumes = [1.8, 2.0, 2.2, 2.4, 2.6, 2.8, 3.0],
} = {}) {
  return {
    tempsC,
    volumes,
    rows: tempsC.map((t) => ({
      tempC: t,
      tempF: C_TO_F(t),
      psi: volumes.map((v) => carbonationPSI(t, v)),
    })),
  };
}
