import React from "react";
import { createRoot } from "react-dom/client";
import { ComparativeTimeline } from "chronovis-react-kit";
import "vis-timeline/styles/vis-timeline-graph2d.css";
import "chronovis-react-kit/styles/base.css";

const params = new URLSearchParams(location.search);
const n = Number(params.get("n") || 100);
const view = params.get("view") === "list" ? "list" : "timeline";
const ids = ["research", "engineering", "culture"];
const groups = ids.map(id => ({ id, content: id }));
const categories = ids.map((id,i) => ({ id, track:id, label:id, color:["#215d63","#7654aa","#b45309"][i], textColor:"#ffffff" }));
const periods = [{ id:"sample",title:"Synthetic period",rangeStart:"1970-01-01",rangeEnd:"2021-01-01" }];
const events = Array.from({length:n},(_,i) => {
  const year = 1970 + i % 50;
  const start = `${year}-${String(1+i%12).padStart(2,"0")}-01`;
  return {id:`e-${String(i).padStart(5,"0")}`,title:`event-${String(i).padStart(5,"0")}`,group:ids[i%3],category:ids[i%3],
    type:i%4?"point":"range",start,...(i%4?{}:{end:`${year+1}-01-01`}),summary:"Synthetic benchmark milestone",
    relatedEventIds:[`e-${String((i+1)%n).padStart(5,"0")}`,`e-${String((i+13)%n).padStart(5,"0")}`]};
});
window.__chronovisMountStart = performance.now();
createRoot(document.getElementById("root")).render(<ComparativeTimeline events={events} categories={categories} groups={groups} periods={periods} locale="en-US" defaultView={view} showBibliography={false} />);
