"use client"

import { useLang } from "./lang-context"

export function LangToggle({ variant = "light" }: { variant?: "light" | "dark" }) {
  const { lang, setLang } = useLang()

  const base = variant === "dark"
    ? "bg-slate-800/60 border-slate-700/50"
    : "bg-slate-100 border-slate-200"

  const activeClass = variant === "dark"
    ? "bg-slate-100 text-slate-900"
    : "bg-slate-900 text-white"

  const inactiveClass = variant === "dark"
    ? "text-slate-400 hover:text-slate-200"
    : "text-slate-500 hover:text-slate-700"

  return (
    <div className={`flex items-center rounded overflow-hidden border ${base}`}>
      <button
        onClick={() => setLang("en")}
        className={`px-2.5 py-1 text-[11px] font-medium transition-colors ${lang === "en" ? activeClass : inactiveClass}`}
      >
        EN
      </button>
      <button
        onClick={() => setLang("es")}
        className={`px-2.5 py-1 text-[11px] font-medium transition-colors ${lang === "es" ? activeClass : inactiveClass}`}
      >
        ES
      </button>
    </div>
  )
}
