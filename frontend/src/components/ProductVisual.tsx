interface ProductVisualProps {
  category: string
  brand?: string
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

export function ProductVisual({ category, brand = '', size = 'sm' }: ProductVisualProps) {
  const accent = BRAND_ACCENT[brand] || '#2563eb'
  const cat = category.toUpperCase()
  const dim = size === 'lg' ? 148 : 96

  return (
    <div className={`product-visual ${size === 'lg' ? 'lg' : ''}`} style={{ ['--accent' as string]: accent }}>
      <span className="visual-glow" />
      {cat === 'CPU' && (
        <svg width={dim} height={dim} viewBox="0 0 120 120" fill="none" aria-hidden="true">
          <rect x="22" y="22" width="76" height="76" rx="10" fill="#1e293b" stroke={accent} strokeWidth="2.5" />
          <rect x="34" y="34" width="52" height="52" rx="6" fill="#0f172a" stroke="#94a3b8" strokeWidth="1.5" />
          <rect x="45" y="45" width="30" height="30" rx="4" fill={accent} fillOpacity="0.22" stroke={accent} strokeWidth="2" />
          {[32, 46, 60, 74, 88].map((p) => (
            <g key={p}>
              <line x1={p} y1="12" x2={p} y2="22" stroke="#94a3b8" strokeWidth="3" strokeLinecap="round" />
              <line x1={p} y1="98" x2={p} y2="108" stroke="#94a3b8" strokeWidth="3" strokeLinecap="round" />
              <line x1="12" y1={p} x2="22" y2={p} stroke="#94a3b8" strokeWidth="3" strokeLinecap="round" />
              <line x1="98" y1={p} x2="108" y2={p} stroke="#94a3b8" strokeWidth="3" strokeLinecap="round" />
            </g>
          ))}
        </svg>
      )}

      {cat === 'GPU' && (
        <svg width={dim} height={dim} viewBox="0 0 120 120" fill="none" aria-hidden="true">
          <rect x="10" y="32" width="100" height="54" rx="8" fill="#1e293b" stroke={accent} strokeWidth="2.5" />
          <circle cx="40" cy="59" r="17" fill="#0f172a" stroke="#64748b" strokeWidth="2" />
          <circle cx="40" cy="59" r="6" fill={accent} />
          <circle cx="80" cy="59" r="17" fill="#0f172a" stroke="#64748b" strokeWidth="2" />
          <circle cx="80" cy="59" r="6" fill={accent} />
          <rect x="24" y="86" width="50" height="6" rx="2" fill="#eab308" />
          <line x1="18" y1="38" x2="102" y2="38" stroke={accent} strokeWidth="2" strokeOpacity="0.7" />
        </svg>
      )}

      {cat === 'MAINBOARD' && (
        <svg width={dim} height={dim} viewBox="0 0 120 120" fill="none" aria-hidden="true">
          <rect x="18" y="16" width="84" height="88" rx="8" fill="#1e293b" stroke="#475569" strokeWidth="2.5" />
          <rect x="26" y="24" width="14" height="32" rx="3" fill={accent} fillOpacity="0.85" />
          <rect x="46" y="28" width="26" height="26" rx="4" fill="#0f172a" stroke={accent} strokeWidth="2" />
          {[78, 84, 90, 96].map((x) => (
            <line key={x} x1={x} y1="24" x2={x} y2="62" stroke="#38bdf8" strokeWidth="2.5" strokeLinecap="round" />
          ))}
          <rect x="28" y="72" width="44" height="7" rx="2" fill="#94a3b8" />
          <rect x="28" y="84" width="32" height="6" rx="2" fill="#64748b" />
          <rect x="78" y="72" width="18" height="20" rx="3" fill="#0f172a" stroke={accent} strokeWidth="2" />
        </svg>
      )}

      {cat === 'RAM' && (
        <svg width={dim} height={dim} viewBox="0 0 120 120" fill="none" aria-hidden="true">
          <rect x="16" y="34" width="88" height="20" rx="4" fill="#1e293b" stroke={accent} strokeWidth="2" />
          <rect x="22" y="30" width="76" height="5" rx="2" fill="#22d3ee" />
          <rect x="16" y="64" width="88" height="20" rx="4" fill="#1e293b" stroke={accent} strokeWidth="2" />
          <rect x="22" y="60" width="76" height="5" rx="2" fill={accent} />
          <rect x="26" y="84" width="68" height="5" rx="1.5" fill="#eab308" />
        </svg>
      )}

      {cat === 'STORAGE' && (
        <svg width={dim} height={dim} viewBox="0 0 120 120" fill="none" aria-hidden="true">
          <rect x="16" y="42" width="88" height="36" rx="6" fill="#0f172a" stroke={accent} strokeWidth="2.5" />
          <rect x="26" y="50" width="22" height="20" rx="3" fill="#1e293b" stroke="#64748b" strokeWidth="1.5" />
          <rect x="54" y="50" width="22" height="20" rx="3" fill="#1e293b" stroke="#64748b" strokeWidth="1.5" />
          <rect x="82" y="52" width="12" height="16" rx="2" fill={accent} />
          <line x1="12" y1="50" x2="16" y2="50" stroke="#eab308" strokeWidth="4" />
          <line x1="12" y1="68" x2="16" y2="68" stroke="#eab308" strokeWidth="4" />
        </svg>
      )}

      {cat === 'PSU' && (
        <svg width={dim} height={dim} viewBox="0 0 120 120" fill="none" aria-hidden="true">
          <rect x="18" y="24" width="84" height="72" rx="9" fill="#1e293b" stroke="#475569" strokeWidth="2.5" />
          <circle cx="54" cy="60" r="24" fill="#0f172a" stroke={accent} strokeWidth="2.5" />
          <circle cx="54" cy="60" r="7" fill={accent} />
          <path d="M54 36V84M30 60H78" stroke="#475569" strokeWidth="2" />
          <rect x="84" y="34" width="10" height="10" rx="2" fill="#eab308" />
          <rect x="84" y="50" width="10" height="10" rx="2" fill="#64748b" />
          <rect x="84" y="66" width="10" height="10" rx="2" fill="#64748b" />
        </svg>
      )}
    </div>
  )
}
