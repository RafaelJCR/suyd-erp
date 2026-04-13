"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import Link from "next/link"
import { Card, CardContent } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Button } from "@/components/ui/button"
import { ArrowLeft, Loader2 } from "lucide-react"

export default function NewProductPage() {
  const router = useRouter()
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState("")

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setLoading(true); setError("")
    const form = new FormData(e.currentTarget)
    const data = Object.fromEntries(form)

    const res = await fetch("/api/products", {
      method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(data),
    })
    if (!res.ok) { const err = await res.json(); setError(err.error); setLoading(false); return }
    router.push("/inventory"); router.refresh()
  }

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div className="flex items-center gap-3">
        <Link href="/inventory"><Button variant="ghost" size="icon"><ArrowLeft className="h-4 w-4" /></Button></Link>
        <h1 className="text-2xl font-bold text-slate-900">Add Product</h1>
      </div>
      <Card>
        <CardContent className="pt-6">
          <form onSubmit={handleSubmit} className="space-y-4">
            {error && <div className="bg-red-50 text-red-600 text-sm p-3 rounded-lg">{error}</div>}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-2"><Label htmlFor="name">Name *</Label><Input id="name" name="name" required placeholder="Product name" /></div>
              <div className="space-y-2"><Label htmlFor="sku">SKU *</Label><Input id="sku" name="sku" required placeholder="PRD-001" /></div>
              <div className="space-y-2"><Label htmlFor="price">Price *</Label><Input id="price" name="price" type="number" step="0.01" required placeholder="0.00" /></div>
              <div className="space-y-2"><Label htmlFor="category">Category</Label><Input id="category" name="category" placeholder="e.g. Development" /></div>
              <div className="space-y-2"><Label htmlFor="stock">Initial Stock</Label><Input id="stock" name="stock" type="number" defaultValue="0" /></div>
              <div className="space-y-2"><Label htmlFor="minStock">Min Stock Alert</Label><Input id="minStock" name="minStock" type="number" defaultValue="5" /></div>
            </div>
            <div className="space-y-2"><Label htmlFor="description">Description</Label><Textarea id="description" name="description" placeholder="Product description..." rows={3} /></div>
            <div className="flex gap-3 pt-2">
              <Button type="submit" className="bg-emerald-600 hover:bg-emerald-700" disabled={loading}>
                {loading ? <><Loader2 className="h-4 w-4 mr-2 animate-spin" />Creating...</> : "Add Product"}
              </Button>
              <Link href="/inventory"><Button variant="outline">Cancel</Button></Link>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  )
}
