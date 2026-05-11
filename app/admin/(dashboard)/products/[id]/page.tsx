import { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { ArrowLeft } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { ProductForm } from '@/components/admin/product-form'
import { createClient } from '@/lib/supabase/server'

export const metadata: Metadata = {
  title: 'Edit Product | Grand Ayats Admin',
}

interface EditProductPageProps {
  params: Promise<{ id: string }>
}

async function getProduct(id: string) {
  const supabase = await createClient()
  const { data } = await supabase.from('products').select('*').eq('id', id).single()
  return data
}

async function getCategories() {
  const supabase = await createClient()
  const { data } = await supabase.from('categories').select('*').order('name')
  return data || []
}

async function getProductVariants(productId: string) {
  const supabase = await createClient()
  const { data } = await supabase
    .from('product_variants')
    .select('id, size, color, stock')
    .eq('product_id', productId)
    .order('size')
  return data || []
}

export default async function EditProductPage({ params }: EditProductPageProps) {
  const { id } = await params
  const [product, categories, productVariants] = await Promise.all([
    getProduct(id),
    getCategories(),
    getProductVariants(id),
  ])

  if (!product) notFound()

  return (
    <div>
      <div className="flex items-center gap-4 mb-8">
        <Link href="/admin/products">
          <Button variant="ghost" size="icon">
            <ArrowLeft className="h-5 w-5" />
          </Button>
        </Link>
        <h1 className="font-serif text-2xl lg:text-3xl font-bold text-foreground">
          Edit Product
        </h1>
      </div>
      <ProductForm product={product} categories={categories} productVariants={productVariants} />
    </div>
  )
}