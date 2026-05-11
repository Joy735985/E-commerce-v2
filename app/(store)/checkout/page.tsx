import { createClient } from '@/lib/supabase/server'
import { CheckoutForm } from '@/components/store/checkout-form'

export const revalidate = 0

async function getShippingSettings() {
  const supabase = await createClient()
  const { data } = await supabase
    .from('site_settings')
    .select('key, value')
    .in('key', ['free_shipping_min_amount', 'free_shipping_min_items', 'free_shipping_amount_enabled', 'free_shipping_items_enabled'])
  const settings: Record<string, string> = {}
  data?.forEach((row) => { settings[row.key] = row.value })
  return {
    freeShippingMinAmount: Number(settings.free_shipping_min_amount || '2000'),
    freeShippingMinItems: Number(settings.free_shipping_min_items || '3'),
    freeShippingAmountEnabled: settings.free_shipping_amount_enabled !== 'false',
    freeShippingItemsEnabled: settings.free_shipping_items_enabled !== 'false',
  }
}

export default async function CheckoutPage() {
  const settings = await getShippingSettings()
  return (
    <div className="container mx-auto px-4 py-8">
      <h1 className="font-serif text-2xl lg:text-3xl font-bold text-foreground mb-8">Checkout</h1>
      <CheckoutForm
        freeShippingMinAmount={settings.freeShippingMinAmount}
        freeShippingMinItems={settings.freeShippingMinItems}
        freeShippingAmountEnabled={settings.freeShippingAmountEnabled}
        freeShippingItemsEnabled={settings.freeShippingItemsEnabled}
      />
    </div>
  )
}