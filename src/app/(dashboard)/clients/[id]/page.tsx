"use client"

import { useEffect, useState } from "react"
import { useParams } from "next/navigation"
import Link from "next/link"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { ArrowLeft, Mail, Phone, Building2, MapPin, Calendar, MessageSquare, PhoneCall, Video, StickyNote, Plus, Loader2 } from "lucide-react"

interface Interaction { id: string; type: string; description: string; date: string; user: { name: string } }
interface ClientData {
  id: string; name: string; email: string | null; phone: string | null
  company: string | null; address: string | null; notes: string | null; createdAt: string
  user: { name: string }; interactions: Interaction[]; sales: { id: string; total: number; status: string; createdAt: string }[]
}

const typeIcons: Record<string, React.ReactNode> = {
  CALL: <PhoneCall className="h-4 w-4" />, EMAIL: <Mail className="h-4 w-4" />,
  MEETING: <Video className="h-4 w-4" />, NOTE: <StickyNote className="h-4 w-4" />,
}
const typeColors: Record<string, string> = {
  CALL: "bg-blue-50 text-blue-600", EMAIL: "bg-purple-50 text-purple-600",
  MEETING: "bg-amber-50 text-amber-600", NOTE: "bg-slate-100 text-slate-600",
}

export default function ClientDetailPage() {
  const { id } = useParams()
  const [client, setClient] = useState<ClientData | null>(null)
  const [showForm, setShowForm] = useState(false)
  const [interType, setInterType] = useState("NOTE")
  const [interDesc, setInterDesc] = useState("")
  const [saving, setSaving] = useState(false)

  useEffect(() => { fetch(`/api/clients/${id}`).then(r => r.json()).then(setClient) }, [id])

  async function addInteraction() {
    if (!interDesc.trim()) return
    setSaving(true)
    const res = await fetch("/api/interactions", {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ clientId: id, type: interType, description: interDesc }),
    })
    const data = await res.json()
    if (client) setClient({ ...client, interactions: [data, ...client.interactions] })
    setInterDesc(""); setShowForm(false); setSaving(false)
  }

  if (!client) return <div className="flex items-center justify-center h-64 text-slate-400">Loading...</div>

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <Link href="/clients"><Button variant="ghost" size="icon"><ArrowLeft className="h-4 w-4" /></Button></Link>
        <h1 className="text-2xl font-bold text-slate-900">{client.name}</h1>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <Card className="lg:col-span-1">
          <CardHeader><CardTitle className="text-lg">Client Info</CardTitle></CardHeader>
          <CardContent className="space-y-4">
            {client.company && <div className="flex items-center gap-2 text-sm"><Building2 className="h-4 w-4 text-slate-400" /><span>{client.company}</span></div>}
            {client.email && <div className="flex items-center gap-2 text-sm"><Mail className="h-4 w-4 text-slate-400" /><span>{client.email}</span></div>}
            {client.phone && <div className="flex items-center gap-2 text-sm"><Phone className="h-4 w-4 text-slate-400" /><span>{client.phone}</span></div>}
            {client.address && <div className="flex items-center gap-2 text-sm"><MapPin className="h-4 w-4 text-slate-400" /><span>{client.address}</span></div>}
            <div className="flex items-center gap-2 text-sm"><Calendar className="h-4 w-4 text-slate-400" /><span>Added {new Date(client.createdAt).toLocaleDateString()}</span></div>
            {client.notes && <div className="pt-2 border-t"><p className="text-sm text-slate-500">{client.notes}</p></div>}
            <div className="flex gap-2 pt-2">
              <Badge variant="secondary">{client.sales.length} sales</Badge>
              <Badge variant="secondary">{client.interactions.length} interactions</Badge>
            </div>
          </CardContent>
        </Card>

        <Card className="lg:col-span-2">
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle className="text-lg">Interactions</CardTitle>
            <Button size="sm" onClick={() => setShowForm(!showForm)} className="bg-emerald-600 hover:bg-emerald-700">
              <Plus className="h-4 w-4 mr-1" />Add
            </Button>
          </CardHeader>
          <CardContent>
            {showForm && (
              <div className="mb-6 p-4 bg-slate-50 rounded-lg space-y-3">
                <Select value={interType} onValueChange={setInterType}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="CALL">Call</SelectItem>
                    <SelectItem value="EMAIL">Email</SelectItem>
                    <SelectItem value="MEETING">Meeting</SelectItem>
                    <SelectItem value="NOTE">Note</SelectItem>
                  </SelectContent>
                </Select>
                <Textarea value={interDesc} onChange={e => setInterDesc(e.target.value)} placeholder="Describe the interaction..." rows={3} />
                <div className="flex gap-2">
                  <Button size="sm" onClick={addInteraction} disabled={saving} className="bg-emerald-600 hover:bg-emerald-700">
                    {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : "Save"}
                  </Button>
                  <Button size="sm" variant="outline" onClick={() => setShowForm(false)}>Cancel</Button>
                </div>
              </div>
            )}

            {client.interactions.length === 0 ? (
              <p className="text-center text-slate-400 py-8">No interactions yet</p>
            ) : (
              <div className="space-y-4">
                {client.interactions.map(inter => (
                  <div key={inter.id} className="flex gap-3">
                    <div className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 ${typeColors[inter.type]}`}>
                      {typeIcons[inter.type]}
                    </div>
                    <div className="flex-1">
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-medium text-slate-900">{inter.type}</span>
                        <span className="text-xs text-slate-400">{new Date(inter.date).toLocaleDateString()} by {inter.user.name}</span>
                      </div>
                      <p className="text-sm text-slate-600 mt-0.5">{inter.description}</p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
