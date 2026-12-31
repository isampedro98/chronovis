import type { Metadata } from "next";
import { DemoLanguageProvider } from "@/components/demo-language";

import "vis-timeline/styles/vis-timeline-graph2d.css";
import "chronovis-react-kit/styles/base.css";
import "@/app/globals.css";

export const metadata: Metadata = {
  title: "Chronovis — Interactive comparative timelines",
  description:
    "Open-source React timeline toolkit, interactive historical atlas and JSON/CSV playground."
};

export default function RootLayout({
  children
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body><DemoLanguageProvider>{children}</DemoLanguageProvider></body>
    </html>
  );
}
