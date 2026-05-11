'use client'

import { useState, useRef } from 'react'
import { useRouter } from 'next/navigation'
import Image from 'next/image'
import { Loader2, X, Plus, Upload, Trash2, Minus, Pencil, Check } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Checkbox } from '@/components/ui/checkbox'
import { createClient } from '@/lib/supabase/client'
import type { Product, Category } from '@/lib/types'

interface ProductVariant {
  id?: string
  size: string
  color: string
  stock: number
}

interface ProductFormProps {
  product?: Product | null
  categories: Category[]
  productVariants?: ProductVariant[]
}

function generateSlug(name: string): string {
  return name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '')
}

export function ProductForm({ product, categories, productVariants = [] }: ProductFormProps) {
  const router = useRouter()
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [variants, setVariants] = useState<ProductVariant[]>(productVariants)
  const [editingIndex, setEditingIndex] = useState<number | null>(null)
  const [editForm, setEditForm] = useState<ProductVariant | null>(null)
  const [images, setImages] = useState<string[]>(product?.images || [])
  const [newSize, setNewSize] = useState('')
  const [newColor, setNewColor] = useState('')
  const [newStock, setNewStock] = useState(0)
  const [uploading, setUploading] = useState(false)
  const fileInputRef = useRef<HTMLInputElement>(null)

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files
    if (!files || files.length === 0) return
    setUploading(true)
    const supabase = createClient()
    const uploaded: string[] = []
    for (const file of Array.from(files)) {
      const ext = file.name.split('.').pop()
      const fileName = `${Date.now()}-${Math.random().toString(36).slice(2)}.${ext}`
      const { error: uploadError } = await supabase.storage.from('products').upload(fileName, file, { cacheControl: '3600', upsert: false })
      if (!uploadError) {
        const { data } = supabase.storage.from('products').getPublicUrl(fileName)
        uploaded.push(data.publicUrl)
      }
    }
    setImages((prev) => [...prev, ...uploaded])
    setUploading(false)
    if (fileInputRef.current) fileInputRef.current.value = ''
  }

  const addVariant = () => {
    if (!newSize.trim() || !newColor.trim()) return
    const exists = variants.find(v => v.size === newSize.trim() && v.color === newColor.trim())
    if (exists) return
    setVariants([...variants, { size: newSize.trim(), color: newColor.trim(), stock: newStock }])
    setNewSize('')
    setNewColor('')
    setNewStock(0)
  }

  const removeVariant = (index: number) => setVariants(variants.filter((_, i) => i !== index))

  const startEdit = (index: number) => {
    setEditingIndex(index)
    setEditForm({ ...variants[index] })
  }

  const saveEdit = () => {
    if (editingIndex === null || !editForm) return
    setVariants(variants.map((v, i) => i === editingIndex ? editForm : v))
    setEditingIndex(null)
    setEditForm(null)
  }

  const cancelEdit = () => {
    setEditingIndex(null)
    setEditForm(null)
  }

  const updateStock = (index: number, delta: number) => {
    setVariants(variants.map((v, i) => i === index ? { ...v, stock: Math.max(0, v.stock + delta) } : v))
  }

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setError(null)
    setIsSubmitting(true)

    const formData = new FormData(e.currentTarget)
    const name = formData.get('name') as string
    const totalStock = variants.reduce((sum, v) => sum + v.stock, 0)
    const uniqueSizes = [...new Set(variants.map(v => v.size))]
    const uniqueColors = [...new Set(variants.map(v => v.color))]

    const data = {
      name,
      slug: product?.slug || generateSlug(name),
      description: formData.get('description') as string,
      price: parseFloat(formData.get('price') as string),
      compare_at_price: formData.get('compare_at_price') ? parseFloat(formData.get('compare_at_price') as string) : null,
      category_id: (formData.get('category_id') as string) || null,
      stock: totalStock,
      is_featured: formData.get('is_featured') === 'on',
      is_active: formData.get('is_active') === 'on',
      sizes: uniqueSizes,
      colors: uniqueColors,
      images,
    }

    const supabase = createClient()

    if (product) {
      const { error: updateError } = await supabase.from('products').update({ ...data, updated_at: new Date().toISOString() }).eq('id', product.id)
      if (updateError) { setError('Failed to update product'); setIsSubmitting(false); return }
      await supabase.from('product_variants').delete().eq('product_id', product.id)
      if (variants.length > 0) {
        await supabase.from('product_variants').insert(variants.map(v => ({ product_id: product.id, size: v.size, color: v.color, stock: v.stock })))
      }
    } else {
      const { data: newProduct, error: insertError } = await supabase.from('products').insert(data).select().single()
      if (insertError) { setError('Failed to create product'); setIsSubmitting(false); return }
      if (variants.length > 0 && newProduct) {
        await supabase.from('product_variants').insert(variants.map(v => ({ product_id: newProduct.id, size: v.size, color: v.color, stock: v.stock })))
      }
    }

    router.push('/admin/products')
    router.refresh()
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6 max-w-3xl">
      {/* Basic Info */}
      <div className="bg-card border border-border rounded-lg p-6 space-y-4">
        <h2 className="font-semibold text-foreground">Basic Information</h2>
        <div>
          <Label htmlFor="name">Product Name *</Label>
          <Input id="name" name="name" required defaultValue={product?.name} placeholder="Enter product name" className="mt-1.5" />
        </div>
        <div>
          <Label htmlFor="description">Description</Label>
          <Textarea id="description" name="description" defaultValue={product?.description || ''} placeholder="Product description" rows={4} className="mt-1.5" />
        </div>
        <div>
          <Label htmlFor="category_id">Category</Label>
          <select id="category_id" name="category_id" defaultValue={product?.category_id || ''} className="mt-1.5 w-full h-10 px-3 rounded-md border border-input bg-background text-foreground">
            <option value="">Select category</option>
            {categories.map((category) => (
              <option key={category.id} value={category.id}>{category.name}</option>
            ))}
          </select>
        </div>
      </div>

      {/* Pricing */}
      <div className="bg-card border border-border rounded-lg p-6 space-y-4">
        <h2 className="font-semibold text-foreground">Pricing</h2>
        <div className="grid sm:grid-cols-2 gap-4">
          <div>
            <Label htmlFor="price">Price (BDT) *</Label>
            <Input id="price" name="price" type="number" step="0.01" required defaultValue={product?.price} placeholder="0.00" className="mt-1.5" />
          </div>
          <div>
            <Label htmlFor="compare_at_price">Compare at Price (BDT)</Label>
            <Input id="compare_at_price" name="compare_at_price" type="number" step="0.01" defaultValue={product?.compare_at_price || ''} placeholder="Original price" className="mt-1.5" />          </div>
        </div>
      </div>

      {/* Images */}
      <div className="bg-card border border-border rounded-lg p-6 space-y-4">
        <h2 className="font-semibold text-foreground">Images</h2>
        {images.length > 0 && (
          <div className="flex flex-wrap gap-3">
            {images.map((image, i) => (
              <div key={i} className="relative w-24 h-28 rounded-lg overflow-hidden border border-border group">
                <Image src={image} alt={`Product ${i + 1}`} fill className="object-cover" />
                <button type="button" onClick={() => setImages(images.filter((_, idx) => idx !== i))}
                  className="absolute top-1 right-1 bg-black/60 rounded-full p-0.5 opacity-0 group-hover:opacity-100 transition-opacity">
                  <X className="h-3 w-3 text-white" />
                </button>
              </div>
            ))}
          </div>
        )}
        <div>
          <input ref={fileInputRef} type="file" accept="image/*" multiple onChange={handleImageUpload} className="hidden" />
          <Button type="button" variant="outline" onClick={() => fileInputRef.current?.click()} disabled={uploading} className="gap-2">
            {uploading ? <><Loader2 className="h-4 w-4 animate-spin" />Uploading...</> : <><Upload className="h-4 w-4" />Upload Images</>}
          </Button>
          <p className="text-xs text-muted-foreground mt-1.5">Multiple selection allowed.</p>
        </div>
      </div>

      {/* Variants */}
      <div className="bg-card border border-border rounded-lg p-6 space-y-4">
        <h2 className="font-semibold text-foreground">Variants (Size + Color + Stock)</h2>

        {variants.length > 0 && (
          <div className="space-y-2">
            <div className="grid grid-cols-5 gap-2 text-xs font-medium text-muted-foreground px-3">
              <span>Size</span><span>Color</span><span>Stock</span><span></span><span></span>
            </div>
            {variants.map((v, i) => (
              <div key={i} className="p-3 bg-secondary rounded-lg">
                {editingIndex === i && editForm ? (
                  <div className="grid grid-cols-5 gap-2 items-center">
                    <Input value={editForm.size} onChange={(e) => setEditForm({ ...editForm, size: e.target.value })} className="h-8 text-sm" />
                    <Input value={editForm.color} onChange={(e) => setEditForm({ ...editForm, color: e.target.value })} className="h-8 text-sm" />
                    <div className="flex items-center gap-1">
                      <button type="button" onClick={() => setEditForm({ ...editForm, stock: Math.max(0, editForm.stock - 1) })}
                        className="h-6 w-6 rounded border border-border flex items-center justify-center hover:bg-background">
                        <Minus className="h-3 w-3" />
                      </button>
                      <Input type="number" min={0} value={editForm.stock}
                        onChange={(e) => setEditForm({ ...editForm, stock: parseInt(e.target.value) || 0 })}
                        className="w-14 h-6 text-center text-sm px-1" />
                      <button type="button" onClick={() => setEditForm({ ...editForm, stock: editForm.stock + 1 })}
                        className="h-6 w-6 rounded border border-border flex items-center justify-center hover:bg-background">
                        <Plus className="h-3 w-3" />
                      </button>
                    </div>
                    <button type="button" onClick={saveEdit} className="text-green-600 hover:text-green-700 flex items-center justify-center">
                      <Check className="h-4 w-4" />
                    </button>
                    <button type="button" onClick={cancelEdit} className="text-muted-foreground hover:text-foreground flex items-center justify-center">
                      <X className="h-4 w-4" />
                    </button>
                  </div>
                ) : (
                  <div className="grid grid-cols-5 gap-2 items-center">
                    <span className="font-medium text-foreground text-sm">{v.size}</span>
                    <span className="text-foreground text-sm">{v.color}</span>
                    <div className="flex items-center gap-1">
                      <button type="button" onClick={() => updateStock(i, -1)}
                        className="h-6 w-6 rounded border border-border flex items-center justify-center hover:bg-background">
                        <Minus className="h-3 w-3" />
                      </button>
                      <span className="w-8 text-center text-sm font-medium">{v.stock}</span>
                      <button type="button" onClick={() => updateStock(i, 1)}
                        className="h-6 w-6 rounded border border-border flex items-center justify-center hover:bg-background">
                        <Plus className="h-3 w-3" />
                      </button>
                    </div>
                    <button type="button" onClick={() => startEdit(i)} className="text-muted-foreground hover:text-foreground flex items-center justify-center">
                      <Pencil className="h-4 w-4" />
                    </button>
                    <button type="button" onClick={() => removeVariant(i)} className="text-muted-foreground hover:text-destructive flex items-center justify-center">
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                )}
              </div>
            ))}
            <p className="text-sm text-muted-foreground pt-1">
              Total stock: <span className="font-medium text-foreground">{variants.reduce((sum, v) => sum + v.stock, 0)}</span>
            </p>
          </div>
        )}

        <div className="border border-dashed border-border rounded-lg p-4 space-y-3">
          <p className="text-sm font-medium text-foreground">Add New Variant</p>
          <div className="grid grid-cols-3 gap-3">
            <div>
              <Label className="text-xs">Size</Label>
              <Input value={newSize} onChange={(e) => setNewSize(e.target.value)} placeholder="e.g. M" className="mt-1 h-9"
                onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), addVariant())} />
            </div>
            <div>
              <Label className="text-xs">Color</Label>
              <Input value={newColor} onChange={(e) => setNewColor(e.target.value)} placeholder="e.g. Red" className="mt-1 h-9"
                onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), addVariant())} />
            </div>
            <div>
              <Label className="text-xs">Stock</Label>
              <Input type="number" min={0} value={newStock} onChange={(e) => setNewStock(parseInt(e.target.value) || 0)} className="mt-1 h-9"
                onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), addVariant())} />
            </div>
          </div>
          <Button type="button" variant="outline" onClick={addVariant} disabled={!newSize.trim() || !newColor.trim()} className="gap-2 w-full">
            <Plus className="h-4 w-4" />Add Variant
          </Button>
        </div>
      </div>

      {/* Status */}
      <div className="bg-card border border-border rounded-lg p-6 space-y-4">
        <h2 className="font-semibold text-foreground">Status</h2>
        <div className="flex items-center gap-6">
          <div className="flex items-center gap-2">
            <Checkbox id="is_active" name="is_active" defaultChecked={product?.is_active ?? true} />
            <Label htmlFor="is_active" className="font-normal">Active</Label>
          </div>
          <div className="flex items-center gap-2">
            <Checkbox id="is_featured" name="is_featured" defaultChecked={product?.is_featured ?? false} />
            <Label htmlFor="is_featured" className="font-normal">Featured</Label>
          </div>
        </div>
      </div>

      {error && <div className="bg-destructive/10 text-destructive p-4 rounded-lg text-sm">{error}</div>}

      <div className="flex gap-4">
        <Button type="submit" disabled={isSubmitting}>
          {isSubmitting ? <><Loader2 className="h-4 w-4 mr-2 animate-spin" />Saving...</> : product ? 'Update Product' : 'Create Product'}
        </Button>
        <Button type="button" variant="outline" onClick={() => router.back()}>Cancel</Button>
      </div>
    </form>
  )
}