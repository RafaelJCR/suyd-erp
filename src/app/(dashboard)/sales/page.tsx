"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import { Card, CardContent, CardHeader } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Plus, Eye } from "lucide-react"

interface Sale {
  id: string; status: string; total: number; createdAt: string; notes: string | null
  client: { name: string; company: string | null }
  user: { name: string }
  _count: { items: number }
}

const statusColors: Record<string, string> = {
  PENDING: "bg-amber-100 text-amber-700", CONFIRMED: "bg-blue-100 text-blue-700",
  SHIPPED: "bg-purple-100 text-purple-700", DELIVERED: "bg-emerald-100 text-emerald-700",
  CANCELLED: "bg-red-100 text-red-700",
}

export default function SalesPage() {
  const [sales, setSales] = useState<Sale[]>([])
  const [statusFilter, setStatusFilter] = useState("all")
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const params = statusFilter !== "all" ? `?status=${statusFilter}` : ""
    fetch(`/api/sales${params}`)
      .then(r => r.json())
      .then(d => { setSales(d.sales || []); setLoading(false) })
  }, [statusFilter])

  async function updateStatus(id: string, status: string) {
    await fetch(`/api/sales/${id}`, {
      method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ status }),
    })
    setSales(prev => prev.map(s => s.id === id ? { ...s, status } : s))
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Sales</h1>
          <p className="text-slate-500 text-sm mt-1">{sales.length} total sales</p>
        </div>
        <Link href="/sales/new">
          <Button className="bg-emerald-600 hover:bg-emerald-700"><Plus className="h-4 w-4 mr-2" />New Sale</Button>
        </Link>
      </div>

      <Card>
        <CardHeader className="pb-3">
          <Select value={statusFilter} onValueChange={setStatusFilter}>
            <SelectTrigger className="w-48"><SelectValue placeholder="Filter by status" /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Statuses</SelectItem>
              <SelectItem value="PENDING">Pending</SelectItem>
              <SelectItem value="CONFIRMED">Confirmed</SelectItem>
              <SelectItem value="SHIPPED">Shipped</SelectItem>
              <SelectItem value="DELIVERED">Delivered</SelectItem>
              <SelectItem value="CANCELLED">Cancelled</SelectItem>
            </SelectContent>
          </Select>
        </CardHeader>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Client</TableHead>
                <TableHead className="hidden sm:table-cell">Items</TableHead>
                <TableHead>Total</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="hidden md:table-cell">Date</TableHead>
                <TableHead>Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {loading ? (
                <TableRow><TableCell colSpan={6} className="text-center py-8 text-slate-400">Loading...</TableCell></TableRow>
              ) : sales.length === 0 ? (
                <TableRow><TableCell colSpan={6} className="text-center py-8 text-slate-400">No sales found</TableCell></TableRow>
              ) : sales.map(sale => (
                <TableRow key={sale.id}>
                  <TableCell>
                    <div className="font-medium text-slate-900">{sale.client.name}</div>
                    <div className="text-xs text-slate-400">{sale.client.company}</div>
                  </TableCell>
                  <TableCell className="hidden sm:table-cell">{sale._count.items} items</TableCell>
                  <TableCell className="font-semibold">${Number(sale.total).toFixed(2)}</TableCell>
                  <TableCell>
                    <Select value={sale.status} onValueChange={(v) => updateStatus(sale.id, v)}>
                      <SelectTrigger className="h-8 w-32 border-0 p-0">
                        <Badge className={`${statusColors[sale.status]} hover:opacity-80`}>{sale.status}</Badge>
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="PENDING">Pending</SelectItem>
                        <SelectItem value="CONFIRMED">Confirmed</SelectItem>
                        <SelectItem value="SHIPPED">Shipped</SelectItem>
                        <SelectItem value="DELIVERED">Delivered</SelectItem>
                        <SelectItem value="CANCELLED">Cancelled</SelectItem>
                      </SelectContent>
                    </Select>
                  </TableCell>
                  <TableCell className="hidden md:table-cell text-sm text-slate-500">{new Date(sale.createdAt).toLocaleDateString()}</TableCell>
                  <TableCell>
                    <Link href={`/sales/${sale.id}`}>
                      <Button variant="ghost" size="icon"><Eye className="h-4 w-4" /></Button>
                    </Link>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  )
}
