import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'

function generateOrderNumber() {
  const timestamp = Date.now().toString(36).toUpperCase()
  const random = Math.random().toString(36).substring(2, 6).toUpperCase()
  return `GA-${timestamp}-${random}`
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { customer, items, subtotal, shipping_cost, total } = body

    const supabase = await createClient()

    // Create customer
    const { data: customerData, error: customerError } = await supabase
      .from('customers')
      .insert({
        name: customer.name,
        email: customer.email || null,
        phone: customer.phone,
        address: customer.address,
        city: customer.city,
        area: customer.area || null,
      })
      .select()
      .single()

    if (customerError) {
      console.error('Customer error:', customerError)
      return NextResponse.json(
        { error: 'Failed to create customer' },
        { status: 500 }
      )
    }

    // Create order
    const orderNumber = generateOrderNumber()
    const { data: orderData, error: orderError } = await supabase
      .from('orders')
      .insert({
        order_number: orderNumber,
        customer_id: customerData.id,
        status: 'pending',
        subtotal,
        shipping_cost,
        total,
        payment_method: 'cod',
        notes: customer.notes || null,
      })
      .select()
      .single()

    if (orderError) {
      console.error('Order error:', orderError)
      return NextResponse.json(
        { error: 'Failed to create order' },
        { status: 500 }
      )
    }

    // Create order items
    const orderItems = items.map((item: {
      product_id: string
      product_name: string
      product_image: string | null
      quantity: number
      size: string | null
      color: string | null
      price: number
    }) => ({
      order_id: orderData.id,
      product_id: item.product_id,
      product_name: item.product_name,
      product_image: item.product_image,
      quantity: item.quantity,
      size: item.size,
      color: item.color,
      price: item.price,
    }))

    const { error: itemsError } = await supabase
      .from('order_items')
      .insert(orderItems)

    if (itemsError) {
      console.error('Order items error:', itemsError)
      return NextResponse.json(
        { error: 'Failed to create order items' },
        { status: 500 }
      )
    }

    return NextResponse.json({
      success: true,
      order: {
        id: orderData.id,
        order_number: orderNumber,
      },
    })
  } catch (error) {
    console.error('Order creation error:', error)
    return NextResponse.json(
      { error: 'Failed to process order' },
      { status: 500 }
    )
  }
}
