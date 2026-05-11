import Link from 'next/link'
import Image from 'next/image'
import { createClient } from '@/lib/supabase/server'
import { ProductCard } from '@/components/store/product-card'
import { HeroSlider } from '@/components/store/hero-slider'

export const revalidate = 60

async function getSiteSettings() {
  const supabase = await createClient()
  const { data } = await supabase.from('site_settings').select('*')
  const settings: Record<string, string> = {}
  data?.forEach((row: { key: string; value: string }) => { settings[row.key] = row.value })
  return settings
}

async function getAllProducts() {
  const supabase = await createClient()
  const { data } = await supabase
    .from('products')
    .select('*, category:categories(*)')
    .eq('is_active', true)
    .order('created_at', { ascending: false })
  return data || []
}

export default async function HomePage() {
  const [siteSettings, products] = await Promise.all([
    getSiteSettings(),
    getAllProducts(),
  ])

  let heroSlides = []
  try {
    heroSlides = JSON.parse(siteSettings.hero_slides || '[]')
  } catch {
    heroSlides = []
  }

  // fallback single slide
  if (heroSlides.length === 0 && siteSettings.hero_image) {
    heroSlides = [{
      image: siteSettings.hero_image,
      text: siteSettings.hero_title || 'Elevate Your Style',
      link: '/',
    }]
  }

  return (
    <div>
      {/* Hero Slider */}
      <HeroSlider slides={heroSlides} />

      {/* All Products */}
      {products.length > 0 && (
        <section className="py-12 lg:py-16">
          <div className="container mx-auto px-4">
            <h2 className="font-serif text-3xl lg:text-4xl font-bold text-foreground mb-8 text-center">
              Our Collection
            </h2>
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 lg:gap-6">
              {products.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          </div>
        </section>
      )}
    </div>
  )
}