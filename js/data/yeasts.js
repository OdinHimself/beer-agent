// Yeast strain database.
// Sources: Fermentis, Lallemand, Wyeast, White Labs, Omega product pages.
// See js/data/sources.js for full URL list.

export const yeasts = {
  "us-05": {
    id: "us-05",
    name: "SafAle US-05",
    vendor: "Fermentis",
    type: "ale",
    tempC: [12, 25],
    idealTempC: [18, 20],
    attenuation: [78, 82],
    pressureTolerant: true,
    diastaticus: false,
    notes:
      "Clean, neutral American ale. Workhorse for IPA, pale ale, stout. Tolerates 10-12 PSI well.",
    sourceUrl: "https://fermentis.com/en/product/safale-us-05/",
  },
  "s-04": {
    id: "s-04",
    name: "SafAle S-04",
    vendor: "Fermentis",
    type: "ale",
    tempC: [15, 20],
    idealTempC: [17, 19],
    attenuation: [72, 82],
    pressureTolerant: true,
    diastaticus: false,
    notes:
      "English ale character: light fruit esters, high flocculation. Bitter, brown, mild.",
    sourceUrl: "https://fermentis.com/en/product/safale-s-04/",
  },
  "w-34-70": {
    id: "w-34-70",
    name: "SafLager W-34/70",
    vendor: "Fermentis",
    type: "lager",
    tempC: [9, 22],
    idealTempC: [12, 15],
    attenuation: [80, 84],
    pressureTolerant: true,
    diastaticus: false,
    notes:
      "Most-used lager strain on Earth. Excellent under pressure at warm temps (proven 18-22 °C @ 12-15 PSI).",
    sourceUrl: "https://fermentis.com/en/product/saflager-w-34-70/",
  },
  "diamond-lager": {
    id: "diamond-lager",
    name: "LalBrew Diamond Lager",
    vendor: "Lallemand",
    type: "lager",
    tempC: [10, 22],
    idealTempC: [10, 15],
    attenuation: [77, 83],
    pressureTolerant: true,
    diastaticus: false,
    notes:
      "Clean German-style lager. Works traditional cold or under pressure warm.",
    sourceUrl:
      "https://www.lallemandbrewing.com/en/united-states/products/lalbrew-diamond-lager-yeast/",
  },
  "novalager": {
    id: "novalager",
    name: "LalBrew NovaLager",
    vendor: "Lallemand",
    type: "lager",
    tempC: [10, 22],
    idealTempC: [15, 22],
    attenuation: [80, 86],
    pressureTolerant: true,
    diastaticus: false,
    notes:
      "Hybrid bred specifically for warm pressure fermentation. Clean profile up to 22 °C with no pressure required.",
    sourceUrl:
      "https://www.lallemandbrewing.com/en/united-states/products/lalbrew-novalager/",
  },
  "verdant-ipa": {
    id: "verdant-ipa",
    name: "LalBrew Verdant IPA",
    vendor: "Lallemand",
    type: "ale",
    tempC: [18, 23],
    idealTempC: [19, 21],
    attenuation: [72, 82],
    pressureTolerant: false,
    diastaticus: false,
    notes:
      "Hazy IPA workhorse. Tropical/stone-fruit esters. Pressure suppresses character — avoid >5 PSI.",
    sourceUrl:
      "https://www.lallemandbrewing.com/en/united-states/products/lalbrew-verdant-ipa/",
  },
  "lutra-kveik": {
    id: "lutra-kveik",
    name: "Omega Lutra Kveik",
    vendor: "Omega Yeast",
    type: "kveik",
    tempC: [22, 38],
    idealTempC: [30, 35],
    attenuation: [75, 82],
    pressureTolerant: true,
    diastaticus: false,
    notes:
      "Clean kveik — can stand in for lager yeast at room temp. Pressure-tolerant.",
    sourceUrl: "https://omegayeast.com/yeast/kveiks/lutra-kveik",
  },
  "voss-kveik": {
    id: "voss-kveik",
    name: "Voss Kveik",
    vendor: "Omega / Lallemand Voss",
    type: "kveik",
    tempC: [22, 40],
    idealTempC: [30, 38],
    attenuation: [78, 85],
    pressureTolerant: true,
    diastaticus: false,
    notes:
      "Citrus-orange esters at warm temps. Ferments in days. Pressure-tolerant.",
    sourceUrl:
      "https://www.lallemandbrewing.com/en/united-states/products/lalbrew-voss/",
  },
  "wlp300-hefe": {
    id: "wlp300-hefe",
    name: "WLP300 Hefeweizen Ale",
    vendor: "White Labs",
    type: "ale-hefe",
    tempC: [17, 22],
    idealTempC: [19, 21],
    attenuation: [72, 76],
    pressureTolerant: false,
    diastaticus: false,
    notes:
      "Classic banana/clove balance. NEVER ferment under pressure — kills the ester profile.",
    sourceUrl: "https://www.whitelabs.com/yeast-bank/wlp300",
  },
  "wyeast-3068": {
    id: "wyeast-3068",
    name: "Wyeast 3068 Weihenstephan Weizen",
    vendor: "Wyeast",
    type: "ale-hefe",
    tempC: [17, 22],
    idealTempC: [18, 20],
    attenuation: [73, 77],
    pressureTolerant: false,
    diastaticus: false,
    notes:
      "Pro-grade Hefe strain. Banana-forward warm, clove-forward cool. No pressure.",
    sourceUrl: "https://wyeastlab.com/product/weihenstephan-weizen/",
  },
  "wlp530-abbey": {
    id: "wlp530-abbey",
    name: "WLP530 Abbey Ale",
    vendor: "White Labs",
    type: "ale-belgian",
    tempC: [19, 26],
    idealTempC: [20, 24],
    attenuation: [75, 80],
    pressureTolerant: false,
    diastaticus: false,
    notes:
      "Tripel / Dubbel workhorse (Westmalle). Free-rise; pressure suppresses needed esters.",
    sourceUrl: "https://www.whitelabs.com/yeast-bank/wlp530",
  },
  "wyeast-3711-saison": {
    id: "wyeast-3711-saison",
    name: "Wyeast 3711 French Saison",
    vendor: "Wyeast",
    type: "ale-belgian",
    tempC: [18, 32],
    idealTempC: [22, 28],
    attenuation: [77, 95],
    pressureTolerant: false,
    diastaticus: true,
    notes:
      "STA1+ diastaticus — will super-attenuate. DO NOT bottle-condition with priming sugar after dry hop: hop creep + diastaticus = bottle bombs.",
    sourceUrl: "https://wyeastlab.com/product/french-saison/",
  },
  "wyeast-1318": {
    id: "wyeast-1318",
    name: "Wyeast 1318 London Ale III",
    vendor: "Wyeast",
    type: "ale",
    tempC: [18, 22],
    idealTempC: [19, 21],
    attenuation: [71, 75],
    pressureTolerant: false,
    diastaticus: false,
    notes:
      "Hazy IPA / NEIPA favorite. Soft, fruity, low attenuation leaves body. Dry hop biotransformation responsive.",
    sourceUrl: "https://wyeastlab.com/product/london-ale-iii/",
  },
  "bry-97": {
    id: "bry-97",
    name: "LalBrew BRY-97 West Coast Ale",
    vendor: "Lallemand",
    type: "ale",
    tempC: [15, 22],
    idealTempC: [17, 20],
    attenuation: [80, 84],
    pressureTolerant: true,
    diastaticus: false,
    notes:
      "Very clean, attenuative. Dry, crisp IPA / pale ale character. Pressure tolerant.",
    sourceUrl:
      "https://www.lallemandbrewing.com/en/united-states/products/lalbrew-bry-97/",
  },
  "notty": {
    id: "notty",
    name: "LalBrew Nottingham",
    vendor: "Lallemand",
    type: "ale",
    tempC: [10, 22],
    idealTempC: [17, 19],
    attenuation: [77, 83],
    pressureTolerant: true,
    diastaticus: false,
    notes:
      "Versatile, neutral English-leaning ale yeast. Tolerates cool temps; common for browns, porters, ambers.",
    sourceUrl:
      "https://www.lallemandbrewing.com/en/united-states/products/lalbrew-nottingham/",
  },
  "m15-empire": {
    id: "m15-empire",
    name: "Mangrove Jack's M15 Empire Ale",
    vendor: "Mangrove Jack's",
    type: "ale",
    tempC: [18, 22],
    idealTempC: [18, 20],
    attenuation: [70, 75],
    pressureTolerant: false,
    diastaticus: false,
    notes:
      "English-style ale yeast: rich dark-fruit esters, high flocculation, leaves body (low-med attenuation). Pressure tolerance undocumented — pressure will likely mute the fruity ester character it's prized for, so keep PSI low if you want those esters.",
    sourceUrl: "https://mangrovejacks.com/products/m15-empire-ale-yeast-10-g",
  },
  "wyeast-2565-kolsch": {
    id: "wyeast-2565-kolsch",
    name: "Wyeast 2565 Kölsch",
    vendor: "Wyeast",
    type: "ale-hybrid",
    tempC: [13, 18],
    idealTempC: [15, 17],
    attenuation: [73, 77],
    pressureTolerant: false,
    diastaticus: false,
    notes:
      "Low-temp ale yeast. Requires cold conditioning. Lager-like crispness with subtle fruit.",
    sourceUrl: "https://wyeastlab.com/product/klsch/",
  },
};

export const yeastList = Object.values(yeasts);

export function getYeast(id) {
  return yeasts[id];
}
