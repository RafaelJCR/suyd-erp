import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import { prisma } from "@/lib/prisma"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Users, ShoppingCart, DollarSign, Package } from "lucide-react"

export default async function DashboardPage() {
  const session = await getServerSession(authOptions)

  const [totalClients, totalSales, totalProducts, , recentSales, revenue] = await Promise.all([
    prisma.client.count(),
    prisma.sale.count(),
    prisma.product.count(),
    prisma.product.count({ where: { stock: { lte: prisma.product.fields.minStock } } }).catch(() => 0),
    prisma.sale.findMany({
      take: 5,
      orderBy: { createdAt: "desc" },
      include: { client: true },
    }),
    prisma.sale.aggregate({ _sum: { total: true } }),
  ])

  const stats = [
    { title: "Total Clients", value: totalClients, icon: Users, color: "text-blue-600 bg-blue-50" },
    { title: "Total Sales", value: totalSales, icon: ShoppingCart, color: "text-emerald-600 bg-emerald-50" },
    { title: "Revenue", value: `$${Number(revenue._sum.total || 0).toLocaleString()}`, icon: DollarSign, color: "text-amber-600 bg-amber-50" },
    { title: "Products", value: totalProducts, icon: Package, color: "text-purple-600 bg-purple-50" },
  ]

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Welcome back, {session?.user?.name}</h1>
        <p className="text-slate-500 mt-1">Here&apos;s what&apos;s happening with your business today.</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((stat) => (
          <Card key={stat.title} className="border-slate-200">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-slate-500">{stat.title}</p>
                  <p className="text-3xl font-bold text-slate-900 mt-1">{stat.value}</p>
                </div>
                <div className={`p-3 rounded-xl ${stat.color}`}>
                  <stat.icon className="h-6 w-6" />
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card className="border-slate-200">
          <CardHeader>
            <CardTitle className="text-lg">Recent Sales</CardTitle>
          </CardHeader>
          <CardContent>
            {recentSales.length === 0 ? (
              <p className="text-slate-400 text-sm text-center py-8">No sales yet. Create your first sale!</p>
            ) : (
              <div className="space-y-4">
                {recentSales.map((sale) => (
                  <div key={sale.id} className="flex items-center justify-between py-2">
                    <div>
                      <p className="text-sm font-medium text-slate-900">{sale.client.name}</p>
                      <p className="text-xs text-slate-400">{new Date(sale.createdAt).toLocaleDateString()}</p>
                    </div>
                    <div className="text-right">
                      <p className="text-sm font-semibold text-slate-900">${Number(sale.total).toFixed(2)}</p>
                      <span className={`text-[10px] uppercase font-medium px-2 py-0.5 rounded-full ${
                        sale.status === "DELIVERED" ? "bg-emerald-50 text-emerald-600" :
                        sale.status === "PENDING" ? "bg-amber-50 text-amber-600" :
                        sale.status === "CANCELLED" ? "bg-red-50 text-red-600" :
                        "bg-blue-50 text-blue-600"
                      }`}>
                        {sale.status}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        <Card className="border-slate-200">
          <CardHeader>
            <CardTitle className="text-lg">Quick Actions</CardTitle>
          </CardHeader>
          <CardContent className="grid grid-cols-2 gap-3">
            <a href="/clients/new" className="flex items-center gap-3 p-4 rounded-xl bg-slate-50 hover:bg-slate-100 transition-colors">
              <Users className="h-5 w-5 text-blue-600" />
              <span className="text-sm font-medium text-slate-700">New Client</span>
            </a>
            <a href="/sales/new" className="flex items-center gap-3 p-4 rounded-xl bg-slate-50 hover:bg-slate-100 transition-colors">
              <ShoppingCart className="h-5 w-5 text-emerald-600" />
              <span className="text-sm font-medium text-slate-700">New Sale</span>
            </a>
            <a href="/inventory/new" className="flex items-center gap-3 p-4 rounded-xl bg-slate-50 hover:bg-slate-100 transition-colors">
              <Package className="h-5 w-5 text-purple-600" />
              <span className="text-sm font-medium text-slate-700">Add Product</span>
            </a>
            <a href="/reports" className="flex items-center gap-3 p-4 rounded-xl bg-slate-50 hover:bg-slate-100 transition-colors">
              <DollarSign className="h-5 w-5 text-amber-600" />
              <span className="text-sm font-medium text-slate-700">Reports</span>
            </a>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
