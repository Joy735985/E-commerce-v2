import { notFound } from 'next/navigation'
import Link from 'next/link'
import { ChevronRight } from 'lucide-react'
import { ProductDetails } from '@/components/store/product-details'
import { ProductCard } from '@/components/store/product-card'
import { createClient } from '@/lib/supabase/server'
import type { Metadata } from 'next'

export const revalidate = 60

interface ProductPageProps {
  params: Promise<{ slug: string }>
}

async function getProduct(slug: string) {
  const supabase = await createClient()
  const { data } = await supabase
    .from('products')
    .select('*, category:categories(*)')
    .eq('slug', slug)
    .eq('is_active', true)
    .single()
  return data
}

async function getVariants(productId: string) {
  const supabase = await createClient()
  const { data } = await supabase
    .from('product_variants')
    .select('size, color, stock')
    .eq('product_id', productId)
  return (data || []) as { size: string; color: string; stock: number }[]
}

async function getHighlights() {
  const supabase = await createClient()
  const { data } = await supabase
    .from('site_settings')
    .select('key, value')
    .in('key', ['product_highlights', 'free_shipping_min_amount', 'free_shipping_min_items'])
  const settings: Record<string, string> = {}
  data?.forEach((row) => { settings[row.key] = row.value })

  const amount = settings.free_shipping_min_amount || '2000'
  const items = settings.free_shipping_min_items || '3'

  try {
    const highlights = JSON.parse(settings.product_highlights || '[]')
    return highlights.map((h: any) => ({
      ...h,
      description: h.description.replace('{amount}', amount).replace('{items}', items),
    }))
  } catch {
    return []
  }
}

async function getRelatedProducts(categoryId: string | null, productId: string) {
  if (!categoryId) return []
  const supabase = await createClient()
  const { data } = await supabase
    .from('products')
    .select('*, category:categories(*)')
    .eq('category_id', categoryId)
    .eq('is_active', true)
    .neq('id', productId)
    .limit(4)
  return data || []
}

export async function generateMetadata({ params }: ProductPageProps): Promise<Metadata> {
  const { slug } = await params
  const product = await getProduct(slug)
  if (!product) return { title: 'Product Not Found' }
  return {
    title: `${product.name} | Grand Ayats`,
    description: product.description || `Shop ${product.name} at Grand Ayats`,
  }
}

export default async function ProductPage({ params }: ProductPageProps) {
  const { slug } = await params
  const product = await getProduct(slug)
  if (!product) notFound()

  const [variants, relatedProducts, highlights] = await Promise.all([
    getVariants(product.id),
    getRelatedProducts(product.category_id, product.id),
    getHighlights(),
  ])

  return (
    <div className="container mx-auto px-4 py-8">
      <nav className="flex items-center gap-2 text-sm text-muted-foreground mb-8">
        <Link href="/" className="hover:text-foreground transition-colors">Home</Link>
        <ChevronRight className="h-4 w-4" />
        {product.category && (
          <>
            <Link href={`/category/${product.category.slug}`} className="hover:text-foreground transition-colors">
              {product.category.name}
            </Link>
            <ChevronRight className="h-4 w-4" />
          </>
        )}
        <span className="text-foreground truncate">{product.name}</span>
      </nav>

      <ProductDetails product={product} variants={variants} highlights={highlights} />

      {relatedProducts.length > 0 && (
        <section className="mt-16 lg:mt-24">
          <h2 className="font-serif text-2xl lg:text-3xl font-bold text-foreground mb-8">
            You May Also Like
          </h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 lg:gap-6">
            {relatedProducts.map((relatedProduct) => (
              <ProductCard key={relatedProduct.id} product={relatedProduct} />
            ))}
          </div>
        </section>
      )}
    </div>
  )
}