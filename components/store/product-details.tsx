'use client'

import { useState } from 'react'
import Image from 'next/image'
import { ShoppingBag, Minus, Plus, Check } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { useCartStore } from '@/lib/store/cart'
import type { Product } from '@/lib/types'

interface ProductVariant {
  size: string
  color: string
  stock: number
}

interface Highlight {
  icon: string
  title: string
  description: string
}

interface ProductDetailsProps {
  product: Product
  variants: ProductVariant[]
  highlights: Highlight[]
}

export function ProductDetails({ product, variants, highlights }: ProductDetailsProps) {
  const [selectedImage, setSelectedImage] = useState(0)
  const [selectedSize, setSelectedSize] = useState<string | null>(product.sizes[0] || null)
  const [selectedColor, setSelectedColor] = useState<string | null>(product.colors[0] || null)
  const [quantity, setQuantity] = useState(1)
  const { addItem } = useCartStore()

  const formatPrice = (price: number) =>
    new Intl.NumberFormat('en-BD', { style: 'currency', currency: 'BDT', minimumFractionDigits: 0 }).format(price)

  const discount = product.compare_at_price
    ? Math.round(((product.compare_at_price - product.price) / product.compare_at_price) * 100)
    : 0

  const currentVariant = variants.find(v => v.size === selectedSize && v.color === selectedColor)
  const currentStock = currentVariant?.stock ?? (variants.length === 0 ? product.stock : 0)

  const isSizeAvailable = (size: string) =>
    variants.length === 0 || variants.some(v => v.size === size && v.stock > 0)

  const isColorAvailableForSize = (color: string) =>
    !selectedSize || variants.length === 0 ||
    variants.some(v => v.size === selectedSize && v.color === color && v.stock > 0)

  const handleSizeSelect = (size: string) => {
    setSelectedSize(size)
    setQuantity(1)
    if (variants.length > 0) {
      const availableColor = variants.find(v => v.size === size && v.stock > 0)?.color
      if (availableColor) setSelectedColor(availableColor)
    }
  }

  const handleColorSelect = (color: string) => {
    setSelectedColor(color)
    setQuantity(1)
  }

  const handleAddToCart = () => {
    addItem(product, quantity, selectedSize, selectedColor)
    setQuantity(1)
  }

  const isOutOfStock = currentStock === 0

  return (
    <div className="grid lg:grid-cols-2 gap-8 lg:gap-12">
      {/* Image Gallery */}
      <div className="space-y-4">
        <div className="relative aspect-[3/4] bg-muted rounded-lg overflow-hidden">
          {product.images[selectedImage] ? (
            <Image src={product.images[selectedImage]} alt={product.name} fill className="object-cover" priority />
          ) : (
            <div className="w-full h-full flex items-center justify-center">
              <ShoppingBag className="h-16 w-16 text-muted-foreground" />
            </div>
          )}
          {discount > 0 && (
            <div className="absolute top-4 left-4 bg-destructive text-destructive-foreground px-3 py-1 text-sm font-semibold rounded">
              -{discount}%
            </div>
          )}
        </div>
        {product.images.length > 1 && (
          <div className="flex gap-3">
            {product.images.map((image, index) => (
              <button key={index} onClick={() => setSelectedImage(index)}
                className={`relative w-20 h-24 rounded-md overflow-hidden border-2 transition-colors ${
                  selectedImage === index ? 'border-accent' : 'border-transparent hover:border-muted-foreground/50'
                }`}>
                <Image src={image} alt={`${product.name} ${index + 1}`} fill className="object-cover" />
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Product Info */}
      <div className="space-y-6">
        <div>
          <h1 className="font-serif text-3xl lg:text-4xl font-bold text-foreground">{product.name}</h1>
          <div className="flex items-center gap-3 mt-4">
            <span className="text-2xl font-bold text-foreground">{formatPrice(product.price)}</span>
            {product.compare_at_price && (
              <span className="text-lg text-muted-foreground line-through">{formatPrice(product.compare_at_price)}</span>
            )}
            {discount > 0 && (
              <span className="bg-destructive/10 text-destructive px-2 py-1 text-sm font-medium rounded">Save {discount}%</span>
            )}
          </div>
        </div>

        {product.description && (
          <p className="text-muted-foreground leading-relaxed">{product.description}</p>
        )}

        {/* Size Selection */}
        {product.sizes.length > 0 && (
          <div>
            <h3 className="font-medium text-foreground mb-3">Size</h3>
            <div className="flex flex-wrap gap-2">
              {product.sizes.map((size) => {
                const available = isSizeAvailable(size)
                return (
                  <button key={size} onClick={() => available && handleSizeSelect(size)} disabled={!available}
                    className={`px-4 py-2 border rounded-md text-sm font-medium transition-colors ${
                      selectedSize === size
                        ? 'border-foreground bg-foreground text-background'
                        : available
                        ? 'border-border hover:border-foreground text-foreground'
                        : 'border-border text-muted-foreground opacity-40 cursor-not-allowed line-through'
                    }`}>
                    {size}
                  </button>
                )
              })}
            </div>
          </div>
        )}

        {/* Color Selection */}
        {product.colors.length > 0 && (
          <div>
            <h3 className="font-medium text-foreground mb-3">
              Color: <span className="font-normal text-muted-foreground">{selectedColor}</span>
            </h3>
            <div className="flex flex-wrap gap-2">
              {product.colors.map((color) => {
                const available = isColorAvailableForSize(color)
                return (
                  <button key={color} onClick={() => available && handleColorSelect(color)} disabled={!available}
                    className={`px-4 py-2 border rounded-md text-sm font-medium transition-colors flex items-center gap-2 ${
                      selectedColor === color
                        ? 'border-foreground bg-foreground text-background'
                        : available
                        ? 'border-border hover:border-foreground text-foreground'
                        : 'border-border text-muted-foreground opacity-40 cursor-not-allowed line-through'
                    }`}>
                    {selectedColor === color && <Check className="h-4 w-4" />}
                    {color}
                  </button>
                )
              })}
            </div>
          </div>
        )}

        {/* Stock indicator */}
        {selectedSize && selectedColor && (
          <div className="text-sm">
            {currentStock === 0 ? (
              <span className="text-destructive font-medium">Out of stock for this variant</span>
            ) : currentStock <= 5 ? (
              <span className="text-orange-500 font-medium">Only {currentStock} left!</span>
            ) : (
              <span className="text-green-600 font-medium">{currentStock} in stock</span>
            )}
          </div>
        )}

        {/* Quantity */}
        <div>
          <h3 className="font-medium text-foreground mb-3">Quantity</h3>
          <div className="flex items-center gap-3">
            <Button variant="outline" size="icon" onClick={() => setQuantity(Math.max(1, quantity - 1))} disabled={quantity <= 1}>
              <Minus className="h-4 w-4" />
            </Button>
            <span className="w-12 text-center font-medium">{quantity}</span>
            <Button variant="outline" size="icon" onClick={() => setQuantity(quantity + 1)} disabled={quantity >= currentStock}>
              <Plus className="h-4 w-4" />
            </Button>
          </div>
        </div>

        {/* Add to Cart */}
        <Button size="lg" className="w-full" onClick={handleAddToCart} disabled={isOutOfStock}>
          <ShoppingBag className="h-5 w-5 mr-2" />
          {isOutOfStock ? 'Out of Stock' : 'Add to Bag'}
        </Button>

        {/* Dynamic Highlights */}
        {highlights.length > 0 && (
          <div className="border-t border-border pt-6 space-y-4">
            {highlights.map((h, i) => (
              <div key={i} className="flex items-start gap-3">
                <Check className="h-5 w-5 text-accent flex-shrink-0 mt-0.5" />
                <div>
                  <p className="font-medium text-foreground">{h.title}</p>
                  <p className="text-sm text-muted-foreground">{h.description}</p>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}