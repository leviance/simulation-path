import { parse } from "parse5";

const value = (node, name) => node.attrs?.find((attr) => attr.name === name)?.value;
const hasClass = (node, name) => (value(node, "class") ?? "").split(/\s+/).includes(name);
const controls = new Set(["button", "input", "select", "textarea"]);
const labelText = (node) => node.value ?? (node.childNodes ?? []).map(labelText).join("");

// Suspense sends lazy labs as detached S:* elements. Visit them at their B:*
// placeholders, not at the end of <body>, and omit the superseded fallback.
export function inspectLabPanels(html) {
  const doc = parse(html),
    segments = new Map(),
    replacements = new Map();
  function collect(node) {
    const id = value(node, "id");
    if (id?.startsWith("S:")) segments.set(id, node);
    if (node.tagName === "script") {
      for (const match of labelText(node).matchAll(/\$RC\("(B:[\da-z]+)","(S:[\da-z]+)"\)/gi))
        replacements.set(match[1], match[2]);
      return;
    }
    for (const child of node.childNodes ?? []) collect(child);
  }
  collect(doc);
  const frames = [],
    issues = new Set();
  function walk(node, frame, group, inChoice) {
    if (
      node.tagName === "script" ||
      node.tagName === "template" ||
      value(node, "id")?.startsWith("S:")
    )
      return;
    if (value(node, "data-lab-ui") !== undefined) {
      frame = {
        native: value(node, "data-native-media") !== undefined,
        groups: 0,
        fields: 0,
        scenes: 0,
      };
      frames.push(frame);
    }
    if (frame) {
      if (hasClass(node, "lab-controls")) {
        if (group) issues.add("nested control panels");
        group = node;
        frame.groups++;
        const elements = node.childNodes.filter((c) => c.tagName);
        if (
          node.tagName !== "fieldset" ||
          elements[0]?.tagName !== "legend" ||
          !labelText(elements[0]).trim() ||
          elements.length !== 2 ||
          !hasClass(elements[1], "lab-control-row")
        )
          issues.add("panel does not use LabControls");
      }
      if (controls.has(node.tagName)) {
        frame.fields++;
        if (!group)
          issues.add(
            "ungrouped " +
              node.tagName +
              ": " +
              (value(node, "aria-label") ?? labelText(node).trim().slice(0, 65)),
          );
        if (node.tagName === "button") inChoice = true;
      }
      if (node.tagName === "canvas" && !inChoice) {
        if (group) issues.add("scene inside a control panel");
        if (!frame.groups) issues.add("scene before primary controls");
        frame.scenes++;
      }
      if (
        node.tagName === "video" &&
        frame.native &&
        (value(node, "controls") !== undefined || !frame.groups || group)
      ) {
        issues.add("video without a separate course playback panel");
      }
    }
    const siblings = node.childNodes ?? [];
    for (let i = 0; i < siblings.length; i++) {
      const child = siblings[i],
        segment =
          child.tagName === "template" && segments.get(replacements.get(value(child, "id")));
      if (segment) {
        for (const replacement of segment.childNodes) walk(replacement, frame, group, inChoice);
        // A streamed boundary may itself surround another boundary in its fallback.
        let depth = 0;
        for (++i; i < siblings.length; i++) {
          const c = siblings[i];
          if (c.nodeName !== "#comment") continue;
          if (c.data.startsWith("$")) depth++;
          if (c.data === "/$" && depth-- === 0) break;
        }
      } else walk(child, frame, group, inChoice);
    }
  }
  walk(doc, null, null, false);
  return { frames, issues: [...issues] };
}
