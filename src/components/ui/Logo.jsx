import React from 'react'

export default function Logo({ className = "w-8 h-8", ...props }) {
  return (
    <svg 
      viewBox="0 0 40 40" 
      fill="none" 
      xmlns="http://www.w3.org/2000/svg" 
      className={className}
      {...props}
    >
      <defs>
        <linearGradient id="koskita-gradient-1" x1="0" y1="0" x2="40" y2="40" gradientUnits="userSpaceOnUse">
          <stop stopColor="#10B981" /> {/* emerald-500 */}
          <stop offset="1" stopColor="#047857" /> {/* emerald-700 */}
        </linearGradient>
        <linearGradient id="koskita-gradient-2" x1="40" y1="0" x2="0" y2="40" gradientUnits="userSpaceOnUse">
          <stop stopColor="#34D399" /> {/* emerald-400 */}
          <stop offset="1" stopColor="#059669" /> {/* emerald-600 */}
        </linearGradient>
      </defs>
      
      {/* Background/Base House Shape */}
      <path 
        d="M20 6L6 18V30C6 32.2091 7.79086 34 10 34H14V22C14 20.8954 14.8954 20 16 20H24C25.1046 20 26 20.8954 26 22V34H30C32.2091 34 34 32.2091 34 30V18L20 6Z" 
        fill="url(#koskita-gradient-1)"
      />
      
      {/* Overlapping Roof Ribbon */}
      <path 
        d="M20 3L3 18L7.5 22L20 11L32.5 22L37 18L20 3Z" 
        fill="url(#koskita-gradient-2)"
      />
      
      {/* Small Window/Accent */}
      <circle cx="20" cy="15" r="2.5" fill="#A7F3D0" /> {/* emerald-200 */}
    </svg>
  )
}
