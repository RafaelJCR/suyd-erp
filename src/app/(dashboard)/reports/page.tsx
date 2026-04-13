"use client"

import { useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Download, FileText, Loader2 } from "lucide-react"

export default function ReportsPage() {
  const [tab, setTab] = useState("sales")
  const [from, setFrom] = useState("")
  const [to, setTo] = useState("")
  const [data, setData] = useState<{ data: Record<string, unknown>[]; summary: Record<string, unknown> } | null>(null)
  const [loading, setLoading] = useState(false)

  async function generate() {
    setLoading(true)
    const params = new URLSearchParams({ type: tab })
    if (from) params.set("from", from)
    if (to) params.set("to", to)
    const res = await fetch(`/api/reports?${params}`)
    setData(await res.json())
    setLoading(false)
  }

  async function exportCSV() {
    const params = new URLSearchParams({ type: tab, format: "csv" })
    if (from) params.set("from", from)
    if (to) params.set("to", to)
    const res = await fetch(`/api/reports?${params}`)
    const blob = await res.blob()
    const url = URL.createObjectURL(blob)
    const a = document.createElement("a")
    a.href = url; a.download = `${tab}-report.csv`; a.click()
    URL.revokeObjectURL(url)
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Reports</h1>
        <p className="text-slate-500 text-sm mt-1">Generate and export business reports</p>
      </div>

      <Card>
        <CardContent className="pt-6">
          <Tabs value={tab} onValueChange={setTab}>
            <TabsList>
              <TabsTrigger value="sales">Sales</TabsTrigger>
              <TabsTrigger value="clients">Clients</TabsTrigger>
              <TabsTrigger value="inventory">Inventory</TabsTrigger>
            </TabsList>
          </Tabs>

          <div className="flex flex-wrap items-end gap-4 mt-4">
            <div className="space-y-2">
              <Label>From</Label>
              <Input type="date" value={from} onChange={e => setFrom(e.target.value)} />
            </div>
            <div className="space-y-2">
              <Label>To</Label>
              <Input type="date" value={to} onChange={e => setTo(e.target.value)} />
            </div>
            <Button onClick={generate} className="bg-emerald-600 hover:bg-emerald-700" disabled={loading}>
              {loading ? <Loader2 className="h-4 w-4 mr-2 animate-spin" /> : <FileText className="h-4 w-4 mr-2" />}
              Generate
            </Button>
            {data && (
              <Button variant="outline" onClick={exportCSV}>
                <Download className="h-4 w-4 mr-2" />Export CSV
              </Button>
            )}
          </div>
        </CardContent>
      </Card>

      {data && (
        <>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            {Object.entries(data.summary).map(([key, value]) => (
              <Card key={key}>
                <CardContent className="pt-6">
                  <p className="text-sm text-slate-500 capitalize">{key.replace(/([A-Z])/g, " $1")}</p>
                  <p className="text-2xl font-bold text-slate-900">
                    {typeof value === "number" && key.toLowerCase().includes("revenue") ? `$${value.toLocaleString()}` : String(value)}
                  </p>
                </CardContent>
              </Card>
            ))}
          </div>

          <Card>
            <CardHeader><CardTitle>{tab.charAt(0).toUpperCase() + tab.slice(1)} Report</CardTitle></CardHeader>
            <CardContent className="p-0">
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      {tab === "sales" && <><TableHead>Date</TableHead><TableHead>Client</TableHead><TableHead>Status</TableHead><TableHead>Total</TableHead></>}
                      {tab === "clients" && <><TableHead>Name</TableHead><TableHead>Company</TableHead><TableHead>Email</TableHead><TableHead>Sales</TableHead></>}
                      {tab === "inventory" && <><TableHead>Product</TableHead><TableHead>SKU</TableHead><TableHead>Stock</TableHead><TableHead>Price</TableHead><TableHead>Status</TableHead></>}
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {/* eslint-disable-next-line @typescript-eslint/no-explicit-any */}
                    {data.data.map((row: any, i: number) => (
                      <TableRow key={i}>
                        {tab === "sales" && <>
                          <TableCell>{new Date(row.createdAt).toLocaleDateString()}</TableCell>
                          <TableCell className="font-medium">{row.client?.name}</TableCell>
                          <TableCell><Badge variant="secondary">{row.status}</Badge></TableCell>
                          <TableCell className="font-semibold">${Number(row.total).toFixed(2)}</TableCell>
                        </>}
                        {tab === "clients" && <>
                          <TableCell className="font-medium">{row.name}</TableCell>
                          <TableCell>{row.company || "—"}</TableCell>
                          <TableCell className="text-sm">{row.email || "—"}</TableCell>
                          <TableCell><Badge variant="secondary">{row._count?.sales || 0}</Badge></TableCell>
                        </>}
                        {tab === "inventory" && <>
                          <TableCell className="font-medium">{row.name}</TableCell>
                          <TableCell className="font-mono text-xs">{row.sku}</TableCell>
                          <TableCell>{row.stock}</TableCell>
                          <TableCell>${Number(row.price).toFixed(2)}</TableCell>
                          <TableCell>
                            <Badge className={row.stock === 0 ? "bg-red-100 text-red-700" : row.stock <= row.minStock ? "bg-amber-100 text-amber-700" : "bg-emerald-100 text-emerald-700"}>
                              {row.stock === 0 ? "Out" : row.stock <= row.minStock ? "Low" : "OK"}
                            </Badge>
                          </TableCell>
                        </>}
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            </CardContent>
          </Card>
        </>
      )}
    </div>
  )
}
