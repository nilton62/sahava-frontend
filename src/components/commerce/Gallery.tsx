import { useState } from 'react'
import { ProductArt } from '@/components/ui/ProductArt'
import { cn } from '@/lib/utils'
import type { ProductImage } from '@/lib/types'

export function Gallery({
  label,
  variant,
  images,
  alt,
}: {
  label: string
  variant?: string
  images?: ProductImage[]
  alt: string
}) {
  const photoViews = (images ?? []).filter((image) => !image.url.startsWith('art:'))
  const [selected, setSelected] = useState(0)
  const current = photoViews[selected]

  return (
    <div>
      <div className="overflow-hidden rounded-2xl border border-line bg-white shadow-sm">
        {current ? (
          <img
            src={current.url}
            alt={current.alt}
            className="aspect-[4/3] w-full object-cover"
          />
        ) : (
          <ProductArt variant={variant} label={label} className="aspect-[4/3]" />
        )}
      </div>
      {photoViews.length > 1 && (
        <div className="mt-3 flex gap-3">
          {photoViews.map((image, index) => (
            <button
              key={image.id}
              type="button"
              aria-label={`${alt} — vista ${index + 1}`}
              aria-pressed={selected === index}
              onClick={() => setSelected(index)}
              className={cn(
                'w-16 overflow-hidden rounded-lg border transition-all',
                selected === index
                  ? 'border-brand-700 ring-2 ring-brand-700/25'
                  : 'border-line opacity-70 hover:opacity-100',
              )}
            >
              <img src={image.url} alt="" className="aspect-square w-full object-cover" />
            </button>
          ))}
        </div>
      )}
    </div>
  )
}