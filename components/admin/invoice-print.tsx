'use client'

import { Printer } from 'lucide-react'
import { Button } from '@/components/ui/button'

interface OrderItem {
  id: string
  product_name: string
  product_image: string | null
  size: string | null
  color: string | null
  quantity: number
  price: number
}

interface Customer {
  name: string
  phone: string
  email: string | null
  address: string
  area: string | null
  city: string
}

interface Order {
  order_number: string
  created_at: string
  status: string
  payment_method: string
  subtotal: number
  shipping_cost: number
  total: number
  notes: string | null
  customer: Customer | null
  order_items: OrderItem[]
}

interface Props {
  order: Order
}

export function InvoicePrint({ order }: Props) {
  const formatPrice = (price: number) =>
    new Intl.NumberFormat('en-BD', { style: 'currency', currency: 'BDT', minimumFractionDigits: 0 }).format(price)

  const formatDate = (date: string) =>
    new Date(date).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })

  const handlePrint = () => {
    const printContent = `
      <!DOCTYPE html>
      <html>
      <head>
        <title>Invoice - ${order.order_number}</title>
        <style>
          * { margin: 0; padding: 0; box-sizing: border-box; }
          body { font-family: Arial, sans-serif; font-size: 14px; color: #111; padding: 40px; }
          .header { display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 40px; border-bottom: 2px solid #111; padding-bottom: 20px; }
          .brand { font-size: 28px; font-weight: bold; letter-spacing: -1px; }
          .brand-sub { font-size: 12px; color: #666; margin-top: 4px; }
          .invoice-info { text-align: right; }
          .invoice-info h2 { font-size: 20px; font-weight: bold; margin-bottom: 8px; }
          .invoice-info p { color: #666; font-size: 13px; line-height: 1.6; }
          .section { margin-bottom: 30px; }
          .section-title { font-size: 12px; font-weight: bold; text-transform: uppercase; letter-spacing: 1px; color: #666; margin-bottom: 10px; }
          .grid-2 { display: grid; grid-template-columns: 1fr 1fr; gap: 30px; margin-bottom: 30px; }
          .info-box { background: #f9f9f9; padding: 16px; border-radius: 8px; }
          .info-box p { line-height: 1.8; color: #333; }
          .info-box strong { color: #111; }
          table { width: 100%; border-collapse: collapse; margin-bottom: 20px; }
          thead tr { background: #111; color: white; }
          thead th { padding: 12px 16px; text-align: left; font-size: 13px; }
          tbody tr { border-bottom: 1px solid #eee; }
          tbody tr:last-child { border-bottom: none; }
          tbody td { padding: 12px 16px; font-size: 13px; color: #333; }
          .text-right { text-align: right; }
          .totals { margin-left: auto; width: 280px; }
          .totals-row { display: flex; justify-content: space-between; padding: 6px 0; font-size: 13px; color: #555; }
          .totals-row.total { font-size: 16px; font-weight: bold; color: #111; border-top: 2px solid #111; margin-top: 8px; padding-top: 12px; }
          .badge { display: inline-block; padding: 4px 12px; border-radius: 20px; font-size: 11px; font-weight: bold; text-transform: uppercase; letter-spacing: 0.5px; }
          .badge-confirmed { background: #dbeafe; color: #1e40af; }
          .badge-pending { background: #fef9c3; color: #854d0e; }
          .badge-shipped { background: #e0e7ff; color: #3730a3; }
          .badge-delivered { background: #dcfce7; color: #166534; }
          .notes { background: #fffbeb; border: 1px solid #fde68a; padding: 12px 16px; border-radius: 8px; font-size: 13px; color: #555; }
          .footer { margin-top: 40px; border-top: 1px solid #eee; padding-top: 20px; text-align: center; color: #999; font-size: 12px; }
          @media print {
            body { padding: 20px; }
            @page { margin: 1cm; }
          }
        </style>
      </head>
      <body>
        <div class="header">
          <div>
            <div class="brand">Grand Ayats</div>
            <div class="brand-sub">Premium Fashion</div>
          </div>
          <div class="invoice-info">
            <h2>INVOICE</h2>
            <p><strong>${order.order_number}</strong></p>
            <p>Date: ${formatDate(order.created_at)}</p>
            <p>Status: <span class="badge badge-${order.status}">${order.status.toUpperCase()}</span></p>
          </div>
        </div>

        <div class="grid-2">
          <div>
            <div class="section-title">Bill To</div>
            <div class="info-box">
              <p><strong>${order.customer?.name || '-'}</strong></p>
              <p>📞 ${order.customer?.phone || '-'}</p>
              ${order.customer?.email ? `<p>✉️ ${order.customer.email}</p>` : ''}
            </div>
          </div>
          <div>
            <div class="section-title">Delivery Address</div>
            <div class="info-box">
              <p>${order.customer?.address || '-'}</p>
              <p>${order.customer?.area ? order.customer.area + ', ' : ''}${order.customer?.city || ''}</p>
            </div>
          </div>
        </div>

        <div class="section">
          <div class="section-title">Order Items</div>
          <table>
            <thead>
              <tr>
                <th>Product</th>
                <th>Size / Color</th>
                <th>Price</th>
                <th>Qty</th>
                <th class="text-right">Total</th>
              </tr>
            </thead>
            <tbody>
              ${order.order_items?.map(item => `
                <tr>
                  <td>${item.product_name}</td>
                  <td>${[item.size, item.color].filter(Boolean).join(' / ') || '-'}</td>
                  <td>${formatPrice(item.price)}</td>
                  <td>${item.quantity}</td>
                  <td class="text-right">${formatPrice(item.price * item.quantity)}</td>
                </tr>
              `).join('')}
            </tbody>
          </table>

          <div class="totals">
            <div class="totals-row">
              <span>Subtotal</span>
              <span>${formatPrice(order.subtotal)}</span>
            </div>
            <div class="totals-row">
              <span>Shipping</span>
              <span>${order.shipping_cost === 0 ? 'Free' : formatPrice(order.shipping_cost)}</span>
            </div>
            <div class="totals-row total">
              <span>Total</span>
              <span>${formatPrice(order.total)}</span>
            </div>
          </div>
        </div>

        <div class="grid-2">
          <div>
            <div class="section-title">Payment</div>
            <div class="info-box">
              <p>Method: <strong>${order.payment_method.toUpperCase()}</strong></p>
              <p>Status: <strong>Cash on Delivery</strong></p>
            </div>
          </div>
          ${order.notes ? `
          <div>
            <div class="section-title">Order Notes</div>
            <div class="notes">${order.notes}</div>
          </div>
          ` : ''}
        </div>

        <div class="footer">
          <p>Thank you for shopping with Grand Ayats!</p>
          <p>For any queries, please contact us.</p>
        </div>
      </body>
      </html>
    `

    const printWindow = window.open('', '_blank')
    if (!printWindow) return
    printWindow.document.write(printContent)
    printWindow.document.close()
    printWindow.focus()
    setTimeout(() => {
      printWindow.print()
    }, 500)
  }

  return (
    <Button onClick={handlePrint} variant="outline" className="gap-2">
      <Printer className="h-4 w-4" />
      Print Invoice
    </Button>
  )
}