import { Metadata } from 'next'
import Link from 'next/link'
import { Eye, ExternalLink } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { createClient } from '@/lib/supabase/server'

export const metadata: Metadata = {
  title: 'Orders | Grand Ayats Admin',
}

async function getOrders() {
  const supabase = await createClient()
  const { data } = await supabase
    .from('orders')
    .select('*, customer:customers(name, phone, city)')
    .order('created_at', { ascending: false })
  return data || []
}

export default async function AdminOrdersPage() {
  const orders = await getOrders()

  const formatPrice = (price: number) =>
    new Intl.NumberFormat('en-BD', { style: 'currency', currency: 'BDT', minimumFractionDigits: 0 }).format(price)

  const formatDate = (date: string) =>
    new Date(date).toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })

  const getStatusColor = (status: string) => {
    const colors: Record<string, string> = {
      pending: 'bg-yellow-100 text-yellow-800',
      confirmed: 'bg-blue-100 text-blue-800',
      processing: 'bg-purple-100 text-purple-800',
      shipped: 'bg-indigo-100 text-indigo-800',
      delivered: 'bg-green-100 text-green-800',
      cancelled: 'bg-red-100 text-red-800',
    }
    return colors[status] || 'bg-gray-100 text-gray-800'
  }

  const SteadfastBtn = () => (
    <a href="https://steadfast.com.bd/tracking" target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 px-3 py-2 rounded-lg border border-green-300 bg-green-50 hover:opacity-80 transition-opacity">
      <div className="w-6 h-6 rounded bg-green-600 flex items-center justify-center">
        <span className="text-white text-xs font-bold">SF</span>
      </div>
      <span className="font-semibold text-sm text-green-700">Steadfast</span>
      <ExternalLink className="h-3.5 w-3.5 text-gray-400" />
    </a>
  )

  const PathaoBtn = () => (
    <a href="https://pathao.com/courier/" target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 px-3 py-2 rounded-lg border border-red-300 bg-red-50 hover:opacity-80 transition-opacity">
      <div className="w-6 h-6 rounded bg-red-500 flex items-center justify-center">
        <span className="text-white text-xs font-bold">P</span>
      </div>
      <span className="font-semibold text-sm text-red-600">Pathao</span>
      <ExternalLink className="h-3.5 w-3.5 text-gray-400" />
    </a>
  )

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-4 mb-8">
        <h1 className="font-serif text-2xl lg:text-3xl font-bold text-foreground">Orders</h1>
        <div className="flex items-center gap-3">
          <SteadfastBtn />
          <PathaoBtn />
          <Link href="/admin/tracking">
            <Button variant="outline">+ Add Tracking</Button>
          </Link>
        </div>
      </div>

      <div className="bg-card border border-border rounded-lg overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-border bg-secondary">
                <th className="text-left py-3 px-6 text-sm font-medium text-muted-foreground">Order</th>
                <th className="text-left py-3 px-6 text-sm font-medium text-muted-foreground">Customer</th>
                <th className="text-left py-3 px-6 text-sm font-medium text-muted-foreground">Status</th>
                <th className="text-left py-3 px-6 text-sm font-medium text-muted-foreground">Payment</th>
                <th className="text-left py-3 px-6 text-sm font-medium text-muted-foreground">Total</th>
                <th className="text-left py-3 px-6 text-sm font-medium text-muted-foreground">Date</th>
                <th className="text-left py-3 px-6 text-sm font-medium text-muted-foreground">Actions</th>
              </tr>
            </thead>
            <tbody>
              {orders.map((order: {
                id: string
                order_number: string
                status: string
                payment_method: string
                total: number
                created_at: string
                customer: { name: string; phone: string; city: string } | null
              }) => (
                <tr key={order.id} className="border-b border-border last:border-0 hover:bg-secondary/50">
                  <td className="py-4 px-6">
                    <span className="font-medium text-foreground">{order.order_number}</span>
                  </td>
                  <td className="py-4 px-6">
                    <p className="text-foreground">{order.customer?.name}</p>
                    <p className="text-sm text-muted-foreground">{order.customer?.phone}</p>
                    <p className="text-sm text-muted-foreground">{order.customer?.city}</p>
                  </td>
                  <td className="py-4 px-6">
                    <span className={`inline-flex px-2.5 py-0.5 rounded-full text-xs font-medium capitalize ${getStatusColor(order.status)}`}>
                      {order.status}
                    </span>
                  </td>
                  <td className="py-4 px-6">
                    <span className="text-sm text-muted-foreground uppercase">{order.payment_method}</span>
                  </td>
                  <td className="py-4 px-6 font-medium text-foreground">{formatPrice(order.total)}</td>
                  <td className="py-4 px-6 text-muted-foreground text-sm">{formatDate(order.created_at)}</td>
                  <td className="py-4 px-6">
                    <Link href={`/admin/orders/${order.id}`}>
                      <Button variant="ghost" size="sm">
                        <Eye className="h-4 w-4 mr-1" />View
                      </Button>
                    </Link>
                  </td>
                </tr>
              ))}
              {orders.length === 0 && (
                <tr>
                  <td colSpan={7} className="py-12 text-center text-muted-foreground">No orders yet</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}