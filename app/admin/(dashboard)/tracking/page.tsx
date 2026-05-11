import { createClient } from '@/lib/supabase/server'
import { TrackingManager } from './tracking-manager'

export default async function TrackingPage() {
  const supabase = await createClient()

  const { data: trackingData } = await supabase
    .from('order_tracking')
    .select('*, order:orders(order_number, status, customer:customers(name, phone))')
    .order('created_at', { ascending: false })

  const { data: orderData } = await supabase
    .from('orders')
    .select('id, order_number, status, customer:customers(name, phone)')
    .in('status', ['confirmed', 'processing', 'shipped'])
    .order('created_at', { ascending: false })

  const trackingList = (trackingData ?? []) as any[]
  const orderList = (orderData ?? []) as any[]

  return (
    <TrackingManager
      trackingList={trackingList}
      orderList={orderList}
    />
  )
}