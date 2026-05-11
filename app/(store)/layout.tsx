import { Header } from '@/components/store/header'
import { Footer } from '@/components/store/footer'
import { CartDrawer } from '@/components/store/cart-drawer'
import { PopupAd } from '@/components/store/popup-ad'
import { createClient } from '@/lib/supabase/server'
export const revalidate = 60
async function getSettings() {
  const supabase = await createClient()
  const { data } = await supabase
    .from('site_settings')
    .select('key, value')
    .in('key', [
      'announcement_text',
      'announcement_enabled',
      'popup_enabled',
      'popup_image',
      'free_shipping_min_amount',
      'free_shipping_amount_enabled',
    ])
  const settings: Record<string, string> = {}
  data?.forEach((row) => { settings[row.key] = row.value })
  return settings
}

export default async function StoreLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const settings = await getSettings()

  // Replace {amount} in announcement text with actual value
  const amount = settings.free_shipping_min_amount || '2000'
  const rawText = settings.announcement_text || ''
  const announcementText = rawText.replace('{amount}', amount)

  return (
    <div className="min-h-screen flex flex-col">
      <Header
        announcement={announcementText}
        announcementEnabled={settings.announcement_enabled === 'true'}
      />
      <main className="flex-1">{children}</main>
      <Footer />
      <CartDrawer />
      <PopupAd
        image={settings.popup_image || ''}
        enabled={settings.popup_enabled === 'true'}
      />
    </div>
  )
}