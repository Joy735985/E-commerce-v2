'use client'

import { useState, useRef } from 'react'
import Image from 'next/image'
import { Upload, Loader2, Save, Trash2, Plus, Pencil, X, Check } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { createClient } from '@/lib/supabase/client'

interface Slide {
  image: string
  text: string
  link: string
}

interface Highlight {
  icon: string
  title: string
  description: string
}

interface Props {
  settings: Record<string, string>
}

export function HeroSettings({ settings }: Props) {
  const [heroTitle, setHeroTitle] = useState(settings.hero_title || '')
  const [heroSubtitle, setHeroSubtitle] = useState(settings.hero_subtitle || '')
  const [announcementText, setAnnouncementText] = useState(settings.announcement_text || '')
  const [announcementEnabled, setAnnouncementEnabled] = useState(settings.announcement_enabled === 'true')
  const [popupImage, setPopupImage] = useState(settings.popup_image || '')
  const [popupEnabled, setPopupEnabled] = useState(settings.popup_enabled === 'true')
  const [freeShippingMinAmount, setFreeShippingMinAmount] = useState(settings.free_shipping_min_amount || '2000')
  const [freeShippingMinItems, setFreeShippingMinItems] = useState(settings.free_shipping_min_items || '3')
  const [freeShippingAmountEnabled, setFreeShippingAmountEnabled] = useState(settings.free_shipping_amount_enabled !== 'false')
  const [freeShippingItemsEnabled, setFreeShippingItemsEnabled] = useState(settings.free_shipping_items_enabled !== 'false')
  const [highlights, setHighlights] = useState<Highlight[]>(() => {
    try { return JSON.parse(settings.product_highlights || '[]') } catch { return [] }
  })
  const [slides, setSlides] = useState<Slide[]>(() => {
    try { return JSON.parse(settings.hero_slides || '[]') } catch { return [] }
  })
  const [editingHighlight, setEditingHighlight] = useState<number | null>(null)
  const [editHighlightForm, setEditHighlightForm] = useState<Highlight | null>(null)
  const [newHighlight, setNewHighlight] = useState<Highlight>({ icon: 'check', title: '', description: '' })
  const [showAddHighlight, setShowAddHighlight] = useState(false)
  const [uploadingSlide, setUploadingSlide] = useState<number | null>(null)
  const [popupUploading, setPopupUploading] = useState(false)
  const [saving, setSaving] = useState(false)
  const [success, setSuccess] = useState(false)
  const slideFileRefs = useRef<(HTMLInputElement | null)[]>([])
  const popupFileInputRef = useRef<HTMLInputElement>(null)

  const handleSlideImageUpload = async (e: React.ChangeEvent<HTMLInputElement>, index: number) => {
    const file = e.target.files?.[0]
    if (!file) return
    setUploadingSlide(index)
    const supabase = createClient()
    const ext = file.name.split('.').pop()
    const fileName = `slide-${index}-${Date.now()}.${ext}`
    const { error } = await supabase.storage.from('site').upload(fileName, file, { upsert: true })
    if (!error) {
      const { data } = supabase.storage.from('site').getPublicUrl(fileName)
      setSlides(slides.map((s, i) => i === index ? { ...s, image: data.publicUrl } : s))
    }
    setUploadingSlide(null)
    if (slideFileRefs.current[index]) slideFileRefs.current[index]!.value = ''
  }

  const handlePopupUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    setPopupUploading(true)
    const supabase = createClient()
    const ext = file.name.split('.').pop()
    const fileName = `popup-${Date.now()}.${ext}`
    const { error } = await supabase.storage.from('site').upload(fileName, file, { upsert: true })
    if (!error) {
      const { data } = supabase.storage.from('site').getPublicUrl(fileName)
      setPopupImage(data.publicUrl)
    }
    setPopupUploading(false)
    if (popupFileInputRef.current) popupFileInputRef.current.value = ''
  }

  const handleSave = async () => {
    setSaving(true)
    setSuccess(false)
    const supabase = createClient()
    await Promise.all([
      supabase.from('site_settings').upsert({ key: 'hero_title', value: heroTitle, updated_at: new Date().toISOString() }),
      supabase.from('site_settings').upsert({ key: 'hero_subtitle', value: heroSubtitle, updated_at: new Date().toISOString() }),
      supabase.from('site_settings').upsert({ key: 'announcement_text', value: announcementText, updated_at: new Date().toISOString() }),
      supabase.from('site_settings').upsert({ key: 'announcement_enabled', value: String(announcementEnabled), updated_at: new Date().toISOString() }),
      supabase.from('site_settings').upsert({ key: 'popup_image', value: popupImage, updated_at: new Date().toISOString() }),
      supabase.from('site_settings').upsert({ key: 'popup_enabled', value: String(popupEnabled), updated_at: new Date().toISOString() }),
      supabase.from('site_settings').upsert({ key: 'free_shipping_min_amount', value: freeShippingMinAmount, updated_at: new Date().toISOString() }),
      supabase.from('site_settings').upsert({ key: 'free_shipping_min_items', value: freeShippingMinItems, updated_at: new Date().toISOString() }),
      supabase.from('site_settings').upsert({ key: 'free_shipping_amount_enabled', value: String(freeShippingAmountEnabled), updated_at: new Date().toISOString() }),
      supabase.from('site_settings').upsert({ key: 'free_shipping_items_enabled', value: String(freeShippingItemsEnabled), updated_at: new Date().toISOString() }),
      supabase.from('site_settings').upsert({ key: 'product_highlights', value: JSON.stringify(highlights), updated_at: new Date().toISOString() }),
      supabase.from('site_settings').upsert({ key: 'hero_slides', value: JSON.stringify(slides), updated_at: new Date().toISOString() }),
    ])
    setSaving(false)
    setSuccess(true)
    setTimeout(() => setSuccess(false), 3000)
  }

  const addHighlight = () => {
    if (!newHighlight.title.trim()) return
    setHighlights([...highlights, newHighlight])
    setNewHighlight({ icon: 'check', title: '', description: '' })
    setShowAddHighlight(false)
  }

  const removeHighlight = (index: number) => setHighlights(highlights.filter((_, i) => i !== index))

  const startEditHighlight = (index: number) => {
    setEditingHighlight(index)
    setEditHighlightForm({ ...highlights[index] })
  }

  const saveEditHighlight = () => {
    if (editingHighlight === null || !editHighlightForm) return
    setHighlights(highlights.map((h, i) => i === editingHighlight ? editHighlightForm : h))
    setEditingHighlight(null)
    setEditHighlightForm(null)
  }

  const Toggle = ({ enabled, onToggle }: { enabled: boolean; onToggle: () => void }) => (
    <button type="button" onClick={onToggle}
      className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${enabled ? 'bg-foreground' : 'bg-muted-foreground/30'}`}>
      <span className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${enabled ? 'translate-x-6' : 'translate-x-1'}`} />
    </button>
  )

  return (
    <div className="max-w-2xl space-y-6">

      {/* Hero Slides */}
      <div className="bg-card border border-border rounded-lg p-6 space-y-4">
        <h2 className="font-semibold text-foreground">Hero Slider</h2>
        <p className="text-xs text-muted-foreground">3 slides — each with image, text and link.</p>

        <div className="space-y-4">
          {slides.map((slide, i) => (
            <div key={i} className="border border-border rounded-lg p-4 space-y-3">
              <p className="font-medium text-foreground text-sm">Slide {i + 1}</p>

              {slide.image ? (
                <div className="relative w-full aspect-video rounded-lg overflow-hidden bg-muted">
                  <Image src={slide.image} alt={`Slide ${i + 1}`} fill className="object-cover" />
                  <button
                    type="button"
                    onClick={() => setSlides(slides.map((s, idx) => idx === i ? { ...s, image: '' } : s))}
                    className="absolute top-2 right-2 bg-black/60 hover:bg-black/80 rounded-full p-1.5 transition-colors"
                  >
                    <Trash2 className="h-3.5 w-3.5 text-white" />
                  </button>
                </div>
              ) : (
                <div className="w-full aspect-video rounded-lg bg-muted flex items-center justify-center border-2 border-dashed border-border">
                  <p className="text-muted-foreground text-xs">No image</p>
                </div>
              )}

              <input
                ref={(el) => { slideFileRefs.current[i] = el }}
                type="file"
                accept="image/*"
                onChange={(e) => handleSlideImageUpload(e, i)}
                className="hidden"
              />
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => slideFileRefs.current[i]?.click()}
                disabled={uploadingSlide === i}
                className="gap-2"
              >
                {uploadingSlide === i
                  ? <><Loader2 className="h-4 w-4 animate-spin" />Uploading...</>
                  : <><Upload className="h-4 w-4" />Upload Image</>
                }
              </Button>

              <div>
                <Label className="text-xs">Text</Label>
                <Input
                  value={slide.text}
                  onChange={(e) => setSlides(slides.map((s, idx) => idx === i ? { ...s, text: e.target.value } : s))}
                  placeholder="e.g. Buy Embroidery Panjabi"
                  className="mt-1 h-9"
                />
              </div>
              <div>
                <Label className="text-xs">Link</Label>
                <Input
                  value={slide.link}
                  onChange={(e) => setSlides(slides.map((s, idx) => idx === i ? { ...s, link: e.target.value } : s))}
                  placeholder="e.g. /category/embroidery-panjabi"
                  className="mt-1 h-9"
                />
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Free Shipping Rules */}
      <div className="bg-card border border-border rounded-lg p-6 space-y-4">
        <h2 className="font-semibold text-foreground">Free Shipping Rules</h2>
        <p className="text-xs text-muted-foreground">Enable one or both. Customer gets free shipping if any enabled condition is met.</p>

        <div className="border border-border rounded-lg p-4 space-y-3">
          <div className="flex items-center justify-between">
            <div>
              <p className="font-medium text-foreground text-sm">Min Order Amount</p>
              <p className="text-xs text-muted-foreground">Free shipping when order exceeds this amount</p>
            </div>
            <Toggle enabled={freeShippingAmountEnabled} onToggle={() => setFreeShippingAmountEnabled(!freeShippingAmountEnabled)} />
          </div>
          {freeShippingAmountEnabled && (
            <div>
              <Label>Amount (BDT)</Label>
              <Input type="text" value={freeShippingMinAmount} onChange={(e) => setFreeShippingMinAmount(e.target.value)} className="mt-1.5" placeholder="2000" />
            </div>
          )}
        </div>

        <div className="border border-border rounded-lg p-4 space-y-3">
          <div className="flex items-center justify-between">
            <div>
              <p className="font-medium text-foreground text-sm">Min Item Count</p>
              <p className="text-xs text-muted-foreground">Free shipping when cart has more than this many items</p>
            </div>
            <Toggle enabled={freeShippingItemsEnabled} onToggle={() => setFreeShippingItemsEnabled(!freeShippingItemsEnabled)} />
          </div>
          {freeShippingItemsEnabled && (
            <div>
              <Label>Item Count</Label>
              <Input type="text" value={freeShippingMinItems} onChange={(e) => setFreeShippingMinItems(e.target.value)} className="mt-1.5" placeholder="3" />
            </div>
          )}
        </div>
      </div>

      {/* Product Highlights */}
      <div className="bg-card border border-border rounded-lg p-6 space-y-4">
        <h2 className="font-semibold text-foreground">Product Page Highlights</h2>
        <p className="text-xs text-muted-foreground">These show below the Add to Cart button. Use {'{amount}'} and {'{items}'} as placeholders.</p>

        <div className="space-y-2">
          {highlights.map((h, i) => (
            <div key={i} className="p-3 bg-secondary rounded-lg">
              {editingHighlight === i && editHighlightForm ? (
                <div className="space-y-2">
                  <Input value={editHighlightForm.title} onChange={(e) => setEditHighlightForm({ ...editHighlightForm, title: e.target.value })} placeholder="Title" className="h-8 text-sm" />
                  <Input value={editHighlightForm.description} onChange={(e) => setEditHighlightForm({ ...editHighlightForm, description: e.target.value })} placeholder="Description" className="h-8 text-sm" />
                  <div className="flex gap-2">
                    <Button type="button" size="sm" onClick={saveEditHighlight} className="gap-1"><Check className="h-3 w-3" />Save</Button>
                    <Button type="button" size="sm" variant="outline" onClick={() => { setEditingHighlight(null); setEditHighlightForm(null) }}>Cancel</Button>
                  </div>
                </div>
              ) : (
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="font-medium text-foreground text-sm">{h.title}</p>
                    <p className="text-xs text-muted-foreground mt-0.5">{h.description}</p>
                  </div>
                  <div className="flex gap-1 flex-shrink-0">
                    <button onClick={() => startEditHighlight(i)} className="p-1 rounded hover:bg-background text-muted-foreground hover:text-foreground">
                      <Pencil className="h-3.5 w-3.5" />
                    </button>
                    <button onClick={() => removeHighlight(i)} className="p-1 rounded hover:bg-destructive/10 text-muted-foreground hover:text-destructive">
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>

        {showAddHighlight ? (
          <div className="border border-dashed border-border rounded-lg p-4 space-y-3">
            <p className="text-sm font-medium text-foreground">Add Highlight</p>
            <Input value={newHighlight.title} onChange={(e) => setNewHighlight({ ...newHighlight, title: e.target.value })} placeholder="Title" className="h-9" />
            <Input value={newHighlight.description} onChange={(e) => setNewHighlight({ ...newHighlight, description: e.target.value })} placeholder="Description e.g. On orders over BDT {amount}" className="h-9" />
            <div className="flex gap-2">
              <Button type="button" size="sm" onClick={addHighlight} disabled={!newHighlight.title.trim()} className="gap-1"><Plus className="h-3 w-3" />Add</Button>
              <Button type="button" size="sm" variant="outline" onClick={() => setShowAddHighlight(false)}>Cancel</Button>
            </div>
          </div>
        ) : (
          <Button type="button" variant="outline" size="sm" onClick={() => setShowAddHighlight(true)} className="gap-2">
            <Plus className="h-4 w-4" />Add Highlight
          </Button>
        )}
      </div>

      {/* Top Bar Ad */}
      <div className="bg-card border border-border rounded-lg p-6 space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="font-semibold text-foreground">Top Bar Ad</h2>
          <Toggle enabled={announcementEnabled} onToggle={() => setAnnouncementEnabled(!announcementEnabled)} />
        </div>
        <p className="text-xs text-muted-foreground">{announcementEnabled ? 'Visible on homepage' : 'Hidden from homepage'}</p>
        <div>
          <Label>Ad Text</Label>
          <Input value={announcementText} onChange={(e) => setAnnouncementText(e.target.value)} className="mt-1.5" placeholder="Enter announcement text..." disabled={!announcementEnabled} />
        </div>
        {announcementEnabled && announcementText && (
          <div className="bg-primary text-primary-foreground rounded p-3 text-sm text-center">
            Preview: {announcementText}
          </div>
        )}
      </div>

      {/* Popup Ad */}
      <div className="bg-card border border-border rounded-lg p-6 space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="font-semibold text-foreground">Popup Ad</h2>
          <Toggle enabled={popupEnabled} onToggle={() => setPopupEnabled(!popupEnabled)} />
        </div>
        <p className="text-xs text-muted-foreground">{popupEnabled ? 'Popup will show when customer visits homepage' : 'Popup is disabled'}</p>
        {popupImage ? (
          <div className="relative w-48 h-48 rounded-lg overflow-hidden bg-muted">
            <Image src={popupImage} alt="Popup Ad" fill className="object-cover" />
            <button onClick={() => setPopupImage('')} className="absolute top-2 right-2 bg-black/60 hover:bg-black/80 rounded-full p-1.5 transition-colors">
              <Trash2 className="h-3.5 w-3.5 text-white" />
            </button>
          </div>
        ) : (
          <div className="w-48 h-48 rounded-lg bg-muted flex items-center justify-center border-2 border-dashed border-border">
            <p className="text-muted-foreground text-xs text-center px-4">No image selected</p>
          </div>
        )}
        <div>
          <input ref={popupFileInputRef} type="file" accept="image/*" onChange={handlePopupUpload} className="hidden" />
          <Button type="button" variant="outline" onClick={() => popupFileInputRef.current?.click()} disabled={popupUploading} className="gap-2">
            {popupUploading ? <><Loader2 className="h-4 w-4 animate-spin" />Uploading...</> : <><Upload className="h-4 w-4" />Upload Popup Image</>}
          </Button>
          <p className="text-xs text-muted-foreground mt-1.5">Recommended: square image (800x800px)</p>
        </div>
      </div>

      {success && (
        <div className="bg-green-50 border border-green-200 text-green-700 p-4 rounded-lg text-sm font-medium">
          Settings saved successfully!
        </div>
      )}

      <Button onClick={handleSave} disabled={saving} className="gap-2">
        {saving ? <><Loader2 className="h-4 w-4 animate-spin" />Saving...</> : <><Save className="h-4 w-4" />Save Settings</>}
      </Button>
    </div>
  )
}