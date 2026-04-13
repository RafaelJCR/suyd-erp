"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { signOut, useSession } from "next-auth/react"
import { LayoutDashboard, Users, ShoppingCart, Package, FileText, LogOut } from "lucide-react"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Separator } from "@/components/ui/separator"
import { useLang } from "@/components/lang-context"
import { LangToggle } from "@/components/lang-toggle"
import { TranslationKey } from "@/lib/i18n"

const navItems: { titleKey: TranslationKey; href: string; icon: typeof LayoutDashboard }[] = [
  { titleKey: "dashboard", href: "/", icon: LayoutDashboard },
  { titleKey: "clients", href: "/clients", icon: Users },
  { titleKey: "sales", href: "/sales", icon: ShoppingCart },
  { titleKey: "inventory", href: "/inventory", icon: Package },
  { titleKey: "reports", href: "/reports", icon: FileText },
]

export function Sidebar() {
  const pathname = usePathname()
  const { data: session } = useSession()
  const { t } = useLang()

  return (
    <aside className="hidden lg:flex flex-col w-64 bg-slate-950 border-r border-slate-800 h-screen sticky top-0">
      <div className="p-6">
        <Link href="/" className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-lg bg-emerald-600 flex items-center justify-center text-white font-bold text-lg">S</div>
          <div>
            <h1 className="text-white font-bold text-lg tracking-tight">SUYD ERP</h1>
            <p className="text-slate-500 text-[10px] uppercase tracking-widest">{t("managementSystem")}</p>
          </div>
        </Link>
      </div>

      <Separator className="bg-slate-800" />

      <nav className="flex-1 p-4 space-y-1">
        {navItems.map((item) => {
          const isActive = pathname === item.href || (item.href !== "/" && pathname.startsWith(item.href))
          return (
            <Link key={item.href} href={item.href}
              className={cn("flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all",
                isActive ? "bg-emerald-600/10 text-emerald-400" : "text-slate-400 hover:text-white hover:bg-slate-800/50"
              )}>
              <item.icon className="h-4.5 w-4.5" />
              {t(item.titleKey)}
            </Link>
          )
        })}
      </nav>

      <div className="p-4 border-t border-slate-800 space-y-3">
        <div className="px-2">
          <LangToggle variant="dark" />
        </div>
        {session?.user && (
          <div className="flex items-center gap-3 px-2">
            <div className="w-8 h-8 rounded-full bg-slate-800 flex items-center justify-center text-emerald-400 text-sm font-semibold">
              {session.user.name?.[0]?.toUpperCase()}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-white truncate">{session.user.name}</p>
              <Badge variant="outline" className="text-[10px] border-slate-700 text-slate-400">{session.user.role}</Badge>
            </div>
          </div>
        )}
        <Button variant="ghost" size="sm" className="w-full justify-start text-slate-400 hover:text-red-400 hover:bg-red-500/10"
          onClick={() => signOut({ callbackUrl: "/login" })}>
          <LogOut className="h-4 w-4 mr-2" />{t("signOut")}
        </Button>
      </div>
    </aside>
  )
}
