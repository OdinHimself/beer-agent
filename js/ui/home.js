import { styles, categories, stylesByCategory } from "../data/styles.js";
import { el, clear, fmt } from "./dom.js";

export function renderHome(root) {
  clear(root);

  root.appendChild(
    el("section", null, [
      el("h1", null, ["Pick a beer style"]),
      el("p.muted", null, [
        "Choose what you brewed (or what you're planning) — you'll get a full post-brew schedule: fermentation temps, dry hop timing, cold crash, force-carb pressure, and conditioning.",
      ]),
      el("div.field-row", null, [
        el("div", null, [
          el("label", { for: "style-search" }, ["Search"]),
          el("input", {
            type: "text",
            id: "style-search",
            placeholder: "e.g. NEIPA, Pilsner, Saison…",
            oninput: onSearch,
          }),
        ]),
        el("div", null, [
          el("label", { for: "style-category" }, ["Category"]),
          buildCategorySelect(),
        ]),
      ]),
      el("div.grid.grid-styles#style-grid", null, renderCards(styles)),
    ])
  );
}

function buildCategorySelect() {
  const select = el("select", { id: "style-category", onchange: onCategoryChange }, [
    el("option", { value: "all" }, ["All categories"]),
  ]);
  for (const [key, cat] of Object.entries(categories)) {
    select.appendChild(el("option", { value: key }, [cat.label]));
  }
  return select;
}

function renderCards(list) {
  if (!list.length) {
    return [el("p.muted", null, ["No styles match — try a different search."])];
  }
  return list.map(styleCard);
}

function styleCard(style) {
  const cat = categories[style.category];
  const swatch = cat?.swatch ?? "swatch-pale";
  const og = `OG ${fmt(style.og[0], 3)}–${fmt(style.og[1], 3)}`;
  const abv = `${fmt(style.abv[0], 1)}–${fmt(style.abv[1], 1)} % ABV`;
  const pressure =
    style.pressureFermentation?.recommended
      ? el("span.tag.tag-pressure", null, ["Pressure-friendly"])
      : null;
  return el(
    "button.style-card",
    {
      type: "button",
      onclick: () => {
        window.location.hash = `#/style/${style.id}`;
      },
    },
    [
      el(`div.swatch.${swatch}`),
      el("span.category", null, [cat?.label ?? style.category]),
      el("span.name", null, [style.name]),
      el("span.meta", null, [og, abv, pressure]),
    ]
  );
}

function applyFilters() {
  const searchEl = document.getElementById("style-search");
  const catEl = document.getElementById("style-category");
  const grid = document.getElementById("style-grid");
  if (!grid) return;
  const q = (searchEl?.value || "").trim().toLowerCase();
  const cat = catEl?.value || "all";

  const filtered = styles.filter((s) => {
    if (cat !== "all" && s.category !== cat) return false;
    if (!q) return true;
    return (
      s.name.toLowerCase().includes(q) ||
      s.bjcp.toLowerCase().includes(q) ||
      (s.summary || "").toLowerCase().includes(q)
    );
  });
  clear(grid);
  for (const c of renderCards(filtered)) grid.appendChild(c);
}

function onSearch() {
  applyFilters();
}
function onCategoryChange() {
  applyFilters();
}
