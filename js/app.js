// Beer Brewer's Companion - app shell with hash-based routing.
// No build step. ES modules served directly to GitHub Pages.

import { renderHome } from "./ui/home.js";
import { renderStyle } from "./ui/style-detail.js";
import { renderCarbonation } from "./ui/carbonation.js";
import { renderPressure } from "./ui/pressure.js";
import { renderReference } from "./ui/reference.js";

const root = document.getElementById("app");

const routes = [
  { match: /^#\/?$/, render: renderHome, key: "home" },
  { match: /^#\/style\/(.+)$/, render: renderStyle, key: "home" },
  { match: /^#\/carbonation\/?$/, render: renderCarbonation, key: "carbonation" },
  { match: /^#\/pressure\/?$/, render: renderPressure, key: "pressure" },
  { match: /^#\/reference\/?$/, render: renderReference, key: "reference" },
];

function syncNav(activeKey) {
  document.querySelectorAll(".primary-nav a").forEach((a) => {
    a.classList.toggle("active", a.dataset.route === activeKey);
  });
}

function renderError(title, detailText) {
  root.replaceChildren();
  const wrap = document.createElement("div");
  wrap.className = "callout callout-warn";
  const titleEl = document.createElement("div");
  titleEl.className = "callout-title";
  titleEl.textContent = title;
  const detailEl = document.createElement("div");
  detailEl.textContent = detailText;
  wrap.append(titleEl, detailEl);
  root.appendChild(wrap);
}

async function render() {
  const hash = window.location.hash || "#/";
  for (const route of routes) {
    const match = hash.match(route.match);
    if (match) {
      syncNav(route.key);
      try {
        await route.render(root, match);
      } catch (err) {
        console.error(err);
        renderError("Something went wrong", err && err.message ? err.message : String(err));
      }
      window.scrollTo({ top: 0, behavior: "instant" });
      return;
    }
  }
  renderError("Not found", `No route matches ${hash}`);
}

window.addEventListener("hashchange", render);
window.addEventListener("DOMContentLoaded", render);
