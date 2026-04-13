"use client"

import { useSession, signOut } from "next-auth/react"
import { usePathname } from "next/navigation"
import Link from "next/link"
import { Menu, LogOut, LayoutDashboard, Users, ShoppingCart, Package, FileText } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet"
import { Badge } from "@/components/ui/badge"
import { Separator } from "@/components/ui/separator"
import { cn } from "@/lib/utils"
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

export function Topbar() {
  const { data: session } = useSession()
  const pathname = usePathname()
  const { t } = useLang()

  const currentPage = navItems.find(
    (item) => pathname === item.href || (item.href !== "/" && pathname.startsWith(item.href))
  )

  return (
    <header className="sticky top-0 z-40 bg-white/80 backdrop-blur-xl border-b border-slate-200">
      <div className="flex items-center justify-between h-16 px-4 lg:px-8">
        <div className="flex items-center gap-3">
          <Sheet>
            <SheetTrigger asChild>
              <Button variant="ghost" size="icon" className="lg:hidden"><Menu className="h-5 w-5" /></Button>
            </SheetTrigger>
            <SheetContent side="left" className="w-64 bg-slate-950 border-slate-800 p-0">
              <div className="p-6">
                <div className="flex items-center gap-2.5">
                  <div className="w-9 h-9 rounded-lg bg-emerald-600 flex items-center justify-center text-white font-bold text-lg">S</div>
                  <h1 className="text-white font-bold text-lg">SUYD ERP</h1>
                </div>
              </div>
              <Separator className="bg-slate-800" />
              <nav className="p-4 space-y-1">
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
              <div className="p-4"><LangToggle variant="dark" /></div>
            </SheetContent>
          </Sheet>
          <h2 className="text-lg font-semibold text-slate-900">{currentPage ? t(currentPage.titleKey) : t("dashboard")}</h2>
        </div>
        <div className="flex items-center gap-3">
          <div className="hidden sm:block"><LangToggle /></div>
          {session?.user && (
            <>
              <div className="hidden sm:flex items-center gap-2">
                <span className="text-sm text-slate-600">{session.user.name}</span>
                <Badge variant="secondary" className="text-[10px]">{session.user.role}</Badge>
              </div>
              <Button variant="ghost" size="icon" onClick={() => signOut({ callbackUrl: "/login" })} className="text-slate-400 hover:text-red-500">
                <LogOut className="h-4 w-4" />
              </Button>
            </>
          )}
        </div>
      </div>
    </header>
  )
}
