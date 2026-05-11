import { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { ArrowLeft, Package, MapPin, Phone, Mail, Printer } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { createClient } from '@/lib/supabase/server'
import { OrderStatusUpdate } from '@/components/admin/order-status-update'
import { InvoicePrint } from '@/components/admin/invoice-print'

export const metadata: Metadata = {
  title: 'Order Details | Grand Ayats Admin',
}

interface OrderDetailPageProps {
  params: Promise<{ id: string }>
}

async function getOrder(id: string) {
  const supabase = await createClient()
  const { data } = await supabase
    .from('orders')
    .select(`*, customer:customers(*), order_items(*)`)
    .eq('id', id)
    .single()
  return data
}

export default async function OrderDetailPage({ params }: OrderDetailPageProps) {
  const { id } = await params
  const order = await getOrder(id)
  if (!order) notFound()

  const formatPrice = (price: number) =>
    new Intl.NumberFormat('en-BD', { style: 'currency', currency: 'BDT', minimumFractionDigits: 0 }).format(price)

  const formatDate = (date: string) =>
    new Date(date).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric', hour: '2-digit', minute: '2-digit' })

  return (
    <div>
      <div className="flex items-center justify-between gap-4 mb-8">
        <div className="flex items-center gap-4">
          <Link href="/admin/orders">
            <Button variant="ghost" size="icon">
              <ArrowLeft className="h-5 w-5" />
            </Button>
          </Link>
          <div>
            <h1 className="font-serif text-2xl lg:text-3xl font-bold text-foreground">
              Order {order.order_number}
            </h1>
            <p className="text-sm text-muted-foreground">Placed on {formatDate(order.created_at)}</p>
          </div>
        </div>
        <InvoicePrint order={order} />
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-card border border-border rounded-lg p-6">
            <h2 className="font-semibold text-foreground mb-4">Order Status</h2>
            <OrderStatusUpdate orderId={order.id} currentStatus={order.status} />
          </div>

          <div className="bg-card border border-border rounded-lg p-6">
            <h2 className="font-semibold text-foreground mb-4 flex items-center gap-2">
              <Package className="h-5 w-5" />Order Items
            </h2>
            <div className="space-y-4">
              {order.order_items?.map((item: {
                id: string
                product_name: string
                size: string | null
                color: string | null
                quantity: number
                price: number
              }) => (
                <div key={item.id} className="flex items-start justify-between py-3 border-b border-border last:border-0">
                  <div>
                    <p className="font-medium text-foreground">{item.product_name}</p>
                    <p className="text-sm text-muted-foreground">
                      {item.size && `Size: ${item.size}`}
                      {item.size && item.color && ' | '}
                      {item.color && `Color: ${item.color}`}
                    </p>
                    <p className="text-sm text-muted-foreground">{formatPrice(item.price)} x {item.quantity}</p>
                  </div>
                  <p className="font-medium text-foreground">{formatPrice(item.price * item.quantity)}</p>
                </div>
              ))}
            </div>
            <div className="border-t border-border mt-4 pt-4 space-y-2">
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Subtotal</span>
                <span className="text-foreground">{formatPrice(order.subtotal)}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Shipping</span>
                <span className="text-foreground">{order.shipping_cost === 0 ? 'Free' : formatPrice(order.shipping_cost)}</span>
              </div>
              <div className="flex justify-between text-lg font-semibold pt-2 border-t border-border">
                <span className="text-foreground">Total</span>
                <span className="text-foreground">{formatPrice(order.total)}</span>
              </div>
            </div>
          </div>

          {order.notes && (
            <div className="bg-card border border-border rounded-lg p-6">
              <h2 className="font-semibold text-foreground mb-2">Order Notes</h2>
              <p className="text-muted-foreground">{order.notes}</p>
            </div>
          )}
        </div>

        <div className="space-y-6">
          {order.customer && (
            <>
              <div className="bg-card border border-border rounded-lg p-6">
                <h2 className="font-semibold text-foreground mb-4">Customer</h2>
                <div className="space-y-3">
                  <p className="font-medium text-foreground">{order.customer.name}</p>
                  <div className="flex items-center gap-2 text-muted-foreground">
                    <Phone className="h-4 w-4" />
                    <a href={`tel:${order.customer.phone}`} className="hover:text-foreground">{order.customer.phone}</a>
                  </div>
                  {order.customer.email && (
                    <div className="flex items-center gap-2 text-muted-foreground">
                      <Mail className="h-4 w-4" />
                      <a href={`mailto:${order.customer.email}`} className="hover:text-foreground">{order.customer.email}</a>
                    </div>
                  )}
                </div>
              </div>

              <div className="bg-card border border-border rounded-lg p-6">
                <h2 className="font-semibold text-foreground mb-4 flex items-center gap-2">
                  <MapPin className="h-5 w-5" />Shipping Address
                </h2>
                <div className="text-muted-foreground">
                  <p>{order.customer.address}</p>
                  <p>{order.customer.area && `${order.customer.area}, `}{order.customer.city}</p>
                </div>
              </div>
            </>
          )}

          <div className="bg-card border border-border rounded-lg p-6">
            <h2 className="font-semibold text-foreground mb-4">Payment</h2>
            <div className="space-y-2">
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Method</span>
                <span className="text-foreground uppercase">{order.payment_method}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Status</span>
                <span className="text-foreground">Pending (COD)</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}