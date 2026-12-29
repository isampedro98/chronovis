#!/usr/bin/env node
const { writeFileSync } = require("node:fs");
const { resolve } = require("node:path");
const args = process.argv.slice(2);
if (!args.length || args[0] === "--help" || args[0] === "-h" || (args[0] === "init" && ["--help", "-h"].includes(args[1]))) {
  console.log("Usage: npx chronovis-react-kit init [Component.tsx]\nGenerates a React timeline example (never overwrites an existing file).");
} else if (args[0] === "--version") {
  console.log(require("../package.json").version);
} else if (args[0] === "init" && args.length <= 2 && !args[1]?.startsWith("-")) {
  const target = resolve(args[1] || "ChronovisExample.tsx");
  const example = `"use client";
import { ComparativeTimeline } from "chronovis-react-kit";
import "vis-timeline/styles/vis-timeline-graph2d.css";
import "chronovis-react-kit/styles/base.css";

const groups = [{ id: "science", content: "Science" }, { id: "engineering", content: "Engineering" }];
const categories = [{ id: "research", label: "Research", color: "#215d63", textColor: "#ffffff", track: "science" }];
const periods = [{ id: "era", title: "Example period", rangeStart: "2000-01-01", rangeEnd: "2010-12-31" }];

export default function ChronovisExample() {
  return <ComparativeTimeline groups={groups} categories={categories} periods={periods} showBibliography={false} locale="en-US"
    events={[{ id: "example", title: "Example discovery", group: "science", category: "research",
      type: "point", start: "2005-01-01", summary: "Replace with your own data.", relatedEventIds: [] }]} />;
}
`;
  try { writeFileSync(target, example, { flag: "wx" }); console.log("Created " + target + "\nInstall dependencies: npm install chronovis-react-kit vis-timeline"); }
  catch (error) { console.error(error.message); process.exitCode = 1; }
} else { console.error("Unknown command. Run chronovis-react-kit --help."); process.exitCode = 1; }
