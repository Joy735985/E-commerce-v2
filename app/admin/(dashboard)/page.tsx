import { Metadata } from 'next'
import Link from 'next/link'
import { Package, ShoppingCart, Users, TrendingUp, ArrowRight } from 'lucide-react'
import { createClient } from '@/lib/supabase/server'

export const metadata: Metadata = {
  title: 'Dashboard | Grand Ayats Admin',
}

async function getStats() {
  const supabase = await createClient()

  const [
    { count: totalOrders },
    { count: pendingOrders },
    { count: totalProducts },
    { count: totalCustomers },
    { data: recentOrders },
  ] = await Promise.all([
    supabase.from('orders').select('*', { count: 'exact', head: true }),
    supabase.from('orders').select('*', { count: 'exact', head: true }).eq('status', 'pending'),
    supabase.from('products').select('*', { count: 'exact', head: true }),
    supabase.from('customers').select('*', { count: 'exact', head: true }),
    supabase
      .from('orders')
      .select(`*, customer:customers(name, phone)`)
      .order('created_at', { ascending: false })
      .limit(5),
  ])

  // Calculate revenue
  const { data: allOrders } = await supabase
    .from('orders')
    .select('total')
    .in('status', ['confirmed', 'processing', 'shipped', 'delivered'])

  const totalRevenue = allOrders?.reduce((sum, order) => sum + Number(order.total), 0) || 0

  return {
    totalOrders: totalOrders || 0,
    pendingOrders: pendingOrders || 0,
    totalProducts: totalProducts || 0,
    totalCustomers: totalCustomers || 0,
    totalRevenue,
    recentOrders: recentOrders || [],
  }
}

export default async function AdminDashboardPage() {
  const stats = await getStats()

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('en-BD', {
      style: 'currency',
      currency: 'BDT',
      minimumFractionDigits: 0,
    }).format(price)
  }

  const formatDate = (date: string) => {
    return new Date(date).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    })
  }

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

  return (
    <div>
      <h1 className="font-serif text-2xl lg:text-3xl font-bold text-foreground mb-8">
        Dashboard
      </h1>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 lg:gap-6 mb-8">
        <div className="bg-card border border-border rounded-lg p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-muted-foreground">Total Revenue</p>
              <p className="text-2xl font-bold text-foreground mt-1">
                {formatPrice(stats.totalRevenue)}
              </p>
            </div>
            <div className="h-12 w-12 rounded-full bg-accent/20 flex items-center justify-center">
              <TrendingUp className="h-6 w-6 text-accent" />
            </div>
          </div>
        </div>

        <div className="bg-card border border-border rounded-lg p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-muted-foreground">Total Orders</p>
              <p className="text-2xl font-bold text-foreground mt-1">
                {stats.totalOrders}
              </p>
              {stats.pendingOrders > 0 && (
                <p className="text-xs text-accent mt-1">
                  {stats.pendingOrders} pending
                </p>
              )}
            </div>
            <div className="h-12 w-12 rounded-full bg-accent/20 flex items-center justify-center">
              <ShoppingCart className="h-6 w-6 text-accent" />
            </div>
          </div>
        </div>

        <div className="bg-card border border-border rounded-lg p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-muted-foreground">Products</p>
              <p className="text-2xl font-bold text-foreground mt-1">
                {stats.totalProducts}
              </p>
            </div>
            <div className="h-12 w-12 rounded-full bg-accent/20 flex items-center justify-center">
              <Package className="h-6 w-6 text-accent" />
            </div>
          </div>
        </div>

        <div className="bg-card border border-border rounded-lg p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-muted-foreground">Customers</p>
              <p className="text-2xl font-bold text-foreground mt-1">
                {stats.totalCustomers}
              </p>
            </div>
            <div className="h-12 w-12 rounded-full bg-accent/20 flex items-center justify-center">
              <Users className="h-6 w-6 text-accent" />
            </div>
          </div>
        </div>
      </div>

      {/* Recent Orders */}
      <div className="bg-card border border-border rounded-lg">
        <div className="flex items-center justify-between p-6 border-b border-border">
          <h2 className="font-semibold text-foreground">Recent Orders</h2>
          <Link
            href="/admin/orders"
            className="text-sm text-accent hover:underline inline-flex items-center gap-1"
          >
            View All
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-border">
                <th className="text-left py-3 px-6 text-sm font-medium text-muted-foreground">
                  Order
                </th>
                <th className="text-left py-3 px-6 text-sm font-medium text-muted-foreground">
                  Customer
                </th>
                <th className="text-left py-3 px-6 text-sm font-medium text-muted-foreground">
                  Status
                </th>
                <th className="text-left py-3 px-6 text-sm font-medium text-muted-foreground">
                  Total
                </th>
                <th className="text-left py-3 px-6 text-sm font-medium text-muted-foreground">
                  Date
                </th>
              </tr>
            </thead>
            <tbody>
              {stats.recentOrders.map((order: {
                id: string
                order_number: string
                status: string
                total: number
                created_at: string
                customer: { name: string; phone: string } | null
              }) => (
                <tr key={order.id} className="border-b border-border last:border-0">
                  <td className="py-4 px-6">
                    <Link
                      href={`/admin/orders/${order.id}`}
                      className="font-medium text-foreground hover:text-accent"
                    >
                      {order.order_number}
                    </Link>
                  </td>
                  <td className="py-4 px-6">
                    <div>
                      <p className="text-foreground">{order.customer?.name}</p>
                      <p className="text-sm text-muted-foreground">
                        {order.customer?.phone}
                      </p>
                    </div>
                  </td>
                  <td className="py-4 px-6">
                    <span
                      className={`inline-flex px-2.5 py-0.5 rounded-full text-xs font-medium capitalize ${getStatusColor(
                        order.status
                      )}`}
                    >
                      {order.status}
                    </span>
                  </td>
                  <td className="py-4 px-6 font-medium text-foreground">
                    {formatPrice(order.total)}
                  </td>
                  <td className="py-4 px-6 text-muted-foreground text-sm">
                    {formatDate(order.created_at)}
                  </td>
                </tr>
              ))}
              {stats.recentOrders.length === 0 && (
                <tr>
                  <td colSpan={5} className="py-8 text-center text-muted-foreground">
                    No orders yet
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
