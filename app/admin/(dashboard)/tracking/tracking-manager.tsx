'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Search, Plus, ExternalLink, Loader2, Trash2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { createClient } from '@/lib/supabase/client'

interface TrackingItem {
  id: string
  order_id: string
  courier: string
  tracking_code: string
  created_at: string
  order: {
    order_number: string
    status: string
    customer: { name: string; phone: string } | null
  } | null
}

interface OrderItem {
  id: string
  order_number: string
  status: string
  customer: { name: string; phone: string } | null
}

interface Props {
  trackingList: TrackingItem[]
  orderList: OrderItem[]
}

export function TrackingManager({ trackingList: initial, orderList }: Props) {
  const router = useRouter()
  const [trackingList, setTrackingList] = useState(initial)
  const [search, setSearch] = useState('')
  const [showForm, setShowForm] = useState(false)
  const [selectedCourier, setSelectedCourier] = useState('steadfast')
  const [selectedOrderId, setSelectedOrderId] = useState('')
  const [trackingCode, setTrackingCode] = useState('')
  const [saving, setSaving] = useState(false)
  const [deleting, setDeleting] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [copied, setCopied] = useState<string | null>(null)

  const filtered = trackingList.filter((t) =>
    t.tracking_code.toLowerCase().includes(search.toLowerCase()) ||
    t.order?.order_number.toLowerCase().includes(search.toLowerCase()) ||
    (t.order?.customer?.name || '').toLowerCase().includes(search.toLowerCase())
  )

  const handleAdd = async () => {
    if (!selectedOrderId || !trackingCode.trim()) {
      setError('Please select an order and enter a tracking code')
      return
    }
    setSaving(true)
    setError(null)
    const supabase = createClient()
    const { data, error: err } = await supabase
      .from('order_tracking')
      .insert({ order_id: selectedOrderId, courier: selectedCourier, tracking_code: trackingCode.trim() })
      .select('*, order:orders(order_number, status, customer:customers(name, phone))')
      .single()
    if (err) { setError(err.message); setSaving(false); return }
    await supabase.from('orders').update({ status: 'shipped', updated_at: new Date().toISOString() }).eq('id', selectedOrderId)
    setTrackingList((prev) => [data, ...prev])
    setShowForm(false)
    setTrackingCode('')
    setSelectedOrderId('')
    setSaving(false)
    router.refresh()
  }

  const handleDelete = async (id: string) => {
    if (!confirm('Delete this tracking entry?')) return
    setDeleting(id)
    const supabase = createClient()
    await supabase.from('order_tracking').delete().eq('id', id)
    setTrackingList((prev) => prev.filter((t) => t.id !== id))
    setDeleting(null)
  }

  const handleCopyAndOpen = async (trackingCode: string, courier: string, id: string) => {
    await navigator.clipboard.writeText(trackingCode)
    setCopied(id)
    setTimeout(() => setCopied(null), 2000)
    const url = courier === 'steadfast' ? 'https://steadfast.com.bd/tracking' : 'https://pathao.com/courier/'
    window.open(url, '_blank')
  }

  const getCourierUrl = (id: string) =>
    id === 'steadfast' ? 'https://steadfast.com.bd/tracking' : 'https://pathao.com/courier/'

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-4 mb-8">
        <h1 className="font-serif text-2xl lg:text-3xl font-bold text-foreground">Order Tracking</h1>
        <div className="flex items-center gap-3">
          <a href="https://steadfast.com.bd/tracking" target="_blank" rel="noopener noreferrer"
            className="flex items-center gap-2 px-3 py-2 rounded-lg border border-green-300 bg-green-50 hover:opacity-80 transition-opacity">
            <div className="w-6 h-6 rounded bg-green-600 flex items-center justify-center">
              <span className="text-white text-xs font-bold">SF</span>
            </div>
            <span className="font-semibold text-sm text-green-700">Steadfast</span>
            <ExternalLink className="h-3.5 w-3.5 text-gray-400" />
          </a>
          <a href="https://pathao.com/courier/" target="_blank" rel="noopener noreferrer"
            className="flex items-center gap-2 px-3 py-2 rounded-lg border border-red-300 bg-red-50 hover:opacity-80 transition-opacity">
            <div className="w-6 h-6 rounded bg-red-500 flex items-center justify-center">
              <span className="text-white text-xs font-bold">P</span>
            </div>
            <span className="font-semibold text-sm text-red-600">Pathao</span>
            <ExternalLink className="h-3.5 w-3.5 text-gray-400" />
          </a>
          <Button onClick={() => setShowForm(!showForm)} className="gap-2">
            <Plus className="h-4 w-4" />Add Tracking
          </Button>
        </div>
      </div>

      {showForm && (
        <div className="bg-card border border-border rounded-lg p-6 mb-6 space-y-4">
          <h2 className="font-semibold text-foreground">Add Tracking Code</h2>
          <div>
            <Label>Courier</Label>
            <div className="flex gap-3 mt-1.5">
              <button type="button" onClick={() => setSelectedCourier('steadfast')}
                className={`flex items-center gap-2 px-4 py-3 rounded-lg border-2 transition-all ${selectedCourier === 'steadfast' ? 'border-green-600 bg-green-50' : 'border-border'}`}>
                <div className="w-6 h-6 rounded bg-green-600 flex items-center justify-center">
                  <span className="text-white text-xs font-bold">SF</span>
                </div>
                <span className="font-semibold text-sm text-green-700">Steadfast</span>
              </button>
              <button type="button" onClick={() => setSelectedCourier('pathao')}
                className={`flex items-center gap-2 px-4 py-3 rounded-lg border-2 transition-all ${selectedCourier === 'pathao' ? 'border-red-500 bg-red-50' : 'border-border'}`}>
                <div className="w-6 h-6 rounded bg-red-500 flex items-center justify-center">
                  <span className="text-white text-xs font-bold">P</span>
                </div>
                <span className="font-semibold text-sm text-red-600">Pathao</span>
              </button>
            </div>
          </div>
          <div>
            <Label>Order</Label>
            <select value={selectedOrderId} onChange={(e) => setSelectedOrderId(e.target.value)}
              className="mt-1.5 w-full h-10 px-3 rounded-md border border-input bg-background text-foreground">
              <option value="">Select order...</option>
              {orderList.map((order) => (
                <option key={order.id} value={order.id}>
                  {order.order_number} — {order.customer?.name} ({order.customer?.phone})
                </option>
              ))}
            </select>
          </div>
          <div>
            <Label>Tracking Code</Label>
            <Input value={trackingCode} onChange={(e) => setTrackingCode(e.target.value)}
              placeholder="Enter tracking code..." className="mt-1.5" />
          </div>
          {error && <p className="text-sm text-destructive bg-destructive/10 p-3 rounded-lg">{error}</p>}
          <div className="flex gap-3">
            <Button onClick={handleAdd} disabled={saving} className="gap-2">
              {saving ? <><Loader2 className="h-4 w-4 animate-spin" />Saving...</> : 'Save Tracking'}
            </Button>
            <Button variant="outline" onClick={() => { setShowForm(false); setError(null) }}>Cancel</Button>
          </div>
        </div>
      )}

      <div className="relative mb-6">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
        <Input value={search} onChange={(e) => setSearch(e.target.value)}
          placeholder="Search by tracking code, order number or customer name..." className="pl-10" />
      </div>

      <div className="bg-card border border-border rounded-lg overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-border bg-secondary">
                <th className="text-left py-3 px-6 text-sm font-medium text-muted-foreground">Order</th>
                <th className="text-left py-3 px-6 text-sm font-medium text-muted-foreground">Customer</th>
                <th className="text-left py-3 px-6 text-sm font-medium text-muted-foreground">Courier</th>
                <th className="text-left py-3 px-6 text-sm font-medium text-muted-foreground">Tracking Code</th>
                <th className="text-left py-3 px-6 text-sm font-medium text-muted-foreground">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((item) => (
                <tr key={item.id} className="border-b border-border last:border-0 hover:bg-secondary/50">
                  <td className="py-4 px-6">
                    <p className="font-medium text-foreground">{item.order?.order_number}</p>
                    <span className="text-xs px-2 py-0.5 rounded-full bg-secondary text-muted-foreground">
                      {item.order?.status}
                    </span>
                  </td>
                  <td className="py-4 px-6">
                    <p className="text-foreground">{item.order?.customer?.name}</p>
                    <p className="text-sm text-muted-foreground">{item.order?.customer?.phone}</p>
                  </td>
                  <td className="py-4 px-6">
                    {item.courier === 'steadfast' ? (
                      <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full border border-green-300 bg-green-50">
                        <div className="w-4 h-4 rounded bg-green-600 flex items-center justify-center">
                          <span className="text-white text-[9px] font-bold">SF</span>
                        </div>
                        <span className="text-xs font-medium text-green-700">Steadfast</span>
                      </div>
                    ) : (
                      <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full border border-red-300 bg-red-50">
                        <div className="w-4 h-4 rounded bg-red-500 flex items-center justify-center">
                          <span className="text-white text-[9px] font-bold">P</span>
                        </div>
                        <span className="text-xs font-medium text-red-600">Pathao</span>
                      </div>
                    )}
                  </td>
                  <td className="py-4 px-6">
                    <div className="flex items-center gap-2">
                      <code className="bg-secondary px-2 py-1 rounded text-sm font-mono">{item.tracking_code}</code>
                      <button
                        onClick={() => handleCopyAndOpen(item.tracking_code, item.courier, item.id)}
                        title="Copy tracking code & open courier website"
                        className="text-muted-foreground hover:text-foreground transition-colors"
                      >
                        {copied === item.id ? (
                          <span className="text-xs text-green-600 font-medium">Copied!</span>
                        ) : (
                          <ExternalLink className="h-4 w-4" />
                        )}
                      </button>
                    </div>
                  </td>
                  <td className="py-4 px-6">
                    <button onClick={() => handleDelete(item.id)} disabled={deleting === item.id}
                      className="text-muted-foreground hover:text-destructive transition-colors">
                      {deleting === item.id ? <Loader2 className="h-4 w-4 animate-spin" /> : <Trash2 className="h-4 w-4" />}
                    </button>
                  </td>
                </tr>
              ))}
              {filtered.length === 0 && (
                <tr>
                  <td colSpan={5} className="py-12 text-center text-muted-foreground">
                    {search ? 'No results found' : 'No tracking entries yet'}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}