export interface Category {
  id: string
  name: string
  slug: string
  description: string | null
  image_url: string | null
  created_at: string
}

export interface Product {
  id: string
  name: string
  slug: string
  description: string | null
  price: number
  compare_at_price: number | null
  category_id: string | null
  images: string[]
  sizes: string[]
  colors: string[]
  stock: number
  is_featured: boolean
  is_active: boolean
  created_at: string
  updated_at: string
  category?: Category
}

export interface Customer {
  id: string
  name: string
  email: string | null
  phone: string
  address: string
  city: string
  area: string | null
  created_at: string
}

export interface Order {
  id: string
  order_number: string
  customer_id: string | null
  status: 'pending' | 'confirmed' | 'processing' | 'shipped' | 'delivered' | 'cancelled'
  subtotal: number
  shipping_cost: number
  total: number
  payment_method: string
  notes: string | null
  created_at: string
  updated_at: string
  customer?: Customer
  order_items?: OrderItem[]
}

export interface OrderItem {
  id: string
  order_id: string
  product_id: string | null
  product_name: string
  product_image: string | null
  quantity: number
  size: string | null
  color: string | null
  price: number
  created_at: string
}

export interface CartItem {
  product: Product
  quantity: number
  size: string | null
  color: string | null
}
