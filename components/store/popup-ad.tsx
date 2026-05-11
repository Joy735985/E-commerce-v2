'use client'

import { useState, useEffect } from 'react'
import Image from 'next/image'
import { X } from 'lucide-react'

interface Props {
  image: string
  enabled: boolean
}

export function PopupAd({ image, enabled }: Props) {
  const [visible, setVisible] = useState(false)

  useEffect(() => {
    if (enabled && image) {
      const timer = setTimeout(() => setVisible(true), 500)
      return () => clearTimeout(timer)
    }
  }, [enabled, image])

  if (!visible) return null

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50">
      <div className="relative">
        {/* Close button outside top-right corner */}
        <button
          onClick={() => setVisible(false)}
          className="absolute -top-3 -right-3 z-10 bg-white rounded-full p-1 shadow-lg hover:bg-gray-100 transition-colors"
        >
          <X className="h-5 w-5 text-gray-800" />
        </button>

        {/* Square popup image */}
        <div className="relative w-72 h-72 sm:w-96 sm:h-96 rounded-lg overflow-hidden shadow-2xl">
          <Image
            src={image}
            alt="Advertisement"
            fill
            className="object-cover"
          />
        </div>
      </div>
    </div>
  )
}