"use client"

import { useEffect, useState } from "react"
import { useParams } from "next/navigation"
import Link from "next/link"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { ArrowLeft } from "lucide-react"

interface SaleDetail {
  id: string; status: string; total: number; notes: string | null; createdAt: string
  client: { name: string; email: string | null; company: string | null }
  user: { name: string }
  items: { id: string; quantity: number; unitPrice: number; subtotal: number; product: { name: string; sku: string } }[]
}

const statusColors: Record<string, string> = {
  PENDING: "bg-amber-100 text-amber-700", CONFIRMED: "bg-blue-100 text-blue-700",
  SHIPPED: "bg-purple-100 text-purple-700", DELIVERED: "bg-emerald-100 text-emerald-700",
  CANCELLED: "bg-red-100 text-red-700",
}

export default function SaleDetailPage() {
  const { id } = useParams()
  const [sale, setSale] = useState<SaleDetail | null>(null)

  useEffect(() => { fetch(`/api/sales/${id}`).then(r => r.json()).then(setSale) }, [id])

  if (!sale) return <div className="flex items-center justify-center h-64 text-slate-400">Loading...</div>

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div className="flex items-center gap-3">
        <Link href="/sales"><Button variant="ghost" size="icon"><ArrowLeft className="h-4 w-4" /></Button></Link>
        <h1 className="text-2xl font-bold text-slate-900">Sale Detail</h1>
        <Badge className={statusColors[sale.status]}>{sale.status}</Badge>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <Card><CardContent className="pt-6"><p className="text-sm text-slate-500">Client</p><p className="font-semibold">{sale.client.name}</p><p className="text-xs text-slate-400">{sale.client.company}</p></CardContent></Card>
        <Card><CardContent className="pt-6"><p className="text-sm text-slate-500">Total</p><p className="text-2xl font-bold text-emerald-600">${Number(sale.total).toFixed(2)}</p></CardContent></Card>
        <Card><CardContent className="pt-6"><p className="text-sm text-slate-500">Date</p><p className="font-semibold">{new Date(sale.createdAt).toLocaleDateString()}</p><p className="text-xs text-slate-400">by {sale.user.name}</p></CardContent></Card>
      </div>

      <Card>
        <CardHeader><CardTitle>Items</CardTitle></CardHeader>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Product</TableHead>
                <TableHead>SKU</TableHead>
                <TableHead>Qty</TableHead>
                <TableHead>Unit Price</TableHead>
                <TableHead>Subtotal</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {sale.items.map(item => (
                <TableRow key={item.id}>
                  <TableCell className="font-medium">{item.product.name}</TableCell>
                  <TableCell className="font-mono text-xs text-slate-500">{item.product.sku}</TableCell>
                  <TableCell>{item.quantity}</TableCell>
                  <TableCell>${Number(item.unitPrice).toFixed(2)}</TableCell>
                  <TableCell className="font-semibold">${Number(item.subtotal).toFixed(2)}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      {sale.notes && <Card><CardContent className="pt-6"><p className="text-sm text-slate-500 mb-1">Notes</p><p className="text-sm">{sale.notes}</p></CardContent></Card>}
    </div>
  )
}
