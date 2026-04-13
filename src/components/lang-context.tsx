"use client"

import { createContext, useContext, useState, useCallback } from "react"
import { translations, Lang, TranslationKey } from "@/lib/i18n"

interface LangContextType {
  lang: Lang
  setLang: (lang: Lang) => void
  t: (key: TranslationKey) => string
}

const LangContext = createContext<LangContextType>({
  lang: "en",
  setLang: () => {},
  t: (key) => key,
})

export function LangProvider({ children }: { children: React.ReactNode }) {
  const [lang, setLang] = useState<Lang>("en")

  const t = useCallback((key: TranslationKey) => {
    return translations[lang][key] || translations.en[key] || key
  }, [lang])

  return (
    <LangContext.Provider value={{ lang, setLang, t }}>
      {children}
    </LangContext.Provider>
  )
}

export function useLang() {
  return useContext(LangContext)
}
