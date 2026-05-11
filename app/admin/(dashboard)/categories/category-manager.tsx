'use client'

import { useState, useRef } from 'react'
import Image from 'next/image'
import { useRouter } from 'next/navigation'
import { FolderOpen, Plus, Pencil, Trash2, X, Loader2, Upload } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { createClient } from '@/lib/supabase/client'

interface Category {
  id: string
  name: string
  slug: string
  description: string | null
  image_url: string | null
}

interface Props {
  categories: Category[]
  productCounts: Record<string, number>
}

function slugify(text: string) {
  return text.toLowerCase().replace(/\s+/g, '-').replace(/[^\w-]/g, '')
}

export function CategoryManager({ categories: initial, productCounts }: Props) {
  const router = useRouter()
  const [categories, setCategories] = useState(initial)
  const [showForm, setShowForm] = useState(false)
  const [editing, setEditing] = useState<Category | null>(null)
  const [loading, setLoading] = useState(false)
  const [uploading, setUploading] = useState(false)
  const [deleting, setDeleting] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [form, setForm] = useState({ name: '', slug: '', description: '', image_url: '' })
  const fileInputRef = useRef<HTMLInputElement>(null)

  const openCreate = () => {
    setEditing(null)
    setForm({ name: '', slug: '', description: '', image_url: '' })
    setError(null)
    setShowForm(true)
  }

  const openEdit = (cat: Category) => {
    setEditing(cat)
    setForm({
      name: cat.name,
      slug: cat.slug,
      description: cat.description || '',
      image_url: cat.image_url || '',
    })
    setError(null)
    setShowForm(true)
  }

  const handleNameChange = (name: string) => {
    setForm((f) => ({ ...f, name, slug: editing ? f.slug : slugify(name) }))
  }

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    setUploading(true)
    const supabase = createClient()
    const ext = file.name.split('.').pop()
    const fileName = `category-${Date.now()}.${ext}`
    const { error: uploadError } = await supabase.storage.from('site').upload(fileName, file, { upsert: true })
    if (!uploadError) {
      const { data } = supabase.storage.from('site').getPublicUrl(fileName)
      setForm((f) => ({ ...f, image_url: data.publicUrl }))
    }
    setUploading(false)
    if (fileInputRef.current) fileInputRef.current.value = ''
  }

  const handleSubmit = async () => {
    if (!form.name.trim() || !form.slug.trim()) {
      setError('Name and slug are required')
      return
    }
    setLoading(true)
    setError(null)
    const supabase = createClient()

    const payload = {
      name: form.name,
      slug: form.slug,
      description: form.description || null,
      image_url: form.image_url || null,
    }

    if (editing) {
      const { error: err } = await supabase.from('categories').update(payload).eq('id', editing.id)
      if (err) { setError(err.message); setLoading(false); return }
      setCategories((prev) => prev.map((c) => c.id === editing.id ? { ...c, ...payload } : c))
    } else {
      const { data, error: err } = await supabase.from('categories').insert(payload).select().single()
      if (err) { setError(err.message); setLoading(false); return }
      setCategories((prev) => [...prev, data])
    }

    setLoading(false)
    setShowForm(false)
    router.refresh()
  }

  const handleDelete = async (id: string) => {
    if (!confirm('Delete this category?')) return
    setDeleting(id)
    const supabase = createClient()
    await supabase.from('categories').delete().eq('id', id)
    setCategories((prev) => prev.filter((c) => c.id !== id))
    setDeleting(null)
    router.refresh()
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-8">
        <h1 className="font-serif text-2xl lg:text-3xl font-bold text-foreground">Categories</h1>
        <Button onClick={openCreate} className="gap-2">
          <Plus className="h-4 w-4" />Add Category
        </Button>
      </div>

      {/* Modal */}
      {showForm && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-card border border-border rounded-lg w-full max-w-md p-6 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-lg font-semibold">{editing ? 'Edit Category' : 'New Category'}</h2>
              <button onClick={() => setShowForm(false)}>
                <X className="h-5 w-5 text-muted-foreground hover:text-foreground" />
              </button>
            </div>

            <div className="space-y-4">
              <div>
                <Label>Name *</Label>
                <Input value={form.name} onChange={(e) => handleNameChange(e.target.value)} placeholder="e.g. Men" className="mt-1.5" />
              </div>
              <div>
                <Label>Slug *</Label>
                <Input value={form.slug} onChange={(e) => setForm((f) => ({ ...f, slug: e.target.value }))} placeholder="e.g. men" className="mt-1.5" />
              </div>
              <div>
                <Label>Description</Label>
                <Input value={form.description} onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))} placeholder="Optional" className="mt-1.5" />
              </div>

              {/* Image Upload */}
              <div>
                <Label>Image</Label>
                {form.image_url ? (
                  <div className="relative mt-1.5 w-full aspect-video rounded-lg overflow-hidden bg-muted">
                    <Image src={form.image_url} alt="Category" fill className="object-cover" />
                    <button
                      type="button"
                      onClick={() => setForm((f) => ({ ...f, image_url: '' }))}
                      className="absolute top-2 right-2 bg-black/60 hover:bg-black/80 rounded-full p-1.5 transition-colors"
                    >
                      <Trash2 className="h-3.5 w-3.5 text-white" />
                    </button>
                  </div>
                ) : (
                  <div className="mt-1.5 w-full aspect-video rounded-lg bg-muted flex items-center justify-center border-2 border-dashed border-border">
                    <p className="text-muted-foreground text-xs">No image selected</p>
                  </div>
                )}
                <input ref={fileInputRef} type="file" accept="image/*" onChange={handleImageUpload} className="hidden" />
                <Button type="button" variant="outline" size="sm" onClick={() => fileInputRef.current?.click()} disabled={uploading} className="gap-2 mt-2">
                  {uploading ? <><Loader2 className="h-4 w-4 animate-spin" />Uploading...</> : <><Upload className="h-4 w-4" />Upload Image</>}
                </Button>
              </div>

              {error && <p className="text-sm text-destructive bg-destructive/10 p-3 rounded-lg">{error}</p>}

              <div className="flex gap-3 pt-2">
                <Button variant="outline" className="flex-1" onClick={() => setShowForm(false)}>Cancel</Button>
                <Button className="flex-1" onClick={handleSubmit} disabled={loading}>
                  {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : editing ? 'Save' : 'Create'}
                </Button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Grid */}
      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
        {categories.map((category) => (
          <div key={category.id} className="bg-card border border-border rounded-lg overflow-hidden">
            <div className="relative aspect-video bg-muted">
              {category.image_url ? (
                <Image src={category.image_url} alt={category.name} fill className="object-cover" />
              ) : (
                <div className="w-full h-full flex items-center justify-center">
                  <FolderOpen className="h-12 w-12 text-muted-foreground" />
                </div>
              )}
            </div>
            <div className="p-4">
              <div className="flex items-start justify-between">
                <div>
                  <h3 className="font-semibold text-foreground">{category.name}</h3>
                  {category.description && <p className="text-sm text-muted-foreground mt-1">{category.description}</p>}
                  <p className="text-sm text-muted-foreground mt-1">{productCounts[category.id] || 0} products</p>
                </div>
                <div className="flex gap-2">
                  <button onClick={() => openEdit(category)}
                    className="p-1.5 rounded hover:bg-secondary text-muted-foreground hover:text-foreground">
                    <Pencil className="h-4 w-4" />
                  </button>
                  <button onClick={() => handleDelete(category.id)} disabled={deleting === category.id}
                    className="p-1.5 rounded hover:bg-destructive/10 text-muted-foreground hover:text-destructive">
                    {deleting === category.id ? <Loader2 className="h-4 w-4 animate-spin" /> : <Trash2 className="h-4 w-4" />}
                  </button>
                </div>
              </div>
            </div>
          </div>
        ))}
        {categories.length === 0 && (
          <div className="col-span-full text-center py-12 text-muted-foreground">
            No categories yet. Click "Add Category" to create one.
          </div>
        )}
      </div>
    </div>
  )
}