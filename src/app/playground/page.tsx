"use client";
import { LanguageSelector, useDemoLanguage } from "@/components/demo-language";
import Link from "next/link";
import { TimelinePlayground } from "@/components/timeline-playground";

export default function PlaygroundPage() {
  const { t } = useDemoLanguage();
  return <main className="mx-auto min-h-screen max-w-[1600px] px-4 py-8 sm:px-6 lg:px-8">
    <nav className="mb-5 flex flex-wrap items-center justify-between gap-3 text-sm font-semibold">
      <Link href="/">{t("← Atlas histórico")}</Link>
      <div className="flex flex-wrap gap-3 items-center"><LanguageSelector /><a href="https://github.com/isampedro98/chronovis">GitHub</a></div>
    </nav>
    <header className="atlas-hero p-6 sm:p-10">
      <p className="atlas-kicker">CHRONOVIS / PLAYGROUND</p>
      <h1>{t("Construí tu timeline.")}</h1>
      <p className="atlas-intro">{t("Creá tu propia timeline: importá o editá JSON y CSV, ajustá el diseño, visualizá los eventos y descargá el proyecto o su código React.")}</p>
    </header>
    <TimelinePlayground />
  </main>;
}
