import type { ComparativeTimelineProps } from "chronovis-react-kit";

type Example = Pick<ComparativeTimelineProps, "events" | "categories" | "groups" | "periods">;

const groups = [{ id: "build", content: "Development", order: 1 }, { id: "launch", content: "Delivery", order: 2 }];
const categories = [
  { id: "work", label: "Implementation", track: "build", color: "#215d63", textColor: "#ffffff" },
  { id: "release", label: "Milestone", track: "launch", color: "#a35d23", textColor: "#ffffff" }
];
export const software: Example = {
  groups, categories,
  periods: [{ id: "year", title: "Product roadmap", rangeStart: "2026-01-01", rangeEnd: "2026-12-31" }],
  events: [
    { id: "prototype", title: "Prototype", type: "range", group: "build", category: "work", start: "2026-01-15", end: "2026-04-30", summary: "Explore the design and validate assumptions.", relatedEventIds: ["beta"] },
    { id: "beta", title: "Beta release", type: "point", group: "launch", category: "release", start: "2026-05-15", summary: "Invite the first testers.", relatedEventIds: ["prototype"] },
    { id: "refine", title: "Quality and feedback", type: "range", group: "build", category: "work", start: "2026-05-15", end: "2026-09-30", summary: "Improve reliability using feedback.", relatedEventIds: ["beta", "stable"] },
    { id: "stable", title: "Stable release", type: "point", group: "launch", category: "release", start: "2026-10-15", summary: "Publish the first stable version.", relatedEventIds: ["refine"] }
  ]
};
export const research: Example = {
  groups: [{ id: "study", content: "Research", order: 1 }, { id: "output", content: "Outputs", order: 2 }],
  categories: [
    { id: "analysis", label: "Research activity", track: "study", color: "#315c73", textColor: "#ffffff" },
    { id: "paper", label: "Deliverable", track: "output", color: "#8254a3", textColor: "#ffffff" }
  ],
  periods: [{ id: "study-year", title: "Research project", rangeStart: "2026-01-01", rangeEnd: "2026-12-31" }],
  events: [
    { id: "literature", title: "Literature review", type: "range", group: "study", category: "analysis", start: "2026-01-01", end: "2026-03-31", summary: "Map prior research.", relatedEventIds: ["protocol"] },
    { id: "protocol", title: "Protocol ready", type: "point", group: "output", category: "paper", start: "2026-04-15", summary: "Finalize the study plan.", relatedEventIds: ["literature"] },
    { id: "experiment", title: "Experiment and analysis", type: "range", group: "study", category: "analysis", start: "2026-04-20", end: "2026-09-30", summary: "Collect and interpret observations.", relatedEventIds: ["protocol", "manuscript"] },
    { id: "manuscript", title: "Manuscript draft", type: "point", group: "output", category: "paper", start: "2026-11-01", summary: "Prepare results for review.", relatedEventIds: ["experiment"] }
  ]
};
