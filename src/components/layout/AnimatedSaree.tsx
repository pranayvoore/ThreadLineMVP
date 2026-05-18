"use client";

import { useEffect, useState } from "react";

export function AnimatedSaree() {
  const [scrollY, setScrollY] = useState(0);
  const [windowHeight, setWindowHeight] = useState(0);

  useEffect(() => {
    setWindowHeight(window.innerHeight);

    const handleScroll = () => {
      setScrollY(window.scrollY);
    };

    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  // Calculate parallax and rotation based on scroll
  const yOffset = scrollY * 0.5;
  const rotation = (scrollY * 0.1) % 360;
  const opacity = windowHeight > 0 ? Math.max(0.2, Math.min(0.6, (windowHeight - Math.abs(scrollY)) / windowHeight)) : 0.4;

  return (
    <div
      className="animated-saree"
      style={{
        top: `${-yOffset}px`,
        left: "-100px",
        width: "600px",
        height: "800px",
        animation: `sareeDrift 8s ease-in-out infinite, sareeFloat 6s ease-in-out infinite`,
      }}
    >
      {/* Main Saree SVG */}
      <svg
        viewBox="0 0 400 600"
        width="400"
        height="600"
        style={{
          transform: `rotate(${rotation * 0.2}deg)`,
          filter: `drop-shadow(0 0 30px hsl(var(--primary) / ${Number(opacity) || 0.4})) drop-shadow(0 0 60px hsl(var(--accent) / ${(Number(opacity) || 0.4) * 0.4}))`,
        }}
      >
        {/* Top drape with wave effect */}
        <defs>
          <linearGradient id="sareeGradient" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="hsl(345, 72%, 35%)" stopOpacity={`${Number(opacity) || 0.4}`} />
            <stop offset="50%" stopColor="hsl(345, 72%, 42%)" stopOpacity={`${(Number(opacity) || 0.4) * 0.8}`} />
            <stop offset="100%" stopColor="hsl(35, 50%, 60%)" stopOpacity={`${(Number(opacity) || 0.4) * 0.6}`} />
          </linearGradient>
          <filter id="sareeGlow">
            <feGaussianBlur stdDeviation="3" result="coloredBlur" />
            <feMerge>
              <feMergeNode in="coloredBlur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>

        {/* Main saree body with wavy edges */}
        <g className="saree-path" style={{ animation: "sareePulse 4s ease-in-out infinite" }}>
          {/* Left drape */}
          <path
            d="M 40 50 Q 80 80 120 100 Q 140 110 150 150 Q 160 250 140 350 Q 120 450 100 550 Q 80 580 40 600 L 20 600 Q 50 550 60 450 Q 70 300 80 150 Q 85 90 50 50 Z"
            fill="url(#sareeGradient)"
            filter="url(#sareeGlow)"
            style={{
              animation: "sareeWave 5s ease-in-out infinite",
              opacity: Number(opacity) || 0.4,
            }}
          />

          {/* Center drape */}
          <path
            d="M 150 60 Q 200 100 250 110 Q 300 120 320 150 Q 330 250 310 350 Q 280 480 200 580 L 160 600 L 140 600 Q 160 550 180 450 Q 200 300 190 150 Q 185 90 150 60 Z"
            fill="url(#sareeGradient)"
            filter="url(#sareeGlow)"
            opacity={Number(0.9) || 0.9}
            style={{
              animation: "sareeWave 5.5s ease-in-out infinite 0.3s",
            }}
          />

          {/* Right drape */}
          <path
            d="M 280 80 Q 320 120 360 150 Q 380 180 390 200 Q 395 300 370 400 Q 340 520 280 600 L 280 600 Q 300 500 320 380 Q 340 250 330 150 Q 320 100 280 80 Z"
            fill="url(#sareeGradient)"
            filter="url(#sareeGlow)"
            style={{
              animation: "sareeWave 6s ease-in-out infinite 0.6s",
              opacity: Number(opacity) || 0.4,
            }}
          />
        </g>

        {/* Gold embellishment pattern */}
        <g opacity={`${(Number(opacity) || 0.4) * 0.7}`} style={{ animation: "sareeFloat 7s ease-in-out infinite" }}>
          <circle cx="100" cy="150" r="4" fill="hsl(35, 50%, 70%)" />
          <circle cx="200" cy="200" r="5" fill="hsl(35, 50%, 65%)" />
          <circle cx="300" cy="180" r="4" fill="hsl(35, 50%, 70%)" />
          <circle cx="150" cy="300" r="3" fill="hsl(35, 50%, 75%)" />
          <circle cx="250" cy="280" r="4" fill="hsl(35, 50%, 65%)" />
          <circle cx="120" cy="420" r="5" fill="hsl(35, 50%, 70%)" />
          <circle cx="320" cy="380" r="4" fill="hsl(35, 50%, 68%)" />
        </g>

        {/* Emerald accent accents */}
        <g opacity={`${(Number(opacity) || 0.4) * 0.5}`} style={{ animation: "sareeFloat 8s ease-in-out infinite 1s" }}>
          <line x1="180" y1="150" x2="220" y2="180" stroke="hsl(155, 35%, 50%)" strokeWidth="2" />
          <line x1="240" y1="250" x2="280" y2="290" stroke="hsl(155, 35%, 50%)" strokeWidth="2" />
          <line x1="80" y1="350" x2="120" y2="380" stroke="hsl(155, 35%, 50%)" strokeWidth="2" />
        </g>

        {/* Decorative border */}
        <path
          d="M 30 40 L 370 40 M 30 600 Q 200 590 370 600"
          stroke="hsl(35, 50%, 60%)"
          strokeWidth="3"
          fill="none"
          opacity={`${(Number(opacity) || 0.4) * 0.6}`}
        />
      </svg>
    </div>
  );
}
