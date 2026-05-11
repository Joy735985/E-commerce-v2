import { Metadata } from 'next'
import { createClient } from '@/lib/supabase/server'
import { ProductsManager } from './products-manager'

export const revalidate = 0

export const metadata: Metadata = {
  title: 'Products | Grand Ayats Admin',
}

async function getProducts() {
  const supabase = await createClient()
  const { data } = await supabase
    .from('products')
    .select('*, category:categories(name)')
    .order('created_at', { ascending: false })
  return data || []
}

export default async function AdminProductsPage() {
  const products = await getProducts()
  return <ProductsManager products={products} />
}