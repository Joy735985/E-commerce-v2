import { Metadata } from 'next'
import Link from 'next/link'
import { ArrowLeft } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { ProductForm } from '@/components/admin/product-form'
import { createClient } from '@/lib/supabase/server'

export const metadata: Metadata = {
  title: 'Add Product | Grand Ayats Admin',
}

async function getCategories() {
  const supabase = await createClient()
  const { data } = await supabase.from('categories').select('*').order('name')
  return data || []
}

export default async function NewProductPage() {
  const categories = await getCategories()

  return (
    <div>
      <div className="flex items-center gap-4 mb-8">
        <Link href="/admin/products">
          <Button variant="ghost" size="icon">
            <ArrowLeft className="h-5 w-5" />
          </Button>
        </Link>
        <h1 className="font-serif text-2xl lg:text-3xl font-bold text-foreground">
          Add Product
        </h1>
      </div>

      <ProductForm categories={categories} />
    </div>
  )
}
