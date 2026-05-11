import { createClient } from '@/lib/supabase/server'
import { CategoryManager } from './category-manager'

async function getCategories() {
  const supabase = await createClient()
  const { data } = await supabase.from('categories').select('*').order('name')
  return data || []
}

async function getProductCounts() {
  const supabase = await createClient()
  const { data } = await supabase.from('products').select('category_id')
  const counts: Record<string, number> = {}
  data?.forEach((product) => {
    if (product.category_id) {
      counts[product.category_id] = (counts[product.category_id] || 0) + 1
    }
  })
  return counts
}

export default async function AdminCategoriesPage() {
  const [categories, productCounts] = await Promise.all([getCategories(), getProductCounts()])
  return <CategoryManager categories={categories} productCounts={productCounts} />
}