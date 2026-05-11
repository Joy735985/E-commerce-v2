'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Loader2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { createClient } from '@/lib/supabase/client'

const statuses = [
  { value: 'pending', label: 'Pending', color: 'bg-yellow-100 text-yellow-800 border-yellow-200' },
  { value: 'confirmed', label: 'Confirmed', color: 'bg-blue-100 text-blue-800 border-blue-200' },
  { value: 'processing', label: 'Processing', color: 'bg-purple-100 text-purple-800 border-purple-200' },
  { value: 'shipped', label: 'Shipped', color: 'bg-indigo-100 text-indigo-800 border-indigo-200' },
  { value: 'delivered', label: 'Delivered', color: 'bg-green-100 text-green-800 border-green-200' },
  { value: 'cancelled', label: 'Cancelled', color: 'bg-red-100 text-red-800 border-red-200' },
]

interface OrderStatusUpdateProps {
  orderId: string
  currentStatus: string
}

export function OrderStatusUpdate({ orderId, currentStatus }: OrderStatusUpdateProps) {
  const router = useRouter()
  const [selectedStatus, setSelectedStatus] = useState(currentStatus)
  const [isUpdating, setIsUpdating] = useState(false)

  const handleUpdate = async () => {
    if (selectedStatus === currentStatus) return
    setIsUpdating(true)
    const supabase = createClient()

    if (selectedStatus === 'confirmed' && currentStatus !== 'confirmed') {
      // Use confirm_order function to update status AND deduct stock
      await supabase.rpc('confirm_order', { order_id: orderId })
    } else {
      await supabase
        .from('orders')
        .update({ status: selectedStatus, updated_at: new Date().toISOString() })
        .eq('id', orderId)
    }

    setIsUpdating(false)
    router.refresh()
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-2">
        {statuses.map((status) => (
          <button
            key={status.value}
            onClick={() => setSelectedStatus(status.value)}
            className={`px-3 py-1.5 rounded-full text-sm font-medium border transition-all ${
              selectedStatus === status.value
                ? `${status.color} ring-2 ring-offset-2 ring-current`
                : 'bg-secondary text-muted-foreground border-border hover:border-foreground'
            }`}
          >
            {status.label}
          </button>
        ))}
      </div>

      {selectedStatus !== currentStatus && (
        <Button onClick={handleUpdate} disabled={isUpdating}>
          {isUpdating ? (
            <><Loader2 className="h-4 w-4 mr-2 animate-spin" />Updating...</>
          ) : (
            'Update Status'
          )}
        </Button>
      )}
    </div>
  )
}