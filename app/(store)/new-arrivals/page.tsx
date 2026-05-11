import { Metadata } from 'next'
import { ProductCard } from '@/components/store/product-card'
import { createClient } from '@/lib/supabase/server'

export const metadata: Metadata = {
  title: 'New Arrivals | Grand Ayats',
  description: 'Discover our latest fashion arrivals',
}

export const revalidate = 60

async function getNewArrivals() {
  const supabase = await createClient()
  const { data } = await supabase
    .from('products')
    .select('*, category:categories(*)')
    .eq('is_active', true)
    .order('created_at', { ascending: false })
    .limit(24)
  return data || []
}

export default async function NewArrivalsPage() {
  const products = await getNewArrivals()

  return (
    <div className="container mx-auto px-4 py-8 lg:py-12">
      <div className="text-center mb-12">
        <h1 className="font-serif text-4xl lg:text-5xl font-bold text-foreground">
          New Arrivals
        </h1>
        <p className="mt-4 text-muted-foreground max-w-2xl mx-auto">
          Fresh styles just added to our collection. Be the first to shop the latest trends.
        </p>
      </div>

      {products.length > 0 ? (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 lg:gap-6">
          {products.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      ) : (
        <div className="text-center py-16">
          <p className="text-muted-foreground">
            Check back soon for new arrivals!
          </p>
        </div>
      )}
    </div>
  )
}
