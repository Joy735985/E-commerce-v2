import { Metadata } from 'next'
import Link from 'next/link'
import { CheckCircle, Package, Phone, MapPin, ArrowRight } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { createClient } from '@/lib/supabase/server'
import { notFound } from 'next/navigation'

export const metadata: Metadata = {
  title: 'Order Confirmed | Grand Ayats',
  description: 'Your order has been placed successfully',
}

interface OrderConfirmationPageProps {
  params: Promise<{ orderNumber: string }>
}

async function getOrder(orderNumber: string) {
  const supabase = await createClient()
  const { data } = await supabase
    .from('orders')
    .select(`
      *,
      customer:customers(*),
      order_items(*)
    `)
    .eq('order_number', orderNumber)
    .single()
  return data
}

export default async function OrderConfirmationPage({
  params,
}: OrderConfirmationPageProps) {
  const { orderNumber } = await params
  const order = await getOrder(orderNumber)

  if (!order) {
    notFound()
  }

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('en-BD', {
      style: 'currency',
      currency: 'BDT',
      minimumFractionDigits: 0,
    }).format(price)
  }

  return (
    <div className="container mx-auto px-4 py-12 lg:py-16">
      <div className="max-w-2xl mx-auto">
        {/* Success Message */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-accent/20 text-accent mb-4">
            <CheckCircle className="h-8 w-8" />
          </div>
          <h1 className="font-serif text-3xl lg:text-4xl font-bold text-foreground">
            Order Confirmed!
          </h1>
          <p className="mt-2 text-muted-foreground">
            Thank you for your order. We&apos;ll contact you shortly.
          </p>
        </div>

        {/* Order Details Card */}
        <div className="bg-card border border-border rounded-lg overflow-hidden">
          <div className="bg-secondary px-6 py-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Order Number</p>
                <p className="font-semibold text-foreground">{order.order_number}</p>
              </div>
              <div className="text-right">
                <p className="text-sm text-muted-foreground">Status</p>
                <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-accent/20 text-accent capitalize">
                  {order.status}
                </span>
              </div>
            </div>
          </div>

          <div className="p-6 space-y-6">
            {/* Order Items */}
            <div>
              <h2 className="font-semibold text-foreground mb-3 flex items-center gap-2">
                <Package className="h-5 w-5" />
                Order Items
              </h2>
              <div className="space-y-3">
                {order.order_items?.map((item: {
                  id: string
                  product_name: string
                  size: string | null
                  color: string | null
                  quantity: number
                  price: number
                }) => (
                  <div key={item.id} className="flex justify-between items-start">
                    <div>
                      <p className="font-medium text-foreground">{item.product_name}</p>
                      <p className="text-sm text-muted-foreground">
                        {item.size && `Size: ${item.size}`}
                        {item.size && item.color && ' | '}
                        {item.color && `Color: ${item.color}`}
                        {' | '}Qty: {item.quantity}
                      </p>
                    </div>
                    <p className="font-medium text-foreground">
                      {formatPrice(item.price * item.quantity)}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            {/* Shipping Address */}
            {order.customer && (
              <div>
                <h2 className="font-semibold text-foreground mb-3 flex items-center gap-2">
                  <MapPin className="h-5 w-5" />
                  Shipping Address
                </h2>
                <div className="text-muted-foreground">
                  <p className="font-medium text-foreground">{order.customer.name}</p>
                  <p>{order.customer.address}</p>
                  <p>
                    {order.customer.area && `${order.customer.area}, `}
                    {order.customer.city}
                  </p>
                </div>
              </div>
            )}

            {/* Contact */}
            {order.customer && (
              <div>
                <h2 className="font-semibold text-foreground mb-3 flex items-center gap-2">
                  <Phone className="h-5 w-5" />
                  Contact
                </h2>
                <div className="text-muted-foreground">
                  <p>{order.customer.phone}</p>
                  {order.customer.email && <p>{order.customer.email}</p>}
                </div>
              </div>
            )}

            {/* Order Summary */}
            <div className="border-t border-border pt-4 space-y-2">
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Subtotal</span>
                <span className="text-foreground">{formatPrice(order.subtotal)}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Shipping</span>
                <span className="text-foreground">
                  {order.shipping_cost === 0 ? 'Free' : formatPrice(order.shipping_cost)}
                </span>
              </div>
              <div className="flex justify-between text-lg font-semibold pt-2 border-t border-border">
                <span className="text-foreground">Total</span>
                <span className="text-foreground">{formatPrice(order.total)}</span>
              </div>
              <p className="text-sm text-muted-foreground">
                Payment: Cash on Delivery
              </p>
            </div>
          </div>
        </div>

        {/* What&apos;s Next */}
        <div className="bg-secondary border border-border rounded-lg p-6 mt-6">
          <h2 className="font-semibold text-foreground mb-3">What&apos;s Next?</h2>
          <ol className="space-y-2 text-sm text-muted-foreground">
            <li className="flex items-start gap-2">
              <span className="flex-shrink-0 w-5 h-5 rounded-full bg-foreground text-background flex items-center justify-center text-xs font-medium">
                1
              </span>
              <span>We&apos;ll call you to confirm your order within 24 hours.</span>
            </li>
            <li className="flex items-start gap-2">
              <span className="flex-shrink-0 w-5 h-5 rounded-full bg-foreground text-background flex items-center justify-center text-xs font-medium">
                2
              </span>
              <span>Your order will be processed and shipped within 2-3 business days.</span>
            </li>
            <li className="flex items-start gap-2">
              <span className="flex-shrink-0 w-5 h-5 rounded-full bg-foreground text-background flex items-center justify-center text-xs font-medium">
                3
              </span>
              <span>Pay cash when you receive your order.</span>
            </li>
          </ol>
        </div>

        {/* Continue Shopping */}
        <div className="text-center mt-8">
          <Link href="/">
            <Button size="lg">
              Continue Shopping
              <ArrowRight className="ml-2 h-4 w-4" />
            </Button>
          </Link>
        </div>
      </div>
    </div>
  )
}
