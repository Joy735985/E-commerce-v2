'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import Image from 'next/image'
import Link from 'next/link'
import { ShoppingBag, Loader2, ArrowLeft } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { useCartStore } from '@/lib/store/cart'

const SHIPPING_INSIDE_DHAKA = 60
const SHIPPING_OUTSIDE_DHAKA = 130

type ShippingZone = 'inside' | 'outside'

interface CheckoutFormProps {
  freeShippingMinAmount: number
  freeShippingMinItems: number
  freeShippingAmountEnabled: boolean
  freeShippingItemsEnabled: boolean
}

export function CheckoutForm({
  freeShippingMinAmount,
  freeShippingMinItems,
  freeShippingAmountEnabled,
  freeShippingItemsEnabled,
}: CheckoutFormProps) {
  const router = useRouter()
  const { items, getTotal, clearCart } = useCartStore()
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [shippingZone, setShippingZone] = useState<ShippingZone>('inside')

  const subtotal = getTotal()
  const totalItems = items.reduce((sum, item) => sum + item.quantity, 0)

  const isFreeShipping =
  (freeShippingAmountEnabled && subtotal >= freeShippingMinAmount) ||
  (freeShippingItemsEnabled && totalItems >= freeShippingMinItems)

  const shippingCost = isFreeShipping ? 0 : shippingZone === 'inside' ? SHIPPING_INSIDE_DHAKA : SHIPPING_OUTSIDE_DHAKA
  const total = subtotal + shippingCost

  const formatPrice = (price: number) =>
    new Intl.NumberFormat('en-BD', { style: 'currency', currency: 'BDT', minimumFractionDigits: 0 }).format(price)

  const getFreeShippingHint = () => {
    if (isFreeShipping) return null
    const hints = []
    if (freeShippingAmountEnabled && subtotal < freeShippingMinAmount) {
      hints.push(`Add BDT ${(freeShippingMinAmount - subtotal).toLocaleString()} more`)
    }
    if (freeShippingItemsEnabled && totalItems < freeShippingMinItems) {
      hints.push(`Add ${freeShippingMinItems - totalItems} more item(s)`)
    }
    if (hints.length === 0) return null
    return hints.join(' or ') + ' for Free Shipping!'
  }

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setError(null)
    setIsSubmitting(true)

    const formData = new FormData(e.currentTarget)
    const customerData = {
      name: formData.get('name') as string,
      email: formData.get('email') as string,
      phone: formData.get('phone') as string,
      address: formData.get('address') as string,
      city: formData.get('city') as string,
      area: formData.get('area') as string,
      notes: formData.get('notes') as string,
    }

    try {
      const response = await fetch('/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          customer: customerData,
          items: items.map((item) => ({
            product_id: item.product.id,
            product_name: item.product.name,
            product_image: item.product.images[0] || null,
            quantity: item.quantity,
            size: item.size,
            color: item.color,
            price: item.product.price,
          })),
          subtotal,
          shipping_cost: shippingCost,
          total,
          payment_method: 'cod',
        }),
      })

      if (!response.ok) throw new Error('Failed to place order')
      const { order } = await response.json()
      clearCart()
      router.push(`/order-confirmation/${order.order_number}`)
    } catch {
      setError('Failed to place order. Please try again.')
    } finally {
      setIsSubmitting(false)
    }
  }

  if (items.length === 0) {
    return (
      <div className="text-center py-16">
        <ShoppingBag className="h-16 w-16 text-muted-foreground mx-auto mb-4" />
        <h2 className="text-xl font-medium text-foreground">Your bag is empty</h2>
        <p className="text-muted-foreground mt-2">Add some items to checkout</p>
        <Link href="/"><Button className="mt-6"><ArrowLeft className="h-4 w-4 mr-2" />Continue Shopping</Button></Link>
      </div>
    )
  }

  return (
    <div className="grid lg:grid-cols-2 gap-8 lg:gap-12 max-w-6xl mx-auto">
      <div>
        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Contact */}
          <div className="bg-card border border-border rounded-lg p-6">
            <h2 className="font-serif text-xl font-semibold text-foreground mb-4">Contact Information</h2>
            <div className="grid gap-4">
              <div>
                <Label htmlFor="name">Full Name *</Label>
                <Input id="name" name="name" required placeholder="Enter your full name" className="mt-1.5" />
              </div>
              <div className="grid sm:grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="phone">Phone Number *</Label>
                  <Input id="phone" name="phone" type="tel" required placeholder="01XXX-XXXXXX" className="mt-1.5" />
                </div>
                <div>
                  <Label htmlFor="email">Email (Optional)</Label>
                  <Input id="email" name="email" type="email" placeholder="your@email.com" className="mt-1.5" />
                </div>
              </div>
            </div>
          </div>

          {/* Shipping Address */}
          <div className="bg-card border border-border rounded-lg p-6">
            <h2 className="font-serif text-xl font-semibold text-foreground mb-4">Shipping Address</h2>
            <div className="grid gap-4">
              <div>
                <Label htmlFor="address">Full Address *</Label>
                <Textarea id="address" name="address" required placeholder="House/Flat, Road, Area" className="mt-1.5" rows={3} />
              </div>
              <div className="grid sm:grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="city">City *</Label>
                  <Input id="city" name="city" required placeholder="e.g., Dhaka" className="mt-1.5" />
                </div>
                <div>
                  <Label htmlFor="area">Area/Thana</Label>
                  <Input id="area" name="area" placeholder="e.g., Dhanmondi" className="mt-1.5" />
                </div>
              </div>
            </div>
          </div>

          {/* Shipping Zone */}
          {!isFreeShipping && (
            <div className="bg-card border border-border rounded-lg p-6">
              <h2 className="font-serif text-xl font-semibold text-foreground mb-4">Delivery Area</h2>
              <div className="grid grid-cols-2 gap-3">
                {[
                  { value: 'inside', label: 'Inside Dhaka', price: SHIPPING_INSIDE_DHAKA },
                  { value: 'outside', label: 'Outside Dhaka', price: SHIPPING_OUTSIDE_DHAKA },
                ].map((option) => (
                  <button key={option.value} type="button" onClick={() => setShippingZone(option.value as ShippingZone)}
                    className={`p-4 rounded-lg border-2 text-left transition-colors ${shippingZone === option.value ? 'border-foreground bg-secondary' : 'border-border hover:border-foreground/50'}`}>
                    <p className="font-medium text-foreground text-sm">{option.label}</p>
                    <p className="text-sm text-muted-foreground mt-0.5">৳{option.price}</p>
                  </button>
                ))}
              </div>
              {getFreeShippingHint() && (
                <p className="text-xs text-accent mt-3">{getFreeShippingHint()}</p>
              )}
            </div>
          )}

          {isFreeShipping && (
            <div className="bg-green-50 border border-green-200 rounded-lg p-4">
              <p className="text-green-700 font-medium text-sm">🎉 Your order qualifies for Free Shipping!</p>
            </div>
          )}

          {/* Payment - COD only */}
          <div className="bg-card border border-border rounded-lg p-6">
            <h2 className="font-serif text-xl font-semibold text-foreground mb-4">Payment Method</h2>
            <div className="p-4 rounded-lg border-2 border-foreground bg-secondary">
              <div className="flex items-center gap-3">
                <div className="h-5 w-5 rounded-full border-2 border-foreground flex items-center justify-center">
                  <div className="h-2.5 w-2.5 rounded-full bg-foreground" />
                </div>
                <div>
                  <p className="font-medium text-foreground">Cash on Delivery</p>
                  <p className="text-sm text-muted-foreground">Pay when your order arrives</p>
                </div>
              </div>
            </div>
          </div>

          {/* Notes */}
          <div className="bg-card border border-border rounded-lg p-6">
            <h2 className="font-serif text-xl font-semibold text-foreground mb-4">Order Notes (Optional)</h2>
            <Textarea id="notes" name="notes" placeholder="Any special delivery instructions..." rows={3} />
          </div>

          {error && <div className="bg-destructive/10 text-destructive p-4 rounded-lg text-sm">{error}</div>}

          <Button type="submit" size="lg" className="w-full" disabled={isSubmitting}>
            {isSubmitting
              ? <><Loader2 className="h-5 w-5 mr-2 animate-spin" />Placing Order...</>
              : `Place Order - ${formatPrice(total)}`
            }
          </Button>
        </form>
      </div>

      {/* Order Summary */}
      <div>
        <div className="bg-card border border-border rounded-lg p-6 sticky top-24">
          <h2 className="font-serif text-xl font-semibold text-foreground mb-4">Order Summary</h2>
          <div className="space-y-4 max-h-80 overflow-y-auto">
            {items.map((item, index) => (
              <div key={`${item.product.id}-${item.size}-${item.color}-${index}`} className="flex gap-4">
                <div className="relative w-16 h-20 bg-muted rounded-md overflow-hidden flex-shrink-0">
                  {item.product.images[0] ? (
                    <Image src={item.product.images[0]} alt={item.product.name} fill className="object-cover" />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center">
                      <ShoppingBag className="h-6 w-6 text-muted-foreground" />
                    </div>
                  )}
                </div>
                <div className="flex-1 min-w-0">
                  <h3 className="font-medium text-foreground text-sm truncate">{item.product.name}</h3>
                  <div className="flex gap-2 text-xs text-muted-foreground mt-0.5">
                    {item.size && <span>Size: {item.size}</span>}
                    {item.color && <span>Color: {item.color}</span>}
                  </div>
                  <div className="flex justify-between items-center mt-1">
                    <span className="text-sm text-muted-foreground">Qty: {item.quantity}</span>
                    <span className="font-medium text-foreground text-sm">{formatPrice(item.product.price * item.quantity)}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>

          <div className="border-t border-border mt-4 pt-4 space-y-2">
            <div className="flex justify-between text-sm">
              <span className="text-muted-foreground">Subtotal ({totalItems} items)</span>
              <span className="text-foreground">{formatPrice(subtotal)}</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-muted-foreground">Shipping</span>
              <span className={isFreeShipping ? 'text-green-600 font-medium' : 'text-foreground'}>
                {isFreeShipping ? 'Free' : formatPrice(shippingCost)}
              </span>
            </div>
            {getFreeShippingHint() && (
              <p className="text-xs text-accent">{getFreeShippingHint()}</p>
            )}
            <div className="flex justify-between text-lg font-semibold pt-2 border-t border-border">
              <span className="text-foreground">Total</span>
              <span className="text-foreground">{formatPrice(total)}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}