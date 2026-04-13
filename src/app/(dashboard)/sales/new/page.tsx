"use client"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import Link from "next/link"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { ArrowLeft, Plus, Trash2, Loader2 } from "lucide-react"

interface Client { id: string; name: string; company: string | null }
interface Product { id: string; name: string; sku: string; price: number; stock: number }
interface LineItem { productId: string; quantity: number; name: string; price: number; stock: number }

export default function NewSalePage() {
  const router = useRouter()
  const [clients, setClients] = useState<Client[]>([])
  const [products, setProducts] = useState<Product[]>([])
  const [clientId, setClientId] = useState("")
  const [items, setItems] = useState<LineItem[]>([])
  const [notes, setNotes] = useState("")
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState("")

  useEffect(() => {
    fetch("/api/clients").then(r => r.json()).then(d => setClients(d.clients || []))
    fetch("/api/products").then(r => r.json()).then(d => setProducts(d || []))
  }, [])

  function addItem(productId: string) {
    const product = products.find(p => p.id === productId)
    if (!product || items.find(i => i.productId === productId)) return
    setItems([...items, { productId, quantity: 1, name: product.name, price: Number(product.price), stock: product.stock }])
  }

  function updateQuantity(productId: string, quantity: number) {
    setItems(items.map(i => i.productId === productId ? { ...i, quantity: Math.max(1, Math.min(quantity, i.stock)) } : i))
  }

  function removeItem(productId: string) {
    setItems(items.filter(i => i.productId !== productId))
  }

  const total = items.reduce((sum, i) => sum + i.price * i.quantity, 0)

  async function handleSubmit() {
    if (!clientId || items.length === 0) { setError("Select a client and add at least one item"); return }
    setLoading(true); setError("")

    const res = await fetch("/api/sales", {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ clientId, items: items.map(i => ({ productId: i.productId, quantity: i.quantity })), notes }),
    })

    if (!res.ok) { const err = await res.json(); setError(err.error); setLoading(false); return }
    router.push("/sales"); router.refresh()
  }

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div className="flex items-center gap-3">
        <Link href="/sales"><Button variant="ghost" size="icon"><ArrowLeft className="h-4 w-4" /></Button></Link>
        <h1 className="text-2xl font-bold text-slate-900">New Sale</h1>
      </div>

      {error && <div className="bg-red-50 text-red-600 text-sm p-3 rounded-lg">{error}</div>}

      <Card>
        <CardHeader><CardTitle>Client</CardTitle></CardHeader>
        <CardContent>
          <Select value={clientId} onValueChange={setClientId}>
            <SelectTrigger><SelectValue placeholder="Select a client" /></SelectTrigger>
            <SelectContent>
              {clients.map(c => <SelectItem key={c.id} value={c.id}>{c.name}{c.company ? ` (${c.company})` : ""}</SelectItem>)}
            </SelectContent>
          </Select>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle>Items</CardTitle>
          <Select onValueChange={addItem}>
            <SelectTrigger className="w-56"><SelectValue placeholder="Add product..." /></SelectTrigger>
            <SelectContent>
              {products.filter(p => !items.find(i => i.productId === p.id) && p.stock > 0).map(p => (
                <SelectItem key={p.id} value={p.id}>{p.name} — ${Number(p.price).toFixed(2)} ({p.stock} in stock)</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </CardHeader>
        <CardContent>
          {items.length === 0 ? (
            <p className="text-center text-slate-400 py-8">Add products to this sale</p>
          ) : (
            <div className="space-y-3">
              {items.map(item => (
                <div key={item.productId} className="flex items-center gap-3 p-3 bg-slate-50 rounded-lg">
                  <div className="flex-1">
                    <p className="text-sm font-medium text-slate-900">{item.name}</p>
                    <p className="text-xs text-slate-400">${item.price.toFixed(2)} each · {item.stock} in stock</p>
                  </div>
                  <Input type="number" min={1} max={item.stock} value={item.quantity} onChange={e => updateQuantity(item.productId, parseInt(e.target.value) || 1)} className="w-20 text-center" />
                  <p className="w-24 text-right font-semibold text-sm">${(item.price * item.quantity).toFixed(2)}</p>
                  <Button variant="ghost" size="icon" onClick={() => removeItem(item.productId)} className="text-red-500"><Trash2 className="h-4 w-4" /></Button>
                </div>
              ))}
              <div className="flex justify-end pt-3 border-t">
                <p className="text-lg font-bold">Total: ${total.toFixed(2)}</p>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardContent className="pt-6">
          <Label htmlFor="notes">Notes (optional)</Label>
          <Textarea id="notes" value={notes} onChange={e => setNotes(e.target.value)} placeholder="Additional notes..." rows={2} className="mt-2" />
        </CardContent>
      </Card>

      <div className="flex gap-3">
        <Button onClick={handleSubmit} className="bg-emerald-600 hover:bg-emerald-700" disabled={loading}>
          {loading ? <><Loader2 className="h-4 w-4 mr-2 animate-spin" />Creating...</> : `Create Sale — $${total.toFixed(2)}`}
        </Button>
        <Link href="/sales"><Button variant="outline">Cancel</Button></Link>
      </div>
    </div>
  )
}
