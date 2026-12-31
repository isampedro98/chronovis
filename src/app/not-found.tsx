"use client";
import Link from "next/link";
import { LanguageSelector, useDemoLanguage } from "@/components/demo-language";
export default function NotFound() {
  const { t } = useDemoLanguage();
  return <main className="mx-auto flex min-h-screen max-w-4xl items-center px-6 py-16">
    <section className="rounded-[2rem] border border-line bg-panel/90 p-8 shadow-panel">
      <LanguageSelector /><p className="text-sm font-semibold text-slate-500 mt-4">404</p>
      <h1 className="mt-4 font-serif text-4xl text-slate-950">{t("Página no encontrada")}</h1>
      <p className="mt-4 max-w-2xl text-base leading-8 text-slate-700">{t("La ruta solicitada no existe dentro de esta visualización. Volvé a la página principal para seguir explorando la línea de tiempo.")}</p>
      <Link className="atlas-cta" href="/">{t("Volver al inicio")}</Link>
    </section></main>;
}
