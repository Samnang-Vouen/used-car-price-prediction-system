export default function Logo({ className = '' }) {
  return (
    <svg
      className={className}
      viewBox="0 0 64 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-label="Used Car Price Predictor logo"
    >
      {/* Car body */}
      <rect x="6" y="28" width="52" height="18" rx="5" fill="#9ca3af" />
      {/* Cabin / roof */}
      <path
        d="M18 28 L22 14 Q23 12 26 12 H38 Q41 12 42 14 L46 28 Z"
        fill="#6b7280"
      />
      {/* Windshield */}
      <path
        d="M24 27 L27 16 H37 L40 27 Z"
        fill="#e5e7eb"
        opacity="0.9"
      />
      {/* Front wheel */}
      <circle cx="16" cy="46" r="7" fill="#6b7280" />
      <circle cx="16" cy="46" r="3.5" fill="#d1d5db" />
      {/* Rear wheel */}
      <circle cx="48" cy="46" r="7" fill="#6b7280" />
      <circle cx="48" cy="46" r="3.5" fill="#d1d5db" />
      {/* Headlight */}
      <rect x="54" y="32" width="4" height="6" rx="2" fill="#f3f4f6" />
      {/* Taillight */}
      <rect x="6" y="32" width="4" height="6" rx="2" fill="#d1d5db" />
      {/* Price badge */}
      <circle cx="50" cy="13" r="9" fill="#9ca3af" />
      <text x="50" y="17" textAnchor="middle" fontSize="10" fontWeight="bold" fill="#f9fafb">₹</text>
    </svg>
  )
}
