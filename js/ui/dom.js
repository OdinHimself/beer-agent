// Tiny DOM helpers. Builds nodes safely (no innerHTML for user data).

/**
 * el("div.foo#bar", { onclick: fn, "data-x": 1 }, [child1, child2 | "text"])
 * - tag with class/id suffixes: "div.card.large#main"
 * - attrs: regular attributes, plus `style` (string or object) and on* listeners.
 * - children: array of Nodes / strings / falsy (skipped).
 */
export function el(spec, attrs, children) {
  const { tag, id, classes } = parseSpec(spec);
  const node = document.createElement(tag);
  if (id) node.id = id;
  if (classes.length) node.className = classes.join(" ");

  if (attrs) {
    for (const [key, val] of Object.entries(attrs)) {
      if (val == null || val === false) continue;
      if (key.startsWith("on") && typeof val === "function") {
        node.addEventListener(key.slice(2).toLowerCase(), val);
      } else if (key === "style" && typeof val === "object") {
        Object.assign(node.style, val);
      } else if (key === "class" || key === "className") {
        if (val) node.className += (node.className ? " " : "") + val;
      } else if (key === "html") {
        node.innerHTML = val;
      } else if (key in node && typeof node[key] !== "function") {
        node[key] = val;
      } else {
        node.setAttribute(key, val);
      }
    }
  }

  if (children) {
    appendAll(node, children);
  }
  return node;
}

function parseSpec(spec) {
  let tag = "div";
  let id = "";
  const classes = [];
  const tagMatch = spec.match(/^([a-zA-Z][a-zA-Z0-9]*)/);
  if (tagMatch) tag = tagMatch[1];
  const idMatch = spec.match(/#([\w-]+)/);
  if (idMatch) id = idMatch[1];
  const classRe = /\.([\w-]+)/g;
  let cm;
  while ((cm = classRe.exec(spec)) !== null) classes.push(cm[1]);
  return { tag, id, classes };
}

export function appendAll(parent, children) {
  for (const child of children) {
    if (child == null || child === false) continue;
    if (Array.isArray(child)) appendAll(parent, child);
    else if (child instanceof Node) parent.appendChild(child);
    else parent.appendChild(document.createTextNode(String(child)));
  }
}

export function clear(node) {
  while (node.firstChild) node.removeChild(node.firstChild);
}

export function specRow(key, val) {
  return el("div.spec-row", null, [
    el("div.spec-key", null, [key]),
    el("div.spec-val", null, Array.isArray(val) ? val : [val]),
  ]);
}

export function sourceLink(label, url) {
  return el(
    "a",
    { href: url, target: "_blank", rel: "noopener noreferrer" },
    [label]
  );
}

/** Numbers formatted for display (drops trailing zeros). */
export function fmt(n, digits = 1) {
  if (!Number.isFinite(n)) return "—";
  return n.toFixed(digits).replace(/\.?0+$/, "");
}
