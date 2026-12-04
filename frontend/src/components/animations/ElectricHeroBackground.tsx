import React from 'react';

export const ElectricHeroBackground: React.FC = () => {
  return (
    <div className="absolute inset-0 overflow-hidden pointer-events-none z-0">
      {/* Subtle ambient electric glow radial orbs */}
      <div className="absolute -top-24 -left-20 w-96 h-96 bg-amber-400/10 rounded-full blur-3xl animate-pulse" />
      <div className="absolute top-1/2 -right-24 w-[32rem] h-[32rem] bg-sky-400/12 rounded-full blur-3xl" />
      <div className="absolute -bottom-20 left-1/3 w-80 h-80 bg-indigo-400/10 rounded-full blur-3xl" />

      {/* High-Voltage Circuit Trace Overlay (SVG) */}
      <svg
        className="absolute inset-0 w-full h-full opacity-40 sm:opacity-60"
        xmlns="http://www.w3.org/2000/svg"
        preserveAspectRatio="none"
        viewBox="0 0 1200 800"
      >
        <defs>
          {/* Electric Glow Filters */}
          <filter id="electric-glow" x="-20%" y="-20%" width="140%" height="140%">
            <feGaussianBlur stdDeviation="3" result="glow" />
            <feComposite in="SourceGraphic" in2="glow" operator="over" />
          </filter>

          <filter id="strong-spark" x="-30%" y="-30%" width="160%" height="160%">
            <feGaussianBlur stdDeviation="5" result="glow2" />
            <feComposite in="SourceGraphic" in2="glow2" operator="over" />
          </filter>

          {/* Gradients */}
          <linearGradient id="electric-grad-sky" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#0284c7" stopOpacity="0.2" />
            <stop offset="50%" stopColor="#0ea5e9" stopOpacity="0.8" />
            <stop offset="100%" stopColor="#38bdf8" stopOpacity="0.2" />
          </linearGradient>

          <linearGradient id="electric-grad-amber" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#f59e0b" stopOpacity="0.1" />
            <stop offset="50%" stopColor="#fbbf24" stopOpacity="0.9" />
            <stop offset="100%" stopColor="#d97706" stopOpacity="0.1" />
          </linearGradient>
        </defs>

        {/* Static Background Circuit Traces */}
        <g stroke="#cbd5e1" strokeWidth="1" strokeDasharray="4 8" opacity="0.4">
          <path d="M 0 120 L 300 120 L 400 220 L 800 220 L 920 100 L 1200 100" fill="none" />
          <path d="M 0 420 L 250 420 L 350 320 L 750 320 L 850 420 L 1200 420" fill="none" />
          <path d="M 150 0 L 150 240 L 250 340 L 250 800" fill="none" />
          <path d="M 1050 0 L 1050 300 L 950 400 L 950 800" fill="none" />
        </g>

        {/* Dynamic Electric Pulse Lines (Glowing with CSS stroke-dashoffset animation) */}
        <g filter="url(#electric-glow)">
          {/* Main Primary Flow 1 */}
          <path
            d="M -50 120 L 300 120 L 400 220 L 800 220 L 920 100 L 1250 100"
            fill="none"
            stroke="url(#electric-grad-sky)"
            strokeWidth="2.5"
            strokeDasharray="80 320"
            className="animate-electric-dash-fast"
          />

          {/* Lower Counter-Flow 2 */}
          <path
            d="M 1250 420 L 850 420 L 750 320 L 350 320 L 250 420 L -50 420"
            fill="none"
            stroke="url(#electric-grad-amber)"
            strokeWidth="2.5"
            strokeDasharray="100 400"
            className="animate-electric-dash-reverse"
          />

          {/* Vertical Grid Injections */}
          <path
            d="M 150 -50 L 150 240 L 250 340 L 250 850"
            fill="none"
            stroke="#0284c7"
            strokeWidth="2"
            strokeDasharray="60 300"
            className="animate-electric-dash-slow"
          />

          <path
            d="M 1050 850 L 1050 400 L 950 300 L 950 -50"
            fill="none"
            stroke="#f59e0b"
            strokeWidth="2"
            strokeDasharray="50 280"
            className="animate-electric-dash-fast"
          />
        </g>

        {/* Electric Node Terminals (Glowing Dots) */}
        <g filter="url(#strong-spark)">
          <circle cx="300" cy="120" r="3.5" fill="#0284c7" className="animate-ping" style={{ animationDuration: '3s' }} />
          <circle cx="400" cy="220" r="3.5" fill="#0ea5e9" />
          <circle cx="800" cy="220" r="3.5" fill="#f59e0b" className="animate-ping" style={{ animationDuration: '2.5s' }} />
          <circle cx="920" cy="100" r="3.5" fill="#fbbf24" />
          <circle cx="350" cy="320" r="3.5" fill="#0284c7" />
          <circle cx="750" cy="320" r="3.5" fill="#f59e0b" />
        </g>
      </svg>

      {/* Floating Spark Points */}
      <div className="absolute top-1/4 left-1/6 w-1.5 h-1.5 rounded-full bg-amber-400 shadow-[0_0_8px_#f59e0b] animate-bounce" style={{ animationDuration: '2.2s' }} />
      <div className="absolute top-2/3 right-1/4 w-2 h-2 rounded-full bg-sky-400 shadow-[0_0_10px_#0284c7] animate-pulse" style={{ animationDuration: '1.8s' }} />
    </div>
  );
};
