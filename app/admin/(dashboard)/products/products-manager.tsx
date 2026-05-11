'use client'

import { useState } from 'react'
import Link from 'next/link'
import Image from 'next/image'
import { useRouter } from 'next/navigation'
import { Plus, Edit, Package, Trash2, Loader2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { createClient } from '@/lib/supabase/client'

interface Product {
  id: string
  name: string
  slug: string
  images: string[]
  price: number
  compare_at_price: number | null
  stock: number
  is_active: boolean
  is_featured: boolean
  category: { name: string } | null
}

export function ProductsManager({ products: initial }: { products: Product[] }) {
  const router = useRouter()
  const [products, setProducts] = useState(initial)
  const [deleting, setDeleting] = useState<string | null>(null)

  const formatPrice = (price: number) =>
    new Intl.NumberFormat('en-BD', { style: 'currency', currency: 'BDT', minimumFractionDigits: 0 }).format(price)

    const handleDelete = async (id: string, name: string) => {
      if (!confirm(`"${name}" delete করবে?`)) return
      setDeleting(id)
      const supabase = createClient()
      const { error } = await supabase.from('products').delete().eq('id', id)
      if (error) {
        alert('Failed to delete product')
        setDeleting(null)
        return
      }
      setProducts((prev) => prev.filter((p) => p.id !== id))
      setDeleting(null)
      router.refresh()
    }

  return (
    <div>
      <div className="flex items-center justify-between mb-8">
        <h1 className="font-serif text-2xl lg:text-3xl font-bold text-foreground">Products</h1>
        <Link href="/admin/products/new">
          <Button>
            <Plus className="h-4 w-4 mr-2" />
            Add Product
          </Button>
        </Link>
      </div>

      <div className="bg-card border border-border rounded-lg overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-border bg-secondary">
                <th className="text-left py-3 px-6 text-sm font-medium text-muted-foreground">Product</th>
                <th className="text-left py-3 px-6 text-sm font-medium text-muted-foreground">Category</th>
                <th className="text-left py-3 px-6 text-sm font-medium text-muted-foreground">Price</th>
                <th className="text-left py-3 px-6 text-sm font-medium text-muted-foreground">Stock</th>
                <th className="text-left py-3 px-6 text-sm font-medium text-muted-foreground">Status</th>
                <th className="text-left py-3 px-6 text-sm font-medium text-muted-foreground">Actions</th>
              </tr>
            </thead>
            <tbody>
              {products.map((product) => (
                <tr key={product.id} className="border-b border-border last:border-0 hover:bg-secondary/50">
                  <td className="py-4 px-6">
                    <div className="flex items-center gap-3">
                      <div className="relative w-12 h-14 bg-muted rounded overflow-hidden flex-shrink-0">
                        {product.images[0] ? (
                          <Image src={product.images[0]} alt={product.name} fill className="object-cover" />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center">
                            <Package className="h-5 w-5 text-muted-foreground" />
                          </div>
                        )}
                      </div>
                      <div>
                        <p className="font-medium text-foreground">{product.name}</p>
                        {product.is_featured && <span className="text-xs text-accent">Featured</span>}
                      </div>
                    </div>
                  </td>
                  <td className="py-4 px-6 text-muted-foreground">{product.category?.name || '-'}</td>
                  <td className="py-4 px-6">
                    <p className="font-medium text-foreground">{formatPrice(product.price)}</p>
                    {product.compare_at_price && (
                      <p className="text-sm text-muted-foreground line-through">{formatPrice(product.compare_at_price)}</p>
                    )}
                  </td>
                  <td className="py-4 px-6">
                    <span className={`font-medium ${product.stock < 10 ? 'text-destructive' : 'text-foreground'}`}>
                      {product.stock}
                    </span>
                  </td>
                  <td className="py-4 px-6">
                    <span className={`inline-flex px-2.5 py-0.5 rounded-full text-xs font-medium ${
                      product.is_active ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800'
                    }`}>
                      {product.is_active ? 'Active' : 'Inactive'}
                    </span>
                  </td>
                  <td className="py-4 px-6">
                    <div className="flex items-center gap-2">
                      <Link href={`/admin/products/${product.id}`}>
                        <Button variant="ghost" size="sm">
                          <Edit className="h-4 w-4 mr-1" />
                          Edit
                        </Button>
                      </Link>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleDelete(product.id, product.name)}
                        disabled={deleting === product.id}
                        className="text-destructive hover:text-destructive hover:bg-destructive/10"
                      >
                        {deleting === product.id
                          ? <Loader2 className="h-4 w-4 animate-spin" />
                          : <Trash2 className="h-4 w-4" />
                        }
                      </Button>
                    </div>
                  </td>
                </tr>
              ))}
              {products.length === 0 && (
                <tr>
                  <td colSpan={6} className="py-12 text-center text-muted-foreground">
                    No products yet.{' '}
                    <Link href="/admin/products/new" className="text-accent hover:underline">
                      Add your first product
                    </Link>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}