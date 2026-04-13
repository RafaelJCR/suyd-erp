"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import { Card, CardContent, CardHeader } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Plus, Search, Trash2, AlertTriangle, PackageCheck, PackageX } from "lucide-react"
import { useSession } from "next-auth/react"

interface Product {
  id: string; name: string; sku: string; description: string | null
  price: number; stock: number; minStock: number; category: string | null
}

function StockBadge({ stock, minStock }: { stock: number; minStock: number }) {
  if (stock === 0) return <Badge className="bg-red-100 text-red-700 hover:bg-red-100"><PackageX className="h-3 w-3 mr-1" />Out</Badge>
  if (stock <= minStock) return <Badge className="bg-amber-100 text-amber-700 hover:bg-amber-100"><AlertTriangle className="h-3 w-3 mr-1" />Low</Badge>
  return <Badge className="bg-emerald-100 text-emerald-700 hover:bg-emerald-100"><PackageCheck className="h-3 w-3 mr-1" />OK</Badge>
}

export default function InventoryPage() {
  const { data: session } = useSession()
  const [products, setProducts] = useState<Product[]>([])
  const [search, setSearch] = useState("")
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const timeout = setTimeout(() => {
      fetch(`/api/products?search=${search}`)
        .then(r => r.json())
        .then(d => { setProducts(d || []); setLoading(false) })
    }, 300)
    return () => clearTimeout(timeout)
  }, [search])

  async function updateStock(id: string, delta: number) {
    const product = products.find(p => p.id === id)
    if (!product) return
    const newStock = Math.max(0, product.stock + delta)
    await fetch(`/api/products/${id}`, {
      method: "PUT", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ stock: newStock }),
    })
    setProducts(prev => prev.map(p => p.id === id ? { ...p, stock: newStock } : p))
  }

  async function handleDelete(id: string) {
    if (!confirm("Delete this product?")) return
    await fetch(`/api/products/${id}`, { method: "DELETE" })
    setProducts(prev => prev.filter(p => p.id !== id))
  }

  const lowStockCount = products.filter(p => p.stock <= p.minStock).length

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Inventory</h1>
          <p className="text-slate-500 text-sm mt-1">{products.length} products{lowStockCount > 0 && <span className="text-amber-600"> · {lowStockCount} low stock</span>}</p>
        </div>
        <Link href="/inventory/new">
          <Button className="bg-emerald-600 hover:bg-emerald-700"><Plus className="h-4 w-4 mr-2" />Add Product</Button>
        </Link>
      </div>

      <Card>
        <CardHeader className="pb-3">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
            <Input placeholder="Search products..." value={search} onChange={e => setSearch(e.target.value)} className="pl-10" />
          </div>
        </CardHeader>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Product</TableHead>
                <TableHead className="hidden md:table-cell">SKU</TableHead>
                <TableHead className="hidden sm:table-cell">Category</TableHead>
                <TableHead>Price</TableHead>
                <TableHead>Stock</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {loading ? (
                <TableRow><TableCell colSpan={7} className="text-center py-8 text-slate-400">Loading...</TableCell></TableRow>
              ) : products.length === 0 ? (
                <TableRow><TableCell colSpan={7} className="text-center py-8 text-slate-400">No products found</TableCell></TableRow>
              ) : products.map(product => (
                <TableRow key={product.id}>
                  <TableCell>
                    <div className="font-medium text-slate-900">{product.name}</div>
                    <div className="text-xs text-slate-400 md:hidden">{product.sku}</div>
                  </TableCell>
                  <TableCell className="hidden md:table-cell font-mono text-xs text-slate-500">{product.sku}</TableCell>
                  <TableCell className="hidden sm:table-cell"><Badge variant="outline">{product.category || "—"}</Badge></TableCell>
                  <TableCell className="font-semibold">${Number(product.price).toFixed(2)}</TableCell>
                  <TableCell>
                    <div className="flex items-center gap-1">
                      <Button variant="outline" size="icon" className="h-7 w-7" onClick={() => updateStock(product.id, -1)} disabled={product.stock === 0}>-</Button>
                      <span className="w-10 text-center font-mono text-sm">{product.stock}</span>
                      <Button variant="outline" size="icon" className="h-7 w-7" onClick={() => updateStock(product.id, 1)}>+</Button>
                    </div>
                  </TableCell>
                  <TableCell><StockBadge stock={product.stock} minStock={product.minStock} /></TableCell>
                  <TableCell>
                    {session?.user?.role === "ADMIN" && (
                      <Button variant="ghost" size="icon" onClick={() => handleDelete(product.id)} className="text-red-500 hover:text-red-600">
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    )}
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
