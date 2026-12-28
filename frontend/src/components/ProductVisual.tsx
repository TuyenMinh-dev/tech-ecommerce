import { useState } from 'react'

interface ProductVisualProps {
  category: string
  brand?: string
  imageUrl?: string
  alt?: string
  size?: 'sm' | 'lg'
}

const BRAND_ACCENT: Record<string, string> = {
  AMD: '#ef4444',
  Intel: '#2563eb',
  ASUS: '#0ea5e9',
  MSI: '#dc2626',
  Gigabyte: '#f97316',
  Corsair: '#eab308',
  Samsung: '#1d4ed8',
  Kingston: '#e11d48',
  DeepCool: '#14b8a6',
}

export function ProductVisual({
  category,
  brand = '',
  imageUrl,
  alt = 'Linh kiện PC',
  size = 'sm',
}: ProductVisualProps) {
  const [imgFailed, setImgFailed] = useState(false)
  const accent = BRAND_ACCENT[brand] || '#2563eb'
  const cat = category.toUpperCase()
  const dim = size === 'lg' ? 148 : 96

  if (imageUrl && !imgFailed) {
    return (
      <div className={`product-visual photo ${size === 'lg' ? 'lg' : ''}`}>
        <img
          src={imageUrl}
          alt={alt}
          className="product-photo"
          onError={() => setImgFailed(true)}
        />
      </div>
    )
  }

  return (
    <div className={`product-visual ${size === 'lg' ? 'lg' : ''}`} style={{ ['--accent' as string]: accent }}>
      <span className="visual-glow" />
      {cat === 'CPU' && (
        <svg width={dim} height={dim} viewBox="0 0 120 120" fill="none" aria-hidden="true">
          <rect x="22" y="22" width="76" height="76" rx="10" fill="#1e293b" stroke={accent} strokeWidth="2.5" />
          <rect x="34" y="34" width="52" height="52" rx="6" fill="#0f172a" stroke="#94a3b8" strokeWidth="1.5" />
          <rect x="45" y="45" width="30" height="30" rx="4" fill={accent} fillOpacity="0.22" stroke={accent} strokeWidth="2" />
        </svg>
      )}
      {cat !== 'CPU' && (
        <svg width={dim} height={dim} viewBox="0 0 120 120" fill="none" aria-hidden="true">
          <rect x="16" y="28" width="88" height="64" rx="10" fill="#1e293b" stroke={accent} strokeWidth="2.5" />
          <circle cx="60" cy="60" r="18" fill="#0f172a" stroke={accent} strokeWidth="2" />
        </svg>
      )}
    </div>
  )
}
